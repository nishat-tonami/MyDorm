import { useNavigate } from 'react-router-dom'
import Logo from './Logo.jsx'

export default function Navbar() {
  const navigate = useNavigate()

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-[#f0eaea] h-[68px] flex items-center justify-between px-10">
      <Logo />

      <div className="flex gap-9">

        <button
          onClick={() => scrollTo('features')}
          className="text-sm font-medium text-[#555] hover:text-primary transition-colors"
        >
          Features
        </button>

        <button
          onClick={() => scrollTo('how')}
          className="text-sm font-medium text-[#555] hover:text-primary transition-colors"
        >
          How it works
        </button>


        <button
          onClick={() => scrollTo('contact')}
          className="text-sm font-medium text-[#555] hover:text-primary transition-colors"
        >
          Contact us
        </button>
      </div>

      <button
        onClick={() => navigate('/login')}
        className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
      >
        Sign in →
      </button>
    </nav>
  )
}