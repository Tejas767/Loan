'use client'

/**
 * MY APPLICATION DETAILS PAGE
 * ---------------------------
 * This page shows the full details of a SINGLE loan application.
 * Route: /dashboard/my-applications/[id]
 */

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, Upload, CheckCircle2, Clock, XCircle, FileText, Download, User, Briefcase, MapPin, IndianRupee } from 'lucide-react'
import Navbar from '@/components/organisms/Navbar'
import apiClient from '@/lib/api'

// Formatting utilities
const formatCurrency = (val: number) => {
    if (!val) return '₹0'
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val)
}

const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A'
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ApplicationDetailsPage() {
    const params = useParams()
    const appId = params.id

    const [inquiry, setInquiry] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    const [uploadingDoc, setUploadingDoc] = useState('')

    useEffect(() => {
        const fetchInquiry = async () => {
            try {
                const response = await apiClient.get(`/api/inquiries/${appId}`)
                setInquiry(response.data)
            } catch (err: any) {
                console.error('Failed to fetch inquiry:', err)
                setError('Failed to load application details. It might not exist.')
            } finally {
                setIsLoading(false)
            }
        }
        if (appId) {
            fetchInquiry()
        }
    }, [appId])

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
        if (!e.target.files || e.target.files.length === 0) return

        setUploadingDoc(docType)
        const file = e.target.files[0]
        const formData = new FormData()
        formData.append('file', file)
        formData.append('documentType', docType)

        try {
            const response = await apiClient.post(`/api/inquiries/${appId}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            alert('Document uploaded successfully!')
            // Automatically refresh data
            setInquiry(response.data)
        } catch (err) {
            console.error('Upload failed', err)
            alert('Document upload failed. Please try again.')
        } finally {
            setUploadingDoc('')
            // clear the input
            e.target.value = ''
        }
    }


    const handleDownloadPdf = async () => {
        try {
            const response = await apiClient.get(`/api/inquiries/${appId}/pdf`, { responseType: 'blob' })
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `loan-application-${appId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.parentNode?.removeChild(link)
        } catch (err) {
            alert("Could not download the PDF format.")
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED': return { bg: '#ecfdf5', text: '#059669', border: '#a7f3d0' }
            case 'REJECTED': return { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' }
            default: return { bg: '#fffbeb', text: '#d97706', border: '#fde68a' }
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'APPROVED': return <CheckCircle2 size={20} />
            case 'REJECTED': return <XCircle size={20} />
            default: return <Clock size={20} />
        }
    }

    if (isLoading) {
        return (
            <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
                <Navbar />
                <main className="page-container" style={{ paddingTop: '100px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                    <div style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                </main>
            </div>
        )
    }

    if (error || !inquiry) {
        return (
            <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
                <Navbar />
                <main className="page-container" style={{ paddingTop: '100px', textAlign: 'center' }}>
                    <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '1rem', borderRadius: '0.5rem', display: 'inline-block', marginBottom: '1rem' }}>
                        {error}
                    </div>
                    <br />
                    <Link href="/dashboard/my-applications" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'underline' }}>Return to My Applications</Link>
                </main>
            </div>
        )
    }

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
            <Navbar />

            <main className="page-container" style={{ paddingTop: '100px', paddingBottom: '4rem', maxWidth: '1000px', margin: '0 auto' }}>
                {/* ── HEADER ── */}
                <div style={{ marginBottom: '2rem' }}>
                    <Link href="/dashboard/my-applications" style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                        color: '#64748b', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none',
                        marginBottom: '1rem', transition: 'color 0.2s'
                    }} onMouseEnter={e => e.currentTarget.style.color = '#0f172a'} onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
                        <ArrowLeft size={16} /> All Applications
                    </Link>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                <h1 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', textTransform: 'capitalize' }}>
                                    {(inquiry.loanType || '').replace('_', ' ').toLowerCase()} Loan
                                </h1>
                                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '0.25rem 0.625rem', borderRadius: '0.375rem' }}>
                                    ID: #{inquiry.id}
                                </span>
                            </div>
                            <p style={{ color: '#64748b', fontSize: '0.9375rem' }}>
                                Submitted on {formatDate(inquiry.createdAt)}
                            </p>
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button onClick={handleDownloadPdf} style={{
                                display: 'flex', alignItems: 'center', gap: '0.5rem',
                                padding: '0.625rem 1rem', borderRadius: '0.5rem',
                                background: '#fff', color: '#0f172a', fontWeight: 600, fontSize: '0.875rem',
                                border: '1px solid #cbd5e1', cursor: 'pointer', transition: 'background 0.2s'
                            }} onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                                <Download size={16} /> PDF Summary
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── STATUS BANNER ── */}
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        background: getStatusColor(inquiry.status).bg,
                        border: `1px solid ${getStatusColor(inquiry.status).border}`,
                        borderRadius: '1rem', padding: '1.25rem 1.5rem', marginBottom: '2rem',
                        display: 'flex', alignItems: 'center', gap: '1rem'
                    }}>
                    <div style={{ color: getStatusColor(inquiry.status).text }}>
                        {getStatusIcon(inquiry.status)}
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: getStatusColor(inquiry.status).text, marginBottom: '0.125rem' }}>
                            Application {inquiry.status}
                        </h3>
                        <p style={{ fontSize: '0.875rem', color: getStatusColor(inquiry.status).text, opacity: 0.9 }}>
                            {inquiry.status === 'PENDING' ? 'Your application is currently under review by our agents.' :
                                inquiry.status === 'APPROVED' ? 'Congratulations! Your loan application has been approved.' :
                                    'Unfortunately, your application was not approved at this time.'}
                        </p>
                        {/* Show Admin Remarks if any */}
                        {inquiry.adminRemarks && (
                            <div style={{ marginTop: '0.5rem', padding: '0.75rem', background: 'rgba(255,255,255,0.5)', borderRadius: '0.5rem', fontSize: '0.875rem', color: getStatusColor(inquiry.status).text }}>
                                <strong>Admin Note:</strong> {inquiry.adminRemarks}
                            </div>
                        )}
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'flex-start' }}>

                    {/* ── DETAILS COLUMN ── */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            style={{ background: '#fff', borderRadius: '1rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <FileText size={18} color="#64748b" />
                                <h2 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>Loan Details</h2>
                            </div>
                            <div style={{ padding: '1.5rem', display: 'grid', gap: '1.25rem' }}>
                                <div>
                                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Amount Requested</p>
                                    <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563eb' }}>{formatCurrency(inquiry.requestedAmount)}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Tenure</p>
                                    <p style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a' }}>{inquiry.requestedTenureMonths} Months</p>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                            style={{ background: '#fff', borderRadius: '1rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Briefcase size={18} color="#64748b" />
                                <h2 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>Employment Details</h2>
                            </div>
                            <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                                <div>
                                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Employment Type</p>
                                    <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0f172a', textTransform: 'capitalize' }}>{(inquiry.employmentType || '').toLowerCase()}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Monthly Income</p>
                                    <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0f172a' }}>{formatCurrency(inquiry.monthlyIncome)}</p>
                                </div>
                                <div style={{ gridColumn: '1 / -1' }}>
                                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Company Name</p>
                                    <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0f172a' }}>{inquiry.companyName}</p>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                            style={{ background: '#fff', borderRadius: '1rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <MapPin size={18} color="#64748b" />
                                <h2 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>Personal Details</h2>
                            </div>
                            <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                                <div>
                                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>PAN Number</p>
                                    <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0f172a' }}>{inquiry.panNumber}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Aadhaar Number</p>
                                    <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0f172a' }}>{inquiry.aadhaarNumber}</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* ── DOCUMENTS COLUMN ── */}
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                        style={{ background: '#fff', borderRadius: '1rem', border: '1px solid #e2e8f0', overflow: 'hidden', position: 'sticky', top: '120px' }}>
                        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Upload size={18} color="#64748b" />
                            <h2 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>Documents</h2>
                        </div>

                        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {/* PAN DOC */}
                            <DocBox
                                label="PAN Card Image"
                                isUploaded={inquiry.panCardPath !== null}
                                isLoading={uploadingDoc === 'pan_card'}
                                onUpload={(e) => handleFileUpload(e, 'pan_card')}
                            />

                            {/* AADHAAR DOC */}
                            <DocBox
                                label="Aadhaar Card"
                                isUploaded={inquiry.aadhaarCardPath !== null}
                                isLoading={uploadingDoc === 'aadhaar'}
                                onUpload={(e) => handleFileUpload(e, 'aadhaar')}
                            />

                            {/* SALARY SLIP DOC */}
                            <DocBox
                                label="Latest Salary Slip"
                                isUploaded={inquiry.salarySlipPath !== null}
                                isLoading={uploadingDoc === 'salary_slip'}
                                onUpload={(e) => handleFileUpload(e, 'salary_slip')}
                            />
                        </div>

                        <div style={{ padding: '1.25rem 1.5rem', background: '#f8fafc', borderTop: '1px solid #f1f5f9' }}>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>
                                JPG, PNG or PDF formats supported. Max size 5MB per file.
                            </p>
                        </div>
                    </motion.div>

                </div>

            </main>
        </div>
    )
}

function DocBox({ label, isUploaded, isLoading, onUpload }: { label: string, isUploaded: boolean, isLoading: boolean, onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
    return (
        <div style={{
            border: isUploaded ? '1px solid #a7f3d0' : '1px dashed #cbd5e1',
            background: isUploaded ? '#ecfdf5' : '#f8fafc',
            borderRadius: '0.75rem', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
            <div>
                <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>{label}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: isUploaded ? '#059669' : '#64748b', fontWeight: 600 }}>
                    {isUploaded ? <><CheckCircle2 size={14} /> Uploaded</> : <><Clock size={14} /> Pending</>}
                </div>
            </div>

            <label style={{ cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.5 : 1 }}>
                <div style={{
                    padding: '0.5rem 0.75rem', borderRadius: '0.5rem',
                    background: isUploaded ? '#fff' : '#2563eb', color: isUploaded ? '#0f172a' : '#fff',
                    border: isUploaded ? '1px solid #cbd5e1' : 'none',
                    fontWeight: 600, fontSize: '0.8125rem', transition: 'all 0.2s',
                    boxShadow: isUploaded ? 'none' : '0 2px 8px rgba(37,99,235,0.25)'
                }}>
                    {isLoading ? 'Uploading...' : isUploaded ? 'Update' : 'Upload File'}
                </div>
                <input type="file" style={{ display: 'none' }} onChange={onUpload} disabled={isLoading} accept=".jpg,.jpeg,.png,.pdf" />
            </label>
        </div>
    )
}
