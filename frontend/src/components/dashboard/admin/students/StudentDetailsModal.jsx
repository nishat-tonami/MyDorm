import { Loader2 } from 'lucide-react'

import EmptyState from '../../EmptyState.jsx'
import Modal from '../../Modal.jsx'
import StatusBadge from '../../StatusBadge.jsx'
import StudentInfoItem from './StudentInfoItem.jsx'

export default function StudentDetailsModal({
    open,
    onClose,
    details,
    loading,
}) {
    const student = details?.student
    const allocation = details?.currentAllocation
    const applications = details?.applications || []
    const roomChanges = details?.roomChangeRequests || []
    const complaints = details?.complaints || []

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Student Details"
            maxWidth="max-w-4xl"
        >
            {loading ? (
                <div className="flex min-h-[280px] items-center justify-center">
                    <Loader2
                        size={30}
                        className="animate-spin text-primary"
                    />
                </div>
            ) : student ? (
                <div className="space-y-6">
                    <div className="flex flex-col gap-4 rounded-2xl bg-primary p-6 text-white sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[1px] text-white/70">
                                Student account
                            </p>

                            <h3 className="mt-2 font-heading text-3xl font-black">
                                {student.name}
                            </h3>

                            <p className="mt-1 text-sm text-white/80">
                                {student.reg_number}
                            </p>
                        </div>

                        <span className="self-start sm:self-auto">
                            <StatusBadge
                                status={
                                    student.is_active
                                        ? 'active'
                                        : 'inactive'
                                }
                            />
                        </span>
                    </div>

                    <section>
                        <h4 className="mb-4 text-lg font-black text-[#1a1a1a]">
                            Account and Academic Information
                        </h4>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <StudentInfoItem
                                label="Email"
                                value={student.email}
                            />
                            <StudentInfoItem
                                label="Phone"
                                value={student.phone}
                            />
                            <StudentInfoItem
                                label="Department"
                                value={student.department}
                            />
                            <StudentInfoItem
                                label="Session"
                                value={student.session}
                            />
                            <StudentInfoItem
                                label="Registration"
                                value={student.reg_number}
                            />
                            <StudentInfoItem
                                label="Role"
                                value={student.role}
                            />
                        </div>
                    </section>

                    <section className="border-t border-[#f0eaea] pt-6">
                        <h4 className="mb-4 text-lg font-black text-[#1a1a1a]">
                            Current Allocation
                        </h4>

                        {allocation ? (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                                <StudentInfoItem
                                    label="Building"
                                    value={allocation.building}
                                />
                                <StudentInfoItem
                                    label="Block"
                                    value={allocation.block}
                                />
                                <StudentInfoItem
                                    label="Room"
                                    value={allocation.room_number}
                                />
                                <StudentInfoItem
                                    label="Bed"
                                    value={allocation.bed_number}
                                />
                                <StudentInfoItem
                                    label="Start Date"
                                    value={
                                        allocation.start_date
                                            ? new Date(
                                                allocation.start_date
                                            ).toLocaleDateString()
                                            : 'N/A'
                                    }
                                />
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-[#eadada] bg-[#fdfafa] p-5 text-sm text-[#777]">
                                No active bed allocation.
                            </div>
                        )}
                    </section>

                    <section className="border-t border-[#f0eaea] pt-6">
                        <h4 className="mb-4 text-lg font-black text-[#1a1a1a]">
                            Activity Summary
                        </h4>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <StudentInfoItem
                                label="Applications"
                                value={String(applications.length)}
                            />
                            <StudentInfoItem
                                label="Room Change Requests"
                                value={String(roomChanges.length)}
                            />
                            <StudentInfoItem
                                label="Complaints"
                                value={String(complaints.length)}
                            />
                        </div>

                        {applications[0] && (
                            <div className="mt-4 rounded-xl border border-[#f0eaea] bg-white p-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wide text-[#999]">
                                            Latest application
                                        </p>

                                        <p className="mt-1 text-sm text-[#666]">
                                            {applications[0].applied_at
                                                ? new Date(
                                                    applications[0].applied_at
                                                ).toLocaleString()
                                                : 'Date unavailable'}
                                        </p>
                                    </div>

                                    <StatusBadge
                                        status={applications[0].status}
                                    />
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            ) : (
                <EmptyState text="Student details could not be loaded." />
            )}
        </Modal>
    )
}
