import { useEffect, useMemo, useState } from "react"

import {
    ROOMS_PER_PAGE,
    STATUS_API_METHODS,
    STATUS_LABELS,
} from "../constants/adminDorm.js"
import { adminApi } from "../services/adminApi.js"
import {
    showErrorToast,
    showSuccessToast,
} from "../utils/toast.js"

const getItemName = (item) =>
    item?.name || item?.room_number || item?.bed_number || "Unknown"

export default function useAdminDormManagement() {
    const [dorm, setDorm] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedBuildingId, setSelectedBuildingId] = useState(null)
    const [selectedBlockId, setSelectedBlockId] = useState(null)
    const [selectedRoomId, setSelectedRoomId] = useState(null)
    const [buildingSearch, setBuildingSearch] = useState("")
    const [roomSearch, setRoomSearch] = useState("")
    const [selectedFloor, setSelectedFloor] = useState("")
    const [roomPage, setRoomPage] = useState(1)

    const [showBuildingModal, setShowBuildingModal] = useState(false)
    const [editingBuilding, setEditingBuilding] = useState(null)
    const [savingBuilding, setSavingBuilding] = useState(false)
    const [deleteModalOpen, setDeleteModalOpen] = useState(false)
    const [deletingBuilding, setDeletingBuilding] = useState(false)
    const [statusTarget, setStatusTarget] = useState(null)
    const [updatingStatus, setUpdatingStatus] = useState(false)

    const fetchDormHierarchy = async ({ showLoader = true } = {}) => {
        try {
            if (showLoader) setLoading(true)

            const { data } = await adminApi.getDormHierarchy()
            const nextDorm = Array.isArray(data) ? data : []

            setDorm(nextDorm)
            setSelectedBuildingId((currentId) => {
                const stillExists = nextDorm.some(
                    (building) => building.id === currentId
                )

                return stillExists
                    ? currentId
                    : nextDorm[0]?.id || null
            })
        } catch (error) {
            console.error("Fetch dorm hierarchy error:", error)
            showErrorToast(
                error.response?.data?.message ||
                    "Failed to load dorm hierarchy."
            )
        } finally {
            if (showLoader) setLoading(false)
        }
    }

    useEffect(() => {
        fetchDormHierarchy()
    }, [])

    const selectedBuilding = useMemo(
        () =>
            dorm.find(
                (building) => building.id === selectedBuildingId
            ) || null,
        [dorm, selectedBuildingId]
    )

    useEffect(() => {
        if (!selectedBuilding) {
            setSelectedBlockId(null)
            return
        }

        setSelectedBlockId((currentId) => {
            const stillExists = selectedBuilding.blocks?.some(
                (block) => block.id === currentId
            )

            return stillExists
                ? currentId
                : selectedBuilding.blocks?.[0]?.id || null
        })
    }, [selectedBuilding])

    const selectedBlock = useMemo(
        () =>
            selectedBuilding?.blocks?.find(
                (block) => block.id === selectedBlockId
            ) || null,
        [selectedBuilding, selectedBlockId]
    )

    const selectedRoom = useMemo(
        () =>
            selectedBlock?.rooms?.find(
                (room) => room.id === selectedRoomId
            ) || null,
        [selectedBlock, selectedRoomId]
    )

    useEffect(() => {
        if (selectedRoomId && !selectedRoom) {
            setSelectedRoomId(null)
        }
    }, [selectedRoomId, selectedRoom])

    const filteredBuildings = useMemo(() => {
        const keyword = buildingSearch.trim().toLowerCase()
        if (!keyword) return dorm

        return dorm.filter((building) =>
            building.name.toLowerCase().includes(keyword)
        )
    }, [dorm, buildingSearch])

    const floorOptions = useMemo(() => {
        const floors = [
            ...new Set(
                (selectedBlock?.rooms || []).map(
                    (room) => room.floor
                )
            ),
        ].sort((first, second) => first - second)

        return [
            { value: "", label: "All Floors" },
            ...floors.map((floor) => ({
                value: String(floor),
                label: `Floor ${floor}`,
            })),
        ]
    }, [selectedBlock])

    const filteredRooms = useMemo(() => {
        const keyword = roomSearch.trim().toLowerCase()

        return (selectedBlock?.rooms || []).filter((room) => {
            const matchesSearch =
                !keyword ||
                String(room.room_number)
                    .toLowerCase()
                    .includes(keyword)

            const matchesFloor =
                !selectedFloor ||
                room.floor === Number(selectedFloor)

            return matchesSearch && matchesFloor
        })
    }, [selectedBlock, roomSearch, selectedFloor])

    useEffect(() => {
        setRoomPage(1)
    }, [selectedBuildingId, selectedBlockId, selectedFloor, roomSearch])

    const totalRoomPages = Math.max(
        1,
        Math.ceil(filteredRooms.length / ROOMS_PER_PAGE)
    )

    useEffect(() => {
        if (roomPage > totalRoomPages) {
            setRoomPage(totalRoomPages)
        }
    }, [roomPage, totalRoomPages])

    const paginatedRooms = useMemo(() => {
        const startIndex = (roomPage - 1) * ROOMS_PER_PAGE
        return filteredRooms.slice(
            startIndex,
            startIndex + ROOMS_PER_PAGE
        )
    }, [filteredRooms, roomPage])

    const handleSelectBuilding = (buildingId) => {
        setSelectedBuildingId(buildingId)
        setSelectedBlockId(null)
        setSelectedRoomId(null)
        setRoomSearch("")
        setSelectedFloor("")
        setRoomPage(1)
    }

    const handleSelectBlock = (blockId) => {
        setSelectedBlockId(blockId)
        setSelectedRoomId(null)
        setRoomSearch("")
        setSelectedFloor("")
        setRoomPage(1)
    }

    const openCreateBuilding = () => {
        setEditingBuilding(null)
        setShowBuildingModal(true)
    }

    const openEditBuilding = (building) => {
        setEditingBuilding(building)
        setShowBuildingModal(true)
    }

    const closeBuildingModal = () => {
        if (savingBuilding) return
        setShowBuildingModal(false)
        setEditingBuilding(null)
    }

    const handleCreateBuilding = async (form) => {
        try {
            setSavingBuilding(true)
            const { data } = await adminApi.addBuilding(form)

            await fetchDormHierarchy({ showLoader: false })

            if (data?.buildingId) {
                setSelectedBuildingId(data.buildingId)
            }

            setShowBuildingModal(false)
            showSuccessToast(
                data?.message || "Building created successfully."
            )
        } catch (error) {
            console.error("Create building error:", error)
            showErrorToast(
                error.response?.data?.message ||
                    "Failed to create building."
            )
        } finally {
            setSavingBuilding(false)
        }
    }

    const handleUpdateBuilding = async (form) => {
        if (!editingBuilding) return

        try {
            setSavingBuilding(true)
            const { data } = await adminApi.updateBuilding(
                editingBuilding.id,
                {
                    name: form.name,
                    description: form.description,
                }
            )

            await fetchDormHierarchy({ showLoader: false })
            setShowBuildingModal(false)
            setEditingBuilding(null)

            showSuccessToast(
                data?.message || "Building updated successfully."
            )
        } catch (error) {
            console.error("Update building error:", error)
            showErrorToast(
                error.response?.data?.message ||
                    "Failed to update building."
            )
        } finally {
            setSavingBuilding(false)
        }
    }

    const handleDeleteBuilding = async () => {
        if (!selectedBuilding) return

        try {
            setDeletingBuilding(true)
            const { data } = await adminApi.deleteBuilding(
                selectedBuilding.id
            )

            setDeleteModalOpen(false)
            await fetchDormHierarchy({ showLoader: false })

            showSuccessToast(
                data?.message || "Building deleted successfully."
            )
        } catch (error) {
            console.error("Delete building error:", error)
            showErrorToast(
                error.response?.data?.message ||
                    "Failed to delete building."
            )
        } finally {
            setDeletingBuilding(false)
        }
    }

    const openStatusConfirmation = (type, item) => {
        if (type === "bed" && item.status === "occupied") {
            showErrorToast(
                "Occupied beds must be vacated before changing their maintenance status."
            )
            return
        }

        setStatusTarget({
            type,
            id: item.id,
            name: getItemName(item),
            status: item.status,
        })
    }

    const nextStatus = statusTarget
        ? statusTarget.type === "bed"
            ? statusTarget.status === "maintenance"
                ? "available"
                : "maintenance"
            : statusTarget.status === "maintenance"
              ? "active"
              : "maintenance"
        : null

    const handleStatusUpdate = async () => {
        if (!statusTarget || !nextStatus) return

        const methodName = STATUS_API_METHODS[statusTarget.type]

        if (
            !methodName ||
            typeof adminApi[methodName] !== "function"
        ) {
            showErrorToast(
                `${STATUS_LABELS[statusTarget.type]} status API is not configured.`
            )
            return
        }

        try {
            setUpdatingStatus(true)
            const { data } = await adminApi[methodName](
                statusTarget.id,
                nextStatus
            )

            await fetchDormHierarchy({ showLoader: false })
            showSuccessToast(
                data?.message ||
                    `${STATUS_LABELS[statusTarget.type]} status updated successfully.`
            )
            setStatusTarget(null)
        } catch (error) {
            console.error("Update dorm status error:", error)
            showErrorToast(
                error.response?.data?.message ||
                    `Failed to update ${statusTarget.type} status.`
            )
        } finally {
            setUpdatingStatus(false)
        }
    }

    return {
        dorm,
        loading,
        selectedBuilding,
        selectedBlock,
        selectedRoom,
        selectedBuildingId,
        selectedBlockId,
        buildingSearch,
        setBuildingSearch,
        roomSearch,
        setRoomSearch,
        selectedFloor,
        setSelectedFloor,
        filteredBuildings,
        filteredRooms,
        floorOptions,
        paginatedRooms,
        roomPage,
        setRoomPage,
        totalRoomPages,
        roomsPerPage: ROOMS_PER_PAGE,
        handleSelectBuilding,
        handleSelectBlock,
        openRoom: setSelectedRoomId,
        closeRoom: () => setSelectedRoomId(null),
        showBuildingModal,
        editingBuilding,
        savingBuilding,
        openCreateBuilding,
        openEditBuilding,
        closeBuildingModal,
        handleBuildingSubmit: editingBuilding
            ? handleUpdateBuilding
            : handleCreateBuilding,
        deleteModalOpen,
        deletingBuilding,
        openDeleteBuilding: () => setDeleteModalOpen(true),
        closeDeleteBuilding: () => {
            if (!deletingBuilding) setDeleteModalOpen(false)
        },
        handleDeleteBuilding,
        statusTarget,
        updatingStatus,
        nextStatus,
        openStatusConfirmation,
        closeStatusConfirmation: () => {
            if (!updatingStatus) setStatusTarget(null)
        },
        handleStatusUpdate,
    }
}
