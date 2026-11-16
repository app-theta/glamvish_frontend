import Link from 'next/link';
import { BlogSearch, LatestPosts } from './BlogParts';

// the API has no blog tags - the design's tag cloud
const DEFAULT_TAGS = ['cosmetic', 'gallery', 'make up', 'slider', 'trends', 'video'];

/** The blog sidebar: categories, search, latest posts, tags. */
export default function BlogSidebar({ posts = [], search = '' }) {
  const cats = [...new Set(posts.flatMap((b) => b.categories || []))].sort();
  return (
    <aside className="gv-blog-side">
      {cats.length ? (
        <div className="gv-widget">
          <h5>Categories</h5>
          <ul className="gv-arrow-list">{cats.map((c) => <li key={c}><Link href="/blog">{c}</Link></li>)}</ul>
        </div>
      ) : null}
      <div className="gv-widget">
        <h5>Search</h5>
        <BlogSearch initial={search} />
      </div>
      <div className="gv-widget">
        <h5>Latest posts</h5>
        <LatestPosts posts={posts.slice(0, 4)} />
      </div>
      <div className="gv-widget">
        <h5>Tags</h5>
        <div className="gv-tags">
          {DEFAULT_TAGS.map((t) => <Link key={t} href="/blog">{t}</Link>)}
        </div>
      </div>
    </aside>
  );
}
