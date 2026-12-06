/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: '#F4F3F9',
        line: '#E7E5F0',
        ink: { DEFAULT: '#1B1830', soft: '#5B5772', faint: '#8F8BA6' },
        brand: {
          50: '#F3F0FF',
          100: '#E8E2FF',
          200: '#D2C6FF',
          400: '#8B6CFF',
          500: '#6D4AFF',
          600: '#5B36F0',
          700: '#4A28CC',
        },
        healthy: { DEFAULT: '#16A34A', soft: '#E8F7EE' },
        risk: { DEFAULT: '#D97706', soft: '#FEF3E2' },
        critical: { DEFAULT: '#DC2626', soft: '#FDECEC' },
      },
      borderRadius: { card: '12px' },
      boxShadow: {
        card: '0 1px 2px rgba(27,24,48,0.04), 0 4px 16px rgba(27,24,48,0.04)',
        pop: '0 12px 32px rgba(27,24,48,0.12)',
      },
      keyframes: {
        'fade-up': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
        'toast-in': { from: { opacity: 0, transform: 'translateX(24px)' }, to: { opacity: 1, transform: 'none' } },
        'bell-pulse': {
          '0%, 100%': { transform: 'scale(1)' },
          '30%': { transform: 'scale(1.25) rotate(-12deg)' },
          '60%': { transform: 'scale(1.1) rotate(8deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.35s ease-out both',
        'toast-in': 'toast-in 0.28s ease-out both',
        'bell-pulse': 'bell-pulse 0.7s ease-out 1',
      },
    },
  },
  plugins: [],
};
