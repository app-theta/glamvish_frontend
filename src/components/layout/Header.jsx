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

export const PAGES = [
  ['Our Team', '/team'], ['FAQ', '/faq'], ['Track Order', '/track-order'], ['Blog', '/blog'],
  ['Login', '/login'], ['Register', '/register'], ['Cart', '/cart'], ['Checkout', '/checkout'],
];

export const catHref = (c) => `/shop?category=${encodeURIComponent(c.slug || c.id)}`;
export const brandHref = (b) => `/shop?brand=${encodeURIComponent(b.slug || b.id)}`;

/** Top-level category of a slug ("skincare"), or a fallback link. */
const catBySlug = (cats, slug) => cats.find((c) => c.slug === slug);

export default function Header({ megaProducts = [] }) {
  const pathname = usePathname();
  const { info, categories, brands, attributes, features } = useBusiness();
  // the first attribute group (e.g. Capacity) under the brands, as in the design
  const attrGroup = attributes?.[0];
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
  // sub-categories by their parent's id, in the admin's order
  const subCats = categories.reduce((acc, c) => {
    if (c.parent_id) (acc[c.parent_id] ||= []).push(c);
    return acc;
  }, {});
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
            {/* admin > Categories: each main category with its sub-categories */}
            <div className="gv-mega">
              {topCats.length ? (
                <div className="row">
                  {topCats.map((c) => (
                    <div className="col-4" key={c.id}>
                      <h6><Link href={catHref(c)}>{c.name}</Link></h6>
                      <ul>
                        {(subCats[c.id] || []).map((s) => <li key={s.id}><Link href={catHref(s)}>{s.name}</Link></li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : <p className="gv-nodata">No data found</p>}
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
                  {attrGroup?.values?.length ? (
                    <>
                      <h6>{attrGroup.name}</h6>
                      <ul className="mb-0">{attrGroup.values.map((v) => <li key={v.id}><Link href={`/shop?attr=${v.id}`}>{v.name}</Link></li>)}</ul>
                    </>
                  ) : null}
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
          {features.product_reels ? <li><Link href="/reels" className={active('/reels')}>Reels</Link></li> : null}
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
