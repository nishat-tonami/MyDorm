import { Outlet } from 'react-router-dom'
import StudentSidebar from './StudentSidebar.jsx'
import DashboardTopbar from './DashboardTopbar.jsx'

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-[#f7f4f4] font-body flex">
      <StudentSidebar />

      <main className="ml-[250px] flex-1 px-10 py-8">
        <div className="max-w-[1100px] mx-auto">
          <DashboardTopbar />

          <Outlet />

          <p className="text-center text-xs text-[#999] mt-8">
            © 2026 MyDorm. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  )
}