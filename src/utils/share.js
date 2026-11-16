/** Share links (Facebook, X, Pinterest, WhatsApp) for a page. */
export function shareLinks(url, text = '', image = '') {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  return {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    x: `https://x.com/intent/tweet?url=${u}&text=${t}`,
    pinterest: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}${image ? `&media=${encodeURIComponent(absoluteClient(image))}` : ''}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`.trim())}`,
  };
}

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/** An absolute URL for a site path (works on the server and in the browser). */
export const absoluteClient = (path = '/') => (/^https?:\/\//.test(path) ? path : SITE + (path.startsWith('/') ? path : `/${path}`));
