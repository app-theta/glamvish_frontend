'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { basic } from '@/api/endpoints';
import { applyWebsiteTheme } from '@/theme/websiteTheme';

const BusinessContext = createContext(null);

/** Feature flags default to false, so the UI never shows something the store switched off. */
const EMPTY_FEATURES = {
  is_coupon: false,
  enable_campaign: false,
  enable_hotdeal_product: false,
  enable_featured_product: false,
  product_reels: false,
  email_verification: false,
  phone_verification: false,
  newsletter_popup: false,
  is_subscribe_newsletter: false,
  open_cart: false,
  draft_orders: false,
  show_breedcrumb: false,
  user_wishlist: false,
  facebook_status: false,
  google_status: false,
  enable_fraud_check: false,
  enable_meta_seo: false,
  facebook_pixel_status: false,
  customer_live_chat: false,
};

/** business/info flag -> the `payment_type` the checkout endpoint expects. */
export const PAYMENT_MAP = {
  // the design's three first (cash, card, bKash), then the rest the store switched on
  cash_on_delivery: 'Cash On Delivery',
  sslcommerz_status: 'SSL',
  bkash_status: 'Bkash',
  nagad_status: 'Nagad',
  aamarpay_status: 'AamarPay',
  stripe_status: 'Stripe',
  paypal_status: 'Paypal',
  // money sent by hand to the store's bKash / Nagad / Rocket number, checked by the store
  manual_payment_status: 'Send Money',
};

/**
 * `initial` is what the server already read ({ bundle, closed }) - the page renders with it
 * straight away. Only when the server got nothing does the browser ask the API itself.
 */
export function BusinessProvider({ initial = null, children }) {
  const seeded = Boolean(initial?.bundle || initial?.closed);
  const [data, setData] = useState(() => readBundle(initial?.bundle));
  const [loading, setLoading] = useState(!seeded);
  const [error, setError] = useState(null);
  const closed = initial?.closed ?? null;

  useEffect(() => {
    if (seeded) return undefined;
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const next = readBundle(await basic.all());
        if (!alive) return;
        setData(next);
        setError(next.info ? null : 'business/info unavailable');
        // the server could not write the colours into the page - paint them here
        applyWebsiteTheme(next.info?.theme);
      } catch {
        if (alive) setError('business/info unavailable');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [seeded]);

  const value = useMemo(() => {
    const { info } = data;
    const features = { ...EMPTY_FEATURES, ...(info?.features || {}) };
    const shipping = info?.shipping || {};
    const paymentMethods = info?.payment_methods || {};
    return {
      ...data,
      currencySymbol: info?.currency_symbol || '৳',
      currency: info?.site_currency || 'BDT',
      features,
      shipping: {
        inside: Number(shipping.inside_city_charge_amount ?? 0),
        outside: Number(shipping.outside_city_charge_amount ?? 0),
        freeAbove: Number(shipping.max_shipping_charge_free_amount ?? 0),
      },
      paymentMethods,
      enabledPayments: Object.entries(PAYMENT_MAP)
        .filter(([flag]) => paymentMethods[flag] === true)
        .map(([, type]) => type),
      // Send Money: the store's numbers [{ id, name, number, note }] and the least a customer may send
      sendMoney: info?.send_money || null,
      loading,
      error,
      closed,
    };
  }, [data, loading, error, closed]);

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
}

// a failed sub-call comes back as null / [] - only a real business record has an id
function readBundle(bundle) {
  return {
    info: bundle?.business?.id ? bundle.business : null,
    categories: asList(bundle?.categoryLists),
    brands: asList(bundle?.brandLists),
    colours: asList(bundle?.colourLists),
    // the shop's attribute filters: [{ id, name: 'Capacity', values: [{ id, name: '30 mL' }] }]
    attributes: asList(bundle?.attributeLists),
    sliders: asList(bundle?.sliderLists),
    // home page banners: [{ id, position: 'Header' | 'Bottom', title, subtitle, image, url }]
    banners: asList(bundle?.bannerLists),
    seoMeta: bundle?.seoMetaInfos || null,
  };
}

function asList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export function useBusiness() {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error('useBusiness must be used inside BusinessProvider');
  return ctx;
}
