import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useUI } from '../context/UIContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Logo from './Logo.jsx'

export default function Navbar() {
  const { setShowLogin } = useUI()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : ''

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-[#f0eaea] h-[68px] flex items-center justify-between px-10">
      <Logo />

      <div className="flex gap-9">
        <button onClick={() => scrollTo('features')} className="text-sm font-medium text-[#555] hover:text-primary transition-colors">
          Features
        </button>
        <button onClick={() => scrollTo('how')} className="text-sm font-medium text-[#555] hover:text-primary transition-colors">
          How it works
        </button>
        <button onClick={() => scrollTo('contact')} className="text-sm font-medium text-[#555] hover:text-primary transition-colors">
          Contact us
        </button>
      </div>

      {user ? (
        user.is_default_password ? (
          <button
            onClick={() => navigate('/change-password')}
            className="flex items-center gap-2 bg-[#1a1a1a] hover:bg-[#333] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
          >
            Change default password
          </button>
        ) : (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu((prev) => !prev)}
              aria-label="Account menu"
              className="w-10 h-10 rounded-full bg-primary/10 text-primary font-semibold text-[14px] flex items-center justify-center hover:bg-primary/20 transition-colors"
            >
              {initials}
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1)] border border-[#f0eaea] py-2 z-50">
                <button
                  onClick={() => {
                    setShowMenu(false)
                    logout()
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#333] hover:bg-[#f9f6f6] transition-colors text-left"
                >
                  <LogOut size={16} className="text-primary" />
                  Logout
                </button>
              </div>
            )}
          </div>
        )
      ) : (
        <button
          onClick={() => setShowLogin(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          Sign in →
        </button>
      )}
    </nav>
  )
}
