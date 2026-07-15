export default function StudentInfoItem({
    label,
    value,
}) {
    return (
        <div className="rounded-xl border border-[#f0eaea] bg-[#fdfafa] p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#999]">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-semibold text-[#222]">
                {value || 'N/A'}
            </p>
        </div>
    )
}
