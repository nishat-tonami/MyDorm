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
    Users,
    LogOut,
    X,
    Building2,
} from 'lucide-react'

import Logo from '../Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

const menuItems = [
    {
        to: '/admin/dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
    },
    {
        to: '/admin/applications',
        label: 'Applications',
        icon: ClipboardList,
    },
    {
        to: "/admin/dorm",
        label: "Dorm Management",
        icon: Building2,
    },
    {
        to: '/admin/students',
        label: 'Students',
        icon: Users,
    },
    {
        to: '/admin/complaints',
        label: 'Complaints',
        icon: MessageSquare,
    },
    {
        to: '/admin/room-change-requests',
        label: 'Room Change Requests',
        icon: Repeat2,
    },
    {
        to: '/admin/allocations',
        label: 'Allocations',
        icon: BedDouble,
    },
    
    {
        to: '/admin/notices',
        label: 'Notices',
        icon: Bell,
    },
    {
        to: '/admin/meal-plan',
        label: 'Meal Plan',
        icon: Utensils,
    },
]

function SidebarLink({ item, onNavigate }) {
    const Icon = item.icon

    return (
        <NavLink
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors text-left ${isActive
                    ? 'bg-[#fdf0f1] text-primary'
                    : 'text-[#555] hover:bg-[#f9f6f6] hover:text-primary'
                }`
            }
        >
            <Icon size={18} className="shrink-0" />

            <span className="truncate">
                {item.label}
            </span>
        </NavLink>
    )
}

export default function AdminSidebar({ isOpen, onClose }) {
    const { logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        onClose()
        await logout()
        navigate('/')
    }

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close sidebar"
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 w-[86vw] max-w-[280px] lg:w-[250px] lg:max-w-none bg-white border-r border-[#f0eaea] flex flex-col transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    } lg:translate-x-0`}
            >
                {/* Sidebar logo */}
                <div className="min-h-[88px] px-5 lg:px-6 py-5 border-b border-[#f0eaea] flex items-center justify-between gap-4">
                    <Logo />

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dashboard menu"
                        className="lg:hidden w-9 h-9 rounded-xl border border-[#eadada] flex items-center justify-center text-[#777] hover:text-primary hover:border-primary transition-colors shrink-0"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="px-4 py-5 space-y-1 flex-1 overflow-y-auto">
                    {menuItems.map((item) => (
                        <SidebarLink
                            key={item.to}
                            item={item}
                            onNavigate={onClose}
                        />
                    ))}

                    <div className="border-t border-[#f0eaea] my-5" />

                    <NavLink
                        to="/admin/profile"
                        onClick={onClose}
                        className={({ isActive }) =>
                            `w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors text-left ${isActive
                                ? 'bg-[#fdf0f1] text-primary'
                                : 'text-[#555] hover:bg-[#f9f6f6] hover:text-primary'
                            }`
                        }
                    >
                        <User size={18} className="shrink-0" />
                        Profile
                    </NavLink>
                </nav>

                {/* Logout */}
                <div className="px-4 py-5 border-t border-[#f0eaea] bg-white">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-primary hover:bg-[#fdf0f1] transition-colors text-left"
                    >
                        <LogOut size={18} className="shrink-0" />
                        Logout
                    </button>
                </div>
            </aside>
        </>
    )
}