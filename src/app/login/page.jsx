import { Suspense } from 'react';
import { Login } from '@/views/Auth.jsx';
import PageHead from '@/components/common/PageHead';

export const metadata = {
  title: 'Sign in',
  description: 'Sign in to your Glamvish account to see your orders, wishlist and saved details.',
  alternates: { canonical: '/login' },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <>
      <PageHead title="Sign in" trail={[['Sign in']]} ld={false} />
      <Suspense><Login /></Suspense>
    </>
  );
}
