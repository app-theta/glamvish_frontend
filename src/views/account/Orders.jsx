'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { account } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { useApi } from '@/hooks/useApi';
import { AddressBlock, ProdCell, ShipInfo, StatusBadge, TrackSteps, itemsCount } from '@/components/account/OrderParts';
import { openingHours } from '@/lib/site';
import { fullName, longDate, niceDate } from '@/utils/format';
import { money } from '@/utils/product';
import { logoSrc } from '@/utils/images';
import { PayAgain } from '@/views/PaymentReturn';
import SendMoneyFields, { emptySendMoney, sendMoneyPayload } from '@/components/common/SendMoneyFields';

// the API finds an order by its numeric id (orders/details/{id})
const orderHref = (o) => `/account/orders/${o.id}`;
const PAY = { 'Cash On Delivery': 'Cash on delivery', SSL: 'Card payment', Stripe: 'Card payment', AamarPay: 'Card payment', Paypal: 'PayPal', Bkash: 'bKash', Nagad: 'Nagad', 'Send Money': 'Mobile banking (Send Money)' };
const payLabel = (o) => o.payment_method || PAY[o.payment_type] || o.payment_type || '';
// Send Money: a word for the orders table under the status
const SEND_MONEY_NOTE = { Pending: 'Payment being checked', Rejected: 'Payment not accepted' };

/**
 * "Mobile banking (Send Money)" on the order page: where the payment stands - being checked,
 * approved (the rest is paid on delivery) or not accepted (the store's reason) - and, when it
 * was not accepted, the same fields as the checkout to send a new one.
 */
function SendMoneyStatus({ order: o, onSent }) {
  const { currencySymbol, sendMoney } = useBusiness();
  const toast = useToast();
  const due = Number(o.due_amount) || 0;
  const [value, setValue] = useState(() => emptySendMoney(due));
  const [busy, setBusy] = useState(false);
  const s = o.send_money || {};
  const m = (n) => money(n, currencySymbol);

  const resend = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { e.currentTarget.classList.add('was-validated'); toast('Please fill the required fields'); return; }
    setBusy(true);
    try {
      await account.resendSendMoney(o.id, sendMoneyPayload(value));
      toast('Thank you. We are checking your payment.');
      onSent();
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const state = s.status === 'Approved' ? 'is-approved' : s.status === 'Rejected' ? 'is-rejected' : '';
  const icon = s.status === 'Approved' ? 'bi-check-circle' : s.status === 'Rejected' ? 'bi-x-circle' : 'bi-hourglass-split';

  return (
    <div className="gv-box" id="pay">
      <h2 className="gv-dash-title">Mobile banking payment</h2>
      {s.status ? (
        <div className={`gv-sendmoney-status ${state}`}>
          <i className={`bi ${icon}`}></i>
          <div>
            {s.status === 'Pending' ? <b>We are checking your payment.</b> : null}
            {s.status === 'Approved' ? <b>Your payment has been accepted.</b> : null}
            {s.status === 'Rejected' ? <b>Your payment was not accepted.</b> : null}
            <div>
              {m(s.amount)} · <span data-no-i18n="">{s.sent_to} {s.sent_to_number}</span> · TrxID <b data-no-i18n="">{s.transaction_id}</b>
            </div>
            {s.status === 'Rejected' && s.reject_reason ? <div><span>Reason:</span> <span data-no-i18n="">{s.reject_reason}</span></div> : null}
            {s.status === 'Approved' && due > 0 ? <div><span>Pay the rest on delivery:</span> <b>{m(due)}</b></div> : null}
          </div>
        </div>
      ) : null}

      {s.can_resubmit && sendMoney ? (
        <form className="gv-form mt-3" noValidate onSubmit={resend}>
          <p className="mb-0">Please send the payment again and give the new details below.</p>
          <SendMoneyFields accounts={sendMoney.accounts} minAmount={sendMoney.min_amount} total={due}
            symbol={currencySymbol} value={value} onChange={setValue} idPrefix={`sm-${o.id}`} />
          <button type="submit" className="btn-gv btn-gv-dark mt-3" disabled={busy}>{busy ? 'Sending…' : 'Send payment details'}</button>
        </form>
      ) : null}
    </div>
  );
}

/** The orders table (dashboard + order history). */
function OrdersTable({ orders = [], symbol }) {
  return (
    <div className="table-responsive">
      <table className="gv-table">
        <thead>
          <tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="num">#{o.invoice_no}</td>
              <td>{niceDate(o.date)}</td>
              <td>{itemsCount(o)}</td>
              <td className="num">{money(o.total_amount, symbol)}</td>
              <td>
                <StatusBadge status={o.sale_status} />
                {o.can_pay_online ? <small className="gv-unpaid-note">Not paid yet</small> : null}
                {o.sale_status !== 'Cancelled' && SEND_MONEY_NOTE[o.send_money?.status]
                  ? <small className="gv-unpaid-note">{SEND_MONEY_NOTE[o.send_money.status]}</small> : null}
              </td>
              <td>
                <div className="gv-row-actions">
                  {o.can_pay_online && o.pay_token ? <Link href={`${orderHref(o)}#pay`} className="btn-gv btn-gv-sm btn-gv-dark">Pay now</Link> : null}
                  {o.can_request_return ? <Link href={`${orderHref(o)}/return`} className="btn-gv btn-gv-sm">Return</Link> : null}
                  <Link href={orderHref(o)} className="btn-gv btn-gv-sm btn-gv-dark">View</Link>
                </div>
              </td>
            </tr>
          ))}
          {!orders.length ? <tr><td colSpan={6} className="text-muted">No orders yet.</td></tr> : null}
        </tbody>
      </table>
    </div>
  );
}

export function Dashboard() {
  const { customer } = useAuth();
  const { currencySymbol, info } = useBusiness();
  const wish = useWishlist();
  const dash = useApi(() => account.dashboard(), []);
  const recent = useApi(() => account.orders({ per_page: 3 }), []);
  const returns = useApi(() => account.returns({ per_page: 1 }), []);
  const c = dash.data?.customer || customer;
  const list = recent.data?.data || [];
  const inProgress = list.filter((o) => ['Pending', 'Processing', 'Confirmed'].includes(o.sale_status)).length;
  const since = c?.joining_date ? new Date(c.joining_date.replace(/(\d+) (\w+) (\d+).*/, '$2 $1, $3')) : null;

  return (
    <>
      <div className="gv-box">
        <h2 className="gv-dash-title">Hello, {c?.first_name || fullName(c)}!</h2>
        <p className="text-muted mb-0">From your account dashboard you can check your recent orders, follow your returns,
          manage your wishlist and update your profile and password.</p>
      </div>

      <div className="gv-stats">
        <Link href="/account/orders" className="gv-stat"><i className="bi bi-box-seam"></i><div><b>{dash.data?.total_orders ?? '–'}</b><span>Total orders</span></div></Link>
        <Link href="/account/orders" className="gv-stat"><i className="bi bi-truck"></i><div><b>{recent.data ? inProgress : '–'}</b><span>In progress</span></div></Link>
        <Link href="/account/wishlist" className="gv-stat"><i className="bi bi-heart"></i><div><b>{wish.count || dash.data?.total_wishlist || 0}</b><span>Wishlist</span></div></Link>
        <Link href="/account/returns" className="gv-stat"><i className="bi bi-arrow-counterclockwise"></i><div><b>{returns.data?.total ?? '–'}</b><span>Returns</span></div></Link>
      </div>

      <div className="gv-box">
        <div className="gv-dash-head">
          <h2 className="gv-dash-title">Recent orders</h2>
          <Link href="/account/orders" className="gv-link">View all orders</Link>
        </div>
        <OrdersTable orders={list} symbol={currencySymbol} />
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="gv-box h-100">
            <div className="gv-dash-head">
              <h2 className="gv-dash-title">Shipping address</h2>
              <Link href="/account/profile" className="gv-link">Edit</Link>
            </div>
            <AddressBlock a={{ name: fullName(c), address: c?.address, city: c?.city, country: c?.country }} extra={c?.phone} />
          </div>
        </div>
        <div className="col-md-6">
          <div className="gv-box h-100">
            <div className="gv-dash-head">
              <h2 className="gv-dash-title">Account details</h2>
              <Link href="/account/profile" className="gv-link">Edit</Link>
            </div>
            <dl className="gv-info">
              <dt>Name</dt><dd>{fullName(c)}</dd>
              <dt>Email</dt><dd>{c?.email}</dd>
              <dt>Phone</dt><dd>{c?.phone}</dd>
              <dt>Member since</dt><dd>{since && !Number.isNaN(since.getTime()) ? since.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div className="gv-dash-help">
        <i className="bi bi-chat-dots"></i>
        <div><b>Need help with an order?</b><span>{openingHours(info) ? <>Our support team is online from {openingHours(info)}.</> : 'Our support team is happy to help.'}</span></div>
        <Link href="/account/chat" className="btn-gv btn-gv-dark">Start live chat</Link>
      </div>
    </>
  );
}

const TABS = [['', 'All'], ['Processing', 'Processing'], ['Confirmed', 'Shipped'], ['Delivery', 'Delivered'], ['Cancelled', 'Cancelled']];

export function OrderHistory() {
  const sp = useSearchParams();
  const { currencySymbol } = useBusiness();
  const status = sp.get('status') || '';
  const page = Math.max(1, Number(sp.get('page')) || 1);
  const { data } = useApi(() => account.orders({ status: status || undefined, page, per_page: 7 }), [status, page]);
  const all = useApi(() => account.orders({ per_page: 100 }), []);
  const counts = (all.data?.data || []).reduce((a, o) => ({ ...a, [o.sale_status]: (a[o.sale_status] || 0) + 1 }), {});
  const total = all.data?.meta?.total ?? (all.data?.data || []).length;
  const meta = data?.meta || {};
  const href = (s, p = 1) => {
    const q = new URLSearchParams({ ...(s ? { status: s } : {}), ...(p > 1 ? { page: String(p) } : {}) }).toString();
    return q ? `/account/orders?${q}` : '/account/orders';
  };

  return (
    <div className="gv-box">
      <div className="gv-dash-head">
        <h2 className="gv-dash-title">Order history</h2>
        <span className="text-muted small">{meta.total ? `Showing ${meta.from}–${meta.to} of ${meta.total} orders` : ''}</span>
      </div>
      <ul className="gv-dash-tabs">
        {TABS.map(([key, label]) => (
          <li key={label}>
            <Link href={href(key)} className={status === key ? 'active' : undefined}>{label} <span>{key ? counts[key] || 0 : total}</span></Link>
          </li>
        ))}
      </ul>
      <OrdersTable orders={data?.data || []} symbol={currencySymbol} />
      {Number(meta.last_page) > 1 ? (
        <nav className="gv-pagination" aria-label="Orders pages">
          {Array.from({ length: meta.last_page }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={href(status, p)} className={p === meta.current_page ? 'active' : undefined} aria-current={p === meta.current_page ? 'page' : undefined}>{p}</Link>
          ))}
          {meta.current_page < meta.last_page ? <Link href={href(status, meta.current_page + 1)} aria-label="Next page"><i className="bi bi-chevron-right"></i></Link> : null}
        </nav>
      ) : null}
    </div>
  );
}

// orders/details/{id} answers { order, paymentDetails, ... }
export function useOrder(id) {
  return useApi(() => account.order(id).then((res) => res?.order || res), [id]);
}

export function OrderDetails({ id }) {
  const { currencySymbol } = useBusiness();
  const toast = useToast();
  const { data: o, loading, error, reload } = useOrder(id);
  const [busy, setBusy] = useState(false);
  const m = (n) => money(n, currencySymbol);

  // "Pay now" from the orders list opens this page at #pay - the box appears once the order loads
  useEffect(() => {
    if (o?.can_pay_online && window.location.hash === '#pay') document.getElementById('pay')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [o]);

  // only a pending, unpaid order can be cancelled by the customer (the API checks it too)
  const cancel = async () => {
    if (!window.confirm('Cancel this order? This cannot be undone.')) return;
    setBusy(true);
    try {
      await account.cancelOrder(o.id);
      toast('Your order has been cancelled');
      reload();
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };
  // the API checks the order is this customer's and answers a short-lived link to the PDF
  const downloadPdf = async () => {
    try {
      const res = await account.invoice(o.id);
      if (res?.download_url) window.location.href = res.download_url;
    } catch (err) {
      toast(parseApiError(err).message);
    }
  };

  if (loading) return <div className="gv-box text-muted">Loading order…</div>;
  if (error || !o) return <div className="gv-box"><p className="mb-3">{error?.message || 'Order not found.'}</p><Link href="/account/orders" className="btn-gv">Back to orders</Link></div>;
  const a = o.shipping_address || {};

  return (
    <>
      <div className="gv-box">
        <div className="gv-dash-head">
          <div>
            <h2 className="gv-dash-title mb-2">Order #{o.invoice_no}</h2>
            <p className="text-muted mb-0">Placed on {longDate(o.date)} · {itemsCount(o)}</p>
          </div>
          <StatusBadge status={o.sale_status} />
        </div>
        <TrackSteps order={o} />
        <ShipInfo order={o}>
          <Link href={`/track-order?order=${encodeURIComponent(o.unique_code)}`} className="gv-link">Track package</Link>
        </ShipInfo>
      </div>

      {o.can_pay_online && o.pay_token ? (
        <div className="gv-box" id="pay">
          <PayAgain code={o.unique_code} token={o.pay_token} order={o} initial={o.payment_type}>
            <p className="gv-pay-note"><i className="bi bi-info-circle"></i>
              <span>This order is not paid yet. Choose a payment method and pay now - an unpaid online order is cancelled automatically after an hour.</span>
            </p>
          </PayAgain>
        </div>
      ) : null}

      {o.send_money && o.sale_status !== 'Cancelled' ? <SendMoneyStatus order={o} onSent={reload} /> : null}

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="gv-box h-100">
            <h2 className="gv-dash-title">Items</h2>
            <div className="table-responsive">
              <table className="gv-table">
                <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead>
                <tbody>
                  {(o.products || []).map((l) => (
                    <tr key={l.id}>
                      <td><ProdCell product={l.product} note={[l.product?.category?.name, l.barcode?.combination].filter(Boolean).join(' · ')} /></td>
                      <td>{m(l.selling_price)}</td>
                      <td>{l.quantity}</td>
                      <td className="num">{m(l.subtotal_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="gv-box gv-summary h-100">
            <h4>Order summary</h4>
            <div className="row-line"><span>Subtotal</span><span>{m(o.sub_total)}</span></div>
            {Number(o.discount_coupon_amount) || Number(o.discount_amount) ? (
              <div className="row-line"><span>Discount</span><span>−{m(Number(o.discount_coupon_amount || 0) + Number(o.discount_amount || 0))}</span></div>
            ) : null}
            <div className="row-line"><span>Shipping</span><span>{Number(o.shipping_charge) ? m(o.shipping_charge) : 'Free'}</span></div>
            <div className="row-line"><span>Tax</span><span>{m(0)}</span></div>
            <div className="row-line total"><span>Total</span><span>{m(o.total_amount)}</span></div>
            <div className="gv-pay-info"><i className="bi bi-credit-card"></i>
              <div><b>{payLabel(o)}</b><small>{o.sale_paid_status === 'Paid'
                ? `Paid on ${niceDate(o.date)}`
                : Number(o.paid_amount) > 0
                  ? <><span>Paid</span> {m(o.paid_amount)} · <span>Due</span> {m(o.due_amount)}</>
                  : 'Not paid yet'}</small></div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="gv-box h-100">
            <h2 className="gv-dash-title">Shipping address</h2>
            <AddressBlock a={a} extra={a.phone} />
          </div>
        </div>
        <div className="col-md-6">
          <div className="gv-box h-100">
            <h2 className="gv-dash-title">Billing address</h2>
            <AddressBlock a={a} extra={a.email} />
          </div>
        </div>
      </div>

      <div className="gv-dash-actions">
        <Link href="/account/orders" className="btn-gv"><i className="bi bi-arrow-left"></i>Back to orders</Link>
        <Link href={`${orderHref(o)}/invoice`} className="btn-gv"><i className="bi bi-receipt"></i>View invoice</Link>
        <button type="button" className="btn-gv" onClick={downloadPdf}><i className="bi bi-download"></i>Download PDF</button>
        {/* the API's own rule (pending, unpaid, not with a courier, no money sent) */}
        {o.can_cancel ? (
          <button type="button" className="btn-gv" disabled={busy} onClick={cancel}><i className="bi bi-x-circle"></i>Cancel order</button>
        ) : null}
        <Link href="/account/chat" className="btn-gv btn-gv-dark"><i className="bi bi-chat-dots"></i>Need help?</Link>
      </div>
    </>
  );
}

export function Invoice({ id }) {
  const { currencySymbol, info } = useBusiness();
  const { data: o, loading, error } = useOrder(id);
  const m = (n) => money(n, currencySymbol);
  if (loading) return <main className="gv-container pb-5"><div className="gv-box text-muted">Loading invoice…</div></main>;
  if (error || !o) return <main className="gv-container pb-5"><div className="gv-box">{error?.message || 'Order not found.'}</div></main>;
  const a = o.shipping_address || {};
  const line2 = [a.city, a.zip_code].filter(Boolean).join(' ') + (a.country ? `, ${a.country}` : '');

  return (
    <main className="gv-container pb-5">
      <div className="gv-invoice-wrap">
        <div className="gv-invoice-toolbar">
          <Link href={orderHref(o)} className="btn-gv"><i className="bi bi-arrow-left"></i>Back to order</Link>
          <button type="button" className="btn-gv btn-gv-dark" onClick={() => window.print()}><i className="bi bi-printer"></i>Print / Save as PDF</button>
        </div>
        <article className="gv-box gv-invoice">
          <header className="gv-invoice-head">
            <div>
              <img src={logoSrc(info)} alt={info?.name || 'Glamvish'} width={325} height={240} className="gv-invoice-logo" />
              <address className="gv-address mb-0">
                {[info?.address, info?.city].filter(Boolean).join(', ')}<br />
                {[info?.email, info?.phone].filter(Boolean).join(' · ')}
              </address>
            </div>
            <div className="gv-invoice-meta">
              <h2>Invoice</h2>
              <dl>
                <dt>Invoice no.</dt><dd>INV-{String(o.invoice_no).replace(/^\D+-?/, '')}</dd>
                <dt>Order no.</dt><dd>#{o.invoice_no}</dd>
                <dt>Date</dt><dd>{longDate(o.date)}</dd>
                <dt>Status</dt><dd><StatusBadge status={o.sale_paid_status === 'Paid' ? 'Paid' : 'Pending'} /></dd>
              </dl>
            </div>
          </header>
          <div className="row g-4 gv-invoice-parties">
            <div className="col-sm-6">
              <h3>Billed to</h3>
              <address className="gv-address mb-0"><b>{a.name}</b>{a.address}<br />{line2}<br />{a.email}</address>
            </div>
            <div className="col-sm-6">
              <h3>Shipped to</h3>
              <address className="gv-address mb-0"><b>{a.name}</b>{a.address}<br />{line2}<br />{a.phone}</address>
            </div>
          </div>
          <div className="table-responsive">
            <table className="gv-table gv-invoice-table">
              <thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead>
              <tbody>
                {(o.products || []).map((l, i) => (
                  <tr key={l.id}>
                    <td>{i + 1}</td>
                    <td><b>{l.product?.name}</b><small>{[l.product?.category?.name, l.barcode?.combination].filter(Boolean).join(' · ')}</small></td>
                    <td>{l.quantity}</td>
                    <td>{m(l.selling_price)}</td>
                    <td className="num">{m(l.subtotal_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="gv-invoice-totals gv-summary">
            <div className="row-line"><span>Subtotal</span><span>{m(o.sub_total)}</span></div>
            <div className="row-line"><span>Shipping</span><span>{Number(o.shipping_charge) ? m(o.shipping_charge) : 'Free'}</span></div>
            <div className="row-line"><span>Tax</span><span>{m(0)}</span></div>
            <div className="row-line total"><span>{o.sale_paid_status === 'Paid' ? 'Total paid' : 'Total'}</span><span>{m(o.total_amount)}</span></div>
          </div>
          <footer className="gv-invoice-foot">
            <p className="mb-1"><b>Payment:</b> {payLabel(o)}{o.sale_paid_status === 'Paid' ? ` · paid on ${longDate(o.date)}` : ''}</p>
            <p className="text-muted mb-0">Thank you for shopping with {info?.name || 'Glamvish'}! Questions about this invoice? Email {info?.email}.</p>
          </footer>
        </article>
      </div>
    </main>
  );
}
