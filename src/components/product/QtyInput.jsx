'use client';

/** The design's − [n] + quantity control (.gv-qty). `max`: the stock left - no more can be picked;
    nothing left (max <= 0): the whole control is locked at 1. */
export default function QtyInput({ value, onChange, label = 'Quantity', stepLabels = false, max }) {
  const out = Number.isFinite(max) && max <= 0;
  const top = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : Infinity;
  const clamp = (n) => Math.min(top, Math.max(1, Number(n) || 1));
  const set = (n) => onChange(clamp(n));
  return (
    <div className="gv-qty">
      <button type="button" aria-label={stepLabels ? 'Decrease' : undefined} disabled={out} onClick={() => set(value - 1)}>−</button>
      <input type="number" min="1" max={Number.isFinite(top) ? top : undefined} value={out ? 1 : value} aria-label={label} disabled={out}
        onChange={(e) => onChange(e.target.value === '' ? '' : clamp(parseInt(e.target.value, 10)))}
        onBlur={(e) => set(e.target.value)} />
      <button type="button" aria-label={stepLabels ? 'Increase' : undefined} disabled={out || Number(value || 1) >= top} onClick={() => set(Number(value || 1) + 1)}>+</button>
    </div>
  );
}
