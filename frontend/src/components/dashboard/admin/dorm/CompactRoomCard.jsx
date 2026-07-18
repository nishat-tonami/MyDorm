import {
    RotateCcw,
    Wrench,
} from "lucide-react"

import StatusBadge from "../../StatusBadge"
import {
    getRoomStats,
} from "../../../../utils/dormStats.js"

const CompactRoomCard = ({
    room,
    onView,
    onToggleStatus,
}) => {
    const stats = getRoomStats(room)

    const total =
        stats.total || room.capacity || 0

    const occupancyPercentage =
        total > 0
            ? Math.min(
                  100,
                  Math.round(
                      (stats.occupied / total) *
                          100
                  )
              )
            : 0

    const isMaintenance =
        room.status === "maintenance"

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-primary/25 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h4 className="font-semibold text-gray-900">
                        Room {room.room_number}
                    </h4>

                    <p className="mt-1 text-sm text-gray-500">
                        Floor {room.floor} • Capacity{" "}
                        {room.capacity}
                    </p>
                </div>

                <StatusBadge
                    status={room.status}
                />
            </div>

            <div className="mt-4">
                <div className="flex items-center justify-between gap-3 text-xs text-gray-500">
                    <span>
                        {stats.occupied} occupied
                    </span>

                    <span>
                        {stats.available} available
                    </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{
                            width: `${occupancyPercentage}%`,
                        }}
                    />
                </div>

                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                    <span>
                        {stats.total} beds
                    </span>

                    <span>
                        {stats.maintenance} maintenance
                    </span>
                </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-gray-100 pt-4">
                <button
                    type="button"
                    onClick={() => onView(room)}
                    className="flex min-w-0 items-center justify-center rounded-xl bg-primary px-2 py-2.5 text-xs font-semibold leading-tight text-white transition hover:bg-primary-hover"
                >
                    <span className="min-w-0 text-center">
                        View Beds
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() =>
                        onToggleStatus(room)
                    }
                    className="flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-2 py-2.5 text-xs font-semibold leading-tight text-gray-600 transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                >
                    {isMaintenance ? (
                        <RotateCcw
                            size={14}
                            className="shrink-0"
                        />
                    ) : (
                        <Wrench
                            size={14}
                            className="shrink-0"
                        />
                    )}

                    <span className="min-w-0 text-center">
                        {isMaintenance
                            ? "Restore"
                            : "Maintenance"}
                    </span>
                </button>
            </div>
        </div>
    )
}

export default CompactRoomCard