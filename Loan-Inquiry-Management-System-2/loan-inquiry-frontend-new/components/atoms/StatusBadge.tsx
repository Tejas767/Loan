'use client'

/**
 * STATUS BADGE ATOM (CDD - Atom Level)
 * -------------------------------------
 * Displays a loan status with a colored pill badge.
 * Statuses: PENDING | UNDER_REVIEW | APPROVED | REJECTED
 *
 * Each status has a distinct color so users can scan lists quickly.
 */

import { getStatusBadgeClass } from '@/lib/utils'
import { Clock, Eye, CheckCircle, XCircle } from 'lucide-react'

// Map each status to its icon
const statusIcons: Record<string, React.ReactNode> = {
    PENDING: <Clock size={11} />,
    UNDER_REVIEW: <Eye size={11} />,
    APPROVED: <CheckCircle size={11} />,
    REJECTED: <XCircle size={11} />,
}

// Human-readable labels
const statusLabels: Record<string, string> = {
    PENDING: 'Pending',
    UNDER_REVIEW: 'Under Review',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
}

interface StatusBadgeProps {
    status: string
}

export default function StatusBadge({ status }: StatusBadgeProps) {
    return (
        <span className={getStatusBadgeClass(status)}>
            {statusIcons[status]}
            {statusLabels[status] ?? status}
        </span>
    )
}
