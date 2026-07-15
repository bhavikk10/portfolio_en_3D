/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'mind-cyan': '#00FFCC',
        'mind-blue': '#4488FF',
        'mind-red': '#FF4466',
        'mind-warm': '#FFF5E0',
        'mind-dark': '#000000',
        'mind-panel': 'rgba(0,0,0,0.8)',
      },
      fontFamily: {
        mono: ['Space Mono', 'monospace'],
        body: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
