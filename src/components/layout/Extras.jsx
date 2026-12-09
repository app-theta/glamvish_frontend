'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { anyDialogOpen, clearStrayBackdrops, modal } from '@/lib/ui';
import { youtubeId } from '@/lib/site';

/** The YouTube modal (#videoModal): any button with data-bs-target="#videoModal" data-video="<id or url>". */
export function VideoModal() {
  const ref = useRef(null);
  const [src, setSrc] = useState('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const onShow = (e) => {
      // only the button's own video (admin's link) - no demo video
      const id = youtubeId(e.relatedTarget?.dataset?.video);
      setSrc(id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : '');
    };
    const onHidden = () => setSrc('');
    el.addEventListener('show.bs.modal', onShow);
    el.addEventListener('hidden.bs.modal', onHidden);
    return () => {
      el.removeEventListener('show.bs.modal', onShow);
      el.removeEventListener('hidden.bs.modal', onHidden);
    };
  }, []);

  return (
    <div className="modal fade gv-video-modal" id="videoModal" tabIndex={-1} aria-hidden="true" aria-label="Video" ref={ref}>
      <div className="modal-dialog modal-dialog-centered modal-xl">
        <div className="modal-content">
          <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          <div className="ratio ratio-16x9">
            {src ? <iframe src={src} title="Glamvish brand video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen></iframe> : <div />}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const paint = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', paint, { passive: true });
    paint();
    return () => window.removeEventListener('scroll', paint);
  }, []);
  const up = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <button type="button" className={`gv-totop${show ? ' show' : ''}`} aria-label="Back to top" onClick={up}>
      <i className="bi bi-arrow-up"></i>
    </button>
  );
}

/** The home page's offer popup - shows on every visit to the home page (after 2.5 s).
    `offer` = business info's offer_popup { eyebrow, title, text, coupon_code, button_text, button_link, image }
    from the admin (Website Content > Offer Popup). No button link = "Shop now" to /shop;
    a link to another site (https://...) opens in a new window. */
export function PromoPopup({ offer = {} }) {
  const router = useRouter();
  const link = offer.button_link || '/shop';
  const label = offer.button_text || 'Shop now';
  const external = /^https?:\/\//i.test(link);
  // another site: a new window opens, the popup just closes behind it
  const goOut = () => modal('promoModal')?.hide();
  // the popup lives in the home page: close it properly (backdrop and all) before leaving for the page
  const goShop = (e) => {
    e.preventDefault();
    let gone = false;
    const go = () => { if (!gone) { gone = true; router.push(link); } };
    const el = document.getElementById('promoModal');
    if (!el?.classList.contains('show')) { go(); return; }
    el.addEventListener('hidden.bs.modal', go, { once: true });
    modal('promoModal')?.hide();
    // Bootstrap ignores a hide asked for while the popup is still opening - leave anyway
    // (the page change clears the backdrop)
    setTimeout(go, 700);
  };
  // leaving the home page any other way while it is open: no backdrop may stay behind
  useEffect(() => () => {
    const el = document.getElementById('promoModal');
    const inst = el && window.bootstrap?.Modal.getInstance(el);
    if (inst) { inst.hide(); inst.dispose(); }
    clearStrayBackdrops();
  }, []);

  useEffect(() => {
    // To show it only once a day later, uncomment the KEY / DAY lines and the setItem line:
    // const KEY = 'gv_promo_seen', DAY = 864e5;
    // if (Date.now() - (+localStorage.getItem(KEY) || 0) < DAY) return undefined;
    const t = setTimeout(() => {
      if (anyDialogOpen()) return; // never stack on another open dialog
      modal('promoModal')?.show();
      // localStorage.setItem(KEY, Date.now());
    }, 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="modal fade gv-promo-modal" id="promoModal" tabIndex={-1} aria-labelledby="promoTitle" aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <button type="button" className="btn-close gv-promo-close" data-bs-dismiss="modal" aria-label="Close"></button>
          <div className="gv-promo-pop">
            {/* only the admin's own picture and title */}
            {offer.image ? (
              external
                ? <a href={link} target="_blank" rel="noopener noreferrer" className="gv-promo-pop-img" tabIndex={-1} aria-hidden="true" onClick={goOut}><img src={offer.image} alt="" loading="lazy" /></a>
                : <Link href={link} className="gv-promo-pop-img" tabIndex={-1} aria-hidden="true" onClick={goShop}><img src={offer.image} alt="" loading="lazy" /></Link>
            ) : null}
            <div className="gv-promo-pop-body">
              {offer.eyebrow ? <div className="gv-eyebrow">{offer.eyebrow}</div> : null}
              {offer.title ? <h2 id="promoTitle" className="gv-promo-pop-title">{offer.title}</h2> : null}
              {offer.text ? <p>{offer.text}</p> : null}
              {offer.coupon_code ? <p>Use code <b className="gv-promo-code">{offer.coupon_code}</b> at checkout.</p> : null}
              {external
                ? <a href={link} target="_blank" rel="noopener noreferrer" className="btn-gv btn-gv-dark" onClick={goOut}>{label}</a>
                : <Link href={link} className="btn-gv btn-gv-dark" onClick={goShop}>{label}</Link>}
              <button type="button" className="gv-promo-skip" data-bs-dismiss="modal">No thanks</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
