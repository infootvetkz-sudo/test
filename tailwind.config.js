/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Colors come from CSS variables in src/index.css and switch per mode via [data-mode].
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', surface2: 'var(--surface-2)', ink: 'var(--ink)', muted: 'var(--muted)', line: 'var(--line)',
        accent: 'var(--accent)', accentink: 'var(--accent-ink)', accentsoft: 'var(--accent-soft)', accent2: 'var(--accent-2)', pass: 'var(--pass)',
      },
    },
  },
  plugins: [],
};
