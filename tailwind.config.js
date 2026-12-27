/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
    './src/app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F2F6F3',
          100: '#DFEAE2',
          200: '#BDD4C4',
          300: '#8FB59C',
          400: '#5F9173',
          500: '#3D6B55',
          600: '#2B4F3E',
          700: '#1F3A2E',
          800: '#162A21',
          900: '#0E1C16',
        },
        cream: {
          50: '#FDFBF8',
          100: '#FAF6F0',
          200: '#F4EDE3',
          300: '#EFE7DA',
          400: '#E5D9C5',
          500: '#D4C3A8',
        },
        charcoal: {
          50: '#F4F5F4',
          100: '#E3E5E3',
          200: '#C7CBC8',
          300: '#9BA29D',
          400: '#6F7771',
          500: '#555B56',
          600: '#3D423E',
          700: '#2A2E2B',
          800: '#1C1F1D',
          900: '#111311',
        },
        terracotta: {
          50: '#FDF4EE',
          100: '#FBE5D6',
          200: '#F5C7A8',
          300: '#EDA374',
          400: '#D97A40',
          500: '#C96A32',
          600: '#A95222',
          700: '#853E1A',
        },
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 20px 50px -20px rgba(22, 42, 33, 0.14)',
        soft: '0 10px 30px -12px rgba(22, 42, 33, 0.10)',
        card: '0 4px 20px -4px rgba(22, 42, 33, 0.08)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
