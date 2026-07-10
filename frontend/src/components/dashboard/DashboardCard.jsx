import { ArrowRight } from 'lucide-react'

export default function DashboardCard({
  icon,
  title,
  children,
  actionText,
  onAction,
  badge,
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#f0eaea] p-6 shadow-[0_10px_28px_rgba(0,0,0,0.05)] min-h-[190px] flex flex-col">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#fdf0f1] text-primary flex items-center justify-center">
            {icon}
          </div>

          <h3 className="text-[19px] font-black text-[#161616]">
            {title}
          </h3>
        </div>

        {badge && <div>{badge}</div>}
      </div>

      <div className="flex-1">
        {children}
      </div>

      {actionText && (
        <div className="border-t border-[#f0eaea] pt-4 mt-5">
          <button
            onClick={onAction}
            className="inline-flex items-center gap-2 text-primary text-[14px] font-bold hover:gap-3 transition-all"
          >
            {actionText}
            <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  )
}