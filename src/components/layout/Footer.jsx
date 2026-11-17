'use client';

import Link from 'next/link';
import { useState } from 'react';
import { content } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { openingHours, shortAddress, site } from '@/lib/site';
import { shownPolicies } from '@/lib/policies';
import { SocialLinks } from './Topbar';
import { logoSrc } from '@/utils/images';

function Newsletter() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setInvalid(true); toast('Please enter a valid email'); return; }
    setBusy(true);
    try {
      await content.subscribe({ email });
      setEmail('');
      setInvalid(false);
      toast('Thanks for subscribing!');
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="gv-newsletter">
      <div className="gv-newsletter-text">
        <h2>Join our newsletter</h2>
        <p>Be the first to hear about new products, beauty tips and offers.</p>
      </div>
      <form className={`gv-newsletter-form${invalid ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
        <label htmlFor="nlEmail" className="visually-hidden">Email address</label>
        <input id="nlEmail" type="email" className="form-control" placeholder="Your email address" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" className="btn-gv btn-gv-dark" disabled={busy}>Subscribe</button>
      </form>
    </div>
  );
}

export default function Footer() {
  const { info, features } = useBusiness();
  const name = info?.name || 'Glamvish';
  return (
    <footer className="gv-footer">
      <div className="gv-container">
        {features.is_subscribe_newsletter ? <Newsletter /> : null}
        <ul className="gv-footer-links">
          <li><Link href="/about">About Us</Link></li>
          <li><Link href="/team">Our Team</Link></li>
          <li><Link href="/faq">FAQ</Link></li>
          <li><Link href="/track-order">Track Order</Link></li>
          <li><Link href="/shop">Shop</Link></li>
          <li><Link href="/contact">Contact</Link></li>
        </ul>
        <div className="gv-footer-grid">
          <ul className="gv-footer-contact">
            {info?.phone ? <li><i className="bi bi-telephone"></i>{info.phone}</li> : null}
            {shortAddress(info) ? <li><i className="bi bi-geo-alt"></i>{shortAddress(info)}</li> : null}
            {info?.email ? <li><i className="bi bi-envelope"></i>{info.email}</li> : null}
            {openingHours(info) ? <li><i className="bi bi-clock"></i>{openingHours(info)}</li> : null}
          </ul>
          <div className="text-center">
            <Link href="/" className="gv-logo">
              <img src={logoSrc(info)} alt={name} width={325} height={240} loading="lazy" />
            </Link>
            <div className="social"><SocialLinks info={info} x /></div>
          </div>
          <div className="gv-footer-about">
            <p className="mb-2">{site.footerAbout}</p>
          </div>
        </div>
        <div className="gv-footer-bottom">
          <span>© {new Date().getFullYear()} {name.toUpperCase()}. All rights reserved. Designed &amp; Developed by Ulterious Technologies</span>
          <ul>
            {shownPolicies(info).map((p) => <li key={p.path}><Link href={p.path}>{p.footer}</Link></li>)}
            <li><Link href="/faq">FAQ</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
