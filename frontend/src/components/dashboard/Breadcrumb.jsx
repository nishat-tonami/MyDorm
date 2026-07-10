import { Link, useLocation } from 'react-router-dom'

const titles = {
  '/student/dashboard': 'Dashboard',
  '/student/application': 'My Application',
  '/student/allocation': 'My Allocation',
  '/student/notices': 'Notices',
  '/student/meal-plan': 'Meal Plan',
  '/student/complaints': 'Complaints',
  '/student/room-change': 'Room Change',
  '/student/profile': 'Profile',
}

export default function Breadcrumb() {
  const location = useLocation()
  const currentTitle = titles[location.pathname] || 'Dashboard'

  return (
    <div className="flex items-center gap-2 text-sm mb-2">
      <Link to="/student/dashboard" className="text-primary font-bold">
        Student Dashboard
      </Link>

      <span className="text-[#aaa]">/</span>

      <span className="text-[#777] font-semibold">
        {currentTitle}
      </span>
    </div>
  )
}