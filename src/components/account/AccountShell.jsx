'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import PageHead from '@/components/common/PageHead';
import { fullName, initials } from '@/utils/format';

const MENU = [
  ['/account', 'bi-grid', 'Dashboard'],
  ['/account/orders', 'bi-box-seam', 'Orders'],
  ['/account/returns', 'bi-arrow-counterclockwise', 'Returns'],
  ['/account/wishlist', 'bi-heart', 'Wishlist', 'user_wishlist'],
  ['/account/addresses', 'bi-geo-alt', 'Addresses'],
  ['/account/profile', 'bi-person', 'Profile & password'],
  ['/account/chat', 'bi-chat-dots', 'Live chat', 'customer_live_chat'],
  ['/account/delete', 'bi-trash3', 'Delete account', null, 'danger'],
];

/**
 * Every account page: title band, the sidebar and the page. A guest is sent to sign in
 * (and comes back here afterwards).
 */
export default function AccountShell({ title, trail, children, plain = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const { customer, ready, logout } = useAuth();
  const { features } = useBusiness();
  const toast = useToast();

  useEffect(() => {
    if (ready && !customer) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, customer, pathname, router]);

  const crumbs = [['My Account', '/account'], ...(trail || [[title]])];
  const head = <PageHead title={title} trail={pathname === '/account' ? [['My Account']] : crumbs} ld={false} />;

  if (!customer) {
    return (
      <>
        {head}
        <main className="gv-container pb-5"><div className="gv-box text-center text-muted">Loading your account…</div></main>
      </>
    );
  }

  if (plain) return <>{head}{children}</>;

  const name = fullName(customer);
  const isActive = (href) => (href === '/account' ? pathname === href : pathname.startsWith(href));
  const onLogout = async (e) => {
    e.preventDefault();
    await logout();
    toast('You have been logged out');
    router.push('/login');
  };

  return (
    <>
      {head}
      <main className="gv-container pb-5">
        <div className="gv-dash">
          <aside className="gv-dash-side">
            <div className="gv-dash-user">
              {customer.avatar ? <span className="gv-avatar"><img src={customer.avatar} alt="" /></span> : <span className="gv-avatar">{initials(name)}</span>}
              <div><b>{name}</b><small>{customer.email}</small></div>
            </div>
            <nav aria-label="Account">
              <ul className="gv-dash-menu">
                {MENU.filter(([, , , feature]) => !feature || features[feature]).map(([href, icon, label, , cls]) => {
                  const on = isActive(href);
                  return (
                    <li key={href}>
                      <Link href={href} className={[on ? 'active' : '', cls || ''].filter(Boolean).join(' ') || undefined} aria-current={on ? 'page' : undefined}>
                        <i className={`bi ${icon}`}></i>{label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <a href="/login" className="gv-dash-logout" onClick={onLogout}><i className="bi bi-box-arrow-right"></i>Log out</a>
          </aside>
          <div className="gv-dash-main">{children}</div>
        </div>
      </main>
    </>
  );
}
