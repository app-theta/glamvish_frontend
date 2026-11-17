/* The store's policy pages: admin > Settings > Privacy & Terms fills the texts (business/info).
   Footer, sitemap and the pages themselves read this one list. */

export const POLICIES = [
  { path: '/privacy', title: 'Privacy Policy', field: 'privacy_policy', footer: 'Privacy Policy' },
  { path: '/terms', title: 'Terms & Conditions', field: 'terms_condition', footer: 'Terms' },
  { path: '/return-policy', title: 'Return Policy', field: 'return_policy', footer: 'Returns', description: 'How to return a Glamvish order: time limits, condition of items and how to start a return.' },
  { path: '/refund-policy', title: 'Refund Policy', field: 'refund_policy', footer: 'Refunds', description: 'When and how Glamvish refunds an order, and how long it takes to reach you.' },
  { path: '/shipping-policy', title: 'Shipping Policy', field: 'shipping_policy', footer: 'Shipping', description: 'Glamvish delivery areas, charges and how long an order takes to arrive.' },
];

export const policyByField = (field) => POLICIES.find((p) => p.field === field);

/** The policies the store has written (privacy and terms always show - their pages have a fallback note). */
export const shownPolicies = (business) => POLICIES.filter((p) => ['privacy_policy', 'terms_condition'].includes(p.field) || String(business?.[p.field] || '').trim());
