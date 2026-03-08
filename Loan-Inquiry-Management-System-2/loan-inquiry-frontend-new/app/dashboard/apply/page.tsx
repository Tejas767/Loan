'use client'

/**
 * MULTI-STEP LOAN APPLICATION FORM (3 Steps)
 * -------------------------------------------
 * Step 1: Personal Information
 * Step 2: Professional & Financial Details
 * Step 3: Loan Details + Document Upload
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { User, Mail, Phone, Building, DollarSign, CreditCard, CheckCircle, Upload } from 'lucide-react'
import Navbar from '@/components/organisms/Navbar'
import Button from '@/components/atoms/Button'
import { useAuthStore } from '@/stores/authStore'
import apiClient from '@/lib/api'

// Simple manual form state — avoids react-hook-form/zod version compatibility issues
interface FormValues {
    loanType: string
    fullName: string
    email: string
    mobileNumber: string
    address: string
    workType: string
    organizationName: string
    annualIncome: string
    requestedAmount: string
    requestedTenureMonths: string
    panCard: string
    pastLoan: boolean
}

interface FormErrors {
    [key: string]: string
}

const LOAN_TYPES = ['HOME_LOAN', 'PERSONAL_LOAN', 'BUSINESS_LOAN', 'EDUCATION_LOAN', 'CAR_LOAN', 'GOLD_LOAN']
const WORK_TYPES = ['Salaried', 'Self-Employed', 'Business Owner', 'Freelancer', 'Government Employee']
const STEP_LABELS = ['Personal Info', 'Professional Details', 'Loan Details']

// Simple regex validators
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
const MOBILE_REGEX = /^[6-9]\d{9}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const stepVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
}

const InputField = ({
    label, error, required, children
}: { label: string; error?: string; required?: boolean; children: React.ReactNode }) => (
    <div className="w-full">
        <label className="input-label">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
        {error && <p className="input-error">{error}</p>}
    </div>
)

export default function ApplyLoanPage() {
    const router = useRouter()
    const { user } = useAuthStore()
    const [step, setStep] = useState(0)
    const [direction, setDirection] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [createdInquiryId, setCreatedInquiryId] = useState<number | null>(null)
    const [uploadingDoc, setUploadingDoc] = useState(false)

    const [form, setForm] = useState<FormValues>({
        loanType: '',
        fullName: user?.fullName || '',
        email: user?.email || '',
        mobileNumber: '',
        address: '',
        workType: '',
        organizationName: '',
        annualIncome: '',
        requestedAmount: '',
        requestedTenureMonths: '',
        panCard: '',
        pastLoan: false,
    })
    const [errors, setErrors] = useState<FormErrors>({})

    const set = (key: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value
        setForm(prev => ({ ...prev, [key]: value }))
        if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }))
    }

    const validateStep = (): boolean => {
        const errs: FormErrors = {}

        if (step === 0) {
            if (!form.fullName || form.fullName.length < 2) errs.fullName = 'Full name is required'
            if (!form.email || !EMAIL_REGEX.test(form.email)) errs.email = 'Valid email is required'
            if (!form.mobileNumber || !MOBILE_REGEX.test(form.mobileNumber)) errs.mobileNumber = 'Valid 10-digit mobile required'
            if (!form.address || form.address.length < 10) errs.address = 'Full address required (min 10 chars)'
        }

        if (step === 1) {
            if (!form.workType) errs.workType = 'Please select your work type'
            if (!form.annualIncome || isNaN(Number(form.annualIncome)) || Number(form.annualIncome) <= 0) errs.annualIncome = 'Enter a valid annual income'
            if (!form.panCard || !PAN_REGEX.test(form.panCard)) errs.panCard = 'Invalid PAN format (e.g. ABCDE1234F)'
        }

        if (step === 2) {
            if (!form.loanType) errs.loanType = 'Please select a loan type'
            if (!form.requestedAmount || Number(form.requestedAmount) <= 0) errs.requestedAmount = 'Enter a valid loan amount'
            const tenure = Number(form.requestedTenureMonths)
            if (!tenure || tenure < 6 || tenure > 360) errs.requestedTenureMonths = 'Tenure must be between 6 and 360 months'
        }

        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    const goNext = () => {
        if (!validateStep()) return
        setDirection(1)
        setStep(s => s + 1)
    }

    const goBack = () => {
        setDirection(-1)
        setStep(s => s - 1)
    }

    const onSubmit = async () => {
        if (!validateStep()) return
        setIsSubmitting(true)
        try {
            const payload = {
                ...form,
                annualIncome: Number(form.annualIncome),
                requestedAmount: Number(form.requestedAmount),
                requestedTenureMonths: Number(form.requestedTenureMonths),
            }
            const response = await apiClient.post('/api/inquiries', payload)
            setCreatedInquiryId(response.data.id)
            toast.success('🎉 Loan application submitted successfully!')
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Submission failed. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
        if (!e.target.files?.[0] || !createdInquiryId) return
        const formData = new FormData()
        formData.append('file', e.target.files[0])
        formData.append('documentType', docType)
        setUploadingDoc(true)
        try {
            await apiClient.post(`/api/inquiries/${createdInquiryId}/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            toast.success(`${docType.replace(/_/g, ' ')} uploaded!`)
        } catch {
            toast.error('Upload failed.')
        } finally {
            setUploadingDoc(false)
        }
    }

    // Success state after submission
    if (createdInquiryId) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
                <Navbar />
                <main className="max-w-2xl mx-auto px-4 pt-24 pb-16">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-10 text-center">
                        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle size={40} className="text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Application Submitted!</h2>
                        <p className="text-slate-500 dark:text-slate-400 mb-8">
                            Your application <strong>#{createdInquiryId}</strong> has been submitted. We'll review it and notify you via email.
                        </p>

                        <div className="text-left bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 mb-6">
                            <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                <Upload size={18} /> Upload Documents (Optional)
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { key: 'pan_card', label: 'PAN Card' },
                                    { key: 'aadhaar', label: 'Aadhaar Card' },
                                    { key: 'salary_slip', label: 'Salary Slip / Income Proof' },
                                ].map(({ key, label }) => (
                                    <div key={key} className="flex items-center gap-3">
                                        <span className="flex-1 text-sm text-slate-700 dark:text-slate-300 font-medium">{label}</span>
                                        <label className="cursor-pointer btn-secondary text-xs px-3 py-2">
                                            {uploadingDoc ? 'Uploading...' : 'Upload'}
                                            <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => handleDocumentUpload(e, key)} />
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button onClick={() => router.push('/dashboard/my-applications')} className="btn-primary w-full">
                            View My Applications
                        </button>
                    </motion.div>
                </main>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            <Navbar />
            <main className="max-w-2xl mx-auto px-4 pt-24 pb-16">

                {/* Progress Steps */}
                <div className="flex items-center justify-between mb-8">
                    {STEP_LABELS.map((label, i) => (
                        <div key={label} className="flex items-center flex-1">
                            <div className="flex flex-col items-center">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all
                    ${i <= step ? 'bg-gradient-brand text-white shadow-glow' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}
                                >
                                    {i < step ? <CheckCircle size={18} /> : i + 1}
                                </div>
                                <span className={`text-xs mt-1 font-medium ${i <= step ? 'text-indigo-600' : 'text-slate-400'}`}>
                                    {label}
                                </span>
                            </div>
                            {i < STEP_LABELS.length - 1 && (
                                <div className={`flex-1 h-0.5 mx-3 mb-4 transition-all ${i < step ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`} />
                            )}
                        </div>
                    ))}
                </div>

                <div className="card p-8 overflow-hidden">
                    <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                            key={step}
                            custom={direction}
                            variants={stepVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as const }}
                        >

                            {/* STEP 1: Personal Information */}
                            {step === 0 && (
                                <div className="space-y-4">
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Personal Information</h2>

                                    <InputField label="Full Name" error={errors.fullName} required>
                                        <div className="relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><User size={18} /></div>
                                            <input className="input-field pl-10" placeholder="As per PAN card" value={form.fullName} onChange={set('fullName')} />
                                        </div>
                                    </InputField>

                                    <InputField label="Email Address" error={errors.email} required>
                                        <div className="relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Mail size={18} /></div>
                                            <input className="input-field pl-10" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
                                        </div>
                                    </InputField>

                                    <InputField label="Mobile Number" error={errors.mobileNumber} required>
                                        <div className="relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Phone size={18} /></div>
                                            <input className="input-field pl-10" placeholder="9876543210" value={form.mobileNumber} onChange={set('mobileNumber')} />
                                        </div>
                                    </InputField>

                                    <InputField label="Residential Address" error={errors.address} required>
                                        <textarea className="input-field" rows={3} placeholder="Full residential address" value={form.address} onChange={set('address')} />
                                    </InputField>
                                </div>
                            )}

                            {/* STEP 2: Professional Details */}
                            {step === 1 && (
                                <div className="space-y-4">
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Professional Details</h2>

                                    <InputField label="Work Type" error={errors.workType} required>
                                        <select className="input-field" value={form.workType} onChange={set('workType')}>
                                            <option value="">Select work type</option>
                                            {WORK_TYPES.map(w => <option key={w} value={w}>{w}</option>)}
                                        </select>
                                    </InputField>

                                    <InputField label="Organization / Company Name">
                                        <div className="relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Building size={18} /></div>
                                            <input className="input-field pl-10" placeholder="Your employer or business" value={form.organizationName} onChange={set('organizationName')} />
                                        </div>
                                    </InputField>

                                    <InputField label="Annual Income (₹)" error={errors.annualIncome} required>
                                        <div className="relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><DollarSign size={18} /></div>
                                            <input className="input-field pl-10" type="number" placeholder="e.g. 600000" value={form.annualIncome} onChange={set('annualIncome')} />
                                        </div>
                                    </InputField>

                                    <InputField label="PAN Card Number" error={errors.panCard} required>
                                        <div className="relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><CreditCard size={18} /></div>
                                            <input className="input-field pl-10 uppercase" placeholder="ABCDE1234F" maxLength={10} value={form.panCard} onChange={set('panCard')} />
                                        </div>
                                    </InputField>

                                    <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                        <input type="checkbox" id="pastLoan" className="w-4 h-4" checked={form.pastLoan} onChange={set('pastLoan')} />
                                        <label htmlFor="pastLoan" className="text-sm text-slate-700 dark:text-slate-300">
                                            I have taken a loan previously
                                        </label>
                                    </div>
                                </div>
                            )}

                            {/* STEP 3: Loan Details */}
                            {step === 2 && (
                                <div className="space-y-4">
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Loan Details</h2>

                                    <InputField label="Loan Type" error={errors.loanType} required>
                                        <select className="input-field" value={form.loanType} onChange={set('loanType')}>
                                            <option value="">Select loan type</option>
                                            {LOAN_TYPES.map(lt => <option key={lt} value={lt}>{lt.replace(/_/g, ' ')}</option>)}
                                        </select>
                                    </InputField>

                                    <InputField label="Loan Amount Required (₹)" error={errors.requestedAmount} required>
                                        <div className="relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><DollarSign size={18} /></div>
                                            <input className="input-field pl-10" type="number" placeholder="e.g. 500000" value={form.requestedAmount} onChange={set('requestedAmount')} />
                                        </div>
                                    </InputField>

                                    <InputField label="Repayment Tenure (Months)" error={errors.requestedTenureMonths} required>
                                        <input className="input-field" type="number" placeholder="e.g. 60 (5 years) — min 6, max 360" value={form.requestedTenureMonths} onChange={set('requestedTenureMonths')} />
                                        <p className="text-xs text-slate-400 mt-1">Minimum 6 months, Maximum 360 months</p>
                                    </InputField>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation */}
                    <div className="flex justify-between mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                        {step > 0 ? (
                            <button type="button" className="btn-secondary" onClick={goBack}>← Previous</button>
                        ) : <div />}

                        {step < STEP_LABELS.length - 1 ? (
                            <button type="button" className="btn-primary" onClick={goNext}>Next Step →</button>
                        ) : (
                            <Button isLoading={isSubmitting} onClick={onSubmit}>Submit Application 🎉</Button>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}
