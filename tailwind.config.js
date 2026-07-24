/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      colors: {
        ink: '#0F1626',
        surface: '#F6F7FB',
        panel: '#FFFFFF',
        brand: {
          50: '#EEF1FF',
          100: '#DCE1FF',
          300: '#8C97F0',
          500: '#4453D8',
          600: '#3540B8',
          700: '#2A3291',
          900: '#181C57',
        },
        gold: {
          400: '#F0B429',
          500: '#DE9C0F',
        },
        leaf: '#1E9E6B',
        rust: '#D14343',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,22,38,0.04), 0 8px 24px -12px rgba(15,22,38,0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
