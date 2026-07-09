import { useNavigate } from 'react-router-dom'
import {
  ClipboardList,
  BedDouble,
  Bell,
  Utensils,
  MessageSquare,
  Repeat2,
  ArrowRight,
  Loader2,
  CalendarDays,
  Clock3,
} from 'lucide-react'

import useStudentDashboardData from '../../hooks/useStudentDashboardData'
import { studentApi } from '../../services/studentApi'
import { showSuccessToast, showErrorToast } from '../../utils/toast'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import DashboardCard from '../../components/dashboard/DashboardCard.jsx'
import StatusBadge from '../../components/dashboard/StatusBadge.jsx'

function formatDate(value) {
  if (!value) return 'N/A'
  return new Date(value).toLocaleString()
}

function HeroInfoBox({ label, value }) {
  return (
    <div className="bg-white/95 border border-white/50 rounded-xl p-4">
      <p className="text-xs text-[#999] mb-1">{label}</p>
      <p className="text-sm font-black text-[#1a1a1a]">{value}</p>
    </div>
  )
}

export default function StudentDashboardOverview() {
  const navigate = useNavigate()

  const {
    loading,
    application,
    allocation,
    notices,
    mealPlans,
    complaints,
    roomChanges,
    refresh,
  } = useStudentDashboardData()

  const handleApplyForSeat = async () => {
    try {
      const res = await studentApi.applyForSeat()
      showSuccessToast(res.data.message || 'Application submitted successfully.')
      await refresh()
      navigate('/student/application')
    } catch (err) {
      showErrorToast(
        err.response?.data?.message || 'Failed to submit application.'
      )
    }
  }

  if (loading) return <LoadingState />

  const activeComplaints = complaints.filter(
    (item) => item.status !== 'resolved'
  ).length

  const isAllocated = Boolean(allocation)

  return (
    <div>
      <section className="bg-primary rounded-[28px] p-8 mb-7 relative overflow-hidden shadow-[0_18px_45px_rgba(204,61,75,0.20)]">
        <div className="absolute top-[-80px] right-[-80px] w-[230px] h-[230px] rounded-full bg-black/5" />
        <div className="absolute bottom-[-100px] left-[-70px] w-[260px] h-[260px] rounded-full bg-black/5" />

        <div className="relative z-10 grid grid-cols-[1.05fr_0.95fr] gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/20 text-white rounded-full px-4 py-2 text-xs font-semibold mb-5">
              {isAllocated ? <BedDouble size={14} /> : <ClipboardList size={14} />}
              {isAllocated ? 'Current Allocation' : 'MyDorm Seat Journey'}
            </div>

            <h2 className="font-heading text-[42px] font-black text-white leading-tight mb-4">
              {isAllocated
                ? 'Your room is allocated'
                : application
                ? `Your application is ${application.status}`
                : 'Apply for your dorm seat'}
            </h2>

            <p className="text-white/80 text-[15px] leading-relaxed max-w-[520px] mb-7">
              {isAllocated
                ? 'Your dorm seat has been assigned. You can now view your building, block, room, and bed details.'
                : application?.status === 'waitlisted'
                ? 'You are on the waitlist. We will notify you once a seat becomes available.'
                : application?.status === 'pending'
                ? 'Your application has been submitted and is waiting for admin review.'
                : application?.status === 'approved'
                ? 'Your application has been approved. You will receive allocation details once a bed is assigned.'
                : application?.status === 'rejected'
                ? 'Your application was rejected. Please check the reason in the details section.'
                : 'You have not applied for a dorm seat yet. Submit your application to begin the allocation process.'}
            </p>

            {isAllocated ? (
              <button
                onClick={() => navigate('/student/allocation')}
                className="inline-flex items-center gap-2 bg-white text-primary hover:bg-[#f8f8f8] rounded-full px-6 py-3 text-sm font-bold transition-colors"
              >
                View allocation details
                <ArrowRight size={16} />
              </button>
            ) : application ? (
              <button
                onClick={() => navigate('/student/application')}
                className="inline-flex items-center gap-2 bg-white text-primary hover:bg-[#f8f8f8] rounded-full px-6 py-3 text-sm font-bold transition-colors"
              >
                View application details
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleApplyForSeat}
                className="inline-flex items-center gap-2 bg-white text-primary hover:bg-[#f8f8f8] rounded-full px-6 py-3 text-sm font-bold transition-colors"
              >
                <ClipboardList size={16} />
                Apply for seat
              </button>
            )}
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.12)]">
            <p className="text-sm text-[#888] mb-2">
              {isAllocated ? 'Current room' : 'Current status'}
            </p>

            <div className="flex items-center justify-between gap-3 mb-5">
              <h3 className="text-[32px] font-black text-[#1a1a1a] capitalize">
                {isAllocated
                  ? `Room ${allocation.room_number}`
                  : application?.status || 'Not applied'}
              </h3>

              {!isAllocated && application && (
                <StatusBadge status={application.status} />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {isAllocated ? (
                <>
                  <HeroInfoBox label="Building" value={allocation.building_name || 'N/A'} />
                  <HeroInfoBox label="Block" value={allocation.block_prefix || 'N/A'} />
                  <HeroInfoBox label="Bed" value={allocation.bed_number || 'N/A'} />
                  <HeroInfoBox
                    label="Start date"
                    value={
                      allocation.start_date
                        ? new Date(allocation.start_date).toLocaleDateString()
                        : 'N/A'
                    }
                  />
                </>
              ) : (
                <>
                  <HeroInfoBox
                    label="Application ID"
                    value={application?.applicationId || application?.id || 'N/A'}
                  />
                  <HeroInfoBox
                    label="Applied at"
                    value={application ? formatDate(application.appliedAt || application.applied_at) : 'N/A'}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-6 mb-8">
        <DashboardCard
          icon={<Bell size={24} />}
          title="Latest Notices"
          actionText="View Notices"
          onAction={() => navigate('/student/notices')}
        >
          <p className="text-sm text-[#6d747c] leading-relaxed">
            {notices.length > 0
              ? `${notices[0].title}: ${notices[0].content}`
              : 'No notices available yet.'}
          </p>
        </DashboardCard>

        <DashboardCard
          icon={<MessageSquare size={24} />}
          title="Complaints"
          badge={
            activeComplaints > 0 && (
              <span className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-xs font-bold">
                {activeComplaints} Active
              </span>
            )
          }
          actionText="View Complaints"
          onAction={() => navigate('/student/complaints')}
        >
          <p className="text-sm text-[#6d747c] leading-relaxed">
            {activeComplaints > 0
              ? `You have ${activeComplaints} active complaint${activeComplaints > 1 ? 's' : ''}.`
              : 'No active complaints yet.'}
          </p>
        </DashboardCard>

        <DashboardCard
          icon={<Utensils size={24} />}
          title="Meal Plans"
          actionText="Today’s Menu"
          onAction={() => navigate('/student/meal-plan')}
        >
          <p className="text-sm text-[#6d747c] leading-relaxed">
            {mealPlans.length > 0
              ? `Latest meal plan: ${mealPlans[0].week_label}`
              : "Check today's menu and upcoming meals."}
          </p>
        </DashboardCard>

        <div className="bg-white rounded-2xl border border-[#f0eaea] p-6 shadow-[0_10px_28px_rgba(0,0,0,0.05)] min-h-[205px]">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#fdf0f1] text-primary flex items-center justify-center">
              <Repeat2 size={24} />
            </div>

            <h3 className="text-[19px] font-black text-[#161616]">
              Quick Actions
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/student/complaints')}
              className="bg-[#fdf0f1] hover:bg-[#f9dfe3] rounded-2xl p-5 text-center transition-colors"
            >
              <MessageSquare size={24} className="text-primary mx-auto mb-3" />
              <p className="text-sm font-bold text-[#333]">Submit Complaint</p>
              <ArrowRight size={15} className="text-primary mx-auto mt-2" />
            </button>

            <button
              onClick={() => navigate('/student/notices')}
              className="bg-[#fff7e8] hover:bg-[#ffefd2] rounded-2xl p-5 text-center transition-colors"
            >
              <Bell size={24} className="text-yellow-600 mx-auto mb-3" />
              <p className="text-sm font-bold text-[#333]">View Notices</p>
              <ArrowRight size={15} className="text-primary mx-auto mt-2" />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}