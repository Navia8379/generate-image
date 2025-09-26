/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          dark: '#1a1a2e',
          purple: '#8b5cf6',
          pink: '#ec4899',
        },
        glass: {
          dark: 'rgba(0, 0, 0, 0.3)',
        }
      },
      backgroundImage: {
        'gradient-purple': 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
        'gradient-purple-hover': 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
      },
      backdropBlur: {
        'glass': '10px',
      }
    },
  },
  plugins: [],
}

