/* Store images from the API. Only the store's own logo file stands in while the admin has none. */

const IMG = '/assets/images';

// Laravel's placeholder when the admin has not uploaded a file
export const isPlaceholder = (url) => !url || /\/default\/demo_image\./.test(String(url));

/** The store logo, or the design's logo while the admin still shows the placeholder. */
export const logoSrc = (info) => (isPlaceholder(info?.logo) ? `${IMG}/logo/glamvish-logo.png` : info.logo);

/** A category's own picture - '' when the admin has not uploaded one (the page shows a striped circle). */
export const categoryImage = (c) => {
  const own = c?.image || c?.icon;
  return isPlaceholder(own) ? '' : own;
};
