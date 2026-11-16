'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { closeAll } from '@/lib/ui';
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

  // a page change closes whatever was open (menu, side cart, quick view, drops)
  useEffect(() => {
    closeAll();
    close();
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
