export default function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      {/* Logo icon without background */}
      <div className="w-11 h-11 flex items-center justify-center text-primary">
        <svg
          width="38"
          height="38"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Building roof */}
          <path
            d="M14 22L32 13L50 22"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Top line */}
          <path
            d="M12 25H52"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Building body */}
          <rect
            x="16"
            y="27"
            width="32"
            height="28"
            rx="2"
            stroke="currentColor"
            strokeWidth="4"
          />

          {/* Windows */}
          <rect x="22" y="32" width="6" height="6" rx="1" fill="currentColor" />
          <rect x="36" y="32" width="6" height="6" rx="1" fill="currentColor" />
          <rect x="22" y="43" width="6" height="6" rx="1" fill="currentColor" />
          <rect x="36" y="43" width="6" height="6" rx="1" fill="currentColor" />

          {/* Door */}
          <path
            d="M29 55V47C29 45.9 29.9 45 31 45H33C34.1 45 35 45.9 35 47V55"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Graduation cap */}
          <path
            d="M36 44L49 37L62 44L49 51L36 44Z"
            fill="white"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          <path
            d="M43 48V54C46.5 56 51.5 56 55 54V48"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />

          <path
            d="M62 44V52"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />

          <circle cx="62" cy="55" r="2" fill="currentColor" />
        </svg>
      </div>

      {/* Logo text */}
      <div className="leading-none">
        <h1
          className={`font-heading text-xl font-black tracking-[-0.5px] ${
            light ? 'text-white' : 'text-[#1a1a1a]'
          }`}
        >
          MyDorm
        </h1>

        <p
          className={`text-[10px] font-semibold tracking-[1.2px] uppercase ${
            light ? 'text-white/60' : 'text-[#888]'
          }`}
        >
          SUST Housing
        </p>
      </div>
    </div>
  )
}