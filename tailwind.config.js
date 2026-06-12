/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f7f4fa',
          100: '#eee9f5',
          200: '#dcd2eb',
          300: '#c0b0db',
          400: '#9e85c4',
          500: '#7c5ba6',
          600: '#452162', // #452162 theme primary
          700: '#3b1c53',
          800: '#321746',
          900: '#2a133b',
          950: '#1c0b29',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
