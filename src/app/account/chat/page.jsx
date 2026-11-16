import AccountShell from '@/components/account/AccountShell';
import { Chat } from '@/views/account/Settings';

export const metadata = { title: 'Live Chat' };

export default function Page() {
  return (
    <AccountShell title="Live Chat" trail={[['Live chat']]}>
      <Chat />
    </AccountShell>
  );
}
