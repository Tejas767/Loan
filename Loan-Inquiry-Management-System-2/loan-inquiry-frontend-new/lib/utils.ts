/**
 * UTILITY FUNCTIONS
 * -----------------
 * Helper functions used across the entire application.
 * Using clsx + tailwind-merge for safe, dynamic class composition.
 */

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * cn() - Class Name Utility
 * -------------------------
 * Combines multiple conditional class names and resolves Tailwind conflicts.
 *
 * Example:
 *   cn("px-4", isActive && "bg-primary-600", "text-white")
 *   → "px-4 bg-primary-600 text-white"
 *
 * Why tailwind-merge? Without it, conflicting classes like "px-2 px-4"
 * would both exist. tailwind-merge resolves to "px-4" (last wins).
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

/**
 * Formats a number as Indian Rupees currency.
 * Example: formatCurrency(500000) → "₹5,00,000"
 */
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount)
}

/**
 * Formats a date string into a human-readable format.
 * Example: formatDate("2025-03-01T10:30:00") → "01 Mar 2025, 10:30 AM"
 */
export function formatDate(dateStr: string): string {
    if (!dateStr) return 'N/A'
    return new Date(dateStr).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

/**
 * Calculates the monthly EMI (Equated Monthly Installment).
 *
 * Formula: EMI = P × r × (1+r)^n / ((1+r)^n - 1)
 *   P = Principal (loan amount)
 *   r = monthly interest rate (annual rate / 12 / 100)
 *   n = tenure in months
 *
 * Example: calculateEMI(500000, 10.5, 60) → 10747.56
 */
export function calculateEMI(principal: number, annualRate: number, tenureMonths: number): number {
    if (principal <= 0 || annualRate <= 0 || tenureMonths <= 0) return 0

    const monthlyRate = annualRate / 12 / 100
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
        (Math.pow(1 + monthlyRate, tenureMonths) - 1)

    return Math.round(emi)
}

/**
 * Converts a loan type enum string to a pretty display label.
 * Example: "HOME_LOAN" → "Home Loan"
 */
export function formatLoanType(loanType: string): string {
    return loanType?.replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase()) ?? ''
}

/**
 * Returns the color class names for a loan status badge.
 * Used by the StatusBadge atom component.
 */
export function getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
        PENDING: 'badge-pending',
        UNDER_REVIEW: 'badge-review',
        APPROVED: 'badge-approved',
        REJECTED: 'badge-rejected',
    }
    return classes[status] ?? 'badge bg-gray-100 text-gray-700'
}
