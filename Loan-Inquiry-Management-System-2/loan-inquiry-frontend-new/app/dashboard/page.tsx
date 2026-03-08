'use client'

/**
 * CUSTOMER DASHBOARD PAGE
 * -------------------------
 * Light, modern SaaS design matching the landing page.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, FileText, Clock, CheckCircle2, XCircle, ArrowRight, LayoutDashboard, Calendar, IndianRupee } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import Navbar from '@/components/organisms/Navbar'
import apiClient from '@/lib/api'

// Quick utility for Indian formatting
const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val)
}

const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function CustomerDashboardPage() {
    const { user } = useAuthStore()
    const [applications, setApplications] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await apiClient.get('/api/inquiries/my')
                setApplications(response.data)
            } catch (error) {
                console.error('Failed to fetch applications:', error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchApplications()
    }, [])

    const stats = {
        total: applications.length,
        pending: applications.filter((a) => a.status === 'PENDING').length,
        approved: applications.filter((a) => a.status === 'APPROVED').length,
        rejected: applications.filter((a) => a.status === 'REJECTED').length,
    }

    const quickStats = [
        { label: 'Total Applications', value: stats.total, icon: FileText, color: '#3b82f6', bg: '#eff6ff' },
        { label: 'Pending Review', value: stats.pending, icon: Clock, color: '#f59e0b', bg: '#fffbeb' },
        { label: 'Approved', value: stats.approved, icon: CheckCircle2, color: '#10b981', bg: '#ecfdf5' },
        { label: 'Declined', value: stats.rejected, icon: XCircle, color: '#ef4444', bg: '#fef2f2' },
    ]

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED': return { bg: '#d1fae5', text: '#059669' }
            case 'REJECTED': return { bg: '#fee2e2', text: '#b91c1c' }
            default: return { bg: '#fef3c7', text: '#d97706' }
        }
    }

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
            <Navbar />

            <main className="page-container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>

                {/* ── HEADER ── */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '0.9375rem', fontWeight: 500, marginBottom: '0.25rem' }}>Welcome back,</p>
                        <h1 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                            {user?.fullName || 'Customer'}
                        </h1>
                    </div>
                    <Link href="/dashboard/apply" style={{ textDecoration: 'none' }}>
                        <button style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            padding: '0.75rem 1.25rem', borderRadius: '0.75rem',
                            background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                            color: '#fff', fontWeight: 600, fontSize: '0.9375rem',
                            border: 'none', cursor: 'pointer',
                            boxShadow: '0 4px 14px rgba(37,99,235,0.25)',
                            transition: 'all 0.2s', fontFamily: 'Manrope, sans-serif'
                        }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.35)' }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(37,99,235,0.25)' }}
                        >
                            <Plus size={18} />
                            New Application
                        </button>
                    </Link>
                </div>

                {/* ── KPI CARDS ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
                    {quickStats.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1, duration: 0.4 }}
                            style={{
                                background: '#fff', borderRadius: '1rem', padding: '1.5rem',
                                border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(15,23,42,0.03)',
                                display: 'flex', alignItems: 'center', gap: '1.25rem', transition: 'transform 0.2s, box-shadow 0.2s'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 10px 25px rgba(15,23,42,0.06)' }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(15,23,42,0.03)' }}
                        >
                            <div style={{ width: 54, height: 54, borderRadius: '0.875rem', background: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <stat.icon size={26} color={stat.color} />
                            </div>
                            <div>
                                <p style={{ color: '#64748b', fontSize: '0.875rem', fontWeight: 600 }}>{stat.label}</p>
                                <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginTop: '0.125rem' }}>{stat.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* ── RECENT APPLICATIONS ── */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                        <h2 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Recent Applications</h2>
                        <Link href="/dashboard/my-applications" style={{
                            fontSize: '0.875rem', fontWeight: 600, color: '#2563eb', textDecoration: 'none',
                            display: 'flex', alignItems: 'center', gap: '0.25rem'
                        }}>
                            View all <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
                        <AnimatePresence>
                            {isLoading ? (
                                /* Skeleton Loaders */
                                [1, 2, 3].map(i => (
                                    <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        style={{ background: '#fff', borderRadius: '1rem', padding: '1.5rem', border: '1px solid #e2e8f0', minHeight: 180 }}
                                        className="shimmer" />
                                ))
                            ) : applications.length === 0 ? (
                                /* Empty Status */
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    style={{ gridColumn: '1 / -1', background: '#fff', borderRadius: '1.25rem', border: '1px dashed #cbd5e1', padding: '4rem 2rem', textAlign: 'center' }}>
                                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                        <LayoutDashboard size={32} color="#94a3b8" />
                                    </div>
                                    <h3 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>No applications yet</h3>
                                    <p style={{ color: '#64748b', fontSize: '0.9375rem', marginBottom: '1.5rem', maxWidth: 400, margin: '0 auto' }}>You haven't applied for any loans yet. Click the button below to start your application.</p>
                                    <Link href="/dashboard/apply" style={{ textDecoration: 'none' }}>
                                        <button style={{
                                            padding: '0.625rem 1.25rem', borderRadius: '0.625rem', background: '#f1f5f9', color: '#0f172a',
                                            fontWeight: 600, fontSize: '0.875rem', border: 'none', cursor: 'pointer', transition: 'background 0.2s'
                                        }} onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'} onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}>
                                            Start Application
                                        </button>
                                    </Link>
                                </motion.div>
                            ) : (
                                /* Application Cards */
                                applications.slice(0, 6).map((app, i) => (
                                    <motion.div
                                        key={app.id}
                                        initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.3 }}
                                        style={{
                                            background: '#fff', borderRadius: '1rem', padding: '1.5rem',
                                            border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(15,23,42,0.02)',
                                            transition: 'transform 0.2s, box-shadow 0.2s', position: 'relative', overflow: 'hidden'
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(15,23,42,0.06)' }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 10px rgba(15,23,42,0.02)' }}
                                    >
                                        {/* Top row: Type & Status */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                                            <div>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                    App #{app.id}
                                                </span>
                                                <h3 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.125rem', fontWeight: 800, color: '#0f172a', marginTop: '0.125rem', textTransform: 'capitalize' }}>
                                                    {app.loanType.replace('_', ' ').toLowerCase()} Loan
                                                </h3>
                                            </div>
                                            <div style={{
                                                padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 700,
                                                background: getStatusColor(app.status).bg, color: getStatusColor(app.status).text, display: 'flex', alignItems: 'center', gap: '0.25rem'
                                            }}>
                                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
                                                {app.status}
                                            </div>
                                        </div>

                                        {/* Middle row: Grid stats */}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem', background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem' }}>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#64748b', marginBottom: '0.25rem' }}>
                                                    <IndianRupee size={14} />
                                                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Amount</span>
                                                </div>
                                                <p style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{formatCurrency(app.requestedAmount)}</p>
                                            </div>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#64748b', marginBottom: '0.25rem' }}>
                                                    <Calendar size={14} />
                                                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Tenure</span>
                                                </div>
                                                <p style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{app.requestedTenureMonths} Months</p>
                                            </div>
                                        </div>

                                        {/* Bottom row: Date & Action */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                                            <p style={{ fontSize: '0.8125rem', color: '#94a3b8', fontWeight: 500 }}>
                                                Applied on {formatDate(app.createdAt)}
                                            </p>
                                            <Link href={`/dashboard/my-applications/${app.id}`} style={{
                                                fontSize: '0.875rem', fontWeight: 700, color: '#2563eb', textDecoration: 'none',
                                                transition: 'color 0.2s', display: 'flex', alignItems: 'center', gap: '0.25rem'
                                            }} onMouseEnter={e => e.currentTarget.style.color = '#1d4ed8'} onMouseLeave={e => e.currentTarget.style.color = '#2563eb'}>
                                                View Details →
                                            </Link>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </div>

            </main>
        </div>
    )
}
