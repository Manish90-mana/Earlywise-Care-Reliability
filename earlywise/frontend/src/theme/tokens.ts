/* Palette: white canvas, deep violet structure, sweet yellow highlights.
   Token names are kept from the first design so every page picks the new colours up:
   blue = violet, deep = dark violet, night = darkest violet, mint = pale yellow, yellow = sweet yellow. */
export const tokens = {
  colors: {
    ink: '#17123F',
    night: '#1B1470',
    muted: '#6A6788',
    paper: '#FFFFFF',
    mist: '#F6F4FB',
    white: '#FFFFFF',
    line: '#E7E4F1',
    blue: '#3424B5',
    blueDeep: '#221A82',
    lavender: '#EEEBFF',
    lilac: '#D2CBFF',
    coral: '#F2544B',
    yellow: '#FFC93D',
    mint: '#FFE488',
    slate: '#EFEDF7',
  },
  radius: { sm: '10px', md: '18px', lg: '26px', xl: '30px', '2xl': '36px', '3xl': '44px' },
  shadow: { soft: '0 24px 60px -22px rgba(27, 20, 112, 0.28)', lift: '0 12px 30px -14px rgba(27, 20, 112, 0.34)' },
};

export type TokenColor = keyof typeof tokens.colors;
