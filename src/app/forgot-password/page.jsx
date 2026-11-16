import { Suspense } from 'react';
import { ForgotPassword } from '@/views/Auth.jsx';
import PageHead from '@/components/common/PageHead';

export const metadata = {
  title: 'Forgot Password',
  description: 'Reset the password of your Glamvish account.',
  alternates: { canonical: '/forgot-password' },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <>
      <PageHead title="Forgot Password" trail={[['Sign in', '/login'], ['Forgot password']]} ld={false} />
      <Suspense><ForgotPassword /></Suspense>
    </>
  );
}
