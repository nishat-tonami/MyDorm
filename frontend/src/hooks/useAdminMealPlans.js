import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react'

import { adminMealPlanApi } from '../services/adminMealPlanApi'
import {
    showErrorToast,
    showSuccessToast,
} from '../utils/toast'

function planToSearchText(plan) {
    if(!plan) return ''

    if(typeof plan === 'string') {
        return plan
    }

    try {
        return JSON.stringify(plan)
    } catch {
        return ''
    }
}

export default function useAdminMealPlans() {
    const [mealPlans, setMealPlans] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const [formOpen, setFormOpen] = useState(false)
    const [editingMealPlan, setEditingMealPlan] =
        useState(null)
    const [saving, setSaving] = useState(false)

    const [mealPlanToDelete, setMealPlanToDelete] =
        useState(null)
    const [deleting, setDeleting] = useState(false)

    const fetchMealPlans = useCallback(async () => {
        try {
            setLoading(true)

            const response =
                await adminMealPlanApi.getMealPlans()

            setMealPlans(
                Array.isArray(response.data)
                    ? response.data
                    : []
            )
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to load meal plans.'
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchMealPlans()
    }, [fetchMealPlans])

    useEffect(() => {
        const handleRefresh = () => {
            fetchMealPlans()
        }

        window.addEventListener(
            'student-dashboard-refresh',
            handleRefresh
        )

        return () => {
            window.removeEventListener(
                'student-dashboard-refresh',
                handleRefresh
            )
        }
    }, [fetchMealPlans])

    const filteredMealPlans = useMemo(() => {
        const keyword = search.trim().toLowerCase()

        if (!keyword) return mealPlans

        return mealPlans.filter((mealPlan) =>
            [
                mealPlan.week_label,
                mealPlan.admin_name,
                planToSearchText(mealPlan.plan),
            ].some((value) =>
                String(value || '')
                    .toLowerCase()
                    .includes(keyword)
            )
        )
    }, [mealPlans, search])

    const openCreate = () => {
        setEditingMealPlan(null)
        setFormOpen(true)
    }

    const openEdit = (mealPlan) => {
        setEditingMealPlan(mealPlan)
        setFormOpen(true)
    }

    const closeForm = () => {
        if (saving) return

        setFormOpen(false)
        setEditingMealPlan(null)
    }

    const saveMealPlan = async (values) => {
        try {
            setSaving(true)

            if (editingMealPlan) {
                const response =
                    await adminMealPlanApi.updateMealPlan(
                        editingMealPlan.id,
                        values
                    )

                showSuccessToast(
                    response.data?.message ||
                        'Meal plan updated successfully.'
                )
            } else {
                const response =
                    await adminMealPlanApi.createMealPlan(
                        values
                    )

                showSuccessToast(
                    response.data?.message ||
                        'Meal plan created successfully.'
                )
            }

            setFormOpen(false)
            setEditingMealPlan(null)
            await fetchMealPlans()

            return true
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    (editingMealPlan
                        ? 'Failed to update meal plan.'
                        : 'Failed to create meal plan.')
            )

            return false
        } finally {
            setSaving(false)
        }
    }

    const requestDelete = (mealPlan) => {
        setMealPlanToDelete(mealPlan)
    }

    const cancelDelete = () => {
        if (deleting) return
        setMealPlanToDelete(null)
    }

    const confirmDelete = async () => {
        if (!mealPlanToDelete) return

        try {
            setDeleting(true)

            const response =
                await adminMealPlanApi.deleteMealPlan(
                    mealPlanToDelete.id
                )

            showSuccessToast(
                response.data?.message ||
                    'Meal plan deleted successfully.'
            )

            setMealPlanToDelete(null)
            await fetchMealPlans()
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to delete meal plan.'
            )
        } finally {
            setDeleting(false)
        }
    }

    return {
        mealPlans,
        filteredMealPlans,
        loading,
        search,
        setSearch,
        fetchMealPlans,

        formOpen,
        editingMealPlan,
        saving,
        openCreate,
        openEdit,
        closeForm,
        saveMealPlan,

        mealPlanToDelete,
        deleting,
        requestDelete,
        cancelDelete,
        confirmDelete,
    }
}
