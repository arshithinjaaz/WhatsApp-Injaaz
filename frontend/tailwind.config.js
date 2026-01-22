/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9f5',
          100: '#dcf2e6',
          200: '#bce5cd',
          300: '#8fd1ab',
          400: '#5ab583',
          500: '#1a7a4d',
          600: '#125435',
          700: '#0d3d24',
          800: '#0c3320',
          900: '#0a2a1b',
          950: '#051810',
        },
        sandal: {
          50: '#faf8f5',
          100: '#f5f0e8',
          200: '#eadfd1',
          300: '#dcc8b3',
          400: '#caab8f',
          500: '#b8906f',
          600: '#a77d5c',
          700: '#8b674d',
          800: '#735542',
          900: '#5f4738',
          950: '#32241c',
        },
        accent: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#f0abfc',
          400: '#e879f9',
          500: '#d946ef',
          600: '#c026d3',
          700: '#a21caf',
          800: '#86198f',
          900: '#701a75',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.04)',
        'medium': '0 4px 16px rgba(0, 0, 0, 0.08)',
        'large': '0 8px 24px rgba(0, 0, 0, 0.12)',
      },
    },
  },
  plugins: [],
}
