/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Emergency severity colors
        critical: {
          DEFAULT: '#DC2626',
          light: '#EF4444',
          dark: '#991B1B',
        },
        high: {
          DEFAULT: '#EA580C',
          light: '#F97316',
          dark: '#C2410C',
        },
        medium: {
          DEFAULT: '#F59E0B',
          light: '#FBBF24',
          dark: '#D97706',
        },
        low: {
          DEFAULT: '#10B981',
          light: '#34D399',
          dark: '#059669',
        },
        // Dark theme colors
        dark: {
          bg: '#0A0E27',
          surface: '#141B3D',
          card: '#1E2749',
          border: '#2D3A5F',
          text: '#E2E8F0',
          muted: '#94A3B8',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

// Made with Bob
