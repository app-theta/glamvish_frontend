/* Sample store data in the exact shape the Laravel API answers with
   (BusinessInfoResource, CategoryResource, BrandResource, ColourResource, SliderResource,
   PageMetaSeoResource). Taken from the static HTML design, so the site looks the same. */

import { privacyPolicy, termsCondition } from './policies';

const IMG = '/assets/images';

export const business = {
  id: 1,
  name: 'Glamvish',
  email: 'info@glamvish.com',
  logo: `${IMG}/logo/glamvish-logo.png`,
  favicon: `${IMG}/logo/favicon-32x32.png`,
  address: 'Mohakhali DOHS',
  zip_code: '1206',
  area: 'Mohakhali',
  city: 'Dhaka',
  country: 'Bangladesh',
  phone: '+123 456 7890',
  site_currency: 'USD',
  currency_symbol: '$',
  features: {
    is_coupon: true,
    enable_campaign: true,
    enable_hotdeal_product: true,
    enable_featured_product: true,
    product_reels: false,
    email_verification: false,
    phone_verification: false,
    newsletter_popup: true,
    is_subscribe_newsletter: true,
    open_cart: true,
    draft_orders: false,
    show_breedcrumb: true,
    user_wishlist: true,
    facebook_status: true,
    google_status: true,
    enable_fraud_check: false,
    enable_meta_seo: true,
    facebook_pixel_status: false,
    customer_live_chat: true,
  },
  social_login: { google_client_id: null, facebook_app_id: null },
  shipping: {
    inside_city_charge_amount: 10,
    outside_city_charge_amount: 15,
    max_shipping_charge_free_amount: 150,
  },
  // the design's three: cash on delivery, card (SSLCommerz), bKash
  payment_methods: {
    cash_on_delivery: true,
    bkash_status: true,
    nagad_status: false,
    sslcommerz_status: true,
    aamarpay_status: false,
    stripe_status: false,
    paypal_status: false,
  },
  // no colours picked: the template's own (style.css :root)
  theme: {},
  step_after_order_success: null,
  facebook_pixel_id: null,
  youtube_link: 'https://www.youtube.com/',
  facebook_link: 'https://www.facebook.com/',
  x_link: 'https://x.com/',
  instagram_link: 'https://www.instagram.com/',
  linkedin_link: null,
  // policy pages (HTML) - the design's text
  privacy_policy: privacyPolicy,
  terms_condition: termsCondition,
  return_policy: null,
  refund_policy: null,
  shipping_policy: null,
};

export const categories = [
  { id: 1, parent_id: null, name: 'Skincare', slug: 'skincare', image: `${IMG}/category/luchiana_cate2_115x115.jpg`, icon: null, banner_image: null, products_count: 3 },
  { id: 2, parent_id: null, name: 'Haircare', slug: 'haircare', image: `${IMG}/category/luchiana_cate6_115x115.jpg`, icon: null, banner_image: null, products_count: 2 },
  { id: 3, parent_id: null, name: 'Bath & Body', slug: 'bath-body', image: `${IMG}/category/luchiana__cate1_115x115.jpg`, icon: null, banner_image: null, products_count: 0 },
  { id: 4, parent_id: null, name: 'Beauty', slug: 'beauty', image: `${IMG}/category/luchiana_cate5_115x115.jpg`, icon: null, banner_image: null, products_count: 8 },
  { id: 5, parent_id: null, name: 'Fashion Accessories', slug: 'fashion-accessories', image: `${IMG}/category/luchiana_cate4_115x115.jpg`, icon: null, banner_image: null, products_count: 0 },
  { id: 6, parent_id: null, name: 'Fragrances', slug: 'fragrances', image: `${IMG}/category/luchiana_cate3_115x115.jpg`, icon: null, banner_image: null, products_count: 3 },
];

export const brands = [
  { id: 1, name: 'Aerin', slug: 'aerin', image: `${IMG}/brand/luchiana_brand_1.jpg` },
  { id: 2, name: 'Fable&Mane', slug: 'fable-mane', image: `${IMG}/brand/luchiana_brand_2.jpg` },
  { id: 3, name: 'Loreal', slug: 'loreal', image: `${IMG}/brand/luchiana_brand_3.jpg` },
  { id: 4, name: 'Mac', slug: 'mac', image: `${IMG}/brand/luchiana_brand_4.jpg` },
  { id: 5, name: 'Schwarzkopf', slug: 'schwarzkopf', image: null },
];

export const colours = [
  { id: 1, name: 'Black', colour_code: '#111111' },
  { id: 2, name: 'Brown', colour_code: '#8a5a36' },
  { id: 3, name: 'Red', colour_code: '#d71f1f' },
];

export const sliders = [
  { id: 1, title: 'Premium', image: `${IMG}/banner/luchiana_banner_1.jpg`, url: '/shop' },
  { id: 2, title: 'Touch', image: `${IMG}/banner/luchiana_banner_2.jpg`, url: '/shop' },
];

// basic/banners - the design's home page banners (Header on top, Bottom near the end)
export const banners = [
  { id: 1, position: 'Header', title: 'Premium', subtitle: 'Package', image: `${IMG}/banner/luchiana_banner_1.jpg`, url: '/shop' },
  { id: 2, position: 'Header', title: 'Touch', subtitle: 'New Brand', image: `${IMG}/banner/luchiana_banner_2.jpg`, url: '/shop' },
  { id: 3, position: 'Bottom', title: 'My Roses', subtitle: 'Collection', image: `${IMG}/brand/luchiana_brand_4.jpg`, url: '/shop' },
  { id: 4, position: 'Bottom', title: '15% Off', subtitle: 'Hair Health', image: `${IMG}/brand/luchiana_brand_2.jpg`, url: '/shop?category=haircare' },
  { id: 5, position: 'Bottom', title: '20% Off', subtitle: 'Bodyshowers', image: `${IMG}/brand/luchiana_brand_3.jpg`, url: '/shop?category=bath-body' },
];

const homeDescription = 'Shop natural skincare, makeup, fragrance and hair care at Glamvish — cruelty-free beauty with a 30-day money back warranty.';

export const seoMeta = {
  id: 1,
  home_description: homeDescription,
  home_keywords: 'skincare, haircare, bath & body, beauty, fashion accessories, fragrances, cosmetics, Glamvish',
  home_robots: 'index, follow',
  home_canonical_url: null,
  about_description: 'Glamvish makes natural, cruelty-free skincare, makeup, fragrance and hair care. Discover our story and what we believe in.',
  about_keywords: null,
  about_robots: 'index, follow',
  about_canonical_url: null,
  contact_description: 'Contact Glamvish by phone, email or our contact form. We are open from 0600 hr to 2300 hr.',
  contact_keywords: null,
  contact_robots: 'index, follow',
  contact_canonical_url: null,
  privacy_description: 'How Glamvish collects, uses and protects your personal information.',
  privacy_keywords: null,
  privacy_robots: 'index, follow',
  privacy_canonical_url: null,
  terms_description: 'The terms and conditions for using the Glamvish website and buying from our shop.',
  terms_keywords: null,
  terms_robots: 'index, follow',
  terms_canonical_url: null,
  author: 'Glamvish',
  og_title: 'Beauty & Cosmetics — Glamvish',
  og_description: homeDescription,
  og_type: 'website',
  og_url: null,
  og_image: `${IMG}/banner/luchiana_banner_1.jpg`,
  og_site_name: 'Glamvish',
  twitter_card: 'summary_large_image',
  twitter_title: 'Beauty & Cosmetics — Glamvish',
  twitter_description: homeDescription,
  twitter_image: `${IMG}/banner/luchiana_banner_1.jpg`,
};

/** basic/all/list - what allBasicApiList() returns. */
export const bundle = {
  business,
  categoryLists: categories,
  brandLists: brands,
  colourLists: colours,
  sliderLists: sliders,
  bannerLists: banners,
  seoMetaInfos: seoMeta,
};
