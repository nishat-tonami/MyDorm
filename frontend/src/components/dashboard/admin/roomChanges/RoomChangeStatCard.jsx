export default function RoomChangeStatCard({
    title,
    value,
    icon: Icon,
}) {
    return (
        <div className="relative overflow-hidden rounded-2xl border border-[#f0eaea] bg-white p-6 shadow-sm">
            <div className="absolute inset-x-0 top-0 h-1 bg-primary" />

            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold text-[#777]">
                        {title}
                    </p>

                    <p className="mt-3 font-heading text-3xl font-black text-[#1a1a1a]">
                        {value}
                    </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fdf0f1] text-primary">
                    <Icon size={22} />
                </div>
            </div>
        </div>
    )
}
