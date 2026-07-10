import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

import { useUI } from '../context/UIContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Logo from './Logo.jsx'

export default function Navbar() {
  const { setShowLogin } = useUI()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [showAccountMenu, setShowAccountMenu] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  const accountMenuRef = useRef(null)
  const mobileMenuRef = useRef(null)

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setShowAccountMenu(false)
      }

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setShowMobileMenu(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowAccountMenu(false)
        setShowMobileMenu(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setShowMobileMenu(false)
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const scrollToSection = (id) => {
    const section = document.getElementById(id)

    if (section) {
      section.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }

    setShowMobileMenu(false)
  }

  const handleOpenLogin = () => {
    setShowMobileMenu(false)
    setShowLogin(true)
  }

  const handleDashboardNavigation = () => {
    setShowMobileMenu(false)
    setShowAccountMenu(false)

    if (user?.is_default_password) {
      navigate('/change-password')
      return
    }

    if (user?.role === 'admin') {
      navigate('/admin/dashboard')
      return
    }

    navigate('/student/dashboard')
  }

  const handleLogout = async () => {
    setShowMobileMenu(false)
    setShowAccountMenu(false)

    await logout()
    navigate('/')
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .map((name) => name[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U'

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-[#f0eaea]">
      <div className="h-[68px] max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
        {/* Logo */}
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Go to home page"
          className="shrink-0"
        >
          <Logo />
        </button>

        {/* Desktop navigation */}
        <div className="hidden lg:flex items-center justify-center gap-7 xl:gap-9">
          <button
            type="button"
            onClick={() => scrollToSection('features')}
            className="text-sm font-medium text-[#555] hover:text-primary transition-colors whitespace-nowrap"
          >
            Features
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('how')}
            className="text-sm font-medium text-[#555] hover:text-primary transition-colors whitespace-nowrap"
          >
            How it works
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="text-sm font-medium text-[#555] hover:text-primary transition-colors whitespace-nowrap"
          >
            Contact us
          </button>
        </div>

        {/* Desktop account controls */}
        <div className="hidden lg:flex items-center justify-end shrink-0">
          {user ? (
            user.is_default_password ? (
              <button
                type="button"
                onClick={() => navigate('/change-password')}
                className="inline-flex items-center gap-2 bg-[#1a1a1a] hover:bg-[#333] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
              >
                Change default password
              </button>
            ) : (
              <div
                ref={accountMenuRef}
                className="relative"
              >
                <button
                  type="button"
                  onClick={() => setShowAccountMenu((previous) => !previous)}
                  aria-label="Open account menu"
                  aria-expanded={showAccountMenu}
                  className="flex items-center gap-2"
                >
                  <span className="w-10 h-10 rounded-full bg-primary/10 text-primary font-semibold text-[14px] flex items-center justify-center hover:bg-primary/20 transition-colors">
                    {initials}
                  </span>

                  <ChevronDown
                    size={15}
                    className={`text-[#777] transition-transform ${
                      showAccountMenu ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showAccountMenu && (
                  <div className="absolute right-0 mt-3 w-52 bg-white rounded-xl shadow-[0_14px_35px_rgba(0,0,0,0.12)] border border-[#f0eaea] p-2 z-50">
                    <div className="px-3 py-2 border-b border-[#f0eaea] mb-1">
                      <p className="text-sm font-bold text-[#222] truncate">
                        {user.name}
                      </p>

                      <p className="text-xs text-[#999] capitalize mt-0.5">
                        {user.role}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleDashboardNavigation}
                      className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#333] hover:bg-[#f9f6f6] transition-colors text-left"
                    >
                      <LayoutDashboard
                        size={16}
                        className="text-primary"
                      />
                      Go to dashboard
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#333] hover:bg-[#f9f6f6] transition-colors text-left"
                    >
                      <LogOut
                        size={16}
                        className="text-primary"
                      />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )
          ) : (
            <button
              type="button"
              onClick={handleOpenLogin}
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
            >
              Sign in
              <span>→</span>
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <div
          ref={mobileMenuRef}
          className="relative lg:hidden"
        >
          <button
            type="button"
            onClick={() => setShowMobileMenu((previous) => !previous)}
            aria-label={showMobileMenu ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={showMobileMenu}
            className="w-10 h-10 rounded-xl border border-[#eadada] text-[#333] flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
          >
            {showMobileMenu ? <X size={21} /> : <Menu size={21} />}
          </button>

          {showMobileMenu && (
            <div className="absolute right-0 top-[50px] w-[min(320px,calc(100vw-32px))] bg-white rounded-2xl border border-[#f0eaea] shadow-[0_18px_50px_rgba(0,0,0,0.14)] p-3">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-[#444] hover:bg-[#f9f6f6] hover:text-primary transition-colors text-left"
                >
                  Features
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('how')}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-[#444] hover:bg-[#f9f6f6] hover:text-primary transition-colors text-left"
                >
                  How it works
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-[#444] hover:bg-[#f9f6f6] hover:text-primary transition-colors text-left"
                >
                  Contact us
                </button>
              </div>

              <div className="border-t border-[#f0eaea] my-3" />

              {user ? (
                <div>
                  <div className="flex items-center gap-3 px-3 py-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#222] truncate">
                        {user.name}
                      </p>

                      <p className="text-xs text-[#999] capitalize">
                        {user.role}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDashboardNavigation}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-[#444] hover:bg-[#f9f6f6] hover:text-primary transition-colors text-left"
                  >
                    <LayoutDashboard size={17} />
                    {user.is_default_password
                      ? 'Change default password'
                      : 'Go to dashboard'}
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-primary hover:bg-[#fdf0f1] transition-colors text-left"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenLogin}
                  className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-3 rounded-xl transition-colors"
                >
                  <LogIn size={17} />
                  Sign in
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}