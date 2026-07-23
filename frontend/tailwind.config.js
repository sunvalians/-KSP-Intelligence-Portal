/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ksp-bg': '#050A0F',
        'ksp-surface': '#0D1117',
        'ksp-card': '#161B22',
        'ksp-border': '#30363D',
        'ksp-cyan': '#00BCD4',
        'ksp-cyan-dark': '#0097A7',
        'ksp-danger': '#FF5252',
        'ksp-warning': '#FF9800',
        'ksp-success': '#4CAF50',
        'ksp-text': '#E6EDF3',
        'ksp-muted': '#8B949E',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'Courier New', 'monospace'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s infinite',
        'bounce-slow': 'bounce 2.5s infinite',
        'wave': 'waveform 1.2s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', filter: 'drop-shadow(0 0 2px rgba(0, 188, 212, 0.4))' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 10px rgba(0, 188, 212, 0.8))' },
        },
        waveform: {
          '0%, 100%': { height: '10px' },
          '50%': { height: '50px' }
        }
      }
    },
  },
  plugins: [],
}
