import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import BedRow from "./BedRow";

const DormRoomCard = ({ room }) => {
    const [expanded, setExpanded] = useState(true);

    return (
        <div className="border-l-2 border-gray-200 pl-6">
            <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="flex w-full items-center justify-between rounded-lg py-2 text-left hover:bg-gray-50"
            >
                <div>
                    <h5 className="font-medium text-gray-900">
                        Room {room.room_number}
                    </h5>

                    <p className="text-sm text-gray-500">
                        Floor {room.floor} • Capacity {room.capacity}
                    </p>
                </div>

                {expanded ? (
                    <ChevronDown size={18} />
                ) : (
                    <ChevronRight size={18} />
                )}
            </button>

            {expanded && (
                <div className="mt-4 space-y-3">
                    {room.beds.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No beds found.
                        </p>
                    ) : (
                        room.beds.map((bed) => (
                            <BedRow
                                key={bed.id}
                                bed={bed}
                            />
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default DormRoomCard;