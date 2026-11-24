'use client';

import { fontClass } from './fonts';
import Maintenance from '@/components/common/Maintenance';

/* Shown instead of the whole site when the root layout fails - above all when the store's API can
   not be reached (layout.jsx throws then, so a page cached earlier keeps being served where there
   is one). It brings its own <html>, styles and fonts: the root layout is not used here. */
export default function GlobalError() {
  return (
    <html lang="en" className={fontClass}>
      <head>
        <title>We'll be back soon</title>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/assets/images/logo/favicon-32x32.png" sizes="32x32" type="image/png" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap-icons/bootstrap-icons.min.css" />
        <link rel="stylesheet" href="/assets/css/style.css" />
      </head>
      <body>
        <Maintenance />
      </body>
    </html>
  );
}
