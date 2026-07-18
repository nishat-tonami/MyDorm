import {
    Building2,
    ChevronRight,
    DoorOpen,
} from "lucide-react"

import StatusBadge from "../../StatusBadge"
import {
    getBuildingStats,
} from "../../../../utils/dormStats.js"

const BuildingListItem = ({
    building,
    selected,
    onSelect,
}) => {
    const stats = getBuildingStats(building)

    return (
        <button
            type="button"
            onClick={() => onSelect(building.id)}
            className={`w-full rounded-2xl border p-4 text-left transition ${
                selected
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-gray-200 bg-white hover:border-primary/30 hover:bg-gray-50"
            }`}
        >
            <div className="flex items-start gap-3">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        selected
                            ? "bg-primary text-white"
                            : "bg-gray-100 text-gray-500"
                    }`}
                >
                    <Building2 size={19} />
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate font-semibold text-gray-900">
                            {building.name}
                        </h3>

                        <ChevronRight
                            size={18}
                            className={
                                selected
                                    ? "text-primary"
                                    : "text-gray-400"
                            }
                        />
                    </div>

                    <div className="mt-2">
                        <StatusBadge status={building.status} />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>
                            {stats.blocks} block
                            {stats.blocks === 1 ? "" : "s"}
                        </span>

                        <span className="inline-flex items-center gap-1">
                            <DoorOpen size={13} />
                            {stats.rooms} room
                            {stats.rooms === 1 ? "" : "s"}
                        </span>

                        <span>
                            {stats.occupied}/{stats.total} occupied
                        </span>
                    </div>
                </div>
            </div>
        </button>
    )
}

export default BuildingListItem
