'use client'

/**
 * SKELETON ATOM (CDD - Atom Level)
 * ----------------------------------
 * Animated placeholder that shows while content is loading.
 * Looks like a blurred/greyed version of the actual content.
 *
 * WHY: Skeleton loaders feel faster than spinners because they show
 * the expected layout structure while waiting for real data.
 * This reduces perceived loading time significantly.
 *
 * Usage:
 *   <Skeleton className="h-8 w-48" />        // Text line
 *   <Skeleton className="h-32 w-full" />      // Card
 *   <Skeleton className="h-12 w-12 rounded-full" />  // Avatar
 */

import { cn } from '@/lib/utils'

interface SkeletonProps {
    className?: string
}

export default function Skeleton({ className }: SkeletonProps) {
    return (
        <div
            className={cn(
                'skeleton',  // From globals.css: bg-slate-200 dark:bg-slate-700 animate-pulse rounded-lg
                className
            )}
        />
    )
}

/**
 * Pre-built skeleton layouts for common page sections.
 * These are exported as named exports from this file.
 */

// Skeleton for a stat card on the admin dashboard
export function StatCardSkeleton() {
    return (
        <div className="card p-6 flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-xl" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-7 w-16" />
            </div>
        </div>
    )
}

// Skeleton for a loan application list item
export function LoanCardSkeleton() {
    return (
        <div className="card p-5 space-y-3">
            <div className="flex justify-between items-center">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-36" />
            </div>
        </div>
    )
}
