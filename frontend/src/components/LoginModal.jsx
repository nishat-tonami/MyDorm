import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, X, Loader2 } from 'lucide-react'
import axiosInstance from '../api/axiosInstance'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { showSuccessToast } from '../utils/toast'

export default function LoginModal({ onClose }) {

    const [loginId, setLoginId] = useState(
        () => sessionStorage.getItem('mydorm_login_id') || ''
    )
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const loginIdRef = useRef(null)
    const navigate = useNavigate()
    const { login } = useAuth()

    // Focus Login ID field the moment the modal mounts
    useEffect(() => {
        loginIdRef.current?.focus()
    }, [])

    // Esc closes the modal
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [onClose])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const res = await axiosInstance.post('/auth/login', {
                login_id: loginId,
                password,
            })

            const user = res.data.user

            login(res.data.accessToken, user)

            if (user.is_default_password) {
                showSuccessToast(
                    `Please change your default password for security reasons, ${user.name}!`
                )
            } else {
                showSuccessToast(
                    `Welcome back, ${user.name}!`
                )
            }
            sessionStorage.removeItem('mydorm_login_id')

            onClose()

            if (user.is_default_password) {
    navigate('/change-password')
} else if (user.role === 'admin') {
    navigate('/admin/dashboard')
} else {
    navigate('/student/dashboard')
}

        } catch (err) {
            console.log('LOGIN ERROR DEBUG:', err) // temporary
            setError(
                err.response?.data?.message || 'Something went wrong. Please try again.'
            )
            /*
            setError(
                err.response?.data?.message || 'Something went wrong. Please try again.'
            )
                */
        } finally {
            setLoading(false)
        }
    }

    return (
        <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-6"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.2)] w-full max-w-[420px] p-10 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-[#999] hover:text-[#1a1a1a] hover:bg-[#f5f0f0] transition-colors"
                >
                    <X size={18} />
                </button>

                <h1 className="font-heading text-[28px] font-bold text-[#1a1a1a] mb-1">
                    Sign in to MyDorm
                </h1>
                <p className="text-[14px] text-[#888] mb-8">
                    Sign in with the credentials your dormitory administrator provided.
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div>
                        <label className="text-[13px] font-semibold text-[#333] mb-1.5 block">
                            Login ID
                        </label>
                        <input
                            ref={loginIdRef}
                            type="text"
                            value={loginId}
                            onChange={(e) => {
                                setLoginId(e.target.value)
                                sessionStorage.setItem('mydorm_login_id', e.target.value)
                            }}
                            placeholder="Registration No. or Admin ID"
                            required
                            className="w-full border border-primary/30 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-primary transition-colors"
                        />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-[13px] font-semibold text-[#333] block">
                                Password
                            </label>
                            <button
                                type="button"
                                onClick={() => { onClose(); navigate('/forgot-password') }}
                                className="text-[12px] font-medium text-primary hover:underline"
                            >
                                Forgot password?
                            </button>
                        </div>

                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full border border-primary/30 rounded-xl px-4 py-3 pr-11 text-[14px] outline-none focus:border-primary transition-colors"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#1a1a1a] transition-colors"
                            >
                                {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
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
                        disabled={loading}
                        className="mt-2 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-70 text-white rounded-full px-6 py-3.5 text-[15px] font-semibold transition-colors"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Signing in...
                            </>
                        ) : (
                            'Sign in'
                        )}
                    </button>

                    <p className="text-[12px] text-[#999] text-center mt-1">
                        Student accounts are created by the dorm administration.
                    </p>
                </form>
            </div>
        </div>
    )
}