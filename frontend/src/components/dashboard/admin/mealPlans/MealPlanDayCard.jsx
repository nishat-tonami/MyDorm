import {
    Coffee,
    Moon,
    Utensils,
} from 'lucide-react'

function formatDay(day) {
    return (
        day.charAt(0).toUpperCase() +
        day.slice(1)
    )
}

function MealRow({
    icon,
    label,
    value,
}) {
    return (
        <div className="flex items-start gap-3 border-b border-[#f0eaea] py-2.5 last:border-b-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fdf0f1] text-primary">
                {icon}
            </div>

            <div>
                <p className="mb-0.5 text-xs font-bold text-[#888]">
                    {label}
                </p>

                <p className="text-sm font-semibold leading-relaxed text-[#333]">
                    {value || 'N/A'}
                </p>
            </div>
        </div>
    )
}

export default function MealPlanDayCard({
    day,
    meals,
}) {
    return (
        <div className="rounded-2xl border border-[#f0eaea] bg-[#fdfafa] p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
                <h4 className="text-[17px] font-black text-[#1a1a1a]">
                    {formatDay(day)}
                </h4>

                <span className="rounded-full bg-[#fdf0f1] px-3 py-1 text-[11px] font-bold text-primary">
                    Daily Menu
                </span>
            </div>

            <MealRow
                icon={<Coffee size={15} />}
                label="Breakfast"
                value={meals?.breakfast}
            />

            <MealRow
                icon={<Utensils size={15} />}
                label="Lunch"
                value={meals?.lunch}
            />

            <MealRow
                icon={<Moon size={15} />}
                label="Dinner"
                value={meals?.dinner}
            />
        </div>
    )
}
