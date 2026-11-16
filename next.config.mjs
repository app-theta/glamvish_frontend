/** @type {import('next').NextConfig} */

// Product / blog / logo images come from the Laravel app (imageDemoPath), so next/image may load them.
const apiUrl = (() => {
  try { return new URL(process.env.NEXT_PUBLIC_API_BASE_URL || ''); } catch { return null; }
})();

// The old static HTML pages -> their Next.js URLs (permanent, so any shared or indexed link keeps working).
const LEGACY = {
  '/index.html': '/',
  '/shop.html': '/shop',
  '/product-details.html': '/shop',
  '/cart.html': '/cart',
  '/checkout.html': '/checkout',
  '/order-success.html': '/order-success',
  '/track-order.html': '/track-order',
  '/blog.html': '/blog',
  '/blog-details.html': '/blog',
  '/contact.html': '/contact',
  '/faq.html': '/faq',
  '/about.html': '/about',
  '/team.html': '/team',
  '/privacy.html': '/privacy',
  '/terms.html': '/terms',
  '/login.html': '/login',
  '/register.html': '/register',
  '/forgot-password.html': '/forgot-password',
  '/reset-password.html': '/reset-password',
  '/404.html': '/',
  '/account.html': '/account',
  '/account-profile.html': '/account/profile',
  '/account-orders.html': '/account/orders',
  '/account-order-details.html': '/account/orders',
  '/invoice.html': '/account/orders',
  '/account-returns.html': '/account/returns',
  '/account-return-request.html': '/account/returns',
  '/account-wishlist.html': '/account/wishlist',
  '/account-addresses.html': '/account/addresses',
  '/account-chat.html': '/account/chat',
  '/account-delete.html': '/account/delete',
};

const nextConfig = {
  images: {
    remotePatterns: apiUrl
      ? [{ protocol: apiUrl.protocol.replace(':', ''), hostname: apiUrl.hostname, port: apiUrl.port || undefined }]
      : [],
  },
  async redirects() {
    return Object.entries(LEGACY).map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default nextConfig;
