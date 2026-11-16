/** "2026-10-28" / "28 Oct 2026 10:00:00 AM" -> "Oct 28, 2026" (the design's date format). */
export function niceDate(value) {
  if (!value) return '';
  const d = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

/** Initials for the avatar circle: "Sarah Rahman" -> "SR". */
export function initials(name) {
  return String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'G';
}

export function fullName(c) {
  return [c?.first_name, c?.last_name].filter(Boolean).join(' ') || c?.username || '';
}

/** Order status -> the design's badge class. */
export function statusClass(status) {
  const s = String(status || '').toLowerCase();
  if (['requested', 'in review'].includes(s)) return 'review';
  if (s === 'refunded') return 'refunded';
  if (s === 'rejected') return 'rejected';
  if (['pending', 'processing'].includes(s)) return 'processing';
  if (['confirmed', 'shipped', 'approved', 'received'].includes(s)) return 'shipped';
  if (['delivery', 'delivered', 'completed', 'paid'].includes(s)) return 'delivered';
  if (['cancelled', 'canceled'].includes(s)) return 'cancelled';
  return 'processing';
}

/** The status word the customer sees ("Delivery" in the API is a delivered order). */
export function statusLabel(status) {
  const s = String(status || '');
  return { Delivery: 'Delivered', Confirmed: 'Shipped', Pending: 'Processing', Requested: 'In review' }[s] || s;
}

/** "2026-10-20" -> "October 20, 2026". */
export function longDate(value) {
  if (!value) return '';
  const s = String(value);
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T00:00:00` : s.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}
