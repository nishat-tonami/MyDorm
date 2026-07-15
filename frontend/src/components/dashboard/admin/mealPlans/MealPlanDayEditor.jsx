import {
    Coffee,
    Moon,
    Utensils,
} from 'lucide-react'

const mealFields = [
    {
        key: 'breakfast',
        label: 'Breakfast',
        icon: Coffee,
    },
    {
        key: 'lunch',
        label: 'Lunch',
        icon: Utensils,
    },
    {
        key: 'dinner',
        label: 'Dinner',
        icon: Moon,
    },
]

function formatDay(day) {
    return (
        day.charAt(0).toUpperCase() +
        day.slice(1)
    )
}

export default function MealPlanDayEditor({
    day,
    meals,
    errors,
    onChange,
}) {
    return (
        <section className="rounded-2xl border border-[#f0eaea] bg-[#fdfafa] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-lg font-black text-[#1a1a1a]">
                    {formatDay(day)}
                </h3>

                <span className="rounded-full bg-[#fdf0f1] px-3 py-1 text-[11px] font-bold text-primary">
                    Daily Menu
                </span>
            </div>

            <div className="space-y-4">
                {mealFields.map(
                    ({
                        key,
                        label,
                        icon: Icon,
                    }) => (
                        <div key={key}>
                            <label
                                htmlFor={`${day}-${key}`}
                                className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#333]"
                            >
                                <Icon
                                    size={15}
                                    className="text-primary"
                                />
                                {label}
                            </label>

                            <input
                                id={`${day}-${key}`}
                                value={meals?.[key] || ''}
                                onChange={(event) =>
                                    onChange(
                                        day,
                                        key,
                                        event.target.value
                                    )
                                }
                                placeholder={`Enter ${label.toLowerCase()} menu`}
                                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-primary ${
                                    errors?.[key]
                                        ? 'border-red-400'
                                        : 'border-primary/30'
                                }`}
                            />

                            {errors?.[key] && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors[key]}
                                </p>
                            )}
                        </div>
                    )
                )}
            </div>
        </section>
    )
}
