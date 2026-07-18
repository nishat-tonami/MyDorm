import FilterSelect from "../../FilterSelect.jsx"
import SearchInput from "../../SearchInput.jsx"

import CompactRoomCard from "./CompactRoomCard.jsx"
import RoomPagination from "./RoomPagination.jsx"

const DormRoomsSection = ({
    rooms,
    totalFilteredRooms,
    roomSearch,
    onRoomSearchChange,
    selectedFloor,
    onFloorChange,
    floorOptions,
    roomPage,
    totalRoomPages,
    roomsPerPage,
    onPageChange,
    onViewRoom,
    onToggleRoomStatus,
}) => {
    return (
        <>
            <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1">
                    <SearchInput
                        value={roomSearch}
                        onChange={onRoomSearchChange}
                        placeholder="Search room number..."
                    />
                </div>

                <div className="w-full lg:w-48">
                    <FilterSelect
                        value={selectedFloor}
                        onChange={onFloorChange}
                        options={floorOptions}
                        placeholder="All Floors"
                    />
                </div>
            </div>

            {totalFilteredRooms > 0 ? (
                <>
                    <div className="mt-5 grid gap-5 lg:grid-cols-2">
                        {rooms.map((room) => (
                            <CompactRoomCard
                                key={room.id}
                                room={room}
                                onView={() => onViewRoom(room.id)}
                                onToggleStatus={() =>
                                    onToggleRoomStatus(room)
                                }
                            />
                        ))}
                    </div>

                    <RoomPagination
                        page={roomPage}
                        totalPages={totalRoomPages}
                        totalItems={totalFilteredRooms}
                        pageSize={roomsPerPage}
                        onPageChange={onPageChange}
                    />
                </>
            ) : (
                <div className="mt-5 rounded-xl border border-dashed border-gray-300 py-14 text-center text-sm text-gray-500">
                    No rooms match the selected filters.
                </div>
            )}
        </>
    )
}

export default DormRoomsSection
