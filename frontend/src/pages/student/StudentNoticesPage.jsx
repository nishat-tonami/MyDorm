import useStudentDashboardData from '../../hooks/useStudentDashboardData.js'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import EmptyState from '../../components/dashboard/EmptyState.jsx'

export default function StudentNoticesPage() {
  const { loading, notices } = useStudentDashboardData()

  if (loading) return <LoadingState />

  return (
    <SectionBox
      title="Latest Announcements"
      subtitle="Stay informed about important dormitory updates."
    >
      {notices.length > 0 ? (
        <div className="space-y-4">
          {notices.map((notice) => (
            <div
              key={notice.id}
              className="bg-[#fdfafa] border border-[#f0eaea] rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <h3 className="text-[17px] font-bold text-[#1a1a1a]">
                  {notice.title}
                </h3>

                <span className="text-xs text-[#999] whitespace-nowrap">
                  {notice.created_at
                    ? new Date(notice.created_at).toLocaleDateString()
                    : ''}
                </span>
              </div>

              <p className="text-sm text-[#666] leading-relaxed">
                {notice.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState text="No notices available." />
      )}
    </SectionBox>
  )
}