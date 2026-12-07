/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: v('canvas'),
        surface: { DEFAULT: v('surface'), 2: v('surface-2') },
        console: v('console'),
        line: v('line'),
        ink: { DEFAULT: v('ink'), soft: v('ink-soft'), faint: v('ink-faint') },
        brand: {
          50: v('brand-50'),
          100: v('brand-100'),
          200: v('brand-200'),
          400: '#8B6CFF',
          500: '#6D4AFF',
          600: v('brand-600'),
          700: v('brand-700'),
        },
        healthy: { DEFAULT: v('healthy'), soft: v('healthy-soft') },
        risk: { DEFAULT: v('risk'), soft: v('risk-soft') },
        critical: { DEFAULT: v('critical'), soft: v('critical-soft') },
      },
      borderRadius: { card: '12px' },
      boxShadow: {
        card: '0 1px 2px rgb(0 0 0 / 0.04), 0 4px 16px rgb(0 0 0 / 0.04)',
        pop: '0 12px 32px rgb(0 0 0 / 0.18)',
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
