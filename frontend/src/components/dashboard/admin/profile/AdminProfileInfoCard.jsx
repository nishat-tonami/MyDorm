export default function AdminProfileInfoCard({
    icon,
    label,
    value,
}) {
    return (
        <div className="rounded-2xl border border-[#f0eaea] bg-[#fdfafa] p-5 transition-all hover:shadow-[0_10px_24px_rgba(204,61,75,0.08)]">
            <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf0f1] text-primary">
                    {icon}
                </div>

                <p className="text-sm font-semibold text-[#888]">
                    {label}
                </p>
            </div>

            <p className="break-words text-[16px] font-black capitalize text-[#1a1a1a]">
                {value ?? 'Not available'}
            </p>
        </div>
    )
}
