export default function SectionBox({
  title,
  subtitle,
  actions,
  children,
}) {
  const hasHeader = title || subtitle;

  return (
    <div className="bg-white rounded-2xl border border-[#f0eaea] shadow-[0_10px_28px_rgba(0,0,0,0.05)] overflow-hidden">

      {hasHeader && (
        <div className="flex items-start justify-between gap-4 border-b border-[#f0eaea] px-6 py-5">
          <div>
            {title && (
              <h2 className="text-[21px] font-black text-[#161616]">
                {title}
              </h2>
            )}

            {subtitle && (
              <p className="mt-1 text-sm text-[#888]">
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div className="shrink-0">
              {actions}
            </div>
          )}
        </div>
      )}

      <div className="p-6">
        {children}
      </div>

    </div>
  );
}