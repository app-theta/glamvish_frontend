import Link from 'next/link';
import PageHead from '@/components/common/PageHead';
import BlogSidebar from '@/components/blog/BlogSidebar';
import { BlogGallery } from '@/components/blog/BlogParts';
import { blogFilterHref, blogHref } from '@/utils/blog';
import { api } from '@/lib/api-server.js';
import { pageMetadata } from '@/lib/seo.jsx';
import { longDate } from '@/utils/format';

export const revalidate = 300;

const one = (v) => (Array.isArray(v) ? v[0] : v) || '';

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const [s, category, tag] = [one(sp.s), one(sp.category), one(sp.tag)];
  const p = Number(one(sp.page)) || 1;
  const label = category || (tag ? `#${tag}` : '');
  return pageMetadata({
    title: s ? `Blog search: ${s}` : label ? `Blog: ${label}` : p > 1 ? `Blog — Page ${p}` : 'Blog',
    description: 'Beauty tips, skincare rituals, new trends and stories from the Glamvish team.',
    path: p > 1 ? `/blog?page=${p}` : '/blog',
    // search / category / tag views are variations of the list
    noindex: !!(s || category || tag),
  });
}

function PostMedia({ b }) {
  // a post with pictures shows its slider in the list; others their thumbnail (+ play button for a video post)
  if (b.gallery?.length && (b.format === 'gallery' || !b.format)) return <BlogGallery images={b.gallery} alt={b.title} className="gv-post-media" date={b.published_at} />;
  const video = b.video || b.video_url;
  return (
    <div className="gv-post-media">
      <Link href={blogHref(b)} className="gv-img-box"><img src={b.thumbnail} alt={b.title} loading="lazy" data-ph="" /></Link>
      {video ? (
        <button className="gv-play gv-play-sm" data-bs-toggle="modal" data-bs-target="#videoModal" data-video={video} aria-label="Play video"><i className="bi bi-play-fill"></i></button>
      ) : null}
      <span className="gv-date">{longDate(b.published_at)}</span>
    </div>
  );
}

export default async function BlogPage({ searchParams }) {
  const sp = await searchParams;
  const [s, category, tag] = [one(sp.s), one(sp.category), one(sp.tag)];
  const current = Math.max(1, Number(one(sp.page)) || 1);
  const [res, latest, taxonomy] = await Promise.all([
    api.blogs({ keyword: s || undefined, category: category || undefined, tag: tag || undefined, page: current, per_page: 5 }),
    api.blogs({ per_page: 6 }),
    api.blogTaxonomy(),
  ]);
  const posts = res?.data || [];
  const last = Number(res?.last_page || 1);
  const qs = (p) => {
    const q = new URLSearchParams({ ...(s ? { s } : {}), ...(category ? { category } : {}), ...(tag ? { tag } : {}), ...(p > 1 ? { page: String(p) } : {}) }).toString();
    return q ? `/blog?${q}` : '/blog';
  };
  const filter = category ? `Category: ${category}` : tag ? `Tag: ${tag}` : '';

  return (
    <>
      <PageHead title="Blog" trail={[['Blog']]} />
      <main className="gv-container pb-5">
        <div className="gv-blog-layout">
          <div>
            {filter ? (
              <p className="gv-blog-filter">{filter} · <Link href="/blog" className="gv-link">Show all posts</Link></p>
            ) : null}
            {posts.map((b) => (
              <article className="gv-post" key={b.id}>
                <PostMedia b={b} />
                <div className="gv-post-body">
                  <h2 className="gv-post-title"><Link href={blogHref(b)}>{b.title}</Link></h2>
                  {b.author || b.comments_count ? (
                    <p className="small text-muted mb-2">
                      {b.author ? `By ${b.author}` : ''}{b.author && b.comments_count ? ' · ' : ''}
                      {b.comments_count ? `${b.comments_count} comment${b.comments_count === 1 ? '' : 's'}` : ''}
                    </p>
                  ) : null}
                  <p>{b.excerpt}</p>
                  {b.categories?.length ? (
                    <div className="gv-post-cats">{b.categories.map((c) => <Link key={c} href={blogFilterHref('category', c)}>{c}</Link>)}</div>
                  ) : null}
                  <Link href={blogHref(b)} className="btn-gv">Read more<span className="visually-hidden"> about {b.title}</span></Link>
                </div>
              </article>
            ))}
            {!posts.length ? <p className="text-muted">No posts found.</p> : null}
            {last > 1 ? (
              <nav className="gv-pagination" aria-label="Blog pages">
                {Array.from({ length: last }, (_, i) => i + 1).map((p) => (
                  <Link key={p} href={qs(p)} className={p === current ? 'active' : undefined} aria-current={p === current ? 'page' : undefined}>{p}</Link>
                ))}
                {current < last ? <Link href={qs(current + 1)} aria-label="Next page"><i className="bi bi-chevron-right"></i></Link> : null}
              </nav>
            ) : null}
          </div>
          <BlogSidebar posts={latest?.data || []} search={s} taxonomy={taxonomy} active={{ category, tag }} />
        </div>
      </main>
    </>
  );
}
