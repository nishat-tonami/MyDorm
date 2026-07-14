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
    subtitle: 'View your account and academic information.',
  },
  '/admin/dashboard': {
    label: 'Admin Dashboard',
    subtitle: 'Monitor and manage dormitory operations.',
  },
  '/admin/applications': {
    label: 'Applications',
    subtitle: 'Review and manage student applications.',
  },
  '/admin/students': {
    label: 'Students',
    subtitle: 'View and manage student accounts.',
  },
  '/admin/allocations': {
    label: 'Allocations',
    subtitle: 'Assign and manage room allocations.',
  },
  '/admin/complaints': {
    label: 'Complaints',
    subtitle: 'Review and resolve student complaints.',
  },
  '/admin/room-change-requests': {
    label: 'Room Change Requests',
    subtitle: 'Review room change requests.',
  },
  '/admin/notices': {
    label: 'Notices',
    subtitle: 'Publish and manage dorm notices.',
  },
  '/admin/meal-plan': {
    label: 'Meal Plan',
    subtitle: 'Manage the dormitory meal plan.',
  },
  '/admin/profile': {
    label: 'Admin Profile',
    subtitle: 'View your account information.',
  },
}

export default function DashboardTopbar() {
  const { user } = useAuth()
  const location = useLocation()

  const isAdmin = location.pathname.startsWith('/admin')

  const page =
    pageTitles[location.pathname] ||
    pageTitles[
    isAdmin ? '/admin/dashboard' : '/student/dashboard'
    ]

  const isDashboard =
    location.pathname === '/student/dashboard' ||
    location.pathname === '/admin/dashboard'

  const handleRefresh = () => {
    window.dispatchEvent(
      new Event('student-dashboard-refresh')
    )
  }

  return (
    <div className="mb-6 sm:mb-7 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">
      <div className="min-w-0 flex-1">
        <Breadcrumb />

        <h1 className="font-heading text-[31px] sm:text-[36px] lg:text-[40px] font-black text-[#1a1a1a] leading-[1.12] break-words">
          {isDashboard
            ? `Welcome back, ${user?.name || (isAdmin ? 'Admin' : 'Student')}`
            : page.label}
        </h1>

        <p className="text-sm text-[#777] mt-2 leading-relaxed max-w-[680px]">
          {page.subtitle}
        </p>
      </div>

      <div className="flex sm:block items-center justify-between gap-4 shrink-0 sm:text-right">
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center justify-center gap-2 bg-white border border-[#eadada] hover:border-primary text-[#333] rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors"
        >
          <RefreshCcw size={15} />
          Refresh
        </button>

        <p className="text-xs text-[#999] sm:mt-2">
          Last updated: just now
        </p>
      </div>
    </div>
  )
}