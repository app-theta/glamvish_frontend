/* JSON-LD + URL helpers - safe for server and browser components. */
import { plain } from '@/utils/text.js';
import { site } from './site.js';
import { logoSrc } from '@/utils/images';

/** This store's public address - canonical URLs, sitemap and share previews hang off it. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  || 'http://localhost:3000'
).replace(/\/$/, '');

export const absolute = (path = '/') => (/^https?:\/\//.test(path) ? path : SITE_URL + (path.startsWith('/') ? path : `/${path}`));

/** Plain text cut at a word boundary, for meta descriptions. */
export function excerpt(html, max = 160) {
  const text = plain(html);
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length) + '…';
}

export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      // '<' escaped so a product text can never close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

function sameAsLinks(business) {
  const links = ['facebook_link', 'instagram_link', 'youtube_link', 'linkedin_link', 'x_link']
    .map((k) => business?.[k])
    .filter((v) => typeof v === 'string' && /^https?:\/\//.test(v));
  return links.length ? links : undefined;
}

function postalAddress(business) {
  const street = [business?.address, business?.area].filter((v, i, a) => v && a.indexOf(v) === i).join(', ');
  if (!street && !business?.city) return undefined;
  return {
    '@type': 'PostalAddress',
    streetAddress: street || undefined,
    addressLocality: business?.city || undefined,
    postalCode: business?.zip_code || undefined,
    addressCountry: business?.country || 'BD',
  };
}

/** The shop itself - name, logo, contact, opening hours and social profiles. */
export function organizationLd(business, name) {
  return {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    name,
    url: absolute('/'),
    logo: absolute(logoSrc(business)),
    email: business?.email || undefined,
    telephone: business?.phone || undefined,
    address: postalAddress(business),
    sameAs: sameAsLinks(business),
  };
}

/** The shop as a place (contact page): address and opening hours for local results. */
export function localBusinessLd(business, name) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name,
    url: absolute('/'),
    image: absolute(logoSrc(business)),
    email: business?.email || undefined,
    telephone: business?.phone || undefined,
    address: postalAddress(business),
    openingHours: site.openingHoursLd,
    sameAs: sameAsLinks(business),
  };
}

/** Price, stock, images and rating for Google's product results. */
export function productLd(p, { currency = 'USD', price, inStock, images }) {
  const rating = Number(p.average_rating || 0);
  const reviews = Number(p.total_reviews || 0);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    image: (images || []).map((i) => absolute(i)),
    description: excerpt(p.long_description || p.short_description, 5000) || undefined,
    sku: p.sku || undefined,
    brand: p.brand?.name ? { '@type': 'Brand', name: p.brand.name } : undefined,
    category: p.category?.name || undefined,
    offers: {
      '@type': 'Offer',
      url: absolute(`/product/${p.slug}`),
      priceCurrency: currency,
      price: Number(price || 0).toFixed(2),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating: reviews > 0 && rating > 0
      ? { '@type': 'AggregateRating', ratingValue: rating.toFixed(1), reviewCount: reviews }
      : undefined,
  };
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absolute(path),
    })),
  };
}

export function faqLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (faqs || []).map((f) => ({
      '@type': 'Question',
      name: plain(f.question),
      acceptedAnswer: { '@type': 'Answer', text: plain(f.answer) },
    })),
  };
}

export function articleLd(post, { name, path }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    image: post.image ? [absolute(post.image)] : undefined,
    datePublished: post.published_at || post.created_at || undefined,
    dateModified: post.updated_at || undefined,
    author: { '@type': 'Organization', name },
    publisher: { '@type': 'Organization', name },
    mainEntityOfPage: absolute(path),
  };
}
