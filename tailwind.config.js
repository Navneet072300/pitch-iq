/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        neon: {
          green: '#00ff87',
          cyan: '#00d4ff',
          purple: '#7b2fff',
        },
        dark: {
          base: '#0a0a0f',
          card: '#0f0f1a',
          border: '#1a1a2e',
          surface: '#12121f',
        },
      },
      fontFamily: {
        bebas: ['"Bebas Neue"', 'cursive'],
        barlow: ['"Barlow Condensed"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      animation: {
        'pulse-neon': 'pulse-neon 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'spin-slow': 'spin 8s linear infinite',
        'slide-in': 'slide-in 0.5s ease-out forwards',
      },
      keyframes: {
        'pulse-neon': {
          '0%, 100%': { boxShadow: '0 0 5px #00ff87, 0 0 10px #00ff87, 0 0 20px #00ff87' },
          '50%': { boxShadow: '0 0 10px #00ff87, 0 0 20px #00ff87, 0 0 40px #00ff87' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'glow': {
          from: { textShadow: '0 0 5px #00ff87, 0 0 10px #00ff87' },
          to: { textShadow: '0 0 10px #00ff87, 0 0 20px #00ff87, 0 0 40px #00ff87' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
