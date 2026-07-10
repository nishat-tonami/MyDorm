import { Link, useLocation } from 'react-router-dom'

const titles = {
  '/student/dashboard': 'Dashboard',
  '/student/application': 'My Application',
  '/student/allocation': 'My Allocation',
  '/student/notices': 'Notices',
  '/student/meal-plan': 'Meal Plan',
  '/student/complaints': 'Complaints',
  '/student/room-change': 'Room Change',
  '/student/profile': 'Student Profile',
}

export default function Breadcrumb() {
  const location = useLocation()

  const currentTitle =
    titles[location.pathname] || 'Dashboard'

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm mb-3">
      <Link
        to="/student/dashboard"
        className="text-primary font-bold whitespace-nowrap hover:underline"
      >
        Student Dashboard
      </Link>

      <span className="text-[#aaa]">
        /
      </span>

      <span className="text-[#777] font-semibold">
        {currentTitle}
      </span>
    </div>
  )
}