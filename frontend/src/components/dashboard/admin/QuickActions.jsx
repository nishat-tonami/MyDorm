import { Link } from 'react-router-dom'
import {
    ClipboardList,
    Repeat2,
    MessageSquare,
    ChevronRight,
} from 'lucide-react'

const actions = [
    {
        title: 'Review Applications',
        description: 'Approve, reject or allocate beds.',
        icon: ClipboardList,
        to: '/admin/applications',
    },
    {
        title: 'Review Room Changes',
        description: 'Review pending room change requests.',
        icon: Repeat2,
        to: '/admin/room-change-requests',
    },
    {
        title: 'Resolve Complaints',
        description: 'Review and resolve student complaints.',
        icon: MessageSquare,
        to: '/admin/complaints',
    },
]

export default function QuickActions() {
    return (
        <div className="bg-white border border-[#f0eaea] rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-[#f5eeee]">
                <h2 className="font-heading text-[28px] font-bold text-[#1a1a1a]">
                    Quick Actions
                </h2>

                <p className="text-sm text-[#777] mt-1">
                    Jump directly to common administrative tasks.
                </p>
            </div>

            <div>
                {actions.map((action) => {
                    const Icon = action.icon

                    return (
                        <Link
                            key={action.to}
                            to={action.to}
                            className="flex items-center gap-4 px-6 py-5 border-b border-[#f5eeee] last:border-0 hover:bg-[#fcf9f9] transition-colors"
                        >
                            <div className="w-11 h-11 rounded-xl bg-[#fdf0f1] flex items-center justify-center shrink-0">
                                <Icon
                                    size={20}
                                    className="text-primary"
                                />
                            </div>

                            <div className="flex-1">
                                <h3 className="font-semibold text-[#1a1a1a]">
                                    {action.title}
                                </h3>

                                <p className="text-sm text-[#777] mt-1">
                                    {action.description}
                                </p>
                            </div>

                            <ChevronRight
                                size={18}
                                className="text-[#999]"
                            />
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}