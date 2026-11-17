import axios from 'axios';
import { dummyRequest } from '@/dummy';

/* Browser-side API client. Glamvish is a single store: no public key header - the backend
   (StorefrontRequest) binds the one store itself, CORS and the rate limit guard the API. */

export const API_MODE = process.env.NEXT_PUBLIC_API_MODE === 'live' ? 'live' : 'dummy';
export const API_BASE = `${(process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/$/, '')}/api`;
export const TOKEN_KEY = 'glamvish_token';

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) || null; } catch { return null; }
}
export function setToken(token) {
  try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
}

const http = axios.create({
  baseURL: API_BASE,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

// the bearer token rides along when present (checkout / cart price treat it as optional)
http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401 && getToken()) {
      setToken(null);
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    return Promise.reject(error);
  },
);

/** Full `{status, message, data, code}` envelope. */
async function envelope(config) {
  if (API_MODE === 'dummy') {
    const data = typeof FormData !== 'undefined' && config.data instanceof FormData ? Object.fromEntries(config.data.entries()) : config.data;
    return dummyRequest(config.method || 'get', config.url, { params: config.params, data, token: getToken() });
  }
  const res = await http.request(config);
  return res.data;
}

/** Unwraps the envelope; a `status:false` body is thrown like an HTTP error. */
export async function request(config) {
  const body = await envelope(config);
  if (body && typeof body === 'object' && 'status' in body) {
    if (body.status === false) throw { __envelope: true, response: { data: body, status: body.code } };
    return body.data;
  }
  return body;
}

export const get = (url, params, config = {}) => request({ method: 'get', url, params, ...config });
export const post = (url, data, config = {}) => request({ method: 'post', url, data, ...config });
export const del = (url, config = {}) => request({ method: 'delete', url, ...config });

/** Full envelope, for endpoints where `message` matters (checkout, coupon). */
export const postRaw = (url, data) => envelope({ method: 'post', url, data });

/** Puts a value in a FormData the way Laravel reads it: arrays / objects as key[0][field], files as files. */
function appendForm(form, key, value) {
  if (value === undefined || value === null || value === '') return;
  if (typeof File !== 'undefined' && value instanceof Blob) { form.append(key, value); return; }
  if (Array.isArray(value)) { value.forEach((v, i) => appendForm(form, `${key}[${i}]`, v)); return; }
  if (typeof value === 'object') { Object.entries(value).forEach(([k, v]) => appendForm(form, `${key}[${k}]`, v)); return; }
  form.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : value);
}

/** multipart/form-data (file uploads: avatar, chat attachment, return photos). `data` is a plain object -
    nested arrays / objects and File values are sent the way Laravel reads them. */
export function postForm(url, data, config = {}) {
  const form = new FormData();
  Object.entries(data || {}).forEach(([k, v]) => appendForm(form, k, v));
  // without this header axios would turn the FormData back into JSON
  return request({ method: 'post', url, data: form, ...config, headers: { ...(config.headers || {}), 'Content-Type': 'multipart/form-data' } });
}

export default http;
