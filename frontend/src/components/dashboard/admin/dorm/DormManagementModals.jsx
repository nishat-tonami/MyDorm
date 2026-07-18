import ConfirmModal from "../../ConfirmModal.jsx"

import {
    STATUS_LABELS,
} from "../../../../constants/adminDorm.js"

import BuildingModal from "./BuildingModal.jsx"
import RoomDetailsModal from "./RoomDetailsModal.jsx"

const DormManagementModals = ({ manager }) => {
    const {
        selectedBuilding,
        selectedBlock,
        selectedRoom,
        showBuildingModal,
        editingBuilding,
        savingBuilding,
        closeBuildingModal,
        handleBuildingSubmit,
        deleteModalOpen,
        deletingBuilding,
        closeDeleteBuilding,
        handleDeleteBuilding,
        statusTarget,
        updatingStatus,
        nextStatus,
        closeStatusConfirmation,
        handleStatusUpdate,
        closeRoom,
        openStatusConfirmation,
    } = manager

    const statusLabel = statusTarget
        ? STATUS_LABELS[statusTarget.type]
        : ""

    const statusTitle =
        nextStatus === "maintenance"
            ? `Mark ${statusLabel} as Maintenance`
            : `Restore ${statusLabel}`

    const statusMessage = statusTarget
        ? nextStatus === "maintenance"
            ? `Are you sure you want to mark ${statusLabel.toLowerCase()} "${statusTarget.name}" as under maintenance?`
            : `Are you sure you want to restore ${statusLabel.toLowerCase()} "${statusTarget.name}"?`
        : ""

    return (
        <>
            <BuildingModal
                open={showBuildingModal}
                onClose={closeBuildingModal}
                onSubmit={handleBuildingSubmit}
                loading={savingBuilding}
                mode={editingBuilding ? "edit" : "create"}
                initialData={editingBuilding}
            />

            <ConfirmModal
                open={deleteModalOpen}
                onClose={closeDeleteBuilding}
                onConfirm={handleDeleteBuilding}
                loading={deletingBuilding}
                danger
                title="Delete Building"
                confirmText="Delete Building"
                message={
                    selectedBuilding
                        ? `Are you sure you want to delete "${selectedBuilding.name}"? This permanently removes all associated blocks, rooms, and beds.`
                        : ""
                }
            />

            <ConfirmModal
                open={Boolean(statusTarget)}
                onClose={closeStatusConfirmation}
                onConfirm={handleStatusUpdate}
                loading={updatingStatus}
                danger={nextStatus === "maintenance"}
                zIndex="z-[70]"
                title={statusTitle}
                confirmText={
                    nextStatus === "maintenance"
                        ? "Mark Maintenance"
                        : "Restore"
                }
                message={statusMessage}
            />

            <RoomDetailsModal
                open={Boolean(selectedRoom)}
                onClose={closeRoom}
                room={selectedRoom}

                buildingName={
                    selectedBuilding?.name
                }
                blockName={
                    selectedBlock?.name
                }

                buildingStatus={
                    selectedBuilding?.status
                }
                blockStatus={
                    selectedBlock?.status
                }

                onToggleRoomStatus={(room) =>
                    openStatusConfirmation(
                        "room",
                        room
                    )
                }
                onToggleBedStatus={(bed) =>
                    openStatusConfirmation(
                        "bed",
                        bed
                    )
                }
            />
        </>
    )
}

export default DormManagementModals
