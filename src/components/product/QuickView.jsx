'use client';

import { useEffect, useState } from 'react';
import { useBusiness } from '@/context/BusinessContext';
import { useQuickView } from '@/context/QuickViewContext';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { modal, openSideCart } from '@/lib/ui';
import { absoluteClient, shareLinks } from '@/utils/share';
import { inStock, priceParts, productBadges, productImage, productUrl } from '@/utils/product';
import QtyInput from './QtyInput';

/** The quick view modal (#quickView) for the product picked on a card. */
export default function QuickView() {
  const { product: p } = useQuickView();
  const { currencySymbol, features } = useBusiness();
  const wish = useWishlist();
  const cart = useCart();
  const [qty, setQty] = useState(1);

  useEffect(() => { setQty(1); }, [p]);

  const oos = p ? !inStock(p) : false;
  const badges = p ? productBadges(p) : { left: [], featured: false };
  const price = p ? priceParts(p, currencySymbol) : null;
  const wished = p ? wish.has(p.id) : false;
  const share = p ? shareLinks(absoluteClient(productUrl(p)), p.name, productImage(p)) : null;

  const add = () => {
    if (!p) return;
    cart.add(p, Math.max(1, Number(qty) || 1));
    const el = document.getElementById('quickView');
    el?.addEventListener('hidden.bs.modal', () => (features.open_cart ? openSideCart() : null), { once: true });
    modal('quickView')?.hide();
  };

  return (
    <div className="modal fade gv-qv" id="quickView" tabIndex={-1} aria-hidden="true" aria-label="Quick view">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="row g-0">
            <div className="col-md-6">
              <div className="gv-qv-media">
                {p ? (
                  <>
                    <div className="gv-badges">
                      <div className="left">{badges.left.map((b) => <span className="gv-badge" key={b}>{b}</span>)}</div>
                      {badges.featured ? <span className="gv-badge feat">Featured</span> : null}
                    </div>
                    <img src={productImage(p)} alt={p.name} data-ph="" />
                  </>
                ) : null}
              </div>
            </div>
            <div className="col-md-6">
              <div className="gv-qv-info">
                <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                <h3>{p?.name}</h3>
                <p className="text-muted">{p?.short_description}</p>
                <div className="gv-price fs-4 mt-4">{price?.old ? <del>{price.old}</del> : null}{price?.text}</div>
                <div className="gv-qty-box">
                  <QtyInput value={qty} onChange={setQty} />
                  <button type="button" className="btn-gv btn-gv-dark flex-grow-1" disabled={oos} onClick={add}>{oos ? 'Out of stock' : 'Add to cart'}</button>
                </div>
                {features.user_wishlist && p ? (
                  <button type="button" className="btn p-0 mb-4" style={{ fontSize: '12px', letterSpacing: '.12em', textTransform: 'uppercase', fontWeight: '600' }}
                    onClick={() => wish.toggle(p)}>
                    <i className={`bi bi-heart${wished ? '-fill' : ''}`} style={{ color: 'var(--gv-primary-dark)' }}></i> {wished ? 'Remove from wishlist' : 'Add to wishlist'}
                  </button>
                ) : null}
                <div className="gv-meta">
                  <div>SKU: <span>{p?.sku}</span></div>
                  <div>Category: <span>{p?.category?.name}</span></div>
                  <div>Tag: <span>{p?.tags?.[0] || p?.category?.name || 'Beauty'}</span></div>
                </div>
                <div className="gv-share">SHARE {share ? (
                  <>
                    <a href={share.facebook} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook"><i className="bi bi-facebook"></i></a>
                    <a href={share.x} target="_blank" rel="noopener noreferrer" aria-label="Share on X"><i className="bi bi-twitter-x"></i></a>
                    <a href={share.pinterest} target="_blank" rel="noopener noreferrer" aria-label="Share on Pinterest"><i className="bi bi-pinterest"></i></a>
                    <a href={share.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp"><i className="bi bi-whatsapp"></i></a>
                  </>
                ) : null}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
