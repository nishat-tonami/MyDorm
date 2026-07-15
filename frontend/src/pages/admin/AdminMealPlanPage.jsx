import {
    Plus,
    Utensils,
} from 'lucide-react'

import MealPlanFormModal from '../../components/dashboard/admin/mealPlans/MealPlanFormModal.jsx'
import MealPlanList from '../../components/dashboard/admin/mealPlans/MealPlanList.jsx'
import ConfirmModal from '../../components/dashboard/ConfirmModal.jsx'
import PageHeader from '../../components/dashboard/PageHeader.jsx'
import SearchInput from '../../components/dashboard/SearchInput.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import useAdminMealPlans from '../../hooks/useAdminMealPlans'

export default function AdminMealPlanPage() {
    const mealPlans = useAdminMealPlans()

    return (
        <div className="space-y-6">
            <PageHeader
                title="Weekly Menu Management"
                description="Prepare and maintain weekly dining schedules for dormitory residents."
                actions={
                    <button
                        type="button"
                        onClick={mealPlans.openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
                    >
                        <Plus size={17} />
                        Create Meal Plan
                    </button>
                }
            />

            <div className="rounded-2xl border border-[#f0eaea] bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fdf0f1] text-primary">
                            <Utensils size={20} />
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-[#777]">
                                Published Meal Plans
                            </p>

                            <p className="mt-1 font-heading text-2xl font-black text-[#1a1a1a]">
                                {mealPlans.mealPlans.length}
                            </p>
                        </div>
                    </div>

                    <SearchInput
                        value={mealPlans.search}
                        onChange={mealPlans.setSearch}
                        placeholder="Search week, administrator, or meal..."
                    />
                </div>
            </div>

            <SectionBox
                title="All Meal Plans"
                subtitle={`Showing ${mealPlans.filteredMealPlans.length} of ${mealPlans.mealPlans.length} meal plans.`}
            >
                {mealPlans.loading ? (
                    <div className="py-16 text-center text-sm text-[#777]">
                        Loading meal plans...
                    </div>
                ) : (
                    <MealPlanList
                        mealPlans={
                            mealPlans.filteredMealPlans
                        }
                        onEdit={mealPlans.openEdit}
                        onDelete={
                            mealPlans.requestDelete
                        }
                    />
                )}
            </SectionBox>

            <MealPlanFormModal
                open={mealPlans.formOpen}
                onClose={mealPlans.closeForm}
                mealPlan={
                    mealPlans.editingMealPlan
                }
                onSubmit={
                    mealPlans.saveMealPlan
                }
                saving={mealPlans.saving}
            />

            <ConfirmModal
                open={Boolean(
                    mealPlans.mealPlanToDelete
                )}
                onClose={mealPlans.cancelDelete}
                onConfirm={
                    mealPlans.confirmDelete
                }
                loading={mealPlans.deleting}
                danger
                title="Delete Meal Plan"
                confirmText="Delete Meal Plan"
                message={
                    mealPlans.mealPlanToDelete
                        ? `Are you sure you want to delete the meal plan for "${mealPlans.mealPlanToDelete.week_label}"? This action cannot be undone.`
                        : ''
                }
            />
        </div>
    )
}
