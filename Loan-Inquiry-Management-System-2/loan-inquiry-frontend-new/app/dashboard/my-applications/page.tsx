'use client'

/**
 * MY APPLICATIONS PAGE
 * --------------------
 * Shows a detailed list/table of all loan applications the logged-in customer has made.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Clock, CheckCircle2, XCircle, Search, Filter, IndianRupee, Calendar, FileText } from 'lucide-react'
import Navbar from '@/components/organisms/Navbar'
import apiClient from '@/lib/api'

// Quick utility for Indian formatting
const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val)
}

const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function MyApplicationsPage() {
    const [applications, setApplications] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')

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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED': return { bg: '#ecfdf5', text: '#059669', border: '#a7f3d0' }
            case 'REJECTED': return { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' }
            default: return { bg: '#fffbeb', text: '#d97706', border: '#fde68a' }
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'APPROVED': return <CheckCircle2 size={16} />
            case 'REJECTED': return <XCircle size={16} />
            default: return <Clock size={16} />
        }
    }

    const filteredApplications = applications.filter(app =>
        app.loanType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.id.toString().includes(searchQuery)
    )

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
            <Navbar />

            <main className="page-container" style={{ paddingTop: '100px', paddingBottom: '4rem', maxWidth: '1000px', margin: '0 auto' }}>

                {/* ── HEADER ── */}
                <div style={{ marginBottom: '2rem' }}>
                    <Link href="/dashboard" style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                        color: '#64748b', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none',
                        marginBottom: '1rem', transition: 'color 0.2s'
                    }} onMouseEnter={e => e.currentTarget.style.color = '#0f172a'} onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
                        <ArrowLeft size={16} /> Back to Dashboard
                    </Link>
                    <h1 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
                        My Applications
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1rem' }}>
                        Track the status of all your loan inquiries
                    </p>
                </div>

                {/* ── CONTROLS ── */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
                        <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                            type="text"
                            placeholder="Search by loan type or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem',
                                borderRadius: '0.75rem', border: '1px solid #e2e8f0', background: '#fff',
                                fontSize: '0.9375rem', color: '#0f172a', outline: 'none', transition: 'border-color 0.2s, box-shadow 0.2s'
                            }}
                            onFocus={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
                            onBlur={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none' }}
                        />
                    </div>
                    <button style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        padding: '0.75rem 1.25rem', borderRadius: '0.75rem',
                        background: '#fff', color: '#475569', fontWeight: 600, fontSize: '0.9375rem',
                        border: '1px solid #e2e8f0', cursor: 'pointer', transition: 'all 0.2s'
                    }} onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                        <Filter size={18} />
                        Filter
                    </button>
                </div>

                {/* ── LIST ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <AnimatePresence mode='wait'>
                        {isLoading ? (
                            // Skeleton items
                            [1, 2, 3].map(i => (
                                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    style={{ background: '#fff', borderRadius: '1rem', padding: '1.5rem', border: '1px solid #e2e8f0', minHeight: 120 }}
                                    className="shimmer" />
                            ))
                        ) : filteredApplications.length === 0 ? (
                            // Empty Status
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                style={{ background: '#fff', borderRadius: '1.25rem', border: '1px dashed #cbd5e1', padding: '4rem 2rem', textAlign: 'center' }}>
                                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                    <FileText size={32} color="#94a3b8" />
                                </div>
                                <h3 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>No matching applications found</h3>
                                <p style={{ color: '#64748b', fontSize: '0.9375rem' }}>Try adjusting your search query or start a new application.</p>
                            </motion.div>
                        ) : (
                            filteredApplications.map((app, i) => (
                                <motion.div
                                    key={app.id}
                                    initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.3 }}
                                    style={{
                                        background: '#fff', borderRadius: '1rem', padding: '1.5rem',
                                        border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(15,23,42,0.02)',
                                        transition: 'all 0.2s', display: 'flex', flexDirection: 'column', gap: '1rem'
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(15,23,42,0.08)'; e.currentTarget.style.borderColor = '#cbd5e1' }}
                                    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 10px rgba(15,23,42,0.02)'; e.currentTarget.style.borderColor = '#e2e8f0' }}
                                >
                                    {/* Top row */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                                <h3 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', textTransform: 'capitalize' }}>
                                                    {app.loanType.replace('_', ' ').toLowerCase()} Loan
                                                </h3>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', background: '#f1f5f9', padding: '0.25rem 0.625rem', borderRadius: '2rem' }}>
                                                    ID: {app.id}
                                                </span>
                                            </div>
                                            <p style={{ fontSize: '0.875rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                Applied on <span style={{ fontWeight: 600, color: '#475569' }}>{formatDate(app.createdAt)}</span>
                                            </p>
                                        </div>
                                        <div style={{
                                            padding: '0.375rem 1rem', borderRadius: '2rem', fontSize: '0.8125rem', fontWeight: 700,
                                            background: getStatusColor(app.status).bg, color: getStatusColor(app.status).text,
                                            border: `1px solid ${getStatusColor(app.status).border}`,
                                            display: 'flex', alignItems: 'center', gap: '0.375rem'
                                        }}>
                                            {getStatusIcon(app.status)}
                                            {app.status}
                                        </div>
                                    </div>

                                    {/* Divider */}
                                    <div style={{ height: 1, width: '100%', background: '#f1f5f9' }} />

                                    {/* Details row */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '2rem' }}>
                                            <div>
                                                <p style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#64748b', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.125rem' }}>
                                                    <IndianRupee size={12} /> AMOUNT REQUESTED
                                                </p>
                                                <p style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>{formatCurrency(app.requestedAmount)}</p>
                                            </div>
                                            <div style={{ width: 1, background: '#e2e8f0' }} />
                                            <div>
                                                <p style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#64748b', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.125rem' }}>
                                                    <Calendar size={12} /> TENURE
                                                </p>
                                                <p style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>{app.requestedTenureMonths} Months</p>
                                            </div>
                                        </div>

                                        <Link href={`/dashboard/my-applications/${app.id}`} style={{ textDecoration: 'none' }}>
                                            <button style={{
                                                padding: '0.625rem 1.25rem', borderRadius: '0.5rem', background: '#eff6ff', color: '#2563eb',
                                                fontWeight: 700, fontSize: '0.875rem', border: 'none', cursor: 'pointer', transition: 'background 0.2s'
                                            }} onMouseEnter={e => e.currentTarget.style.background = '#dbeafe'} onMouseLeave={e => e.currentTarget.style.background = '#eff6ff'}>
                                                View Details
                                            </button>
                                        </Link>

                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>

            </main>
        </div>
    )
}
