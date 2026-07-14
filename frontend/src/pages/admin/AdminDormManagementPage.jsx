import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import Breadcrumb from "../../components/dashboard/Breadcrumb";
import LoadingState from "../../components/dashboard/LoadingState";
import PageHeader from "../../components/dashboard/PageHeader";
import SectionBox from "../../components/dashboard/SectionBox";

import BuildingCard from "../../components/dashboard/admin/dorm/BuildingCard";
import BuildingModal from "../../components/dashboard/admin/dorm/BuildingModal";
import ConfirmModal from "../../components/dashboard/ConfirmModal";

import { showErrorToast, showSuccessToast } from "../../utils/toast";

import { adminApi } from "../../services/adminApi";

const AdminDormManagementPage = () => {
    const [dorm, setDorm] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showBuildingModal, setShowBuildingModal] = useState(false);
    const [creatingBuilding, setCreatingBuilding] = useState(false);

    const [editingBuilding, setEditingBuilding] = useState(null);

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

    return (
        <>
            <Breadcrumb />

            <PageHeader
                title="Dorm Management"
                description="Manage buildings, blocks, rooms, and beds."
                actions={
                    <button
                        type="button"
                        onClick={() => {
                            setEditingBuilding(null);
                            setShowBuildingModal(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                    >
                        <Plus size={18} />
                        Add Building
                    </button>
                }
            />

            <div className="mt-8">
                <SectionBox>
                    <div className="space-y-6">
                        {dorm.map((building) => (
                            <BuildingCard
                                key={building.id}
                                building={building}
                                onEdit={(building) => {
                                    setEditingBuilding(building);
                                    setShowBuildingModal(true);
                                }}
                                onDelete={(building) => {
                                    setSelectedBuilding(building);
                                    setDeleteModalOpen(true);
                                }}
                            />
                        ))}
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
        </>
    );
};

export default AdminDormManagementPage;