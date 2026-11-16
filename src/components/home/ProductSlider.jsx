'use client';

import { useRef } from 'react';
import { useSwiper } from '@/hooks/useSwiper';
import ProductCard from '@/components/product/ProductCard';

/** The Discounts / Flash Sale card slider (.gv-slider-wrap), the design's Swiper settings. */
export default function ProductSlider({ id, products = [] }) {
  const ref = useRef(null);
  const wrap = useRef(null);
  useSwiper(ref, {
    navRoot: wrap,
    slidesPerView: 2, spaceBetween: 12, speed: 700, loop: products.length > 3,
    autoplay: { delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true },
    breakpoints: { 768: { slidesPerView: 2, spaceBetween: 30 }, 1200: { slidesPerView: 3, spaceBetween: 40 }, 1500: { slidesPerView: 3.3, spaceBetween: 40 } },
  }, [products]);

  return (
    <div className="gv-slider-wrap" id={id} ref={wrap}>
      <div className="swiper" ref={ref}>
        <div className="swiper-wrapper">
          {products.map((p) => (
            <div className="swiper-slide" key={p.id}><ProductCard product={p} /></div>
          ))}
        </div>
      </div>
      <button className="gv-slider-nav gv-slider-prev" aria-label="Previous"><i className="bi bi-chevron-left"></i></button>
      <button className="gv-slider-nav gv-slider-next" aria-label="Next"><i className="bi bi-chevron-right"></i></button>
    </div>
  );
}
