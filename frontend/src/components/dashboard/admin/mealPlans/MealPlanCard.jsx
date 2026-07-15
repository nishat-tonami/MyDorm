import {
    CalendarDays,
    Pencil,
    Trash2,
    UserRound,
} from 'lucide-react'

import { mealPlanDays } from '../../../../constants/adminMealPlans'
import MealPlanDayCard from './MealPlanDayCard.jsx'

function formatDate(value) {
    if (!value) return 'N/A'

    return new Date(value).toLocaleString(
        'en-GB',
        {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        }
    )
}

export default function MealPlanCard({
    mealPlan,
    onEdit,
    onDelete,
}) {
    const plan =
        mealPlan.plan &&
        typeof mealPlan.plan === 'object'
            ? mealPlan.plan
            : {}

    return (
        <article className="rounded-2xl border border-[#f0eaea] bg-white p-6 shadow-[0_10px_28px_rgba(0,0,0,0.05)]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[1px] text-primary">
                        Weekly Meal Plan
                    </p>

                    <h3 className="mt-2 font-heading text-[28px] font-black leading-tight text-[#1a1a1a]">
                        {mealPlan.week_label}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#888]">
                        <span className="inline-flex items-center gap-1.5">
                            <UserRound
                                size={14}
                                className="text-primary"
                            />
                            {mealPlan.admin_name ||
                                'Administrator'}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                                size={14}
                                className="text-primary"
                            />
                            {formatDate(
                                mealPlan.created_at
                            )}
                        </span>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            onEdit(mealPlan)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3 py-2 text-xs font-bold text-primary transition hover:bg-[#fdf0f1]"
                    >
                        <Pencil size={15} />
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            onDelete(mealPlan)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    >
                        <Trash2 size={15} />
                        Delete
                    </button>
                </div>
            </div>

            <div className="my-6 h-px bg-[#f0eaea]" />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {mealPlanDays.map((day) => (
                    <MealPlanDayCard
                        key={day}
                        day={day}
                        meals={plan[day]}
                    />
                ))}
            </div>
        </article>
    )
}
