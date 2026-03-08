'use client'

/**
 * PROVIDERS COMPONENT
 * --------------------
 * Wraps the app with all required context providers.
 * Must be a Client Component ('use client') because providers
 * use browser APIs (localStorage for theme, etc.)
 *
 * CDD Note: This is an Organism that handles global state setup.
 * We isolate providers here so the RootLayout can stay a Server Component.
 */

import { ThemeProvider } from 'next-themes'
import { Toaster } from 'react-hot-toast'

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        /**
         * ThemeProvider from next-themes handles:
         *  - Detecting system preference (light/dark)
         *  - Adding "dark" class to <html> element
         *  - Persisting the user's choice in localStorage
         */
        <ThemeProvider
            attribute="class"       // Uses the "dark" CSS class strategy
            defaultTheme="light"    // Default to light mode
            enableSystem            // Respect OS-level dark mode preference
        >
            {children}

            {/**
       * Toaster provides toast notifications (success/error/info)
       * react-hot-toast automatically positions these in the corner.
       * Used like: toast.success("Loan submitted!") anywhere in the app
       */}
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: 'white',
                        color: '#1e293b',
                        borderRadius: '12px',
                        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                        fontSize: '14px',
                        fontWeight: '500',
                    },
                    success: {
                        iconTheme: {
                            primary: '#4f46e5',
                            secondary: 'white',
                        },
                    },
                }}
            />
        </ThemeProvider>
    )
}
