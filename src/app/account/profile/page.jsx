import AccountShell from '@/components/account/AccountShell';
import { Profile } from '@/views/account/Settings';

export const metadata = { title: 'Profile & Password' };

export default function Page() {
  return (
    <AccountShell title="Profile & Password" trail={[['Profile']]}>
      <Profile />
    </AccountShell>
  );
}
