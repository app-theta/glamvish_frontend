/** A blog post's URL. */
export const blogHref = (b) => `/blog/${b.slug}`;

/** The blog list filtered by one category or tag: /blog?category=Skincare, /blog?tag=serum */
export const blogFilterHref = (type, name) => `/blog?${type}=${encodeURIComponent(name)}`;
