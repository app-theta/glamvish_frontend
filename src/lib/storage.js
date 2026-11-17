/* localStorage that never throws (private windows, blocked storage). */

export function readJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

/** This browser's own random key (checkout drafts: checkout_drafts.session_id). Made once, then kept. */
export function guestId() {
  let id = readJson('gv_guest_id', '');
  if (!id) {
    id = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    writeJson('gv_guest_id', id);
  }
  return id;
}

export function writeJson(key, value) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* ignore */ }
}
