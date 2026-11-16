/* Images the API does not have yet fall back to the design's own. */

const IMG = '/assets/images';

// Laravel's placeholder when the admin has not uploaded a file
export const isPlaceholder = (url) => !url || /\/default\/demo_image\./.test(String(url));

/** The store logo, or the design's logo while the admin still shows the placeholder. */
export const logoSrc = (info) => (isPlaceholder(info?.logo) ? `${IMG}/logo/glamvish-logo.png` : info.logo);

const CATEGORY_IMAGES = [
  `${IMG}/category/luchiana_cate2_115x115.jpg`,
  `${IMG}/category/luchiana_cate6_115x115.jpg`,
  `${IMG}/category/luchiana__cate1_115x115.jpg`,
  `${IMG}/category/luchiana_cate5_115x115.jpg`,
  `${IMG}/category/luchiana_cate4_115x115.jpg`,
  `${IMG}/category/luchiana_cate3_115x115.jpg`,
];

/** A category's own picture - '' when the admin has not uploaded one (no demo pictures in live mode).
    In dummy mode the design's six circles stand in, by position. */
export const categoryImage = (c, i = 0) => {
  const own = c?.image || c?.icon;
  if (!isPlaceholder(own)) return own;
  return process.env.NEXT_PUBLIC_API_MODE === 'live' ? '' : CATEGORY_IMAGES[i % CATEGORY_IMAGES.length];
};
