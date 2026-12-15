import Script from 'next/script';
import Providers from './providers.jsx';
import { fontClass } from './fonts';
import Maintenance from '@/components/common/Maintenance';
import TrackingScripts from '@/components/common/TrackingScripts';
import { api, getBundle } from '@/lib/api-server.js';
import { JsonLd, SITE_URL, organizationLd, siteInfo } from '@/lib/seo.jsx';
import { themeCss } from '@/theme/websiteTheme.js';
import { isPlaceholder } from '@/utils/images';

// a broken image becomes the design's striped placeholder (was gvImgFail in script.js)
const IMG_FALLBACK = `document.addEventListener('error',function(e){var i=e.target;if(!i||i.tagName!=='IMG'||!i.hasAttribute('data-ph'))return;var b=i.parentElement;if(!b||b.classList.contains('gv-ph'))return;b.classList.add('gv-ph');b.setAttribute('data-label',i.getAttribute('alt')||'image');i.style.display='none';},true);`;

export async function generateMetadata() {
  const { name, seo, business, image } = await siteInfo();
  const favicon = isPlaceholder(business?.favicon) ? null : business.favicon;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo.og_title || name, template: `%s — ${name}` },
    description: seo.home_description || undefined,
    applicationName: name,
    authors: seo.author ? [{ name: seo.author }] : undefined,
    icons: {
      icon: [
        { url: favicon || '/assets/images/logo/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/assets/images/logo/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      ],
      apple: '/assets/images/logo/apple-touch-icon.png',
    },
    openGraph: { type: 'website', siteName: name, locale: 'en_US', images: image ? [image] : [] },
    twitter: { card: seo.twitter_card || 'summary_large_image' },
    formatDetection: { telephone: false },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

/** The bare page around "We'll be back soon" (no header / footer - they need the store's data). */
function MaintenancePage({ closedMessage }) {
  return (
    <html lang="en" className={fontClass}>
      <head>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/assets/images/logo/favicon-32x32.png" sizes="32x32" type="image/png" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap-icons/bootstrap-icons.min.css" />
        <link rel="stylesheet" href="/assets/css/style.css" />
      </head>
      <body><Maintenance closedMessage={closedMessage} /></body>
    </html>
  );
}

export default async function RootLayout({ children }) {
  const [initial, featured, info] = await Promise.all([getBundle(), api.featured(), siteInfo()]);
  // the store is switched off in the admin: its message instead of the shop
  if (initial.closed) return <MaintenancePage closedMessage={initial.closed} />;
  if (initial.down) {
    // The API can not be reached. Throwing keeps "we'll be back" out of the page cache: a page made
    // earlier keeps being served (ISR keeps the last good copy) and global-error.jsx shows where
    // there is none. A build has no earlier copy to keep, so it gets the page itself.
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('The store API can not be reached');
    return <MaintenancePage />;
  }
  // the business's own colours, in the HTML so the first paint already has them
  const css = themeCss(initial.bundle?.business?.theme);

  return (
    <html lang="en" className={fontClass} data-scroll-behavior="smooth">
      <head>
        {/* the design's own vendor copies, loaded as-is (public/assets) */}
        <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap-icons/bootstrap-icons.min.css" />
        <link rel="stylesheet" href="/assets/vendor/swiper/swiper-bundle.min.css" />
        <link rel="stylesheet" href="/assets/css/style.css" />
        {css ? <style id="website-theme" dangerouslySetInnerHTML={{ __html: css }} /> : null}
      </head>
      <body>
        <Script id="img-fallback" strategy="beforeInteractive">{IMG_FALLBACK}</Script>
        <JsonLd data={organizationLd(info.business, info.name)} />
        <Providers initial={initial} megaProducts={featured?.products || []}>{children}</Providers>
        {/* window.bootstrap (Modal / Offcanvas / Collapse / Dropdown / Tab) and window.Swiper */}
        <Script src="/assets/vendor/bootstrap/js/bootstrap.bundle.min.js" strategy="beforeInteractive" />
        <Script src="/assets/vendor/swiper/swiper-bundle.min.js" strategy="beforeInteractive" />
        {/* Microsoft Clarity / Facebook Pixel, only when the admin set their ids */}
        <TrackingScripts business={initial.bundle?.business} />
      </body>
    </html>
  );
}
