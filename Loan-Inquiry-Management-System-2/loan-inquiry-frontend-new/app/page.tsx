'use client'

/**
 * LANDING PAGE — Navkar Finance
 * Premium Fintech SaaS Design
 * Light UI · Blue/Teal palette · Framer Motion scroll animations
 */

import Link from 'next/link'
import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  ArrowRight, Shield, Zap, TrendingUp, CheckCircle2,
  Home, Briefcase, GraduationCap, Car, Award, Users, Clock, Star,
  ChevronRight, Play
} from 'lucide-react'
import Navbar from '@/components/organisms/Navbar'

/* ── Reusable scroll-reveal wrapper ── */
function Reveal({
  children,
  delay = 0,
  direction = 'up',
}: {
  children: React.ReactNode
  delay?: number
  direction?: 'up' | 'left' | 'right' | 'none'
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  const offsets = { up: { y: 36 }, left: { x: -36 }, right: { x: 36 }, none: {} }
  const initial = { opacity: 0, ...offsets[direction] }
  const animate = inView ? { opacity: 1, y: 0, x: 0 } : initial

  return (
    <motion.div
      ref={ref}
      initial={initial}
      animate={animate}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const }}
    >
      {children}
    </motion.div>
  )
}

/* ── Data ── */
const FEATURES = [
  {
    icon: Zap,
    color: 'bg-blue-50 text-blue-600',
    title: 'Instant Decision',
    desc: 'AI-powered assessment delivers a loan decision within 24 hours. No weeks of waiting.',
  },
  {
    icon: Shield,
    color: 'bg-teal-50 text-teal-600',
    title: 'Bank-Grade Security',
    desc: 'Your data is encrypted with 256-bit security. JWT authentication and PAN verification included.',
  },
  {
    icon: TrendingUp,
    color: 'bg-violet-50 text-violet-600',
    title: 'Transparent Rates',
    desc: 'No hidden charges—ever. See all fees, interest rates, and charges before you commit.',
  },
]

const LOAN_TYPES = [
  { icon: Home, label: 'Home Loan', rate: '8.5%', color: '#2563eb' },
  { icon: Briefcase, label: 'Business Loan', rate: '10.5%', color: '#0d9488' },
  { icon: GraduationCap, label: 'Education Loan', rate: '8.0%', color: '#7c3aed' },
  { icon: Car, label: 'Car Loan', rate: '9.0%', color: '#db2777' },
]

const STEPS = [
  { n: '01', title: 'Create Account', desc: 'Register with email in under 2 minutes. Verify with OTP.' },
  { n: '02', title: 'Submit Application', desc: 'Fill our smart 3-step form with your financial details and upload documents.' },
  { n: '03', title: 'Get Approved', desc: 'Our team reviews your application and sends a decision by email within 24 hours.' },
]

const STATS = [
  { icon: Users, value: '10,000+', label: 'Happy Customers' },
  { icon: Award, value: '₹500Cr+', label: 'Loans Disbursed' },
  { icon: Clock, value: '24 hrs', label: 'Avg. Approval' },
  { icon: Star, value: '4.9 / 5', label: 'Customer Rating' },
]

const CHECKS = ['Zero hidden fees', '100% digital process', 'Dedicated support', 'Secure data handling']

/* ── Page ── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Navbar />

      {/* ================================================================
          HERO
          ================================================================ */}
      <section className="relative overflow-hidden bg-gradient-hero pt-28 pb-24 lg:pt-36 lg:pb-32" style={{ background: 'linear-gradient(160deg, #eff6ff 0%, #f0fdfa 60%, #fff 100%)' }}>
        {/* Decorative blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)' }} />
          <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(13,148,136,0.08) 0%, transparent 70%)' }} />
        </div>

        <div className="page-container relative">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* LEFT — copy */}
            <div>
              {/* Pill */}
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="section-label"
                style={{ display: 'inline-flex' }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#2563eb', display: 'inline-block', animation: 'pulse-ring 1.5s ease-out infinite' }} />
                India's Trusted Loan Platform
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] as const }}
                style={{
                  fontFamily: 'Manrope, system-ui, sans-serif',
                  fontSize: 'clamp(2.5rem, 5vw, 3.75rem)',
                  fontWeight: 800,
                  lineHeight: 1.1,
                  letterSpacing: '-0.03em',
                  color: '#0f172a',
                  marginTop: '0.75rem',
                }}
              >
                Smart Loans for{' '}
                <span className="text-gradient">
                  Your Future
                </span>
              </motion.h1>

              {/* Sub */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] as const }}
                style={{ marginTop: '1.25rem', fontSize: '1.0625rem', color: '#475569', lineHeight: 1.75, maxWidth: '520px' }}
              >
                Apply for Home, Business, Personal, or Education loans with Navkar Finance.
                Fast decisions. Transparent rates. Completely digital.
              </motion.p>

              {/* Trust checks */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.33 }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', marginTop: '1.75rem' }}
              >
                {CHECKS.map(c => (
                  <span key={c} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: '#334155', fontWeight: 500 }}>
                    <CheckCircle2 size={16} style={{ color: '#14b8a6', flexShrink: 0 }} />
                    {c}
                  </span>
                ))}
              </motion.div>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.44 }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', marginTop: '2.25rem' }}
              >
                <Link href="/register" className="btn btn-primary btn-lg">
                  Apply for a Loan <ArrowRight size={18} />
                </Link>
                <Link href="/login" className="btn btn-secondary btn-lg">
                  Sign In to Dashboard
                </Link>
              </motion.div>
            </div>

            {/* RIGHT — dashboard card illustration */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] as const }}
              className="animate-float"
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem', filter: 'drop-shadow(0 24px 48px rgba(37,99,235,0.12))' }}
            >
              {/* Main card */}
              <div style={{ background: '#fff', borderRadius: '1.25rem', padding: '1.75rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 32px rgba(15,23,42,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Loan Application</p>
                    <p style={{ fontSize: '1.875rem', fontWeight: 800, color: '#0f172a', fontFamily: 'Manrope, sans-serif', marginTop: '0.25rem' }}>₹12,50,000</p>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.125rem' }}>Home Loan · 20 years tenure</p>
                  </div>
                  <span style={{ background: '#d1fae5', color: '#065f46', fontSize: '0.6875rem', fontWeight: 700, padding: '0.3rem 0.8rem', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    ✓ Approved
                  </span>
                </div>
                {/* Progress bar */}
                <div style={{ background: '#f1f5f9', borderRadius: '99px', height: '6px', marginBottom: '1rem' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '72%' }}
                    transition={{ duration: 1.2, delay: 0.8 }}
                    style={{ background: 'linear-gradient(90deg, #2563eb, #14b8a6)', height: '100%', borderRadius: '99px' }}
                  />
                </div>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Disbursement in progress · 72% complete</p>
              </div>

              {/* 2 mini stat cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                {[
                  { label: 'Monthly EMI', value: '₹9,320', color: '#2563eb', bg: '#eff6ff' },
                  { label: 'Interest Rate', value: '8.5% p.a.', color: '#0d9488', bg: '#f0fdfa' },
                ].map(c => (
                  <div key={c.label} style={{ background: c.bg, borderRadius: '0.875rem', padding: '1rem 1.25rem', border: '1px solid ' + (c.color === '#2563eb' ? '#bfdbfe' : '#99f6e4') }}>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{c.label}</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 800, color: c.color, fontFamily: 'Manrope, sans-serif', marginTop: '0.25rem' }}>{c.value}</p>
                  </div>
                ))}
              </div>

              {/* Status timeline */}
              <div style={{ background: '#fff', borderRadius: '1rem', padding: '1.25rem 1.5rem', border: '1px solid #e2e8f0' }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#334155', marginBottom: '0.875rem' }}>Application Progress</p>
                {[
                  { step: 'Application Submitted', done: true },
                  { step: 'Documents Verified', done: true },
                  { step: 'Loan Approved', done: true },
                  { step: 'Disbursement', done: false },
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: i < 3 ? '0.625rem' : 0 }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      background: s.done ? '#2563eb' : '#e2e8f0',
                    }}>
                      {s.done && <CheckCircle2 size={12} style={{ color: '#fff' }} />}
                    </div>
                    <span style={{ fontSize: '0.8125rem', color: s.done ? '#0f172a' : '#94a3b8', fontWeight: s.done ? 500 : 400 }}>{s.step}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================
          STATS STRIP
          ================================================================ */}
      <section style={{ borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', background: '#fff' }}>
        <div className="page-container" style={{ paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '2rem' }}>
            {STATS.map(({ icon: Icon, value, label }, i) => (
              <Reveal key={label} delay={i * 0.08}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '0.625rem', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
                    <Icon size={20} style={{ color: '#2563eb' }} />
                  </div>
                  <p style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', fontFamily: 'Manrope, sans-serif' }}>{value}</p>
                  <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>{label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          FEATURES
          ================================================================ */}
      <section style={{ paddingTop: '6rem', paddingBottom: '6rem', background: '#f8fafc' }}>
        <div className="page-container">
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
              <div className="section-label" style={{ display: 'inline-flex' }}>Why Navkar Finance</div>
              <h2 className="section-heading" style={{ marginTop: '0.5rem' }}>Built for people, not banks</h2>
              <p className="section-subtext" style={{ margin: '1rem auto 0' }}>
                We've rethought the loan process from scratch so you get speed, clarity, and confidence.
              </p>
            </div>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {FEATURES.map(({ icon: Icon, color, title, desc }, i) => (
              <Reveal key={title} delay={i * 0.12}>
                <div className="card" style={{ padding: '2rem', height: '100%' }}>
                  <div style={{ width: 52, height: 52, borderRadius: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}
                    className={color}>
                    <Icon size={24} />
                  </div>
                  <h3 style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.125rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.625rem' }}>
                    {title}
                  </h3>
                  <p style={{ fontSize: '0.9375rem', color: '#64748b', lineHeight: 1.7 }}>{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          LOAN TYPES
          ================================================================ */}
      <section style={{ paddingTop: '6rem', paddingBottom: '6rem', background: '#fff' }}>
        <div className="page-container">
          <Reveal>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', marginBottom: '3rem' }}>
              <div>
                <div className="section-label" style={{ display: 'inline-flex' }}>Loan Products</div>
                <h2 className="section-heading" style={{ marginTop: '0.5rem' }}>A loan for every goal</h2>
              </div>
              <Link href="/register" className="btn btn-secondary" style={{ flexShrink: 0 }}>
                See all products <ChevronRight size={16} />
              </Link>
            </div>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.25rem' }}>
            {LOAN_TYPES.map(({ icon: Icon, label, rate, color }, i) => (
              <Reveal key={label} delay={i * 0.1}>
                <Link href="/register" style={{ display: 'block' }}>
                  <div
                    className="card"
                    style={{ padding: '1.75rem', cursor: 'pointer', borderTop: `3px solid ${color}` }}
                  >
                    <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.125rem' }}>
                      <Icon size={22} style={{ color }} />
                    </div>
                    <h3 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '1.0625rem', color: '#0f172a' }}>{label}</h3>
                    <p style={{ fontSize: '0.8125rem', color: '#64748b', marginTop: '0.375rem' }}>Starting from</p>
                    <p style={{ fontSize: '1.375rem', fontWeight: 800, color, fontFamily: 'Manrope, sans-serif', marginTop: '0.25rem' }}>{rate} <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#64748b' }}>p.a.</span></p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color, fontSize: '0.8125rem', fontWeight: 600, marginTop: '1rem' }}>
                      Apply now <ArrowRight size={14} />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          HOW IT WORKS
          ================================================================ */}
      <section style={{ paddingTop: '6rem', paddingBottom: '6rem', background: '#f8fafc' }}>
        <div className="page-container">
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <div className="section-label" style={{ display: 'inline-flex' }}>Process</div>
              <h2 className="section-heading" style={{ marginTop: '0.5rem' }}>Three simple steps</h2>
              <p className="section-subtext" style={{ margin: '1rem auto 0' }}>
                From application to approval — it's simpler than you think.
              </p>
            </div>
          </Reveal>

          <div style={{ position: 'relative' }}>
            {/* Connecting dashed line */}
            <div style={{
              position: 'absolute', top: 28, left: '16.5%', right: '16.5%',
              height: '2px',
              backgroundImage: 'repeating-linear-gradient(90deg, #2563eb 0, #2563eb 8px, transparent 8px, transparent 16px)',
              opacity: 0.25,
              display: 'none',
            }} className="connector-line" />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem' }}>
              {STEPS.map(({ n, title, desc }, i) => (
                <Reveal key={n} delay={i * 0.18} direction="up">
                  <div style={{ position: 'relative', textAlign: 'center', padding: '0 1rem' }}>
                    {/* Number bubble */}
                    <div style={{
                      width: 56, height: 56, borderRadius: '50%', margin: '0 auto 1.5rem',
                      background: 'linear-gradient(135deg, #2563eb, #0d9488)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
                    }}>
                      <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.125rem', fontFamily: 'Manrope, sans-serif' }}>{n}</span>
                    </div>
                    <h3 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '1.125rem', color: '#0f172a', marginBottom: '0.625rem' }}>{title}</h3>
                    <p style={{ fontSize: '0.9375rem', color: '#64748b', lineHeight: 1.7 }}>{desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          CTA BANNER
          ================================================================ */}
      <section style={{ paddingTop: '6rem', paddingBottom: '6rem', background: '#fff' }}>
        <div className="page-container">
          <Reveal>
            <div style={{
              background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #0d9488 100%)',
              borderRadius: '1.5rem',
              padding: 'clamp(2.5rem, 5vw, 4.5rem)',
              position: 'relative',
              overflow: 'hidden',
              textAlign: 'center',
            }}>
              {/* Decoration circles */}
              <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '220px', height: '220px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
              <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: '280px', height: '280px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

              <div style={{ position: 'relative' }}>
                <h2 style={{ fontFamily: 'Manrope, sans-serif', fontSize: 'clamp(1.875rem, 4vw, 2.75rem)', fontWeight: 800, color: '#fff', letterSpacing: '-0.025em', marginBottom: '1rem' }}>
                  Ready to get started?
                </h2>
                <p style={{ fontSize: '1.0625rem', color: 'rgba(255,255,255,0.8)', marginBottom: '2.25rem' }}>
                  Join 10,000+ customers who've simplified their loan journey with Navkar Finance.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link href="/register" style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    background: '#fff', color: '#1e40af',
                    padding: '0.875rem 2rem', borderRadius: '0.75rem',
                    fontWeight: 700, fontSize: '0.9375rem', fontFamily: 'Manrope, sans-serif',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    textDecoration: 'none',
                  }}>
                    Create Free Account <ArrowRight size={17} />
                  </Link>
                  <Link href="/login" style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    background: 'rgba(255,255,255,0.12)', color: '#fff',
                    padding: '0.875rem 2rem', borderRadius: '0.75rem',
                    fontWeight: 600, fontSize: '0.9375rem',
                    border: '1.5px solid rgba(255,255,255,0.3)',
                    transition: 'background 0.2s',
                    textDecoration: 'none',
                  }}>
                    Sign In
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================================================================
          FOOTER
          ================================================================ */}
      <footer style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0', padding: '2.5rem 0' }}>
        <div className="page-container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div style={{ width: 32, height: 32, borderRadius: '0.5rem', background: 'linear-gradient(135deg, #2563eb, #0d9488)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 800, fontSize: '0.875rem', fontFamily: 'Manrope, sans-serif' }}>N</span>
            </div>
            <span style={{ fontWeight: 700, color: '#0f172a', fontFamily: 'Manrope, sans-serif' }}>Navkar Finance</span>
          </div>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>© 2025 Navkar Finance. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            {['Privacy', 'Terms', 'Contact'].map(l => (
              <a key={l} href="#" style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 500, transition: 'color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#2563eb')}
                onMouseLeave={e => (e.currentTarget.style.color = '#64748b')}>
                {l}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
