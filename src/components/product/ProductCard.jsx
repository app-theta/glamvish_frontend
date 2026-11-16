'use client';

import Link from 'next/link';
import { useBusiness } from '@/context/BusinessContext';
import { useProductActions } from '@/hooks/useProductActions';
import { inStock, priceParts, productBadges, productColours, productImage, productUrl, stars } from '@/utils/product';

/**
 * One product card (.gv-card), exactly the design's markup.
 * `onRemove` adds the wishlist page's Remove button.
 */
export default function ProductCard({ product: p, className = '', onRemove }) {
  const { currencySymbol } = useBusiness();
  const { addToCart, toggleWish, isWished, quickView, wishlistOn } = useProductActions();
  const url = productUrl(p);
  const badges = productBadges(p);
  const price = priceParts(p, currencySymbol);
  const oos = !inStock(p);
  const wished = isWished(p.id);
  const rating = Number(p.average_rating || 0);
  const s = stars(rating);
  const colours = productColours(p);

  return (
    <div className={`gv-card${className ? ` ${className}` : ''}`} data-id={p.id}>
      <div className="gv-badges">
        <div className="left">
          {badges.left.map((b) => <span className="gv-badge" key={b}>{b}</span>)}
        </div>
        {badges.featured ? <span className="gv-badge feat">Featured</span> : null}
      </div>
      <div className="gv-card-media">
        <Link href={url}><img src={productImage(p)} alt={p.name} loading="lazy" data-ph="" /></Link>
        {oos ? <span className="gv-oos">Out of stock</span> : null}
        <div className="gv-actions">
          <button type="button" aria-label="Quick view" onClick={() => quickView(p)}><i className="bi bi-eye"></i></button>
          {wishlistOn ? (
            <button type="button" aria-label="Wishlist" className={wished ? 'on' : undefined} onClick={() => toggleWish(p)}>
              <i className={`bi bi-heart${wished ? '-fill' : ''}`}></i>
            </button>
          ) : null}
        </div>
        {!oos ? <button type="button" className="gv-addcart" onClick={() => addToCart(p)}>+ Add to cart</button> : null}
      </div>
      <div className="gv-card-body">
        <h3 className="gv-card-title"><Link href={url}>{p.name}</Link></h3>
        {p.short_description ? <p className="gv-card-desc">{p.short_description}</p> : null}
        {rating > 0 ? <div className="gv-stars">{s.full}{s.empty ? <span style={{ opacity: '.3' }}>{s.empty}</span> : null}</div> : null}
        <div className="gv-price">{price.old ? <del>{price.old}</del> : null}{price.text}</div>
        {colours.length ? (
          <div className="gv-swatches">{colours.map((c) => <span key={c} style={{ background: c }}></span>)}</div>
        ) : null}
        {onRemove ? (
          <button type="button" className="gv-wish-remove" onClick={() => onRemove(p)}><i className="bi bi-trash3"></i>Remove</button>
        ) : null}
      </div>
    </div>
  );
}
