import { Suspense } from 'react';
import Shop from '@/views/Shop.jsx';
import PageHead from '@/components/common/PageHead';
import { api, getBundle } from '@/lib/api-server.js';
import { JsonLd, absolute, pageMetadata } from '@/lib/seo.jsx';
import { DEFAULT_BOUNDS, apiParams, bySlug, readShopQuery, shopHref } from '@/utils/shopQuery';

async function context(searchParams) {
  const { bundle } = await getBundle();
  const categories = bundle?.categoryLists || [];
  const brands = bundle?.brandLists || [];
  // the slider's ends: the shop's own cheapest / dearest price
  const bounds = (await api.priceBounds()) || DEFAULT_BOUNDS;
  const state = readShopQuery(await searchParams, bounds);
  const category = state.category ? bySlug(categories, state.category) : null;
  // one ticked brand names the page; several make it a filtered view
  const brand = state.brands.length === 1 ? bySlug(brands, state.brands[0]) : null;
  return { state, categories, brands, category, brand, bounds };
}

export async function generateMetadata({ searchParams }) {
  const { state, category, brand } = await context(searchParams);
  const label = category?.name || brand?.name;
  // a search / price / colour / sort view is a variation of the listing - kept out of the index
  const variant = state.q || state.colours.length || state.attrs.length || state.brands.length > 1 || state.sort !== 'default' || state.min !== state.bounds.min || state.max !== state.bounds.max;
  const title = state.q ? `Search results for “${state.q}”` : label ? `${label}` : 'Shop';
  const description = label
    ? `Shop ${label} at Glamvish — natural, cruelty-free beauty with free shipping on orders over $150 and a 30-day money back warranty.`
    : 'Browse all Glamvish products — skincare, haircare, bath & body, beauty, fashion accessories and fragrances. Filter by category, price, colour and brand.';
  return pageMetadata({
    title: state.page > 1 ? `${title} — Page ${state.page}` : title,
    description,
    path: shopHref({ category: state.category, brands: state.brands, page: state.page }),
    noindex: !!variant,
  });
}

export default async function ShopPage({ searchParams }) {
  const { state, categories, brands, category, brand, bounds } = await context(searchParams);
  const initial = await api.products(apiParams(state, { categories, brands }));
  const label = category?.name || brand?.name;
  const list = initial?.data || [];

  return (
    <>
      <PageHead title={label || 'Shop'} trail={label ? [['Shop', '/shop'], [label]] : [['Shop']]} />
      {/* the listed products, for Google's product carousels */}
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(`/product/${p.slug}`), name: p.name })),
      }} />
      <Suspense>
        <Shop initial={initial || { data: [], meta: { total: 0 } }} bounds={bounds} />
      </Suspense>
    </>
  );
}
