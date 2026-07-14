import { useEffect, useState } from 'react'
import { Menu } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom'

import Logo from '../Logo.jsx'
import StudentSidebar from './StudentSidebar.jsx'
import DashboardTopbar from './DashboardTopbar.jsx'
import AdminSidebar from './AdminSidebar.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { user } = useAuth()

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-[#f7f4f4] font-body overflow-x-hidden">
      {user?.role === 'student' ? (
        <StudentSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      ) : (
        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile dashboard header */}
      <header className="lg:hidden sticky top-0 z-30 h-[68px] bg-white border-b border-[#f0eaea] px-4 sm:px-6 flex items-center justify-between">
        <Logo />

        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open dashboard menu"
          className="w-10 h-10 rounded-xl border border-[#eadada] flex items-center justify-center text-[#333] hover:text-primary hover:border-primary transition-colors"
        >
          <Menu size={21} />
        </button>
      </header>

      <main className="min-w-0 lg:ml-[250px] px-4 sm:px-6 lg:px-8 xl:px-10 py-5 sm:py-6 lg:py-8 overflow-x-hidden">
        <div className="w-full max-w-[1100px] mx-auto min-w-0">
          <DashboardTopbar />

          <div className="student-dashboard-content min-w-0">
            <Outlet />
          </div>

          <p className="text-center text-xs text-[#999] mt-8 pb-2">
            © 2026 MyDorm. All rights reserved.
          </p>
        </div>
      </main>

      {/* Makes existing page grids responsive without editing every page */}
      <style>
        {`
          .student-dashboard-content,
          .student-dashboard-content > *,
          .student-dashboard-content * {
            min-width: 0;
          }

          .student-dashboard-content img,
          .student-dashboard-content svg {
            max-width: 100%;
          }

          .student-dashboard-content input,
          .student-dashboard-content textarea,
          .student-dashboard-content select {
            max-width: 100%;
          }

          @media (max-width: 767px) {
            .student-dashboard-content .grid {
              grid-template-columns: minmax(0, 1fr) !important;
            }

            .student-dashboard-content h1,
            .student-dashboard-content h2,
            .student-dashboard-content h3,
            .student-dashboard-content p {
              overflow-wrap: anywhere;
            }
          }
        `}
      </style>
    </div>
  )
}