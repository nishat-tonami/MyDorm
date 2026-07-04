const features = [
  {
    icon: 'application',
    title: 'Seat Applications',
    desc: 'Apply for a dorm seat online and track your status from pending through to move-in. No paperwork needed.',
  },
  {
    icon: 'building',
    title: 'Room & Bed Management',
    desc: 'Administrators manage buildings, blocks, floors, and beds from a single clean dashboard.',
  },
  {
    icon: 'notice',
    title: 'Notices & Meal Plans',
    desc: 'Stay informed with dorm notices and the weekly meal schedule updated directly by your admin.',
  },
]

const featuresBottom = [
  {
    icon: 'transfer',
    title: 'Room Change Requests',
    desc: "Request a room transfer with a reason and get notified the moment it's reviewed and approved.",
  },
  {
    icon: 'complaint',
    title: 'Complaint Tracking',
    desc: 'Submit facility complaints and receive email updates on every status change — pending to resolved.',
  },
]

function FeatureIcon({ type }) {
  const iconClass = 'w-8 h-8 text-primary'

  if (type === 'application') {
    return (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none">
        <path d="M7 3H15L19 7V21H7V3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M15 3V7H19" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M10 12H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M10 16H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M18.7 11.3L20.7 13.3L16 18H14V16L18.7 11.3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    )
  }

  if (type === 'building') {
    return (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none">
        <path d="M4 21H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M6 21V5H18V21" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 8H10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M13.5 8H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M9 12H10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M13.5 12H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M9 16H10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M13.5 16H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }

  if (type === 'notice') {
    return (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none">
        <path d="M18 9C18 6.2 15.8 4 13 4H11C8.2 4 6 6.2 6 9V14L4.5 17H19.5L18 14V9Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M10 20H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12 2.5V4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }

  if (type === 'transfer') {
    return (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none">
        <path d="M7 7H19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M15 3L19 7L15 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M17 17H5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M9 13L5 17L9 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none">
      <path d="M8 4H16L17 6H20V21H4V6H7L8 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 11H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 15H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 4H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function FeatureCard({ feature }) {
  return (
    <div className="bg-white rounded-[22px] min-h-[245px] px-8 py-10 text-center shadow-[0_14px_35px_rgba(0,0,0,0.06)] border border-[#f1eeee] hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(204,61,75,0.12)] transition-all duration-200">
      <div className="w-[64px] h-[64px] rounded-2xl border border-primary/40 bg-white flex items-center justify-center mx-auto mb-6">
        <FeatureIcon type={feature.icon} />
      </div>

      <h3 className="text-[18px] font-bold text-[#1a1a1a] mb-4">
        {feature.title}
      </h3>

      <p className="text-[15px] text-[#666] leading-[1.75] max-w-[285px] mx-auto">
        {feature.desc}
      </p>
    </div>
  )
}

export default function Feature() {
  return (
    <section className="bg-[#f7f7f7] py-24 px-10" id="features">
      <div className="max-w-[1060px] mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-heading text-[42px] font-black text-[#1a1a1a] mb-4 tracking-[-1px]">
            What MyDorm offers
          </h2>

          <p className="text-[17px] text-[#777] leading-relaxed max-w-[560px] mx-auto">
            Everything you need for a smooth and convenient dormitory experience.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-7 mb-7">
          {features.map((feature) => (
            <FeatureCard key={feature.title} feature={feature} />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-7 max-w-[680px] mx-auto">
          {featuresBottom.map((feature) => (
            <FeatureCard key={feature.title} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  )
}