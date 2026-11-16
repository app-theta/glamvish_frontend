/**
 * The business's own website colours (admin: Website Manage > Website Theme), laid over the
 * Glamvish design. business/info sends only the colours the business picked, by meaning -
 * { primary, text, text_muted, border, background, topbar_bg, topbar_text, footer_bg, footer_text } -
 * and each lands on the --gv-* variables of public/assets/css/style.css below, with the shades it
 * needs worked out from it. A colour not picked is left alone, so a business that picked nothing
 * looks exactly like the template.
 *
 * The server writes them into the page as CSS (themeCss), so the first paint already has them.
 */

const MAP = {
  primary: (c) => ({
    '--gv-primary': c,
    '--gv-primary-dark': mix(c, '#000000', 0.15),
    '--gv-primary-soft': mix(c, '#ffffff', 0.6),
    '--gv-star': mix(c, '#ffffff', 0.15),
    '--gv-star-empty': mix(c, '#ffffff', 0.7),
    '--bs-primary': c,
    '--bs-primary-rgb': toRgb(c).join(', '),
  }),
  text: (c) => ({ '--gv-text': c, '--gv-dark': mix(c, '#000000', 0.2), '--bs-body-color': c }),
  text_muted: (c) => ({ '--gv-muted': c, '--gv-price-old': mix(c, '#ffffff', 0.35) }),
  border: (c) => ({
    '--gv-border': c,
    '--gv-border-light': mix(c, '#ffffff', 0.45),
    '--gv-border-soft': mix(c, '#ffffff', 0.4),
    '--bs-border-color': c,
  }),
  background: (c) => ({ '--gv-bg': c }),
  topbar_bg: (c) => ({ '--gv-topbar-bg': c }),
  topbar_text: (c) => ({ '--gv-topbar-text': c, '--gv-topbar-icon': c }),
  footer_bg: (c) => ({ '--gv-footer-bg': c }),
  footer_text: (c) => ({
    '--gv-footer-text': c,
    '--gv-footer-muted': alpha(c, 0.68),
    '--gv-footer-line': alpha(c, 0.14),
  }),
};

/** [name, value] pairs for every colour the business picked. */
export function themeVars(theme) {
  const vars = [];
  Object.entries(MAP).forEach(([key, toVars]) => {
    if (!isHex(theme?.[key])) return;
    vars.push(...Object.entries(toVars(theme[key].toLowerCase())));
  });
  return vars;
}

/** The same colours as a stylesheet rule - doubled :root so it wins over the stylesheet wherever it lands. */
export function themeCss(theme) {
  const vars = themeVars(theme);
  return vars.length ? `:root:root{${vars.map(([name, value]) => `${name}:${value}`).join(';')}}` : '';
}

// the variables painted last time, so a new theme (or none) starts from the design's own
let painted = [];

/** Paints the business's colours in the browser; an empty / missing theme puts the template's own back. */
export function applyWebsiteTheme(theme) {
  const root = document.documentElement.style;
  painted.forEach((name) => root.removeProperty(name));
  painted = [];
  themeVars(theme).forEach(([name, value]) => {
    root.setProperty(name, value);
    painted.push(name);
  });
}

function isHex(value) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

function toRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** `weight` of the way from `a` to `b` (0 = a, 1 = b). */
function mix(a, b, weight) {
  const x = toRgb(a);
  const y = toRgb(b);
  return '#' + x.map((c, i) => Math.round(c + (y[i] - c) * weight).toString(16).padStart(2, '0')).join('');
}

function alpha(hex, a) {
  return `rgba(${toRgb(hex).join(', ')}, ${a})`;
}
