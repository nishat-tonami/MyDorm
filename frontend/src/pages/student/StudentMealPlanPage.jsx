import useStudentDashboardData from '../../hooks/useStudentDashboardData'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import EmptyState from '../../components/dashboard/EmptyState.jsx'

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
  const plan = latest.plan

  return (
    <SectionBox
      title="Meal Plan"
      subtitle="Check today’s menu and upcoming meals."
    >
      <div className="mb-6">
        <p className="text-sm text-[#888] mb-1">Latest week</p>
        <h3 className="text-[24px] font-black text-[#1a1a1a]">
          {latest.week_label}
        </h3>
      </div>

      {typeof plan === 'object' && plan !== null ? (
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(plan).map(([day, meals]) => (
            <div
              key={day}
              className="bg-[#fdfafa] border border-[#f0eaea] rounded-xl p-4"
            >
              <p className="text-sm font-bold text-[#1a1a1a] capitalize mb-2">
                {day}
              </p>

              <p className="text-sm text-[#666] leading-relaxed">
                {typeof meals === 'string' ? meals : JSON.stringify(meals)}
              </p>
            </div>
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