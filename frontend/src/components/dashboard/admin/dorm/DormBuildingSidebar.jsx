import SearchInput from "../../SearchInput.jsx"
import BuildingListItem from "./BuildingListItem.jsx"

const DormBuildingSidebar = ({
    buildings,
    search,
    onSearchChange,
    selectedBuildingId,
    onSelectBuilding,
}) => {
    return (
        <aside className="xl:sticky xl:top-6 xl:self-start">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                <div className="mb-4">
                    <SearchInput
                        value={search}
                        onChange={onSearchChange}
                        placeholder="Search buildings..."
                    />
                </div>

                <div className="max-h-[680px] space-y-3 overflow-y-auto pr-1">
                    {buildings.length > 0 ? (
                        buildings.map((building) => (
                            <BuildingListItem
                                key={building.id}
                                building={building}
                                selected={
                                    building.id === selectedBuildingId
                                }
                                onSelect={onSelectBuilding}
                            />
                        ))
                    ) : (
                        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-10 text-center text-sm text-gray-500">
                            No buildings match your search.
                        </div>
                    )}
                </div>
            </div>
        </aside>
    )
}

export default DormBuildingSidebar
