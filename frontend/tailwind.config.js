/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {},
  },
  // We rely on custom CSS (design tokens in index.css) rather than
  // Tailwind's utility palette — this config exists only so unused
  // Tailwind classes are purged from the build if referenced anywhere.
  plugins: [],
}
