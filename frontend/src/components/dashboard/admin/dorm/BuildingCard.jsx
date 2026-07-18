import {
    ChevronDown,
    ChevronRight,
    SquarePen,
    Wrench,
    Trash2,
} from "lucide-react";

import StatusBadge from "../../StatusBadge";
import { useState } from "react";
import BlockCard from "./BlockCard";

const BuildingCard = ({
    building,
    onEdit,
    onDelete,
    onToggleStatus,
    onToggleBlockStatus,
}) => {
    const [expanded, setExpanded] = useState(true);

    return (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-start justify-between p-5">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex flex-1 items-start gap-3 text-left"
                >
                    <div className="pt-1">
                        {expanded ? (
                            <ChevronDown size={20} />
                        ) : (
                            <ChevronRight size={20} />
                        )}
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            {building.name}
                        </h3>

                        {building.description && (
                            <p className="mt-1 text-sm text-gray-500">
                                {building.description}
                            </p>
                        )}

                        <div className="mt-3">
                            <StatusBadge status={building.status} />
                        </div>
                    </div>
                </button>

                <div className="ml-6 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onEdit(building)}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-primary"
                        title="Edit Building"
                    >
                        <SquarePen size={18} />
                    </button>

                    <button
                        type="button"
                        onClick={() => onToggleStatus(building)}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-primary"
                        title={
                            building.status === "maintenance"
                                ? "Mark Active"
                                : "Mark Maintenance"
                        }
                    >
                        <Wrench size={18} />
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete(building)}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-600"
                        title="Delete Building"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            {expanded && (
                <div className="space-y-5 border-t border-gray-100 p-5">
                    {building.blocks.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No blocks found.
                        </p>
                    ) : (
                        building.blocks.map((block) => (
                            <BlockCard
                                key={block.id}
                                block={block}
                                onToggleStatus={onToggleBlockStatus}
                            />
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default BuildingCard;