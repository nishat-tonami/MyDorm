import {
    useEffect,
    useMemo,
    useState,
} from "react"
import {
    Plus,
    RotateCcw,
    Wrench,
} from "lucide-react"

import LoadingState from "../../components/dashboard/LoadingState"
import SectionBox from "../../components/dashboard/SectionBox"
import SearchInput from "../../components/dashboard/SearchInput"
import FilterSelect from "../../components/dashboard/FilterSelect"
import StatusBadge from "../../components/dashboard/StatusBadge"
import ConfirmModal from "../../components/dashboard/ConfirmModal"

import BuildingModal from "../../components/dashboard/admin/dorm/BuildingModal"
import BuildingListItem from "../../components/dashboard/admin/dorm/BuildingListItem"
import BuildingOverview from "../../components/dashboard/admin/dorm/BuildingOverview"
import DormSummaryCards from "../../components/dashboard/admin/dorm/DormSummaryCards"
import BlockTabs from "../../components/dashboard/admin/dorm/BlockTabs"
import CompactRoomCard from "../../components/dashboard/admin/dorm/CompactRoomCard"
import RoomDetailsModal from "../../components/dashboard/admin/dorm/RoomDetailsModal"

import {
    showErrorToast,
    showSuccessToast,
} from "../../utils/toast"

import { adminApi } from "../../services/adminApi"

const STATUS_API_METHODS = {
    building: "updateBuildingStatus",
    block: "updateBlockStatus",
    room: "updateRoomStatus",
    bed: "updateBedStatus",
}

const STATUS_LABELS = {
    building: "Building",
    block: "Block",
    room: "Room",
    bed: "Bed",
}

const ROOMS_PER_PAGE = 14

const AdminDormManagementPage = () => {
    const [dorm, setDorm] = useState([])
    const [loading, setLoading] = useState(true)

    const [
        selectedBuildingId,
        setSelectedBuildingId,
    ] = useState(null)

    const [
        selectedBlockId,
        setSelectedBlockId,
    ] = useState(null)

    const [
        selectedRoomId,
        setSelectedRoomId,
    ] = useState(null)

    const [
        buildingSearch,
        setBuildingSearch,
    ] = useState("")

    const [
        roomSearch,
        setRoomSearch,
    ] = useState("")

    const [
        selectedFloor,
        setSelectedFloor,
    ] = useState("")

    const [
        roomPage,
        setRoomPage,
    ] = useState(1)

    const [
        showBuildingModal,
        setShowBuildingModal,
    ] = useState(false)

    const [
        savingBuilding,
        setSavingBuilding,
    ] = useState(false)

    const [
        editingBuilding,
        setEditingBuilding,
    ] = useState(null)

    const [
        deleteModalOpen,
        setDeleteModalOpen,
    ] = useState(false)

    const [
        deletingBuilding,
        setDeletingBuilding,
    ] = useState(false)

    const [
        statusTarget,
        setStatusTarget,
    ] = useState(null)

    const [
        updatingStatus,
        setUpdatingStatus,
    ] = useState(false)

    const fetchDormHierarchy = async ({
        showLoader = true,
    } = {}) => {
        try {
            if (showLoader) {
                setLoading(true)
            }

            const { data } =
                await adminApi.getDormHierarchy()

            const nextDorm = Array.isArray(data)
                ? data
                : []

            setDorm(nextDorm)

            setSelectedBuildingId(
                (currentId) => {
                    const stillExists =
                        nextDorm.some(
                            (building) =>
                                building.id ===
                                currentId
                        )

                    return stillExists
                        ? currentId
                        : nextDorm[0]?.id ||
                              null
                }
            )
        } catch (error) {
            console.error(error)

            showErrorToast(
                error.response?.data?.message ||
                    "Failed to load dorm hierarchy."
            )
        } finally {
            if (showLoader) {
                setLoading(false)
            }
        }
    }

    useEffect(() => {
        fetchDormHierarchy()
    }, [])

    const selectedBuilding = useMemo(
        () =>
            dorm.find(
                (building) =>
                    building.id ===
                    selectedBuildingId
            ) || null,
        [
            dorm,
            selectedBuildingId,
        ]
    )

    useEffect(() => {
        if (!selectedBuilding) {
            setSelectedBlockId(null)
            return
        }

        setSelectedBlockId(
            (currentId) => {
                const stillExists =
                    selectedBuilding.blocks?.some(
                        (block) =>
                            block.id ===
                            currentId
                    )

                return stillExists
                    ? currentId
                    : selectedBuilding
                          .blocks?.[0]?.id ||
                          null
            }
        )
    }, [selectedBuilding])

    const selectedBlock = useMemo(
        () =>
            selectedBuilding?.blocks?.find(
                (block) =>
                    block.id ===
                    selectedBlockId
            ) || null,
        [
            selectedBuilding,
            selectedBlockId,
        ]
    )

    const selectedRoom = useMemo(
        () =>
            selectedBlock?.rooms?.find(
                (room) =>
                    room.id ===
                    selectedRoomId
            ) || null,
        [
            selectedBlock,
            selectedRoomId,
        ]
    )

    useEffect(() => {
        if (
            selectedRoomId &&
            !selectedRoom
        ) {
            setSelectedRoomId(null)
        }
    }, [
        selectedRoomId,
        selectedRoom,
    ])

    const filteredBuildings =
        useMemo(() => {
            const keyword =
                buildingSearch
                    .trim()
                    .toLowerCase()

            if (!keyword) {
                return dorm
            }

            return dorm.filter(
                (building) =>
                    building.name
                        .toLowerCase()
                        .includes(keyword)
            )
        }, [
            dorm,
            buildingSearch,
        ])

    const floorOptions = useMemo(
        () => {
            const floors = [
                ...new Set(
                    (
                        selectedBlock?.rooms ||
                        []
                    ).map(
                        (room) =>
                            room.floor
                    )
                ),
            ].sort(
                (first, second) =>
                    first - second
            )

            return [
                {
                    value: "",
                    label: "All Floors",
                },
                ...floors.map(
                    (floor) => ({
                        value: String(
                            floor
                        ),
                        label: `Floor ${floor}`,
                    })
                ),
            ]
        },
        [selectedBlock]
    )

    const filteredRooms = useMemo(
        () => {
            const keyword =
                roomSearch
                    .trim()
                    .toLowerCase()

            return (
                selectedBlock?.rooms || []
            ).filter((room) => {
                const matchesSearch =
                    !keyword ||
                    String(
                        room.room_number
                    )
                        .toLowerCase()
                        .includes(keyword)

                const matchesFloor =
                    !selectedFloor ||
                    room.floor ===
                        Number(
                            selectedFloor
                        )

                return (
                    matchesSearch &&
                    matchesFloor
                )
            })
        },
        [
            selectedBlock,
            roomSearch,
            selectedFloor,
        ]
    )

    useEffect(() => {
        setRoomPage(1)
    }, [
        selectedBuildingId,
        selectedBlockId,
        selectedFloor,
        roomSearch,
    ])

    const totalRoomPages = Math.max(
        1,
        Math.ceil(
            filteredRooms.length /
                ROOMS_PER_PAGE
        )
    )

    const paginatedRooms = useMemo(
        () => {
            const startIndex =
                (roomPage - 1) *
                ROOMS_PER_PAGE

            return filteredRooms.slice(
                startIndex,
                startIndex +
                    ROOMS_PER_PAGE
            )
        },
        [
            filteredRooms,
            roomPage,
        ]
    )

    const handleSelectBuilding = (
        buildingId
    ) => {
        setSelectedBuildingId(
            buildingId
        )

        setSelectedBlockId(null)
        setSelectedRoomId(null)
        setRoomSearch("")
        setSelectedFloor("")
        setRoomPage(1)
    }

    const handleSelectBlock = (
        blockId
    ) => {
        setSelectedBlockId(blockId)
        setSelectedRoomId(null)
        setRoomSearch("")
        setSelectedFloor("")
        setRoomPage(1)
    }

    const handleCreateBuilding =
        async (form) => {
            try {
                setSavingBuilding(true)

                const { data } =
                    await adminApi.addBuilding(
                        form
                    )

                await fetchDormHierarchy({
                    showLoader: false,
                })

                if (data?.buildingId) {
                    setSelectedBuildingId(
                        data.buildingId
                    )
                }

                setShowBuildingModal(
                    false
                )

                showSuccessToast(
                    data?.message ||
                        "Building created successfully."
                )
            } catch (error) {
                console.error(error)

                showErrorToast(
                    error.response?.data
                        ?.message ||
                        "Failed to create building."
                )
            } finally {
                setSavingBuilding(false)
            }
        }

    const handleUpdateBuilding =
        async (form) => {
            if (!editingBuilding) {
                return
            }

            try {
                setSavingBuilding(true)

                const { data } =
                    await adminApi.updateBuilding(
                        editingBuilding.id,
                        {
                            name: form.name,
                            description:
                                form.description,
                        }
                    )

                await fetchDormHierarchy({
                    showLoader: false,
                })

                setShowBuildingModal(
                    false
                )

                setEditingBuilding(null)

                showSuccessToast(
                    data?.message ||
                        "Building updated successfully."
                )
            } catch (error) {
                console.error(error)

                showErrorToast(
                    error.response?.data
                        ?.message ||
                        "Failed to update building."
                )
            } finally {
                setSavingBuilding(false)
            }
        }

    const handleDeleteBuilding =
        async () => {
            if (!selectedBuilding) {
                return
            }

            try {
                setDeletingBuilding(
                    true
                )

                const { data } =
                    await adminApi.deleteBuilding(
                        selectedBuilding.id
                    )

                setDeleteModalOpen(
                    false
                )

                await fetchDormHierarchy({
                    showLoader: false,
                })

                showSuccessToast(
                    data?.message ||
                        "Building deleted successfully."
                )
            } catch (error) {
                console.error(error)

                showErrorToast(
                    error.response?.data
                        ?.message ||
                        "Failed to delete building."
                )
            } finally {
                setDeletingBuilding(
                    false
                )
            }
        }

    const openStatusConfirmation = (
        type,
        item
    ) => {
        if (
            type === "bed" &&
            item.status === "occupied"
        ) {
            showErrorToast(
                "Occupied beds must be vacated before changing their maintenance status."
            )

            return
        }

        setStatusTarget({
            type,
            id: item.id,
            name:
                item.name ||
                item.room_number ||
                item.bed_number,
            status: item.status,
        })
    }

    const nextStatus = statusTarget
        ? statusTarget.type === "bed"
            ? statusTarget.status ===
              "maintenance"
                ? "available"
                : "maintenance"
            : statusTarget.status ===
                "maintenance"
              ? "active"
              : "maintenance"
        : null

    const handleStatusUpdate =
        async () => {
            if (
                !statusTarget ||
                !nextStatus
            ) {
                return
            }

            const methodName =
                STATUS_API_METHODS[
                    statusTarget.type
                ]

            if (
                !methodName ||
                typeof adminApi[
                    methodName
                ] !== "function"
            ) {
                showErrorToast(
                    `${
                        STATUS_LABELS[
                            statusTarget
                                .type
                        ]
                    } status API is not configured.`
                )

                return
            }

            try {
                setUpdatingStatus(true)

                const { data } =
                    await adminApi[
                        methodName
                    ](
                        statusTarget.id,
                        nextStatus
                    )

                await fetchDormHierarchy({
                    showLoader: false,
                })

                showSuccessToast(
                    data?.message ||
                        `${
                            STATUS_LABELS[
                                statusTarget
                                    .type
                            ]
                        } status updated successfully.`
                )

                setStatusTarget(null)
            } catch (error) {
                console.error(error)

                showErrorToast(
                    error.response?.data
                        ?.message ||
                        `Failed to update ${statusTarget.type} status.`
                )
            } finally {
                setUpdatingStatus(
                    false
                )
            }
        }

    if (loading) {
        return <LoadingState />
    }

    return (
        <>
            <div className="mt-8">
                <SectionBox
                    title="Dorm Explorer"
                    subtitle="Choose a building, browse its blocks, and inspect rooms without expanding the entire dorm hierarchy."
                    actions={
                        <button
                            type="button"
                            onClick={() => {
                                setEditingBuilding(
                                    null
                                )

                                setShowBuildingModal(
                                    true
                                )
                            }}
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
                        >
                            <Plus size={18} />
                            Add Building
                        </button>
                    }
                >
                    {dorm.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center">
                            <h3 className="font-semibold text-gray-900">
                                No buildings
                                found
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Add the first
                                building to begin
                                creating the dorm
                                hierarchy.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
                            <aside className="xl:sticky xl:top-6 xl:self-start">
                                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                    <div className="mb-4">
                                        <SearchInput
                                            value={
                                                buildingSearch
                                            }
                                            onChange={
                                                setBuildingSearch
                                            }
                                            placeholder="Search buildings..."
                                        />
                                    </div>

                                    <div className="max-h-[680px] space-y-3 overflow-y-auto pr-1">
                                        {filteredBuildings.length >
                                        0 ? (
                                            filteredBuildings.map(
                                                (
                                                    building
                                                ) => (
                                                    <BuildingListItem
                                                        key={
                                                            building.id
                                                        }
                                                        building={
                                                            building
                                                        }
                                                        selected={
                                                            building.id ===
                                                            selectedBuildingId
                                                        }
                                                        onSelect={
                                                            handleSelectBuilding
                                                        }
                                                    />
                                                )
                                            )
                                        ) : (
                                            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-10 text-center text-sm text-gray-500">
                                                No
                                                buildings
                                                match your
                                                search.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </aside>

                            <main className="min-w-0 space-y-5">
                                {selectedBuilding ? (
                                    <>
                                        <BuildingOverview
                                            building={
                                                selectedBuilding
                                            }
                                            onEdit={(
                                                building
                                            ) => {
                                                setEditingBuilding(
                                                    building
                                                )

                                                setShowBuildingModal(
                                                    true
                                                )
                                            }}
                                            onDelete={() =>
                                                setDeleteModalOpen(
                                                    true
                                                )
                                            }
                                            onToggleStatus={(
                                                building
                                            ) =>
                                                openStatusConfirmation(
                                                    "building",
                                                    building
                                                )
                                            }
                                        />

                                        <DormSummaryCards
                                            building={
                                                selectedBuilding
                                            }
                                        />

                                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                                            <div className="flex flex-col gap-4 border-b border-gray-100 pb-5">
                                                <div>
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        Blocks
                                                        and
                                                        Rooms
                                                    </h3>

                                                    <p className="mt-1 text-sm text-gray-500">
                                                        Select
                                                        one
                                                        block
                                                        at a
                                                        time
                                                        to
                                                        keep
                                                        the
                                                        room
                                                        list
                                                        compact.
                                                    </p>
                                                </div>

                                                <BlockTabs
                                                    blocks={
                                                        selectedBuilding.blocks ||
                                                        []
                                                    }
                                                    selectedBlockId={
                                                        selectedBlockId
                                                    }
                                                    onChange={
                                                        handleSelectBlock
                                                    }
                                                />
                                            </div>

                                            {selectedBlock ? (
                                                <>
                                                    <div className="mt-5 flex flex-col gap-4 rounded-2xl bg-gray-50 p-4 lg:flex-row lg:items-center lg:justify-between">
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-3">
                                                                <h4 className="font-semibold text-gray-900">
                                                                    {
                                                                        selectedBlock.name
                                                                    }
                                                                </h4>

                                                                <StatusBadge
                                                                    status={
                                                                        selectedBlock.status
                                                                    }
                                                                />
                                                            </div>

                                                            <p className="mt-1 text-sm text-gray-500">
                                                                Prefix:{" "}
                                                                {
                                                                    selectedBlock.block_prefix
                                                                }{" "}
                                                                •{" "}
                                                                {
                                                                    selectedBlock
                                                                        .rooms
                                                                        ?.length
                                                                }{" "}
                                                                rooms
                                                            </p>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openStatusConfirmation(
                                                                    "block",
                                                                    selectedBlock
                                                                )
                                                            }
                                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:border-primary/30 hover:text-primary"
                                                        >
                                                            {selectedBlock.status ===
                                                            "maintenance" ? (
                                                                <RotateCcw
                                                                    size={
                                                                        16
                                                                    }
                                                                />
                                                            ) : (
                                                                <Wrench
                                                                    size={
                                                                        16
                                                                    }
                                                                />
                                                            )}

                                                            {selectedBlock.status ===
                                                            "maintenance"
                                                                ? "Restore Block"
                                                                : "Mark Block Maintenance"}
                                                        </button>
                                                    </div>

                                                    <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
                                                        <div className="min-w-0 flex-1">
                                                            <SearchInput
                                                                value={
                                                                    roomSearch
                                                                }
                                                                onChange={
                                                                    setRoomSearch
                                                                }
                                                                placeholder="Search room number..."
                                                            />
                                                        </div>

                                                        <div className="w-full lg:w-48">
                                                            <FilterSelect
                                                                value={
                                                                    selectedFloor
                                                                }
                                                                onChange={
                                                                    setSelectedFloor
                                                                }
                                                                options={
                                                                    floorOptions
                                                                }
                                                                placeholder="All Floors"
                                                            />
                                                        </div>
                                                    </div>

                                                    {filteredRooms.length >
                                                    0 ? (
                                                        <>
                                                            <div className="mt-5 grid gap-5 lg:grid-cols-2">
                                                                {paginatedRooms.map(
                                                                    (
                                                                        room
                                                                    ) => (
                                                                        <CompactRoomCard
                                                                            key={
                                                                                room.id
                                                                            }
                                                                            room={
                                                                                room
                                                                            }
                                                                            onView={() =>
                                                                                setSelectedRoomId(
                                                                                    room.id
                                                                                )
                                                                            }
                                                                            onToggleStatus={() =>
                                                                                openStatusConfirmation(
                                                                                    "room",
                                                                                    room
                                                                                )
                                                                            }
                                                                        />
                                                                    )
                                                                )}
                                                            </div>

                                                            {totalRoomPages >
                                                                1 && (
                                                                <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                                                                    <p className="text-sm text-gray-500">
                                                                        Showing{" "}
                                                                        {(roomPage -
                                                                            1) *
                                                                            ROOMS_PER_PAGE +
                                                                            1}
                                                                        –
                                                                        {Math.min(
                                                                            roomPage *
                                                                                ROOMS_PER_PAGE,
                                                                            filteredRooms.length
                                                                        )}{" "}
                                                                        of{" "}
                                                                        {
                                                                            filteredRooms.length
                                                                        }{" "}
                                                                        rooms
                                                                    </p>

                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <button
                                                                            type="button"
                                                                            disabled={
                                                                                roomPage ===
                                                                                1
                                                                            }
                                                                            onClick={() =>
                                                                                setRoomPage(
                                                                                    (
                                                                                        currentPage
                                                                                    ) =>
                                                                                        currentPage -
                                                                                        1
                                                                                )
                                                                            }
                                                                            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                                                                        >
                                                                            Previous
                                                                        </button>

                                                                        <span className="px-2 text-sm font-medium text-gray-600">
                                                                            Page{" "}
                                                                            {
                                                                                roomPage
                                                                            }{" "}
                                                                            of{" "}
                                                                            {
                                                                                totalRoomPages
                                                                            }
                                                                        </span>

                                                                        <button
                                                                            type="button"
                                                                            disabled={
                                                                                roomPage ===
                                                                                totalRoomPages
                                                                            }
                                                                            onClick={() =>
                                                                                setRoomPage(
                                                                                    (
                                                                                        currentPage
                                                                                    ) =>
                                                                                        currentPage +
                                                                                        1
                                                                                )
                                                                            }
                                                                            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                                                                        >
                                                                            Next
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <div className="mt-5 rounded-xl border border-dashed border-gray-300 py-14 text-center text-sm text-gray-500">
                                                            No
                                                            rooms
                                                            match
                                                            the
                                                            selected
                                                            filters.
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                <div className="py-14 text-center text-sm text-gray-500">
                                                    No
                                                    blocks
                                                    are
                                                    available
                                                    in this
                                                    building.
                                                </div>
                                            )}
                                        </div>
                                    </>
                                ) : (
                                    <div className="rounded-2xl border border-dashed border-gray-300 py-20 text-center text-sm text-gray-500">
                                        Select a
                                        building to
                                        view its
                                        dormitory
                                        structure.
                                    </div>
                                )}
                            </main>
                        </div>
                    )}
                </SectionBox>
            </div>

            <BuildingModal
                open={showBuildingModal}
                onClose={() => {
                    setShowBuildingModal(
                        false
                    )

                    setEditingBuilding(null)
                }}
                onSubmit={
                    editingBuilding
                        ? handleUpdateBuilding
                        : handleCreateBuilding
                }
                loading={savingBuilding}
                mode={
                    editingBuilding
                        ? "edit"
                        : "create"
                }
                initialData={
                    editingBuilding
                }
            />

            <ConfirmModal
                open={deleteModalOpen}
                onClose={() =>
                    setDeleteModalOpen(
                        false
                    )
                }
                onConfirm={
                    handleDeleteBuilding
                }
                loading={
                    deletingBuilding
                }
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
                open={Boolean(
                    statusTarget
                )}
                onClose={() =>
                    setStatusTarget(null)
                }
                onConfirm={
                    handleStatusUpdate
                }
                loading={updatingStatus}
                danger={
                    nextStatus ===
                    "maintenance"
                }
                title={
                    nextStatus ===
                    "maintenance"
                        ? `Mark ${
                              STATUS_LABELS[
                                  statusTarget
                                      ?.type
                              ]
                          } as Maintenance`
                        : `Restore ${
                              STATUS_LABELS[
                                  statusTarget
                                      ?.type
                              ]
                          }`
                }
                confirmText={
                    nextStatus ===
                    "maintenance"
                        ? "Mark Maintenance"
                        : "Restore"
                }
                message={
                    statusTarget
                        ? nextStatus ===
                          "maintenance"
                            ? `Are you sure you want to mark ${STATUS_LABELS[
                                  statusTarget
                                      .type
                              ].toLowerCase()} "${statusTarget.name}" as under maintenance?`
                            : `Are you sure you want to restore ${STATUS_LABELS[
                                  statusTarget
                                      .type
                              ].toLowerCase()} "${statusTarget.name}"?`
                        : ""
                }
            />

            <RoomDetailsModal
                open={Boolean(
                    selectedRoom
                )}
                onClose={() =>
                    setSelectedRoomId(
                        null
                    )
                }
                room={selectedRoom}
                buildingName={
                    selectedBuilding?.name
                }
                blockName={
                    selectedBlock?.name
                }
                onToggleRoomStatus={(
                    room
                ) =>
                    openStatusConfirmation(
                        "room",
                        room
                    )
                }
                onToggleBedStatus={(
                    bed
                ) =>
                    openStatusConfirmation(
                        "bed",
                        bed
                    )
                }
            />
        </>
    )
}

export default AdminDormManagementPage