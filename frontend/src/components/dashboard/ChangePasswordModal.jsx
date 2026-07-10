import { useState } from 'react'
import {
  KeyRound,
  Eye,
  EyeOff,
  X,
  Loader2,
} from 'lucide-react'

import axiosInstance from '../../api/axiosInstance'
import { showSuccessToast } from '../../utils/toast'

function PasswordInput({
  label,
  value,
  onChange,
  show,
  onToggle,
  placeholder,
}) {
  return (
    <div>
      <label className="text-[13px] font-semibold text-[#333] mb-1.5 block">
        {label}
      </label>

      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
          className="w-full border border-primary/30 rounded-xl px-4 py-3 pr-11 text-[14px] outline-none focus:border-primary transition-colors"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#1a1a1a] transition-colors"
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  )
}

export default function ChangePasswordModal({ onClose }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!currentPassword.trim()) {
      setError('Previous password is required.')
      return
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.')
      return
    }

    if (currentPassword === newPassword) {
      setError('New password must be different from previous password.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setSubmitting(true)

    try {
      await axiosInstance.post('/auth/update-password', {
        current_password: currentPassword,
        new_password: newPassword,
      })

      showSuccessToast('Password updated successfully.')
      onClose()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to update password. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.2)] w-full max-w-[440px] p-9 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-[#999] hover:text-[#1a1a1a] hover:bg-[#f5f0f0] transition-colors"
        >
          <X size={18} />
        </button>

        <div className="w-12 h-12 rounded-full bg-[#fdf0f1] flex items-center justify-center mb-5">
          <KeyRound size={22} className="text-primary" />
        </div>

        <h2 className="font-heading text-[27px] font-black text-[#1a1a1a] mb-2">
          Change Password
        </h2>

        <p className="text-sm text-[#888] leading-relaxed mb-6">
          Enter your previous password and choose a new secure password.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput
            label="Previous Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            show={showCurrent}
            onToggle={() => setShowCurrent((prev) => !prev)}
            placeholder="Enter previous password"
          />

          <PasswordInput
            label="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            show={showNew}
            onToggle={() => setShowNew((prev) => !prev)}
            placeholder="Enter new password"
          />

          <PasswordInput
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            show={showConfirm}
            onToggle={() => setShowConfirm((prev) => !prev)}
            placeholder="Re-enter new password"
          />

          {error && (
            <p className="text-[13px] text-primary bg-[#fdf0f1] border border-[#f2ccd1] rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-70 text-white rounded-full px-6 py-3.5 text-[15px] font-semibold transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Updating...
              </>
            ) : (
              'Update Password'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}