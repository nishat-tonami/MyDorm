import { useNavigate } from 'react-router-dom'
import {
  ClipboardList,
  BedDouble,
  Bell,
  Utensils,
  MessageSquare,
  Repeat2,
  ArrowRight,
  Building2,
  Layers3,
  CalendarDays,
  Clock3,
} from 'lucide-react'

import useStudentDashboardData from '../../hooks/useStudentDashboardData'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import DashboardCard from '../../components/dashboard/DashboardCard.jsx'
import StatusBadge from '../../components/dashboard/StatusBadge.jsx'

function formatDate(value) {
  if (!value) return 'N/A'
  return new Date(value).toLocaleString()
}

function formatShortDate(value) {
  if (!value) return 'N/A'

  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatUpdatedTime(value) {
  if (!value) return 'N/A'

  const date = new Date(value)
  const now = new Date()

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()

  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })

  if (isToday) {
    return `Today, ${time}`
  }

  const day = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  return `${day}, ${time}`
}

function truncateText(text, maxLength = 95) {
  if (!text) return 'No details available.'
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength)}...`
}

function HeroInfoBox({ icon, label, value }) {
  return (
    <div className="bg-[#fdfafa] border border-[#f0eaea] rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1">
        {icon && (
          <span className="text-primary">
            {icon}
          </span>
        )}

        <p className="text-xs text-[#888]">
          {label}
        </p>
      </div>

      <p className="text-sm font-black text-[#1a1a1a] break-words">
        {value || 'N/A'}
      </p>
    </div>
  )
}

function UpdatePreviewCard({
  icon,
  title,
  actionText,
  onAction,
  itemTitle,
  itemDescription,
  dateLabel,
  status,
  emptyText,
}) {
  const hasItem = Boolean(itemTitle)

  return (
    <div className="bg-white rounded-2xl border border-[#f0eaea] p-6 shadow-[0_10px_28px_rgba(0,0,0,0.05)] min-h-[190px]">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#fdf0f1] text-primary flex items-center justify-center">
            {icon}
          </div>

          <h3 className="text-[17px] font-black text-[#161616]">
            {title}
          </h3>
        </div>

        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 text-primary text-xs font-black hover:gap-3 transition-all"
        >
          {actionText}
          <ArrowRight size={14} />
        </button>
      </div>

      {hasItem ? (
        <div>
          <div className="flex items-start justify-between gap-3 mb-2">
            <h4 className="text-[15px] font-black text-[#1a1a1a] leading-snug">
              {itemTitle}
            </h4>

            {status && <StatusBadge status={status} />}
          </div>

          <p className="text-sm text-[#666] leading-relaxed min-h-[42px]">
            {truncateText(itemDescription)}
          </p>

          <div className="flex items-center gap-2 text-xs text-[#888] mt-5">
            {status ? <Clock3 size={14} /> : <CalendarDays size={14} />}
            <span>{dateLabel}</span>
          </div>
        </div>
      ) : (
        <div className="bg-[#fdfafa] border border-dashed border-[#eadada] rounded-xl p-6 text-center">
          <p className="text-sm text-[#777]">
            {emptyText}
          </p>
        </div>
      )}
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
  } = useStudentDashboardData()

  const handleApplyForSeat = () => {
    navigate('/student/application')
  }

  if (loading) return <LoadingState />

  const latestNotice = notices[0]
  const latestComplaint = complaints[0]

  const isAllocated = Boolean(allocation)
  const canReapply = Boolean(application?.canReapply)
  const wasVacated =
    canReapply && application?.lastAllocation?.endAction === 'vacated'
  const currentStatus = wasVacated ? 'vacated' : application?.status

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
                : canReapply
                ? 'You can apply for a seat again'
                : application
                ? `Your application is ${application.status}`
                : 'Apply for your dorm seat'}
            </h2>

            <p className="text-white/80 text-[15px] leading-relaxed max-w-[520px] mb-7">
              {isAllocated
                ? 'Your dorm seat has been assigned. You can now view your building, block, room, and bed details.'
                : canReapply
                ? application?.lastAllocation?.endReason
                  ? `Your previous allocation ended: ${application.lastAllocation.endReason}`
                  : 'Your previous application cycle has ended. You may now submit a new seat application.'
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
            ) : canReapply ? (
              <button
                onClick={() => navigate('/student/application')}
                className="inline-flex items-center gap-2 bg-white text-primary hover:bg-[#f8f8f8] rounded-full px-6 py-3 text-sm font-bold transition-colors"
              >
                <ClipboardList size={16} />
                Apply again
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

          <div className="bg-white rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.12)] border border-white/70 relative overflow-hidden">
            <div className="absolute top-[-65px] right-[-65px] w-[160px] h-[160px] rounded-full bg-primary/7" />
            <div className="absolute bottom-[-80px] left-[-70px] w-[190px] h-[190px] rounded-full bg-primary/5" />

            <div className="relative z-10">
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <p className="text-sm text-[#888] mb-2">
                    {isAllocated ? 'Current room' : 'Current status'}
                  </p>

                  <h3 className="text-[32px] font-black text-[#1a1a1a] capitalize leading-tight">
                    {isAllocated
                      ? `Room ${allocation.room_number}`
                      : currentStatus || 'Not applied'}
                  </h3>
                </div>

                {isAllocated ? (
                  <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-100 rounded-full px-3 py-1 text-xs font-black">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    Allocated
                  </span>
                ) : (
                  application && <StatusBadge status={currentStatus} />
                )}
              </div>

              <div className="h-px bg-[#f0eaea] mb-5" />

              <div className="grid grid-cols-2 gap-3">
                {isAllocated ? (
                  <>
                    <HeroInfoBox
                      icon={<Building2 size={15} />}
                      label="Building"
                      value={allocation.building_name || 'N/A'}
                    />

                    <HeroInfoBox
                      icon={<Layers3 size={15} />}
                      label="Block"
                      value={allocation.block_prefix || 'N/A'}
                    />

                    <HeroInfoBox
                      icon={<BedDouble size={15} />}
                      label="Bed"
                      value={allocation.bed_number || 'N/A'}
                    />

                    <HeroInfoBox
                      icon={<CalendarDays size={15} />}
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
                      icon={<ClipboardList size={15} />}
                      label="Application ID"
                      value={application?.applicationId || application?.id || 'N/A'}
                    />

                    <HeroInfoBox
                      icon={<CalendarDays size={15} />}
                      label="Applied at"
                      value={
                        application
                          ? formatDate(application.appliedAt || application.applied_at)
                          : 'N/A'
                      }
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-6 mb-8">
        <UpdatePreviewCard
          icon={<Bell size={22} />}
          title="Latest Notice"
          actionText="View all"
          onAction={() => navigate('/student/notices')}
          itemTitle={latestNotice?.title}
          itemDescription={latestNotice?.content}
          dateLabel={
            latestNotice?.created_at
              ? formatShortDate(latestNotice.created_at)
              : ''
          }
          emptyText="No notices available yet."
        />

        <UpdatePreviewCard
          icon={<MessageSquare size={22} />}
          title="Complaint Update"
          actionText="View all"
          onAction={() => navigate('/student/complaints')}
          itemTitle={latestComplaint?.subject}
          itemDescription={
            latestComplaint
              ? latestComplaint.status === 'resolved'
                ? 'Your complaint has been resolved.'
                : latestComplaint.status === 'in_progress'
                ? 'Our team is working on your complaint.'
                : latestComplaint.description
              : ''
          }
          dateLabel={
            latestComplaint?.updated_at || latestComplaint?.created_at
              ? `Updated: ${formatUpdatedTime(
                  latestComplaint.updated_at || latestComplaint.created_at
                )}`
              : ''
          }
          status={latestComplaint?.status}
          emptyText="No complaints submitted yet."
        />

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