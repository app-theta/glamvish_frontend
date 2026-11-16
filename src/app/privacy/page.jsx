import LegalPage from '@/components/common/LegalPage';
import { getBundle } from '@/lib/api-server.js';
import { pageMetadata, siteInfo } from '@/lib/seo.jsx';

export const revalidate = 300;

export async function generateMetadata() {
  const { seo } = await siteInfo();
  return pageMetadata({
    title: 'Privacy Policy',
    description: seo.privacy_description || 'How Glamvish collects, uses and protects your personal information.',
    keywords: seo.privacy_keywords,
    robots: seo.privacy_robots,
    path: '/privacy',
  });
}

export default async function PrivacyPage() {
  const { bundle } = await getBundle();
  return <LegalPage title="Privacy Policy" html={bundle?.business?.privacy_policy} />;
}
