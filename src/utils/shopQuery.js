/* The shop URL (?q=&category=&brand=a,b&colour=1,2&attr=3,4&min=&max=&sort=&page=) <-> the
   products API params. Shared by the server page (first render, SEO) and the browser view.
   brand = brand slugs, colour = colour ids, attr = attribute value ids (Capacity, Size...). */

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
/** "a,b,,c" -> ['a', 'b', 'c'] (unique) */
const many = (v) => [...new Set(String(v || '').split(',').map((x) => x.trim()).filter(Boolean))];
const ids = (v) => many(v).filter((x) => /^\d+$/.test(x));

/** The list with `value` added, or taken out when it is there already (a ticked filter clicked again). */
export const toggle = (list, value) => (list.includes(String(value)) ? list.filter((x) => x !== String(value)) : [...list, String(value)]);

/** Plain filter state from URL search params (a URLSearchParams or Next's searchParams object). */
export function readShopQuery(sp, bounds = DEFAULT_BOUNDS) {
  const get = (k) => one(typeof sp?.get === 'function' ? sp.get(k) : sp?.[k]);
  const min = Number(get('min')) || bounds.min;
  const max = Number(get('max')) || bounds.max;
  return {
    q: get('q'),
    category: get('category'),
    brands: many(get('brand')),
    colours: ids(get('colour')),
    attrs: ids(get('attr')),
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
  if (s.brands?.length) p.set('brand', s.brands.join(','));
  if (s.colours?.length) p.set('colour', s.colours.join(','));
  if (s.attrs?.length) p.set('attr', s.attrs.join(','));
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
  const brandIds = (s.brands || []).map((slug) => bySlug(brands, slug)?.id).filter(Boolean);
  const list = (x) => (x?.length ? x : undefined);
  return {
    keyword: s.q || undefined,
    // ?category= takes a main category or a sub-category (the mega menu links both)
    category_id: cat && !cat.parent_id ? cat.id : undefined,
    sub_category_id: cat?.parent_id ? cat.id : undefined,
    // arrays go out as brand_id[]=1&brand_id[]=2 - a product matches any of the ticked ones
    brand_id: list(brandIds),
    colour_id: list(s.colours),
    attribute_id: list(s.attrs),
    min_price: s.min !== (s.bounds || DEFAULT_BOUNDS).min ? s.min : undefined,
    max_price: s.max !== (s.bounds || DEFAULT_BOUNDS).max ? s.max : undefined,
    sort: SORTS.find(([k]) => k === s.sort)?.[2] || undefined,
    page: s.page,
    per_page: PER_PAGE,
  };
}

export { bySlug };
