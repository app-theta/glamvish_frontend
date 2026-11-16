'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { useSwiper } from '@/hooks/useSwiper';
import { longDate } from '@/utils/format';


/** "Our latest News" - the latest blog posts in the design's card slider (.gv-news-slider). */
export default function NewsSlider({ blogs = [] }) {
  const ref = useRef(null);
  const wrap = useRef(null);
  useSwiper(ref, {
    navRoot: wrap,
    slidesPerView: 1.15, spaceBetween: 16, speed: 700,
    breakpoints: { 576: { slidesPerView: 2, spaceBetween: 24 }, 992: { slidesPerView: 3, spaceBetween: 40 } },
  }, [blogs]);

  return (
    <div className="gv-news-slider gv-slider-wrap" ref={wrap}>
      <div className="swiper" ref={ref}>
        <div className="swiper-wrapper">
          {blogs.map((b) => (
            <div className="swiper-slide" key={b.id}>
              <article className="gv-news-card">
                <Link href={`/blog/${b.slug}`} className="gv-img-box"><img src={b.thumbnail} alt={b.title} loading="lazy" data-ph="" /></Link>
                <div className="gv-news-body"><small>{longDate(b.published_at)}</small>
                  <h3><Link href={`/blog/${b.slug}`}>{b.title}</Link></h3>
                  <p>{b.excerpt}</p><Link href={`/blog/${b.slug}`} className="gv-more">Read more<span className="visually-hidden"> about {b.title}</span></Link>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
      <button className="gv-slider-nav gv-slider-prev" aria-label="Previous"><i className="bi bi-chevron-left"></i></button>
      <button className="gv-slider-nav gv-slider-next" aria-label="Next"><i className="bi bi-chevron-right"></i></button>
    </div>
  );
}

