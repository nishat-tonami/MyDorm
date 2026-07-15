import {
    KeyRound,
    ShieldCheck,
    UserRound,
} from 'lucide-react'

function getInitials(name) {
    if (!name) return 'AD'

    return name
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
}

export default function AdminProfileHero({
    user,
    onChangePassword,
}) {
    return (
        <section className="relative overflow-hidden rounded-[28px] bg-primary p-8 shadow-[0_18px_45px_rgba(204,61,75,0.18)]">
            <div className="absolute right-[-80px] top-[-80px] h-[230px] w-[230px] rounded-full bg-black/5" />
            <div className="absolute bottom-[-100px] left-[-70px] h-[260px] w-[260px] rounded-full bg-black/5" />

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-white/20 bg-white/20 font-heading text-3xl font-black text-white">
                        {getInitials(user?.name)}
                    </div>

                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-xs font-semibold text-white">
                            <ShieldCheck size={14} />
                            Administrator Account
                        </div>

                        <h2 className="font-heading text-[40px] font-black leading-tight text-white">
                            {user?.name || 'Dorm Administrator'}
                        </h2>

                        <p className="mt-2 flex items-center gap-2 text-sm text-white/80">
                            <UserRound size={15} />
                            Manage dormitory operations through MyDorm
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onChangePassword}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-primary transition-colors hover:bg-[#f8f8f8]"
                >
                    <KeyRound size={16} />
                    Change Password
                </button>
            </div>
        </section>
    )
}
