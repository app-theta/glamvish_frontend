import { Cormorant_Garamond, Jost, Noto_Sans_Bengali } from 'next/font/google';

// the design's two fonts, self-hosted by Next (no Google request, no layout shift);
// style.css reads them through --gv-font-body / --gv-font-head
const jost = Jost({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-jost', display: 'swap' });
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-cormorant', display: 'swap' });
// Bangla letters (Jost / Cormorant have none) - only downloaded when Bangla text is on the page
const bangla = Noto_Sans_Bengali({ subsets: ['bengali'], weight: ['400', '500', '600'], variable: '--font-bn', display: 'swap', preload: false });

/** The <html> className that turns the three font variables on (root layout and global-error). */
export const fontClass = `${jost.variable} ${cormorant.variable} ${bangla.variable}`;
