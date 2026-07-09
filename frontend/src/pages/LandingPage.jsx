import { useUI } from '../context/UIContext.jsx'
import Navbar from '../components/Navbar.jsx'
import Feature from '../components/Feature.jsx'
import Footer from '../components/Footer.jsx'

const steps = [
  {
    num: '1',
    title: 'Sign in',
    desc: 'Log in with credentials your dormitory administrator provided.',
  },
  {
    num: '2',
    title: 'Apply for a seat',
    desc: 'Submit your application in one click and wait for admin review.',
  },
  {
    num: '3',
    title: 'Get allocated',
    desc: 'Once approved, a bed is assigned and you get full details by email.',
  },
  {
    num: '4',
    title: 'Manage your stay',
    desc: 'Submit complaints, request room changes, check notices anytime.',
  },
]

const blobs = [
  { size: 130, opacity: 0.08, top: '-40px', left: '-30px' },
  { size: 110, opacity: 0.07, bottom: '-35px', right: '-25px' },
  { size: 72, opacity: 0.06, top: '50%', left: '18%', transform: 'translateY(-50%)' },
  { size: 72, opacity: 0.06, top: '50%', right: '14%', transform: 'translateY(-50%)' },
  { size: 44, opacity: 0.05, top: '18px', right: '30%' },
  { size: 56, opacity: 0.05, bottom: '18px', left: '28%' },
]

const darkBlobs = [
  { size: 120, opacity: 0.04, top: '-35px', left: '-25px' },
  { size: 100, opacity: 0.03, bottom: '-30px', right: '-20px' },
  { size: 60, opacity: 0.03, top: '50%', left: '20%', transform: 'translateY(-50%)' },
  { size: 60, opacity: 0.03, top: '50%', right: '16%', transform: 'translateY(-50%)' },
  { size: 38, opacity: 0.03, top: '14px', right: '32%' },
  { size: 48, opacity: 0.03, bottom: '14px', left: '26%' },
]

export default function LandingPage() {
  const { setShowLogin } = useUI()

  return (
    <div className="min-h-screen bg-white font-body">
      <Navbar />

      {/* ── HERO ── */}
      <div className="bg-[#f5f0f0] p-8">
        <div className="grid gap-4" style={{ gridTemplateColumns: '60fr 40fr' }}>

          {/* Left hero card */}
          <div className="bg-white rounded-2xl p-16 flex flex-col justify-center min-h-[640px] relative overflow-hidden">

            {/* Background decorations */}
            <div className="absolute top-[-90px] right-[-90px] w-[260px] h-[260px] rounded-full bg-[#fdf0f1]" />
            <div className="absolute bottom-[-120px] left-[-100px] w-[300px] h-[300px] rounded-full bg-[#f8e6e8]" />

            {/* Text content */}
            <div className="relative z-10 max-w-[430px]">
              <h1 className="font-heading text-[60px] font-black leading-[1.05] tracking-[-1.5px] text-[#1a1a1a] mb-6">
                Your dorm,<br />
                your <em className="not-italic text-primary">home,</em><br />
                managed simply.
              </h1>

              <p className="text-[15px] text-[#888] leading-[1.75] max-w-[420px] mb-10">
                Seat applications, bed allocation, room transfers, complaints & notices, all in one place.
                Built for SUST dormitory students and administrators.
              </p>

              <button
                onClick={() => setShowLogin(true)}
                className="inline-flex items-center gap-3 bg-[#1a1a1a] hover:bg-[#333] text-white rounded-full px-7 py-3.5 text-[15px] font-semibold transition-colors"
              >
                Get started
                <span className="w-[26px] h-[26px] bg-primary rounded-full flex items-center justify-center text-xs">
                  →
                </span>
              </button>
            </div>

            {/* Dorm art card */}
            <div className="absolute right-10 bottom-12 w-[300px] h-[360px] rounded-[28px] bg-[#fdf0f1] border border-[#f4d4d8] shadow-[0_20px_50px_rgba(204,61,75,0.12)] flex items-center justify-center">

              {/* Building */}
              <div className="relative w-[220px] h-[260px] bg-white rounded-2xl border border-[#f1c5cb] shadow-sm overflow-hidden">

                {/* Roof */}
                <div className="absolute top-0 left-0 w-full h-[52px] bg-primary rounded-t-2xl">
                  <div className="absolute top-4 left-6 w-20 h-3 rounded-full bg-white/35" />
                  <div className="absolute top-4 right-6 w-10 h-3 rounded-full bg-white/35" />
                </div>

                {/* Windows */}
                <div className="absolute top-[78px] left-6 grid grid-cols-3 gap-4">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-10 h-9 rounded-lg bg-[#fdf0f1] border border-[#f2ccd1] flex items-center justify-center"
                    >
                      <div className="w-4 h-4 rounded-full bg-primary/25" />
                    </div>
                  ))}
                </div>

                {/* Door */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[58px] h-[74px] bg-[#1f1f1f] rounded-t-2xl">
                  <div className="absolute top-8 right-3 w-2 h-2 rounded-full bg-white/70" />
                </div>

                {/* Small plants */}
                <div className="absolute bottom-4 left-5 w-7 h-7 rounded-full bg-primary/20" />
                <div className="absolute bottom-4 right-5 w-7 h-7 rounded-full bg-primary/20" />
              </div>

              {/* Floating status card */}
              <div className="absolute top-8 left-[-26px] bg-white rounded-2xl px-4 py-3 shadow-[0_10px_25px_rgba(0,0,0,0.08)] border border-[#f3eeee]">
                <p className="text-[11px] text-[#999] mb-1">Seat Status</p>
                <p className="text-sm font-bold text-primary">Approved</p>
              </div>

              {/* Floating room card */}
              <div className="absolute bottom-10 right-[-24px] bg-white rounded-2xl px-4 py-3 shadow-[0_10px_25px_rgba(0,0,0,0.08)] border border-[#f3eeee]">
                <p className="text-[11px] text-[#999] mb-1">Room</p>
                <p className="text-sm font-bold text-[#1a1a1a]">Block A • 204</p>
              </div>
            </div>
          </div>

          {/* Right stacked cards */}
          <div className="flex flex-col gap-3.5">

            {/* Red card */}
            <div className="bg-primary rounded-2xl px-10 py-10 flex-[1.25] relative overflow-hidden flex flex-col items-center justify-center text-center">
              {blobs.map((b, i) => (
                <div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: b.size,
                    height: b.size,
                    background: `rgba(0,0,0,${b.opacity})`,
                    top: b.top,
                    left: b.left,
                    bottom: b.bottom,
                    right: b.right,
                    transform: b.transform,
                  }}
                />
              ))}

              <div className="relative z-10 max-w-[310px] mx-auto">
                <h2 className="font-heading text-[30px] font-bold text-white leading-tight mb-4">
                  Seat allocation,<br />the smarter way
                </h2>

                <p className="text-[15px] text-white/80 leading-[1.75] max-w-[280px] mx-auto mb-7">
                  No queues, no paperwork. Apply online, get notified, move in.
                </p>

                <div className="inline-flex items-center gap-1.5 bg-white/20 rounded-full px-4 py-2 text-xs font-semibold text-white">
                  ✓ Fully digital process
                </div>
              </div>
            </div>

            {/* Dark card */}
            <div className="bg-[#1f1f1f] rounded-2xl px-10 py-8 flex-[0.75] relative overflow-hidden flex flex-col items-center justify-center text-center">
              {darkBlobs.map((b, i) => (
                <div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: b.size,
                    height: b.size,
                    background: `rgba(255,255,255,${b.opacity})`,
                    top: b.top,
                    left: b.left,
                    bottom: b.bottom,
                    right: b.right,
                    transform: b.transform,
                  }}
                />
              ))}

              <div className="relative z-10 max-w-[300px] mx-auto">
                <h3 className="font-heading text-[24px] font-bold text-white leading-snug mb-3">
                  Sign in to your account
                </h3>

                <p className="text-[13px] text-[#aaa] leading-[1.7] max-w-[270px] mx-auto mb-5">
                  Sign in to access your dashboard, manage applications, track updates, and enjoy all MyDorm features.
                </p>

                <button
                  onClick={() => setShowLogin(true)}
                  className="inline-flex items-center gap-2 bg-white text-[#1a1a1a] rounded-full px-[18px] py-2.5 text-sm font-semibold w-fit hover:bg-[#f0f0f0] transition-colors"
                >
                  Sign in →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Feature />

      {/* ── HOW IT WORKS ── */}
      <section className="bg-[#f5f0f0] py-20 px-10" id="how">
        <div className="max-w-[1060px] mx-auto">
          <p className="text-[11px] font-semibold tracking-[1.4px] uppercase text-primary mb-2.5">
            How it works
          </p>

          <h2 className="font-heading text-[32px] font-bold text-[#1a1a1a] mb-10 leading-tight max-w-[400px]">
            From application to allocation
          </h2>

          <div className="grid grid-cols-4 mt-10 relative">
            {/* Connecting line */}
            <div className="absolute top-[26px] left-[12%] right-[12%] h-px bg-[#e0d0d1]" />

            {steps.map((s) => (
              <div key={s.num} className="text-center px-3 relative z-10">
                <div className="w-[52px] h-[52px] bg-primary border-2 border-primary rounded-full flex items-center justify-center font-heading text-lg font-bold text-white mx-auto mb-4 shadow-[0_8px_20px_rgba(204,61,75,0.18)]">
                  {s.num}
                </div>

                <h3 className="text-[14px] font-bold text-[#333] mb-2">
                  {s.title}
                </h3>

                <p className="text-[13px] text-[#666] leading-relaxed max-w-[190px] mx-auto">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
