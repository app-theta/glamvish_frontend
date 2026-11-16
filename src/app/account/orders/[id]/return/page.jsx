import AccountShell from '@/components/account/AccountShell';
import { ReturnRequest } from '@/views/account/Returns';

const decodeParams = (p) => ({ id: decodeURIComponent(p.id) });

export const metadata = { title: 'Request a Return' };

export default async function Page({ params }) {
  const { id } = decodeParams(await params);
  return (
    <AccountShell title="Request a Return" trail={[['Returns', '/account/returns'], ['Request a return']]}>
      <ReturnRequest id={id} />
    </AccountShell>
  );
}
