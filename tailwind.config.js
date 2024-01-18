/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        primary: '#bd884c',
        secondary: '#636363',
        dark: '#01050B',
        turquoise: '#28A6A6',
        green: '#1CAA7D',
        orange: '#EF5704',
        gold: '#988058',
        error: '#FB3A3A',
        accent: 'hsl(32, 46%, 52%)',
      },
      letterSpacing: {
        wide: '.04em',
        wider: '.08em',
      },
      boxShadow: {
        DEFAULT: '0px 1px 4px rgba(0, 0, 0, 0.14)',
      },
      screens: {
        '3xl': '2100px',
      },
      animation: {
        fadeIn: 'fadeIn 0.5s ease-out',
      },
      keyframes: (theme) => ({
        fadeIn: {
          '0%': { opacity: '0%' },
          '100%': { opacity: '100%' },
        },
      }),
    },
    fontFamily: {
      // sans: ['brandon_grotesque', 'sans-serif'],
      // serif: ['kepler_std', 'serif'],
    },
    container: {
      center: true,
      padding: {
        DEFAULT: '12px',
        md: '16px',
      },
      screens: {
        xl: '1352px',
        '2xl': '1352px',
      },
    },
  },
  plugins: [],
};

// Breakpoints
// sm: (min-width: 640px)
// md: (min-width: 768px)
// lg: (min-width: 1024px)
// xl: (min-width: 1352px)
// 2xl: (min-width: 1352px)
