import { Fragment } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHead from '@/components/common/PageHead';
import BlogSidebar from '@/components/blog/BlogSidebar';
import { BlogGallery, CommentForm, CommentList } from '@/components/blog/BlogParts';
import { blogFilterHref, blogHref } from '@/utils/blog';
import { SocialLinks } from '@/components/layout/Topbar';
import { api, getBlog } from '@/lib/api-server.js';
import { youtubeId } from '@/lib/site';
import { JsonLd, absolute, articleLd, excerpt, pageMetadata, siteInfo } from '@/lib/seo.jsx';
import { longDate } from '@/utils/format';
import { shareLinks } from '@/utils/share';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { post } = await getBlog(slug);
  if (!post) return { title: 'Post not found', robots: { index: false } };
  return pageMetadata({
    title: post.title,
    description: excerpt(post.description || post.excerpt, 160),
    path: `/blog/${post.slug}`,
    images: [post.thumbnail, ...(post.gallery || [])].filter(Boolean).slice(0, 3),
    type: 'article',
  });
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const { post } = await getBlog(slug);
  if (!post) notFound();
  const [{ name, business }, latest, taxonomy] = await Promise.all([siteInfo(), api.blogs({ per_page: 30 }), api.blogTaxonomy()]);
  // the writer (admin user who added the post), else the store
  const author = typeof post.author === 'object' && post.author ? post.author : { name: post.author || name, avatar: null };
  const video = youtubeId(post.video_url || post.video);
  const all = latest?.data || [];
  const idx = all.findIndex((b) => b.slug === post.slug);
  const prev = idx >= 0 ? all[idx + 1] : null;
  const next = idx > 0 ? all[idx - 1] : null;
  const path = `/blog/${post.slug}`;
  const share = shareLinks(absolute(path), post.title, post.thumbnail);
  const images = post.gallery?.length ? post.gallery : [post.thumbnail].filter(Boolean);

  return (
    <>
      <JsonLd data={articleLd({ ...post, image: post.thumbnail }, { name, path })} />
      <PageHead title={post.title} trail={[['Blog', '/blog'], ['Details']]} />
      <main className="gv-container pb-5">
        <div className="gv-blog-layout">
          <div>
            <article className="gv-article">
              <BlogGallery images={images} alt={post.title} className="gv-article-gallery" pagination />
              <div className="gv-article-body">
                <div className="gv-article-meta">
                  <span>By {author.name}</span>
                  <span><time dateTime={post.published_at}>{longDate(post.published_at)}</time></span>
                  {post.categories?.length ? (
                    <span>{post.categories.map((c, i) => <Fragment key={c}>{i ? ', ' : ''}<Link href={blogFilterHref('category', c)}>{c}</Link></Fragment>)}</span>
                  ) : null}
                </div>
                {/* the post's HTML (admin editor) - styled like the design's article paragraphs */}
                <div className="gv-article-content" dangerouslySetInnerHTML={{ __html: post.description || '' }} />
                {video ? (
                  <div className="gv-post-media gv-article-video">
                    <span className="gv-img-box"><img src={`https://img.youtube.com/vi/${video}/hqdefault.jpg`} alt={`${post.title} — video`} loading="lazy" data-ph="" /></span>
                    <button className="gv-play" data-bs-toggle="modal" data-bs-target="#videoModal" data-video={video} aria-label="Play video"><i className="bi bi-play-fill"></i></button>
                  </div>
                ) : null}
                <div className="gv-article-foot">
                  <div className="gv-post-cats mb-0">{(post.tags || []).map((t) => <Link key={t} href={blogFilterHref('tag', t)}>{t}</Link>)}</div>
                  <div className="gv-share mt-0">SHARE POST:{' '}
                    <a href={share.facebook} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook"><i className="bi bi-facebook"></i></a>
                    <a href={share.x} target="_blank" rel="noopener noreferrer" aria-label="Share on X"><i className="bi bi-twitter-x"></i></a>
                    <a href={share.pinterest} target="_blank" rel="noopener noreferrer" aria-label="Share on Pinterest"><i className="bi bi-pinterest"></i></a>
                    <a href={share.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp"><i className="bi bi-whatsapp"></i></a>
                  </div>
                </div>
              </div>
            </article>
            <nav className="gv-postnav" aria-label="More posts">
              {prev ? <Link href={blogHref(prev)}><i className="bi bi-chevron-left"></i> {prev.title}</Link> : <span />}
              {next ? <Link href={blogHref(next)}>{next.title} <i className="bi bi-chevron-right"></i></Link> : <span />}
            </nav>
            <div className="gv-author">
              {author.avatar ? <div className="gv-author-img"><img src={author.avatar} alt={author.name} loading="lazy" data-ph="" /></div> : null}
              <div>
                <small>Author</small>
                <h4>{author.name}</h4>
                <div className="gv-team-social justify-content-start"><SocialLinks info={business} /></div>
              </div>
            </div>
            <CommentList comments={post.comments || []} />
            <h3 className="gv-comment-title">Post a comment</h3>
            <CommentForm slug={post.slug} />
          </div>
          <BlogSidebar posts={all.slice(0, 6)} taxonomy={taxonomy} />
        </div>
      </main>
    </>
  );
}
