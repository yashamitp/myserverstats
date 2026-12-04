/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Semantic Design System Tokens (CSS Variable driven for Light & Dark modes)
        canvas: 'rgb(var(--bg-canvas) / <alpha-value>)',
        surface: 'rgb(var(--bg-surface) / <alpha-value>)',
        subtle: 'rgb(var(--bg-subtle) / <alpha-value>)',
        muted: 'rgb(var(--bg-muted) / <alpha-value>)',
        fg: {
          DEFAULT: 'rgb(var(--text-primary) / <alpha-value>)',
          secondary: 'rgb(var(--text-secondary) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'rgb(var(--border-default) / <alpha-value>)',
          strong: 'rgb(var(--border-strong) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'rgb(var(--primary) / <alpha-value>)',
          fg: 'rgb(var(--primary-fg) / <alpha-value>)',
        },
        signal: {
          DEFAULT: 'rgb(var(--accent-signal) / <alpha-value>)',
          fg: 'rgb(var(--accent-signal-fg) / <alpha-value>)',
        },

        // Backward-compatible semantic mappings for incremental migration
        dark: {
          950: 'rgb(var(--bg-canvas) / <alpha-value>)',
          900: 'rgb(var(--bg-canvas) / <alpha-value>)',
          850: 'rgb(var(--bg-surface) / <alpha-value>)',
          800: 'rgb(var(--bg-subtle) / <alpha-value>)',
          750: 'rgb(var(--bg-muted) / <alpha-value>)',
          700: 'rgb(var(--bg-muted) / <alpha-value>)',
          600: 'rgb(var(--border-strong) / <alpha-value>)',
          500: 'rgb(var(--text-muted) / <alpha-value>)',
        },
        brand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          900: '#064E3B',
        },
        accent: {
          cyan: '#0EA5E9',
          emerald: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
          violet: '#6366F1'
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'surface': '0 1px 2px 0 rgb(0 0 0 / 0.04)',
        'elevated': '0 4px 12px -2px rgb(0 0 0 / 0.08), 0 1px 3px 0 rgb(0 0 0 / 0.04)',
        'popover': '0 10px 30px -5px rgb(0 0 0 / 0.14), 0 2px 6px -1px rgb(0 0 0 / 0.06)',
      }
    },
  },
  plugins: [],
}
