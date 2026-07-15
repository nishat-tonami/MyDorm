import {
    CalendarDays,
    IdCard,
    Mail,
    ShieldCheck,
    User,
    UserCheck,
} from 'lucide-react'

import SectionBox from '../../SectionBox.jsx'
import AdminProfileInfoCard from './AdminProfileInfoCard.jsx'

function formatDate(value) {
    if (!value) return 'Not available'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return 'Not available'
    }

    return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    })
}

export default function AdminProfileInformation({
    user,
}) {
    return (
        <SectionBox
            title="My Account Information"
            subtitle="View the administrator information associated with your MyDorm account."
        >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                <AdminProfileInfoCard
                    icon={<User size={18} />}
                    label="Full Name"
                    value={user?.name}
                />

                <AdminProfileInfoCard
                    icon={<Mail size={18} />}
                    label="Email Address"
                    value={user?.email}
                />

                <AdminProfileInfoCard
                    icon={<IdCard size={18} />}
                    label="Login ID"
                    value={user?.login_id}
                />

                <AdminProfileInfoCard
                    icon={<ShieldCheck size={18} />}
                    label="Account Role"
                    value={user?.role}
                />

                <AdminProfileInfoCard
                    icon={<UserCheck size={18} />}
                    label="Account Status"
                    value={
                        user?.is_active === false
                            ? 'Inactive'
                            : 'Active'
                    }
                />

                <AdminProfileInfoCard
                    icon={<CalendarDays size={18} />}
                    label="Account Created"
                    value={formatDate(user?.created_at)}
                />
            </div>
        </SectionBox>
    )
}
