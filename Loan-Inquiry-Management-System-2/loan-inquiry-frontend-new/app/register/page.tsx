'use client'

/**
 * REGISTER PAGE — Navkar Finance
 * Step 1: Fill form → Step 2: Verify OTP
 * Split-panel layout matching the Login page.
 */

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { User, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import apiClient from '@/lib/api'

interface FormState {
    fullName: string
    username: string
    email: string
    phone: string
    password: string
    confirmPassword: string
}
interface FormErrors { [k: string]: string }

function validate(f: FormState): FormErrors {
    const e: FormErrors = {}
    if (!f.fullName || f.fullName.length < 2) e.fullName = 'Full name is required'
    if (!f.username || f.username.length < 3) e.username = 'Min 3 characters'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Valid email required'
    if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = 'Valid 10-digit mobile required'
    if (f.password.length < 8) e.password = 'Min 8 characters'
    if (f.password !== f.confirmPassword) e.confirmPassword = "Passwords don't match"
    return e
}

const PERKS = [
    'Zero application fee',
    'Dedicated relationship manager',
    '100% paperless process',
    'Loan in your account in 3 days',
]

export default function RegisterPage() {
    const router = useRouter()
    const { register: registerUser } = useAuthStore()
    const [form, setForm] = useState<FormState>({ fullName: '', username: '', email: '', phone: '', password: '', confirmPassword: '' })
    const [errors, setErrors] = useState<FormErrors>({})
    const [showPwd, setShowPwd] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [otpStep, setOtpStep] = useState(false)
    const [otp, setOtp] = useState('')
    const [isVerifying, setIsVerifying] = useState(false)

    const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm(p => ({ ...p, [k]: e.target.value }))
        if (errors[k]) setErrors(p => ({ ...p, [k]: '' }))
    }

    const onSubmit = async () => {
        const errs = validate(form)
        if (Object.keys(errs).length) { setErrors(errs); return }
        setIsSubmitting(true)
        try {
            const { confirmPassword, ...payload } = form
            await registerUser(payload)
            setOtpStep(true)
            toast.success('Account created! Check your email for the OTP.')
        } catch (err: any) {
            toast.error(err.message || 'Registration failed.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const onVerifyOtp = async () => {
        if (otp.length !== 6) { toast.error('Enter the 6-digit OTP.'); return }
        setIsVerifying(true)
        try {
            await apiClient.post('/api/auth/verify-otp', null, { params: { email: form.email, otp } })
            toast.success('Email verified! Redirecting to login...')
            setTimeout(() => router.push('/login'), 1200)
        } catch {
            toast.error('Invalid OTP. Please try again.')
        } finally {
            setIsVerifying(false)
        }
    }

    const field = (id: keyof FormState, label: string, type: string, placeholder: string, icon: React.ReactNode, extra?: React.ReactNode) => (
        <div>
            <label className="input-label">{label}</label>
            <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>{icon}</div>
                <input
                    className="input-field"
                    style={{ paddingLeft: '2.5rem', paddingRight: extra ? '2.75rem' : '1rem' }}
                    type={type}
                    placeholder={placeholder}
                    value={form[id]}
                    onChange={set(id)}
                />
                {extra}
            </div>
            {errors[id] && <p className="input-error">{errors[id]}</p>}
        </div>
    )

    return (
        <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, system-ui, sans-serif' }}>

            {/* ── LEFT PANEL ── */}
            <div style={{
                display: 'none', flex: '0 0 40%', flexDirection: 'column', justifyContent: 'space-between',
                background: 'linear-gradient(160deg, #0f172a 0%, #1e3a8a 50%, #0d9488 100%)',
                padding: 'clamp(2rem, 5vw, 4rem)', position: 'relative', overflow: 'hidden',
            }} className="register-left-panel">
                <div style={{ position: 'absolute', top: '-80px', right: '-60px', width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '0.625rem', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: '#fff', fontWeight: 800, fontSize: '1rem', fontFamily: 'Manrope, sans-serif' }}>N</span>
                    </div>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.0625rem', fontFamily: 'Manrope, sans-serif' }}>Navkar Finance</span>
                </div>

                <div style={{ position: 'relative' }}>
                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8125rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>
                        Why choose us
                    </p>
                    <h2 style={{ fontFamily: 'Manrope, sans-serif', fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 800, color: '#fff', lineHeight: 1.2, marginBottom: '1.75rem' }}>
                        Start your journey<br />to financial freedom
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                        {PERKS.map(p => (
                            <div key={p} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <CheckCircle2 size={18} style={{ color: '#34d399', flexShrink: 0 }} />
                                <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9375rem', fontWeight: 500 }}>{p}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.08)', padding: '1rem 1.25rem', borderRadius: '0.875rem' }}>
                    <ShieldCheck size={22} style={{ color: '#34d399', flexShrink: 0 }} />
                    <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>
                        Your data is encrypted and protected with 256-bit SSL encryption.
                    </p>
                </div>
            </div>

            {/* ── RIGHT PANEL ── */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(1.5rem, 4vw, 3rem)', background: '#f8fafc', overflowY: 'auto' }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
                    style={{ width: '100%', maxWidth: 500, paddingBlock: '2rem' }}
                >
                    <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', textDecoration: 'none' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '0.5rem', background: 'linear-gradient(135deg, #2563eb, #0d9488)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: '#fff', fontWeight: 800, fontSize: '0.875rem', fontFamily: 'Manrope, sans-serif' }}>N</span>
                        </div>
                        <span style={{ fontWeight: 700, color: '#0f172a', fontFamily: 'Manrope, sans-serif' }}>Navkar Finance</span>
                    </Link>

                    <AnimatePresence mode="wait">
                        {!otpStep ? (
                            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                <h1 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>Create your account</h1>
                                <p style={{ color: '#64748b', marginTop: '0.375rem', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
                                    It takes less than 2 minutes.
                                </p>

                                <div style={{ background: '#fff', borderRadius: '1.25rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(15,23,42,0.06)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        {field('fullName', 'Full Name', 'text', 'Your full name', <User size={17} />)}
                                        {field('username', 'Username', 'text', 'Choose a username', <User size={17} />)}
                                    </div>
                                    {field('email', 'Email Address', 'email', 'you@example.com', <Mail size={17} />)}
                                    {field('phone', 'Mobile Number', 'tel', '9876543210', <Phone size={17} />)}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        {field('password', 'Password', showPwd ? 'text' : 'password', 'Min 8 characters', <Lock size={17} />,
                                            <button type="button" onClick={() => setShowPwd(s => !s)}
                                                style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                                                {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                                            </button>
                                        )}
                                        {field('confirmPassword', 'Confirm Password', showPwd ? 'text' : 'password', 'Repeat password', <Lock size={17} />)}
                                    </div>

                                    <button
                                        onClick={onSubmit}
                                        disabled={isSubmitting}
                                        style={{
                                            width: '100%', padding: '0.875rem', borderRadius: '0.75rem',
                                            background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                                            color: '#fff', fontWeight: 700, fontSize: '0.9375rem',
                                            border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                            opacity: isSubmitting ? 0.7 : 1, boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                                            transition: 'all 0.2s', fontFamily: 'Manrope, sans-serif',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                        }}
                                        onMouseEnter={e => { if (!isSubmitting) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.4)' } }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(37,99,235,0.3)' }}
                                    >
                                        {isSubmitting ? 'Creating account...' : <><span>Create Account</span><ArrowRight size={17} /></>}
                                    </button>
                                </div>

                                <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#64748b' }}>
                                    Already have an account?{' '}
                                    <Link href="/login" style={{ color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}>Sign in →</Link>
                                </p>
                            </motion.div>
                        ) : (
                            /* OTP Step */
                            <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                        <CheckCircle2 size={36} style={{ color: '#059669' }} />
                                    </div>
                                    <h1 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>Verify your email</h1>
                                    <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
                                        We sent a 6-digit OTP to <strong style={{ color: '#0f172a' }}>{form.email}</strong>
                                    </p>

                                    <div style={{ background: '#fff', borderRadius: '1.25rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(15,23,42,0.06)', padding: '2rem' }}>
                                        <label className="input-label" style={{ display: 'block', textAlign: 'center', marginBottom: '0.75rem' }}>Enter OTP</label>
                                        <input
                                            className="input-field"
                                            style={{ textAlign: 'center', fontSize: '1.75rem', fontWeight: 700, letterSpacing: '0.4em', fontFamily: 'Manrope, sans-serif' }}
                                            maxLength={6}
                                            placeholder="• • • • • •"
                                            value={otp}
                                            onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                                        />
                                        <button
                                            onClick={onVerifyOtp}
                                            disabled={isVerifying || otp.length !== 6}
                                            style={{
                                                width: '100%', marginTop: '1.25rem', padding: '0.875rem', borderRadius: '0.75rem',
                                                background: otp.length === 6 ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : '#e2e8f0',
                                                color: otp.length === 6 ? '#fff' : '#94a3b8',
                                                fontWeight: 700, fontSize: '0.9375rem', border: 'none',
                                                cursor: otp.length === 6 ? 'pointer' : 'not-allowed',
                                                transition: 'all 0.2s', fontFamily: 'Manrope, sans-serif',
                                            }}
                                        >
                                            {isVerifying ? 'Verifying...' : 'Verify & Continue'}
                                        </button>
                                        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8125rem', color: '#64748b' }}>
                                            Didn't receive it? Check your spam folder or{' '}
                                            <button style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer', fontSize: '0.8125rem' }}>resend OTP</button>
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>

            <style>{`
        @media (min-width: 900px) { .register-left-panel { display: flex !important; } }
      `}</style>
        </div>
    )
}
