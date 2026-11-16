'use client';

/** The design's − [n] + quantity control (.gv-qty). */
export default function QtyInput({ value, onChange, label = 'Quantity', stepLabels = false }) {
  const set = (n) => onChange(Math.max(1, Number(n) || 1));
  return (
    <div className="gv-qty">
      <button type="button" aria-label={stepLabels ? 'Decrease' : undefined} onClick={() => set(value - 1)}>−</button>
      <input type="number" min="1" value={value} aria-label={label}
        onChange={(e) => onChange(e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value, 10) || 1))}
        onBlur={(e) => set(e.target.value)} />
      <button type="button" aria-label={stepLabels ? 'Increase' : undefined} onClick={() => set(Number(value || 1) + 1)}>+</button>
    </div>
  );
}
