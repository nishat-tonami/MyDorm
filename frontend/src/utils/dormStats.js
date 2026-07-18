export const getRooms = (building) =>
    (building?.blocks || []).flatMap(
        (block) => block.rooms || []
    )

export const getBeds = (building) =>
    getRooms(building).flatMap(
        (room) => room.beds || []
    )

export const getBedCounts = (beds = []) => ({
    total: beds.length,
    available: beds.filter(
        (bed) => bed.status === "available"
    ).length,
    occupied: beds.filter(
        (bed) => bed.status === "occupied"
    ).length,
    maintenance: beds.filter(
        (bed) => bed.status === "maintenance"
    ).length,
})

export const getBuildingStats = (building) => {
    const rooms = getRooms(building)
    const beds = getBeds(building)

    return {
        blocks: building?.blocks?.length || 0,
        rooms: rooms.length,
        ...getBedCounts(beds),
    }
}

export const getRoomStats = (room) =>
    getBedCounts(room?.beds || [])
