'use client';

import { useState } from 'react';
import { content } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useToast } from '@/context/ToastContext';

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '', website: '' };

/** "Send a message" -> contact-us. */
export default function ContactForm() {
  const toast = useToast();
  const [f, setF] = useState(EMPTY);
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((cur) => ({ ...cur, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); toast('Please fill the required fields'); return; }
    setBusy(true);
    try {
      await content.contact(f);
      setF(EMPTY);
      setValidated(false);
      toast('Thanks! Your message has been received.');
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={`row g-3 gv-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
      <div className="col-sm-6"><label htmlFor="contactName">Your name *</label><input id="contactName" className="form-control" autoComplete="name" required value={f.name} onChange={set('name')} /></div>
      <div className="col-sm-6"><label htmlFor="contactEmail">Email *</label><input id="contactEmail" type="email" className="form-control" autoComplete="email" required value={f.email} onChange={set('email')} />
        <div className="invalid-feedback">Please enter a valid email.</div>
      </div>
      <div className="col-sm-6"><label htmlFor="contactPhone">Phone (optional)</label><input id="contactPhone" type="tel" className="form-control" autoComplete="tel" value={f.phone} onChange={set('phone')} /></div>
      <div className="col-sm-6"><label htmlFor="contactSubject">Subject *</label>
        <select id="contactSubject" className="form-select" required value={f.subject} onChange={set('subject')}>
          <option value="">Select a subject</option>
          <option>General enquiry</option>
          <option>Order &amp; delivery</option>
          <option>Returns &amp; refunds</option>
          <option>Product advice</option>
        </select>
      </div>
      <div className="col-12"><label htmlFor="contactMessage">Message *</label><textarea id="contactMessage" className="form-control" rows="6" required value={f.message} onChange={set('message')}></textarea></div>
      {/* spam trap: people never see it, bots fill it */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} value={f.website} onChange={set('website')} />
      <div className="col-12"><button type="submit" className="btn-gv" disabled={busy}>Send message</button></div>
    </form>
  );
}
