import {
    SquarePen,
    Trash2,
    Wrench,
    RotateCcw,
} from "lucide-react"

import StatusBadge from "../../StatusBadge"

const ActionButton = ({
    icon,
    label,
    onClick,
    danger = false,
}) => (
    <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
            danger
                ? "border-red-200 text-red-600 hover:bg-red-50"
                : "border-gray-200 text-gray-600 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
        }`}
    >
        {icon}
        {label}
    </button>
)

const BuildingOverview = ({
    building,
    onEdit,
    onDelete,
    onToggleStatus,
}) => {
    if (!building) return null

    const isMaintenance =
        building.status === "maintenance"

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-heading text-2xl font-bold text-gray-900 sm:text-[28px]">
                            {building.name}
                        </h2>

                        <StatusBadge status={building.status} />
                    </div>

                    <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-500">
                        {building.description ||
                            "No building description has been added."}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <ActionButton
                        icon={<SquarePen size={16} />}
                        label="Edit"
                        onClick={() => onEdit(building)}
                    />

                    <ActionButton
                        icon={
                            isMaintenance ? (
                                <RotateCcw size={16} />
                            ) : (
                                <Wrench size={16} />
                            )
                        }
                        label={
                            isMaintenance
                                ? "Restore"
                                : "Maintenance"
                        }
                        onClick={() =>
                            onToggleStatus(building)
                        }
                    />

                    <ActionButton
                        icon={<Trash2 size={16} />}
                        label="Delete"
                        onClick={() => onDelete(building)}
                        danger
                    />
                </div>
            </div>
        </div>
    )
}

export default BuildingOverview
