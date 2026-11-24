import 'server-only';
import { cache } from 'react';

/* Server-side reads of the storefront API, for the pages Google and link previews see.
   Every live response is cached (ISR) and tagged 'store', so POST /api/revalidate can
   refresh all of it at once after an edit in the admin. */

const API_BASE = `${(process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/$/, '')}/api`;
const F = '/ecom-frontend';

export const STORE_TAG = 'store';

export class ApiError extends Error {
  constructor(status, message) {
    super(message || `API ${status}`);
    this.status = status;
  }
}

function unwrap(body, httpStatus = 200) {
  if (body && typeof body === 'object' && 'status' in body) {
    if (body.status === false) throw new ApiError(body.code || httpStatus || 400, body.message);
    return body.data;
  }
  return body;
}

export async function apiGet(path, params, { revalidate = 300 } = {}) {
  const url = new URL(API_BASE + path);
  Object.entries(params || {}).forEach(([k, v]) => {
    // an array the way Laravel reads it (and axios sends it): k[]=1&k[]=2
    if (Array.isArray(v)) v.forEach((x) => url.searchParams.append(`${k}[]`, String(x)));
    else if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  });
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    next: { revalidate, tags: [STORE_TAG] },
  });
  let body = null;
  try { body = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) throw new ApiError(res.status, body?.message);
  return unwrap(body, res.status);
}

/** null on any failure - the page still renders and the browser can fetch the data itself. */
export async function apiTry(path, params, options) {
  try { return await apiGet(path, params, options); } catch { return null; }
}

/** business + categories + brands + colours + banners + SEO texts, once per request. */
export const getBundle = cache(async () => {
  try {
    const bundle = await apiGet(`${F}/basic/all/list`);
    const ok = Boolean(bundle?.business?.id);
    return { bundle: ok ? bundle : null, closed: null, down: !ok };
  } catch (e) {
    // 423 = the store is switched off in the admin (its message is shown); anything else
    // (no answer, 5xx...) = the API can not be reached right now
    if (e?.status === 423) return { bundle: null, closed: e.message || 'We are closed for now. Please check back soon.', down: false };
    return { bundle: null, closed: null, down: true };
  }
});

export const getProduct = cache(async (slug) => {
  try {
    return { product: await apiGet(`${F}/products/${encodeURIComponent(slug)}`), missing: false };
  } catch (e) {
    return { product: null, missing: e?.status === 404 };
  }
});

export const getBlog = cache(async (slug) => {
  try {
    return { post: await apiGet(`${F}/blogs/${encodeURIComponent(slug)}`), missing: false };
  } catch (e) {
    return { post: null, missing: e?.status === 404 };
  }
});

export const getCampaign = cache(async (slug) => {
  try {
    return { data: await apiGet(`${F}/campaigns/${encodeURIComponent(slug)}`, { page: 1, per_page: 24 }), ended: false };
  } catch (e) {
    return { data: null, ended: e?.status === 404 };
  }
});

export const api = {
  homeSummary: () => apiTry(`${F}/home/summary`, { per_page: 8 }, { revalidate: 120 }),
  featured: () => apiTry(`${F}/basic/featured-products`, undefined, { revalidate: 120 }),
  campaigns: () => apiTry(`${F}/basic/campaigns`, { products: 8 }, { revalidate: 120 }),
  hotDeals: () => apiTry(`${F}/basic/hot-deals`, undefined, { revalidate: 120 }),
  products: (params) => apiTry(`${F}/products`, params),
  // the store's own posts only - none yet means "No posts found", never sample posts
  blogs: (params) => apiTry(`${F}/blogs`, params),
  // the blog sidebar's categories / tags with their post counts
  blogTaxonomy: () => apiTry(`${F}/blogs/taxonomy`),
  faqs: () => apiTry(`${F}/faqs`),
  // product videos (has_reel_video) for /reels, newest first
  reels: () => apiTry(`${F}/reels`),
  // Website Content (admin): Our Team members, and the About / Team page texts
  team: () => apiTry(`${F}/team`),
  page: (name) => apiTry(`${F}/pages/${name}`),
  // the lowest / highest price in the shop, for the price slider's ends
  priceBounds: async () => {
    const [low, high] = await Promise.all([
      apiTry(`${F}/products`, { sort: 'price_low', per_page: 1 }, { revalidate: 600 }),
      apiTry(`${F}/products`, { sort: 'price_high', per_page: 1 }, { revalidate: 600 }),
    ]);
    const price = (r) => Number(r?.data?.[0]?.barcode?.discount_selling_amount ?? NaN);
    const min = price(low);
    const max = price(high);
    return Number.isFinite(min) && Number.isFinite(max) && max > 0 ? { min: Math.floor(min), max: Math.ceil(max) } : null;
  },
};
