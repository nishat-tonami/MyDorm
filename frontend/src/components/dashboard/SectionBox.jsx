export default function SectionBox({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-2xl border border-[#f0eaea] shadow-[0_10px_28px_rgba(0,0,0,0.05)] overflow-hidden">
      <div className="px-6 py-5 border-b border-[#f0eaea]">
        <h2 className="text-[21px] font-black text-[#161616]">
          {title}
        </h2>

        {subtitle && (
          <p className="text-sm text-[#888] mt-1">
            {subtitle}
          </p>
        )}
      </div>

      <div className="p-6">
        {children}
      </div>
    </div>
  )
}