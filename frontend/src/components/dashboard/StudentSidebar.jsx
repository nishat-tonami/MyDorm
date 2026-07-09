import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  BedDouble,
  Bell,
  Utensils,
  MessageSquare,
  Repeat2,
  User,
  Lock,
  LogOut,
} from 'lucide-react'

import Logo from '../Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

const menuItems = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/application', label: 'My Application', icon: ClipboardList },
  { to: '/student/allocation', label: 'My Allocation', icon: BedDouble },
  { to: '/student/notices', label: 'Notices', icon: Bell },
  { to: '/student/meal-plan', label: 'Meal Plan', icon: Utensils },
  { to: '/student/complaints', label: 'Complaints', icon: MessageSquare },
  { to: '/student/room-change', label: 'Room Change', icon: Repeat2 },
]

function SidebarLink({ item }) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors text-left ${
          isActive
            ? 'bg-[#fdf0f1] text-primary'
            : 'text-[#555] hover:bg-[#f9f6f6] hover:text-primary'
        }`
      }
    >
      <Icon size={17} />
      {item.label}
    </NavLink>
  )
}

export default function StudentSidebar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <aside className="w-[250px] bg-white border-r border-[#f0eaea] min-h-screen fixed left-0 top-0 flex flex-col">
      <div className="px-6 py-6 border-b border-[#f0eaea]">
        <Logo />
      </div>

      <nav className="px-4 py-5 space-y-1 flex-1">
        {menuItems.map((item) => (
          <SidebarLink key={item.to} item={item} />
        ))}

        <div className="border-t border-[#f0eaea] my-5" />

        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-[#555] hover:bg-[#f9f6f6] hover:text-primary transition-colors text-left">
          <User size={17} />
          Profile
        </button>

        <button
          onClick={() => navigate('/change-password')}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-[#555] hover:bg-[#f9f6f6] hover:text-primary transition-colors text-left"
        >
          <Lock size={17} />
          Change Password
        </button>
      </nav>

      <div className="px-4 py-5 border-t border-[#f0eaea]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-primary hover:bg-[#fdf0f1] transition-colors text-left"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  )
}