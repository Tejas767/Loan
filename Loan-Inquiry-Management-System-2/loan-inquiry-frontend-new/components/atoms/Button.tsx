'use client'

/**
 * BUTTON ATOM (CDD - Atom Level)
 * --------------------------------
 * The most basic interactive element.
 * All buttons in the app use this component — never raw <button> tags.
 *
 * Variants:
 *   primary   → gradient indigo/violet button (main CTAs)
 *   secondary → outlined border button
 *   ghost     → borderless text button
 *   danger    → red button for destructive actions
 *
 * CDD Philosophy: This atom is the single source of truth for button styling.
 * Change it here and it updates everywhere in the app.
 */

import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    isLoading?: boolean
    children: React.ReactNode
}

const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
}

const sizeClasses = {
    sm: 'px-4 py-2 text-xs',
    md: '', // default (already in btn-* classes)
    lg: 'px-8 py-4 text-base',
}

export default function Button({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    children,
    className,
    disabled,
    ...props
}: ButtonProps) {
    return (
        // motion.button gives us the press animation (scale down on click)
        <motion.button
            whileTap={{ scale: 0.97 }}
            className={cn(
                variantClasses[variant],
                size !== 'md' && sizeClasses[size],
                (disabled || isLoading) && 'opacity-60 cursor-not-allowed',
                className
            )}
            disabled={disabled || isLoading}
            {...(props as any)}
        >
            {/* Show a spinning loader icon when loading, otherwise show children */}
            {isLoading ? (
                <>
                    <Loader2 size={16} className="animate-spin" />
                    Processing...
                </>
            ) : (
                children
            )}
        </motion.button>
    )
}
