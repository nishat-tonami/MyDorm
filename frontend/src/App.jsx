import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Loader2 } from 'lucide-react'

import { useAuth } from './context/AuthContext.jsx'
import { useUI } from './context/UIContext.jsx'

import LandingPage from './pages/LandingPage.jsx'
import ChangePasswordPage from './pages/ChangePasswordPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'

import DashboardLayout from './components/dashboard/DashboardLayout.jsx'

import StudentDashboardOverview from './pages/student/StudentDashboardOverview.jsx'
import StudentApplicationPage from './pages/student/StudentApplicationPage.jsx'
import StudentAllocationPage from './pages/student/StudentAllocationPage.jsx'
import StudentNoticesPage from './pages/student/StudentNoticesPage.jsx'
import StudentMealPlanPage from './pages/student/StudentMealPlanPage.jsx'
import StudentComplaintsPage from './pages/student/StudentComplaintsPage.jsx'
import StudentRoomChangePage from './pages/student/StudentRoomChangePage.jsx'
import StudentProfilePage from './pages/student/StudentProfilePage.jsx'

import LoginModal from './components/LoginModal.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

import AdminDashboardOverview from './pages/admin/AdminDashboardOverview.jsx'
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage.jsx'
import AdminStudentsPage from './pages/admin/AdminStudentsPage.jsx'
import AdminAllocationsPage from './pages/admin/AdminAllocationsPage.jsx'
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage.jsx'
import AdminRoomChangeRequestsPage from './pages/admin/AdminRoomChangeRequestsPage.jsx'
import AdminNoticesPage from './pages/admin/AdminNoticesPage.jsx'
import AdminMealPlanPage from './pages/admin/AdminMealPlanPage.jsx'
import AdminProfilePage from './pages/admin/AdminProfilePage.jsx'
import AdminAllocateBedPage from './pages/admin/AdminAllocateBedPage.jsx'
import AdminDormManagementPage from './pages/admin/AdminDormManagementPage.jsx'

export default function App() {
  const { isLoading, user } = useAuth()

  const {
    showLogin,
    setShowLogin,
  } = useUI()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f5f0f0] flex items-center justify-center font-body">
        <div className="flex flex-col items-center gap-3">
          <Loader2
            size={34}
            className="animate-spin text-primary"
          />

          <p className="text-sm font-semibold text-primary">
            Loading MyDorm...
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Toaster position="top-center" />

      <Routes>
        <Route
          path="/"
          element={<LandingPage />}
        />

        <Route
          path="/change-password"
          element={<ChangePasswordPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          element={
            <ProtectedRoute
              allowedRoles={['student']}
            />
          }
        >
          <Route
            path="/student"
            element={<DashboardLayout />}
          >
            <Route
              index
              element={
                <Navigate
                  to="/student/dashboard"
                  replace
                />
              }
            />

            <Route
              path="dashboard"
              element={
                <StudentDashboardOverview />
              }
            />

            <Route
              path="application"
              element={
                <StudentApplicationPage />
              }
            />

            <Route
              path="allocation"
              element={
                <StudentAllocationPage />
              }
            />

            <Route
              path="notices"
              element={<StudentNoticesPage />}
            />

            <Route
              path="meal-plan"
              element={<StudentMealPlanPage />}
            />

            <Route
              path="complaints"
              element={
                <StudentComplaintsPage />
              }
            />

            <Route
              path="room-change"
              element={
                <StudentRoomChangePage />
              }
            />

            <Route
              path="profile"
              element={<StudentProfilePage />}
            />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={['admin']}
            />
          }
        >
          <Route
            path="/admin"
            element={<DashboardLayout />}
          >
            <Route
              index
              element={
                <Navigate
                  to="/admin/dashboard"
                  replace
                />
              }
            />

            <Route
              path="dashboard"
              element={
                <AdminDashboardOverview />
              }
            />

            <Route
              path="applications"
              element={
                <AdminApplicationsPage />
              }
            />

            <Route
              path="dorm"
              element={
                <AdminDormManagementPage />
              }
            />

            <Route
              path="students"
              element={<AdminStudentsPage />}
            />

            <Route
              path="allocations"
              element={
                <AdminAllocationsPage />
              }
            />

            <Route
              path="complaints"
              element={
                <AdminComplaintsPage />
              }
            />

            <Route
              path="applications/:id/allocate"
              element={
                <AdminAllocateBedPage />
              }
            />

            <Route
              path="room-change-requests"
              element={
                <AdminRoomChangeRequestsPage />
              }
            />

            <Route
              path="notices"
              element={<AdminNoticesPage />}
            />

            <Route
              path="meal-plan"
              element={<AdminMealPlanPage />}
            />

            <Route
              path="profile"
              element={<AdminProfilePage />}
            />
          </Route>
        </Route>
      </Routes>

      {showLogin && !user && (
        <LoginModal
          onClose={() =>
            setShowLogin(false)
          }
        />
      )}
    </>
  )
}