import { useEffect, useState } from 'react'
import {
  User,
  Mail,
  IdCard,
  GraduationCap,
  CalendarDays,
  Phone,
  ShieldCheck,
  KeyRound,
} from 'lucide-react'

import { studentApi } from '../../services/studentApi'
import { showErrorToast } from '../../utils/toast'

import LoadingState from '../../components/dashboard/LoadingState.jsx'
import SectionBox from '../../components/dashboard/SectionBox.jsx'
import ChangePasswordModal from '../../components/dashboard/ChangePasswordModal.jsx'

function ProfileInfoCard({ icon, label, value }) {
  return (
    <div className="bg-[#fdfafa] border border-[#f0eaea] rounded-2xl p-5 hover:shadow-[0_10px_24px_rgba(204,61,75,0.08)] transition-all">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-[#fdf0f1] text-primary flex items-center justify-center">
          {icon}
        </div>

        <p className="text-sm font-semibold text-[#888]">
          {label}
        </p>
      </div>

      <p className="text-[16px] font-black text-[#1a1a1a] break-words">
        {value || 'N/A'}
      </p>
    </div>
  )
}

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showPasswordModal, setShowPasswordModal] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await studentApi.getMyProfile()
        setProfile(res.data)
      } catch (err) {
        showErrorToast(
          err.response?.data?.message ||
            'Failed to load profile information.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  if (loading) return <LoadingState />

  return (
    <div className="space-y-6">
      <section className="bg-primary rounded-[28px] p-8 relative overflow-hidden shadow-[0_18px_45px_rgba(204,61,75,0.18)]">
        <div className="absolute top-[-80px] right-[-80px] w-[230px] h-[230px] rounded-full bg-black/5" />
        <div className="absolute bottom-[-100px] left-[-70px] w-[260px] h-[260px] rounded-full bg-black/5" />

        <div className="relative z-10 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-3xl bg-white/20 text-white flex items-center justify-center border border-white/20">
              <User size={38} />
            </div>

            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 text-white rounded-full px-4 py-2 text-xs font-semibold mb-3">
                <ShieldCheck size={14} />
                Student Profile
              </div>

              <h2 className="font-heading text-[40px] font-black text-white leading-tight">
                {profile?.name || 'Student'}
              </h2>

              <p className="text-white/80 text-sm mt-2 max-w-[620px]">
                These details were added by the dorm administration and cannot be changed from the student dashboard.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowPasswordModal(true)}
            className="inline-flex items-center gap-2 bg-white text-primary hover:bg-[#f8f8f8] rounded-full px-6 py-3 text-sm font-bold transition-colors shrink-0"
          >
            <KeyRound size={16} />
            Change Password
          </button>
        </div>
      </section>

      <SectionBox
        title="My Student Information"
        subtitle="View the account and academic information created by the administrator."
      >
        <div className="grid grid-cols-2 gap-4">
          <ProfileInfoCard
            icon={<User size={18} />}
            label="Full Name"
            value={profile?.name}
          />

          <ProfileInfoCard
            icon={<IdCard size={18} />}
            label="Registration Number"
            value={profile?.reg_number}
          />

          <ProfileInfoCard
            icon={<Mail size={18} />}
            label="Email Address"
            value={profile?.email}
          />

          <ProfileInfoCard
            icon={<GraduationCap size={18} />}
            label="Department"
            value={profile?.department}
          />

          <ProfileInfoCard
            icon={<CalendarDays size={18} />}
            label="Session"
            value={profile?.session}
          />

          <ProfileInfoCard
            icon={<Phone size={18} />}
            label="Phone Number"
            value={profile?.phone}
          />
        </div>
      </SectionBox>

      {showPasswordModal && (
        <ChangePasswordModal
          onClose={() => setShowPasswordModal(false)}
        />
      )}
    </div>
  )
}