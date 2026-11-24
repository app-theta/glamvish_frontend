/** API params for a home "Top Products" tab: newest, popular, the first category, the first brand. */
export function tabParams(tab, { categories = [], brands = [] } = {}) {
  const base = { per_page: 12 };
  if (tab === 'popular') return { ...base, sort: 'popular' };
  if (tab === 'category' && categories[0]) return { ...base, category_id: categories[0].id };
  if (tab === 'brand' && brands[0]) return { ...base, brand_id: brands[0].id };
  return base;
}
