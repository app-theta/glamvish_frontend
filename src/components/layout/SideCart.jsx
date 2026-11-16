'use client';

import Link from 'next/link';
import { useBusiness } from '@/context/BusinessContext';
import { useCart } from '@/context/CartContext';
import QtyInput from '@/components/product/QtyInput';
import { money } from '@/utils/product';

export default function SideCart() {
  const { currencySymbol, shipping } = useBusiness();
  const { items, count, subtotal, setQty, remove } = useCart();
  const freeAbove = shipping.freeAbove;
  const left = freeAbove - subtotal;

  return (
    <div className="offcanvas offcanvas-end gv-sidecart" tabIndex={-1} id="sideCart" aria-labelledby="sideCartTitle">
      <div className="offcanvas-header">
        <h5 className="offcanvas-title" id="sideCartTitle">Shopping cart <span className="text-muted">(<span>{count}</span>)</span></h5>
        <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
      </div>
      <div className="offcanvas-body">
        <div className="gv-sc-free">
          {items.length && freeAbove > 0 ? (
            <>
              {left > 0
                ? <>Add <b>{money(left, currencySymbol)}</b> more for free shipping</>
                : <>You&apos;ve got <b>free shipping!</b></>}
              <div className="bar"><span style={{ width: `${Math.min(100, (subtotal / freeAbove) * 100)}%` }}></span></div>
            </>
          ) : null}
        </div>
        <ul className="gv-sc-list">
          {items.map((i) => (
            <li key={`${i.product_id}-${i.barcode_id}`}>
              <div className="thumb"><img src={i.img} alt={i.name} data-ph="" /></div>
              <div>
                <Link href={`/product/${i.slug || i.product_id}`} className="name">{i.name}</Link>
                <QtyInput value={i.qty} onChange={(q) => q !== '' && setQty(i, q)} />
              </div>
              <div className="price">
                <button className="gv-remove p-0 d-block ms-auto mb-2" aria-label="Remove" onClick={() => remove(i)}><i className="bi bi-x"></i></button>
                {money(i.price * i.qty, currencySymbol)}
              </div>
            </li>
          ))}
        </ul>
        <div className={`gv-sc-empty${items.length ? ' d-none' : ''}`}>
          <i className="bi bi-bag"></i>
          <p>Your cart is currently empty.</p>
          <Link href="/shop" className="btn-gv">Return to shop</Link>
        </div>
      </div>
      <div className={`gv-sc-foot${items.length ? '' : ' d-none'}`}>
        <div className="d-flex justify-content-between mb-3"><span className="gv-sc-label">Subtotal</span><b>{money(subtotal, currencySymbol)}</b></div>
        <div className="d-grid gap-2">
          <Link href="/cart" className="btn-gv">View cart</Link>
          <Link href="/checkout" className="btn-gv btn-gv-dark">Checkout</Link>
        </div>
      </div>
    </div>
  );
}
