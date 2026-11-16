import Checkout from '@/views/Checkout.jsx';
import PageHead from '@/components/common/PageHead';
import { privateMetadata } from '@/lib/seo.jsx';

export const metadata = privateMetadata('Checkout');

export default function CheckoutPage() {
  return (
    <>
      <PageHead title="Checkout" trail={[['Cart', '/cart'], ['Checkout']]} ld={false} />
      <Checkout />
    </>
  );
}
