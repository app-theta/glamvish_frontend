'use client';

import { useEffect, useState } from 'react';

/* "We'll be back soon": the whole website while the store's API can not be reached (or the store
   is closed). It has no header / footer - those need the store's data - and checks the API again
   by itself, reloading the page the moment the store answers. */

const API_BASE = `${(process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/$/, '')}/api`;
const CHECK_EVERY = 20; // seconds

const TEXT = {
  en: {
    badge: "· We'll be back soon · Thanks for waiting ",
    eyebrow: "We'll be back soon",
    title: 'Under maintenance',
    body: 'Our store is getting a little update right now. Please wait a moment — this page will refresh by itself as soon as we are back.',
    closedEyebrow: 'Temporarily closed',
    closedTitle: "We're closed right now",
    retry: 'Try again',
    checking: 'Checking…',
    next: (n) => `Checking again in ${n}s`,
  },
  bn: {
    badge: '· আমরা শিগগিরই ফিরছি · অপেক্ষার জন্য ধন্যবাদ ',
    eyebrow: 'আমরা শিগগিরই ফিরছি',
    title: 'রক্ষণাবেক্ষণ চলছে',
    body: 'আমাদের দোকানে এখন একটু আপডেটের কাজ চলছে। একটু অপেক্ষা করুন — আমরা ফিরলেই এই পেজটা নিজে থেকে রিফ্রেশ হবে।',
    closedEyebrow: 'সাময়িকভাবে বন্ধ',
    closedTitle: 'এই মুহূর্তে দোকান বন্ধ',
    retry: 'আবার চেষ্টা করুন',
    checking: 'দেখা হচ্ছে…',
    next: (n) => `${n} সেকেন্ড পর আবার দেখা হবে`,
  },
};

/** true when the store's API answers with its business again */
async function storeIsBack() {
  try {
    const res = await fetch(`${API_BASE}/ecom-frontend/basic/all/list`, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!res.ok) return false;
    const body = await res.json();
    return Boolean(body?.data?.business?.id);
  } catch {
    return false;
  }
}

export default function Maintenance({ closedMessage = '' }) {
  const [lang, setLang] = useState('en');
  const [left, setLeft] = useState(CHECK_EVERY);
  const [checking, setChecking] = useState(false);
  const t = TEXT[lang];
  const closed = Boolean(closedMessage);

  // the visitor's language (the site's switch keeps it as JSON in localStorage)
  useEffect(() => {
    try {
      if (JSON.parse(localStorage.getItem('gv_lang') || '""') === 'bn') setLang('bn');
    } catch { /* English */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const check = async () => {
    setChecking(true);
    if (await storeIsBack()) { window.location.reload(); return; }
    setChecking(false);
    setLeft(CHECK_EVERY);
  };

  // count down, then look again
  useEffect(() => {
    if (checking) return undefined;
    if (left <= 0) { check(); return undefined; }
    const id = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, checking]);

  return (
    <main className="gv-maint">
      <div className="gv-maint-box">
        <img className="gv-maint-logo" src="/assets/images/logo/glamvish-logo.png" alt="Glamvish" width="325" height="240" />
        <div className="gv-maint-badge" aria-hidden="true">
          <svg viewBox="0 0 110 110">
            <defs><path id="maintCirc" d="M55,55 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" /></defs>
            {/* English is spread to the circle's length; Bangla keeps its own spacing (spreading it would
                pull the vowel signs off their letters) */}
            <text><textPath href="#maintCirc" {...(lang === 'en' ? { textLength: 262, lengthAdjust: 'spacing' } : {})}>{t.badge}</textPath></text>
          </svg>
          <i className={`bi ${closed ? 'bi-moon-stars' : 'bi-tools'}`}></i>
        </div>
        <div className="gv-eyebrow">{closed ? t.closedEyebrow : t.eyebrow}</div>
        <h1 className="gv-title gv-maint-title">{closed ? t.closedTitle : t.title}</h1>
        <p className="gv-maint-text">{closed ? closedMessage : t.body}</p>
        <button type="button" className="btn-gv btn-gv-dark" onClick={check} disabled={checking}>
          <i className="bi bi-arrow-clockwise"></i>{t.retry}
        </button>
        <p className="gv-maint-status" role="status">{checking ? t.checking : t.next(left)}</p>
      </div>
    </main>
  );
}
