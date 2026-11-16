import AccountShell from '@/components/account/AccountShell';
import { DeleteAccount } from '@/views/account/Settings';

export const metadata = { title: 'Delete Account' };

export default function Page() {
  return (
    <AccountShell title="Delete Account" trail={[['Delete account']]}>
      <DeleteAccount />
    </AccountShell>
  );
}
