import { useState } from 'react'
import { Loader2 } from 'lucide-react'

import useStudentDashboardData from '../../hooks/useStudentDashboardData'
import { studentApi } from '../../services/studentApi'
import { showSuccessToast, showErrorToast } from '../../utils/toast'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import EmptyState from '../../components/dashboard/EmptyState.jsx'
import StatusBadge from '../../components/dashboard/StatusBadge.jsx'

function formatDate(value) {
  if (!value) return 'N/A'
  return new Date(value).toLocaleString()
}

export default function StudentApplicationPage() {
  const { loading, application, refresh } = useStudentDashboardData()
  const [submitting, setSubmitting] = useState(false)

  const handleApplyForSeat = async () => {
    setSubmitting(true)

    try {
      const res = await studentApi.applyForSeat()
      showSuccessToast(res.data.message || 'Application submitted successfully.')
      await refresh()
    } catch (err) {
      showErrorToast(
        err.response?.data?.message || 'Failed to submit application.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState />

  return (
    <SectionBox
      title="My Application"
      subtitle="Apply for a dorm seat and track your current application status."
    >
      {application ? (
        <div className="space-y-5">
          <div className="bg-[#fdfafa] border border-[#f0eaea] rounded-2xl p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-[#888] mb-1">Current status</p>
              <h3 className="text-[30px] font-black text-[#1a1a1a] capitalize">
                {application.status}
              </h3>
            </div>

            <StatusBadge status={application.status} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-[#f0eaea] rounded-xl p-4">
              <p className="text-sm text-[#888] mb-1">Application ID</p>
              <p className="text-sm font-semibold text-[#1a1a1a]">
                {application.applicationId || application.id || 'N/A'}
              </p>
            </div>

            <div className="bg-white border border-[#f0eaea] rounded-xl p-4">
              <p className="text-sm text-[#888] mb-1">Applied at</p>
              <p className="text-sm font-semibold text-[#1a1a1a]">
                {formatDate(application.appliedAt || application.applied_at)}
              </p>
            </div>
          </div>

          {application.rejectionReason && (
            <div className="bg-[#fdf0f1] border border-[#f2ccd1] rounded-xl p-4">
              <p className="text-sm font-bold text-primary mb-1">
                Rejection reason
              </p>

              <p className="text-sm text-[#555]">
                {application.rejectionReason}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div>
          <EmptyState text="You have not applied for a dorm seat yet." />

          <button
            onClick={handleApplyForSeat}
            disabled={submitting}
            className="mt-5 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-70 text-white rounded-full px-6 py-3 text-sm font-semibold transition-colors"
          >
            {submitting && <Loader2 size={15} className="animate-spin" />}
            Apply for seat
          </button>
        </div>
      )}
    </SectionBox>
  )
}