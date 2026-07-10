import { useState } from 'react'
import { Loader2, Send } from 'lucide-react'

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

export default function StudentRoomChangePage() {
  const { loading, roomChanges, refresh } = useStudentDashboardData()

  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmitRoomChange = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      await studentApi.submitRoomChange({
        reason: reason.trim() || null,
      })

      showSuccessToast('Room change request submitted successfully.')
      setReason('')
      await refresh()
    } catch (err) {
      showErrorToast(
        err.response?.data?.message || 'Failed to submit room change request.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState />

  return (
    <div className="space-y-6">
      <SectionBox
        title="Request Room Change"
        subtitle="You can request a room change only if you currently have an active allocation."
      >
        <form onSubmit={handleSubmitRoomChange} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-[#333] mb-1.5 block">
              Reason
            </label>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why you want to change your room..."
              rows={4}
              className="w-full border border-primary/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-70 text-white rounded-full px-6 py-3 text-sm font-semibold transition-colors"
          >
            {submitting ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Send size={15} />
            )}
            Submit Request
          </button>
        </form>
      </SectionBox>

      <SectionBox title="My Room Change Requests">
        {roomChanges.length > 0 ? (
          <div className="space-y-4">
            {roomChanges.map((request) => (
              <div
                key={request.id}
                className="bg-[#fdfafa] border border-[#f0eaea] rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#1a1a1a]">
                      Current Room: {request.room_number || 'N/A'}
                    </h3>

                    <p className="text-xs text-[#999] mt-1">
                      {formatDate(request.created_at)}
                    </p>
                  </div>

                  <StatusBadge status={request.status} />
                </div>

                <p className="text-sm text-[#666] leading-relaxed">
                  {request.reason || 'No reason provided.'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text="You have not submitted any room change requests yet." />
        )}
      </SectionBox>
    </div>
  )
}