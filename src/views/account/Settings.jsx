'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { account, auth as authApi, chat as chatApi } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { useApi } from '@/hooks/useApi';
import { PasswordInput } from '@/views/Auth';
import { StatusBadge } from '@/components/account/OrderParts';
import { openingHours } from '@/lib/site';
import { fullName, initials } from '@/utils/format';
import { money, productImage } from '@/utils/product';
import { isPlaceholder } from '@/utils/images';
import { connectChat } from '@/lib/realtime';

/* ---------- profile & password ---------- */
const GENDERS = ['Female', 'Male', 'Other'];
const PROFILE_COUNTRIES = ['Bangladesh', 'United States', 'United Kingdom', 'Australia'];

export function Profile() {
  const { customer, updateCustomer } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ first_name: '', last_name: '', email: '', phone: '', address: '', city: '', country: '', birth: '', gender: '', news: true });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [v1, setV1] = useState(false);
  const [v2, setV2] = useState(false);
  const [avatar, setAvatar] = useState(null); // { file, url }
  const [otp, setOtp] = useState(null); // { type, value, code } while an email / phone change waits for its code
  const [busy, setBusy] = useState(false);

  // fresh details from the API (the stored copy may be old)
  useEffect(() => {
    authApi.profile().then((c) => { if (c?.id) updateCustomer(c); }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!customer) return;
    setF((cur) => ({
      ...cur,
      first_name: customer.first_name || '', last_name: customer.last_name || '', email: customer.email || '', phone: customer.phone || '', gender: customer.gender || '',
      address: customer.address || cur.address || '',
      city: customer.city || cur.city || '',
      country: customer.country || cur.country || '',
      birth: customer.date_of_birth || cur.birth || '',
      news: customer.newsletter ?? cur.news,
    }));
  }, [customer]);

  const set = (k) => (e) => setF((cur) => ({ ...cur, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setV1(true); toast('Please fill the required fields'); return; }
    setBusy(true);
    try {
      const updated = await authApi.updateProfile({
        first_name: f.first_name,
        last_name: f.last_name,
        gender: GENDERS.includes(f.gender) ? f.gender : '',
        // required by the API (CustomerProfileUpdateRequest)
        address: f.address,
        city: f.city,
        country: f.country,
        date_of_birth: f.birth || undefined,
        newsletter: !!f.news,
        avatar: avatar?.file,
      });
      if (updated?.id) updateCustomer(updated);
      setV1(false);
      // a new email / phone is confirmed with a code first
      const type = f.email !== (customer?.email || '') ? 'email' : f.phone !== (customer?.phone || '') ? 'phone' : null;
      if (type) {
        await authApi.sendOtp({ type, [type]: f[type] });
        setOtp({ type, value: f[type], code: '' });
        toast(`We sent a code to your ${type} - enter it below`);
      } else {
        toast('Profile updated');
      }
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const confirmContact = async () => {
    try {
      await authApi.changeContact({ type: otp.type, [otp.type]: otp.value, otp_code: otp.code });
      updateCustomer({ ...customer, [otp.type]: otp.value });
      setOtp(null);
      toast(`Your ${otp.type} has been changed`);
    } catch (err) {
      toast(parseApiError(err).message);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    form.querySelector('#pwConfirm').setCustomValidity(pw.confirm === pw.next ? '' : 'mismatch');
    if (!form.checkValidity()) { setV2(true); toast(pw.confirm !== pw.next ? 'Passwords do not match' : 'Please fill the required fields'); return; }
    try {
      await authApi.changePassword({ old_password: pw.current, password: pw.next, password_confirmation: pw.confirm });
      setPw({ current: '', next: '', confirm: '' });
      setV2(false);
      toast('Password updated');
    } catch (err) {
      toast(parseApiError(err).message);
    }
  };

  const name = fullName(customer);
  const pic = avatar?.url || (!isPlaceholder(customer?.avatar) ? customer?.avatar : null);
  return (
    <>
      <div className="gv-box" id="profile">
        <h2 className="gv-dash-title">Profile information</h2>
        <form className={`row g-3 gv-form${v1 ? ' was-validated' : ''}`} noValidate onSubmit={saveProfile}>
          <div className="col-12">
            <div className="gv-avatar-row">
              <span className="gv-avatar lg">{pic ? <img src={pic} alt="" /> : initials(name)}</span>
              <div>
                <label className="btn-gv btn-gv-sm mb-2">Upload photo
                  <input type="file" accept="image/png,image/jpeg" hidden onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 2 * 1024 * 1024) { toast('The photo must be 2 MB or smaller'); return; }
                    setAvatar({ file, url: URL.createObjectURL(file) });
                  }} />
                </label>
                <p className="text-muted small mb-0">JPG or PNG, up to 2 MB.</p>
              </div>
            </div>
          </div>
          <div className="col-sm-6"><label htmlFor="pfFirst">First name *</label><input id="pfFirst" className="form-control" autoComplete="given-name" required minLength={2} value={f.first_name} onChange={set('first_name')} /></div>
          <div className="col-sm-6"><label htmlFor="pfLast">Last name *</label><input id="pfLast" className="form-control" autoComplete="family-name" required minLength={2} value={f.last_name} onChange={set('last_name')} /></div>
          <div className="col-sm-6"><label htmlFor="pfEmail">Email *</label><input id="pfEmail" type="email" className="form-control" autoComplete="email" required value={f.email} onChange={set('email')} /></div>
          <div className="col-sm-6"><label htmlFor="pfPhone">Phone</label><input id="pfPhone" type="tel" className="form-control" autoComplete="tel" value={f.phone} onChange={set('phone')} /></div>
          {otp ? (
            <div className="col-12 gv-coupon">
              <label htmlFor="pfOtp">Enter the code sent to {otp.value}</label>
              <div className="gv-coupon-field">
                <input id="pfOtp" className="form-control" inputMode="numeric" autoComplete="one-time-code" value={otp.code} onChange={(e) => setOtp({ ...otp, code: e.target.value })} />
                <button type="button" className="btn-gv btn-gv-dark" onClick={confirmContact}>Verify</button>
              </div>
            </div>
          ) : null}
          <div className="col-12"><label htmlFor="pfAddress">Street address *</label><input id="pfAddress" className="form-control" placeholder="House number and street name" autoComplete="street-address" required minLength={3} maxLength={150} pattern="\s*\S.+\S\s*" value={f.address} onChange={set('address')} /></div>
          <div className="col-sm-6"><label htmlFor="pfCity">Town / City *</label><input id="pfCity" className="form-control" autoComplete="address-level2" required pattern=".*\S.*" value={f.city} onChange={set('city')} /></div>
          <div className="col-sm-6"><label htmlFor="pfCountry">Country *</label>
            <select id="pfCountry" className="form-select" autoComplete="country-name" required value={f.country} onChange={set('country')}>
              <option value="">Select a country</option>
              {[...new Set([...PROFILE_COUNTRIES, f.country].filter(Boolean))].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-sm-6"><label htmlFor="pfBirth">Date of birth</label><input id="pfBirth" type="date" className="form-control" autoComplete="bday" max={new Date(Date.now() - 864e5).toISOString().slice(0, 10)} value={f.birth} onChange={set('birth')} /></div>
          <div className="col-sm-6"><label htmlFor="pfGender">Gender</label>
            <select id="pfGender" className="form-select" value={f.gender || 'Prefer not to say'} onChange={set('gender')}>
              <option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option>
            </select>
          </div>
          <div className="col-12"><label className="gv-check"><input type="checkbox" checked={f.news} onChange={set('news')} /> Email me about new products and offers</label></div>
          <div className="col-12"><button type="submit" className="btn-gv btn-gv-dark" disabled={busy}>Save changes</button></div>
        </form>
      </div>
      <div className="gv-box" id="password">
        <h2 className="gv-dash-title">Change password</h2>
        <form className={`row g-3 gv-form${v2 ? ' was-validated' : ''}`} noValidate onSubmit={savePassword}>
          <input type="email" name="username" autoComplete="username" value={customer?.email || ''} readOnly hidden />
          <div className="col-12"><label htmlFor="pwCurrent">Current password *</label>
            <PasswordInput id="pwCurrent" autoComplete="current-password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </div>
          <div className="col-sm-6"><label htmlFor="pwNew">New password *</label>
            <PasswordInput id="pwNew" minLength={8} autoComplete="new-password" required value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            <small className="text-muted">At least 8 characters.</small>
          </div>
          <div className="col-sm-6"><label htmlFor="pwConfirm">Confirm new password *</label>
            <PasswordInput id="pwConfirm" minLength={8} autoComplete="new-password" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          </div>
          <div className="col-12"><button type="submit" className="btn-gv btn-gv-dark">Update password</button></div>
        </form>
      </div>
    </>
  );
}

/* ---------- delete account ---------- */
export function DeleteAccount() {
  const { logout, customer } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const { info } = useBusiness();
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useApi(() => account.orders({ status: 'Processing', per_page: 1 }), []);
  const open = pending.data?.data?.[0];

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); toast('Please fill the required fields'); return; }
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      // the backend checks the password and the ticked box itself
      await account.deleteAccount({
        password: form.get('password'),
        agree: form.get('agree') ? 1 : 0,
        reason: form.get('reason') || undefined,
        note: String(form.get('note') || '').trim() || undefined,
      });
      await logout();
      toast('Your account has been deleted');
      router.push('/');
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="gv-box">
        <h2 className="gv-dash-title">Delete your account</h2>
        <div className="gv-alert-danger" role="alert"><i className="bi bi-exclamation-triangle"></i>
          <div><b>This can&apos;t be undone.</b> Deleting your account permanently removes your personal data from {info?.name || 'Glamvish'}.</div>
        </div>
        <p className="mb-3">When you delete your account:</p>
        <ul className="gv-check-list">
          <li><i className="bi bi-x-circle"></i><span>Your profile and wishlist are removed.</span></li>
          <li><i className="bi bi-x-circle"></i><span>You can no longer see your order history.</span></li>
          <li><i className="bi bi-x-circle"></i><span>You will be signed out on all devices.</span></li>
          <li><i className="bi bi-info-circle"></i><span>Orders that are still in progress{open ? <> (like <Link href={`/account/orders/${open.id}`} className="gv-link">#{open.invoice_no}</Link>)</> : null} must be delivered or cancelled first.</span></li>
        </ul>
      </div>
      <div className="gv-box">
        <h2 className="gv-dash-title">Confirm deletion</h2>
        <form className={`row g-3 gv-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
          <div className="col-sm-6"><label htmlFor="delReason">Reason for leaving *</label>
            <select id="delReason" name="reason" className="form-select" required defaultValue="">
              <option value="">Select a reason</option>
              <option>I don&apos;t shop here any more</option>
              <option>I have another account</option>
              <option>Too many emails</option>
              <option>Privacy concerns</option>
              <option>Other</option>
            </select>
          </div>
          <input type="email" name="username" autoComplete="username" value={customer?.email || ''} readOnly hidden />
          <div className="col-sm-6"><label htmlFor="delPass">Your password *</label>
            <PasswordInput id="delPass" name="password" autoComplete="current-password" required defaultValue="" />
          </div>
          <div className="col-12"><label htmlFor="delNote">Anything we could do better? (optional)</label><textarea id="delNote" name="note" className="form-control" rows="4" maxLength={500}></textarea></div>
          <div className="col-12"><label className="gv-check"><input type="checkbox" name="agree" required /> I understand that my account and data will be permanently deleted.</label></div>
          <div className="col-12 gv-dash-actions">
            <button type="submit" className="btn-gv btn-gv-danger" disabled={busy}><i className="bi bi-trash3"></i>Delete my account</button>
            <Link href="/account" className="btn-gv">Cancel</Link>
          </div>
        </form>
      </div>
    </>
  );
}

/* ---------- live chat ---------- */
// API message: { id, sender_type: 'Customer' | staff, message, file, file_name, is_image, order: {id, invoice_no, total, status, date}, clock, created_at }
const clockOf = (m) => {
  if (m.clock) return m.clock;
  const d = new Date(String(m.created_at || '').replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? '' : d.toTimeString().slice(0, 5);
};

function OrderCard({ order }) {
  const { currencySymbol } = useBusiness();
  const code = order.invoice_no || order.unique_code || order.id;
  return (
    <Link href={`/account/orders/${encodeURIComponent(order.id)}`} className="gv-chat-order">
      {order.image ? <span className="gv-cart-thumb"><img src={order.image} alt="" loading="lazy" data-ph="" /></span> : null}
      <span>
        <b>Order #{order.invoice_no || code}</b>
        <small>{[order.items ? `${order.items} item${order.items === 1 ? '' : 's'}` : order.date, money(order.total, currencySymbol)].filter(Boolean).join(' · ')}</small>
        <StatusBadge status={order.status} />
      </span>
    </Link>
  );
}

const QUICK = ['Track my order', 'Return an item', 'Product advice', 'Payment issue'];

export function Chat() {
  const { info } = useBusiness();
  const toast = useToast();
  const [chatInfo, setChatInfo] = useState(null);
  const [list, setList] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const body = useRef(null);
  const lastId = useRef(0);

  const merge = (incoming = []) => {
    if (!incoming.length) return;
    setList((cur) => {
      const seen = new Set(cur.map((m) => m.id));
      const next = [...cur, ...incoming.filter((m) => !seen.has(m.id))];
      lastId.current = Math.max(lastId.current, ...next.map((m) => Number(m.id) || 0));
      return next;
    });
  };

  const socket = useRef(null);
  const [storeTyping, setStoreTyping] = useState(false);
  const typingTimer = useRef(null);
  const lastPing = useRef(0);

  // open the conversation, mark it read, go live over Pusher (or check for new messages now and then)
  useEffect(() => {
    let alive = true;
    let poll = null;
    const fetchNew = () => chatApi.messages({ after: lastId.current || undefined })
      .then((res) => { if (alive) { merge(res?.messages || []); if (res?.chat) setChatInfo(res.chat); } })
      .catch(() => {});
    const startPolling = (ms) => { clearInterval(poll); poll = setInterval(fetchNew, ms); };

    chatApi.show()
      .then(async (res) => {
        if (!alive) return;
        setChatInfo(res?.chat || null);
        merge(res?.messages || []);
        startPolling(8000);
        const live = await connectChat(res?.realtime, {
          message: (m) => { setStoreTyping(false); merge([m]); if (m.sender_type !== 'Customer') chatApi.read().catch(() => {}); },
          typing: (d) => {
            // only the store's typing shows the dots - never the customer's own
            if (d?.side === 'Customer') return;
            setStoreTyping(true);
            clearTimeout(typingTimer.current);
            typingTimer.current = setTimeout(() => setStoreTyping(false), 4000);
          },
          status: (d) => setChatInfo((c) => (c ? { ...c, status: d?.status ?? c.status, blocked: d?.blocked ?? c.blocked } : c)),
          // live: a slow safety check only; offline: back to checking every 8 seconds
          onState: (state) => { if (alive) startPolling(state === 'connected' ? 60000 : 8000); },
        }).catch(() => null);
        if (!alive) { live?.disconnect(); return; }
        socket.current = live;
      })
      .catch((err) => toast(parseApiError(err).message))
      .finally(() => { if (alive) setLoaded(true); });
    chatApi.read().catch(() => {});
    return () => { alive = false; clearInterval(poll); clearTimeout(typingTimer.current); socket.current?.disconnect(); socket.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (body.current) body.current.scrollTop = body.current.scrollHeight; }, [list.length, storeTyping]);

  // tells the store "the customer is typing" - at most every 3 seconds
  const onTyping = (value) => {
    setText(value);
    const now = Date.now();
    if (value && now - lastPing.current > 3000) {
      lastPing.current = now;
      chatApi.typing().catch(() => {});
    }
  };

  const send = async (value, file) => {
    const v = String(value || '').trim();
    if (!v && !file) return;
    setSending(true);
    try {
      const res = await chatApi.send({ message: v, file }, socket.current?.socketId());
      setText('');
      if (res?.message) merge([res.message]);
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setSending(false);
    }
  };

  const storeName = chatInfo?.store?.name || info?.name || 'Glamvish';

  return (
    <>
      <div className="gv-chat">
        <div className="gv-chat-head">
          <span className="gv-avatar">{initials(storeName).slice(0, 1)}<span className="gv-online" aria-hidden="true"></span></span>
          <div><b>{storeName} Support</b><small className="gv-online-text">Online · usually replies in a few minutes</small></div>
          <Link href="/account/orders" className="btn-gv btn-gv-sm ms-auto">My orders</Link>
        </div>
        <div className="gv-chat-body" role="log" aria-label="Chat messages" ref={body}>
          <div className="gv-chat-thread">
            <span className="gv-chat-day">Today</span>
            {loaded && !list.length ? (
              <div className="gv-msg in"><p>Hi! 👋 How can we help you today?</p><time></time></div>
            ) : null}
            {list.map((m) => (
              <div className={`gv-msg ${m.sender_type === 'Customer' ? 'out' : 'in'}`} key={m.id}>
                {m.order ? <OrderCard order={m.order} /> : null}
                {m.file ? (m.is_image
                  ? <p><a href={m.file} target="_blank" rel="noopener noreferrer"><img src={m.file} alt={m.file_name || ''} style={{ maxWidth: '100%' }} /></a></p>
                  : <p><a href={m.file} target="_blank" rel="noopener noreferrer" className="gv-link">{m.file_name || 'Attachment'}</a></p>) : null}
                {m.message ? <p>{m.message}</p> : null}
                <time>{clockOf(m)}</time>
              </div>
            ))}
            {storeTyping ? <div className="gv-typing" aria-label={`${storeName} is typing`}><span></span><span></span><span></span></div> : null}
          </div>
        </div>
        <div className="gv-chat-quick">
          {QUICK.map((q) => <button type="button" key={q} disabled={sending} onClick={() => send(q)}>{q}</button>)}
        </div>
        <form className="gv-chat-form" onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <label className="gv-chat-btn" aria-label="Attach a file"><i className="bi bi-paperclip"></i>
            <input type="file" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) send(text, file); e.target.value = ''; }} />
          </label>
          <label htmlFor="chatMsg" className="visually-hidden">Message</label>
          <textarea id="chatMsg" className="form-control" rows="1" placeholder="Type your message..." value={text} onChange={(e) => onTyping(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }}></textarea>
          <button type="submit" className="gv-chat-btn send" aria-label="Send message" disabled={sending}><i className="bi bi-send"></i></button>
        </form>
      </div>
      {openingHours(info) ? (
        <p className="text-muted small mb-0">Live chat is available from {openingHours(info)}.{info?.email ? <> Outside these hours, email us at{' '}
          <a href={`mailto:${info.email}`} className="gv-link">{info.email}</a>.</> : null}
        </p>
      ) : null}
    </>
  );
}
