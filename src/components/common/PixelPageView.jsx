'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * The Pixel's own script counts the first page only; moving to another page inside the site does not
 * reload it, so each later page is counted here. (Clarity follows page changes by itself.)
 */
export default function PixelPageView() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (typeof window.fbq === 'function') window.fbq('track', 'PageView');
  }, [pathname]);

  return null;
}
