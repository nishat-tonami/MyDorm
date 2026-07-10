import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, KeyRound, Mail } from 'lucide-react'

import axiosInstance from '../api/axiosInstance'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/Logo.jsx'
import { showSuccessToast } from '../utils/toast'

function maskEmail(email) {
    if (!email || !email.includes('@')) return email
    const [local, domain] = email.split('@')
    const visible = local.slice(0, 1)
    return `${visible}${'*'.repeat(Math.max(local.length - 1, 2))}@${domain}`
}

export default function ChangePasswordPage() {
    const [otpSent, setOtpSent] = useState(false)
    const [otp, setOtp] = useState('')

    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const [error, setError] = useState('')
    const [sendingOtp, setSendingOtp] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const navigate = useNavigate()
    const { user, logout, updateUser } = useAuth()

    if (!user) {
        navigate('/')
        return null
    }

    const handleSendOtp = async () => {
        setError('')
        setSendingOtp(true)

        try {
            await axiosInstance.post('/auth/request-otp')
            setOtpSent(true)
            showSuccessToast('Verification code sent to your email.')
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to send OTP. Please try again.'
            )
        } finally {
            setSendingOtp(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!otp.trim()) {
            setError('Verification code is required.')
            return
        }

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        setSubmitting(true)

        try {
            await axiosInstance.post('/auth/change-password', {
                otp,
                new_password: newPassword,
            })

            showSuccessToast('Default password changed successfully.')

            updateUser({ is_default_password: false })

            if (user.role === 'admin') {
                navigate('/admin/dashboard')
            } else {
                navigate('/student/dashboard')
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Something went wrong. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    const handleLogout = async () => {
        await logout()
        navigate('/')
    }

    return (
        <div className="relative min-h-screen bg-[#f5f0f0] flex flex-col items-center justify-center font-body px-6 overflow-hidden">
            <div className="absolute w-[280px] h-[280px] rounded-full bg-primary opacity-[0.07] -top-20 -left-16 pointer-events-none" />
            <div className="absolute w-[220px] h-[220px] rounded-full bg-primary opacity-[0.06] -bottom-16 -right-10 pointer-events-none" />
            <div className="absolute w-[140px] h-[140px] rounded-full bg-primary opacity-[0.06] top-1/3 right-[8%] pointer-events-none" />

            <div className="mb-6 scale-[1.12] relative z-10">
                <Logo />
            </div>

            <div className="bg-white rounded-2xl shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05),0_8px_10px_-6px_rgba(0,0,0,0.05)] w-full max-w-[440px] px-10 pt-10 pb-8 relative z-10">
                <div className="mb-4">
                    <p className="text-[11px] font-semibold tracking-[1px] uppercase text-primary/70 mb-2">
                        Step {otpSent ? '2' : '1'} of 2
                    </p>

                    <div className="w-full h-[4px] bg-[#f0e5e6] rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: otpSent ? '100%' : '50%' }}
                        />
                    </div>
                </div>

                <div className="w-12 h-12 rounded-full bg-[#fdf0f1] flex items-center justify-center mb-6">
                    <KeyRound size={22} className="text-primary" />
                </div>

                <h1 className="font-heading text-[26px] font-bold text-[#1a1a1a] mb-3">
                    Reset default password
                </h1>

                <p className="text-[14px] text-[#888] leading-relaxed mb-3">
                    For security, please update the temporary password assigned to your account.
                </p>

                <p className="text-[12px] text-[#aaa] leading-relaxed mb-5">
                    This is required before accessing MyDorm.
                </p>

                {user.email && (
                    <div className="flex items-center gap-2 text-[13px] text-[#666] bg-[#f9f6f6] rounded-lg px-3 py-1.5 mb-8">
                        <Mail size={14} className="text-primary shrink-0" />
                        <span>
                            Code will be sent to{' '}
                            <span className="font-medium text-[#444]">
                                {maskEmail(user.email)}
                            </span>
                        </span>
                    </div>
                )}

                {!otpSent ? (
                    <button
                        onClick={handleSendOtp}
                        disabled={sendingOtp}
                        className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-70 text-white rounded-full px-6 py-3.5 text-[15px] font-semibold transition-colors shadow-[0_10px_24px_rgba(204,61,75,0.32)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                        {sendingOtp ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Sending code...
                            </>
                        ) : (
                            'Send verification code'
                        )}
                    </button>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <label className="text-[13px] font-semibold text-[#333] mb-1.5 block">
                                Verification Code
                            </label>

                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="6-digit code"
                                required
                                maxLength={6}
                                className="w-full border border-primary/30 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-primary transition-colors"
                            />
                        </div>

                        <div>
                            <label className="text-[13px] font-semibold text-[#333] mb-1.5 block">
                                New Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showNewPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    className="w-full border border-primary/30 rounded-xl px-4 py-3 pr-11 text-[14px] outline-none focus:border-primary transition-colors"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword((prev) => !prev)}
                                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#1a1a1a] transition-colors"
                                >
                                    {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-[13px] font-semibold text-[#333] mb-1.5 block">
                                Confirm Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="w-full border border-primary/30 rounded-xl px-4 py-3 pr-11 text-[14px] outline-none focus:border-primary transition-colors"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#1a1a1a] transition-colors"
                                >
                                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p className="text-[13px] text-primary bg-[#fdf0f1] border border-[#f2ccd1] rounded-lg px-3 py-2">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-2 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-70 text-white rounded-full px-6 py-3.5 text-[15px] font-semibold transition-colors shadow-[0_10px_24px_rgba(204,61,75,0.32)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                'Set new password'
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={sendingOtp}
                            className="text-[13px] text-primary hover:underline text-center"
                        >
                            {sendingOtp ? 'Resending...' : 'Resend code'}
                        </button>
                    </form>
                )}

                <div className="text-center mt-6 pt-6 border-t border-[#f0eaea]">
                    <p className="text-[12px] text-[#999] mb-1">
                        Signed in to the wrong account?
                    </p>

                    <button
                        onClick={handleLogout}
                        className="text-[13px] font-medium text-primary hover:underline"
                    >
                        Log out
                    </button>
                </div>
            </div>
        </div>
    )
}