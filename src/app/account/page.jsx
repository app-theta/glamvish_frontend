import AccountShell from '@/components/account/AccountShell';
import { Dashboard } from '@/views/account/Orders';

export const metadata = { title: 'My Account' };

export default function Page() {
  return (
    <AccountShell title="My Account" trail={null}>
      <Dashboard />
    </AccountShell>
  );
}
