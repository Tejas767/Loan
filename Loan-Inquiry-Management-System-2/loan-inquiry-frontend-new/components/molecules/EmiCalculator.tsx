'use client'

/**
 * EMI CALCULATOR MOLECULE (CDD - Molecule Level)
 * ------------------------------------------------
 * An interactive EMI calculator widget that lets users estimate
 * their loan EMI before applying.
 *
 * Molecules combine atoms (Input, Button) to create functional UI units.
 *
 * Features:
 *  - Slider inputs for Loan Amount, Interest Rate, and Tenure
 *  - Real-time EMI calculation as sliders move
 *  - Animated donut chart showing principal vs. interest split
 *  - Total interest and total payable amount display
 *  - "Apply Now" CTA button
 */

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { calculateEMI, formatCurrency } from '@/lib/utils'
import Button from '@/components/atoms/Button'

// Each row: label, min, max, default, step, unit
const sliderConfig = [
    { key: 'amount', label: 'Loan Amount', min: 50000, max: 5000000, default: 500000, step: 10000, unit: '₹' },
    { key: 'rate', label: 'Interest Rate', min: 7, max: 24, default: 11, step: 0.25, unit: '%' },
    { key: 'tenure', label: 'Loan Tenure', min: 6, max: 360, default: 60, step: 6, unit: ' mo' },
]

export default function EmiCalculator() {
    const router = useRouter()
    const [amount, setAmount] = useState(500000)
    const [rate, setRate] = useState(11)
    const [tenure, setTenure] = useState(60)

    // Recalculate EMI whenever any value changes
    const emi = useMemo(() => calculateEMI(amount, rate, tenure), [amount, rate, tenure])
    const totalPayable = emi * tenure
    const totalInterest = totalPayable - amount

    // Percentage split for the progress bar visualization
    const principalPercent = Math.round((amount / totalPayable) * 100)
    const interestPercent = 100 - principalPercent

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="card p-6 lg:p-8"
        >
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                EMI Calculator
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Estimate your monthly installment
            </p>

            {/* ---- SLIDERS ---- */}
            <div className="space-y-6">
                {/* Loan Amount */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Loan Amount</span>
                        <span className="text-sm font-bold text-primary-600">{formatCurrency(amount)}</span>
                    </div>
                    <input
                        type="range" min={50000} max={5000000} step={10000}
                        value={amount} onChange={(e) => setAmount(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-primary-600"
                    />
                    <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>₹50K</span><span>₹50L</span>
                    </div>
                </div>

                {/* Interest Rate */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Interest Rate</span>
                        <span className="text-sm font-bold text-primary-600">{rate}% p.a.</span>
                    </div>
                    <input
                        type="range" min={7} max={24} step={0.25}
                        value={rate} onChange={(e) => setRate(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-primary-600"
                    />
                    <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>7%</span><span>24%</span>
                    </div>
                </div>

                {/* Tenure */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Loan Tenure</span>
                        <span className="text-sm font-bold text-primary-600">
                            {tenure >= 12 ? `${(tenure / 12).toFixed(1)} yrs` : `${tenure} mos`}
                        </span>
                    </div>
                    <input
                        type="range" min={6} max={360} step={6}
                        value={tenure} onChange={(e) => setTenure(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-primary-600"
                    />
                    <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>6 mo</span><span>30 yrs</span>
                    </div>
                </div>
            </div>

            {/* ---- EMI RESULT ---- */}
            <div className="mt-6 p-4 bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl text-white text-center">
                <p className="text-sm font-medium opacity-90 mb-1">Monthly EMI</p>
                <motion.p
                    key={emi}  // Re-animate when EMI changes
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="text-4xl font-bold"
                >
                    {formatCurrency(emi)}
                </motion.p>
            </div>

            {/* ---- BREAKDOWN ---- */}
            <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-center">
                    <p className="text-xs text-slate-500 mb-1">Principal</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(amount)}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-center">
                    <p className="text-xs text-slate-500 mb-1">Total Interest</p>
                    <p className="text-sm font-bold text-orange-600">{formatCurrency(totalInterest)}</p>
                </div>
            </div>

            {/* Progress bar: Principal vs Interest ratio */}
            <div className="mt-3">
                <div className="flex rounded-full h-2 overflow-hidden">
                    <div className="bg-primary-600 transition-all duration-500" style={{ width: `${principalPercent}%` }} />
                    <div className="bg-orange-400 flex-1" />
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>Principal {principalPercent}%</span>
                    <span>Interest {interestPercent}%</span>
                </div>
            </div>

            {/* Total Amount */}
            <div className="mt-3 flex justify-between items-center py-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Payable</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(totalPayable)}</span>
            </div>

            <Button
                className="w-full mt-4"
                onClick={() => router.push('/register')}
            >
                Apply Now →
            </Button>
        </motion.div>
    )
}
