'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { modal } from '@/lib/ui';

const QuickViewContext = createContext(null);

/** The product shown in the quick view modal (#quickView). */
export function QuickViewProvider({ children }) {
  const [product, setProduct] = useState(null);

  const open = useCallback((p) => {
    setProduct(p);
    // the modal paints the new product first, then shows
    requestAnimationFrame(() => modal('quickView')?.show());
  }, []);

  const value = useMemo(() => ({ product, open }), [product, open]);
  return <QuickViewContext.Provider value={value}>{children}</QuickViewContext.Provider>;
}

export function useQuickView() {
  const ctx = useContext(QuickViewContext);
  if (!ctx) throw new Error('useQuickView must be used inside QuickViewProvider');
  return ctx;
}
