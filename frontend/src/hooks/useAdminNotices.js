import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react'

import { adminNoticeApi } from '../services/adminNoticeApi'
import {
    showErrorToast,
    showSuccessToast,
} from '../utils/toast'

export default function useAdminNotices() {
    const [notices, setNotices] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    const [formOpen, setFormOpen] = useState(false)
    const [editingNotice, setEditingNotice] =
        useState(null)
    const [saving, setSaving] = useState(false)

    const [noticeToDelete, setNoticeToDelete] =
        useState(null)
    const [deleting, setDeleting] = useState(false)

    const fetchNotices = useCallback(async () => {
        try {
            setLoading(true)

            const response =
                await adminNoticeApi.getNotices()

            setNotices(
                Array.isArray(response.data)
                    ? response.data
                    : []
            )
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to load notices.'
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchNotices()
    }, [fetchNotices])

    useEffect(() => {
        const handleRefresh = () => {
            fetchNotices()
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
    }, [fetchNotices])

    const filteredNotices = useMemo(() => {
        const keyword = search.trim().toLowerCase()

        if (!keyword) {
            return notices
        }

        return notices.filter((notice) =>
            [
                notice.title,
                notice.content,
                notice.admin_name,
            ].some((value) =>
                String(value || '')
                    .toLowerCase()
                    .includes(keyword)
            )
        )
    }, [notices, search])

    const openCreate = () => {
        setEditingNotice(null)
        setFormOpen(true)
    }

    const openEdit = (notice) => {
        setEditingNotice(notice)
        setFormOpen(true)
    }

    const closeForm = () => {
        if (saving) return

        setFormOpen(false)
        setEditingNotice(null)
    }

    const saveNotice = async (values) => {
        try {
            setSaving(true)

            if (editingNotice) {
                const response =
                    await adminNoticeApi.updateNotice(
                        editingNotice.id,
                        values
                    )

                showSuccessToast(
                    response.data?.message ||
                        'Notice updated successfully.'
                )
            } else {
                const response =
                    await adminNoticeApi.createNotice(
                        values
                    )

                showSuccessToast(
                    response.data?.message ||
                        'Notice created successfully.'
                )
            }

            setFormOpen(false)
            setEditingNotice(null)
            await fetchNotices()

            return true
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    (editingNotice
                        ? 'Failed to update notice.'
                        : 'Failed to create notice.')
            )

            return false
        } finally {
            setSaving(false)
        }
    }

    const requestDelete = (notice) => {
        setNoticeToDelete(notice)
    }

    const cancelDelete = () => {
        if (deleting) return
        setNoticeToDelete(null)
    }

    const confirmDelete = async () => {
        if (!noticeToDelete) return

        try {
            setDeleting(true)

            const response =
                await adminNoticeApi.deleteNotice(
                    noticeToDelete.id
                )

            showSuccessToast(
                response.data?.message ||
                    'Notice deleted successfully.'
            )

            setNoticeToDelete(null)
            await fetchNotices()
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to delete notice.'
            )
        } finally {
            setDeleting(false)
        }
    }

    return {
        notices,
        filteredNotices,
        loading,
        search,
        setSearch,
        fetchNotices,

        formOpen,
        editingNotice,
        saving,
        openCreate,
        openEdit,
        closeForm,
        saveNotice,

        noticeToDelete,
        deleting,
        requestDelete,
        cancelDelete,
        confirmDelete,
    }
}
