'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { account } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { useApi } from '@/hooks/useApi';
import { StatusBadge } from '@/components/account/OrderParts';
import { niceDate } from '@/utils/format';
import { money } from '@/utils/product';

/** A product's small picture - the striped placeholder when there is none. The name is written next
    to it, so the picture itself has no alt text (a missing file never spills the name over the page). */
function Thumb({ src }) {
  return src
    ? <span className="gv-cart-thumb"><img src={src} alt="" loading="lazy" data-ph="" /></span>
    : <span className="gv-cart-thumb gv-ph" aria-hidden="true"></span>;
}

export function ReturnsList() {
  const { currencySymbol } = useBusiness();
  const { data } = useApi(() => account.returns({ per_page: 20 }), []);
  const orders = useApi(() => account.orders({ status: 'Delivery', per_page: 1 }), []);
  const firstDelivered = orders.data?.data?.[0];
  const list = data?.data || [];

  return (
    <>
      <div className="gv-box">
        <div className="gv-dash-head">
          <h2 className="gv-dash-title">Return requests</h2>
          <Link href={firstDelivered ? `/account/orders/${firstDelivered.id}/return` : '/account/orders?status=Delivery'} className="btn-gv btn-gv-sm btn-gv-dark">Request a return</Link>
        </div>
        <div className="table-responsive">
          <table className="gv-table">
            <thead>
              <tr><th>Return</th><th>Order</th><th>Product</th><th>Requested</th><th>Reason</th><th>Refund</th><th>Status</th></tr>
            </thead>
            <tbody>
              {list.map((r) => {
                const first = r.items?.[0] || {};
                const qty = (r.items || []).reduce((a, i) => a + Number(i.quantity || 0), 0);
                return (
                  <tr key={r.id}>
                    <td className="num">#{r.return_no}</td>
                    <td><Link href={`/account/orders/${r.order?.id}`} className="gv-link">#{r.order?.invoice_no}</Link></td>
                    <td>
                      <div className="gv-prod">
                        <Thumb src={first.thumbnail} />
                        <div><b>{first.product}{r.items?.length > 1 ? ` +${r.items.length - 1}` : ''}</b><small>Qty {qty}</small></div>
                      </div>
                    </td>
                    <td>{niceDate(r.requested_at)}</td>
                    <td>{r.reason}</td>
                    <td className="num">{money(r.total_amount, currencySymbol)}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                );
              })}
              {data && !list.length ? <tr><td colSpan={7} className="text-muted">No return requests yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>

      <div className="gv-box">
        <h2 className="gv-dash-title">How returns work</h2>
        <ol className="gv-steps">
          <li><b>Request a return</b><span>Choose a delivered order and tell us what went wrong — within 30 days of
            delivery, even if the product is opened.</span></li>
          <li><b>Send it back</b><span>Pack the item and drop it off with the return label we email to you.</span></li>
          <li><b>Get your refund</b><span>Once we receive and check the item, we refund your original payment
            method.</span></li>
        </ol>
      </div>
    </>
  );
}

export function ReturnRequest({ id }) {
  const { currencySymbol } = useBusiness();
  const toast = useToast();
  const [orderId, setOrderId] = useState(id);
  const delivered = useApi(() => account.orders({ status: 'Delivery', per_page: 50 }), []);
  const reasons = useApi(() => account.returnReasons(), []);
  const info = useApi(() => account.orderReturns(orderId), [orderId]);
  // the returnable lines carry no picture - the order's own lines do (same id as sale_product_id)
  const details = useApi(() => account.order(orderId), [orderId]);
  const [picked, setPicked] = useState({});
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [refundTo, setRefundTo] = useState('Original payment method');
  const [photos, setPhotos] = useState([]);
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => { setPicked({}); }, [orderId]);

  const items = info.data?.returnable_items || [];
  const thumbs = Object.fromEntries((details.data?.order?.products || []).map((l) => [String(l.id), l.product?.thumbnail || '']));
  const thumbOf = (i) => i.thumbnail || thumbs[String(i.sale_product_id)] || '';
  const none = !Object.values(picked).some(Boolean);
  // the order is returned already (an order is returned only once) or out of its return window
  const closed = Boolean(info.data && !info.data.can_return);
  const orders = delivered.data?.data || [];

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity() || none) { setValidated(true); toast('Please fill the required fields'); return; }
    setBusy(true);
    try {
      const res = await account.requestReturn(orderId, {
        items: items.filter((i) => picked[i.sale_product_id]).map((i) => ({ sale_product_id: i.sale_product_id, quantity: i.returnable_quantity || i.quantity })),
        sale_return_reason_id: Number(reason),
        note: note || undefined,
        refund_to: refundTo,
        // up to 4 photos of the problem
        images: photos.length ? photos : undefined,
      });
      setDone(res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="gv-box text-center">
        <div className="gv-success-icon"><i className="bi bi-check2"></i></div>
        <h2 className="gv-success-title">Return request sent</h2>
        <p className="text-muted mb-4">Your return number is <b>#{done.return_no}</b>. We&apos;ll email you a return label shortly.</p>
        <div className="gv-dash-actions justify-content-center">
          <Link href="/account/returns" className="btn-gv btn-gv-dark">My returns</Link>
          <Link href="/shop" className="btn-gv">Continue shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="gv-box">
      <div className="gv-dash-head">
        <div>
          <h2 className="gv-dash-title mb-2">Request a return</h2>
          <p className="text-muted mb-0">Choose the items you want to send back and tell us why.</p>
        </div>
        <Link href="/account/returns" className="gv-link">Back to my returns</Link>
      </div>
      <form className={`row g-4 gv-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
        <div className="col-md-6"><label htmlFor="rtOrder">Order *</label>
          <select id="rtOrder" className="form-select" required value={orderId} onChange={(e) => setOrderId(e.target.value)}>
            {!orders.some((o) => String(o.id) === String(orderId)) ? <option value={orderId}>#{orderId}</option> : null}
            {orders.map((o) => (
              <option key={o.id} value={o.id}>#{o.invoice_no} · {niceDate(o.date)} · {money(o.total_amount, currencySymbol)}</option>
            ))}
          </select>
        </div>
        {closed ? (
          // returned already / past the return window: no form, just why and where to go
          <div className="col-12">
            <div className="gv-dash-help">
              <i className="bi bi-info-circle"></i>
              <div><b>This order can&apos;t be returned</b><span>{info.data.not_returnable_reason}</span></div>
              <Link href="/account/returns" className="btn-gv btn-gv-dark">My returns</Link>
              <Link href={`/account/orders/${orderId}`} className="btn-gv">Back to order</Link>
            </div>
          </div>
        ) : (
          <>
          <div className="col-12">
            <span className="gv-rt-label">Items to return *</span>
            <div className="gv-rt-items">
              {items.map((i) => (
                <label className="gv-rt-item" key={i.sale_product_id}>
                  <input type="checkbox" name="items" value={i.sale_product_id} checked={!!picked[i.sale_product_id]}
                    disabled={!info.data?.can_return || !Number(i.returnable_quantity)}
                    onChange={(e) => setPicked({ ...picked, [i.sale_product_id]: e.target.checked })} />
                  <Thumb src={thumbOf(i)} />
                  <span className="gv-rt-info"><b>{i.product}</b><small>Qty {i.quantity} · {money(i.unit_price, currencySymbol)}</small></span>
                </label>
              ))}
            </div>
            <div className="gv-rt-error" hidden={!(validated && none)}>Please choose at least one item.</div>
          </div>
          <div className="col-md-6"><label htmlFor="rtReason">Reason for return *</label>
            <select id="rtReason" className="form-select" required value={reason} onChange={(e) => setReason(e.target.value)}>
              <option value="">Select a reason</option>
              {(reasons.data || []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="col-md-6"><label htmlFor="rtRefund">Refund to *</label>
            <select id="rtRefund" className="form-select" required value={refundTo} onChange={(e) => setRefundTo(e.target.value)}>
              <option value="Original payment method">Original payment method</option>
              <option value="Mobile banking">Mobile banking (bKash / Nagad)</option>
              <option value="Bank transfer">Bank transfer</option>
            </select>
          </div>
          <div className="col-12"><label htmlFor="rtNote">Tell us more (optional)</label>
            <textarea id="rtNote" className="form-control" rows="4" placeholder="Describe the problem with the product" value={note} onChange={(e) => setNote(e.target.value)}></textarea>
          </div>
          <div className="col-12"><label htmlFor="rtPhotos">Photos (optional)</label><input id="rtPhotos" type="file" className="form-control" accept="image/png,image/jpeg,image/webp" multiple
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (files.length > 4) toast('You can add up to 4 photos');
                setPhotos(files.slice(0, 4));
              }} />
            <small className="text-muted">Add up to 4 photos if the product arrived damaged.</small>
          </div>
          <div className="col-12"><label className="gv-check"><input type="checkbox" required /> <span>I have read the <Link href="/terms#returns" className="gv-link">return policy</Link>.</span></label></div>
          <div className="col-12 gv-dash-actions">
            <button type="submit" className="btn-gv btn-gv-dark" disabled={busy}>Submit return request</button>
            <Link href="/account/returns" className="btn-gv">Cancel</Link>
          </div>
          </>
        )}
      </form>
    </div>
  );
}
