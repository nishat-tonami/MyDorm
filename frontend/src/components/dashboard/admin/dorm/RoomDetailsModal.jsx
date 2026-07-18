import {
    RotateCcw,
    Wrench,
} from "lucide-react"

import Modal from "../../Modal.jsx"
import StatusBadge from "../../StatusBadge.jsx"

const BedItem = ({
    bed,
    bedsLocked,
    onToggleStatus,
}) => {
    const occupied =
        bed.status === "occupied"

    const isMaintenance =
        bed.status === "maintenance"

    const disabled =
        occupied || bedsLocked

    const buttonContent = () => {
        if (bedsLocked) {
            return "Inherited Maintenance"
        }

        if (occupied) {
            return "Occupied"
        }

        if (isMaintenance) {
            return (
                <>
                    <RotateCcw size={15} />
                    Make Available
                </>
            )
        }

        return (
            <>
                <Wrench size={15} />
                Mark Maintenance
            </>
        )
    }

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p className="font-semibold text-gray-900">
                    Bed {bed.bed_number}
                </p>

                <div className="mt-2">
                    <StatusBadge
                        status={bed.status}
                    />
                </div>
            </div>

            <button
                type="button"
                disabled={disabled}
                onClick={() =>
                    onToggleStatus(bed)
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3.5 py-2 text-sm font-medium text-gray-600 transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400 disabled:opacity-70"
            >
                {buttonContent()}
            </button>
        </div>
    )
}

const RoomDetailsModal = ({
    open,
    onClose,
    room,
    buildingName,
    blockName,

    buildingStatus,
    blockStatus,

    onToggleRoomStatus,
    onToggleBedStatus,
}) => {
    if (!room) return null

    const isRoomMaintenance =
        room.status === "maintenance"

    const parentMaintenance =
        buildingStatus === "maintenance" ||
        blockStatus === "maintenance"

    const bedsLocked =
        parentMaintenance ||
        isRoomMaintenance

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={`Room ${room.room_number}`}
            maxWidth="max-w-3xl"
        >
            <div className="space-y-6">
                <div className="flex flex-col gap-4 rounded-2xl bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="font-medium text-gray-900">
                            {buildingName} •{" "}
                            {blockName}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            Floor {room.floor} •
                            Capacity {room.capacity}
                        </p>

                        <div className="mt-3">
                            <StatusBadge
                                status={room.status}
                            />
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={
                            parentMaintenance
                        }
                        onClick={() =>
                            onToggleRoomStatus(
                                room
                            )
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-70"
                    >
                        {parentMaintenance ? (
                            "Inherited Maintenance"
                        ) : isRoomMaintenance ? (
                            <>
                                <RotateCcw
                                    size={16}
                                />
                                Restore Room
                            </>
                        ) : (
                            <>
                                <Wrench size={16} />
                                Mark Room Maintenance
                            </>
                        )}
                    </button>
                </div>

                <div>
                    <div className="mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">
                            Beds
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            {bedsLocked
                                ? "Bed status is controlled by the room, block, or building maintenance status."
                                : "Occupied beds must be vacated before their maintenance status can be changed."}
                        </p>
                    </div>

                    {room.beds?.length ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                            {room.beds.map(
                                (bed) => (
                                    <BedItem
                                        key={
                                            bed.id
                                        }
                                        bed={bed}
                                        bedsLocked={
                                            bedsLocked
                                        }
                                        onToggleStatus={
                                            onToggleBedStatus
                                        }
                                    />
                                )
                            )}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-gray-300 py-10 text-center text-sm text-gray-500">
                            No beds found in this
                            room.
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    )
}

export default RoomDetailsModal