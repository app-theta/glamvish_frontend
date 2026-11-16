'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSwiper } from '@/hooks/useSwiper';
import { useToast } from '@/context/ToastContext';
import { longDate } from '@/utils/format';
import { blogHref } from '@/utils/blog';

/** The image slider of a gallery post (.gv-gallery). */
export function BlogGallery({ images = [], alt, className = '', pagination = false, date }) {
  const ref = useRef(null);
  const wrap = useRef(null);
  useSwiper(ref, { navRoot: wrap, loop: images.length > 1, speed: 700, autoplay: { delay: 4500, disableOnInteraction: false } }, [images.join()]);
  return (
    <div className={`gv-gallery ${className}`.trim()} ref={wrap}>
      <div className="swiper" ref={ref}>
        <div className="swiper-wrapper">
          {images.map((src, i) => (
            <div className="swiper-slide" key={src + i}>
              <div className="gv-img-box"><img src={src} alt={pagination ? `Article image ${i + 1}` : alt} loading="lazy" data-ph="" /></div>
            </div>
          ))}
        </div>
        {pagination ? <div className="swiper-pagination"></div> : null}
      </div>
      <button className="gv-slider-nav gv-slider-prev" aria-label="Previous"><i className="bi bi-chevron-left"></i></button>
      <button className="gv-slider-nav gv-slider-next" aria-label="Next"><i className="bi bi-chevron-right"></i></button>
      {date ? <span className="gv-date">{longDate(date)}</span> : null}
    </div>
  );
}

/** The sidebar search (?s=) - goes to the blog list. */
export function BlogSearch({ initial = '' }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  return (
    <form className="gv-side-search" action="/blog" role="search"
      onSubmit={(e) => { e.preventDefault(); router.push(q.trim() ? `/blog?s=${encodeURIComponent(q.trim())}` : '/blog'); }}>
      <input type="search" name="s" placeholder="Search ..." aria-label="Search posts" value={q} onChange={(e) => setQ(e.target.value)} />
      <button type="submit" aria-label="Search"><i className="bi bi-search"></i></button>
    </form>
  );
}

/** "Post a comment" (the API has no blog comments yet - the design's form, answered with a note). */
export function CommentForm() {
  const toast = useToast();
  const [validated, setValidated] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); toast('Please fill the required fields'); return; }
    e.currentTarget.reset();
    setValidated(false);
    toast('Thanks! Your comment is awaiting moderation.');
  };
  return (
    <form className={`gv-comment-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
      <textarea rows="7" placeholder="Comment *" required aria-label="Comment"></textarea>
      <div className="gv-comment-row">
        <input placeholder="Name *" required aria-label="Name" />
        <input type="email" placeholder="Email *" required aria-label="Email" />
        <input placeholder="Website" aria-label="Website" />
      </div>
      <label className="gv-check small my-3"><input type="checkbox" /> Save my name, email, and website in this browser for the next time I comment.</label>
      <button type="submit" className="btn-gv w-100">Post comment</button>
    </form>
  );
}

export function LatestPosts({ posts = [] }) {
  return (
    <ul className="gv-latest">
      {posts.map((b) => (
        <li key={b.id}>
          <Link href={blogHref(b)}>
            <span className="thumb"><img src={b.thumbnail} alt={b.title} loading="lazy" data-ph="" /></span>
            <span><b>{b.title}</b><small>{longDate(b.published_at)}</small></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
