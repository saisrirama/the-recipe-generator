/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'heading': ['Outfit', 'sans-serif'],
        'body': ['Manrope', 'sans-serif'],
      },
      colors: {
        sand: {
          50: '#FAF9F6',
          100: '#F4F1DE',
          200: '#E8E6D9',
        },
        sage: {
          50: '#F0F4F1',
          100: '#DCE5DD',
          500: '#588157',
          600: '#3A5A40',
          700: '#2D4732',
        },
        terracotta: {
          50: '#FDF6F4',
          500: '#E07A5F',
          600: '#D96C4E',
        },
        forest: {
          600: '#5C635A',
          700: '#2B2D26',
          800: '#242620',
          900: '#1D231F',
        },
      },
      boxShadow: {
        'sm': '0 2px 8px rgba(43, 45, 38, 0.04)',
        'md': '0 8px 24px rgba(43, 45, 38, 0.06)',
        'lg': '0 12px 32px rgba(43, 45, 38, 0.08)',
      },
    },
  },
  plugins: [],
}
