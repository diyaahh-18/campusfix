/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brutal: {
          cream: '#FDFBF7',
          ink: '#111111',
          yellow: '#FFDE59',
          coral: '#FF5757',
          mint: '#7ED957',
          sky: '#7CC6FE',
          lilac: '#C4B5FD',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Syne"', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        brutal: '4px 4px 0px #111111',
        'brutal-sm': '2px 2px 0px #111111',
        'brutal-lg': '6px 6px 0px #111111',
      },
    },
  },
  plugins: [],
};
