import LegalPage from '@/components/common/LegalPage';
import { getBundle } from '@/lib/api-server.js';
import { pageMetadata, siteInfo } from '@/lib/seo.jsx';

export const revalidate = 300;

export async function generateMetadata() {
  const { seo } = await siteInfo();
  return pageMetadata({
    title: 'Terms & Conditions',
    description: seo.terms_description || 'The terms and conditions for using the Glamvish website and buying from our shop.',
    keywords: seo.terms_keywords,
    robots: seo.terms_robots,
    path: '/terms',
  });
}

export default async function TermsPage() {
  const { bundle } = await getBundle();
  return <LegalPage title="Terms & Conditions" html={bundle?.business?.terms_condition} />;
}
