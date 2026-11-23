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
          light: 'var(--color-primary-light, #60a5fa)',
          DEFAULT: 'var(--color-primary, #2563eb)',
          dark: 'var(--color-primary-dark, #1d4ed8)',
        },
        secondary: {
          light: 'var(--color-secondary-light, #a78bfa)',
          DEFAULT: 'var(--color-secondary, #7c3aed)',
          dark: 'var(--color-secondary-dark, #6d28d9)',
        },
        success: {
          DEFAULT: 'var(--color-success, #22c55e)',
        },
        warning: {
          DEFAULT: 'var(--color-warning, #f59e0b)',
        },
        danger: {
          DEFAULT: 'var(--color-danger, #ef4444)',
        },
        background: 'var(--color-background, #f8fafc)',
        surface: 'var(--color-surface, #ffffff)',
        muted: 'var(--color-muted, #f1f5f9)',
        border: 'var(--color-border, #e2e8f0)',
      },
      fontSize: {
        'fs-xs': 'var(--fs-xs, clamp(0.75rem, 0.7rem + 0.25vw, 0.8125rem))',
        'fs-sm': 'var(--fs-sm, clamp(0.875rem, 0.82rem + 0.27vw, 0.9375rem))',
        'fs-base': 'var(--fs-base, clamp(1rem, 0.95rem + 0.25vw, 1.0625rem))',
        'fs-lg': 'var(--fs-lg, clamp(1.125rem, 1.05rem + 0.38vw, 1.25rem))',
        'fs-xl': 'var(--fs-xl, clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem))',
        'fs-2xl': 'var(--fs-2xl, clamp(1.5rem, 1.35rem + 0.75vw, 1.875rem))',
        'fs-3xl': 'var(--fs-3xl, clamp(1.875rem, 1.65rem + 1.1vw, 2.25rem))',
        'fs-4xl': 'var(--fs-4xl, clamp(2.25rem, 1.95rem + 1.5vw, 2.75rem))',
        'fs-5xl': 'var(--fs-5xl, clamp(2.75rem, 2.35rem + 2.0vw, 3.5rem))',
      },
    },
  },
  plugins: [],
}
