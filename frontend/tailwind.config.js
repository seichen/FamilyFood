/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        primary: '#6B705C',
        secondary: '#B9B4C7',
        accent: '#F28482',
        neutral: '#FFFFFF',
        'dark-neutral': '#2C3E50',
      },
    },
  },
  plugins: [],
}
