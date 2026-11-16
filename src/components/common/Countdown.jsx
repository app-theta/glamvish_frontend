'use client';

import { useEffect, useState } from 'react';

const pad = (n) => String(n).padStart(2, '0');

/** Days / Hours / Minutes / Seconds until `endsAt` (.gv-countdown). */
export default function Countdown({ endsAt }) {
  const [left, setLeft] = useState(null);

  useEffect(() => {
    const end = new Date(endsAt).getTime();
    if (!end) return undefined;
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAt]);

  const d = left ?? 0;
  const parts = [
    [Math.floor(d / 864e5), 'Days'],
    [Math.floor(d / 36e5) % 24, 'Hours'],
    [Math.floor(d / 6e4) % 60, 'Minutes'],
    [Math.floor(d / 1e3) % 60, 'Seconds'],
  ];
  return (
    <div className="gv-countdown">
      {parts.map(([v, label]) => <div key={label}><b>{pad(v)}</b><small>{label}</small></div>)}
    </div>
  );
}
