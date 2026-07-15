export default function StudentStatCard({
    label,
    value,
    icon: Icon,
}) {
    return (
        <div className="rounded-2xl border border-[#f0eaea] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold text-[#777]">
                        {label}
                    </p>

                    <p className="mt-2 font-heading text-3xl font-black text-[#1a1a1a]">
                        {value}
                    </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fdf0f1] text-primary">
                    <Icon size={22} />
                </div>
            </div>
        </div>
    )
}
