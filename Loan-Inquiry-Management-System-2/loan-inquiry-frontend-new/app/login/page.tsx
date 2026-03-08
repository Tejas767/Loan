'use client'

/**
 * LOGIN PAGE — Navkar Finance
 * Split panel: left = branding, right = form
 */

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Lock, User, ArrowRight, CheckCircle2, Shield, Zap, TrendingUp } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

const loginSchema = z.object({
    usernameOrEmail: z.string().min(1, 'Username or email is required'),
    password: z.string().min(1, 'Password is required'),
})
type LoginValues = z.infer<typeof loginSchema>

const TRUST_ITEMS = [
    { icon: Shield, text: 'Bank-grade SSL encryption' },
    { icon: Zap, text: 'Decisions within 24 hours' },
    { icon: TrendingUp, text: 'Rates starting at 8% p.a.' },
]

export default function LoginPage() {
    const router = useRouter()
    const { login } = useAuthStore()
    const [showPwd, setShowPwd] = useState(false)

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
    })

    const onSubmit = async (data: LoginValues) => {
        try {
            await login(data.usernameOrEmail, data.password)
            toast.success('Welcome back!')
            const { user } = useAuthStore.getState()
            const isAdmin = user?.roles?.some((r: any) => r.name === 'ROLE_ADMIN' || r === 'ROLE_ADMIN')
            router.push(isAdmin ? '/admin' : '/dashboard')
        } catch (error: any) {
            toast.error(error.message || 'Invalid credentials. Please try again.')
        }
    }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, system-ui, sans-serif' }}>

            {/* ── LEFT PANEL ── */}
            <div style={{
                display: 'none', flex: '0 0 42%', flexDirection: 'column', justifyContent: 'space-between',
                background: 'linear-gradient(160deg, #1e3a8a 0%, #2563eb 60%, #0d9488 100%)',
                padding: 'clamp(2rem, 5vw, 4rem)',
                position: 'relative', overflow: 'hidden',
            }} className="login-left-panel">

                {/* Blobs */}
                <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
                <div style={{ position: 'absolute', bottom: '-40px', left: '-40px', width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '0.625rem', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: '#fff', fontWeight: 800, fontSize: '1rem', fontFamily: 'Manrope, sans-serif' }}>N</span>
                    </div>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.0625rem', fontFamily: 'Manrope, sans-serif' }}>Navkar Finance</span>
                </div>

                {/* Middle content */}
                <div style={{ position: 'relative' }}>
                    <h2 style={{ fontFamily: 'Manrope, sans-serif', fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', fontWeight: 800, color: '#fff', lineHeight: 1.2, marginBottom: '1rem' }}>
                        Your financial goals,<br />simplified.
                    </h2>
                    <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2rem' }}>
                        Manage your loan applications, track status, and get approvals — all in one dashboard.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                        {TRUST_ITEMS.map(({ icon: Icon, text }) => (
                            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: 32, height: 32, borderRadius: '0.5rem', background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <Icon size={16} style={{ color: '#fff' }} />
                                </div>
                                <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', fontWeight: 500 }}>{text}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom rating */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.125rem' }}>
                        {'★★★★★'.split('').map((s, i) => <span key={i} style={{ color: '#fbbf24', fontSize: '1rem' }}>{s}</span>)}
                    </div>
                    <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem' }}>Rated 4.9/5 by 10,000+ customers</span>
                </div>
            </div>

            {/* ── RIGHT PANEL ── */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(1.5rem, 4vw, 3rem)', background: '#f8fafc' }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
                    style={{ width: '100%', maxWidth: 460 }}
                >
                    {/* Header */}
                    <div style={{ marginBottom: '2rem' }}>
                        {/* Show logo on mobile (left panel hidden) */}
                        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', textDecoration: 'none' }}>
                            <div style={{ width: 32, height: 32, borderRadius: '0.5rem', background: 'linear-gradient(135deg, #2563eb, #0d9488)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <span style={{ color: '#fff', fontWeight: 800, fontSize: '0.875rem', fontFamily: 'Manrope, sans-serif' }}>N</span>
                            </div>
                            <span style={{ fontWeight: 700, color: '#0f172a', fontFamily: 'Manrope, sans-serif' }}>Navkar Finance</span>
                        </Link>
                        <h1 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>Welcome back</h1>
                        <p style={{ color: '#64748b', marginTop: '0.375rem', fontSize: '0.9375rem' }}>Sign in to access your loan dashboard.</p>
                    </div>

                    {/* Form card */}
                    <div style={{ background: '#fff', borderRadius: '1.25rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(15,23,42,0.06)', padding: '2rem' }}>
                        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                            {/* Username */}
                            <div>
                                <label className="input-label">Username or Email</label>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                                        <User size={17} />
                                    </div>
                                    <input
                                        className="input-field"
                                        style={{ paddingLeft: '2.5rem' }}
                                        placeholder="Enter username or email"
                                        autoComplete="username"
                                        {...register('usernameOrEmail')}
                                    />
                                </div>
                                {errors.usernameOrEmail && <p className="input-error">{errors.usernameOrEmail.message}</p>}
                            </div>

                            {/* Password */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.375rem' }}>
                                    <label className="input-label" style={{ marginBottom: 0 }}>Password</label>
                                    <Link href="/forgot-password" style={{ fontSize: '0.8125rem', color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
                                        Forgot password?
                                    </Link>
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                                        <Lock size={17} />
                                    </div>
                                    <input
                                        className="input-field"
                                        style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem' }}
                                        type={showPwd ? 'text' : 'password'}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        {...register('password')}
                                    />
                                    <button
                                        type="button" onClick={() => setShowPwd(!showPwd)}
                                        style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                                    >
                                        {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                                    </button>
                                </div>
                                {errors.password && <p className="input-error">{errors.password.message}</p>}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                style={{
                                    width: '100%', padding: '0.875rem', borderRadius: '0.75rem',
                                    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                                    color: '#fff', fontWeight: 700, fontSize: '0.9375rem',
                                    border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                    opacity: isSubmitting ? 0.7 : 1,
                                    boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                                    transition: 'all 0.2s', fontFamily: 'Manrope, sans-serif',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                }}
                                onMouseEnter={e => { if (!isSubmitting) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.4)' } }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(37,99,235,0.3)' }}
                            >
                                {isSubmitting ? 'Signing in...' : <><span>Sign In</span> <ArrowRight size={17} /></>}
                            </button>
                        </form>

                        {/* Demo credentials */}
                        <div style={{ marginTop: '1.25rem', padding: '0.875rem 1rem', background: '#f0fdfa', borderRadius: '0.75rem', border: '1px solid #99f6e4' }}>
                            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0f766e', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Demo Admin Credentials</p>
                            <p style={{ fontSize: '0.8125rem', color: '#134e4a' }}>
                                Username: <strong>admin</strong> · Password: <strong>Admin@123</strong>
                            </p>
                        </div>
                    </div>

                    <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#64748b' }}>
                        Don't have an account?{' '}
                        <Link href="/register" style={{ color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}>
                            Create one free →
                        </Link>
                    </p>
                </motion.div>
            </div>

            <style>{`
        @media (min-width: 900px) { .login-left-panel { display: flex !important; } }
      `}</style>
        </div>
    )
}
