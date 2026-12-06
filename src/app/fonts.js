import localFont from 'next/font/local';

/* The design's fonts, kept in this project (src/app/fonts) and served by Next from the site itself:
   a build needs no internet (some hosting blocks fonts.googleapis.com) and visitors make no Google
   request. Same files Google Fonts serves - variable fonts, one file per family for all weights.
   style.css reads them through --gv-font-body / --gv-font-head. */

// Jost (body text) - latin
const jost = localFont({
  src: './fonts/jost-latin.woff2',
  weight: '300 600',
  variable: '--font-jost',
  display: 'swap',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});

// Cormorant Garamond (headings) - latin
const cormorant = localFont({
  src: './fonts/cormorant-garamond-latin.woff2',
  weight: '500 700',
  variable: '--font-cormorant',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});

// Bangla letters (Jost / Cormorant have none) - its unicode-range means it is only downloaded when
// Bangla text is on the page
const bangla = localFont({
  src: './fonts/noto-sans-bengali.woff2',
  weight: '400 600',
  variable: '--font-bn',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0951-0952, U+0964-0965, U+0980-09FE, U+1CD0, U+1CD2, U+1CD5-1CD6, U+1CD8, U+1CE1, U+1CEA, U+1CED, U+1CF2, U+1CF5-1CF7, U+200C-200D, U+20B9, U+25CC, U+A8F1, U+11DF0-11DF1' }],
});

/** The <html> className that turns the three font variables on (root layout and global-error). */
export const fontClass = `${jost.variable} ${cormorant.variable} ${bangla.variable}`;
