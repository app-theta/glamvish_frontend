'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readJson, writeJson } from '@/lib/storage';
import { cartLine } from '@/utils/product';

/* The cart lives in the browser (the API is stateless: the whole cart is sent with
   cart/price, coupon/apply and checkout). Each line keeps product_id + barcode_id for the
   API and name / price / image to show it. */

const CartContext = createContext(null);
const KEY = 'gv_cart';
const COUPON_KEY = 'gv_coupon';

const sameLine = (a, b) => a.product_id === b.product_id && (a.barcode_id ?? null) === (b.barcode_id ?? null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  // { code, discount } once coupon/apply accepted it
  const [coupon, setCouponState] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(readJson(KEY, []).filter((i) => i && i.name));
    setCouponState(readJson(COUPON_KEY, null));
    setReady(true);
  }, []);

  const save = useCallback((next) => {
    setItems(next);
    writeJson(KEY, next);
  }, []);

  /** Adds a product (ProductResource) - or a ready cart line - `qty` times. */
  const add = useCallback((productOrLine, qty = 1, barcode) => {
    const line = productOrLine.product_id ? { ...productOrLine, qty } : cartLine(productOrLine, qty, barcode);
    setItems((prev) => {
      const found = prev.find((i) => sameLine(i, line));
      const next = found ? prev.map((i) => (sameLine(i, line) ? { ...i, qty: i.qty + qty } : i)) : [...prev, line];
      writeJson(KEY, next);
      return next;
    });
  }, []);

  const setQty = useCallback((line, qty) => {
    setItems((prev) => {
      const next = prev.map((i) => (sameLine(i, line) ? { ...i, qty: Math.max(1, Number(qty) || 1) } : i));
      writeJson(KEY, next);
      return next;
    });
  }, []);

  const remove = useCallback((line) => {
    setItems((prev) => {
      const next = prev.filter((i) => !sameLine(i, line));
      writeJson(KEY, next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    save([]);
    setCouponState(null);
    writeJson(COUPON_KEY, null);
  }, [save]);

  /** Takes the prices cart/price answered with (one line per cart entry, same order). */
  const applyPrices = useCallback((lines = []) => {
    setItems((prev) => {
      const next = prev.map((i, idx) => {
        const l = lines[idx];
        return l && Number(l.unit_price) > 0 ? { ...i, price: Number(l.unit_price) } : i;
      });
      writeJson(KEY, next);
      return next;
    });
  }, []);

  const setCoupon = useCallback((value) => {
    setCouponState(value);
    writeJson(COUPON_KEY, value);
  }, []);

  // a coupon was priced for one cart - once the cart changes it has to be applied again
  const currentSub = items.reduce((a, i) => a + i.price * i.qty, 0);
  useEffect(() => {
    if (ready && coupon && Math.abs(Number(coupon.sub_total) - currentSub) > 0.009) {
      setCouponState(null);
      writeJson(COUPON_KEY, null);
    }
  }, [ready, coupon, currentSub]);

  const value = useMemo(() => {
    const count = items.reduce((a, i) => a + i.qty, 0);
    const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
    // what the API wants for cart/price, coupon/apply and checkout
    const apiCart = items.map((i) => ({ product_id: i.product_id, barcode_id: i.barcode_id, quantity: i.qty, total_price: Math.round(i.price * i.qty * 100) / 100 }));
    return { items, count, subtotal, apiCart, coupon, ready, add, setQty, remove, clear, setCoupon, applyPrices };
  }, [items, coupon, ready, add, setQty, remove, clear, setCoupon, applyPrices]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
