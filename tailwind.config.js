/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: '#07090F',
        sky: '#0F1B33',
        surface: '#11141F',
        input: '#0A0C12',
        gold: {
          light: '#F3D899',
          base: '#D4A143',
          deep: '#9E6E1F',
        },
        void: '#0B0D12',
        ink: {
          primary: '#F8F9FA',
          secondary: '#9CA3B2',
        },
        wa: '#25D366',
      },
      fontFamily: {
        display: ['Montserrat', 'sans-serif'],
        roman: ['Cinzel', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
