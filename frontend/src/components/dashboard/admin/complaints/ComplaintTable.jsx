import ComplaintRow from "./ComplaintRow";

const ComplaintTable = ({
    complaints,
    onView,
    onStatus,
}) => {
    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full table-fixed">

                    <colgroup>
                        <col className="w-[20%]" /> {/* Student */}
                        <col className="w-[15%]" /> {/* Registration */}
                        <col className="w-[25%]" /> {/* Subject */}
                        <col className="w-[13%]" /> {/* Submitted */}
                        <col className="w-[12%]" /> {/* Status */}
                        <col className="w-[15%]" /> {/* Actions */}
                    </colgroup>

                    <thead className="bg-gray-50">
                        <tr className="text-left text-sm font-medium text-gray-600">
                            <th className="px-5 py-4">Student</th>
                            <th className="px-5 py-4">Registration</th>
                            <th className="px-5 py-4">Subject</th>
                            <th className="px-5 py-4">Submitted</th>
                            <th className="px-5 py-4">Status</th>
                            <th className="px-5 py-4">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {complaints.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="py-20"
                                >
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="mb-5 rounded-full bg-gray-100 p-4">
                                            <svg
                                                className="h-8 w-8 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.5"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M8 10h8M8 14h5m-9 5h16a2 2 0 002-2V5a2 2 0 00-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                />
                                            </svg>
                                        </div>

                                        <h3 className="text-lg font-semibold text-gray-800">
                                            No complaints found
                                        </h3>

                                        <p className="mt-2 text-sm text-gray-500">
                                            Try changing the filters or search keyword.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            complaints.map((complaint) => (
                                <ComplaintRow
                                    key={complaint.id}
                                    complaint={complaint}
                                    onView={onView}
                                    onStatus={onStatus}
                                />
                            ))
                        )}
                    </tbody>

                </table>
            </div>
        </div>
    );
};

export default ComplaintTable;