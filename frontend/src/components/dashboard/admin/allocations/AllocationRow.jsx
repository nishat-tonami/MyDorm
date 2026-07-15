import StatusBadge from "../../StatusBadge";

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString();
};

const AllocationRow = ({
    allocation,
    onView,
    onVacate,
}) => {
    return (
        <tr className="border-t border-gray-100 hover:bg-gray-50">
            <td className="px-5 py-4 font-medium text-gray-900">
                {allocation.name}
            </td>

            <td className="px-5 py-4 text-gray-600">
                {allocation.reg_number}
            </td>

            <td className="px-5 py-4">
                {allocation.building_name}
            </td>

            <td className="px-5 py-4">
                {allocation.block_name}
            </td>

            <td className="px-5 py-4">
                {allocation.room_number}
            </td>

            <td className="px-5 py-4">
                {allocation.bed_number}
            </td>

            <td className="px-5 py-4">
                {formatDate(allocation.start_date)}
            </td>

            <td className="px-5 py-4">
                {formatDate(allocation.end_date)}
            </td>

            <td className="px-5 py-4">
                <StatusBadge status={allocation.status} />
            </td>

            <td className="px-5 py-4">
                <div className="flex justify-end gap-2">

                    <button
                        onClick={() => onView(allocation)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                        View
                    </button>

                    {allocation.status === "active" ? (
                        <button
                            onClick={() => onVacate(allocation)}
                            className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                        >
                            Vacate
                        </button>
                    ) : (
                        <button
                            disabled
                            className="cursor-not-allowed rounded-lg bg-gray-200 px-3 py-2 text-sm font-medium text-gray-500"
                        >
                            Vacated
                        </button>
                    )}

                </div>
            </td>
        </tr>
    );
};

export default AllocationRow;