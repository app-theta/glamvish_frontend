import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import PaymentReturn from '@/views/PaymentReturn.jsx';
import PageHead from '@/components/common/PageHead';
import { privateMetadata } from '@/lib/seo.jsx';

// /order/success and /order/cancel - the backend's landing pages after an online payment
const TITLES = { success: 'Order Received', cancel: 'Payment Cancelled' };

export async function generateMetadata({ params }) {
  const { status } = await params;
  return privateMetadata(TITLES[status] || 'Order');
}

export default async function OrderReturnPage({ params }) {
  const { status } = await params;
  if (!TITLES[status]) notFound();
  return (
    <>
      <PageHead title={TITLES[status]} trail={[['Cart', '/cart'], ['Checkout', '/checkout'], [TITLES[status]]]} ld={false} />
      <Suspense><PaymentReturn status={status} /></Suspense>
    </>
  );
}
