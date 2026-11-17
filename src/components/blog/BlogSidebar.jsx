import Link from 'next/link';
import { BlogSearch, LatestPosts } from './BlogParts';
import { blogFilterHref } from '@/utils/blog';

const names = (list) => [...new Set(list)].sort().map((name) => ({ name }));

/** The blog sidebar: categories, search, latest posts, tags.
    `taxonomy` = blogs/taxonomy { categories: [{name, count}], tags: [...] }; without it (sample posts)
    the categories / tags of the listed posts are used. */
export default function BlogSidebar({ posts = [], search = '', taxonomy = null, active = {} }) {
  const cats = taxonomy?.categories?.length ? taxonomy.categories : names(posts.flatMap((b) => b.categories || []));
  const tags = taxonomy?.tags?.length ? taxonomy.tags : names(posts.flatMap((b) => b.tags || []));
  return (
    <aside className="gv-blog-side">
      {cats.length ? (
        <div className="gv-widget">
          <h5>Categories</h5>
          <ul className="gv-arrow-list">
            {cats.map((c) => (
              <li key={c.name}>
                <Link href={blogFilterHref('category', c.name)} className={active.category === c.name ? 'active' : undefined}>
                  {c.name}{c.count ? ` (${c.count})` : ''}
                </Link>
              </li>
            ))}
          </ul>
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
      {tags.length ? (
        <div className="gv-widget">
          <h5>Tags</h5>
          <div className="gv-tags">
            {tags.map((t) => <Link key={t.name} href={blogFilterHref('tag', t.name)} className={active.tag === t.name ? 'active' : undefined}>{t.name}</Link>)}
          </div>
        </div>
      ) : null}
    </aside>
  );
}
