import { getBundle } from './api-server.js';
import { SITE_URL, absolute, excerpt } from './ld.jsx';
import { isPlaceholder, logoSrc } from '@/utils/images';

export * from './ld.jsx';

/** The business name and the site-wide SEO texts (admin: SEO settings). */
export async function siteInfo() {
  const { bundle } = await getBundle();
  const business = bundle?.business || null;
  const seo = bundle?.seoMetaInfos && typeof bundle.seoMetaInfos === 'object' ? bundle.seoMetaInfos : {};
  const name = seo.og_site_name || business?.name || 'Glamvish';
  // the share image: the admin's OG image, else the logo (never Laravel's placeholder)
  const image = [seo.og_image, logoSrc(business)].find((x) => x && !isPlaceholder(x)) || null;
  return { business, seo, name, image };
}

/** "index, follow" / "noindex" from the admin's robots field -> Next's robots object. */
function robotsFrom(value) {
  if (!value) return undefined;
  const v = String(value).toLowerCase();
  return { index: !v.includes('noindex'), follow: !v.includes('nofollow') };
}

/**
 * One page's metadata. Next.js replaces (does not merge) a parent's openGraph,
 * so every page builds the whole block here.
 */
export async function pageMetadata({ title, description, path, images, type = 'website', noindex = false, keywords, robots, absoluteTitle = false }) {
  const { name, image, seo } = await siteInfo();
  const pics = (images || []).filter(Boolean);
  const ogImages = pics.length ? pics : image ? [image] : [];
  const desc = description || seo.home_description || undefined;
  const fullTitle = absoluteTitle ? title : title ? `${title} — ${name}` : name;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    keywords: keywords || undefined,
    alternates: path ? { canonical: path } : undefined,
    robots: noindex ? { index: false, follow: true } : robotsFrom(robots),
    openGraph: {
      type,
      siteName: name,
      locale: 'en_US',
      title: fullTitle,
      description: desc,
      url: path,
      images: ogImages,
    },
    twitter: {
      card: ogImages.length ? 'summary_large_image' : 'summary',
      title: fullTitle,
      description: desc,
      images: ogImages,
    },
  };
}

/** Private pages (cart, checkout, account...) stay out of search results. */
export function privateMetadata(title) {
  return { title, robots: { index: false, follow: false } };
}

