import DormBuildingSidebar from "./DormBuildingSidebar.jsx"
import DormBuildingWorkspace from "./DormBuildingWorkspace.jsx"

const DormExplorerLayout = ({ manager }) => {
    if (manager.dorm.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center">
                <h3 className="font-semibold text-gray-900">
                    No buildings found
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                    Add the first building to begin creating the dorm hierarchy.
                </p>
            </div>
        )
    }

    return (
        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
            <DormBuildingSidebar
                buildings={manager.filteredBuildings}
                search={manager.buildingSearch}
                onSearchChange={manager.setBuildingSearch}
                selectedBuildingId={manager.selectedBuildingId}
                onSelectBuilding={manager.handleSelectBuilding}
            />

            <DormBuildingWorkspace manager={manager} />
        </div>
    )
}

export default DormExplorerLayout
