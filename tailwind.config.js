/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#FFB300', dark: '#FF8F00' },
        ink: '#111111'
      }
    }
  },
  plugins: []
}
