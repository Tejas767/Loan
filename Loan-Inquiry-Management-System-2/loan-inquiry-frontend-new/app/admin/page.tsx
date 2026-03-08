'use client'

/**
 * ADMIN DASHBOARD PAGE
 * ----------------------
 * Advanced analytics dashboard for Admins.
 * Displays KPI cards, Recharts visualizations, and recent inquiries table.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Users, FileText, CheckCircle, XCircle, Clock, Eye, Download } from 'lucide-react'
import Navbar from '@/components/organisms/Navbar'
import StatusBadge from '@/components/atoms/StatusBadge'
import Button from '@/components/atoms/Button'
import { StatCardSkeleton } from '@/components/atoms/Skeleton'
import { formatCurrency, formatDate, formatLoanType } from '@/lib/utils'
import apiClient from '@/lib/api'
import toast from 'react-hot-toast'

const PIE_COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444']

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<any>(null)
    const [recentInquiries, setRecentInquiries] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, inquiriesRes] = await Promise.all([
                    apiClient.get('/api/admin/dashboard/stats'),
                    apiClient.get('/api/admin/inquiries?size=5&sortBy=createdAt&direction=desc'),
                ])
                setStats(statsRes.data)
                setRecentInquiries(inquiriesRes.data.content || [])
            } catch (error) {
                console.error('Failed to load admin data:', error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchData()
    }, [])

    const handleExport = async () => {
        try {
            const response = await apiClient.get('/api/admin/export/excel', { responseType: 'blob' })
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const a = document.createElement('a')
            a.href = url
            a.download = 'navkar-inquiries.xlsx'
            a.click()
            toast.success('Excel report downloaded!')
        } catch {
            toast.error('Failed to export. Try again.')
        }
    }

    const kpiCards = stats ? [
        { label: 'Total Inquiries', value: stats.totalInquiries, icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
        { label: 'Customers', value: stats.totalCustomers, icon: Users, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20' },
        { label: 'Approved', value: stats.approvedCount, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
        { label: 'Pending', value: stats.pendingCount, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
        { label: 'Under Review', value: stats.underReviewCount, icon: Eye, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
        { label: 'Rejected', value: stats.rejectedCount, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
    ] : []

    const pieData = stats ? [
        { name: 'Pending', value: stats.pendingCount },
        { name: 'Under Review', value: stats.underReviewCount },
        { name: 'Approved', value: stats.approvedCount },
        { name: 'Rejected', value: stats.rejectedCount },
    ] : []

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ease: [0.25, 0.46, 0.45, 0.94] }}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
                >
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Overview of all loan applications</p>
                    </div>
                    <Button variant="secondary" onClick={handleExport}>
                        <Download size={16} />
                        Export Excel
                    </Button>
                </motion.div>

                {/* KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-10">
                    {isLoading
                        ? [...Array(6)].map((_, i) => <StatCardSkeleton key={i} />)
                        : kpiCards.map(({ label, value, icon: Icon, color, bg }, i) => (
                            <motion.div
                                key={label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.07 }}
                                className="card p-5"
                            >
                                <div className={`w-10 h-10 ${bg} ${color} rounded-xl flex items-center justify-center mb-3`}>
                                    <Icon size={20} />
                                </div>
                                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
                            </motion.div>
                        ))
                    }
                </div>

                {/* Charts Row */}
                {!isLoading && stats && (
                    <div className="grid lg:grid-cols-2 gap-6 mb-10">
                        {/* Pie Chart: Status Distribution */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                            className="card p-6"
                        >
                            <h2 className="font-bold text-slate-900 dark:text-white mb-4">Status Distribution</h2>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value">
                                        {pieData.map((_, index) => (
                                            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </motion.div>

                        {/* Bar Chart: Summary */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                            className="card p-6"
                        >
                            <h2 className="font-bold text-slate-900 dark:text-white mb-4">Application Overview</h2>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={pieData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                    <YAxis tick={{ fontSize: 12 }} />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </motion.div>
                    </div>
                )}

                {/* Recent Inquiries Table */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                    className="card overflow-hidden"
                >
                    <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                        <h2 className="font-bold text-slate-900 dark:text-white">Recent Inquiries</h2>
                        <Link href="/admin/inquiries">
                            <Button variant="ghost" size="sm">View All →</Button>
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 dark:bg-slate-800/50">
                                <tr>
                                    <th className="table-header">Applicant</th>
                                    <th className="table-header">Loan Type</th>
                                    <th className="table-header">Amount</th>
                                    <th className="table-header">Status</th>
                                    <th className="table-header">Applied On</th>
                                    <th className="table-header">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentInquiries.map((inquiry) => (
                                    <tr key={inquiry.id} className="table-row">
                                        <td className="table-cell font-medium">{inquiry.fullName}</td>
                                        <td className="table-cell">{formatLoanType(inquiry.loanType)}</td>
                                        <td className="table-cell font-semibold" style={{ color: '#4f46e5' }}>{formatCurrency(inquiry.requestedAmount)}</td>
                                        <td className="table-cell"><StatusBadge status={inquiry.status} /></td>
                                        <td className="table-cell text-slate-500">{formatDate(inquiry.createdAt)}</td>
                                        <td className="table-cell">
                                            <Link href={`/admin/inquiries/${inquiry.id}`}>
                                                <Button variant="ghost" size="sm">Manage</Button>
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </main>
        </div>
    )
}
