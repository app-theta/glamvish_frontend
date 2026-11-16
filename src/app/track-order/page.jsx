import { Suspense } from 'react';
import TrackOrder from '@/views/TrackOrder.jsx';
import PageHead from '@/components/common/PageHead';
import { pageMetadata } from '@/lib/seo.jsx';

export async function generateMetadata() {
  const meta = await pageMetadata({
    title: 'Track Your Order',
    description: 'Track your Glamvish order with your order ID and phone number.',
    path: '/track-order',
  });
  return { ...meta, robots: { index: false, follow: true } };
}

export default function TrackOrderPage() {
  return (
    <>
      <PageHead title="Track Your Order" trail={[['Track Order']]} ld={false} />
      <Suspense><TrackOrder /></Suspense>
    </>
  );
}
