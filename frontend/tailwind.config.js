/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#edf7ff',
          100: '#d8ecff',
          500: '#1f7ae0',
          600: '#1666bf',
          700: '#12539b'
        },
        accent: '#1d4ed8'
      }
    }
  },
  plugins: []
};
