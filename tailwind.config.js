/** @type {import('tailwindcss').Config} */
export default {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        shell: 'var(--bg-shell)',
        sidebar: 'var(--bg-sidebar)',
        surface: {
          DEFAULT: 'var(--bg-card)',
          elevated: 'var(--bg-card-elevated)',
          subtle: 'var(--bg-subtle)',
          control: 'var(--bg-control)',
          hover: 'var(--bg-hover)',
          callout: 'var(--bg-callout)',
        },
        divider: {
          DEFAULT: 'var(--border-divider)',
          grid: 'var(--border-grid)',
        },
        ink: {
          DEFAULT: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        lavender: {
          DEFAULT: '#DECAFF',
          soft: '#EFE6FF',
          tint: '#F3E8FF',
          ink: '#3B0764',
        },
      },
      fontFamily: {
        display: [
          '"OGARANYA"',
          '"Instrument Sans"',
          'sans-serif',
        ],
        sans: [
          '"Instrument Sans"',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          '"Instrument Sans"',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
