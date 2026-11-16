'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { auth as authApi } from '@/api/endpoints';
import { parseApiError } from '@/api/errors';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';

/** Password field with the eye toggle (.gv-pass). */
export function PasswordInput({ id, value, onChange, invalid, ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <div className="gv-pass">
      <input id={id} type={show ? 'text' : 'password'} className={`form-control${invalid ? ' is-invalid' : ''}`} value={value} onChange={onChange} {...rest} />
      <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
        <i className={`bi bi-eye${show ? '-slash' : ''}`}></i>
      </button>
    </div>
  );
}

/** Where to go after signing in: ?next=/account/orders (only local paths), else the account. */
function useNext() {
  const sp = useSearchParams();
  const next = sp.get('next') || '';
  return next.startsWith('/') && !next.startsWith('//') ? next : '/account';
}

export function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const next = useNext();
  const [f, setF] = useState({ email: '', password: '', remember: false });
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); return; }
    setBusy(true);
    setErrors({});
    try {
      await login({ email: f.email, password: f.password, remember_me: f.remember });
      toast('Signed in successfully');
      router.push(next);
    } catch (err) {
      const p = parseApiError(err);
      setErrors(p.fields);
      toast(p.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="gv-container pb-5">
      <div className="gv-auth">
        <div className="gv-auth-switch"><Link href="/login" className="active">Sign in</Link><Link href="/register">Sign up</Link></div>
        <form className={`gv-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
          <div className="mb-3"><label htmlFor="lEmail">Email address *</label>
            <input id="lEmail" type="email" className={`form-control${errors.email ? ' is-invalid' : ''}`} autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            <div className="invalid-feedback">{errors.email || 'Please enter a valid email.'}</div>
          </div>
          <div className="mb-3"><label htmlFor="lPass">Password *</label>
            <PasswordInput id="lPass" autoComplete="current-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} invalid={!!errors.password} />
          </div>
          <div className="d-flex justify-content-between align-items-center mb-4 small">
            <label className="gv-check"><input type="checkbox" checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} /> Remember me</label>
            <Link href="/forgot-password" className="text-muted">Lost your password?</Link>
          </div>
          <button className="btn-gv btn-gv-dark w-100" type="submit" disabled={busy}>Sign in</button>
          <p className="text-center small text-muted mt-4 mb-0">Don&apos;t have an account? <Link href="/register" className="gv-link">Create one</Link></p>
        </form>
      </div>
    </main>
  );
}

export function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const next = useNext();
  const [f, setF] = useState({ first: '', last: '', email: '', phone: '', password: '', confirm: '', agree: false });
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF((cur) => ({ ...cur, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const mismatch = f.confirm !== '' && f.confirm !== f.password;

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    form.querySelector('#rPass2').setCustomValidity(f.confirm === f.password ? '' : 'mismatch');
    if (!form.checkValidity()) { setValidated(true); return; }
    setBusy(true);
    setErrors({});
    try {
      await register({ first_name: f.first, last_name: f.last, email: f.email, phone: f.phone, password: f.password, password_confirmation: f.confirm });
      toast('Account created — welcome!');
      router.push(next);
    } catch (err) {
      const p = parseApiError(err);
      setErrors(p.fields);
      toast(p.message);
    } finally {
      setBusy(false);
    }
  };

  const inv = (k) => (errors[k] ? ' is-invalid' : '');
  return (
    <main className="gv-container pb-5">
      <div className="gv-auth">
        <div className="gv-auth-switch"><Link href="/login">Sign in</Link><Link href="/register" className="active">Sign up</Link></div>
        <form className={`gv-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
          <div className="row g-3 mb-3">
            <div className="col-sm-6"><label htmlFor="rFirst">First name *</label><input id="rFirst" className={`form-control${inv('first_name')}`} autoComplete="given-name" required minLength={2} value={f.first} onChange={set('first')} /></div>
            <div className="col-sm-6"><label htmlFor="rLast">Last name *</label><input id="rLast" className={`form-control${inv('last_name')}`} autoComplete="family-name" required minLength={2} value={f.last} onChange={set('last')} /></div>
          </div>
          <div className="mb-3"><label htmlFor="rEmail">Email address *</label>
            <input id="rEmail" type="email" className={`form-control${inv('email')}`} autoComplete="email" required value={f.email} onChange={set('email')} />
            <div className="invalid-feedback">{errors.email || 'Please enter a valid email.'}</div>
          </div>
          <div className="mb-3"><label htmlFor="rPhone">Phone *</label>
            <input id="rPhone" type="tel" className={`form-control${inv('phone')}`} autoComplete="tel" required minLength={10} value={f.phone} onChange={set('phone')} />
            <div className="invalid-feedback">{errors.phone || 'Please enter your phone number.'}</div>
          </div>
          <div className="mb-3"><label htmlFor="rPass">Password *</label>
            <PasswordInput id="rPass" autoComplete="new-password" minLength={6} required value={f.password} onChange={set('password')} invalid={!!errors.password} />
            <div className="form-text">At least 6 characters.</div>
          </div>
          <div className="mb-3"><label htmlFor="rPass2">Confirm password *</label>
            <input id="rPass2" type="password" className={`form-control${mismatch ? ' is-invalid' : ''}`} autoComplete="new-password" required value={f.confirm} onChange={set('confirm')} />
            <div className="invalid-feedback">Passwords do not match.</div>
          </div>
          <label className="gv-check small mb-4"><input type="checkbox" required checked={f.agree} onChange={set('agree')} /> I agree to the privacy policy &amp; terms *</label>
          <button className="btn-gv btn-gv-dark w-100" type="submit" disabled={busy}>Create account</button>
          <p className="text-center small text-muted mt-4 mb-0">Already have an account? <Link href="/login" className="gv-link">Sign in</Link></p>
        </form>
      </div>
    </main>
  );
}

export function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [validated, setValidated] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); return; }
    setBusy(true);
    try {
      await authApi.forgotPassword({ email });
      setDone(true);
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="gv-container pb-5">
      <div className="gv-auth">
        <div className="gv-auth-icon"><i className="bi bi-key"></i></div>
        <h2 className="gv-auth-title">Reset your password</h2>
        <div className={done ? 'd-none' : undefined}>
          <p className="text-muted text-center mb-4">Enter the email address you used to create your account and we&apos;ll send
            you a link to set a new password.</p>
          <form className={`gv-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
            <div className="mb-4"><label htmlFor="fpEmail">Email address *</label>
              <input id="fpEmail" type="email" className="form-control" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              <div className="invalid-feedback">Please enter a valid email.</div>
            </div>
            <button className="btn-gv btn-gv-dark w-100" type="submit" disabled={busy}>Send reset link</button>
          </form>
        </div>
        <div className={`gv-auth-done${done ? '' : ' d-none'}`}>
          <p className="text-center mb-2"><b>Check your inbox</b></p>
          <p className="text-muted text-center mb-4">If an account exists for that email, we&apos;ve sent a link to reset your
            password. Didn&apos;t get it? Check your spam folder or try again.</p>
          <Link href={`/reset-password?email=${encodeURIComponent(email)}&token=demo`} className="btn-gv w-100">Open reset page (demo)</Link>
        </div>
        <p className="text-center small text-muted mt-4 mb-0">Remembered it? <Link href="/login" className="gv-link">Back to sign in</Link></p>
      </div>
    </main>
  );
}

export function ResetPassword() {
  const sp = useSearchParams();
  const { info } = useBusiness();
  const toast = useToast();
  const [f, setF] = useState({ password: '', confirm: '' });
  const [validated, setValidated] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const mismatch = f.confirm !== '' && f.confirm !== f.password;

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    form.querySelector('#rpConfirm').setCustomValidity(f.confirm === f.password ? '' : 'mismatch');
    if (!form.checkValidity()) { setValidated(true); return; }
    setBusy(true);
    try {
      // the emailed link carries ?token=&email=
      await authApi.resetPassword({ token: sp.get('token') || '', email: sp.get('email') || '', password: f.password, password_confirmation: f.confirm });
      setDone(true);
    } catch (err) {
      toast(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="gv-container pb-5">
      <div className="gv-auth">
        <div className="gv-auth-icon"><i className="bi bi-shield-lock"></i></div>
        <h2 className="gv-auth-title">Set a new password</h2>
        <div className={done ? 'd-none' : undefined}>
          <p className="text-muted text-center mb-4">Choose a new password for your {info?.name || 'Glamvish'} account.</p>
          <form className={`gv-form${validated ? ' was-validated' : ''}`} noValidate onSubmit={submit}>
            {/* for password managers: which account this password is for */}
            <input type="email" name="username" autoComplete="username" value={sp.get('email') || ''} readOnly hidden />
            <div className="mb-3"><label htmlFor="rpPass">New password *</label>
              <PasswordInput id="rpPass" minLength={8} autoComplete="new-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
              <small className="text-muted">At least 8 characters.</small>
            </div>
            <div className="mb-4"><label htmlFor="rpConfirm">Confirm new password *</label>
              <PasswordInput id="rpConfirm" minLength={8} autoComplete="new-password" required value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} invalid={mismatch} />
              <div className="invalid-feedback">Passwords do not match.</div>
            </div>
            <button className="btn-gv btn-gv-dark w-100" type="submit" disabled={busy}>Update password</button>
          </form>
        </div>
        <div className={`gv-auth-done${done ? '' : ' d-none'}`}>
          <p className="text-center mb-2"><b>Password updated</b></p>
          <p className="text-muted text-center mb-4">Your password has been changed. You can now sign in with your new
            password.</p>
          <Link href="/login" className="btn-gv btn-gv-dark w-100">Sign in</Link>
        </div>
      </div>
    </main>
  );
}
