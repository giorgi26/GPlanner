/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#10b981',
                    soft: '#d1fae5',
                },
                secondary: {
                    DEFAULT: '#6366f1',
                    soft: '#e0e7ff',
                },
                pastel: {
                    purple: { bg: '#f3e8ff', text: '#7e22ce' },
                    blue: { bg: '#e0f2fe', text: '#0369a1' },
                    green: { bg: '#dcfce7', text: '#15803d' },
                    orange: { bg: '#ffedd5', text: '#c2410c' },
                    pink: { bg: '#fce7f3', text: '#be185d' },
                }
            },
            fontFamily: {
                outfit: ['Outfit', 'sans-serif'],
            },
            boxShadow: {
                'premium': '0 10px 40px rgba(0, 0, 0, 0.05)',
                'card': '0 4px 12px rgba(0, 0, 0, 0.04)',
            }
        },
    },
    plugins: [],
}
