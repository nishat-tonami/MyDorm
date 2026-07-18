import {
    BedDouble,
    Building2,
    CircleCheckBig,
    DoorOpen,
} from "lucide-react"

import {
    getBuildingStats,
} from "../../../../utils/dormStats.js"

const cards = [
    {
        key: "blocks",
        label: "Blocks",
        icon: Building2,
    },
    {
        key: "rooms",
        label: "Rooms",
        icon: DoorOpen,
    },
    {
        key: "total",
        label: "Total Beds",
        icon: BedDouble,
    },
    {
        key: "available",
        label: "Available Beds",
        icon: CircleCheckBig,
    },
]

const DormSummaryCards = ({ building }) => {
    const stats = getBuildingStats(building)

    return (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {cards.map((card) => {
                const Icon = card.icon

                return (
                    <div
                        key={card.key}
                        className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                    {card.label}
                                </p>

                                <p className="mt-2 text-2xl font-bold text-gray-900">
                                    {stats[card.key]}
                                </p>
                            </div>

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Icon size={19} />
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

export default DormSummaryCards