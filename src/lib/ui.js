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
