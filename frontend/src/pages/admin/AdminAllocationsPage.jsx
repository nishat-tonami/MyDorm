import { useEffect, useState } from "react";

import { adminApi } from "../../services/adminApi";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import ConfirmModal from "../../components/dashboard/ConfirmModal";
import LoadingState from "../../components/dashboard/LoadingState";

import AllocationFilters from "../../components/dashboard/admin/allocations/AllocationFilters";
import AllocationTable from "../../components/dashboard/admin/allocations/AllocationTable";
import ViewAllocationModal from "../../components/dashboard/admin/allocations/ViewAllocationModal";

const AdminAllocationsPage = () => {
    const [loading, setLoading] = useState(true);

    const [allocations, setAllocations] = useState([]);

    const [filters, setFilters] = useState({
        search: "",
        building: "",
        department: "",
        session: "",
        status: "",
        view: "current",
        page: 1,
        limit: 10,
    });

    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    
    const [initialLoading, setInitialLoading] = useState(true);

    const [selectedAllocation, setSelectedAllocation] = useState(null);

    const [vacateOpen, setVacateOpen] = useState(false);

    const [vacating, setVacating] = useState(false);

    const [viewOpen, setViewOpen] = useState(false);

    const [viewLoading, setViewLoading] = useState(false);

    const [selectedAllocationDetails, setSelectedAllocationDetails] = useState(null);

    const fetchAllocations = async () => {
        try {
            if (initialLoading) {
                setLoading(true);
            }

            const { data } = await adminApi.getAllocations(filters);

            setAllocations(data.allocations);
            setPagination(data.pagination);
        } catch (error) {
            console.error(error);

            showErrorToast(
                error.response?.data?.error ||
                "Failed to load allocations."
            );
        } finally {
            setLoading(false);
            setInitialLoading(false);
        }
    };
   
    const handleVacate = async () => {
        if (!selectedAllocation) return;

        try {
            setVacating(true);

            const { data } =
                await adminApi.vacateAllocation(selectedAllocation.id);

            showSuccessToast(data.message);

            setVacateOpen(false);

            setSelectedAllocation(null);

            fetchAllocations();

        } catch (error) {

            console.error(error);

            showErrorToast(
                error.response?.data?.error ||
                "Failed to vacate allocation."
            );

        } finally {

            setVacating(false);

        }
    };
    
    const handleView = async (allocation) => {
        try {
            setViewOpen(true);
            setViewLoading(true);
            setSelectedAllocationDetails(null);

            const { data } = await adminApi.getAllocationDetails(allocation.id);

            setSelectedAllocationDetails(data);

        } catch (error) {

            console.error(error);

            showErrorToast(
                error.response?.data?.error ||
                "Failed to load allocation."
            );

            setViewOpen(false);

        } finally {

            setViewLoading(false);

        }
    };

    const buildingOptions = [
        ...new Map(
            allocations.map((allocation) => [
                allocation.building_id,
                {
                    value: String(allocation.building_id),
                    label: allocation.building_name,
                },
            ])
        ).values(),
    ];

    const departmentOptions = [
        ...new Set(
            allocations.map(
                (allocation) => allocation.department
            )
        ),
    ]
        .filter(Boolean)
        .map((department) => ({
            value: department,
            label: department,
        }));

    const sessionOptions = [
        ...new Set(
            allocations.map(
                (allocation) => allocation.session
            )
        ),
    ]
        .filter(Boolean)
        .map((session) => ({
            value: session,
            label: session,
        }));

    useEffect(() => {
        fetchAllocations();
    }, [filters]);

    if (initialLoading && loading) {
        return <LoadingState />;
    }

    return (
        <div className="space-y-8">

            <AllocationFilters
                filters={filters}
                setFilters={setFilters}
                buildingOptions={buildingOptions}
                departmentOptions={departmentOptions}
                sessionOptions={sessionOptions}
            />

            <AllocationTable
                allocations={allocations}
                onView={handleView}
                onVacate={(allocation) => {
                    setSelectedAllocation(allocation);
                    setVacateOpen(true);
                }}
            />

            <ViewAllocationModal
                open={viewOpen}
                onClose={() => {
                    setViewOpen(false);
                    setSelectedAllocationDetails(null);
                }}
                allocation={selectedAllocationDetails}
                loading={viewLoading}
            />

            <ConfirmModal
                open={vacateOpen}
                title="Vacate Allocation"
                message="Are you sure you want to vacate this room allocation? The bed will become available again."
                confirmText="Vacate"
                confirmVariant="danger"
                loading={vacating}
                onConfirm={handleVacate}
                onClose={() => {
                    setVacateOpen(false);
                    setSelectedAllocation(null);
                }}
            />

        </div>
    );
};

export default AdminAllocationsPage;