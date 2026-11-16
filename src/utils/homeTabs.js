/** API params for a home "Top Products" tab (the dummy API groups by `tab`,
    the live API by sort / category_id / brand_id). */
export function tabParams(tab, { categories = [], brands = [] } = {}) {
  const base = { tab, per_page: 12 };
  if (tab === 'popular') return { ...base, sort: 'popular' };
  if (tab === 'category' && categories[0]) return { ...base, category_id: categories[0].id };
  if (tab === 'brand' && brands[0]) return { ...base, brand_id: brands[0].id };
  return base;
}
