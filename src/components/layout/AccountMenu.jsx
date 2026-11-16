'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useShell } from '@/context/ShellContext';
import { useToast } from '@/context/ToastContext';

/** The header's account drop: Sign in / Sign up, or the customer's links. */
export default function AccountMenu() {
  const { accountOpen, toggleAccount, close } = useShell();
  const { customer, logout } = useAuth();
  const { info } = useBusiness();
  const toast = useToast();
  const drop = useRef(null);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onDoc = (e) => {
      if (drop.current?.contains(e.target) || e.target.closest?.('[data-account-toggle]')) return;
      close();
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, [accountOpen, close]);

  const onLogout = async (e) => {
    e.preventDefault();
    await logout();
    close();
    toast('You have been logged out');
  };

  return (
    <div className="gv-account-wrap">
      <button className="gv-icon-btn gv-hide-sm" data-account-toggle="" data-tip="Account" aria-label="Account" aria-expanded={accountOpen}
        onClick={(e) => { e.preventDefault(); toggleAccount(); }}>
        <i className="bi bi-person"></i>
      </button>
      <div className={`gv-account-drop${accountOpen ? ' open' : ''}`} ref={drop}>
        <div className={customer ? 'd-none' : undefined}>
          <p className="gv-acc-hello">Welcome to <b>{info?.name || 'Glamvish'}</b></p>
          <div className="d-grid gap-2">
            <Link href="/login" className="btn-gv btn-gv-dark" onClick={close}>Sign in</Link>
            <Link href="/register" className="btn-gv" onClick={close}>Sign up</Link>
          </div>
        </div>
        <div className={customer ? undefined : 'd-none'}>
          <p className="gv-acc-hello">Hello, <b>{customer?.first_name || customer?.username || 'Guest'}</b></p>
          <ul className="gv-acc-links">
            <li><Link href="/account" onClick={close}><i className="bi bi-person"></i> My account</Link></li>
            <li><Link href="/account/orders" onClick={close}><i className="bi bi-box-seam"></i> Orders</Link></li>
            <li><Link href="/account/wishlist" onClick={close}><i className="bi bi-heart"></i> Wishlist</Link></li>
            <li><a href="#" onClick={onLogout}><i className="bi bi-box-arrow-right"></i> Log out</a></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
