import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react'

import { adminRoomChangeApi } from '../services/adminRoomChangeApi'
import {
    showErrorToast,
    showSuccessToast,
} from '../utils/toast'

export default function useAdminRoomChanges() {
    const [requests, setRequests] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')

    const [selectedRequest, setSelectedRequest] = useState(null)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [approveRequest, setApproveRequest] = useState(null)
    const [rejectRequest, setRejectRequest] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const fetchRequests = useCallback(async () => {
        try {
            setLoading(true)
            const response = await adminRoomChangeApi.getRequests()
            setRequests(Array.isArray(response.data) ? response.data : [])
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to load room change requests.'
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            fetchRequests()
        }, 0)

        return () => window.clearTimeout(timeoutId)
    }, [fetchRequests])

    useEffect(() => {
        const handleRefresh = () => fetchRequests()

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
    }, [fetchRequests])

    const filteredRequests = useMemo(() => {
        const keyword = search.trim().toLowerCase()

        return requests.filter((request) => {
            const matchesStatus =
                statusFilter === 'all' ||
                request.status === statusFilter

            const matchesSearch =
                !keyword ||
                [
                    request.student_name,
                    request.reg_number,
                    request.reason,
                    request.building_name,
                    request.block_prefix,
                    request.room_number,
                    request.bed_number,
                ].some((value) =>
                    String(value || '')
                        .toLowerCase()
                        .includes(keyword)
                )

            return matchesStatus && matchesSearch
        })
    }, [requests, search, statusFilter])

    const stats = useMemo(
        () => ({
            total: requests.length,
            pending: requests.filter(
                (request) => request.status === 'pending'
            ).length,
            approved: requests.filter(
                (request) => request.status === 'approved'
            ).length,
            rejected: requests.filter(
                (request) => request.status === 'rejected'
            ).length,
        }),
        [requests]
    )

    const openDetails = (request) => {
        setSelectedRequest(request)
        setDetailsOpen(true)
    }

    const closeDetails = () => {
        setDetailsOpen(false)
        setSelectedRequest(null)
    }

    const openApprove = (request) => setApproveRequest(request)
    const closeApprove = () => {
        if (!submitting) setApproveRequest(null)
    }

    const openReject = (request) => setRejectRequest(request)
    const closeReject = () => {
        if (!submitting) setRejectRequest(null)
    }

    const approve = async (newBedId) => {
        if (!approveRequest) return

        try {
            setSubmitting(true)

            const response = await adminRoomChangeApi.approveRequest(
                approveRequest.id,
                newBedId
            )

            showSuccessToast(
                response.data?.message ||
                    'Room change approved successfully.'
            )

            setApproveRequest(null)
            await fetchRequests()
        } catch (err) {
            const responseCode = err.response?.data?.code
            const staleRequestCodes = new Set([
                'ROOM_CHANGE_NOT_FOUND',
                'REQUEST_NOT_PENDING',
                'NO_ACTIVE_ALLOCATION',
                'CURRENT_ALLOCATION_CHANGED',
                'ALLOCATION_CHANGED',
            ])

            showErrorToast(
                err.response?.data?.message ||
                    'Failed to approve room change request.'
            )

            if (staleRequestCodes.has(responseCode)) {
                setApproveRequest(null)
                await fetchRequests()
            }
        } finally {
            setSubmitting(false)
        }
    }

    const reject = async (reason) => {
        if (!rejectRequest) return

        try {
            setSubmitting(true)

            const response = await adminRoomChangeApi.rejectRequest(
                rejectRequest.id,
                reason
            )

            showSuccessToast(
                response.data?.message ||
                    'Room change request rejected.'
            )

            setRejectRequest(null)
            await fetchRequests()
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to reject room change request.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    const resetFilters = () => {
        setSearch('')
        setStatusFilter('all')
    }

    return {
        requests,
        filteredRequests,
        loading,
        stats,
        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        resetFilters,
        fetchRequests,
        selectedRequest,
        detailsOpen,
        openDetails,
        closeDetails,
        approveRequest,
        openApprove,
        closeApprove,
        approve,
        rejectRequest,
        openReject,
        closeReject,
        reject,
        submitting,
    }
}
