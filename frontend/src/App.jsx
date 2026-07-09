import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './context/AuthContext.jsx'
import LandingPage from './pages/LandingPage.jsx'
import ChangePasswordPage from './pages/ChangePasswordPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import LoginModal from './components/LoginModal.jsx'
import { useUI } from './context/UIContext.jsx'

export default function App() {
  const { isLoading } = useAuth()
  const { showLogin, setShowLogin } = useUI()

  if (isLoading) {
    return null // or a simple spinner/loading screen later
  }

  return (
    <>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Routes>
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </>
  )
}