import AccountShell from '@/components/account/AccountShell';
import { ReturnsList } from '@/views/account/Returns';

export const metadata = { title: 'My Returns' };

export default function Page() {
  return (
    <AccountShell title="My Returns" trail={[['Returns']]}>
      <ReturnsList />
    </AccountShell>
  );
}
