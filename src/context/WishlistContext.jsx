'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { account } from '@/api/endpoints';
import { readJson, writeJson } from '@/lib/storage';
import { useAuth } from './AuthContext';

/* Wishlist.
   - Guest: kept in the browser (product cards, so the wishlist page needs no call).
   - Signed in: the API's list (WishlistResource: {id, product_id, product}); what the guest saved
     before signing in is added to it once. Removing needs the wishlist row id (`wid`). */

const WishlistContext = createContext(null);
const KEY = 'gv_wish_items';

// the parts of a product the card needs
const slim = (p) => {
  const { reviews, related_products, long_description, images, ...rest } = p || {};
  return rest;
};

const fromApi = (rows) => (Array.isArray(rows) ? rows : rows?.data || [])
  .filter((r) => r?.product)
  .map((r) => ({ ...slim(r.product), _wid: r.id }));

export function WishlistProvider({ children }) {
  const { isLoggedIn, ready } = useAuth();
  const [items, setItems] = useState([]);
  const synced = useRef(false);

  const loadApi = useCallback(async () => {
    try {
      const rows = await account.wishlist();
      setItems(fromApi(rows));
    } catch { /* keep what we have */ }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!isLoggedIn) {
      synced.current = false;
      setItems(readJson(KEY, []));
      return;
    }
    if (synced.current) return;
    synced.current = true;
    (async () => {
      // what the guest saved goes to the account once, then the browser copy is cleared
      const local = readJson(KEY, []);
      if (local.length) {
        let have = [];
        try { have = fromApi(await account.wishlist()).map((p) => p.id); } catch { /* ignore */ }
        await Promise.all(local.filter((p) => !have.includes(p.id)).map((p) => account.addWishlist({ product_id: p.id }).catch(() => {})));
        writeJson(KEY, []);
      }
      await loadApi();
    })();
  }, [ready, isLoggedIn, loadApi]);

  const has = useCallback((id) => items.some((p) => p.id === Number(id)), [items]);

  /** Adds or removes a product; returns true when it is now in the list. */
  const toggle = useCallback((product) => {
    const id = Number(product.id);
    const found = items.find((p) => p.id === id);
    if (!isLoggedIn) {
      const next = found ? items.filter((p) => p.id !== id) : [...items, slim(product)];
      setItems(next);
      writeJson(KEY, next);
      return !found;
    }
    // signed in: show it at once, then let the API confirm (and give the row id)
    if (found) {
      setItems((cur) => cur.filter((p) => p.id !== id));
      if (found._wid) account.removeWishlist(found._wid).catch(loadApi);
      else loadApi();
    } else {
      setItems((cur) => [...cur, slim(product)]);
      account.addWishlist({ product_id: id }).then(loadApi).catch(loadApi);
    }
    return !found;
  }, [items, isLoggedIn, loadApi]);

  /** Replaces the whole list (the demo's first visit, guests only). */
  const setAll = useCallback((list) => {
    const next = list.map(slim);
    setItems(next);
    writeJson(KEY, next);
  }, []);

  const value = useMemo(() => ({ items, count: items.length, has, toggle, setAll, reload: loadApi }), [items, has, toggle, setAll, loadApi]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
