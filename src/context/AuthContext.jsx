'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth as authApi } from '@/api/endpoints';
import { getToken, setToken } from '@/api/client';
import { readJson, writeJson } from '@/lib/storage';

/* The logged-in customer: the Sanctum token (sent as Bearer by api/client.js) and the
   CustomerResource the login answered with. */

const AuthContext = createContext(null);
const CUSTOMER_KEY = 'gv_customer';

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (getToken()) setCustomer(readJson(CUSTOMER_KEY, null));
    setReady(true);
    // the API said 401: the token expired - sign out here too
    const onExpired = () => { setCustomer(null); writeJson(CUSTOMER_KEY, null); };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const signIn = useCallback((data) => {
    setToken(data.token);
    setCustomer(data.customer);
    writeJson(CUSTOMER_KEY, data.customer);
    return data.customer;
  }, []);

  const login = useCallback(async (payload) => signIn(await authApi.login(payload)), [signIn]);
  const register = useCallback(async (payload) => signIn(await authApi.register(payload)), [signIn]);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch { /* the token may already be gone */ }
    setToken(null);
    setCustomer(null);
    writeJson(CUSTOMER_KEY, null);
  }, []);

  const updateCustomer = useCallback((next) => {
    setCustomer(next);
    writeJson(CUSTOMER_KEY, next);
  }, []);

  const value = useMemo(
    () => ({ customer, isLoggedIn: !!customer, ready, login, register, logout, updateCustomer, signIn }),
    [customer, ready, login, register, logout, updateCustomer, signIn],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
