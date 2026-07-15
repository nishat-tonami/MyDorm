import { useState } from 'react'

import AdminProfileHero from '../../components/dashboard/admin/profile/AdminProfileHero.jsx'
import AdminProfileInformation from '../../components/dashboard/admin/profile/AdminProfileInformation.jsx'
import ChangePasswordModal from '../../components/dashboard/ChangePasswordModal.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

export default function AdminProfilePage() {
    const { user } = useAuth()
    const [passwordModalOpen, setPasswordModalOpen] =
        useState(false)

    const openPasswordModal = () => {
        setPasswordModalOpen(true)
    }

    return (
        <div className="space-y-6">
            <AdminProfileHero
                user={user}
                onChangePassword={openPasswordModal}
            />

            <AdminProfileInformation user={user} />

            {passwordModalOpen && (
                <ChangePasswordModal
                    onClose={() =>
                        setPasswordModalOpen(false)
                    }
                />
            )}
        </div>
    )
}