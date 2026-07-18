/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: '#00A3FF',
        primary: '#111827',
        secondary: '#6B7280',
      },
      maxWidth: {
        mobile: '32rem',
      },
    },
  },
  plugins: [],
}
