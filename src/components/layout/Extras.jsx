'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { anyDialogOpen, modal } from '@/lib/ui';
import { site, youtubeId } from '@/lib/site';

/** The YouTube modal (#videoModal): any button with data-bs-target="#videoModal" data-video="<id or url>". */
export function VideoModal() {
  const ref = useRef(null);
  const [src, setSrc] = useState('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const onShow = (e) => {
      const id = youtubeId(e.relatedTarget?.dataset?.video) || site.videoId;
      setSrc(`https://www.youtube.com/embed/${id}?autoplay=1&rel=0`);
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

/** The home page's offer popup - shows on every visit to the home page (after 2.5 s). */
export function PromoPopup() {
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
            <Link href="/shop" className="gv-promo-pop-img" tabIndex={-1} aria-hidden="true"><img src="/assets/images/brand/luchiana_brand_4.jpg" alt="" loading="lazy" /></Link>
            <div className="gv-promo-pop-body">
              <div className="gv-eyebrow">Limited offer</div>
              <h2 id="promoTitle" className="gv-promo-pop-title">Get 10% off your order</h2>
              <p>Use code <b className="gv-promo-code">GLAM10</b> at checkout.</p>
              <Link href="/shop" className="btn-gv btn-gv-dark">Shop now</Link>
              <button type="button" className="gv-promo-skip" data-bs-dismiss="modal">No thanks</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
