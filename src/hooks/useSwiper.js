'use client';

import { useEffect } from 'react';

/**
 * Starts a Swiper (window.Swiper, the design's vendor copy) on `ref.current`, with the
 * prev / next buttons and pagination found inside `navRoot` (default: the swiper's parent).
 * Re-created when `deps` change (new slides).
 */
export function useSwiper(ref, options = {}, deps = []) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || !window.Swiper) return undefined;
    const root = options.navRoot?.current || el.parentElement;
    const { navRoot, thumbsRef, ...opts } = options;
    const prev = root?.querySelector(':scope > .gv-slider-prev') || el.querySelector('.gv-slider-prev');
    const next = root?.querySelector(':scope > .gv-slider-next') || el.querySelector('.gv-slider-next');
    const pag = el.querySelector('.swiper-pagination');
    // Swiper reads these blocks as objects - only pass the ones that exist
    const config = { ...opts };
    if (prev && next) config.navigation = { prevEl: prev, nextEl: next };
    if (pag) config.pagination = { el: pag, clickable: true };
    if (thumbsRef?.current?.swiper) config.thumbs = { swiper: thumbsRef.current.swiper };
    const swiper = new window.Swiper(el, config);
    return () => swiper.destroy(true, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
