import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

import StatusBadge from '../StatusBadge.jsx'

export default function RecentApplicationsTable({
    applications = [],
}) {
    return (
        <div className="bg-white border border-[#f0eaea] rounded-2xl shadow-sm overflow-hidden min-h-[460px]">
            <div className="flex items-center justify-between px-7 py-6 border-b border-[#f5eeee]">
                <div>
                    <h2 className="font-heading text-[28px] font-bold text-[#1a1a1a]">
                        Recent Applications
                    </h2>

                    <p className="text-sm text-[#777] mt-1">
                        Latest dorm seat applications.
                    </p>
                </div>

                <Link
                    to="/admin/applications"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                    View all
                    <ChevronRight size={17} />
                </Link>
            </div>

            <table className="w-full">
                <thead>
                    <tr className="text-left text-[15px] text-[#777] border-b border-[#f5eeee]">
                        <th className="px-7 py-5 font-semibold">
                            Student
                        </th>

                        <th className="px-7 py-5 font-semibold">
                            Registration
                        </th>

                        <th className="px-7 py-5 font-semibold">
                            Status
                        </th>

                        <th className="px-7 py-5 font-semibold">
                            Applied
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {applications.length === 0 ? (
                        <tr>
                            <td
                                colSpan={4}
                                className="py-16 text-center text-[#999]"
                            >
                                No recent applications.
                            </td>
                        </tr>
                    ) : (
                        applications.map((application) => (
                            <tr
                                key={application.id}
                                className="border-b border-[#f8f3f3] last:border-0 hover:bg-[#fcfbfb] transition-colors"
                            >
                                <td className="px-7 py-5 text-[15px] font-medium text-[#1a1a1a]">
                                    {application.name}
                                </td>

                                <td className="px-7 py-5 text-[15px] text-[#666]">
                                    {application.reg_number}
                                </td>

                                <td className="px-7 py-5">
                                    <StatusBadge status={application.status} />
                                </td>

                                <td className="px-7 py-5 text-[15px] text-[#666]">
                                    {new Date(
                                        application.applied_at
                                    ).toLocaleDateString()}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    )
}