'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { clearStrayBackdrops, closeAll } from '@/lib/ui';
import { useShell } from '@/context/ShellContext';
import Topbar from './Topbar';
import Header from './Header';
import MobileMenu from './MobileMenu';
import Footer from './Footer';
import BottomNav from './BottomNav';
import SideCart from './SideCart';
import QuickView from '@/components/product/QuickView';
import { BackToTop, VideoModal } from './Extras';

/** The shell every page shares: top bar, header, menus, footer, side cart, quick view. */
export default function Layout({ megaProducts, children }) {
  const pathname = usePathname();
  const { close } = useShell();

  // a page change closes whatever was open (menu, side cart, quick view, drops) - and clears a backdrop
  // whose dialog went away with the last page, at once and again once the closing animations are done
  useEffect(() => {
    closeAll();
    close();
    clearStrayBackdrops();
    const t = setTimeout(clearStrayBackdrops, 450);
    return () => clearTimeout(t);
  }, [pathname, close]);

  return (
    <>
      <Topbar />
      <Header megaProducts={megaProducts} />
      <MobileMenu />
      {children}
      <Footer />
      <BottomNav />
      <SideCart />
      <QuickView />
      <VideoModal />
      <BackToTop />
    </>
  );
}
