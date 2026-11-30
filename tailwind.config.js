/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        hand: ['Caveat', 'cursive'],
      },
      colors: {
        accent: 'var(--accent)',
        'ui-bg': 'var(--ui-bg)',
        'ui-fg': 'var(--ui-fg)',
        'ui-muted': 'var(--ui-muted)',
        'ui-border': 'var(--ui-border)',
      },
    },
  },
  plugins: [],
};
