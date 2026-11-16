'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { API_MODE } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/product/ProductCard';
import { readJson, writeJson } from '@/lib/storage';
import { fullName } from '@/utils/format';

/* ---------- wishlist ---------- */
export function Wishlist() {
  const wish = useWishlist();
  const toast = useToast();
  const remove = (p) => { wish.toggle(p); toast('Removed from wishlist'); };

  return (
    <>
      <div className="gv-box">
        <div className="gv-dash-head mb-0">
          <h2 className="gv-dash-title">Saved items</h2>
          <span className="text-muted small"><span>{wish.count}</span> products in your wishlist</span>
        </div>
      </div>
      <div className={`gv-shop-grid${wish.count ? '' : ' d-none'}`}>
        {wish.items.map((p) => <ProductCard key={p.id} product={p} onRemove={remove} />)}
      </div>
      <div className={`gv-box gv-empty${wish.count ? ' d-none' : ''}`}>
        <i className="bi bi-heart"></i>
        <h3 className="gv-title mt-3 mb-3" style={{ fontSize: '28px' }}>Your wishlist is empty</h3>
        <p className="text-muted mb-4">Tap the heart on any product to save it here for later.</p>
        <Link href="/shop" className="btn-gv btn-gv-dark">Continue shopping</Link>
      </div>
    </>
  );
}

/* ---------- address book (the API has no address endpoints yet - kept in this browser) ---------- */
const KEY = 'gv_addresses';
const ICON = { Home: 'bi-house', Office: 'bi-briefcase', Other: 'bi-geo-alt' };
const SAMPLE = [
  { id: 1, label: 'Home', name: 'Sarah Rahman', phone: '+1 305 555 0142', street: '742 Ocean Drive, Apt 5B', city: 'Miami Beach', state: 'FL', zip: '33139', country: 'United States' },
  { id: 2, label: 'Office', name: 'Sarah Rahman', phone: '+1 305 555 0187', street: 'Glow Studio, 1200 Brickell Avenue, Suite 1800', city: 'Miami', state: 'FL', zip: '33131', country: 'United States' },
  { id: 3, label: 'Other', name: 'Amina Rahman', phone: '+1 305 555 0119', street: '58 Coral Way', city: 'Coral Gables', state: 'FL', zip: '33134', country: 'United States' },
];
const COUNTRIES = ['United States', 'Bangladesh', 'Canada', 'United Kingdom'];

function AddressForm({ value, onSave, onCancel, isNew, idp }) {
  const [f, setF] = useState(value);
  const [validated, setValidated] = useState(false);
  const set = (k) => (e) => setF((cur) => ({ ...cur, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); return; }
    setValidated(false);
    onSave(f);
    if (isNew) setF(value);
  };
  const sm = isNew ? '' : ' btn-gv-sm';
  return (
    <form className={`row g-3 gv-form gv-addr-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
      {isNew ? (
        <>
          <div className="col-12"><h3 className="gv-addr-form-title">New address</h3></div>
          <div className="col-sm-6"><label htmlFor={`${idp}Label`}>Address label *</label>
            <select id={`${idp}Label`} className="form-select" required value={f.label} onChange={set('label')}>
              <option value="">Select a label</option><option>Home</option><option>Office</option><option>Other</option>
            </select>
          </div>
        </>
      ) : null}
      <div className="col-sm-6"><label htmlFor={`${idp}Name`}>Full name *</label><input id={`${idp}Name`} className="form-control" autoComplete="name" required value={f.name} onChange={set('name')} /></div>
      <div className="col-sm-6"><label htmlFor={`${idp}Phone`}>Phone *</label><input id={`${idp}Phone`} type="tel" className="form-control" autoComplete="tel" required value={f.phone} onChange={set('phone')} /></div>
      {isNew ? (
        <div className="col-sm-6"><label htmlFor={`${idp}Country`}>Country *</label>
          <select id={`${idp}Country`} className="form-select" autoComplete="country-name" required value={f.country} onChange={set('country')}>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      ) : null}
      <div className="col-12"><label htmlFor={`${idp}Street`}>Street address *</label><input id={`${idp}Street`} className="form-control" placeholder="House number, street, apartment" autoComplete="street-address" required value={f.street} onChange={set('street')} /></div>
      <div className="col-sm-4"><label htmlFor={`${idp}City`}>{isNew ? 'Town / City *' : 'City *'}</label><input id={`${idp}City`} className="form-control" autoComplete="address-level2" required value={f.city} onChange={set('city')} /></div>
      <div className="col-sm-4"><label htmlFor={`${idp}State`}>State *</label><input id={`${idp}State`} className="form-control" autoComplete="address-level1" required value={f.state} onChange={set('state')} /></div>
      <div className="col-sm-4"><label htmlFor={`${idp}Zip`}>Postcode *</label><input id={`${idp}Zip`} className="form-control" autoComplete="postal-code" required value={f.zip} onChange={set('zip')} /></div>
      {isNew ? <div className="col-12"><label className="gv-check"><input type="checkbox" checked={!!f.makeDefault} onChange={set('makeDefault')} /> Set as my default address</label></div> : null}
      <div className="col-12 gv-dash-actions">
        <button type="submit" className={`btn-gv btn-gv-dark${sm}`}>{isNew ? 'Save address' : 'Save changes'}</button>
        <button type="button" className={`btn-gv${sm}`} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export function Addresses() {
  const toast = useToast();
  const { customer } = useAuth();
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(null); // 'new' | id

  useEffect(() => {
    const saved = readJson(KEY, null);
    if (saved) { setList(saved); return; }
    const first = customer?.address
      ? [{ id: 1, label: 'Home', name: fullName(customer), phone: customer.phone || '', street: customer.address, city: customer.city || '', state: '', zip: '', country: customer.country || '' }]
      : [];
    setList(API_MODE === 'dummy' ? SAMPLE : first);
  }, [customer]);

  const save = (next) => { setList(next); writeJson(KEY, next); };
  const blank = { label: '', name: fullName(customer), phone: customer?.phone || '', street: '', city: '', state: '', zip: '', country: COUNTRIES[0], makeDefault: false };

  const addNew = (f) => {
    const { makeDefault, ...a } = f;
    const item = { ...a, id: Date.now() };
    save(makeDefault ? [item, ...list] : [...list, item]);
    setOpen(null);
    toast('Address saved');
  };
  const update = (id, f) => { save(list.map((a) => (a.id === id ? { ...a, ...f } : a))); setOpen(null); toast('Address updated'); };
  const makeDefault = (id) => { const a = list.find((x) => x.id === id); save([a, ...list.filter((x) => x.id !== id)]); toast('Default address updated'); };
  const remove = (id, isDefault) => {
    if (isDefault) { toast('Set another address as default first'); return; }
    save(list.filter((x) => x.id !== id));
    toast('Address deleted');
  };

  return (
    <>
      <div className="gv-box">
        <div className="gv-dash-head mb-0">
          <div>
            <h2 className="gv-dash-title mb-2">Saved addresses</h2>
            <p className="text-muted mb-0"><span>{list.length}</span> addresses · used at checkout</p>
          </div>
          <button type="button" className="btn-gv btn-gv-sm btn-gv-dark" aria-expanded={open === 'new'} onClick={() => setOpen(open === 'new' ? null : 'new')}>
            <i className="bi bi-plus-lg"></i>Add new address
          </button>
        </div>
        <div className={`collapse${open === 'new' ? ' show' : ''}`}>
          <AddressForm value={blank} isNew idp="na" onSave={addNew} onCancel={() => setOpen(null)} />
        </div>
      </div>
      <div className="gv-addr-grid">
        {list.map((a, i) => (
          <div className={`gv-addr-card${i === 0 ? ' is-default' : ''}`} key={a.id}>
            <div className="gv-addr-top">
              <span className="gv-addr-label"><i className={`bi ${ICON[a.label] || 'bi-geo-alt'}`}></i>{a.label || 'Address'}</span>
              <span className="gv-addr-default">Default</span>
            </div>
            <address className="gv-address">
              <b>{a.name}</b>
              {a.street}<br />
              {[a.city, [a.state, a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')}<br />
              {a.country}<br />
              {a.phone}
            </address>
            <div className="gv-addr-actions">
              <button type="button" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)}><i className="bi bi-pencil"></i>Edit</button>
              <button type="button" data-addr-default="" onClick={() => makeDefault(a.id)}><i className="bi bi-check2-circle"></i>Set as default</button>
              <button type="button" className="danger" onClick={() => remove(a.id, i === 0)}><i className="bi bi-trash3"></i>Delete</button>
            </div>
            <div className={`collapse${open === a.id ? ' show' : ''}`}>
              <AddressForm value={a} idp={`e${a.id}`} onSave={(f) => update(a.id, f)} onCancel={() => setOpen(null)} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
