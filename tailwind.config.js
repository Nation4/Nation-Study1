/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#071610',
          900: '#0D281E',
          800: '#1B4332',
          700: '#245540',
          600: '#2D6A4F',
          500: '#40916C',
          100: '#D8F3DC',
          50: '#F2F8F4',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
