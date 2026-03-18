/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0A0F2C",
        card: "#141B3C",
        navbar: "#0D1235",
        gold: {
          DEFAULT: "#F5A623",
          hover: "#E09600"
        },
        urgent: {
          DEFAULT: "#EF4444",
          hover: "#DC2626"
        },
        amber: {
          DEFAULT: "#F59E0B",
          hover: "#D97706"
        },
        success: {
          DEFAULT: "#10B981",
          hover: "#059669"
        },
        teal: {
          DEFAULT: "#0D9488",
          hover: "#0F766E"
        },
        muted: "#94A3B8",
        border: "#1E2A5E"
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      }
    },
  },
  plugins: [],
}
