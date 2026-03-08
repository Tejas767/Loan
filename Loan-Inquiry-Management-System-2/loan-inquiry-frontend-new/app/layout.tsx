/**
 * ROOT LAYOUT
 * -----------
 * The outermost layout that wraps the ENTIRE application.
 * Every page in Next.js App Router renders inside this component.
 *
 * CDD Note: This is a Template-level component in Atomic Design.
 * It provides:
 *  - Dark mode support via ThemeProvider
 *  - Toast notifications system (visible on every page)
 *  - Google Fonts loading
 */

import type { Metadata } from 'next'
import './globals.css'
import Providers from './providers'

// SEO Metadata - shows in browser tab and Google search results
export const metadata: Metadata = {
  title: {
    template: '%s | Navkar Finance',
    default: 'Navkar Finance - Loan Inquiry Management',
  },
  description: 'Apply for Home, Personal, Business, or Education Loans with Navkar Finance. Fast approval, transparent rates, and secure processing.',
  keywords: ['loan', 'finance', 'home loan', 'personal loan', 'navkar finance', 'loan inquiry'],
  openGraph: {
    title: 'Navkar Finance',
    description: 'Apply for loans with fast approval and transparent rates.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Fonts - Plus Jakarta Sans */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {/* Providers wraps everything that needs context (theme, toasts) */}
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
