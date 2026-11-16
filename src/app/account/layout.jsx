import { privateMetadata } from '@/lib/seo.jsx';

// the customer's own pages stay out of search results
export const metadata = { ...privateMetadata('My Account'), title: { default: 'My Account', template: '%s — Glamvish' } };

export default function AccountLayout({ children }) {
  return children;
}
