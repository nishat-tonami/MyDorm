export default function StatCard({
    title,
    value,
    description,
    icon: Icon,
    iconBg = "bg-[#fdf0f1]",
    iconColor = "text-primary",
}) {
    return (
        <div className="relative bg-white border border-[#f0eaea] rounded-2xl p-6 shadow-sm overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary" />

            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-[#777]">
                        {title}
                    </p>

                    <h2 className="mt-3 text-3xl font-heading font-black text-[#1a1a1a]">
                        {value}
                    </h2>

                    <p className="mt-2 text-sm text-[#999]">
                        {description}
                    </p>
                </div>

                <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
                >
                    <Icon size={22} className={iconColor} />
                </div>
            </div>
        </div>
    )
}