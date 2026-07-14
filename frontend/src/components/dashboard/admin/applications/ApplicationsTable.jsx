import { Eye, CheckCircle, ArrowUpCircle, BedDouble } from "lucide-react";

import EmptyState from "../../EmptyState";
import SectionBox from "../../SectionBox";
import StatusBadge from "../../StatusBadge";

const ApplicationsTable = ({
    applications,
    onView,
    onReview,
    onAllocate,
    onPromote
}) => {
    if (applications.length === 0) {
        return (
            <SectionBox>
                <EmptyState message="No applications found." />
            </SectionBox>
        );
    }

    return (
        <SectionBox>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="border-b border-gray-200 text-left text-gray-500">
                        <tr>
                            <th className="px-4 py-3 font-medium">Student</th>
                            <th className="px-4 py-3 font-medium">Registration</th>
                            <th className="px-4 py-3 font-medium">Department</th>
                            <th className="px-4 py-3 font-medium">Session</th>
                            <th className="px-4 py-3 text-center font-medium">Applied Date</th>
                            <th className="px-4 py-3 text-center font-medium">Status</th>
                            <th className="px-4 py-3 font-medium text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {applications.map((application) => (
                            <tr
                                key={application.id}
                                className="hover:bg-gray-50"
                            >
                                <td className="px-4 py-4">
                                    <div className="font-medium text-gray-900">
                                        {application.name}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {application.email}
                                    </div>
                                </td>

                                <td className="px-4 py-4">
                                    {application.reg_number}
                                </td>

                                <td className="px-4 py-4">
                                    {application.department}
                                </td>

                                <td className="px-4 py-4">
                                    {application.session}
                                </td>

                                <td className="px-4 py-4 text-center">
                                    {new Date(
                                        application.applied_at
                                    ).toLocaleDateString()}
                                </td>

                                <td className="px-4 py-4">
                                    <div className="flex justify-center">
                                        <StatusBadge status={application.status} />
                                    </div>
                                </td>

                                <td className="px-4 py-4">
                                    <div className="flex justify-end items-center gap-6">
                                        <button
                                            onClick={() => onView(application)}
                                            className="text-sm font-medium text-primary hover:underline"
                                        >
                                            View Details
                                        </button>

                                        {application.status === "pending" && (
                                            <button
                                                onClick={() => onReview(application)}
                                                className="min-w-[100px] rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-white transition hover:bg-primary/90"
                                            >
                                                Review
                                            </button>
                                        )}

                                        {application.status === "approved" && (
                                            <button
                                                disabled={application.status !== "approved"}
                                                onClick={() => onAllocate(application)}
                                                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${application.status === "approved"
                                                        ? "bg-primary text-white hover:bg-primary-hover"
                                                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                                                    }`}
                                            >
                                                Allocate
                                            </button>
                                        )}

                                        {application.status === "waitlisted" && (
                                            <button
                                                onClick={() => onPromote(application)}
                                                className="min-w-[100px] rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-white transition hover:bg-primary/90"
                                            >
                                                Promote
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </SectionBox>
    );
};

export default ApplicationsTable;