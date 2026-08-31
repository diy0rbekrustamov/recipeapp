/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        warm: {
          50: '#fdfbf7',
          100: '#f9f5ec',
          200: '#f2e8d5',
          300: '#e7d4b4',
          400: '#d7b78a',
          500: '#c59a63',
          600: '#b2804f',
          700: '#94653f',
          800: '#785137',
          900: '#63432f',
        },
        terracotta: {
          50: '#fdf5f3',
          100: '#fae7e3',
          200: '#f7d3cb',
          300: '#f0b3a5',
          400: '#e5856f',
          500: '#d85f43',
          600: '#c3472b',
          700: '#a33820',
          800: '#86311e',
          900: '#702d1e',
        }
      },
      boxShadow: {
        'soft': '0 4px 24px -2px rgba(120, 81, 55, 0.08), 0 2px 6px -1px rgba(120, 81, 55, 0.04)',
        'soft-lg': '0 12px 32px -4px rgba(120, 81, 55, 0.12), 0 4px 12px -2px rgba(120, 81, 55, 0.06)',
      }
    },
  },
  plugins: [],
};

