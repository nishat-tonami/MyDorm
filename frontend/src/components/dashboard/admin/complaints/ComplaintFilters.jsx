import DataToolbar from "../../DataToolbar";
import SearchInput from "../../SearchInput";
import StatusTabs from "../../StatusTabs";

const tabs = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "In Progress", value: "in_progress" },
    { label: "Resolved", value: "resolved" },
    { label: "Rejected", value: "rejected" },
];

const ComplaintFilters = ({
    search,
    setSearch,
    status,
    setStatus,
}) => {
    return (
        <DataToolbar
            left={
                <StatusTabs
                    tabs={tabs}
                    value={status}
                    onChange={setStatus}
                />
            }
            right={
                <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search student, registration or subject..."
                />
            }
        />
    );
};

export default ComplaintFilters;