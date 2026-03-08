'use client'

/**
 * INPUT ATOM (CDD - Atom Level)
 * --------------------------------
 * Reusable text input with label, error state, and optional icon.
 * All form fields in the app use this — never raw <input> tags.
 *
 * Features:
 *  - Floating label display
 *  - Red border + error message on validation failure
 *  - Optional left icon (e.g., Mail, Lock icons)
 *  - Consistent focus ring matching brand colors
 */

import { cn } from '@/lib/utils'
import type { InputHTMLAttributes } from 'react'
import type { LucideIcon } from 'lucide-react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string
    error?: string
    icon?: LucideIcon
    hint?: string
}

export default function Input({
    label,
    error,
    icon: Icon,
    hint,
    className,
    id,
    ...props
}: InputProps) {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
        <div className="w-full">
            {/* Label */}
            {label && (
                <label htmlFor={inputId} className="input-label">
                    {label}
                    {props.required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}

            {/* Input Wrapper (for icon positioning) */}
            <div className="relative">
                {/* Left Icon */}
                {Icon && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                        <Icon size={18} />
                    </div>
                )}

                <input
                    id={inputId}
                    className={cn(
                        'input-field',
                        Icon && 'pl-10',      // Add left padding if there's an icon
                        error && 'border-red-400 focus:ring-red-400/50 focus:border-red-400',
                        className
                    )}
                    {...props}
                />
            </div>

            {/* Hint text (optional guidance) */}
            {hint && !error && (
                <p className="text-xs text-slate-400 mt-1">{hint}</p>
            )}

            {/* Error message */}
            {error && (
                <p className="input-error">{error}</p>
            )}
        </div>
    )
}
