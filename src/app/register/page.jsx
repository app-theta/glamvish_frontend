import { Suspense } from 'react';
import { Register } from '@/views/Auth.jsx';
import PageHead from '@/components/common/PageHead';

export const metadata = {
  title: 'Create account',
  description: 'Create a Glamvish account to check out faster, follow your orders and save your wishlist.',
  alternates: { canonical: '/register' },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <>
      <PageHead title="Create account" trail={[['Register']]} ld={false} />
      <Suspense><Register /></Suspense>
    </>
  );
}
