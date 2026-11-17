'use client';

import Link from 'next/link';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/product/ProductCard';

/* ---------- wishlist ---------- */
export function Wishlist() {
  const wish = useWishlist();
  const toast = useToast();
  const remove = (p) => { wish.toggle(p); toast('Removed from wishlist'); };

  return (
    <>
      <div className="gv-box">
        <div className="gv-dash-head mb-0">
          <h2 className="gv-dash-title">Saved items</h2>
          <span className="text-muted small"><span>{wish.count}</span> products in your wishlist</span>
        </div>
      </div>
      <div className={`gv-shop-grid${wish.count ? '' : ' d-none'}`}>
        {wish.items.map((p) => <ProductCard key={p.id} product={p} onRemove={remove} />)}
      </div>
      <div className={`gv-box gv-empty${wish.count ? ' d-none' : ''}`}>
        <i className="bi bi-heart"></i>
        <h3 className="gv-title mt-3 mb-3" style={{ fontSize: '28px' }}>Your wishlist is empty</h3>
        <p className="text-muted mb-4">Tap the heart on any product to save it here for later.</p>
        <Link href="/shop" className="btn-gv btn-gv-dark">Continue shopping</Link>
      </div>
    </>
  );
}
