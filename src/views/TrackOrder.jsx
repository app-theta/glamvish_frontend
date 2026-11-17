'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { API_MODE } from '@/api/client';
import { orders as ordersApi } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useBusiness } from '@/context/BusinessContext';
import { History, ShipInfo, StatusBadge, TrackItems, TrackSteps, itemsCount } from '@/components/account/OrderParts';
import { openingHours } from '@/lib/site';
import { longDate } from '@/utils/format';
import { money } from '@/utils/product';

// the demo opens with the design's sample order already found
const DEMO = API_MODE === 'dummy' ? { order: 'GV-10248', phone: '+1 305 555 0142' } : { order: '', phone: '' };

export default function TrackOrder() {
  const sp = useSearchParams();
  const { currencySymbol, info } = useBusiness();
  const [f, setF] = useState({ order: sp.get('order') || DEMO.order, phone: sp.get('phone') || DEMO.phone });
  // the payment return link's signed token: opens that one order without the phone
  const token = sp.get('token') || '';
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const track = async (code, withToken = false) => {
    const unique = String(code || '').replace(/^#/, '').trim();
    if (!unique) return;
    setBusy(true);
    setError('');
    try {
      // the order number alone never opens an order: the phone used for it (or the return link's token) must match
      const res = await ordersApi.track(withToken ? { unique_code: unique, token } : { unique_code: unique, phone: f.phone });
      setOrder(res?.order || null);
    } catch (err) {
      setOrder(null);
      setError(parseApiError(err, 'Order not found. Please check your order number and phone number.').message);
    } finally {
      setBusy(false);
    }
  };

  // ?order=...&phone=... (order success page), ?order=...&token=... (payment return) or the demo's sample:
  // look it up straight away - an order number alone waits for the phone
  useEffect(() => {
    if (f.order && token) track(f.order, true);
    else if (f.order && f.phone) track(f.order);
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  const submit = (e) => { e.preventDefault(); track(f.order); };

  return (
    <main className="gv-container pb-5">
      <div className="gv-trackpage">
        <div className="gv-box">
          <h2 className="gv-dash-title">Find your order</h2>
          <p className="text-muted mb-4">Enter your order ID and the phone number you used at checkout. You can find the
            order ID in your confirmation email or SMS.</p>
          <form action="/track-order" className="row g-3 gv-form align-items-end" onSubmit={submit}>
            <div className="col-md-5"><label htmlFor="trackId">Order ID *</label>
              <input id="trackId" name="order" className="form-control" placeholder="e.g. GV-10248" autoComplete="off" required value={f.order} onChange={(e) => setF({ ...f, order: e.target.value })} />
            </div>
            <div className="col-md-4"><label htmlFor="trackPhone">Phone number *</label>
              <input id="trackPhone" name="phone" type="tel" className="form-control" placeholder="e.g. +1 305 555 0142" autoComplete="tel" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </div>
            <div className="col-md-3"><button type="submit" className="btn-gv btn-gv-dark w-100" disabled={busy}><i className="bi bi-search"></i>Track</button></div>
          </form>
          {error ? <p className="gv-rt-error mt-3 mb-0">{error}</p> : null}
          <p className="small text-muted mt-3 mb-0">Have an account? <Link href="/account/orders" className="gv-link">See all
            your orders</Link> after signing in.</p>
        </div>

        {order ? (
          <>
            <div className="gv-box">
              <div className="gv-dash-head">
                <div>
                  <h2 className="gv-dash-title mb-2">Order #{order.invoice_no}</h2>
                  <p className="text-muted mb-0">Placed on {longDate(order.date)} · {itemsCount(order)} · {money(order.total_amount, currencySymbol)}</p>
                </div>
                <StatusBadge status={order.sale_status} />
              </div>
              <TrackSteps order={order} />
              <ShipInfo order={order} showTo />
            </div>

            <div className="row g-4">
              <div className="col-lg-7">
                <div className="gv-box h-100">
                  <h2 className="gv-dash-title">Shipment history</h2>
                  <History order={order} />
                </div>
              </div>
              <div className="col-lg-5">
                <div className="gv-box h-100">
                  <h2 className="gv-dash-title">Items in this order</h2>
                  <TrackItems order={order} symbol={currencySymbol} />
                </div>
              </div>
            </div>
          </>
        ) : null}

        <div className="gv-dash-help">
          <i className="bi bi-chat-dots"></i>
          <div><b>Something wrong with your delivery?</b><span>{openingHours(info) ? <>Our support team is online from {openingHours(info)}.</> : 'Our support team is happy to help.'}</span></div>
          <Link href="/contact" className="btn-gv btn-gv-dark">Contact us</Link>
        </div>
      </div>
    </main>
  );
}
