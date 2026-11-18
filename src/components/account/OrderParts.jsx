import Link from 'next/link';
import { longDate, statusClass, statusLabel } from '@/utils/format';
import { money, productImage } from '@/utils/product';

/* Pieces of an order (OrderResource) shared by track order, order details and invoice. */

// the API's sale statuses in order, and the design's four steps
const STEPS = [
  ['Pending', 'Order placed', 'bi-bag-check'],
  ['Processing', 'Packed', 'bi-box-seam'],
  ['Confirmed', 'Shipped', 'bi-truck'],
  ['Delivery', 'Delivered', 'bi-house-check'],
];

const shortTime = (dt) => {
  const d = new Date(String(dt || '').replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${d.toTimeString().slice(0, 5)}`;
};

export const itemsCount = (o) => {
  // the orders list endpoint sends items_quantity instead of the lines
  if (!Array.isArray(o?.products) && o?.items_quantity === undefined) return '—';
  const n = Array.isArray(o?.products) ? o.products.reduce((a, l) => a + Number(l.quantity || 0), 0) : Number(o.items_quantity || 0);
  return `${n} item${n === 1 ? '' : 's'}`;
};

export function StatusBadge({ status }) {
  return <span className={`gv-status ${statusClass(status)}`}>{statusLabel(status)}</span>;
}

/** Courier / tracking number / expected date - the store sets them on the order's shipment (admin > order). */
export const shipmentOf = (order) => {
  const s = order?.shipping_info || {};
  const a = order?.shipping_address || {};
  return {
    carrier: s.carrier || a.courier_name || '',
    tracking_number: s.tracking_number || a.tracking_number || '',
    expected_delivery: s.expected_delivery || a.expected_delivery_date || '',
  };
};

/** The four-step progress bar (.gv-track). */
export function TrackSteps({ order }) {
  if (order?.sale_status === 'Cancelled') return null;
  const reached = STEPS.findIndex(([s]) => s === order?.sale_status);
  const acts = order?.status_activities || [];
  const expected = shipmentOf(order).expected_delivery;
  return (
    <ol className="gv-track">
      {STEPS.map(([status, label, icon], i) => {
        const act = acts.find((a) => a.status === status);
        const done = i <= reached;
        let when = act ? shortTime(act.date_time) : '';
        if (!when && i === 0) when = shortTime(order?.date);
        if (!when && status === 'Delivery' && expected) when = `Expected ${new Date(`${expected}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
        return (
          <li key={status} className={[done ? 'done' : '', i === reached ? 'current' : ''].filter(Boolean).join(' ') || undefined}>
            <i className={`bi ${icon}`}></i><b>{label}</b><small>{when}</small>
          </li>
        );
      })}
    </ol>
  );
}

/** Carrier / tracking / expected delivery (.gv-od-ship). */
export function ShipInfo({ order, children, showTo = false }) {
  const s = shipmentOf(order);
  const a = order?.shipping_address || {};
  if (!s.carrier && !s.tracking_number && !s.expected_delivery && !showTo) return children ? <div className="gv-od-ship">{children}</div> : null;
  return (
    <div className="gv-od-ship">
      {s.carrier ? <span><small>Carrier</small>{s.carrier}</span> : null}
      {s.tracking_number ? <span><small>Tracking number</small>{s.tracking_number}</span> : null}
      {s.expected_delivery ? <span><small>Expected delivery</small>{longDate(s.expected_delivery)}</span> : null}
      {showTo ? <span><small>Delivering to</small>{[a.city, a.zip_code].filter(Boolean).join(' ')}</span> : null}
      {children}
    </div>
  );
}

/** Small product row (thumb + name + note). */
export function ProdCell({ product, note, link = true }) {
  const name = product?.name || product?.product_title || '';
  return (
    <div className="gv-prod">
      <span className="gv-cart-thumb"><img src={productImage(product)} alt={name} loading="lazy" data-ph="" /></span>
      <div>{link && product?.slug ? <Link href={`/product/${product.slug}`}><b>{name}</b></Link> : <b>{name}</b>}<small>{note}</small></div>
    </div>
  );
}

/** Items list with total (.gv-track-items). */
export function TrackItems({ order, symbol }) {
  return (
    <ul className="gv-track-items">
      {(order?.products || []).map((l) => (
        <li key={l.id}><ProdCell product={l.product} note={`Qty ${Number(l.quantity)}`} link={false} /><span>{money(l.subtotal_price, symbol)}</span></li>
      ))}
      <li className="total"><span>Total</span><span>{money(order?.total_amount, symbol)}</span></li>
    </ul>
  );
}

/** Shipment history (.gv-history): the carrier's scans when there are some, else the status changes. */
export function History({ order }) {
  const rows = order?.tracking_history?.length
    ? order.tracking_history
    // newest first, whatever order the API sent them in
    : [...(order?.status_activities || [])].sort((x, y) => String(y.date_time).localeCompare(String(x.date_time))).map((a) => ({ title: statusLabel(a.status), place: a.note || '', time: shortTime(a.date_time) }));
  return (
    <ol className="gv-history">
      {rows.map((r, i) => (
        <li key={`${r.title}-${i}`} className={i === 0 ? 'current' : undefined}>
          <b>{r.title}</b>
          <span>{r.place}</span>
          <time>{r.time}</time>
        </li>
      ))}
    </ol>
  );
}

/** A postal address block (.gv-address). */
export function AddressBlock({ a, extra }) {
  if (!a) return null;
  return (
    <address className="gv-address">
      <b>{a.name}</b>
      {a.address}<br />
      {[a.city, a.zip_code].filter(Boolean).join(' ')}<br />
      {a.country}{extra ? <><br />{extra}</> : null}
    </address>
  );
}
