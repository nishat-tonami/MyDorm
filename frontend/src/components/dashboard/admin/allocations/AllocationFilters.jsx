const AllocationFilters = ({ filters, setFilters }) => {
    const handleChange = (field, value) => {
        setFilters((prev) => ({
            ...prev,
            page: 1,
            [field]: value,
        }));
    };

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="grid gap-4 lg:grid-cols-6">

                <input
                    type="text"
                    placeholder="Search name or registration..."
                    value={filters.search}
                    onChange={(e) =>
                        handleChange("search", e.target.value)
                    }
                    className="rounded-xl border border-gray-300 px-4 py-2 outline-none focus:border-primary lg:col-span-2"
                />

                <select
                    value={filters.building}
                    onChange={(e) =>
                        handleChange("building", e.target.value)
                    }
                    className="rounded-xl border border-gray-300 px-3 py-2"
                >
                    <option value="">All Buildings</option>
                </select>

                <select
                    value={filters.department}
                    onChange={(e) =>
                        handleChange("department", e.target.value)
                    }
                    className="rounded-xl border border-gray-300 px-3 py-2"
                >
                    <option value="">All Departments</option>
                </select>

                <select
                    value={filters.session}
                    onChange={(e) =>
                        handleChange("session", e.target.value)
                    }
                    className="rounded-xl border border-gray-300 px-3 py-2"
                >
                    <option value="">All Sessions</option>
                </select>

                <select
                    value={filters.view}
                    onChange={(e) =>
                        handleChange("view", e.target.value)
                    }
                    className="rounded-xl border border-gray-300 px-3 py-2"
                >
                    <option value="current">Current Allocations</option>
                    <option value="history">Allocation History</option>
                    <option value="all">All Allocations</option>
                </select>

            </div>
        </div>
    );
};

export default AllocationFilters;