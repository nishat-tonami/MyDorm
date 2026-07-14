import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

import StatusBadge from '../StatusBadge.jsx'

export default function RecentComplaintsTable({
    complaints = [],
}) {
    return (
        <div className="bg-white border border-[#f0eaea] rounded-2xl shadow-sm overflow-hidden min-h-[460px]">
            <div className="flex items-center justify-between px-6 py-6 border-b border-[#f5eeee]">
                <div>
                    <h2 className="font-heading text-[28px] font-bold text-[#1a1a1a]">
                        Recent Complaints
                    </h2>

                    <p className="text-sm text-[#777] mt-1">
                        Latest complaints submitted by students.
                    </p>
                </div>

                <Link
                    to="/admin/complaints"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                    View all
                    <ChevronRight size={17} />
                </Link>
            </div>

            <table className="w-full">
                <thead>
                    <tr className="border-b border-[#f5eeee] text-left text-[15px] text-[#777]">
                        <th className="px-6 py-5 font-semibold">
                            Student
                        </th>

                        <th className="px-6 py-5 font-semibold">
                            Subject
                        </th>

                        <th className="px-6 py-5 font-semibold">
                            Status
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {complaints.length === 0 ? (
                        <tr>
                            <td
                                colSpan={3}
                                className="py-16 text-center text-[#999]"
                            >
                                No recent complaints.
                            </td>
                        </tr>
                    ) : (
                        complaints.map((complaint) => (
                            <tr
                                key={complaint.id}
                                className="border-b border-[#f8f3f3] last:border-0 hover:bg-[#fcfbfb]"
                            >
                                <td className="px-6 py-5 text-[15px] font-medium">
                                    {complaint.name}
                                </td>

                                <td className="px-6 py-5 text-[15px] text-[#666]">
                                    {complaint.subject}
                                </td>

                                <td className="px-6 py-5">
                                    <StatusBadge
                                        status={complaint.status}
                                    />
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    )
}