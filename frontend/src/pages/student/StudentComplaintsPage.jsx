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

export default function StudentComplaintsPage() {
  const { loading, complaints, refresh } = useStudentDashboardData()

  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmitComplaint = async (e) => {
    e.preventDefault()

    if (!subject.trim() || !description.trim()) {
      showErrorToast('Subject and description are required.')
      return
    }

    setSubmitting(true)

    try {
      await studentApi.submitComplaint({
        subject: subject.trim(),
        description: description.trim(),
      })

      showSuccessToast('Complaint submitted successfully.')
      setSubject('')
      setDescription('')
      await refresh()
    } catch (err) {
      showErrorToast(
        err.response?.data?.message || 'Failed to submit complaint.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState />

  return (
    <div className="space-y-6">
      <SectionBox
        title="Submit Complaint"
        subtitle="Report room, facility, meal, or maintenance-related issues."
      >
        <form onSubmit={handleSubmitComplaint} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-[#333] mb-1.5 block">
              Subject
            </label>

            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Example: Fan not working"
              className="w-full border border-primary/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary transition-colors"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-[#333] mb-1.5 block">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your issue clearly..."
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
            Submit Complaint
          </button>
        </form>
      </SectionBox>

      <SectionBox title="My Complaints">
        {complaints.length > 0 ? (
          <div className="space-y-4">
            {complaints.map((complaint) => (
              <div
                key={complaint.id}
                className="bg-[#fdfafa] border border-[#f0eaea] rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#1a1a1a]">
                      {complaint.subject}
                    </h3>

                    <p className="text-xs text-[#999] mt-1">
                      {formatDate(complaint.created_at)}
                    </p>
                  </div>

                  <StatusBadge status={complaint.status} />
                </div>

                <p className="text-sm text-[#666] leading-relaxed">
                  {complaint.description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text="You have not submitted any complaints yet." />
        )}
      </SectionBox>
    </div>
  )
}