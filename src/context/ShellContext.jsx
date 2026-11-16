'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { offcanvas } from '@/lib/ui';

/* The header's two drop panels (search, account) - opened from the header, the mobile menu
   and the bottom nav alike. */

const ShellContext = createContext(null);

export function ShellProvider({ children }) {
  const [open, setOpen] = useState(null); // 'search' | 'account' | null

  const toggle = useCallback((which) => {
    offcanvas('mobileMenu')?.hide();
    setOpen((cur) => (cur === which ? null : which));
  }, []);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo(() => ({
    searchOpen: open === 'search',
    accountOpen: open === 'account',
    toggleSearch: () => toggle('search'),
    toggleAccount: () => toggle('account'),
    close,
  }), [open, toggle, close]);

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error('useShell must be used inside ShellProvider');
  return ctx;
}
