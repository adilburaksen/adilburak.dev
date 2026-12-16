/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'var(--text-primary)',
        muted: 'var(--text-muted)',
        subtle: 'var(--border-subtle)',
        signal: 'var(--signal)',
      },
    },
  },
  plugins: [],
}
