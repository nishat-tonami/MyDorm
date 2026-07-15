import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react'

import { adminApi } from '../services/adminApi'
import {
    showErrorToast,
    showSuccessToast,
} from '../utils/toast'

export default function useAdminStudents() {
    const [students, setStudents] = useState([])
    const [studentsLoading, setStudentsLoading] = useState(true)

    const [search, setSearch] = useState('')
    const [departmentFilter, setDepartmentFilter] = useState('')
    const [sessionFilter, setSessionFilter] = useState('')
    const [accountFilter, setAccountFilter] = useState('all')

    const [detailsOpen, setDetailsOpen] = useState(false)
    const [detailsLoading, setDetailsLoading] = useState(false)
    const [studentDetails, setStudentDetails] = useState(null)

    const [studentToDeactivate, setStudentToDeactivate] =
        useState(null)
    const [deactivating, setDeactivating] = useState(false)

    const fetchStudents = useCallback(async () => {
        try {
            setStudentsLoading(true)

            const response = await adminApi.getStudents()

            setStudents(
                Array.isArray(response.data)
                    ? response.data
                    : []
            )
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to load student accounts.'
            )
        } finally {
            setStudentsLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchStudents()
    }, [fetchStudents])

    useEffect(() => {
        const handleRefresh = () => {
            fetchStudents()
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
    }, [fetchStudents])

    const departments = useMemo(
        () => [
            ...new Set(
                students
                    .map((student) => student.department)
                    .filter(Boolean)
            ),
        ].sort((a, b) => a.localeCompare(b)),
        [students]
    )

    const sessions = useMemo(
        () => [
            ...new Set(
                students
                    .map((student) => student.session)
                    .filter(Boolean)
            ),
        ].sort((a, b) => b.localeCompare(a)),
        [students]
    )

    const filteredStudents = useMemo(() => {
        const keyword = search.trim().toLowerCase()

        return students.filter((student) => {
            const matchesSearch =
                !keyword ||
                [
                    student.name,
                    student.email,
                    student.reg_number,
                    student.phone,
                ].some((value) =>
                    String(value || '')
                        .toLowerCase()
                        .includes(keyword)
                )

            const matchesDepartment =
                !departmentFilter ||
                student.department === departmentFilter

            const matchesSession =
                !sessionFilter ||
                student.session === sessionFilter

            const matchesAccount =
                accountFilter === 'all' ||
                (accountFilter === 'active'
                    ? Boolean(student.is_active)
                    : !Boolean(student.is_active))

            return (
                matchesSearch &&
                matchesDepartment &&
                matchesSession &&
                matchesAccount
            )
        })
    }, [
        students,
        search,
        departmentFilter,
        sessionFilter,
        accountFilter,
    ])

    const studentStats = useMemo(() => {
        const active = students.filter(
            (student) => Boolean(student.is_active)
        ).length

        return {
            total: students.length,
            active,
            inactive: students.length - active,
        }
    }, [students])

    const resetFilters = () => {
        setSearch('')
        setDepartmentFilter('')
        setSessionFilter('')
        setAccountFilter('all')
    }

    const viewStudent = async (student) => {
        setDetailsOpen(true)
        setDetailsLoading(true)
        setStudentDetails(null)

        try {
            const response = await adminApi.getStudentDetails(
                student.reg_number
            )

            setStudentDetails(response.data)
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to load student details.'
            )
            setDetailsOpen(false)
        } finally {
            setDetailsLoading(false)
        }
    }

    const closeStudentDetails = () => {
        setDetailsOpen(false)
        setStudentDetails(null)
    }

    const requestDeactivation = (student) => {
        setStudentToDeactivate(student)
    }

    const cancelDeactivation = () => {
        setStudentToDeactivate(null)
    }

    const confirmDeactivation = async () => {
        if (!studentToDeactivate) return

        try {
            setDeactivating(true)

            const response = await adminApi.deactivateStudent(
                studentToDeactivate.student_id
            )

            showSuccessToast(
                response.data?.message ||
                    'Student account deactivated successfully.'
            )

            setStudentToDeactivate(null)
            await fetchStudents()
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to deactivate student account.'
            )
        } finally {
            setDeactivating(false)
        }
    }

    return {
        students,
        filteredStudents,
        studentsLoading,
        studentStats,

        search,
        setSearch,
        departmentFilter,
        setDepartmentFilter,
        sessionFilter,
        setSessionFilter,
        accountFilter,
        setAccountFilter,
        departments,
        sessions,

        fetchStudents,
        resetFilters,

        detailsOpen,
        detailsLoading,
        studentDetails,
        viewStudent,
        closeStudentDetails,

        studentToDeactivate,
        deactivating,
        requestDeactivation,
        cancelDeactivation,
        confirmDeactivation,
    }
}
