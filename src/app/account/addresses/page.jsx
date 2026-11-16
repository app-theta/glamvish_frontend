import AccountShell from '@/components/account/AccountShell';
import { Addresses } from '@/views/account/Saved';

export const metadata = { title: 'My Addresses' };

export default function Page() {
  return (
    <AccountShell title="My Addresses" trail={[['Addresses']]}>
      <Addresses />
    </AccountShell>
  );
}
