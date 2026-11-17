import { notFound } from 'next/navigation';
import LegalPage from './LegalPage';
import { getBundle } from '@/lib/api-server.js';
import { policyByField } from '@/lib/policies';
import { pageMetadata } from '@/lib/seo.jsx';

/* Return / refund / shipping policy pages: the text from business/info; a policy the store has
   not written is a 404 (and is left out of the footer and the sitemap). */

export function policyMetadata(field) {
  const p = policyByField(field);
  return pageMetadata({ title: p.title, description: p.description, path: p.path });
}

export default async function PolicyPage({ field }) {
  const { bundle } = await getBundle();
  const html = bundle?.business?.[field];
  if (!String(html || '').trim()) notFound();
  return <LegalPage title={policyByField(field).title} html={html} />;
}
