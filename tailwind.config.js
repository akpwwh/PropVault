/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF6EE',
        cream: '#F3ECDD',
        paper: '#FFFDF8',
        beige: '#E6DAC4',
        taupe: '#A39278',
        espresso: '#4A3728',
        chocolate: '#2B1D14',
        sage: '#7C8461',
        'sage-soft': '#E4E6D3',
        clay: '#A5573A',
        'clay-soft': '#F2DFD3',
        ochre: '#B8893B',
        'ochre-soft': '#F5E8C9',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '4px', md: '6px', lg: '8px' },
    },
  },
  plugins: [],
}
