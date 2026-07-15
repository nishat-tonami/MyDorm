import EmptyState from '../../EmptyState.jsx'
import MealPlanCard from './MealPlanCard.jsx'

export default function MealPlanList({
    mealPlans,
    onEdit,
    onDelete,
}) {
    if (mealPlans.length === 0) {
        return (
            <EmptyState text="No meal plans found." />
        )
    }

    return (
        <div className="space-y-6">
            {mealPlans.map((mealPlan) => (
                <MealPlanCard
                    key={mealPlan.id}
                    mealPlan={mealPlan}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    )
}
