import {
    BedDouble,
    Building2,
    CalendarDays,
    IdCard,
    Layers3,
    MessageSquareText,
    User,
} from 'lucide-react'

import Modal from '../../Modal.jsx'
import StatusBadge from '../../StatusBadge.jsx'

function DetailItem({ icon, label, value }) {
    return (
        <div className="rounded-xl border border-[#f0eaea] bg-[#fdfafa] p-4">
            <div className="flex items-center gap-2 text-[#888]">
                <span className="text-primary">{icon}</span>
                <p className="text-xs font-bold uppercase tracking-wide">
                    {label}
                </p>
            </div>

            <p className="mt-2 break-words text-sm font-semibold text-[#222]">
                {value || 'N/A'}
            </p>
        </div>
    )
}

function formatDate(value) {
    if (!value) return 'N/A'
    return new Date(value).toLocaleString()
}

export default function RoomChangeDetailsModal({
    open,
    onClose,
    request,
}) {
    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Room Change Request Details"
            maxWidth="max-w-3xl"
        >
            {request && (
                <div className="space-y-6">
                    <div className="flex flex-col gap-4 rounded-2xl bg-primary p-6 text-white sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[1px] text-white/70">
                                Request #{request.id}
                            </p>

                            <h3 className="mt-2 font-heading text-2xl font-black">
                                {request.student_name}
                            </h3>

                            <p className="mt-1 text-sm text-white/80">
                                {request.reg_number}
                            </p>
                        </div>

                        <StatusBadge status={request.status} />
                    </div>

                    <section>
                        <h4 className="mb-4 text-lg font-black text-[#1a1a1a]">
                            Student and Request
                        </h4>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <DetailItem
                                icon={<User size={15} />}
                                label="Student"
                                value={request.student_name}
                            />

                            <DetailItem
                                icon={<IdCard size={15} />}
                                label="Registration"
                                value={request.reg_number}
                            />

                            <DetailItem
                                icon={<CalendarDays size={15} />}
                                label="Submitted"
                                value={formatDate(request.created_at)}
                            />

                            <DetailItem
                                icon={<MessageSquareText size={15} />}
                                label="Status"
                                value={request.status?.replaceAll('_', ' ')}
                            />
                        </div>
                    </section>

                    <section className="border-t border-[#f0eaea] pt-6">
                        <h4 className="mb-4 text-lg font-black text-[#1a1a1a]">
                            Current Allocation
                        </h4>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <DetailItem
                                icon={<Building2 size={15} />}
                                label="Building"
                                value={request.building_name}
                            />

                            <DetailItem
                                icon={<Layers3 size={15} />}
                                label="Block"
                                value={request.block_prefix}
                            />

                            <DetailItem
                                icon={<BedDouble size={15} />}
                                label="Room"
                                value={request.room_number}
                            />

                            <DetailItem
                                icon={<BedDouble size={15} />}
                                label="Bed"
                                value={request.bed_number}
                            />
                        </div>
                    </section>

                    <section className="rounded-2xl border border-[#f0eaea] bg-white p-5">
                        <div className="mb-3 flex items-center gap-2">
                            <MessageSquareText
                                size={18}
                                className="text-primary"
                            />

                            <h4 className="font-black text-[#1a1a1a]">
                                Reason for Room Change
                            </h4>
                        </div>

                        <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#555]">
                            {request.reason || 'No reason was provided.'}
                        </p>
                    </section>

                    <div className="flex justify-end border-t border-[#f0eaea] pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-[#eadada] px-5 py-2.5 text-sm font-semibold text-[#555] transition hover:border-primary hover:text-primary"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    )
}
