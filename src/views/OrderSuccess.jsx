'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useBusiness } from '@/context/BusinessContext';
import { money, productImage } from '@/utils/product';

const PAY = { 'Cash On Delivery': 'Cash on delivery', SSL: 'Card payment', Stripe: 'Card payment', AamarPay: 'Card payment', Paypal: 'PayPal', Bkash: 'bKash', Nagad: 'Nagad', 'Send Money': 'Mobile banking (Send Money)' };

const longDate = (d) => {
  const x = new Date(`${String(d || '').slice(0, 10)}T00:00:00`);
  return Number.isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

/** "Order received": the order checkout just placed (kept for this tab in sessionStorage). */
export default function OrderSuccess({ given }) {
  const { currencySymbol, info } = useBusiness();
  const m = (n) => money(n, currencySymbol);
  const [order, setOrder] = useState(given ?? null);
  const [loaded, setLoaded] = useState(given !== undefined);

  useEffect(() => {
    // an order handed in (the payment return page) wins over this tab's last order
    if (given !== undefined) { setOrder(given); setLoaded(true); return; }
    let o = null;
    try { o = JSON.parse(sessionStorage.getItem('gv_last_order')); } catch { /* ignore */ }
    setOrder(o || null);
    setLoaded(true);
  }, [given]);

  if (loaded && !order) {
    return (
      <main className="gv-container pb-5">
        <div className="gv-success">
          <div className="gv-box text-center">
            <h2 className="gv-success-title">No recent order</h2>
            <p className="text-muted mb-4">We could not find an order placed in this browser.</p>
            <div className="gv-dash-actions justify-content-center">
              <Link href="/account/orders" className="btn-gv btn-gv-dark">My orders</Link>
              <Link href="/shop" className="btn-gv">Continue shopping</Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const o = order || {};
  const lines = o.products || [];
  const cod = o.payment_type === 'Cash On Delivery';
  // Send Money: the store checks the payment first; whatever was not sent is paid on delivery
  const sm = o.payment_type === 'Send Money' ? (o.send_money || {}) : null;
  const smRest = sm ? Math.max(0, Math.round((Number(o.total_amount) - Number(sm.amount || 0)) * 100) / 100) : 0;
  const addr = o.shipping_address || {};
  // the store's own "what happens next" list (admin > business settings); the design's three steps otherwise
  const steps = (Array.isArray(info?.step_after_order_success) ? info.step_after_order_success : []).filter((s) => String(s || '').trim());
  const STEP_ICONS = ['bi-envelope-check', 'bi-box-seam', 'bi-truck', 'bi-cash-coin', 'bi-emoji-smile'];
  // the order number alone does not open the tracking page - the phone it was placed with does
  const trackHref = `/track-order?order=${encodeURIComponent(o.unique_code || '')}${addr.phone ? `&phone=${encodeURIComponent(addr.phone)}` : ''}`;

  return (
    <main className="gv-container pb-5">
      <div className="gv-success">
        <div className="gv-box text-center">
          <div className="gv-success-icon"><i className="bi bi-check2"></i></div>
          <h2 className="gv-success-title">Thank you for your order!</h2>
          <p className="text-muted mb-0">We&apos;ve received your order and emailed you a confirmation with all the details.</p>
          <dl className="gv-order-meta">
            <div><dt>Order number</dt><dd>#{o.invoice_no || o.unique_code || ''}</dd></div>
            <div><dt>Date</dt><dd>{longDate(o.date)}</dd></div>
            <div><dt>Total</dt><dd>{m(o.total_amount)}</dd></div>
            <div><dt>Payment</dt><dd>{PAY[o.payment_type] || o.payment_type || ''}</dd></div>
          </dl>
          {sm ? (
            <p className="gv-pay-note text-start mb-4">
              <i className="bi bi-hourglass-split"></i>
              <span>
                <span>We are checking your payment.</span> <b>{m(sm.amount)}</b> · TrxID <b data-no-i18n="">{sm.transaction_id}</b>
                <small className="d-block">
                  <span>Your order is packed once we confirm it.</span>
                  {smRest > 0 ? <> <span>Pay the rest on delivery:</span> <b>{m(smRest)}</b></> : null}
                </small>
              </span>
            </p>
          ) : null}
          <div className="gv-dash-actions justify-content-center">
            <Link href={trackHref} className="btn-gv btn-gv-dark"><i className="bi bi-truck"></i>Track your order</Link>
            <Link href="/shop" className="btn-gv">Continue shopping</Link>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-7">
            <div className="gv-box h-100">
              <h2 className="gv-dash-title">Order details</h2>
              <ul className="gv-track-items">
                {lines.map((l) => (
                  <li key={l.id}>
                    <div className="gv-prod">
                      <span className="gv-cart-thumb"><img src={productImage(l.product)} alt={l.product?.name} loading="lazy" data-ph="" /></span>
                      <div><b>{l.product?.name}</b><small>Qty {Number(l.quantity)}</small></div>
                    </div>
                    <span>{m(l.subtotal_price)}</span>
                  </li>
                ))}
                <li className="gv-sub"><span>Subtotal</span><span>{m(o.sub_total)}</span></li>
                {Number(o.discount_coupon_amount) ? <li className="gv-sub"><span>Discount</span><span>−{m(o.discount_coupon_amount)}</span></li> : null}
                <li className="gv-sub"><span>Shipping</span><span>{Number(o.shipping_charge) ? m(o.shipping_charge) : 'Free'}</span></li>
                <li className="total"><span>Total</span><span>{m(o.total_amount)}</span></li>
              </ul>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="gv-box h-100">
              <h2 className="gv-dash-title">Shipping to</h2>
              <address className="gv-address mb-4">
                <b>{addr.name}</b>
                {addr.address}<br />
                {[addr.city, addr.zip_code].filter(Boolean).join(' ')}{addr.city || addr.zip_code ? <br /> : null}
                {addr.country}
              </address>
              <h2 className="gv-dash-title">What happens next</h2>
              <ol className="gv-next-steps">
                {steps.length ? steps.map((step, i) => (
                  <li key={step}><i className={`bi ${STEP_ICONS[i % STEP_ICONS.length]}`}></i><span>{step}</span></li>
                )) : (
                  <>
                    <li><i className="bi bi-envelope-check"></i><span><b>Confirmation email</b>Your order details are on their way to your inbox.</span></li>
                    <li><i className="bi bi-box-seam"></i><span><b>We pack your order</b>You&apos;ll get a tracking number as soon as it ships.</span></li>
                    {sm
                      ? <li><i className="bi bi-shield-check"></i><span><b>We check your payment</b>We match your TrxID with our account, then confirm the order.</span></li>
                      : cod
                        ? <li><i className="bi bi-cash-coin"></i><span><b>Pay on delivery</b>Have {m(o.total_amount)} ready when your parcel arrives.</span></li>
                        : <li><i className="bi bi-credit-card"></i><span><b>Payment received</b>Your payment of {m(o.total_amount)} is confirmed.</span></li>}
                  </>
                )}
              </ol>
            </div>
          </div>
        </div>

        <p className="text-center text-muted small mb-0">Have an account? Follow this order any time in <Link href="/account/orders" className="gv-link">My orders</Link>.</p>
      </div>
    </main>
  );
}
