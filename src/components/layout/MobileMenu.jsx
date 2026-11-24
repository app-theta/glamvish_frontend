'use client';

import Link from 'next/link';
import { useBusiness } from '@/context/BusinessContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useShell } from '@/context/ShellContext';
import { openSideCart } from '@/lib/ui';
import { openingHours, shortAddress } from '@/lib/site';
import { SocialLinks } from './Topbar';
import { brandHref, catHref } from './Header';

const M_PAGES = [
  ['Our Team', '/team'], ['FAQ', '/faq'], ['Track Order', '/track-order'],
  ['Login', '/login'], ['Register', '/register'], ['Cart', '/cart'], ['Checkout', '/checkout'],
];

function Sub({ id, label, children }) {
  return (
    <li>
      <button data-bs-toggle="collapse" data-bs-target={`#${id}`} aria-expanded="false">{label} <i className="bi bi-chevron-right"></i></button>
      <ul className="sub collapse" id={id}>{children}</ul>
    </li>
  );
}

export default function MobileMenu() {
  const { info, categories, brands, features } = useBusiness();
  const { count } = useCart();
  const wish = useWishlist();
  const { toggleSearch, toggleAccount } = useShell();
  const topCats = categories.filter((c) => !c.parent_id);
  const skincare = categories.find((c) => c.slug === 'skincare');
  const beauty = categories.find((c) => c.slug === 'beauty');

  return (
    <div className="offcanvas offcanvas-end gv-mobile-menu" tabIndex={-1} id="mobileMenu" aria-label="Menu">
      <div className="offcanvas-header justify-content-end pb-0">
        <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
      </div>
      <div className="offcanvas-body d-flex flex-column px-5">
        <ul className="gv-mnav">
          <li><Link href="/">Home <i className="bi bi-chevron-right" style={{ fontSize: '13px' }}></i></Link></li>
          <Sub id="mShop" label="Shop">
            <li><Link href="/shop">All Products</Link></li>
            {topCats.map((c) => <li key={c.id}><Link href={catHref(c)}>{c.name}</Link></li>)}
          </Sub>
          <Sub id="mCol" label="Collections">
            <li><Link href={skincare ? catHref(skincare) : '/shop'}>Skincare</Link></li>
            <li><Link href={beauty ? catHref(beauty) : '/shop'}>Beauty</Link></li>
            <li><Link href="/shop?sort=price_low">Special Offers</Link></li>
          </Sub>
          <Sub id="mBrand" label="Brands">
            {brands.slice(0, 4).map((b) => <li key={b.id}><Link href={brandHref(b)}>{b.name}</Link></li>)}
          </Sub>
          <Sub id="mPages" label="Pages">
            {M_PAGES.map(([l, h]) => <li key={h}><Link href={h}>{l}</Link></li>)}
          </Sub>
          {features.product_reels ? <li><Link href="/reels">Reels</Link></li> : null}
          <li><Link href="/blog">Blog</Link></li>
          <li><Link href="/contact">Contact</Link></li>
        </ul>
        <ul className="gv-minfo">
          {info?.phone ? <li><i className="bi bi-telephone"></i>{info.phone}</li> : null}
          {info?.email ? <li><i className="bi bi-envelope"></i>{info.email}</li> : null}
          {shortAddress(info) ? <li><i className="bi bi-geo-alt"></i>{shortAddress(info)}</li> : null}
          {openingHours(info) ? <li><i className="bi bi-clock"></i>{openingHours(info)}</li> : null}
        </ul>
        <div className="gv-msocial"><SocialLinks info={info} /></div>
        <div className="gv-micons mt-auto">
          <a href="#" data-search-toggle="" aria-label="Search" onClick={(e) => { e.preventDefault(); toggleSearch(); }}><i className="bi bi-search"></i></a>
          <a href="#" data-account-toggle="" aria-label="Account" onClick={(e) => { e.preventDefault(); toggleAccount(); }}><i className="bi bi-person"></i></a>
          {features.user_wishlist ? (
            <Link href="/account/wishlist" aria-label="Wishlist"><i className="bi bi-heart"></i><span className="count">{wish.count}</span></Link>
          ) : null}
          <Link href="/cart" data-open-cart="" aria-label="Cart" onClick={(e) => { e.preventDefault(); openSideCart(); }}>
            <i className="bi bi-bag"></i><span className="count">{count}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
