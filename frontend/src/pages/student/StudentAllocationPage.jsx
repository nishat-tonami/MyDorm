import useStudentDashboardData from '../../hooks/useStudentDashboardData'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import EmptyState from '../../components/dashboard/EmptyState.jsx'

export default function StudentAllocationPage() {
  const { loading, allocation } = useStudentDashboardData()

  if (loading) return <LoadingState />

  return (
    <SectionBox
      title="Current Bed Assignment"
      subtitle="See where you are currently assigned within the dormitory."
    >
      {allocation ? (
        <div className="grid grid-cols-3 gap-4">
          <Info label="Building" value={allocation.building_name} />
          <Info label="Block" value={allocation.block_prefix} />
          <Info label="Floor" value={allocation.floor || 'N/A'} />
          <Info label="Room" value={allocation.room_number} />
          <Info label="Bed" value={allocation.bed_number} />
          <Info
            label="Start Date"
            value={
              allocation.start_date
                ? new Date(allocation.start_date).toLocaleDateString()
                : 'N/A'
            }
          />
        </div>
      ) : (
        <EmptyState text="No active bed allocation found yet." />
      )}
    </SectionBox>
  )
}

function Info({ label, value }) {
  return (
    <div className="bg-[#fdfafa] border border-[#f0eaea] rounded-xl p-5">
      <p className="text-sm text-[#888] mb-1">{label}</p>
      <p className="text-lg font-bold text-[#1a1a1a]">{value || 'N/A'}</p>
    </div>
  )
}