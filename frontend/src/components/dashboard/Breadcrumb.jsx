import { Link, useLocation } from 'react-router-dom'

const breadcrumbs = {
  student: {
    home: '/student/dashboard',
    homeLabel: 'Dashboard',
    titles: {
      '/student/dashboard': 'Dashboard',
      '/student/application': 'Application',
      '/student/allocation': 'Allocation',
      '/student/notices': 'Notices',
      '/student/meal-plan': 'Meal Plan',
      '/student/complaints': 'Complaints',
      '/student/room-change': 'Room Change',
      '/student/profile': 'Profile',
    },
  },

  admin: {
    home: '/admin/dashboard',
    homeLabel: 'Dashboard',
    titles: {
      '/admin/dashboard': 'Dashboard',
      '/admin/applications': 'Applications',
      '/admin/dorm': 'Dorm Management',
      '/admin/students': 'Students',
      '/admin/allocations': 'Allocations',
      '/admin/complaints': 'Complaints',
      '/admin/room-change-requests': 'Room Change Requests',
      '/admin/notices': 'Notices',
      '/admin/meal-plan': 'Meal Plan',
      '/admin/profile': 'Profile',
    },
  },
}

export default function Breadcrumb() {
  const location = useLocation()

  const role = location.pathname.startsWith('/admin')
    ? 'admin'
    : 'student'

  const config = breadcrumbs[role]

  const currentTitle =
    config.titles[location.pathname] || 'Dashboard'

  const isDashboard = location.pathname === config.home

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm mb-3">
      <Link
        to={config.home}
        className={`font-semibold transition-colors ${isDashboard
          ? 'text-primary'
          : 'text-[#777] hover:text-primary hover:underline'
          }`}
      >
        {config.homeLabel}
      </Link>

      {!isDashboard && (
        <>
          <span className="text-[#aaa]">/</span>

          <span className="text-primary font-bold">
            {currentTitle}
          </span>
        </>
      )}
    </div>
  )
}