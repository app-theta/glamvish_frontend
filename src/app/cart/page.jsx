import Cart from '@/views/Cart.jsx';
import PageHead from '@/components/common/PageHead';
import { privateMetadata } from '@/lib/seo.jsx';

export const metadata = privateMetadata('Shopping Cart');

export default function CartPage() {
  return (
    <>
      <PageHead title="Shopping Cart" trail={[['Cart']]} ld={false} />
      <Cart />
    </>
  );
}
