import { RefreshCcw } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import Breadcrumb from './Breadcrumb.jsx'

const pageTitles = {
  '/student/dashboard': {
    label: 'Student Dashboard',
    subtitle: 'Here’s what’s happening with your dormitory.',
  },
  '/student/application': {
    label: 'My Application',
    subtitle: 'Track your dorm seat application status.',
  },
  '/student/allocation': {
    label: 'My Allocation',
    subtitle: 'View your current room and bed allocation details.',
  },
  '/student/notices': {
    label: 'Notices',
    subtitle: 'Read official updates from dorm administration.',
  },
  '/student/meal-plan': {
    label: 'Meal Plan',
    subtitle: 'Check today’s menu and upcoming meals.',
  },
  '/student/complaints': {
    label: 'Complaints',
    subtitle: 'Submit and track your complaints.',
  },
  '/student/room-change': {
    label: 'Room Change',
    subtitle: 'Request a room change and view previous requests.',
  },
  '/student/profile': {
    label: 'Student Profile',
    subtitle: 'View your student account and academic information.',
  },
}

export default function DashboardTopbar() {
  const { user } = useAuth()
  const location = useLocation()

  const page = pageTitles[location.pathname] || pageTitles['/student/dashboard']

  const handleRefresh = () => {
    window.dispatchEvent(new Event('student-dashboard-refresh'))
  }

  return (
    <div className="mb-7 flex items-start justify-between gap-5">
      <div>
        <Breadcrumb />

        <h1 className="font-heading text-[34px] font-black text-[#1a1a1a] leading-tight">
          {location.pathname === '/student/dashboard'
            ? `Welcome back, ${user?.name}`
            : page.label}
        </h1>

        <p className="text-sm text-[#777] mt-2">
          {page.subtitle}
        </p>
      </div>

      <div className="text-right">
        <button
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 bg-white border border-[#eadada] hover:border-primary text-[#333] rounded-lg px-4 py-2 text-sm font-semibold transition-colors"
        >
          <RefreshCcw size={15} />
          Refresh
        </button>

        <p className="text-xs text-[#999] mt-2">
          Last updated: just now
        </p>
      </div>
    </div>
  )
}