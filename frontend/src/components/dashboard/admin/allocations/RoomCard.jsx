import BedButton from "./BedButton";

const RoomCard = ({
    room,
    selectedBed,
    application,
    onSelectBed
}) => {
    return (
        <div className="rounded-xl border border-gray-200 p-5">

            <div className="mb-4">
                <h4 className="font-semibold text-gray-900">
                    Room {room.room_number}
                </h4>

                <p className="text-sm text-gray-500">
                    Floor {room.floor}
                </p>
            </div>

            <div className="grid grid-cols-4 gap-3">

                {room.beds.map((bed) => (
                    <BedButton
                        key={bed.id}
                        bed={bed}
                        selected={
                            selectedBed?.id === bed.id ||
                            application?.allocated_bed_id === bed.id
                        }
                        onSelect={() =>
                            onSelectBed({
                                ...bed,
                                room_number: room.room_number,
                                floor: room.floor,
                                block_name: room.block_name,
                                building_name: room.building_name
                            })
                        }
                    />
                ))}

            </div>

        </div>
    );
};

export default RoomCard;