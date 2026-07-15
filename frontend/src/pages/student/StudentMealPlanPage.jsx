import { Coffee, Utensils, Moon } from 'lucide-react'

import useStudentDashboardData from '../../hooks/useStudentDashboardData'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import EmptyState from '../../components/dashboard/EmptyState.jsx'

const dayOrder = [
  'saturday',
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
]

function formatDayName(day) {
  return day.charAt(0).toUpperCase() + day.slice(1)
}

function getMealValue(meals, key) {
  if (!meals) return 'N/A'

  if (typeof meals === 'string') {
    return meals
  }

  return meals[key] || 'N/A'
}

function MealRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-[#f0eaea] last:border-b-0">
      <div className="w-8 h-8 rounded-lg bg-[#fdf0f1] text-primary flex items-center justify-center shrink-0">
        {icon}
      </div>

      <div>
        <p className="text-xs font-bold text-[#888] mb-0.5">
          {label}
        </p>

        <p className="text-sm font-semibold text-[#333] leading-relaxed">
          {value || 'N/A'}
        </p>
      </div>
    </div>
  )
}

function DayMealCard({ day, meals }) {
  return (
    <div className="bg-[#fdfafa] border border-[#f0eaea] rounded-2xl p-5 hover:shadow-[0_10px_24px_rgba(204,61,75,0.08)] transition-all">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[17px] font-black text-[#1a1a1a]">
          {formatDayName(day)}
        </h3>

        <span className="text-[11px] font-bold text-primary bg-[#fdf0f1] rounded-full px-3 py-1">
          Daily Menu
        </span>
      </div>

      {typeof meals === 'string' ? (
        <p className="text-sm text-[#666] leading-relaxed">
          {meals}
        </p>
      ) : (
        <div>
          <MealRow
            icon={<Coffee size={15} />}
            label="Breakfast"
            value={getMealValue(meals, 'breakfast')}
          />

          <MealRow
            icon={<Utensils size={15} />}
            label="Lunch"
            value={getMealValue(meals, 'lunch')}
          />

          <MealRow
            icon={<Moon size={15} />}
            label="Dinner"
            value={getMealValue(meals, 'dinner')}
          />
        </div>
      )}
    </div>
  )
}

export default function StudentMealPlanPage() {
  const { loading, mealPlans } = useStudentDashboardData()

  if (loading) return <LoadingState />

  if (mealPlans.length === 0) {
    return (
      <SectionBox
        title="Meal Plan"
        subtitle="Check today’s menu and upcoming meals."
      >
        <EmptyState text="No meal plan available yet." />
      </SectionBox>
    )
  }

  const latest = mealPlans[0]
  const plan = latest.plan || {}

  const orderedDays = dayOrder.filter((day) => plan[day])

  const extraDays = Object.keys(plan).filter(
    (day) => !dayOrder.includes(day)
  )

  const finalDays = [...orderedDays, ...extraDays]

  return (
    <SectionBox
      title="Weekly Menu"
      subtitle="View the meals scheduled for each day of the week."
    >
      <div className="mb-7">
        <p className="text-sm text-[#888] mb-1">
          Latest week
        </p>

        <h3 className="text-[28px] font-black text-[#1a1a1a]">
          {latest.week_label}
        </h3>
      </div>

      {typeof plan === 'object' && plan !== null ? (
        <div className="grid grid-cols-2 gap-5">
          {finalDays.map((day) => (
            <DayMealCard
              key={day}
              day={day}
              meals={plan[day]}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#666] leading-relaxed">
          {String(plan)}
        </p>
      )}
    </SectionBox>
  )
}