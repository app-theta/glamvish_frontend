import { Suspense } from 'react';
import { ResetPassword } from '@/views/Auth.jsx';
import PageHead from '@/components/common/PageHead';

export const metadata = {
  title: 'New Password',
  description: 'Set a new password for your Glamvish account.',
  alternates: { canonical: '/reset-password' },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <>
      <PageHead title="New Password" trail={[['Sign in', '/login'], ['New password']]} ld={false} />
      <Suspense><ResetPassword /></Suspense>
    </>
  );
}
