import Home from '@/views/Home.jsx';
import { api, getBundle } from '@/lib/api-server.js';
import { pageMetadata, siteInfo } from '@/lib/seo.jsx';
import { tabParams } from '@/utils/homeTabs';

export const revalidate = 120;

export async function generateMetadata() {
  const { seo, name } = await siteInfo();
  return pageMetadata({
    title: seo.og_title || name,
    absoluteTitle: true,
    description: seo.home_description || seo.og_description,
    keywords: seo.home_keywords,
    robots: seo.home_robots,
    path: '/',
  });
}

export default async function HomePage() {
  const { bundle } = await getBundle();
  const { name } = await siteInfo();
  const features = bundle?.business?.features || {};
  const categories = bundle?.categoryLists || [];
  const brands = bundle?.brandLists || [];

  const [top, campaigns, hotDeals] = await Promise.all([
    api.products(tabParams('newest', { categories, brands })),
    features.enable_campaign ? api.campaigns() : null,
    features.enable_hotdeal_product ? api.hotDeals() : null,
  ]);

  return (
    <Home
      name={name}
      info={bundle?.business || {}}
      banners={bundle?.bannerLists || []}
      categories={categories}
      features={features}
      topProducts={top?.data || []}
      campaign={campaigns?.campaigns?.[0] || null}
      hotDeals={hotDeals}
    />
  );
}
