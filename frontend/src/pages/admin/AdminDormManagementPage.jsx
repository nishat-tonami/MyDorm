import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import LoadingState from "../../components/dashboard/LoadingState";
import SectionBox from "../../components/dashboard/SectionBox";

import BuildingCard from "../../components/dashboard/admin/dorm/BuildingCard";
import BuildingModal from "../../components/dashboard/admin/dorm/BuildingModal";
import ConfirmModal from "../../components/dashboard/ConfirmModal";
import FilterSelect from "../../components/dashboard/FilterSelect";

import { showErrorToast, showSuccessToast } from "../../utils/toast";

import { adminApi } from "../../services/adminApi";

const AdminDormManagementPage = () => {
    const [dorm, setDorm] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showBuildingModal, setShowBuildingModal] = useState(false);
    const [creatingBuilding, setCreatingBuilding] = useState(false);

    const [editingBuilding, setEditingBuilding] = useState(null);

    const [statusModalOpen, setStatusModalOpen] = useState(false);
    const [selectedStatusBuilding, setSelectedStatusBuilding] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    
    const [blockStatusModalOpen, setBlockStatusModalOpen] = useState(false);
    const [selectedBlock, setSelectedBlock] = useState(null);
    const [updatingBlockStatus, setUpdatingBlockStatus] = useState(false);

    const [statusFilter, setStatusFilter] = useState("all");

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedBuilding, setSelectedBuilding] = useState(null);
    const [deletingBuilding, setDeletingBuilding] = useState(false);

    const closeDeleteModal = () => {
        setDeleteModalOpen(false);
        setSelectedBuilding(null);
    };

    const fetchDormHierarchy = async () => {
        try {
            setLoading(true);

            const { data } = await adminApi.getDormHierarchy();
            setDorm(data);
        } catch (err) {
            console.error(err);
            showErrorToast("Failed to load dorm hierarchy.");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleBuildingStatus = async () => {
        if (!selectedStatusBuilding) return;

        const newStatus =
            selectedStatusBuilding.status === "active"
                ? "maintenance"
                : "active";

        try {
            setUpdatingStatus(true);

            await adminApi.updateBuildingStatus(
                selectedStatusBuilding.id,
                newStatus
            );

            await fetchDormHierarchy();

            showSuccessToast(
                `Building marked as ${newStatus}.`
            );

            setStatusModalOpen(false);
            setSelectedStatusBuilding(null);
        } catch (err) {
            console.error(err);

            showErrorToast(
                err.response?.data?.message ||
                "Failed to update building status."
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleToggleBlockStatus = async () => {
        if (!selectedBlock) return;

        const newStatus =
            selectedBlock.status === "active"
                ? "maintenance"
                : "active";

        try {
            setUpdatingBlockStatus(true);

            await adminApi.updateBlockStatus(
                selectedBlock.id,
                newStatus
            );

            await fetchDormHierarchy();

            showSuccessToast(
                `Block marked as ${newStatus}.`
            );

            setBlockStatusModalOpen(false);
            setSelectedBlock(null);
        } catch (err) {
            console.error(err);

            showErrorToast(
                err.response?.data?.message ||
                "Failed to update block status."
            );
        } finally {
            setUpdatingBlockStatus(false);
        }
    };

    const handleCreateBuilding = async (form) => {
        try {
            setCreatingBuilding(true);

            await adminApi.addBuilding(form);

            await fetchDormHierarchy();

            setShowBuildingModal(false);

            showSuccessToast("Building created successfully.");
        } catch (err) {
            console.error(err);

            showErrorToast(
                err.response?.data?.message ||
                "Failed to create building."
            );
        } finally {
            setCreatingBuilding(false);
        }
    };

    const handleUpdateBuilding = async (form) => {
        if (!editingBuilding) return;

        try {
            setCreatingBuilding(true);

            await adminApi.updateBuilding(editingBuilding.id, {
                name: form.name,
                description: form.description,
            });

            await fetchDormHierarchy();

            showSuccessToast("Building updated successfully.");

            setShowBuildingModal(false);
            setEditingBuilding(null);
        } catch (err) {
            console.error(err);

            showErrorToast(
                err.response?.data?.message ||
                "Failed to update building."
            );
        } finally {
            setCreatingBuilding(false);
        }
    };

    const handleDeleteBuilding = async () => {
        if (!selectedBuilding) return;

        try {
            setDeletingBuilding(true);

            await adminApi.deleteBuilding(selectedBuilding.id);

            await fetchDormHierarchy();

            showSuccessToast("Building deleted successfully.");

            closeDeleteModal();
        } catch (err) {
            console.error(err);

            showErrorToast(
                err.response?.data?.message ||
                "Failed to delete building."
            );
        } finally {
            setDeletingBuilding(false);
        }
    };

    useEffect(() => {
        fetchDormHierarchy();
    }, []);

    if (loading) {
        return <LoadingState />;
    }
    
    const statusOptions = [
        { value: "all", label: "All Beds" },
        { value: "available", label: "Available Beds" },
        { value: "occupied", label: "Occupied Beds" },
        { value: "maintenance", label: "Maintenance Beds" },
    ];

    const filteredDorm = dorm
        .map((building) => {
            const filteredBlocks = building.blocks
                .map((block) => {
                    const filteredRooms = block.rooms
                        .map((room) => {
                            const filteredBeds =
                                statusFilter === "all"
                                    ? room.beds
                                    : room.beds.filter(
                                        (bed) =>
                                            bed.status === statusFilter
                                    );

                            return {
                                ...room,
                                beds: filteredBeds,
                            };
                        })
                        .filter((room) => room.beds.length);

                    return {
                        ...block,
                        rooms: filteredRooms,
                    };
                })
                .filter((block) => block.rooms.length);

            return {
                ...building,
                blocks: filteredBlocks,
            };
        })
        .filter((building) => building.blocks.length);

    return (
        <>
            <div className="mt-8">
                <SectionBox
                    title="Buildings"
                    subtitle="Manage buildings, blocks, rooms, and beds."
                    actions={
                        <div className="flex items-center gap-3">
                            <div className="w-52">
                                <FilterSelect
                                    value={statusFilter}
                                    onChange={setStatusFilter}
                                    options={statusOptions}
                                    placeholder="Filter Status"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setEditingBuilding(null);
                                    setShowBuildingModal(true);
                                }}
                                className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-white transition hover:opacity-90"
                            >
                                <Plus size={18} />
                                Add Building
                            </button>
                        </div>
                    }
                >
                    <div className="space-y-6">
                        {filteredDorm.length === 0 ? (
                            <p className="py-10 text-center text-gray-500">
                                No buildings match the selected filter.
                            </p>
                        ) : (
                            filteredDorm.map((building) => (
                                <BuildingCard
                                    key={building.id}
                                    building={building}
                                    onEdit={() => {
                                        setEditingBuilding(building);
                                        setShowBuildingModal(true);
                                    }}
                                    onDelete={() => {
                                        setSelectedBuilding(building);
                                        setDeleteModalOpen(true);
                                    }}
                                    onToggleStatus={(building) => {
                                        setSelectedStatusBuilding(building);
                                        setStatusModalOpen(true);
                                    }}
                                    onToggleBlockStatus={(block) => {
                                        setSelectedBlock(block);
                                        setBlockStatusModalOpen(true);
                                    }}
                                />
                            ))
                        )}
                    </div>
                </SectionBox>
            </div>

            <BuildingModal
                open={showBuildingModal}
                onClose={() => {
                    setShowBuildingModal(false);
                    setEditingBuilding(null);
                }}
                onSubmit={
                    editingBuilding
                        ? handleUpdateBuilding
                        : handleCreateBuilding
                }
                loading={creatingBuilding}
                mode={
                    editingBuilding
                        ? "edit"
                        : "create"
                }
                initialData={editingBuilding}
            />
            <ConfirmModal
                open={deleteModalOpen}
                onClose={closeDeleteModal}
                onConfirm={handleDeleteBuilding}
                loading={deletingBuilding}
                danger
                title="Delete Building"
                confirmText="Delete Building"
                message={
                    selectedBuilding
                        ? `Are you sure you want to delete "${selectedBuilding.name}"? This will permanently delete all associated blocks, rooms, and beds.`
                        : ""
                }
            />
            <ConfirmModal
                open={statusModalOpen}
                onClose={() => {
                    setStatusModalOpen(false);
                    setSelectedStatusBuilding(null);
                }}
                onConfirm={handleToggleBuildingStatus}
                title={
                    selectedStatusBuilding?.status === "active"
                        ? "Mark Building as Maintenance"
                        : "Restore Building"
                }
                message={
                    selectedStatusBuilding?.status === "active"
                        ? `Are you sure you want to mark "${selectedStatusBuilding?.name}" as under maintenance?`
                        : `Are you sure you want to restore "${selectedStatusBuilding?.name}" to active status?`
                }
                confirmText={
                    selectedStatusBuilding?.status === "active"
                        ? "Mark Maintenance"
                        : "Restore"
                }
                loading={updatingStatus}
            />

            <ConfirmModal
                open={blockStatusModalOpen}
                onClose={() => {
                    setBlockStatusModalOpen(false);
                    setSelectedBlock(null);
                }}
                onConfirm={handleToggleBlockStatus}
                title={
                    selectedBlock?.status === "active"
                        ? "Mark Block as Maintenance"
                        : "Restore Block"
                }
                message={
                    selectedBlock?.status === "active"
                        ? `Are you sure you want to mark "${selectedBlock?.name}" as under maintenance?`
                        : `Are you sure you want to restore "${selectedBlock?.name}" to active status?`
                }
                confirmText={
                    selectedBlock?.status === "active"
                        ? "Mark Maintenance"
                        : "Restore"
                }
                loading={updatingBlockStatus}
            />
            
        </>
    );
};

export default AdminDormManagementPage;