import {
    CheckCircle2,
    Eye,
    XCircle,
} from 'lucide-react'

import EmptyState from '../../EmptyState.jsx'
import SectionBox from '../../SectionBox.jsx'
import StatusBadge from '../../StatusBadge.jsx'

function formatDate(value) {
    if(!value) return 'N/A'

    return new Date(value).toLocaleDateString(
        'en-GB',
        {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }
    )
}

function truncateText(text, maxLength = 70) {
    if (!text) return 'No reason provided.'
    if (text.length <= maxLength) return text
    return `${text.slice(0, maxLength)}...`
}

export default function RoomChangeRequestsTable({
    requests,
    onView,
    onApprove,
    onReject,
}) {
    return (
        <SectionBox>
            {requests.length === 0 ? (
                <EmptyState text="No room change requests found." />
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-[1040px] w-full text-sm">
                        <thead>
                            <tr className="border-b border-[#f0eaea] text-left text-[#777]">
                                <th className="px-4 py-3 font-semibold">
                                    Student
                                </th>

                                <th className="px-4 py-3 font-semibold">
                                    Current Allocation
                                </th>

                                <th className="px-4 py-3 font-semibold">
                                    Reason
                                </th>

                                <th className="px-4 py-3 text-center font-semibold">
                                    Submitted
                                </th>

                                <th className="px-4 py-3 text-center font-semibold">
                                    Status
                                </th>

                                <th className="px-4 py-3 text-right font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#f5eeee]">
                            {requests.map((request) => (
                                <tr
                                    key={request.id}
                                    className="transition hover:bg-[#fdfafa]"
                                >
                                    <td className="px-4 py-4">
                                        <p className="font-bold text-[#1a1a1a]">
                                            {request.student_name}
                                        </p>

                                        <p className="mt-1 text-xs text-[#888]">
                                            {request.reg_number}
                                        </p>
                                    </td>

                                    <td className="px-4 py-4">
                                        <p className="font-semibold text-[#333]">
                                            {request.building_name}
                                        </p>

                                        <p className="mt-1 text-xs text-[#777]">
                                            Block {request.block_prefix}
                                            {' • '}
                                            Room {request.room_number}
                                            {' • '}
                                            Bed {request.bed_number}
                                        </p>
                                    </td>

                                    <td className="max-w-[290px] px-4 py-4 text-[#666]">
                                        {truncateText(request.reason)}
                                    </td>

                                    <td className="px-4 py-4 text-center text-[#555]">
                                        {formatDate(request.created_at)}
                                    </td>

                                    <td className="px-4 py-4 text-center">
                                        <StatusBadge status={request.status} />
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => onView(request)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3 py-2 text-xs font-bold text-primary transition hover:bg-[#fdf0f1]"
                                            >
                                                <Eye size={15} />
                                                View
                                            </button>

                                            {request.status === 'pending' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onApprove(request)
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white transition hover:bg-primary-hover"
                                                    >
                                                        <CheckCircle2 size={15} />
                                                        Approve
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onReject(request)
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                                                    >
                                                        <XCircle size={15} />
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </SectionBox>
    )
}
