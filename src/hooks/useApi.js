'use client';

import { useCallback, useEffect, useState } from 'react';
import { parseApiError } from '@/api/errors';

/** Calls `fn` (an endpoint) when `deps` change: { data, loading, error, reload, setData }. */
export function useApi(fn, deps = [], { enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    setLoading(true);
    setError(null);
    fn()
      .then((res) => { if (alive) setData(res); })
      .catch((err) => { if (alive) setError(parseApiError(err)); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload, setData };
}
