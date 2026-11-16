import AccountShell from '@/components/account/AccountShell';
import { OrderDetails } from '@/views/account/Orders';

const decodeParams = (p) => ({ id: decodeURIComponent(p.id) });

export const metadata = { title: 'Order Details' };

export default async function Page({ params }) {
  const { id } = decodeParams(await params);
  return (
    <AccountShell title="Order Details" trail={[['Orders', '/account/orders'], [`#${id}`]]}>
      <OrderDetails id={id} />
    </AccountShell>
  );
}
