import AccountShell from '@/components/account/AccountShell';
import { Wishlist } from '@/views/account/Saved';

export const metadata = { title: 'My Wishlist' };

export default function Page() {
  return (
    <AccountShell title="My Wishlist" trail={[['Wishlist']]}>
      <Wishlist />
    </AccountShell>
  );
}
