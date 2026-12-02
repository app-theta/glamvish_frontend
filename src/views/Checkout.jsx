'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { cart as cartApi, checkout as checkoutApi } from '@/api/endpoints';
import { needsOtp, parseApiError } from '@/api/errors';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { guestId, writeJson } from '@/lib/storage';
import { money } from '@/utils/product';
import SendMoneyFields, { emptySendMoney, sendMoneyPayload } from '@/components/common/SendMoneyFields';
import { shippingFor } from './Cart';

/** PayPal does not take BDT: it charges US dollars at the store's rate - shown before paying. */
export function PayPalCharge({ total, symbol, charge }) {
  if (!charge?.rate) return null;
  const usd = Math.max(0.01, Math.round((Number(total) / Number(charge.rate)) * 100) / 100);
  return (
    <p className="gv-pay-note">
      <i className="bi bi-info-circle"></i>
      <span>
        <span>PayPal charges in US dollars:</span> <b>${usd.toFixed(2)} USD</b>
        <small className="d-block">
          <span>Order total:</span> {money(total, symbol)} · <span>Rate:</span> 1 USD = {money(charge.rate, symbol)}
        </small>
      </span>
    </p>
  );
}

// payment_type -> the design's label + note (the payment-not-completed page uses them too)
export const PAY_LABELS = {
  'Cash On Delivery': ['Cash on delivery', 'Pay with cash upon delivery.'],
  SSL: ['SSLCOMMERZ', 'Visa, Mastercard, Amex.'],
  Bkash: ['bKash / Mobile banking', 'Pay from your mobile wallet.'],
  Nagad: ['Nagad', 'Pay from your Nagad wallet.'],
  AamarPay: ['aamarPay', 'Cards, mobile banking and internet banking.'],
  Stripe: ['Stripe', 'Pay by card with Stripe.'],
  Paypal: ['PayPal', 'Pay with your PayPal account.'],
  'Send Money': ['Mobile banking (Send Money)', 'Send money to our bKash / Nagad / Rocket number.'],
};

const COUNTRIES = ['Bangladesh', 'United States', 'United Kingdom', 'Australia'];

export default function Checkout() {
  const router = useRouter();
  const toast = useToast();
  const { customer } = useAuth();
  const { currencySymbol, shipping, enabledPayments, features, info, sendMoney } = useBusiness();
  const { items, subtotal, apiCart, coupon, setCoupon, clear, applyPrices, ready } = useCart();
  const m = (n) => money(n, currencySymbol);
  const renderedAt = useRef(Date.now());

  const [f, setF] = useState({ name: '', country: '', address: '', city: '', zip: '', phone: '', email: '', note: '' });
  const [area, setArea] = useState('inside_city');
  const [pay, setPay] = useState('');
  const [agree, setAgree] = useState(false);
  const [code, setCode] = useState('');
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [otp, setOtp] = useState({ open: false, value: '' });
  // Send Money: which number, how much, from which number, TrxID, screenshot
  const [sm, setSm] = useState(() => emptySendMoney(0));

  useEffect(() => { if (!pay && enabledPayments.length) setPay(enabledPayments[0]); }, [enabledPayments, pay]);

  // a logged-in customer's details fill the form
  useEffect(() => {
    if (!customer) return;
    setF((cur) => ({
      ...cur,
      name: cur.name || [customer.first_name, customer.last_name].filter(Boolean).join(' '),
      email: cur.email || customer.email || '', phone: cur.phone || customer.phone || '',
      address: cur.address || customer.address || '', city: cur.city || customer.city || '', country: cur.country || customer.country || '',
    }));
  }, [customer]);

  // prices may have moved since the items went in the cart (a campaign ended...) - ask the API once
  const priced = useRef(false);
  useEffect(() => {
    if (!ready || priced.current || !apiCart.length) return;
    priced.current = true;
    cartApi.price({ cart: apiCart.map(({ total_price, ...l }) => l) })
      .then((res) => { if (res?.status !== false && res?.data?.lines) applyPrices(res.data.lines); })
      .catch(() => { });
  }, [ready, apiCart, applyPrices]);

  // abandoned checkout follow-up (admin > Orders > Draft): the form is saved 1.5 s after the customer
  // stops typing - only while the store has draft orders on and there is a way to reach them
  const draftTimer = useRef(null);
  useEffect(() => {
    if (!features.draft_orders || !ready || !apiCart.length || !(f.phone.trim() || f.email.trim())) return undefined;
    clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => {
      checkoutApi.draft({
        guest_id: guestId(),
        cart: apiCart.map(({ total_price, ...line }) => line),
        full_name: f.name.trim() || undefined,
        phone: f.phone.trim() || undefined,
        email: f.email.trim() || undefined,
        address: f.address.trim() || undefined,
        city: f.city.trim() || undefined,
        country: f.country || undefined,
      }).catch(() => { /* a draft is best effort - never in the customer's way */ });
    }, 1500);
    return () => clearTimeout(draftTimer.current);
  }, [features.draft_orders, ready, apiCart, f.name, f.phone, f.email, f.address, f.city, f.country]);

  const set = (k) => (e) => setF((cur) => ({ ...cur, [k]: e.target.value }));
  const discount = coupon ? Number(coupon.discount_amount || 0) : 0;
  const ship = shippingFor(subtotal, shipping, area);
  const total = Math.round((subtotal - discount + ship) * 100) / 100;
  const city = info?.city || 'city';
  const isSendMoney = pay === 'Send Money';

  // the amount follows the order total until the customer types their own
  const smTouched = useRef(false);
  useEffect(() => {
    if (!smTouched.current) setSm((cur) => ({ ...cur, amount: total ? String(total) : '' }));
  }, [total]);
  const changeSm = (next) => {
    if (next.amount !== sm.amount) smTouched.current = true;
    setSm(next);
  };

  const applyCoupon = async () => {
    if (!code.trim()) { toast('Please enter a coupon code'); return; }
    if (!apiCart.length) { toast('Your cart is empty'); return; }
    const res = await cartApi.applyCoupon({ cart: apiCart, coupon_code: code.trim(), shipping_area: area }).catch((e) => e?.response?.data || null);
    if (res?.status) {
      setCoupon({ code: res.data.coupon_code, discount_amount: res.data.discount_amount, sub_total: res.data.sub_total });
      toast(res.message || 'Coupon applied');
    } else {
      // a validation answer carries the real reason under errors.coupon_code
      toast(parseApiError({ response: { data: res, status: res?.code } }, 'Invalid coupon code').fields.coupon_code
        || res?.data?.errors?.[0] || res?.message || 'Invalid coupon code');
    }
  };

  const place = async (e) => {
    e?.preventDefault();
    const form = document.getElementById('checkoutForm');
    if (!form.checkValidity()) { setValidated(true); toast('Please fill the required fields'); return; }
    if (!items.length) { toast('Your cart is empty'); return; }
    if (isSendMoney) {
      const least = Math.min(Number(sendMoney?.min_amount) || 0, total);
      const sent = Number(sm.amount) || 0;
      if (sent < least) { toast('Please send at least the minimum amount.'); return; }
      if (sent > total) { toast('You cannot send more than the order total.'); return; }
    }
    setBusy(true);
    const payload = {
      cart: apiCart,
      coupon_code: coupon?.code || undefined,
      coupon_discount_amount: coupon ? discount : undefined,
      grand_total: total,
      full_name: f.name.trim(),
      email: f.email || undefined,
      phone: f.phone,
      address: f.address,
      country: f.country || undefined,
      city: f.city || undefined,
      zip_code: f.zip || undefined,
      shipping_area: area,
      order_note: f.note || undefined,
      payment_type: pay || 'Cash On Delivery',
      // the order replaces this browser's checkout draft
      guest_id: guestId(),
      website: '',
      form_rendered_at: Math.floor(renderedAt.current / 1000),
      // Send Money: sent as multipart with the screenshot
      ...(isSendMoney ? sendMoneyPayload(sm) : {}),
    };
    try {
      const res = await checkoutApi.place(payload);
      if (!res?.status) throw { response: { data: res, status: res?.code } };
      const { order, payment_url: paymentUrl } = res.data || {};
      if (paymentUrl) { window.location.href = paymentUrl; return; }
      try { sessionStorage.setItem('gv_last_order', JSON.stringify(order)); } catch { /* ignore */ }
      writeJson('gv_last_order', null);
      clear();
      router.push('/order-success');
    } catch (err) {
      const parsed = parseApiError(err);
      if (needsOtp(parsed)) {
        try { await checkoutApi.sendOtp({ phone: f.phone }); } catch { /* shown below */ }
        setOtp({ open: true, value: '' });
        toast('We sent a code to your phone - enter it to confirm the order');
      } else {
        toast(parsed.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async () => {
    try {
      await checkoutApi.verifyOtp({ phone: f.phone, otp_code: otp.value });
      setOtp({ open: false, value: '' });
      place();
    } catch (err) {
      toast(parseApiError(err).message);
    }
  };

  const h4 = { fontSize: '18px', letterSpacing: '.18em', textTransform: 'uppercase', fontWeight: '500' };

  return (
    <main className="gv-container pb-5" style={{ maxWidth: '1240px' }} id="checkoutMain">
      <form id="checkoutForm" className={`row g-4 gv-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={place}>
        <div className="col-lg-7">
          <div className="gv-box">
            <h2 className="mb-4" style={h4}>Delivery details</h2>
            <div className="row g-3">
              <div className="col-12"><label htmlFor="coName">Full name *</label><input id="coName" type='text' className="form-control" required maxLength={40} pattern=".*\S.*" autoComplete="name" value={f.name} onChange={set('name')} /></div>
              <div className="col-sm-6"><label htmlFor="coPhone">Phone *</label><input id="coPhone" type="number" className="form-control" required autoComplete="tel" value={f.phone} onChange={set('phone')} /></div>
              <div className="col-sm-6"><label htmlFor="coEmail">Email *</label><input id="coEmail" type="email" className="form-control" required autoComplete="email" value={f.email} onChange={set('email')} /></div>
              <div className="col-12"><label htmlFor="coCountry">Country *</label>
                <select id="coCountry" className="form-select" required value={f.country} onChange={set('country')}>
                  <option value="">Select a country</option>
                  {[...new Set([...COUNTRIES, f.country].filter(Boolean))].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-12"><label htmlFor="coAddress">Street address *</label><input id="coAddress" className="form-control" placeholder="House number and street name" required autoComplete="street-address" value={f.address} onChange={set('address')} /></div>
              <div className="col-sm-6"><label htmlFor="coCity">Town / City *</label><input id="coCity" className="form-control" required autoComplete="address-level2" value={f.city} onChange={set('city')} /></div>
              <div className="col-sm-6"><label htmlFor="coZip">Postcode *</label><input id="coZip" className="form-control" required autoComplete="postal-code" value={f.zip} onChange={set('zip')} /></div>
              <div className="col-12"><label htmlFor="coNote">Order notes (optional)</label><textarea id="coNote" className="form-control" rows="3" placeholder="Notes about your order, e.g. special notes for delivery." value={f.note} onChange={set('note')}></textarea></div>
              {/* spam trap: people never see it, bots fill it */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} defaultValue="" />
            </div>
          </div>
          <div className="gv-box mt-4">
            <h2 className="mb-4" style={h4}>Payment method</h2>
            <div className="row g-3 gv-pay-grid">
              {enabledPayments.map((type) => {
                const [label, note] = PAY_LABELS[type] || [type, ''];
                return (
                  <div className="col-sm-6" key={type}>
                    <label className="gv-pay">
                      <input type="radio" name="pay" value={type} checked={pay === type} onChange={() => setPay(type)} />{label}<small>{note}</small>
                    </label>
                  </div>
                );
              })}
            </div>
            {pay === 'Paypal' ? <PayPalCharge total={total} symbol={currencySymbol} charge={info?.paypal_charge} /> : null}
            {isSendMoney && sendMoney ? (
              <SendMoneyFields accounts={sendMoney.accounts} minAmount={sendMoney.min_amount} total={total}
                symbol={currencySymbol} value={sm} onChange={changeSm} idPrefix="co-sm" />
            ) : null}
          </div>
        </div>
        <div className="col-lg-5">
          <div className="gv-box gv-summary">
            <h4>Your order</h4>
            <div>
              {items.length
                ? items.map((i) => (
                  <div className="row-line" key={`${i.product_id}-${i.barcode_id}`}>
                    <span>{i.name} <span className="text-muted">× {i.qty}</span></span><span>{m(i.price * i.qty)}</span>
                  </div>
                ))
                : <p className="text-muted small">Your cart is empty.</p>}
            </div>
            {features.is_coupon ? (
              <div className="gv-coupon">
                <label htmlFor="couponCode">Have a coupon?</label>
                <div className="gv-coupon-field">
                  <input id="couponCode" className="form-control" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } }} />
                  <button type="button" className="btn-gv btn-gv-dark" onClick={applyCoupon}>Apply</button>
                </div>
              </div>
            ) : null}
            <div className="row-line"><span>Subtotal</span><span>{m(subtotal)}</span></div>
            <div className={`row-line${discount ? '' : ' d-none'}`}><span>Discount{coupon?.code ? ` (${coupon.code})` : ''}</span><span>−{m(discount)}</span></div>
            <div className="py-3 border-bottom">
              <div className="mb-2 small text-uppercase" style={{ letterSpacing: '.12em' }}>Shipping</div>
              {[['inside_city', `Inside ${city}`, 'mb-1'], ['outside_city', `Outside ${city}`, '']].map(([key, label, cls]) => {
                // the option's charge - free once the order passes the store's free-shipping limit
                const cost = shipping.freeAbove && subtotal >= shipping.freeAbove ? 0 : key === 'outside_city' ? shipping.outside : shipping.inside;
                return (
                  <label className={`d-flex justify-content-between small${cls ? ` ${cls}` : ''}`} key={key}>
                    <span><input type="radio" name="shipping" value={key} checked={area === key} onChange={() => setArea(key)} style={{ accentColor: 'var(--gv-dark)' }} /> {label}</span>
                    <span>{cost ? m(cost) : 'Free'}</span>
                  </label>
                );
              })}
            </div>
            <div className="row-line total"><span>Total</span><span>{m(total)}</span></div>
            {otp.open ? (
              <div className="gv-coupon">
                <label htmlFor="otpCode">Enter the code sent to {f.phone}</label>
                <div className="gv-coupon-field">
                  <input id="otpCode" className="form-control" inputMode="numeric" autoComplete="one-time-code" value={otp.value} onChange={(e) => setOtp({ open: true, value: e.target.value })} />
                  <button type="button" className="btn-gv btn-gv-dark" onClick={verifyOtp}>Verify</button>
                </div>
              </div>
            ) : null}
            <label className="d-flex gap-2 small my-3">
              <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ accentColor: 'var(--gv-dark)' }} />
              {' '}I agree to the terms &amp; conditions *
            </label>
            <button className="btn-gv btn-gv-dark w-100" type="submit" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
          </div>
        </div>
      </form>
    </main>
  );
}
