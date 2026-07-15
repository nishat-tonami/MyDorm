import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useUI } from '../context/UIContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

import Navbar from '../components/Navbar.jsx'
import Feature from '../components/Feature.jsx'
import Footer from '../components/Footer.jsx'
import AlreadyLoggedInModal from '../components/AlreadyLoggedInModal.jsx'

import { getAuthenticatedRoute } from '../utils/authNavigation.js'

const steps = [
  {
    num: '1',
    title: 'Sign in',
    desc: 'Log in with the credentials provided by your dormitory administrator.',
  },
  {
    num: '2',
    title: 'Apply for a seat',
    desc: 'Complete the application form and submit it for administrative review.',
  },
  {
    num: '3',
    title: 'Get allocated',
    desc: 'Once approved, a bed is assigned and the allocation details are sent to you.',
  },
  {
    num: '4',
    title: 'Manage your stay',
    desc: 'View notices, check meal plans, submit complaints, and request room changes.',
  },
]

const blobs = [
  {
    size: 130,
    opacity: 0.08,
    top: '-40px',
    left: '-30px',
  },
  {
    size: 110,
    opacity: 0.07,
    bottom: '-35px',
    right: '-25px',
  },
  {
    size: 72,
    opacity: 0.06,
    top: '50%',
    left: '18%',
    transform: 'translateY(-50%)',
  },
  {
    size: 72,
    opacity: 0.06,
    top: '50%',
    right: '14%',
    transform: 'translateY(-50%)',
  },
  {
    size: 44,
    opacity: 0.05,
    top: '18px',
    right: '30%',
  },
  {
    size: 56,
    opacity: 0.05,
    bottom: '18px',
    left: '28%',
  },
]

const darkBlobs = [
  {
    size: 120,
    opacity: 0.04,
    top: '-35px',
    left: '-25px',
  },
  {
    size: 100,
    opacity: 0.03,
    bottom: '-30px',
    right: '-20px',
  },
  {
    size: 60,
    opacity: 0.03,
    top: '50%',
    left: '20%',
    transform: 'translateY(-50%)',
  },
  {
    size: 60,
    opacity: 0.03,
    top: '50%',
    right: '16%',
    transform: 'translateY(-50%)',
  },
  {
    size: 38,
    opacity: 0.03,
    top: '14px',
    right: '32%',
  },
  {
    size: 48,
    opacity: 0.03,
    bottom: '14px',
    left: '26%',
  },
]

function DormIllustration() {
  return (
    <div className="hidden md:flex w-full max-w-[300px] h-[350px] xl:h-[360px] rounded-[28px] bg-[#fdf0f1] border border-[#f4d4d8] shadow-[0_20px_50px_rgba(204,61,75,0.12)] items-center justify-center relative mx-auto">
      <div className="relative w-[210px] h-[250px] xl:w-[220px] xl:h-[260px] bg-white rounded-2xl border border-[#f1c5cb] shadow-sm overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[52px] bg-primary rounded-t-2xl">
          <div className="absolute top-4 left-6 w-20 h-3 rounded-full bg-white/35" />

          <div className="absolute top-4 right-6 w-10 h-3 rounded-full bg-white/35" />
        </div>

        <div className="absolute top-[78px] left-1/2 -translate-x-1/2 grid grid-cols-3 gap-3 xl:gap-4">
          {Array.from({ length: 9 }).map(
            (_, index) => (
              <div
                key={index}
                className="w-9 h-8 xl:w-10 xl:h-9 rounded-lg bg-[#fdf0f1] border border-[#f2ccd1] flex items-center justify-center"
              >
                <div className="w-4 h-4 rounded-full bg-primary/25" />
              </div>
            ),
          )}
        </div>

        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[58px] h-[74px] bg-[#1f1f1f] rounded-t-2xl">
          <div className="absolute top-8 right-3 w-2 h-2 rounded-full bg-white/70" />
        </div>

        <div className="absolute bottom-4 left-5 w-7 h-7 rounded-full bg-primary/20" />

        <div className="absolute bottom-4 right-5 w-7 h-7 rounded-full bg-primary/20" />
      </div>

      <div className="absolute top-8 left-3 xl:left-[-26px] bg-white rounded-2xl px-4 py-3 shadow-[0_10px_25px_rgba(0,0,0,0.08)] border border-[#f3eeee]">
        <p className="text-[11px] text-[#999] mb-1">
          Seat Status
        </p>

        <p className="text-sm font-bold text-primary">
          Approved
        </p>
      </div>

      <div className="absolute bottom-10 right-3 xl:right-[-24px] bg-white rounded-2xl px-4 py-3 shadow-[0_10px_25px_rgba(0,0,0,0.08)] border border-[#f3eeee]">
        <p className="text-[11px] text-[#999] mb-1">
          Room
        </p>

        <p className="text-sm font-bold text-[#1a1a1a]">
          Block A • 204
        </p>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const { setShowLogin } = useUI()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [
    showAlreadyLoggedIn,
    setShowAlreadyLoggedIn,
  ] = useState(false)

  const handleGetStarted = () => {
    if (!user) {
      setShowLogin(true)
      return
    }

    setShowLogin(false)

    const destination =
      getAuthenticatedRoute(user)

    navigate(destination)
  }

  const handleSignIn = () => {
    if (!user) {
      setShowLogin(true)
      return
    }

    setShowLogin(false)
    setShowAlreadyLoggedIn(true)
  }

  const handleContinueToDashboard = () => {
    setShowAlreadyLoggedIn(false)

    const destination =
      getAuthenticatedRoute(user)

    navigate(destination)
  }

  return (
    <div className="min-h-screen bg-white font-body overflow-x-hidden">
      <Navbar />

      {/* HERO */}
      <section className="bg-[#f5f0f0] p-4 sm:p-6 lg:p-8">
        <div className="max-w-[1500px] mx-auto grid grid-cols-1 xl:grid-cols-[minmax(0,3fr)_minmax(340px,2fr)] gap-4">
          {/* Main hero */}
          <div className="bg-white rounded-2xl px-6 py-12 sm:px-10 sm:py-14 lg:px-12 xl:px-14 2xl:px-16 min-h-[520px] xl:min-h-[640px] relative overflow-hidden">
            <div className="absolute top-[-90px] right-[-90px] w-[240px] sm:w-[260px] h-[240px] sm:h-[260px] rounded-full bg-[#fdf0f1]" />

            <div className="absolute bottom-[-120px] left-[-100px] w-[280px] sm:w-[300px] h-[280px] sm:h-[300px] rounded-full bg-[#f8e6e8]" />

            <div className="relative z-10 h-full grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_300px] gap-10 items-center">
              <div className="min-w-0 max-w-[560px]">
                <h1 className="font-heading text-[42px] sm:text-[50px] lg:text-[56px] 2xl:text-[60px] font-black leading-[1.06] tracking-[-1.5px] text-[#1a1a1a] mb-6">
                  Your dorm,
                  <br />
                  your{' '}
                  <em className="not-italic text-primary">
                    home,
                  </em>
                  <br />
                  managed simply.
                </h1>

                <p className="text-[14px] sm:text-[15px] text-[#888] leading-[1.75] max-w-[460px] mb-8 sm:mb-10">
                  Seat applications, bed allocation,
                  room transfers, complaints, notices,
                  and meal plans—all in one place. Built
                  for SUST dormitory students and
                  administrators.
                </p>

                <button
                  type="button"
                  onClick={handleGetStarted}
                  className="inline-flex items-center gap-3 bg-[#1a1a1a] hover:bg-[#333] text-white rounded-full px-6 sm:px-7 py-3.5 text-[14px] sm:text-[15px] font-semibold transition-colors"
                >
                  Get started

                  <span className="w-[26px] h-[26px] bg-primary rounded-full flex items-center justify-center text-xs">
                    →
                  </span>
                </button>
              </div>

              <DormIllustration />
            </div>
          </div>

          {/* Side cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-4 min-w-0">
            {/* Red card */}
            <div className="bg-primary rounded-2xl px-6 sm:px-8 lg:px-10 py-12 xl:py-10 min-h-[300px] xl:min-h-0 relative overflow-hidden flex flex-col items-center justify-center text-center">
              {blobs.map((blob, index) => (
                <div
                  key={index}
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    width: blob.size,
                    height: blob.size,
                    background: `rgba(0,0,0,${blob.opacity})`,
                    top: blob.top,
                    left: blob.left,
                    bottom: blob.bottom,
                    right: blob.right,
                    transform: blob.transform,
                  }}
                />
              ))}

              <div className="relative z-10 max-w-[340px] mx-auto">
                <h2 className="font-heading text-[27px] sm:text-[30px] font-bold text-white leading-tight mb-4">
                  Seat allocation,
                  <br />
                  the smarter way
                </h2>

                <p className="text-[14px] sm:text-[15px] text-white/80 leading-[1.75] max-w-[290px] mx-auto mb-7">
                  No queues and no paperwork. Apply
                  online, get notified, and move in.
                </p>

                <div className="inline-flex items-center gap-1.5 bg-white/20 rounded-full px-4 py-2 text-xs font-semibold text-white">
                  ✓ Fully digital process
                </div>
              </div>
            </div>

            {/* Dark card */}
            <div className="bg-[#1f1f1f] rounded-2xl px-6 sm:px-8 lg:px-10 py-10 min-h-[280px] xl:min-h-0 relative overflow-hidden flex flex-col items-center justify-center text-center">
              {darkBlobs.map((blob, index) => (
                <div
                  key={index}
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    width: blob.size,
                    height: blob.size,
                    background: `rgba(255,255,255,${blob.opacity})`,
                    top: blob.top,
                    left: blob.left,
                    bottom: blob.bottom,
                    right: blob.right,
                    transform: blob.transform,
                  }}
                />
              ))}

              <div className="relative z-10 max-w-[330px] mx-auto">
                <h3 className="font-heading text-[23px] sm:text-[25px] font-bold text-white leading-snug mb-3">
                  Sign in to your account
                </h3>

                <p className="text-[13px] sm:text-[14px] text-[#aaa] leading-[1.7] max-w-[290px] mx-auto mb-5">
                  Access your dashboard, manage
                  applications, track updates, and use
                  all MyDorm features.
                </p>

                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex items-center gap-2 bg-white text-[#1a1a1a] rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-[#f0f0f0] transition-colors"
                >
                  Sign in →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Feature />

      {/* HOW IT WORKS */}
      <section
        className="bg-[#f5f0f0] py-16 sm:py-20 px-5 sm:px-8 lg:px-10"
        id="how"
      >
        <div className="max-w-[1060px] mx-auto">
          <p className="text-[11px] font-semibold tracking-[1.4px] uppercase text-primary mb-2.5">
            How it works
          </p>

          <h2 className="font-heading text-[29px] sm:text-[32px] font-bold text-[#1a1a1a] mb-10 leading-tight max-w-[430px]">
            From application to allocation
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 mt-10 relative">
            <div className="hidden lg:block absolute top-[26px] left-[12%] right-[12%] h-px bg-[#e0d0d1]" />

            {steps.map((step) => (
              <div
                key={step.num}
                className="text-center px-4 py-5 sm:py-4 relative z-10 bg-white/50 lg:bg-transparent rounded-2xl lg:rounded-none border border-[#eadede] lg:border-0"
              >
                <div className="w-[52px] h-[52px] bg-primary border-2 border-primary rounded-full flex items-center justify-center font-heading text-lg font-bold text-white mx-auto mb-4 shadow-[0_8px_20px_rgba(204,61,75,0.18)]">
                  {step.num}
                </div>

                <h3 className="text-[14px] font-bold text-[#333] mb-2">
                  {step.title}
                </h3>

                <p className="text-[13px] text-[#666] leading-relaxed max-w-[210px] mx-auto">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />

      <AlreadyLoggedInModal
        open={showAlreadyLoggedIn}
        user={user}
        onClose={() =>
          setShowAlreadyLoggedIn(false)
        }
        onContinue={
          handleContinueToDashboard
        }
      />
    </div>
  )
}