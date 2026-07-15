import {
    LayoutDashboard,
    ShieldCheck,
    X,
} from 'lucide-react'

export default function AlreadyLoggedInModal({
    open,
    user,
    onClose,
    onContinue,
}) {
    if (!open) return null

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 px-4"
            onMouseDown={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="logged-in-modal-title"
                onMouseDown={(event) =>
                    event.stopPropagation()
                }
                className="relative w-full max-w-[460px] rounded-[24px] bg-white p-7 shadow-[0_24px_70px_rgba(0,0,0,0.22)] sm:p-8"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-[#888] transition hover:bg-[#f5f0f0] hover:text-primary"
                >
                    <X size={20} />
                </button>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fdf0f1] text-primary">
                    <ShieldCheck size={27} />
                </div>

                <h2
                    id="logged-in-modal-title"
                    className="mt-5 font-heading text-[28px] font-black text-[#1a1a1a]"
                >
                    You are already signed in
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#777]">
                    Sorry, you are currently logged in as{' '}
                    <span className="font-bold text-[#333]">
                        {user?.name || 'a MyDorm user'}
                    </span>
                    . You do not need to sign in again.
                </p>

                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-[#eadada] px-5 py-2.5 text-sm font-semibold text-[#555] transition hover:border-primary hover:text-primary"
                    >
                        Stay on Home
                    </button>

                    <button
                        type="button"
                        onClick={onContinue}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
                    >
                        <LayoutDashboard size={16} />
                        Go to Dashboard
                    </button>
                </div>
            </div>
        </div>
    )
}