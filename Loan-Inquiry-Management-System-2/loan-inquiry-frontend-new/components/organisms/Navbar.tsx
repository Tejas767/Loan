'use client'

/**
 * NAVBAR — Navkar Finance
 * Sticky header with scroll-triggered shadow, role-based links,
 * and a clean blue/white fintech look.
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Menu, X, ChevronDown, LogOut,
    FileText, LayoutDashboard, Settings,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

const NAV_LINKS: { href: string; label: string }[] = []

export default function Navbar() {
    const { user, logout, isAuthenticated, isAdmin } = useAuthStore()
    const router = useRouter()
    const pathname = usePathname()
    const [scrolled, setScrolled] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [userMenuOpen, setUserMenuOpen] = useState(false)

    /* Scroll shadow */
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10)
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    const handleLogout = () => {
        logout()
        router.push('/')
    }

    const navLinks = isAuthenticated()
        ? isAdmin()
            ? [
                { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
                { href: '/admin/inquiries', label: 'Inquiries', icon: FileText },
            ]
            : [
                { href: '/dashboard', label: 'Dashboard' },
                { href: '/dashboard/my-applications', label: 'My Loans' },
                { href: '/dashboard/apply', label: 'Apply Now' },
            ]
        : []  // Public: only logo + Sign In + Get Started buttons visible

    const isActive = (href: string) => pathname === href

    return (
        <header
            style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
                background: scrolled ? 'rgba(255,255,255,0.95)' : '#fff',
                backdropFilter: scrolled ? 'blur(12px)' : 'none',
                borderBottom: scrolled ? '1px solid #e2e8f0' : '1px solid transparent',
                boxShadow: scrolled ? '0 2px 20px rgba(15,23,42,0.08)' : 'none',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
        >
            <div className="page-container" style={{ display: 'flex', alignItems: 'center', height: '68px', justifyContent: 'space-between' }}>

                {/* Logo */}
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', textDecoration: 'none' }}>
                    <div style={{
                        width: 36, height: 36, borderRadius: '0.625rem',
                        background: 'linear-gradient(135deg, #2563eb, #0d9488)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(37,99,235,0.25)',
                    }}>
                        <span style={{ color: '#fff', fontWeight: 800, fontSize: '1rem', fontFamily: 'Manrope, sans-serif' }}>N</span>
                    </div>
                    <span style={{
                        fontFamily: 'Manrope, sans-serif', fontWeight: 800, fontSize: '1.0625rem',
                        color: '#0f172a', letterSpacing: '-0.01em',
                    }}>
                        Navkar <span style={{ color: '#2563eb' }}>Finance</span>
                    </span>
                </Link>

                {/* Desktop Nav Links */}
                <nav style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }} className="desktop-nav">
                    {navLinks.map(({ href, label }) => (
                        <Link
                            key={href}
                            href={href}
                            style={{
                                padding: '0.5rem 0.875rem',
                                borderRadius: '0.5rem',
                                fontSize: '0.9rem',
                                fontWeight: pathname === href ? 600 : 500,
                                color: pathname === href ? '#2563eb' : '#475569',
                                background: pathname === href ? '#eff6ff' : 'transparent',
                                transition: 'all 0.2s',
                                textDecoration: 'none',
                                position: 'relative',
                            }}
                            onMouseEnter={e => {
                                if (pathname !== href) {
                                    e.currentTarget.style.background = '#f8fafc'
                                    e.currentTarget.style.color = '#0f172a'
                                }
                            }}
                            onMouseLeave={e => {
                                if (pathname !== href) {
                                    e.currentTarget.style.background = 'transparent'
                                    e.currentTarget.style.color = '#475569'
                                }
                            }}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>

                {/* Right side */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {isAuthenticated() ? (
                        /* User menu */
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => setUserMenuOpen(!userMenuOpen)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                                    padding: '0.5rem 0.75rem', borderRadius: '0.75rem',
                                    background: '#f8fafc', border: '1px solid #e2e8f0',
                                    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.borderColor = '#bfdbfe' }}
                                onMouseLeave={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#e2e8f0' }}
                            >
                                <div style={{
                                    width: 28, height: 28, borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #2563eb, #0d9488)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.75rem' }}>
                                        {user?.fullName?.charAt(0)?.toUpperCase()}
                                    </span>
                                </div>
                                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#334155', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user?.fullName?.split(' ')[0]}
                                </span>
                                <ChevronDown size={14} style={{ color: '#64748b', transform: userMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                            </button>

                            <AnimatePresence>
                                {userMenuOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                                        transition={{ duration: 0.18 }}
                                        style={{
                                            position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                                            width: '200px', background: '#fff',
                                            borderRadius: '0.875rem', border: '1px solid #e2e8f0',
                                            boxShadow: '0 8px 32px rgba(15,23,42,0.12)',
                                            overflow: 'hidden', zIndex: 100,
                                        }}
                                        onBlur={() => setUserMenuOpen(false)}
                                    >
                                        <div style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                                            <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>{user?.fullName}</p>
                                            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.125rem' }}>{user?.email}</p>
                                        </div>
                                        <div style={{ padding: '0.5rem' }}>
                                            {[
                                                { icon: LayoutDashboard, label: 'Dashboard', href: isAdmin() ? '/admin' : '/dashboard' },
                                                { icon: Settings, label: 'Settings', href: '#' },
                                            ].map(({ icon: Icon, label, href }) => (
                                                <Link key={label} href={href} onClick={() => setUserMenuOpen(false)} style={{
                                                    display: 'flex', alignItems: 'center', gap: '0.625rem',
                                                    padding: '0.625rem 0.75rem', borderRadius: '0.5rem',
                                                    fontSize: '0.875rem', color: '#334155', fontWeight: 500,
                                                    textDecoration: 'none', transition: 'background 0.15s',
                                                }}
                                                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <Icon size={15} style={{ color: '#64748b' }} />
                                                    {label}
                                                </Link>
                                            ))}
                                            <button
                                                onClick={handleLogout}
                                                style={{
                                                    width: '100%', display: 'flex', alignItems: 'center', gap: '0.625rem',
                                                    padding: '0.625rem 0.75rem', borderRadius: '0.5rem',
                                                    fontSize: '0.875rem', color: '#ef4444', fontWeight: 500,
                                                    background: 'transparent', border: 'none', cursor: 'pointer',
                                                    fontFamily: 'inherit', transition: 'background 0.15s',
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <LogOut size={15} />
                                                Sign Out
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        /* Guest buttons */
                        <div style={{ display: 'flex', gap: '0.625rem', alignItems: 'center' }}>
                            <Link href="/login" style={{
                                padding: '0.5rem 1.125rem', borderRadius: '0.625rem',
                                fontSize: '0.9rem', fontWeight: 600, color: '#334155',
                                background: 'transparent', border: '1.5px solid #e2e8f0',
                                textDecoration: 'none', transition: 'all 0.2s',
                            }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = '#2563eb'; e.currentTarget.style.color = '#2563eb' }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#334155' }}
                            >
                                Sign In
                            </Link>
                            <Link href="/register" style={{
                                padding: '0.5rem 1.25rem', borderRadius: '0.625rem',
                                fontSize: '0.9rem', fontWeight: 600, color: '#fff',
                                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                                textDecoration: 'none', transition: 'all 0.2s',
                                boxShadow: '0 2px 10px rgba(37,99,235,0.3)',
                            }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.4)' }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 10px rgba(37,99,235,0.3)' }}
                            >
                                Get Started
                            </Link>
                        </div>
                    )}

                    {/* Mobile hamburger */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem', color: '#334155', display: 'none' }}
                        className="mobile-menu-btn"
                    >
                        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ background: '#fff', borderTop: '1px solid #f1f5f9', overflow: 'hidden' }}
                    >
                        <div className="page-container" style={{ paddingTop: '1rem', paddingBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                            {navLinks.map(({ href, label }) => (
                                <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                                    style={{
                                        padding: '0.75rem 1rem', borderRadius: '0.625rem',
                                        fontSize: '0.9375rem', fontWeight: 500, color: isActive(href) ? '#2563eb' : '#334155',
                                        background: isActive(href) ? '#eff6ff' : 'transparent', textDecoration: 'none',
                                    }}>{label}</Link>
                            ))}
                            {!isAuthenticated() && (
                                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                                    <Link href="/login" onClick={() => setMobileOpen(false)} className="btn btn-secondary" style={{ flex: 1, textAlign: 'center', textDecoration: 'none' }}>Sign In</Link>
                                    <Link href="/register" onClick={() => setMobileOpen(false)} className="btn btn-primary" style={{ flex: 1, textAlign: 'center', textDecoration: 'none' }}>Register</Link>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
        </header>
    )
}
