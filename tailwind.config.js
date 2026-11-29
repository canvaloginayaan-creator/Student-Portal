/** @type {import('tailwindcss').Config} */
const warmCarbonScale = {
  50: '#F6F3EC',
  100: '#EFEBE1',
  200: '#E5DEC9',
  300: '#D4CBB8',
  400: '#B0AAA0',
  500: '#7D786F',
  600: '#57534D',
  700: '#3A3733',
  800: '#22201E',
  900: '#141312',
  950: '#090908',
};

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
        // Warm eye-comfort cashmere/obsidian neutrals (eliminates cold blue glare)
        slate: warmCarbonScale,
        zinc: warmCarbonScale,
        silk: {
          50: '#FAF7F0',
          100: '#F3EFE6',
          200: '#EAE2D3',
          300: '#DDD2BE',
          400: '#C8B99E',
          900: '#0B0A09',
        },
        portal: {
          bg: 'var(--portal-bg)',
          sidebar: 'var(--portal-sidebar)',
          card: 'var(--portal-card)',
          cardHover: 'var(--portal-card-hover)',
          elevated: 'var(--portal-elevated)',
          secondary: 'var(--portal-secondary)',
          secondaryHover: 'var(--portal-secondary-hover)',
          secondaryInk: 'var(--portal-secondary-ink)',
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
        glow: '0 0 32px -8px rgba(234, 226, 211, 0.22)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};
