import { Plus } from "lucide-react"

import LoadingState from "../../components/dashboard/LoadingState.jsx"
import SectionBox from "../../components/dashboard/SectionBox.jsx"

import DormExplorerLayout from "../../components/dashboard/admin/dorm/DormExplorerLayout.jsx"
import DormManagementModals from "../../components/dashboard/admin/dorm/DormManagementModals.jsx"

import useAdminDormManagement from "../../hooks/useAdminDormManagement.js"

const AdminDormManagementPage = () => {
    const manager = useAdminDormManagement()

    if (manager.loading) {
        return <LoadingState />
    }

    return (
        <>
            <div className="mt-8">
                <SectionBox
                    title="Dorm Explorer"
                    subtitle="Choose a building, browse its blocks, and inspect rooms without expanding the entire dorm hierarchy."
                    actions={
                        <button
                            type="button"
                            onClick={manager.openCreateBuilding}
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
                        >
                            <Plus size={18} />
                            Add Building
                        </button>
                    }
                >
                    <DormExplorerLayout manager={manager} />
                </SectionBox>
            </div>

            <DormManagementModals manager={manager} />
        </>
    )
}

export default AdminDormManagementPage
