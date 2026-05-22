/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#e6f7fa',
          100: '#b3e8f4',
          200: '#80d9ee',
          300: '#4dcae8',
          400: '#26bbe2',
          500: '#00A8C6', // primary brand
          600: '#008fa8',
          700: '#007589',
          800: '#005c6b',
          900: '#00424d',
        },
        dark: {
          100: '#6b7280',
          200: '#4b5563',
          300: '#333333', // primary text
          400: '#1f2937',
          500: '#111827',
        },
        surface: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.06)',
        modal: '0 20px 60px rgba(0,0,0,0.15)',
        lg: '0 4px 16px rgba(0,0,0,0.1)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
}
