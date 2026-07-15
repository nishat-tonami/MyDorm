import {
    CalendarDays,
    Pencil,
    Trash2,
    UserRound,
} from 'lucide-react'

function formatDate(value) {
    if (!value) return 'N/A'

    return new Date(value).toLocaleString(
        'en-GB',
        {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        }
    )
}

export default function NoticeCard({
    notice,
    onEdit,
    onDelete,
}) {
    return (
        <article className="rounded-2xl border border-[#f0eaea] bg-white p-6 shadow-[0_10px_28px_rgba(0,0,0,0.05)] transition hover:shadow-[0_14px_34px_rgba(204,61,75,0.08)]">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                    <h3 className="break-words font-heading text-[24px] font-black leading-tight text-[#1a1a1a]">
                        {notice.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#888]">
                        <span className="inline-flex items-center gap-1.5">
                            <UserRound
                                size={14}
                                className="text-primary"
                            />
                            {notice.admin_name ||
                                'Administrator'}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                                size={14}
                                className="text-primary"
                            />
                            {formatDate(
                                notice.created_at
                            )}
                        </span>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onEdit(notice)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3 py-2 text-xs font-bold text-primary transition hover:bg-[#fdf0f1]"
                    >
                        <Pencil size={15} />
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete(notice)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    >
                        <Trash2 size={15} />
                        Delete
                    </button>
                </div>
            </div>

            <div className="my-5 h-px bg-[#f0eaea]" />

            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#555]">
                {notice.content}
            </p>
        </article>
    )
}
