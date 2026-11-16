'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useBusiness } from '@/context/BusinessContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { openSideCart } from '@/lib/ui';
import ProductCard from '@/components/product/ProductCard';
import HeaderSearch from './HeaderSearch';
import AccountMenu from './AccountMenu';
import { logoSrc } from '@/utils/images';

// the design's demo menu columns (every link goes to the shop)
const SHOP_LAYOUT = [
  ['3 Per Row'], ['4 Per Row'], ['With Sidebar'], ['Compact', 'Hot', '#d1352b'], ['2 Per Row (Mobile)'],
  ['Sidebar Cart', 'New', '#5aa469', '/cart'],
];
const PRODUCT_LAYOUT = ['Layout 1', 'Layout 2', 'Image Zoom', 'Video & Wide Tabs', 'Bought Together'];
const PRODUCT_TYPE = ['Simple Product', 'Grouped Product', 'Variable Product'];
const CAPACITY = ['30 mL', '40 mL', '50 mL'];

export const PAGES = [
  ['Our Team', '/team'], ['FAQ', '/faq'], ['Track Order', '/track-order'], ['Blog', '/blog'],
  ['Blog Details', '/blog/new-trends-in-2026'], ['Product Details', '/product/bodifying-shampoo'],
  ['Login', '/login'], ['Register', '/register'], ['Cart', '/cart'], ['Checkout', '/checkout'],
];

export const catHref = (c) => `/shop?category=${encodeURIComponent(c.slug || c.id)}`;
export const brandHref = (b) => `/shop?brand=${encodeURIComponent(b.slug || b.id)}`;

/** Top-level category of a slug ("skincare"), or a fallback link. */
const catBySlug = (cats, slug) => cats.find((c) => c.slug === slug);

export default function Header({ megaProducts = [] }) {
  const pathname = usePathname();
  const { info, categories, brands, features } = useBusiness();
  const { count } = useCart();
  const wish = useWishlist();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const active = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href)) ? 'active' : undefined;
  const topCats = categories.filter((c) => !c.parent_id);
  const skincare = catBySlug(categories, 'skincare');
  const beauty = catBySlug(categories, 'beauty');

  return (
    <header className={`gv-header${scrolled ? ' scrolled' : ''}`}>
      <div className="gv-container">
        <Link href="/" className="gv-logo">
          <img src={logoSrc(info)} alt={info?.name || 'Glamvish'} width={325} height={240} />
        </Link>
        <ul className="gv-nav">
          <li><Link href="/" className={active('/')}>Home</Link></li>
          <li>
            <Link href="/shop" className={active('/shop')}>Shop</Link>
            <div className="gv-mega">
              <div className="row">
                <div className="col-3">
                  <h6>Shop Layout</h6>
                  <ul>
                    {SHOP_LAYOUT.map(([label, tag, color, href]) => (
                      <li key={label}><Link href={href || '/shop'}>{label}{tag ? <span className="tag" style={{ background: color }}>{tag}</span> : null}</Link></li>
                    ))}
                  </ul>
                </div>
                <div className="col-3">
                  <h6>Product Layout</h6>
                  <ul>{PRODUCT_LAYOUT.map((l) => <li key={l}><Link href="/shop">{l}</Link></li>)}</ul>
                </div>
                <div className="col-3">
                  <h6>Product Type</h6>
                  <ul>{PRODUCT_TYPE.map((l) => <li key={l}><Link href="/shop">{l}</Link></li>)}</ul>
                  <h6>Pagination</h6>
                  <ul>
                    <li><Link href="/shop">Load More</Link></li>
                    <li><Link href="/shop">Infinity</Link></li>
                  </ul>
                </div>
                <div className="col-3">
                  <h6>Categories</h6>
                  <ul>{topCats.map((c) => <li key={c.id}><Link href={catHref(c)}>{c.name}</Link></li>)}</ul>
                </div>
              </div>
            </div>
          </li>
          <li className="has-drop">
            <a href="#" onClick={(e) => e.preventDefault()}>Collections</a>
            <ul className="gv-drop">
              <li><Link href={skincare ? catHref(skincare) : '/shop'}>Skincare <i className="bi bi-chevron-right"></i></Link>
                <ul className="gv-drop">
                  <li><Link href="/shop?q=Cleanser">Cleansers</Link></li>
                  <li><Link href="/shop?q=Serum">Serums</Link></li>
                  <li><Link href="/shop?q=Moisturizer">Moisturizers</Link></li>
                </ul>
              </li>
              <li><Link href={beauty ? catHref(beauty) : '/shop'}>Beauty <i className="bi bi-chevron-right"></i></Link>
                <ul className="gv-drop">
                  <li><Link href="/shop?q=Face">Face</Link></li>
                  <li><Link href="/shop?q=Eye">Eyes</Link></li>
                  <li><Link href="/shop?q=Lip">Lips</Link></li>
                </ul>
              </li>
              <li><Link href="/shop?sort=price_low">Special Offers</Link></li>
            </ul>
          </li>
          <li>
            <a href="#" onClick={(e) => e.preventDefault()}>Brands</a>
            <div className="gv-mega" style={{ padding: '0' }}>
              <div className="d-flex">
                <div style={{ padding: '34px', minWidth: '240px' }}>
                  <h6>Brands</h6>
                  <ul>{brands.map((b) => <li key={b.id}><Link href={brandHref(b)}>{b.name}</Link></li>)}</ul>
                  <h6>Capacity</h6>
                  <ul className="mb-0">{CAPACITY.map((c) => <li key={c}><Link href={`/shop?capacity=${encodeURIComponent(c)}`}>{c}</Link></li>)}</ul>
                </div>
                <div className="gv-mega-products flex-grow-1">
                  {megaProducts.slice(0, 3).map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </div>
            </div>
          </li>
          <li className="has-drop">
            <a href="#" onClick={(e) => e.preventDefault()}>Pages</a>
            <ul className="gv-drop">{PAGES.map(([l, h]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul>
          </li>
          <li><Link href="/blog" className={active('/blog')}>Blog</Link></li>
          <li><Link href="/contact" className={active('/contact')}>Contact</Link></li>
        </ul>
        <div className="gv-icons">
          <HeaderSearch />
          <AccountMenu />
          {features.user_wishlist ? (
            <Link href="/account/wishlist" className="gv-icon-btn gv-hide-sm" data-tip="Wishlist" aria-label="Wishlist">
              <i className="bi bi-heart"></i><span className="count">{wish.count}</span>
            </Link>
          ) : null}
          <Link href="/cart" className="gv-icon-btn" data-open-cart="" data-tip="Cart" aria-label="Cart" onClick={(e) => { e.preventDefault(); openSideCart(); }}>
            <i className="bi bi-bag"></i><span className="count">{count}</span>
          </Link>
          <button className="gv-burger" data-bs-toggle="offcanvas" data-bs-target="#mobileMenu" aria-label="Menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>
  );
}
