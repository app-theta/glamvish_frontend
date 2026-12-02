'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { checkout as checkoutApi, orders as ordersApi } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useBusiness } from '@/context/BusinessContext';
import { useCart } from '@/context/CartContext';
import { PAY_LABELS, PayPalCharge } from './Checkout';
import OrderSuccess from './OrderSuccess';

/**
 * Where the backend sends the customer after an online payment (bKash, Nagad, SSLCommerz, AamarPay,
 * Stripe, PayPal): /order/success?order=<unique_code>&token=<signed>&invoice=… or
 * /order/cancel?order=…&token=…&invoice=…&method=…&message=… (redirectToFrontendAfterPayment).
 * Not paid: "Pay now" opens a fresh payment for the same order (checkout/pay) - no second order.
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

  // the order as it is now (paid / still waiting / cancelled) - both pages need it
  useEffect(() => {
    if (status === 'success') clear(); // paid: the cart is done with
    let alive = true;
    if (!code || !token) { setOrder(null); return undefined; }
    ordersApi.track({ unique_code: code, token })
      .then((res) => { if (alive) setOrder(res?.order || null); })
      .catch(() => { if (alive) setOrder(null); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, code]);

  // an old "not completed" link opened after the order was paid after all (Pay now, a late gateway
  // confirmation): the order is paid - show it as such, never offer to pay it again
  const paid = order?.sale_paid_status === 'Paid';
  useEffect(() => {
    if (paid && status !== 'success') clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paid, status]);

  if (status === 'success' || paid) {
    if (order === undefined) {
      return <main className="gv-container pb-5"><div className="gv-success"><div className="gv-box text-center text-muted">Loading your order…</div></div></main>;
    }
    return <OrderSuccess given={order} />;
  }

  const cancelled = order?.sale_status === 'Cancelled';
  const trackHref = code ? `/track-order?order=${encodeURIComponent(code)}${token ? `&token=${encodeURIComponent(token)}` : ''}` : null;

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

          {order === undefined ? <p className="text-muted mt-4 mb-0">Loading your order…</p> : null}
          {order && !cancelled ? <PayAgain code={code} token={token} order={order} initial={sp.get('method') || order.payment_type} /> : null}
          {cancelled ? (
            <p className="gv-pay-note text-start mt-4"><i className="bi bi-info-circle"></i>
              <span>This order was cancelled because it was not paid in time. Please place a new order - your cart still has the items.</span>
            </p>
          ) : null}

          <div className="gv-dash-actions justify-content-center mt-4">
            {!order || cancelled ? <Link href="/checkout" className="btn-gv btn-gv-dark"><i className="bi bi-bag"></i>Go to checkout</Link> : null}
            {trackHref ? <Link href={trackHref} className="btn-gv"><i className="bi bi-truck"></i>Track your order</Link> : null}
            <Link href="/contact" className="btn-gv">Contact us</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

/**
 * "Pay now" for the same order - with the method picked at checkout or another online one.
 * Here (payment not completed) and on the account's order page (the API sends pay_token there).
 */
export function PayAgain({ code, token, order, initial, children }) {
  const { enabledPayments, currencySymbol, info } = useBusiness();
  // online gateways only: cash and Send Money (checked by the store) are not "pay now" methods
  const online = enabledPayments.filter((type) => type !== 'Cash On Delivery' && type !== 'Send Money');
  const [method, setMethod] = useState(online.includes(initial) ? initial : online[0] || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!online.length) return null;

  const payNow = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await checkoutApi.pay({ unique_code: code, token, payment_type: method });
      if (res?.payment_url) { window.location.href = res.payment_url; return; }
      setError('The payment could not be started. Please try again.');
    } catch (err) {
      setError(parseApiError(err, 'The payment could not be started. Please try again.').message);
    }
    setBusy(false);
  };

  return (
    <div className="gv-pay-again text-start mt-4">
      <h3 className="gv-pay-again-title">Pay for this order</h3>
      {children}
      <div className="row g-3 gv-pay-grid">
        {online.map((type) => {
          const [label, note] = PAY_LABELS[type] || [type, ''];
          return (
            <div className="col-sm-6" key={type}>
              <label className="gv-pay">
                <input type="radio" name="payAgain" value={type} checked={method === type} onChange={() => setMethod(type)} />{label}<small>{note}</small>
              </label>
            </div>
          );
        })}
      </div>
      {method === 'Paypal' ? <PayPalCharge total={order.total_amount} symbol={currencySymbol} charge={info?.paypal_charge} /> : null}
      {error ? <p className="gv-rt-error mt-3 mb-0">{error}</p> : null}
      <button type="button" className="btn-gv btn-gv-dark w-100 mt-3" disabled={busy || !method} onClick={payNow}>
        <i className="bi bi-lock"></i>{busy ? 'Opening the payment…' : 'Pay now'}
      </button>
    </div>
  );
}
