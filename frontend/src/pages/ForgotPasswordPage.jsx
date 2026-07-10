import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Eye,
    EyeOff,
    Loader2,
    KeyRound,
    IdCard,
} from 'lucide-react'

import { showSuccessToast } from '../utils/toast'
import axiosInstance from '../api/axiosInstance'
import { useUI } from '../context/UIContext'
import Logo from '../components/Logo.jsx'

export default function ForgotPasswordPage() {
    const [loginId, setLoginId] = useState('')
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
    const { setShowLogin } = useUI()

    const handleSendOtp = async (e) => {
        if (e) {
            e.preventDefault()
        }

        setError('')

        if (!loginId.trim()) {
            setError('Please enter your login ID')
            return
        }

        setSendingOtp(true)

        try {
            await axiosInstance.post('/auth/forgot-password', {
                login_id: loginId.trim(),
            })

            setOtpSent(true)

            showSuccessToast(
                'If an account exists, a code has been sent to the registered email. Please check your inbox and spam folder.'
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'Failed to send code. Please try again.'
            )
        } finally {
            setSendingOtp(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!otp.trim()) {
            setError('Verification code is required')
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
            await axiosInstance.post('/auth/reset-password', {
                login_id: loginId.trim(),
                otp: otp.trim(),
                new_password: newPassword,
            })

            showSuccessToast(
                'Password reset successful! You can now log in with your new password.'
            )

            navigate('/')
            setShowLogin(true)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'Something went wrong. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="relative min-h-screen bg-[#f5f0f0] flex flex-col items-center justify-center font-body px-6 overflow-hidden">
            {/* Background blobs */}
            <div className="absolute w-[280px] h-[280px] rounded-full bg-primary opacity-[0.07] -top-20 -left-16 pointer-events-none" />

            <div className="absolute w-[220px] h-[220px] rounded-full bg-primary opacity-[0.06] -bottom-16 -right-10 pointer-events-none" />

            <div className="absolute w-[140px] h-[140px] rounded-full bg-primary opacity-[0.06] top-1/3 right-[8%] pointer-events-none" />

            <div className="mb-6 scale-[1.12] relative z-10">
                <Logo />
            </div>

            <div className="bg-white rounded-2xl shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05),0_8px_10px_-6px_rgba(0,0,0,0.05)] w-full max-w-[440px] px-10 pt-10 pb-8 relative z-10">
                {/* Step indicator */}
                <div className="mb-4">
                    <p className="text-[11px] font-semibold tracking-[1px] uppercase text-primary/70 mb-2">
                        Step {otpSent ? '2' : '1'} of 2
                    </p>

                    <div className="w-full h-[4px] bg-[#f0e5e6] rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{
                                width: otpSent ? '100%' : '50%',
                            }}
                        />
                    </div>
                </div>

                <div className="w-12 h-12 rounded-full bg-[#fdf0f1] flex items-center justify-center mb-6">
                    <KeyRound
                        size={22}
                        className="text-primary"
                    />
                </div>

                <h1 className="font-heading text-[26px] font-bold text-[#1a1a1a] mb-3">
                    Forgot password
                </h1>

                <p className="text-[14px] text-[#888] leading-relaxed mb-8">
                    {!otpSent
                        ? 'Enter your login ID and we’ll send a verification code to your registered email.'
                        : 'Enter the code sent to your registered email, along with your new password.'}
                </p>

                {!otpSent ? (
                    <form
                        onSubmit={handleSendOtp}
                        className="flex flex-col gap-4"
                    >
                        <div>
                            <label className="text-[13px] font-semibold text-[#333] mb-1.5 block">
                                Login ID
                            </label>

                            <div className="relative">
                                <IdCard
                                    size={16}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]"
                                />

                                <input
                                    type="text"
                                    value={loginId}
                                    onChange={(e) =>
                                        setLoginId(e.target.value)
                                    }
                                    placeholder="Registration number or email"
                                    required
                                    className="w-full border border-primary/30 rounded-xl pl-11 pr-4 py-3 text-[14px] outline-none focus:border-primary transition-colors"
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="text-[13px] text-primary bg-[#fdf0f1] border border-[#f2ccd1] rounded-lg px-3 py-2">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={sendingOtp}
                            className="mt-2 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-70 text-white rounded-full px-6 py-3.5 text-[15px] font-semibold transition-colors shadow-[0_10px_24px_rgba(204,61,75,0.32)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            {sendingOtp ? (
                                <>
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                    Sending code...
                                </>
                            ) : (
                                'Send verification code'
                            )}
                        </button>
                    </form>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-4"
                    >
                        <div>
                            <label className="text-[13px] font-semibold text-[#333] mb-1.5 block">
                                Verification Code
                            </label>

                            <input
                                type="text"
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value)
                                }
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
                                    type={
                                        showNewPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    value={newPassword}
                                    onChange={(e) =>
                                        setNewPassword(e.target.value)
                                    }
                                    required
                                    className="w-full border border-primary/30 rounded-xl px-4 py-3 pr-11 text-[14px] outline-none focus:border-primary transition-colors"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowNewPassword(
                                            (previous) => !previous
                                        )
                                    }
                                    aria-label={
                                        showNewPassword
                                            ? 'Hide new password'
                                            : 'Show new password'
                                    }
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#1a1a1a] transition-colors"
                                >
                                    {showNewPassword ? (
                                        <EyeOff size={17} />
                                    ) : (
                                        <Eye size={17} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-[13px] font-semibold text-[#333] mb-1.5 block">
                                Confirm Password
                            </label>

                            <div className="relative">
                                <input
                                    type={
                                        showConfirmPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(
                                            e.target.value
                                        )
                                    }
                                    required
                                    className="w-full border border-primary/30 rounded-xl px-4 py-3 pr-11 text-[14px] outline-none focus:border-primary transition-colors"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            (previous) => !previous
                                        )
                                    }
                                    aria-label={
                                        showConfirmPassword
                                            ? 'Hide confirm password'
                                            : 'Show confirm password'
                                    }
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#1a1a1a] transition-colors"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={17} />
                                    ) : (
                                        <Eye size={17} />
                                    )}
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
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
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
                            {sendingOtp
                                ? 'Resending...'
                                : 'Resend code'}
                        </button>
                    </form>
                )}

                <div className="text-center mt-6 pt-6 border-t border-[#f0eaea]">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="text-[13px] font-medium text-primary hover:underline"
                    >
                        Back to home
                    </button>
                </div>
            </div>
        </div>
    )
}