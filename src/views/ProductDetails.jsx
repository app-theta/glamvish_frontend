'use client';

import Link from 'next/link';
import { Fragment, useRef, useState } from 'react';
import { reviews as reviewsApi } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { useProductActions } from '@/hooks/useProductActions';
import { useSwiper } from '@/hooks/useSwiper';
import ProductCard from '@/components/product/ProductCard';
import QtyInput from '@/components/product/QtyInput';
import VariantPicker, { firstVariant, variantStock } from '@/components/product/VariantPicker';
import { youtubeId } from '@/lib/site';
import { niceDate, fullName } from '@/utils/format';
import { absoluteClient, shareLinks } from '@/utils/share';
import { inStock, priceParts, productBadges, productBarcodes, productImage, productUrl, stars } from '@/utils/product';

function Gallery({ p, badges }) {
  const main = useRef(null);
  const thumbs = useRef(null);
  const video = youtubeId(p.has_reel_video ? p.reel_video_url : null);
  const images = (p.images?.length ? p.images : [productImage(p)]).filter(Boolean);
  // thumbs first, so the main slider can link to it
  useSwiper(thumbs, { slidesPerView: 4, spaceBetween: 0, watchSlidesProgress: true }, [p.id]);
  useSwiper(main, { speed: 600, spaceBetween: 0, thumbsRef: thumbs }, [p.id]);

  return (
    <div className="gv-pd-gallery">
      <div className="gv-badges">
        <div className="left">{badges.left.map((b) => <span className="gv-badge" key={b}>{b}</span>)}</div>
        {badges.featured ? <span className="gv-badge feat">Featured</span> : null}
      </div>
      <div className="swiper gv-pd-main" ref={main}>
        <div className="swiper-wrapper">
          {images.map((src, i) => (
            <div className="swiper-slide" key={src + i}>
              <div className="gv-pd-img"><img src={src} alt={i === 0 ? p.name : `${p.name} — image ${i + 1}`} data-ph="" {...(i ? { loading: 'lazy' } : { fetchPriority: 'high' })} /></div>
            </div>
          ))}
          {video ? (
            <div className="swiper-slide">
              <div className="gv-pd-img gv-pd-video">
                <img src={`https://img.youtube.com/vi/${video}/hqdefault.jpg`} alt="Video poster" loading="lazy" data-ph="" />
                <button className="gv-play" data-bs-toggle="modal" data-bs-target="#videoModal" data-video={video} aria-label="Play video"><i className="bi bi-play-fill"></i></button>
              </div>
            </div>
          ) : null}
        </div>
        <button className="gv-slider-nav gv-slider-prev" aria-label="Previous"><i className="bi bi-chevron-left"></i></button>
        <button className="gv-slider-nav gv-slider-next" aria-label="Next"><i className="bi bi-chevron-right"></i></button>
      </div>
      <div className="swiper gv-pd-thumbs" ref={thumbs}>
        <div className="swiper-wrapper">
          {images.map((src, i) => (
            <div className="swiper-slide" key={src + i}>
              <div className="gv-pd-thumb"><img src={src} alt={`${p.name} thumbnail ${i + 1}`} loading="lazy" data-ph="" /></div>
            </div>
          ))}
          {video ? (
            <div className="swiper-slide">
              <div className="gv-pd-thumb is-video"><img src={`https://img.youtube.com/vi/${video}/hqdefault.jpg`} alt="Video" loading="lazy" data-ph="" /><span><i className="bi bi-play-fill"></i></span></div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ReviewForm({ p }) {
  const toast = useToast();
  const { customer } = useAuth();
  const [rating, setRating] = useState('');
  const [text, setText] = useState('');
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); toast('Please add a rating and your review'); return; }
    setBusy(true);
    try {
      await reviewsApi.store({ product_id: p.id, rating: Number(rating), review: text });
      setRating(''); setText(''); setValidated(false);
      e.target.reset();
      toast('Thanks! Your review is awaiting approval.');
    } catch (err) {
      const parsed = parseApiError(err);
      toast(parsed.status === 401 ? 'Please sign in to write a review' : parsed.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={`gv-comment-form gv-review-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
      <div className="gv-rating-row"><span>Your rating *</span>
        <div className="gv-rating">
          {[5, 4, 3, 2, 1].map((n) => (
            <Fragment key={n}>
              <input type="radio" name="rating" id={`rate${n}`} value={n} required onChange={(e) => setRating(e.target.value)} />
              <label htmlFor={`rate${n}`} aria-label={`${n} stars`}><i className="bi bi-star-fill"></i></label>
            </Fragment>
          ))}
        </div>
      </div>
      <textarea rows="7" placeholder="Your review *" required aria-label="Your review" className="mt-2" value={text} onChange={(e) => setText(e.target.value)}></textarea>
      <input className="mt-2" placeholder="Name *" required aria-label="Name" defaultValue={fullName(customer)} />
      <input className="mt-2" type="email" placeholder="Email *" required aria-label="Email" defaultValue={customer?.email || ''} />
      <label className="gv-check small my-3"><input type="checkbox" /> Save my name, email, and website in this browser for the next time I comment.</label>
      <button type="submit" className="btn-gv w-100" disabled={busy}>Submit</button>
    </form>
  );
}

export default function ProductDetails({ product: p }) {
  const { currencySymbol, features } = useBusiness();
  const { addToCart, toggleWish } = useProductActions();
  const wish = useWishlist();
  const barcodes = productBarcodes(p);
  // only a variant product has options to pick; the first one in stock is picked to start with
  const isVariant = p.product_type === 'Variant' && barcodes.length > 0;
  const [barcode, setBarcode] = useState(() => (isVariant ? firstVariant(barcodes) : barcodes[0] || null));
  const [qty, setQty] = useState(1);
  const badges = productBadges(p);
  const price = priceParts(p, currencySymbol, isVariant ? barcode : undefined);
  const oos = isVariant ? variantStock(barcode) <= 0 : !inStock(p);
  // what is left of the picked variant (or the whole product); Infinity = the API sent no stock
  const stock = isVariant ? variantStock(barcode) : p.total_stock_qty === undefined ? Infinity : Number(p.total_stock_qty || 0);
  const reviews = Array.isArray(p.reviews) ? p.reviews : [];
  const share = shareLinks(absoluteClient(productUrl(p)), p.name, productImage(p));
  const related = Array.isArray(p.related_products) ? p.related_products : [];
  // "Additional information": brand, category, the attributes by group ({ name, values[] }), then the specification
  const attrs = [
    ['Brand', p.brand?.name],
    ['Category', p.category?.name],
    ...(Array.isArray(p.attributes) ? p.attributes.map((a) => (Array.isArray(a) ? a : [a.name, (a.values || []).join(', ')])) : []),
  ].filter(([, v]) => v);
  // the specification table the admin fills (Product > Specification): [{ name, value }]
  const spec = (Array.isArray(p.specification) ? p.specification : []).filter((r) => r?.value);

  return (
    <>
      <main className="gv-container pb-5">
        <div className="gv-pd" data-id={p.id}>
          <Gallery p={p} badges={badges} />

          <div className="gv-pd-info">
            <h1 className="gv-pd-title">{p.name}</h1>
            {p.short_description ? <p className="gv-pd-short">{p.short_description}</p> : null}
            <div className="gv-pd-price">{price.old ? <del>{price.old}</del> : null}{price.text}</div>
            {isVariant ? <VariantPicker product={p} barcodes={barcodes} barcode={barcode} onPick={(b) => { setBarcode(b); setQty(1); }} /> : null}
            {oos ? (
              <div className="gv-pd-stock is-out"><i className="bi bi-x-circle"></i> <span>Out of stock</span></div>
            ) : Number.isFinite(stock) ? (
              <div className="gv-pd-stock"><i className="bi bi-check-circle"></i> <span>In stock</span>: <b>{parseFloat(stock.toFixed(2))}</b></div>
            ) : null}
            <div className="gv-qty-box">
              <QtyInput value={qty} onChange={setQty} stepLabels max={stock} />
              <button type="button" className="btn-gv btn-gv-dark flex-grow-1" disabled={oos} onClick={() => addToCart(p, Math.min(Math.max(1, Number(qty) || 1), Math.max(1, Math.floor(stock))), barcode)}>
                {oos ? 'Out of stock' : 'Add to cart'}
              </button>
            </div>
            {features.user_wishlist ? (
              <button type="button" className={`gv-pd-wish${wish.has(p.id) ? ' on' : ''}`} onClick={() => toggleWish(p)}>
                <i className={`bi bi-heart${wish.has(p.id) ? '-fill' : ''}`}></i> <span>{wish.has(p.id) ? 'Remove from wishlist' : 'Add to wishlist'}</span>
              </button>
            ) : null}
            <div className="gv-meta">
              <div>SKU: <span>{p.sku}</span></div>
              {p.category ? <div>Category: <Link href={`/shop?category=${p.category.slug || p.category.id}`}>{p.category.name}</Link></div> : null}
              {p.tags?.length ? (
                <div>Tags: {p.tags.map((t, i) => <Fragment key={t}>{i ? ', ' : ''}<Link href={`/shop?q=${encodeURIComponent(t)}`}>{t}</Link></Fragment>)}</div>
              ) : null}
            </div>
            <div className="gv-share">SHARE{' '}
              <a href={share.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i className="bi bi-facebook"></i></a>
              <a href={share.x} target="_blank" rel="noopener noreferrer" aria-label="X"><i className="bi bi-twitter-x"></i></a>
              <a href={share.pinterest} target="_blank" rel="noopener noreferrer" aria-label="Pinterest"><i className="bi bi-pinterest"></i></a>
              <a href={share.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i className="bi bi-whatsapp"></i></a>
            </div>
          </div>

          <div className="gv-pd-tabs">
            {/* aria-selected / tabindex as Bootstrap sets them on load, so the server HTML already matches */}
            <ul className="nav gv-pd-nav" role="tablist">
              <li><button className="active" data-bs-toggle="tab" data-bs-target="#tabDesc" type="button" role="tab" aria-selected="true">Description</button></li>
              <li><button data-bs-toggle="tab" data-bs-target="#tabInfo" type="button" role="tab" aria-selected="false" tabIndex={-1}>Additional information</button></li>
              <li><button data-bs-toggle="tab" data-bs-target="#tabReviews" type="button" role="tab" aria-selected="false" tabIndex={-1}>Reviews({Number(p.total_reviews || reviews.length)})</button></li>
            </ul>
            <div className="tab-content">
              <div className="tab-pane fade show active" id="tabDesc" role="tabpanel"
                dangerouslySetInnerHTML={{ __html: p.long_description || `<p>${p.short_description || ''}</p>` }} />
              <div className="tab-pane fade" id="tabInfo" role="tabpanel">
                <table className="gv-pd-attrs">
                  <tbody>
                    {attrs.map(([k, v]) => <tr key={k}><th>{k}:</th><td>{v}</td></tr>)}
                    {spec.map((r, i) => (r.name
                      ? <tr key={`spec-${i}`}><th>{r.name}:</th><td>{r.value}</td></tr>
                      : <tr key={`spec-${i}`}><td colSpan={2}>{r.value}</td></tr>))}
                  </tbody>
                </table>
              </div>
              <div className="tab-pane fade" id="tabReviews" role="tabpanel">
                {reviews.length ? (
                  <ul className="gv-review-list">
                    {reviews.map((r) => {
                      const s = stars(r.rating);
                      return (
                        <li key={r.id}>
                          <div className="gv-review-head">
                            <b>{fullName(r.customer) || 'Customer'}</b>
                            <span className="gv-stars">{s.full}{s.empty ? <span style={{ opacity: '.3' }}>{s.empty}</span> : null}</span>
                            <small>{niceDate(r.created_at)}</small>
                          </div>
                          <p>{r.review}</p>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                <h3 className="gv-pd-review-title">{reviews.length ? 'Add a review' : `Be the first to review “${p.name}”`}</h3>
                <ReviewForm p={p} />
              </div>
            </div>
          </div>
        </div>
      </main>

      {related.length ? (
        <section className="gv-section pt-4">
          <div className="gv-container">
            <h2 className="gv-title text-center mb-5">Related products</h2>
            <div className="gv-related">{related.slice(0, 4).map((r) => <ProductCard key={r.id} product={r} />)}</div>
          </div>
        </section>
      ) : null}
    </>
  );
}
