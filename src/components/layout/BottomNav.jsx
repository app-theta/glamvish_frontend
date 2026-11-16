'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useShell } from '@/context/ShellContext';
import { openSideCart } from '@/lib/ui';

/** The mobile bottom bar. */
export default function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  const { toggleSearch, toggleAccount } = useShell();
  const on = (path) => (pathname === path ? 'active' : undefined);

  return (
    <nav className="gv-bottom-nav" aria-label="Quick links">
      <ul>
        <li><Link href="/shop" className={on('/shop')}><i className="bi bi-grid"></i>Category</Link></li>
        <li><button type="button" data-search-toggle="" onClick={(e) => { e.preventDefault(); toggleSearch(); }}><i className="bi bi-search"></i>Search</button></li>
        <li><Link href="/" className={`home${pathname === '/' ? ' active' : ''}`}><i className="bi bi-house-door"></i>Home</Link></li>
        <li>
          <Link href="/cart" className={on('/cart')} data-open-cart="" onClick={(e) => { e.preventDefault(); openSideCart(); }}>
            <i className="bi bi-bag"></i><span className="count">{count}</span>Cart
          </Link>
        </li>
        <li><button type="button" data-account-toggle="" onClick={(e) => { e.preventDefault(); toggleAccount(); }}><i className="bi bi-person"></i>Account</button></li>
      </ul>
    </nav>
  );
}
