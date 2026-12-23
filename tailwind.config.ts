import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: 'rgb(var(--brand-primary-rgb, 14 59 46) / <alpha-value>)',
        'brand-soft': 'rgb(var(--brand-primary-rgb, 14 59 46) / 0.08)',
        'brand-deep': '#07251B',
        gold: 'rgb(var(--brand-gold-rgb, 201 154 59) / <alpha-value>)',
        'gold-soft': '#F7EEDB',
        mountain: 'rgb(var(--brand-mountain-rgb, 45 93 124) / <alpha-value>)',
        ivory: 'rgb(var(--brand-ivory-rgb, 135 206 235) / <alpha-value>)',
        snow: '#FCFDFC'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif']
      },
      boxShadow: {
        luxury: '0 24px 60px -24px rgba(14, 59, 46, 0.24)',
        card: '0 12px 36px -16px rgba(15, 40, 32, 0.16)',
        gold: '0 14px 38px -14px rgba(201, 154, 59, 0.45)'
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem'
      },
      keyframes: {
        kenburns: {
          '0%': { transform: 'scale(1) translate3d(0, 0, 0)' },
          '100%': { transform: 'scale(1.09) translate3d(-1.5%, -1%, 0)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' }
        }
      },
      animation: {
        kenburns: 'kenburns 12s ease-out forwards',
        shimmer: 'shimmer 2.2s linear infinite',
        floatSlow: 'floatSlow 5s ease-in-out infinite',
        marquee: 'marquee 32s linear infinite'
      }
    }
  },
  plugins: []
};

export default config;
