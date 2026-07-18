import FilterSelect from "../../FilterSelect";

const AllocationFilters = ({
    filters,
    setFilters,
    buildingOptions,
    departmentOptions,
    sessionOptions,
}) => {
    const handleChange = (field, value) => {
        setFilters((prev) => ({
            ...prev,
            page: 1,
            [field]: value,
        }));
    };

    const allocationViewOptions = [
        {
            value: "current",
            label: "Current Allocations",
        },
        {
            value: "history",
            label: "Allocation History",
        },
        {
            value: "all",
            label: "All Allocations",
        },
    ];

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

                <FilterSelect
                    value={filters.building}
                    onChange={(value) =>
                        handleChange("building", value)
                    }
                    options={[
                        {
                            value: "",
                            label: "All Buildings",
                        },
                        ...buildingOptions,
                    ]}
                    placeholder="All Buildings"
                />

                <FilterSelect
                    value={filters.department}
                    onChange={(value) =>
                        handleChange("department", value)
                    }
                    options={[
                        {
                            value: "",
                            label: "All Departments",
                        },
                        ...departmentOptions,
                    ]}
                    placeholder="All Departments"
                />

                <FilterSelect
                    value={filters.session}
                    onChange={(value) =>
                        handleChange("session", value)
                    }
                    options={[
                        {
                            value: "",
                            label: "All Sessions",
                        },
                        ...sessionOptions,
                    ]}
                    placeholder="All Sessions"
                />

                <FilterSelect
                    value={filters.view}
                    onChange={(value) =>
                        handleChange("view", value)
                    }
                    options={allocationViewOptions}
                />

            </div>
        </div>
    );
};

export default AllocationFilters;