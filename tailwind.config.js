/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Unbounded"', '"Onest"', 'system-ui', 'sans-serif'],
        sans: ['"Onest"', 'system-ui', '-apple-system', 'sans-serif'],
        cormorant: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        playfair: ['"Playfair Display"', 'Georgia', 'serif'],
        manrope: ['"Manrope"', '"Onest"', 'system-ui', 'sans-serif'],
        alegreya: ['"Alegreya"', 'Georgia', 'serif'],
        golos: ['"Golos Text"', '"Onest"', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#04050a',
        nebula: '#0a0d18',
      },
    },
  },
  plugins: [],
};
