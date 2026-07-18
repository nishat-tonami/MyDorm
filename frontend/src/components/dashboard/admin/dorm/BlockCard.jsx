import {
    ChevronDown,
    ChevronRight,
    MoreVertical,
    Edit,
    Trash2,
    Wrench,
} from "lucide-react";

import { useEffect, useRef, useState } from "react";
import StatusBadge from "../../StatusBadge";
import DormRoomCard from "./DormRoomCard";

const BlockCard = ({ block, onToggleStatus, }) => {

    const [expanded, setExpanded] = useState(true);

    const [menuOpen, setMenuOpen] = useState(false);

    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target)
            ) {
                setMenuOpen(false);
            }
        };

        document.addEventListener(
            "mousedown",
            handleClickOutside
        );

        return () =>
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );
    }, []);

    return (
        <div className="border-l-2 border-gray-200 pl-6">
            <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="flex w-full items-center justify-between rounded-lg py-2 text-left hover:bg-gray-50"
            >
                <div>
                    <h4 className="font-medium text-gray-900">
                        {block.name}
                    </h4>

                    <p className="text-sm text-gray-500">
                        Prefix: {block.block_prefix}
                    </p>
                    <div className="mt-2">
                        <StatusBadge status={block.status} />
                    </div>
                </div>

                <div className="flex items-center gap-2">

                    <div
                        ref={menuRef}
                        className="relative"
                    >
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setMenuOpen((prev) => !prev);
                            }}
                            className="rounded-lg p-2 transition hover:bg-gray-100"
                        >
                            <MoreVertical size={18} />
                        </button>

                        {menuOpen && (
                            <div className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-gray-200 bg-white py-2 shadow-lg">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        onToggleStatus(block);
                                    }}
                                    className="flex w-full items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50"
                                >
                                    <Wrench size={16} />

                                    {block.status === "active"
                                        ? "Mark Maintenance"
                                        : "Restore"}
                                </button>

                            </div>
                        )}
                    </div>

                    {expanded ? (
                        <ChevronDown size={18} />
                    ) : (
                        <ChevronRight size={18} />
                    )}
                </div>
            </button>

            {expanded && (
                <div className="mt-4 space-y-4">
                    {block.rooms.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No rooms found.
                        </p>
                    ) : (
                        block.rooms.map((room) => (
                            <DormRoomCard
                                key={room.id}
                                room={room}
                            />
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default BlockCard;