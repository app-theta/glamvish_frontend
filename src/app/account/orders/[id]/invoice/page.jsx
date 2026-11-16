import AccountShell from '@/components/account/AccountShell';
import { Invoice } from '@/views/account/Orders';

const decodeParams = (p) => ({ id: decodeURIComponent(p.id) });

export const metadata = { title: 'Invoice' };

export default async function Page({ params }) {
  const { id } = decodeParams(await params);
  return (
    <AccountShell title="Invoice" trail={[['Orders', '/account/orders'], [`#${id}`, `/account/orders/${id}`], ['Invoice']]} plain>
      <Invoice id={id} />
    </AccountShell>
  );
}
