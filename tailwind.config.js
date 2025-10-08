/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{ts,tsx,jsx,js}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef9ff',
          100: '#d9f0ff',
          200: '#b5e2ff',
          300: '#83d1ff',
          400: '#45b8ff',
          500: '#149dff',
          600: '#007be4',
          700: '#0061b7',
          800: '#024f91',
          900: '#063f72'
        }
      }
    }
  },
  plugins: []
};
