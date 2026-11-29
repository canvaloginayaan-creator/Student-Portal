import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', '"Plus Jakarta Sans"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // Strip blue tint from slate across the whole UI -> pure neutral zinc/carbon
        slate: colors.zinc,
        portal: {
          bg: 'var(--portal-bg)',
          sidebar: 'var(--portal-sidebar)',
          card: 'var(--portal-card)',
          cardHover: 'var(--portal-card-hover)',
          elevated: 'var(--portal-elevated)',
          border: 'var(--portal-border)',
          borderStrong: 'var(--portal-border-strong)',
          text: 'var(--portal-text)',
          muted: 'var(--portal-muted)',
          faint: 'var(--portal-faint)',
          accent: 'var(--portal-accent)',
          accentHover: 'var(--portal-accent-hover)',
          accentSoft: 'var(--portal-accent-soft)',
          accentBorder: 'var(--portal-accent-border)',
        },
      },
      boxShadow: {
        portal: 'var(--portal-shadow)',
        glow: '0 0 32px -8px rgba(255, 255, 255, 0.22)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};
