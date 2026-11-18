'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { orders as ordersApi } from '@/api/endpoints';
import { useCart } from '@/context/CartContext';
import OrderSuccess from './OrderSuccess';

/**
 * Where the backend sends the customer after an online payment (bKash, Nagad, SSLCommerz, AamarPay,
 * Stripe, PayPal): /order/success?order=<unique_code>&token=<signed>&message=… or /order/cancel?order=…&message=…
 * (redirectToFrontendAfterPayment in the Laravel helpers).
 */
export default function PaymentReturn({ status }) {
  const sp = useSearchParams();
  const code = sp.get('order') || '';
  const message = sp.get('message') || '';
  // the number the customer knows the order by (order= is a long random key)
  const invoice = sp.get('invoice') || '';
  // signed by the backend on the return link: opens the order without asking for the phone
  const token = sp.get('token') || '';
  const { clear } = useCart();
  const [order, setOrder] = useState(undefined);

  useEffect(() => {
    if (status !== 'success') return undefined;
    // paid: the cart is done with
    clear();
    let alive = true;
    if (!code) { setOrder(null); return undefined; }
    ordersApi.track({ unique_code: code, token })
      .then((res) => { if (alive) setOrder(res?.order || null); })
      .catch(() => { if (alive) setOrder(null); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, code]);

  if (status === 'success') {
    if (order === undefined) {
      return <main className="gv-container pb-5"><div className="gv-success"><div className="gv-box text-center text-muted">Loading your order…</div></div></main>;
    }
    return <OrderSuccess given={order} />;
  }

  return (
    <main className="gv-container pb-5">
      <div className="gv-success">
        <div className="gv-box text-center">
          <div className="gv-success-icon"><i className="bi bi-x-lg"></i></div>
          <h2 className="gv-success-title">Payment was not completed</h2>
          <p className="text-muted mb-0">{message || 'Your payment was cancelled or could not be confirmed. No money has been taken.'}</p>
          {invoice ? (
            <dl className="gv-order-meta">
              <div><dt>Order number</dt><dd>#{invoice}</dd></div>
            </dl>
          ) : null}
          <div className="gv-dash-actions justify-content-center">
            <Link href="/checkout" className="btn-gv btn-gv-dark"><i className="bi bi-arrow-repeat"></i>Try again</Link>
            {code ? <Link href={`/track-order?order=${encodeURIComponent(code)}${token ? `&token=${encodeURIComponent(token)}` : ''}`} className="btn-gv"><i className="bi bi-truck"></i>Track your order</Link> : null}
            <Link href="/contact" className="btn-gv">Contact us</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
