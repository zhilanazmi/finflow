/** @type {import('tailwindcss').Config} */
// FinFlow design tokens: Mint Money identity (emerald primary, lime accent,
// coral expense). Legacy names map to the new hues; semantic aliases below
// are preferred for new code. Values live as CSS variables in index.css
// so dark mode only redefines the variables.
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: token('cream'),
        surface: token('surface'),
        'surface-soft': token('surface-soft'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        sand: token('sand'),
        mustard: token('mustard'),
        'mustard-soft': token('mustard-soft'),
        olive: token('olive'),
        'olive-soft': token('olive-soft'),
        'olive-deep': token('olive-deep'),
        teal: token('teal'),
        'teal-soft': token('teal-soft'),
        'teal-deep': token('teal-deep'),
        terracotta: token('terracotta'),
        'terracotta-soft': token('terracotta-soft'),
        'terracotta-deep': token('terracotta-deep'),
        rose: token('rose'),
        'rose-soft': token('rose-soft'),
        'rose-deep': token('rose-deep'),
        'slate-soft': token('slate-soft'),
        emerald: token('olive'),
        'emerald-soft': token('olive-soft'),
        'emerald-deep': token('olive-deep'),
        lime: token('mustard'),
        'lime-soft': token('mustard-soft'),
        coral: token('terracotta'),
        'coral-soft': token('terracotta-soft'),
        'coral-deep': token('terracotta-deep'),
        onbright: token('onbright'),
        panel: token('panel'),
        'on-panel': token('on-panel'),
        'on-panel-muted': token('on-panel-muted'),
        'on-panel-expense': token('on-panel-expense'),
      },
      borderRadius: {
        card: '1.75rem',
        panel: '2rem',
      },
      boxShadow: {
        soft: '0 16px 40px -16px rgb(var(--shadow-color) / 0.22)',
        'soft-sm': '0 8px 24px -12px rgb(var(--shadow-color) / 0.20)',
        'soft-lg': '0 24px 56px -20px rgb(var(--shadow-color) / 0.28)',
      },
      fontFamily: {
        sans: [
          'Inter', 'ui-sans-system', 'system-ui', '-apple-system', 'Segoe UI',
          'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
