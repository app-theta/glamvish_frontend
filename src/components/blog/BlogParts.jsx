'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { content } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useSwiper } from '@/hooks/useSwiper';
import { useToast } from '@/context/ToastContext';
import { readJson, writeJson } from '@/lib/storage';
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

const COMMENTER_KEY = 'gv_commenter';

/** "Post a comment": goes to the store, shows on the post once it is approved (admin > Blog Comments). */
export function CommentForm({ slug }) {
  const toast = useToast();
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState({ name: '', email: '' });
  const [remember, setRemember] = useState(false);
  // the name / email this browser saved last time (read after mount - the server HTML has none)
  useEffect(() => {
    const me = readJson(COMMENTER_KEY, null);
    if (me?.name || me?.email) { setSaved(me); setRemember(true); }
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { setValidated(true); toast('Please fill the required fields'); return; }
    const data = new FormData(form);
    const me = { name: String(data.get('name')).trim(), email: String(data.get('email')).trim() };
    setBusy(true);
    try {
      const res = await content.blogComment(slug, { ...me, comment: String(data.get('comment')).trim(), website: String(data.get('website') || '') });
      writeJson(COMMENTER_KEY, remember ? me : null);
      form.querySelector('textarea').value = '';
      setValidated(false);
      toast(res?.message || 'Thanks! Your comment will appear once it is approved.');
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className={`gv-comment-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
      <textarea name="comment" rows="7" placeholder="Comment *" required minLength={3} maxLength={1000} aria-label="Comment"></textarea>
      <div className="gv-comment-row gv-comment-row-2">
        <input name="name" placeholder="Name *" required maxLength={60} aria-label="Name" autoComplete="name" defaultValue={saved.name} key={`n${saved.name}`} />
        <input name="email" type="email" placeholder="Email *" required maxLength={100} aria-label="Email" autoComplete="email" defaultValue={saved.email} key={`e${saved.email}`} />
      </div>
      {/* spam trap: people never see it, bots fill it */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} defaultValue="" />
      <p className="small text-muted mt-2 mb-0">Your email is never shown.</p>
      <label className="gv-check small my-3"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Save my name and email in this browser for the next time I comment.</label>
      <button type="submit" className="btn-gv w-100" disabled={busy}>Post comment</button>
    </form>
  );
}

/** The approved comments under a post. */
export function CommentList({ comments = [] }) {
  if (!comments.length) return null;
  return (
    <>
      <h3 className="gv-comment-title">{comments.length} comment{comments.length === 1 ? '' : 's'}</h3>
      <ul className="gv-review-list">
        {comments.map((c) => (
          <li key={c.id}>
            <div className="gv-review-head"><b>{c.name}</b><small>{longDate(c.date)}</small></div>
            <p>{c.comment}</p>
          </li>
        ))}
      </ul>
    </>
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
