import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import DormRoomCard from "./DormRoomCard";

const BlockCard = ({ block }) => {
    const [expanded, setExpanded] = useState(true);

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
                </div>

                {expanded ? (
                    <ChevronDown size={18} />
                ) : (
                    <ChevronRight size={18} />
                )}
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