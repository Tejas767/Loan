import type { Config } from 'tailwindcss'

// In Tailwind CSS v4, most configuration is done in CSS via @theme.
// This file is kept minimal — the design tokens are in globals.css.
const config: Config = {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    darkMode: 'class',
    theme: {
        extend: {},
    },
    plugins: [],
}

export default config
