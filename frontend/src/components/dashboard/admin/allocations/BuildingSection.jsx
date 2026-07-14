import RoomCard from "./RoomCard";

const BuildingSection = ({
    building,
    selectedBed,
    application,
    onSelectBed
}) => {
    return (
        <div className="space-y-8">

            <h2 className="text-xl font-bold">
                {building.name}
            </h2>

            {building.blocks.map((block) => (
                <div
                    key={block.id}
                    className="space-y-5"
                >
                    <h3 className="text-lg font-semibold">
                        {block.name}
                    </h3>

                    <div className="grid gap-5 md:grid-cols-2">

                        {block.rooms.map((room) => (
                            <RoomCard
                                key={room.id}
                                room={{
                                    ...room,
                                    block_name: block.name,
                                    building_name: building.name
                                }}
                                selectedBed={selectedBed}
                                application={application}
                                onSelectBed={onSelectBed}
                            />
                        ))}

                    </div>
                </div>
            ))}

        </div>
    );
};

export default BuildingSection;