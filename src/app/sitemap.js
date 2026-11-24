import { apiTry, getBundle } from '@/lib/api-server.js';
import { absolute } from '@/lib/seo.jsx';
import { shownPolicies } from '@/lib/policies';

export const revalidate = 3600;

const F = '/ecom-frontend';
const MAX_PAGES = 50; // 5,000 rows per list is plenty for one store

/** Every row of a paginated list, 100 at a time (resource paginator {data, meta} or plain {data, last_page}). */
async function all(path, params = {}) {
  const rows = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const data = await apiTry(`${F}${path}`, { ...params, page, per_page: 100 }, { revalidate: 3600 });
    const list = Array.isArray(data) ? data : data?.data || [];
    rows.push(...list);
    const last = Number(data?.meta?.last_page ?? data?.last_page ?? 1);
    if (!list.length || page >= last) break;
  }
  return rows;
}

export default async function sitemap() {
  const { bundle } = await getBundle();
  const categories = bundle?.categoryLists || [];
  const brands = bundle?.brandLists || [];
  const [products, blogs] = await Promise.all([all('/products'), all('/blogs')]);

  const entry = (path, priority, changeFrequency = 'weekly', lastModified) => ({
    url: absolute(path),
    priority,
    changeFrequency,
    ...(lastModified ? { lastModified: new Date(String(lastModified).replace(' ', 'T')) } : {}),
  });

  return [
    entry('/', 1, 'daily'),
    entry('/shop', 0.9, 'daily'),
    ...categories.filter((c) => c.slug).map((c) => entry(`/shop?category=${c.slug}`, 0.8, 'daily')),
    ...brands.filter((b) => b.slug).map((b) => entry(`/shop?brand=${b.slug}`, 0.6, 'weekly')),
    ...products.filter((p) => p.slug).map((p) => entry(`/product/${p.slug}`, 0.8, 'weekly', p.updated_at)),
    ...(bundle?.business?.features?.product_reels ? [entry('/reels', 0.5, 'weekly')] : []),
    entry('/blog', 0.5),
    ...blogs.filter((b) => b.slug).map((b) => entry(`/blog/${b.slug}`, 0.5, 'monthly', b.updated_at || b.published_at)),
    entry('/about', 0.4, 'monthly'),
    entry('/team', 0.3, 'monthly'),
    entry('/faq', 0.3, 'monthly'),
    entry('/contact', 0.4, 'monthly'),
    ...shownPolicies(bundle?.business).map((p) => entry(p.path, 0.2, 'yearly')),
  ];
}
