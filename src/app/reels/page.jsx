import PageHead from '@/components/common/PageHead';
import Reels from '@/views/Reels.jsx';
import { api } from '@/lib/api-server.js';
import { pageMetadata } from '@/lib/seo.jsx';

export const revalidate = 300;

export async function generateMetadata() {
  return pageMetadata({
    title: 'Reels',
    description: 'Short videos of our beauty and skincare products - watch, like and shop in one tap.',
    path: '/reels',
  });
}

export default async function ReelsPage() {
  const reels = await api.reels();
  return (
    <>
      <PageHead title="Reels" trail={[['Reels']]} />
      <main className="gv-container pb-5">
        <Reels initial={reels} />
      </main>
    </>
  );
}
