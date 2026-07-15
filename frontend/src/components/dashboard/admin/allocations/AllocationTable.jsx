import AllocationRow from "./AllocationRow";

const AllocationTable = ({
    allocations,
    onView,
    onVacate,
}) => {

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            <div className="overflow-x-auto">

                <table className="min-w-full">

                    <thead className="bg-gray-50">
                        <tr className="text-left text-sm text-gray-600">
                            <th className="px-5 py-3">Student</th>
                            <th className="px-5 py-3">Registration</th>
                            <th className="px-5 py-3">Building</th>
                            <th className="px-5 py-3">Block</th>
                            <th className="px-5 py-3">Room</th>
                            <th className="px-5 py-3">Bed</th>
                            <th className="px-5 py-3">Allocated</th>
                            <th className="px-5 py-3">Vacated</th>
                            <th className="px-5 py-3">Status</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {allocations.length === 0 ? (

                            <tr>

                                <td
                                    colSpan={10}
                                    className="py-16 text-center text-gray-500"
                                >
                                    No allocations found.
                                </td>

                            </tr>

                        ) : (

                                allocations.map((allocation) => (
                                    <AllocationRow
                                        key={allocation.id}
                                        allocation={allocation}
                                        onView={onView}
                                        onVacate={onVacate}
                                    />
                                ))

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
};

export default AllocationTable;