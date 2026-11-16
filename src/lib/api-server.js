import 'server-only';
import { cache } from 'react';
import { dummyRequest } from '@/dummy';

/* Server-side reads of the storefront API, for the pages Google and link previews see.
   Every live response is cached (ISR) and tagged 'store', so POST /api/revalidate can
   refresh all of it at once after an edit in the admin. In dummy mode the sample data
   in src/dummy answers instead. */

const API_MODE = process.env.NEXT_PUBLIC_API_MODE === 'live' ? 'live' : 'dummy';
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
  if (API_MODE === 'dummy') return unwrap(await dummyRequest('get', path, { params }));

  const url = new URL(API_BASE + path);
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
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

/** business + categories + brands + colours + sliders + SEO texts, once per request. */
/** The design's sample answer for a path (used where the live API has nothing yet). */
async function sample(path, params) {
  return unwrap(await dummyRequest('get', path, { params }));
}

const listOf = (x) => (Array.isArray(x) ? x : Array.isArray(x?.data) ? x.data : []);

export const getBundle = cache(async () => {
  try {
    const bundle = await apiGet(`${F}/basic/all/list`);
    if (bundle?.business?.id && !listOf(bundle.sliderLists).length) {
      // no sliders in the admin yet: the design's two hero banners
      bundle.sliderLists = (await sample(`${F}/basic/all/list`)).sliderLists;
    }
    return { bundle: bundle?.business?.id ? bundle : null, closed: null };
  } catch (e) {
    return { bundle: null, closed: e?.status === 423 ? (e.message || 'closed') : null };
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
    // the store has no blog posts yet: the design's sample posts stay readable
    if (e?.status === 404 && API_MODE === 'live' && !(await liveBlogCount())) {
      try { return { post: await sample(`${F}/blogs/${encodeURIComponent(slug)}`), missing: false }; } catch { /* not a sample either */ }
    }
    return { post: null, missing: e?.status === 404 };
  }
});

const liveBlogCount = cache(async () => {
  const res = await apiTry(`${F}/blogs`, { per_page: 1 });
  return Number(res?.total ?? listOf(res).length ?? 0);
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
  // blog posts / FAQs: until the admin adds some, the design's samples show
  blogs: async (params) => {
    const res = await apiTry(`${F}/blogs`, params);
    if (API_MODE === 'live' && res && !Number(res.total) && !params?.keyword) return sample(`${F}/blogs`, params);
    return res;
  },
  faqs: async () => {
    const res = await apiTry(`${F}/faqs`);
    if (API_MODE === 'live' && Array.isArray(res) && !res.length) return sample(`${F}/faqs`);
    return res;
  },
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
