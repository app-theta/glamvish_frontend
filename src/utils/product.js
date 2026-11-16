/* Prices, badges and labels for a product as the API sends it (ProductResource).

   Price: the barcode's discount_selling_amount is what the customer pays (a campaign price
   when one is running); selling_amount is the regular price, struck through when higher.
   With several barcodes (variants: shade, size...) the card shows "min – max". */

export function money(n, symbol = '$') {
  return `${symbol}${Number(n || 0).toFixed(2)}`;
}

const num = (v) => Number(v || 0);

/** Every barcode the product came with (details: `barcodes`, lists: `barcode`). */
export function productBarcodes(p) {
  const list = Array.isArray(p?.barcodes) && p.barcodes.length ? p.barcodes : p?.barcode ? [p.barcode] : [];
  return list.filter(Boolean);
}

/** { price, old, min, max, isRange, discountPct } for the card / details. */
export function productPrice(p, barcode) {
  const list = barcode ? [barcode] : productBarcodes(p);
  if (!list.length) return { price: 0, old: null, min: 0, max: 0, isRange: false, discountPct: 0 };
  const prices = list.map((b) => num(b.discount_selling_amount ?? b.selling_amount));
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const first = list[0];
  const sell = num(first.selling_amount);
  const pay = num(first.discount_selling_amount ?? first.selling_amount);
  const isRange = list.length > 1 && min !== max;
  const old = !isRange && sell > pay ? sell : null;
  let discountPct = 0;
  if (String(first.discount_type || '').toLowerCase().startsWith('percent') && num(first.discount_value) > 0) {
    discountPct = Math.round(num(first.discount_value));
  } else if (sell > pay) {
    discountPct = Math.round(((sell - pay) / sell) * 100);
  }
  return { price: pay, old, min, max, isRange, discountPct };
}

/** The price line exactly like the design: "$30.00 – $45.00", "<del>$45.00</del>$40.00" or "$150.00". */
export function priceParts(p, symbol, barcode) {
  const pr = productPrice(p, barcode);
  if (pr.isRange) return { text: `${money(pr.min, symbol)} – ${money(pr.max, symbol)}`, old: null, price: pr.min };
  return { text: money(pr.price, symbol), old: pr.old != null ? money(pr.old, symbol) : null, price: pr.price };
}

export const inStock = (p) => p?.total_stock_qty === undefined || num(p.total_stock_qty) > 0;

/** Left badges (NEW, -10%) and the Featured flag. `is_new` is the design's own flag (the API has none yet). */
export function productBadges(p) {
  const pr = productPrice(p);
  const left = [];
  if (p?.is_new) left.push('NEW');
  if (pr.discountPct > 0) left.push(`-${pr.discountPct}%`);
  return { left, featured: p?.is_featured === 'Yes' || p?.is_featured === true };
}

/** Colour dots for the card: the design's own list, or the variants' colour codes. */
export function productColours(p) {
  if (Array.isArray(p?.colours) && p.colours.length) return p.colours;
  return [];
}

export const productUrl = (p) => `/product/${p?.slug || p?.id}`;

export function productImage(p) {
  return p?.thumbnail || (Array.isArray(p?.images) && p.images[0]) || '';
}

/** "★★★★" + faded stars, as the design draws a rating. */
export function stars(avg) {
  const n = Math.round(num(avg));
  return { full: '★'.repeat(n), empty: '★'.repeat(Math.max(0, 5 - n)) };
}

/** What the cart keeps for one line - enough to show it and to send it to the API. */
export function cartLine(p, qty = 1, barcode) {
  const b = barcode || productBarcodes(p)[0] || null;
  const pr = productPrice(p, b);
  return {
    id: p.id,
    product_id: p.id,
    barcode_id: b?.id ?? null,
    slug: p.slug,
    name: p.name,
    price: pr.price,
    img: productImage(p),
    cat: p.category?.name || '',
    combination: b?.combination || null,
    qty,
  };
}
