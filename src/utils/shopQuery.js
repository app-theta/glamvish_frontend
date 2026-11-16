/* The shop URL (?q=&category=&brand=&capacity=&colour=&min=&max=&sort=&page=) <-> the
   products API params. Shared by the server page (first render, SEO) and the browser view. */

// the price slider's ends when the shop's own price range is unknown (the design's $20 – $200)
export const PRICE_MIN = 20;
export const PRICE_MAX = 200;
export const DEFAULT_BOUNDS = { min: PRICE_MIN, max: PRICE_MAX };
export const PER_PAGE = 16;

// the design's sort menu -> the API's sort keys
export const SORTS = [
  ['default', 'Default sorting', ''],
  ['low', 'Price: low to high', 'price_low'],
  ['high', 'Price: high to low', 'price_high'],
  ['name', 'Name A–Z', 'name_asc'],
];

const one = (v) => (Array.isArray(v) ? v[0] : v) || '';

/** Plain filter state from URL search params (a URLSearchParams or Next's searchParams object). */
export function readShopQuery(sp, bounds = DEFAULT_BOUNDS) {
  const get = (k) => one(typeof sp?.get === 'function' ? sp.get(k) : sp?.[k]);
  const min = Number(get('min')) || bounds.min;
  const max = Number(get('max')) || bounds.max;
  return {
    q: get('q'),
    category: get('category'),
    brand: get('brand'),
    capacity: get('capacity'),
    colour: get('colour'),
    min,
    max,
    sort: SORTS.some(([k]) => k === get('sort')) ? get('sort') : 'default',
    page: Math.max(1, Number(get('page')) || 1),
    bounds,
  };
}

/** The shop URL for a filter state (defaults left out). */
export function shopHref(s) {
  const p = new URLSearchParams();
  if (s.q) p.set('q', s.q);
  if (s.category) p.set('category', s.category);
  if (s.brand) p.set('brand', s.brand);
  if (s.capacity) p.set('capacity', s.capacity);
  if (s.colour) p.set('colour', s.colour);
  const b = s.bounds || DEFAULT_BOUNDS;
  if (s.min && s.min !== b.min) p.set('min', s.min);
  if (s.max && s.max !== b.max) p.set('max', s.max);
  if (s.sort && s.sort !== 'default') p.set('sort', s.sort);
  if (s.page && s.page > 1) p.set('page', s.page);
  const qs = p.toString();
  return qs ? `/shop?${qs}` : '/shop';
}

const bySlug = (list, slug) => list.find((x) => x.slug === slug || String(x.id) === String(slug));

/** The products API params for a filter state. */
export function apiParams(s, { categories = [], brands = [] } = {}) {
  const cat = s.category ? bySlug(categories, s.category) : null;
  const brand = s.brand ? bySlug(brands, s.brand) : null;
  return {
    keyword: s.q || undefined,
    category_id: cat?.id,
    brand_id: brand?.id,
    min_price: s.min !== (s.bounds || DEFAULT_BOUNDS).min ? s.min : undefined,
    max_price: s.max !== (s.bounds || DEFAULT_BOUNDS).max ? s.max : undefined,
    sort: SORTS.find(([k]) => k === s.sort)?.[2] || undefined,
    // the design's colour / capacity filters (the API has none yet - it ignores them)
    colour: s.colour || undefined,
    capacity: s.capacity || undefined,
    page: s.page,
    per_page: PER_PAGE,
  };
}

export { bySlug };
