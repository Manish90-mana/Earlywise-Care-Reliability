import { tokens } from './src/theme/tokens.ts';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: { ink: tokens.colors.ink, night: tokens.colors.night, muted: tokens.colors.muted, paper: tokens.colors.paper, mist: tokens.colors.mist, white: tokens.colors.white, line: tokens.colors.line, blue: tokens.colors.blue, deep: tokens.colors.blueDeep, lavender: tokens.colors.lavender, lilac: tokens.colors.lilac, coral: tokens.colors.coral, yellow: tokens.colors.yellow, mint: tokens.colors.mint, lime: tokens.colors.mint, slate: tokens.colors.slate },
      boxShadow: { soft: tokens.shadow.soft, lift: tokens.shadow.lift },
      borderRadius: tokens.radius,
      fontFamily: { sans: ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'], display: ['Bricolage Grotesque', 'Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      keyframes: {
        sweep: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(100%)' } },
        pulseRing: { '0%': { transform: 'scale(.9)', opacity: '.7' }, '100%': { transform: 'scale(1.9)', opacity: '0' } },
      },
      animation: { sweep: 'sweep 2.4s ease-in-out infinite', pulseRing: 'pulseRing 1.8s ease-out infinite' },
    },
  },
  plugins: [],
};
