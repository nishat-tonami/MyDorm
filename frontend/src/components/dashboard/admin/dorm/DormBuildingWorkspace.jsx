import { RotateCcw, Wrench } from "lucide-react"

import StatusBadge from "../../StatusBadge.jsx"

import BlockTabs from "./BlockTabs.jsx"
import BuildingOverview from "./BuildingOverview.jsx"
import DormRoomsSection from "./DormRoomsSection.jsx"
import DormSummaryCards from "./DormSummaryCards.jsx"

const DormBuildingWorkspace = ({ manager }) => {
    const {
        selectedBuilding,
        selectedBlock,
        selectedBlockId,
        handleSelectBlock,
        roomSearch,
        setRoomSearch,
        selectedFloor,
        setSelectedFloor,
        floorOptions,
        paginatedRooms,
        filteredRooms,
        roomPage,
        setRoomPage,
        totalRoomPages,
        roomsPerPage,
        openRoom,
        openEditBuilding,
        openDeleteBuilding,
        openStatusConfirmation,
    } = manager

    if (!selectedBuilding) {
        return (
            <div className="rounded-2xl border border-dashed border-gray-300 py-20 text-center text-sm text-gray-500">
                Select a building to view its dormitory structure.
            </div>
        )
    }

    const blockIsMaintenance =
        selectedBlock?.status === "maintenance"

    return (
        <main className="min-w-0 space-y-5">
            <BuildingOverview
                building={selectedBuilding}
                onEdit={openEditBuilding}
                onDelete={openDeleteBuilding}
                onToggleStatus={(building) =>
                    openStatusConfirmation("building", building)
                }
            />

            <DormSummaryCards building={selectedBuilding} />

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 border-b border-gray-100 pb-5">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            Blocks and Rooms
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Select one block at a time to keep the room list compact.
                        </p>
                    </div>

                    <BlockTabs
                        blocks={selectedBuilding.blocks || []}
                        selectedBlockId={selectedBlockId}
                        onChange={handleSelectBlock}
                    />
                </div>

                {selectedBlock ? (
                    <>
                        <div className="mt-5 flex flex-col gap-4 rounded-2xl bg-gray-50 p-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <h4 className="font-semibold text-gray-900">
                                        {selectedBlock.name}
                                    </h4>
                                    <StatusBadge status={selectedBlock.status} />
                                </div>

                                <p className="mt-1 text-sm text-gray-500">
                                    Prefix: {selectedBlock.block_prefix} •{" "}
                                    {selectedBlock.rooms?.length} rooms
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
                                {blockIsMaintenance ? (
                                    <RotateCcw size={16} />
                                ) : (
                                    <Wrench size={16} />
                                )}

                                {blockIsMaintenance
                                    ? "Restore Block"
                                    : "Mark Block Maintenance"}
                            </button>
                        </div>

                        <DormRoomsSection
                            rooms={paginatedRooms}
                            totalFilteredRooms={filteredRooms.length}
                            roomSearch={roomSearch}
                            onRoomSearchChange={setRoomSearch}
                            selectedFloor={selectedFloor}
                            onFloorChange={setSelectedFloor}
                            floorOptions={floorOptions}
                            roomPage={roomPage}
                            totalRoomPages={totalRoomPages}
                            roomsPerPage={roomsPerPage}
                            onPageChange={setRoomPage}
                            onViewRoom={openRoom}
                            onToggleRoomStatus={(room) =>
                                openStatusConfirmation("room", room)
                            }
                        />
                    </>
                ) : (
                    <div className="py-14 text-center text-sm text-gray-500">
                        No blocks are available in this building.
                    </div>
                )}
            </div>
        </main>
    )
}

export default DormBuildingWorkspace
