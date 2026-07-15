import {
    CheckCircle2,
    Clock3,
    Repeat2,
    XCircle,
} from 'lucide-react'

import ApproveRoomChangeModal from '../../components/dashboard/admin/roomChanges/ApproveRoomChangeModal.jsx'
import RejectRoomChangeModal from '../../components/dashboard/admin/roomChanges/RejectRoomChangeModal.jsx'
import RoomChangeDetailsModal from '../../components/dashboard/admin/roomChanges/RoomChangeDetailsModal.jsx'
import RoomChangeRequestsTable from '../../components/dashboard/admin/roomChanges/RoomChangeRequestsTable.jsx'
import RoomChangeStatCard from '../../components/dashboard/admin/roomChanges/RoomChangeStatCard.jsx'
import DataToolbar from '../../components/dashboard/DataToolbar.jsx'
import PageHeader from '../../components/dashboard/PageHeader.jsx'
import SearchInput from '../../components/dashboard/SearchInput.jsx'
import StatusTabs from '../../components/dashboard/StatusTabs.jsx'
import { roomChangeStatusTabs } from '../../constants/adminRoomChanges'
import useAdminRoomChanges from '../../hooks/useAdminRoomChanges'

export default function AdminRoomChangeRequestsPage() {
    const roomChanges = useAdminRoomChanges()

    return (
        <div className="space-y-6">
            <PageHeader
                title="Room Change Requests"
                description="Review student room change requests, assign available beds, or reject requests with a reason."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <RoomChangeStatCard
                    title="Total Requests"
                    value={roomChanges.stats.total}
                    icon={Repeat2}
                />

                <RoomChangeStatCard
                    title="Pending"
                    value={roomChanges.stats.pending}
                    icon={Clock3}
                />

                <RoomChangeStatCard
                    title="Approved"
                    value={roomChanges.stats.approved}
                    icon={CheckCircle2}
                />

                <RoomChangeStatCard
                    title="Rejected"
                    value={roomChanges.stats.rejected}
                    icon={XCircle}
                />
            </div>

            <DataToolbar
                left={
                    <StatusTabs
                        tabs={roomChangeStatusTabs}
                        value={roomChanges.statusFilter}
                        onChange={roomChanges.setStatusFilter}
                    />
                }
                right={
                    <SearchInput
                        value={roomChanges.search}
                        onChange={roomChanges.setSearch}
                        placeholder="Search student, registration, reason, building, room, or bed..."
                    />
                }
            />

            <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-[#888]">
                    Showing{' '}
                    {roomChanges.filteredRequests.length} of{' '}
                    {roomChanges.requests.length} requests
                </p>

                {(roomChanges.search ||
                    roomChanges.statusFilter !== 'all') && (
                    <button
                        type="button"
                        onClick={roomChanges.resetFilters}
                        className="text-sm font-semibold text-primary hover:underline"
                    >
                        Clear filters
                    </button>
                )}
            </div>

            {roomChanges.loading ? (
                <div className="rounded-2xl border border-[#f0eaea] bg-white py-16 text-center text-sm text-[#777]">
                    Loading room change requests...
                </div>
            ) : (
                <RoomChangeRequestsTable
                    requests={roomChanges.filteredRequests}
                    onView={roomChanges.openDetails}
                    onApprove={roomChanges.openApprove}
                    onReject={roomChanges.openReject}
                />
            )}

            <RoomChangeDetailsModal
                open={roomChanges.detailsOpen}
                onClose={roomChanges.closeDetails}
                request={roomChanges.selectedRequest}
            />

            <ApproveRoomChangeModal
                open={Boolean(roomChanges.approveRequest)}
                onClose={roomChanges.closeApprove}
                request={roomChanges.approveRequest}
                onApprove={roomChanges.approve}
                submitting={roomChanges.submitting}
            />

            <RejectRoomChangeModal
                open={Boolean(roomChanges.rejectRequest)}
                onClose={roomChanges.closeReject}
                request={roomChanges.rejectRequest}
                onReject={roomChanges.reject}
                submitting={roomChanges.submitting}
            />
        </div>
    )
}
