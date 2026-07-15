import StatusBadge from "../../StatusBadge";

const ComplaintRow = ({
    complaint,
    onView,
    onStatus,
}) => {
    return (
        <tr className="border-t border-gray-100 hover:bg-gray-50">
            <td className="px-5 py-4 font-medium">
                {complaint.student_name}
            </td>

            <td className="px-5 py-4">
                {complaint.reg_number}
            </td>

            <td className="px-5 py-4">
                <p
                    className="max-w-[220px] truncate"
                    title={complaint.subject}
                >
                    {complaint.subject}
                </p>
            </td>

            <td className="px-5 py-4">
                {new Date(complaint.created_at).toLocaleDateString()}
            </td>

            <td className="px-5 py-4">
                <StatusBadge status={complaint.status} />
            </td>

            <td className="px-5 py-4">
                <div className="flex justify-end items-center gap-4">
                    <button
                        onClick={() => onView(complaint)}
                        className="text-primary hover:underline"
                    >
                        View Details
                    </button>

                    <button
                        disabled={
                            complaint.status === "resolved" ||
                            complaint.status === "rejected"
                        }
                        onClick={() => onStatus(complaint)}
                        className="rounded-lg bg-primary px-4 py-2 text-sm text-white hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Update
                    </button>
                </div>
            </td>
        </tr>
    );
};

export default ComplaintRow;