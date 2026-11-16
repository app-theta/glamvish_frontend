'use client';

import Link from 'next/link';
import { useBusiness } from '@/context/BusinessContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import QtyInput from '@/components/product/QtyInput';
import { money } from '@/utils/product';

/** Shipping for the summary: free above the store's limit, else the inside-city charge. */
export function shippingFor(subtotal, shipping, area = 'inside_city') {
  if (!subtotal) return 0;
  if (shipping.freeAbove && subtotal >= shipping.freeAbove) return 0;
  return area === 'outside_city' ? shipping.outside : shipping.inside;
}

export default function Cart() {
  const { currencySymbol, shipping } = useBusiness();
  const { items, subtotal, coupon, setQty, remove, ready } = useCart();
  const toast = useToast();
  const m = (n) => money(n, currencySymbol);
  const discount = coupon ? Number(coupon.discount_amount || 0) : 0;
  const ship = shippingFor(subtotal, shipping);
  const empty = ready && !items.length;

  return (
    <main className="gv-container pb-5" style={{ maxWidth: '1240px' }}>
      <div id="cartEmpty" className={`gv-box gv-empty${empty ? '' : ' d-none'}`}>
        <i className="bi bi-bag"></i>
        <h2 className="gv-title mt-3 mb-3" style={{ fontSize: '26px' }}>Your cart is empty</h2>
        <p className="text-muted mb-4">Looks like you haven&apos;t added anything yet.</p>
        <Link href="/shop" className="btn-gv">Return to shop</Link>
      </div>
      <div id="cartWrap" className={`row g-4${empty ? ' d-none' : ''}`}>
        <div className="col-lg-8">
          <div className="gv-box">
            <table className="gv-cart-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="c-price">Price</th>
                  <th>Quantity</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody id="cartBody">
                {items.map((i) => (
                  <tr key={`${i.product_id}-${i.barcode_id}`}>
                    <td className="c-prod">
                      <div className="d-flex align-items-center gap-3">
                        <div className="gv-cart-thumb"><img src={i.img} alt={i.name} data-ph="" /></div>
                        <div>
                          <div className="gv-cart-name"><Link href={`/product/${i.slug || i.product_id}`}>{i.name}</Link></div>
                          <small className="text-muted">{[i.cat, i.combination].filter(Boolean).join(' · ')}</small>
                        </div>
                      </div>
                    </td>
                    <td className="c-price">{m(i.price)}</td>
                    <td><QtyInput value={i.qty} onChange={(q) => q !== '' && setQty(i, q)} /></td>
                    <td className="text-end">
                      <b>{m(i.price * i.qty)}</b>{' '}
                      <button className="gv-remove ms-2" aria-label="Remove" onClick={() => { remove(i); toast('Item removed'); }}><i className="bi bi-x"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="d-flex flex-wrap justify-content-between gap-3 mt-4">
              <Link href="/shop" className="btn-gv">Continue shopping</Link>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="gv-box gv-summary">
            <h4>Cart totals</h4>
            <div className="row-line"><span>Subtotal</span><span>{m(subtotal)}</span></div>
            <div className={`row-line${discount ? '' : ' d-none'}`}><span>Discount</span><span>−{m(discount)}</span></div>
            <div className="row-line"><span>Shipping</span><span>{ship ? m(ship) : 'Free'}</span></div>
            <div className="row-line total"><span>Total</span><span>{m(subtotal - discount + ship)}</span></div>
            {shipping.freeAbove ? <p className="small text-muted">Free shipping on orders over {m(shipping.freeAbove).replace(/\.00$/, '')}.</p> : null}
            <Link href="/checkout" className="btn-gv btn-gv-dark w-100 mt-2">Proceed to checkout</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
