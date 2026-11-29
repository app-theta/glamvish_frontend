'use client';

/* Small helpers around Bootstrap's own JS (window.bootstrap, loaded in the layout),
   so the offcanvas / modal behaviour is exactly the design's. */

const bs = () => (typeof window !== 'undefined' ? window.bootstrap : null);

export function offcanvas(id) {
  const el = document.getElementById(id);
  return el && bs() ? bs().Offcanvas.getOrCreateInstance(el) : null;
}

export function modal(id) {
  const el = document.getElementById(id);
  return el && bs() ? bs().Modal.getOrCreateInstance(el) : null;
}

/** Opens the side cart - after the mobile menu has closed, when it is open. */
export function openSideCart() {
  const mm = document.getElementById('mobileMenu');
  if (mm?.classList.contains('show')) {
    mm.addEventListener('hidden.bs.offcanvas', () => offcanvas('sideCart')?.show(), { once: true });
    offcanvas('mobileMenu')?.hide();
    return;
  }
  offcanvas('sideCart')?.show();
}

/** Closes every open offcanvas / modal - on a page change. */
export function closeAll() {
  const b = bs();
  if (!b) return;
  document.querySelectorAll('.offcanvas.show').forEach((el) => b.Offcanvas.getInstance(el)?.hide());
  document.querySelectorAll('.modal.show').forEach((el) => b.Modal.getInstance(el)?.hide());
}

export const anyDialogOpen = () => !!document.querySelector('.modal.show, .offcanvas.show');

/** Removes a dark backdrop left behind with no dialog under it - e.g. a page's own modal that went away
    with the page while it was open - and lets the page scroll and take clicks again. */
export function clearStrayBackdrops() {
  if (typeof document === 'undefined') return;
  const body = document.body;
  if (!document.querySelector('.modal.show')) {
    document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
    if (body.classList.contains('modal-open')) {
      body.classList.remove('modal-open');
      // Bootstrap's scrollbar lock
      body.style.removeProperty('overflow');
      body.style.removeProperty('padding-right');
    }
  }
  if (!document.querySelector('.offcanvas.show, .offcanvas.showing')) {
    document.querySelectorAll('.offcanvas-backdrop').forEach((el) => el.remove());
  }
}
