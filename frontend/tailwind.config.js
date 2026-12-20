/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefbf9',
          100: '#d0f5f0',
          200: '#a4ebe4',
          300: '#6dd9d1',
          400: '#38bfb8',
          500: '#18a29e',
          600: '#0d8483',
          700: '#0e6a6b',
          800: '#105557',
          900: '#0f4749',
        },
        sky2: {
          50: '#eef6ff',
          100: '#d9ecff',
          200: '#bcdeff',
          300: '#8ec8ff',
          400: '#59a8ff',
          500: '#3286f5',
          600: '#1e66e0',
          700: '#1b50b5',
        },
      },
      boxShadow: {
        soft: '0 4px 24px -8px rgba(15, 23, 42, 0.08)',
        lift: '0 12px 32px -12px rgba(15, 23, 42, 0.16)',
      },
      borderRadius: {
        '2xl': '1.1rem',
        '3xl': '1.6rem',
      },
    },
  },
  plugins: [],
}
