import OrderSuccess from '@/views/OrderSuccess.jsx';
import PageHead from '@/components/common/PageHead';
import { privateMetadata } from '@/lib/seo.jsx';

export const metadata = privateMetadata('Order Received');

export default function OrderSuccessPage() {
  return (
    <>
      <PageHead title="Order Received" trail={[['Cart', '/cart'], ['Checkout', '/checkout'], ['Order received']]} ld={false} />
      <OrderSuccess />
    </>
  );
}
