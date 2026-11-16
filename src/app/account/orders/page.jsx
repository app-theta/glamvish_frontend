import { Suspense } from 'react';
import AccountShell from '@/components/account/AccountShell';
import { OrderHistory } from '@/views/account/Orders';

export const metadata = { title: 'My Orders' };

export default function Page() {
  return (
    <AccountShell title="My Orders" trail={[['Orders']]}>
      <Suspense><OrderHistory /></Suspense>
    </AccountShell>
  );
}
