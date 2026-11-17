import { banners, brands, bundle, business, categories, colours, seoMeta, sliders } from './business';
import { byId, bySlug, campaign, featuredIds, hotDeal, megaIds, products, related, reviews } from './products';
import { blogs, chat, customer, faqs, findOrder, orders, returnReasons, returns, sampleSuccessOrder } from './content';

/*
 * The dummy API. Answers like the Laravel API does - the `{status, message, data, code}`
 * envelope, the *Resource shapes, Laravel's paginator - so pages and components never know
 * the difference. Used by both the server (lib/api-server.js) and the browser (api/client.js)
 * while NEXT_PUBLIC_API_MODE=dummy.
 *
 * Each route: [method, pattern, handler(params[], { params, data, token })] -> data
 * A handler may throw dummyError(code, message) for a failure envelope.
 */

const F = '/ecom-frontend';

const ok = (data, message = 'Data fetched successfully.', code = 200) => ({ status: true, message, data, code });

export function dummyError(code, message, errors) {
  const err = new Error(message);
  err.dummy = { status: false, message, data: [], errors, code };
  return err;
}

const DUMMY_TOKEN = 'dummy-customer-token';
const authed = (opts) => {
  if (opts.token !== DUMMY_TOKEN) throw dummyError(401, 'Unauthenticated.');
};

/** Laravel's resource-collection paginator ({data, links, meta}). */
function paginate(list, params = {}, defaultPer = 12) {
  const per = Math.min(60, Math.max(1, Number(params.per_page) || defaultPer));
  const total = list.length;
  const last = Math.max(1, Math.ceil(total / per));
  const page = Math.min(last, Math.max(1, Number(params.page) || 1));
  const data = list.slice((page - 1) * per, page * per);
  return {
    data,
    links: { first: '?page=1', last: `?page=${last}`, prev: page > 1 ? `?page=${page - 1}` : null, next: page < last ? `?page=${page + 1}` : null },
    meta: { current_page: page, from: total ? (page - 1) * per + 1 : null, last_page: last, per_page: per, to: total ? (page - 1) * per + data.length : null, total },
  };
}

/** Laravel's plain paginator ->toArray() (blogs, returns). */
function paginateFlat(list, params = {}, defaultPer = 9) {
  const p = paginate(list, params, defaultPer);
  return { ...p.meta, data: p.data, next_page_url: p.links.next, prev_page_url: p.links.prev };
}

const price = (p) => Number(p.barcode?.discount_selling_amount ?? 0);

/* ---------- products ---------- */
function productList(params = {}) {
  let list = [...products];
  // the home page's tabs (newest / popular / category / brand) - the design's own grouping;
  // the live API gets the matching sort / category_id / brand_id instead
  if (params.tab) return list.filter((p) => (p.home_tabs || []).includes(params.tab));
  const kw = String(params.keyword || '').trim().toLowerCase();
  if (kw) {
    list = list.filter((p) => [p.name, p.sku, p.short_description, p.category?.name, p.brand?.name].join(' ').toLowerCase().includes(kw));
  }
  if (params.category_id) list = list.filter((p) => String(p.category?.id) === String(params.category_id));
  if (params.brand_id) list = list.filter((p) => [].concat(params.brand_id).map(String).includes(String(p.brand?.id)));
  if (params.is_featured === 'Yes') list = list.filter((p) => p.is_featured === 'Yes');
  if (params.min_price) list = list.filter((p) => price(p) >= Number(params.min_price));
  if (params.max_price) list = list.filter((p) => price(p) <= Number(params.max_price));
  // colour_id[] / attribute_id[]: the sample products carry colour names only, so only colours filter here
  if (params.colour_id) list = list.filter((p) => (p.colours || []).some((c) => [].concat(params.colour_id).map(String).includes(String(c?.id ?? c))));
  const sorters = {
    price_low: (a, b) => price(a) - price(b),
    price_high: (a, b) => price(b) - price(a),
    name_asc: (a, b) => a.name.localeCompare(b.name),
    name_desc: (a, b) => b.name.localeCompare(a.name),
    popular: (a, b) => b.total_views - a.total_views,
    oldest: (a, b) => a.id - b.id,
  };
  if (sorters[params.sort]) list.sort(sorters[params.sort]);
  return list;
}

// lists send no gallery / variants list, details do (ProductResource whenLoaded)
const card = ({ barcodes, images, ...p }) => ({ ...p, barcodes: barcodes.length > 1 ? barcodes : [] });

function withPercentOff(p, percent) {
  const off = (b) => {
    const sell = Number(b.selling_amount);
    const pay = Math.round(sell * (100 - percent)) / 100;
    return { ...b, discount_type: 'Percentage', discount_value: percent, discount_amount: sell - pay, discount_selling_amount: pay };
  };
  return { ...card(p), is_new: false, is_featured: 'No', barcode: off(p.barcode) };
}

function campaignEndsAt() {
  // 15 days and a half from "now", fixed per server start so the countdown runs smoothly
  if (!campaign.ends_at) campaign.ends_at = new Date(Date.now() + 15 * 864e5 + 1.5 * 36e5).toISOString();
  return campaign.ends_at;
}

function campaignInfo() {
  const { productIds, ...info } = campaign;
  return { ...info, ends_at: campaignEndsAt() };
}

/* ---------- cart pricing (CheckoutController) ---------- */
const COUPONS = { GLAM10: 0.1 };

function priceCart(cart = []) {
  const lines = cart.map((item) => {
    const p = byId(item.product_id);
    if (!p) throw dummyError(422, 'A product in your cart is no longer available.');
    const b = p.barcodes.find((x) => x.id === item.barcode_id) || p.barcode;
    const unit = Number(b.discount_selling_amount);
    const qty = Math.max(1, Number(item.quantity) || 1);
    return { product_id: p.id, barcode_id: b.id, name: p.name, quantity: qty, unit_price: unit, total_price: Math.round(unit * qty * 100) / 100 };
  });
  return { lines, sub_total: Math.round(lines.reduce((a, l) => a + l.total_price, 0) * 100) / 100 };
}

function shippingCharge(subTotal, area) {
  const s = business.shipping;
  if (s.max_shipping_charge_free_amount && subTotal >= s.max_shipping_charge_free_amount) return 0;
  return area === 'outside_city' ? s.outside_city_charge_amount : s.inside_city_charge_amount;
}

function coupon(code, subTotal) {
  const rate = COUPONS[String(code || '').trim().toUpperCase()];
  if (!rate) throw dummyError(422, 'The selected coupon code is invalid.', { coupon_code: ['The selected coupon code is invalid.'] });
  return Math.round(subTotal * rate * 100) / 100;
}

let nextOrderNo = 10253;
let wishIds = [1, 3, 6, 12, 16];

/* ---------- routes ---------- */
const routes = [
  // basic
  ['get', `${F}/basic/all/list`, () => bundle],
  ['get', `${F}/business/info`, () => business],
  ['get', `${F}/basic/category`, () => categories],
  ['get', `${F}/basic/brand`, () => brands],
  ['get', `${F}/basic/colour`, () => colours],
  ['get', `${F}/basic/slider`, () => sliders],
  ['get', `${F}/basic/banners`, (_, o) => (o.params?.position ? banners.filter((b) => b.position === o.params.position) : banners)],
  ['get', `${F}/basic/seo-meta`, () => seoMeta],
  // the header's Brands menu shows the first three featured products
  ['get', `${F}/basic/featured-products`, () => ({ products: [...megaIds, ...featuredIds.filter((id) => !megaIds.includes(id))].map(byId).map(card) })],
  ['get', `${F}/basic/hot-deals`, () => ({ ends_at: null, products: hotDeal.productIds.map((id) => withPercentOff(byId(id), hotDeal.percent)) })],
  ['get', `${F}/basic/campaigns`, () => ({
    campaigns: [{ ...campaignInfo(), products_count: campaign.productIds.length, products: campaign.productIds.map(byId).map(card) }],
  })],
  [/^\/ecom-frontend\/campaigns\/([^/]+)$/, 'get', ([slug], { params }) => {
    if (slug !== campaign.slug) throw dummyError(404, 'This campaign is not running.');
    return { campaign: campaignInfo(), products: paginate(campaign.productIds.map(byId).map(card), params, 24) };
  }],
  ['get', `${F}/home/summary`, (_, { params }) => ({
    featured: paginate(featuredIds.map(byId).map(card), params, 8),
    latest: paginate(productList({}).map(card), params, 8),
    reels: paginate([], params, 8),
  })],

  // products
  ['get', `${F}/products`, (_, { params }) => paginate(productList(params).map(card), params, 12)],
  [/^\/ecom-frontend\/products\/([^/]+)$/, 'get', ([slug]) => {
    const p = bySlug(decodeURIComponent(slug));
    if (!p) throw dummyError(404, 'Product not found.');
    return { ...p, reviews: reviews[p.id] || [], related_products: (related[p.id] || related.default).filter((id) => id !== p.id).map(byId).map(card) };
  }],
  [/^\/ecom-frontend\/product-review\/list\/(\d+)$/, 'get', ([id], { params }) => paginateFlat(reviews[id] || [], params, 10)],
  ['post', `${F}/product-review/store`, () => ({ message: 'Thanks! Your review is awaiting approval.' })],

  // content
  ['get', `${F}/blogs`, (_, { params }) => {
    const kw = String(params?.keyword || '').toLowerCase();
    const list = blogs.filter((b) => !kw || b.title.toLowerCase().includes(kw)).map(({ description, ...b }) => b);
    return paginateFlat(list, params, 9);
  }],
  [/^\/ecom-frontend\/blogs\/([^/]+)$/, 'get', ([slug]) => {
    const b = blogs.find((x) => x.slug === decodeURIComponent(slug));
    if (!b) throw dummyError(404, 'Blog not found.');
    return b;
  }],
  ['get', `${F}/faqs`, () => faqs],
  ['post', `${F}/contact-us`, () => []],
  ['post', `${F}/subscribe`, () => []],

  // orders / cart / checkout
  ['post', `${F}/orders/track`, (_, { data }) => {
    const o = findOrder(String(data?.unique_code || '').replace(/^#/, '').trim());
    if (!o) throw dummyError(404, 'Order not found. Please check your order number.');
    const steps = ['Pending', 'Processing', 'Confirmed', 'Delivery', 'Cancelled'];
    const key = steps.indexOf(o.sale_status);
    return { order: o, order_status_array: steps, key_index: key, style_percent: `${(key + 1) * 20}%` };
  }],
  ['post', `${F}/cart/price`, (_, { data }) => {
    const r = priceCart(data?.cart);
    return { lines: r.lines, items: r.lines.map((l) => ({ total_price: l.total_price })), sub_total: r.sub_total };
  }],
  ['post', `${F}/coupon/apply`, (_, { data }) => {
    const { sub_total } = priceCart(data?.cart);
    const discount = coupon(data?.coupon_code, sub_total);
    const ship = shippingCharge(sub_total, data?.shipping_area);
    return { coupon_code: String(data.coupon_code).toUpperCase(), sub_total, shipping_charge: ship, discount_amount: discount, grand_total: Math.round((sub_total + ship - discount) * 100) / 100 };
  }],
  ['post', `${F}/checkout/otp/send`, () => ({ message: 'OTP sent.' })],
  ['post', `${F}/checkout/otp/verify`, () => ({ verified: true })],
  ['post', `${F}/checkout/draft/create-or-update`, () => ({})],
  ['post', `${F}/checkout`, (_, { data }) => {
    const { lines, sub_total } = priceCart(data?.cart);
    const discount = data?.coupon_code ? coupon(data.coupon_code, sub_total) : 0;
    const ship = shippingCharge(sub_total, data?.shipping_area);
    const no = nextOrderNo++;
    const products = lines.map((l, i) => {
      const p = byId(l.product_id);
      return { id: i + 1, product_id: p.id, quantity: l.quantity, selling_price: l.unit_price, subtotal_price: l.total_price, product: card(p), barcode: p.barcode };
    });
    return {
      order: {
        ...sampleSuccessOrder, id: no, unique_code: `GV-${no}`, invoice_no: `GV-${no}`, date: new Date().toISOString().slice(0, 10),
        payment_type: data?.payment_type, sub_total, discount_coupon_amount: discount, shipping_charge: ship,
        total_amount: Math.round((sub_total + ship - discount) * 100) / 100, products,
        shipping_address: { name: data?.full_name, email: data?.email, phone: data?.phone, country: data?.country, city: data?.city, zip_code: data?.zip_code, address: data?.address },
      },
    };
  }],

  // customer auth (routes/api.php)
  ['post', '/customer/login', (_, { data }) => {
    if (!data?.email || !data?.password) throw dummyError(422, 'Validation failed.', { email: ['The email field is required.'] });
    return { token: DUMMY_TOKEN, customer, expires_at: null, remember_me: !!data.remember_me };
  }],
  ['post', '/customer/register', (_, { data }) => ({
    token: DUMMY_TOKEN,
    customer: { ...customer, first_name: data?.first_name || customer.first_name, last_name: data?.last_name || customer.last_name, email: data?.email || customer.email, phone: data?.phone || customer.phone },
  })],
  [/^\/customer\/social\/(google|facebook)$/, 'post', () => ({ token: DUMMY_TOKEN, customer })],
  ['post', '/customer/forgot/password', () => ({ message: 'If this email is registered with us, a password reset link has been sent to it.' })],
  ['post', '/customer/reset/password', () => ({ message: 'Your password has been reset.' })],
  ['post', '/customer/logout', () => []],
  ['get', '/customer/profile/info', (_, o) => { authed(o); return customer; }],
  ['post', '/customer/profile/update', (_, o) => { authed(o); return { ...customer, ...o.data }; }],
  ['post', '/customer/profile/change-password', (_, o) => { authed(o); return []; }],

  // logged-in customer
  ['get', `${F}/dashboard`, (_, o) => {
    authed(o);
    return { customer, total_orders: orders.length, total_spent: 0, total_reviews: 1, total_wishlist: 5 };
  }],
  ['get', `${F}/orders`, (_, o) => {
    authed(o);
    const status = o.params?.status;
    return paginate(orders.filter((x) => !status || x.sale_status === status), o.params, 7);
  }],
  [/^\/ecom-frontend\/orders\/details\/([^/]+)$/, 'get', ([id], o) => {
    authed(o);
    const found = findOrder(decodeURIComponent(id));
    if (!found) throw dummyError(404, 'Order not found.');
    return found;
  }],
  [/^\/ecom-frontend\/orders\/cancel\/([^/]+)$/, 'post', (_, o) => { authed(o); return []; }],
  [/^\/ecom-frontend\/orders\/([^/]+)\/returns$/, 'get', ([id], o) => {
    authed(o);
    const found = findOrder(decodeURIComponent(id));
    if (!found) throw dummyError(404, 'Order not found.');
    return {
      can_return: found.sale_status === 'Delivery', not_returnable_reason: found.sale_status === 'Delivery' ? null : 'This order has not been delivered yet.',
      return_deadline: null,
      returnable_items: found.products.map((l) => ({ sale_product_id: l.id, product: l.product.name, thumbnail: l.product.thumbnail, combination: l.barcode?.combination, quantity: l.quantity, returnable_quantity: l.quantity, unit_price: l.selling_price })),
      returns: [],
    };
  }],
  [/^\/ecom-frontend\/orders\/([^/]+)\/returns$/, 'post', (_, o) => { authed(o); return { id: 2064, return_no: 'RT-2064', status: 'Requested', total_amount: 0 }; }],
  ['get', `${F}/return-reasons`, (_, o) => { authed(o); return returnReasons; }],
  ['get', `${F}/returns`, (_, o) => { authed(o); return paginateFlat(returns, o.params, 10); }],
  // WishlistResource rows {id, product_id, product}; the design's five saved items to start with
  ['get', `${F}/wishlist`, (_, o) => { authed(o); return wishIds.map((pid) => ({ id: 1000 + pid, product_id: pid, created_at: null, product: card(byId(pid)) })); }],
  ['post', `${F}/wishlist/store`, (_, o) => {
    authed(o);
    const pid = Number(o.data?.product_id);
    if (byId(pid) && !wishIds.includes(pid)) wishIds.push(pid);
    return [];
  }],
  [/^\/ecom-frontend\/wishlist\/delete\/(\d+)$/, 'delete', ([wid], o) => { authed(o); wishIds = wishIds.filter((pid) => 1000 + pid !== Number(wid)); return []; }],
  ['get', `${F}/reviews`, (_, o) => { authed(o); return []; }],
  ['delete', `${F}/account/delete`, (_, o) => { authed(o); return []; }],
  ['get', `${F}/chat`, (_, o) => { authed(o); return { chat: chat.info, messages: chat.messages, realtime: { enabled: false } }; }],
  ['get', `${F}/chat/messages`, (_, o) => {
    authed(o);
    const after = Number(o.params?.after) || 0;
    return { chat: chat.info, messages: chat.messages.filter((m) => m.id > after), read_up_to: 0 };
  }],
  ['post', `${F}/chat/messages`, (_, o) => {
    authed(o);
    const now = new Date();
    return { message: { id: Date.now(), sender_type: 'Customer', sender_name: 'Sarah Rahman', message: o.data?.message || '', file: null, order: null, product: null, clock: now.toTimeString().slice(0, 5), created_at: now.toISOString() } };
  }],
  ['post', `${F}/chat/read`, () => []],
  ['post', `${F}/chat/typing`, () => []],
  ['get', `${F}/chat/unread`, () => ({ unread: 0 })],
];

function match(method, path) {
  const clean = String(path).split('?')[0].replace(/\/$/, '');
  for (const route of routes) {
    // [method, 'path', handler] or [/regex/, method, handler]
    const [a, b, handler] = route;
    const m = typeof a === 'string' ? a : b;
    const pattern = typeof a === 'string' ? b : a;
    if (m !== method) continue;
    if (typeof pattern === 'string') {
      if (pattern === clean) return { handler, args: [] };
    } else {
      const found = clean.match(pattern);
      if (found) return { handler, args: found.slice(1) };
    }
  }
  return null;
}

// the browser gets a short pause, so loading states are visible like on the real API
const pause = () => (typeof window === 'undefined' ? Promise.resolve() : new Promise((r) => setTimeout(r, 200)));

/** One API call against the sample data: resolves to the full envelope, like the real API. */
export async function dummyRequest(method, path, options = {}) {
  await pause();
  const found = match(String(method).toLowerCase(), path);
  if (!found) {
    return { status: false, message: `Dummy API: no sample data for ${String(method).toUpperCase()} ${path}`, data: [], code: 404 };
  }
  try {
    const data = await found.handler(found.args, { params: options.params || {}, data: options.data || {}, token: options.token });
    // deep copy, so a page changing what it got never changes the sample data
    return ok(structuredClone(data));
  } catch (e) {
    if (e?.dummy) return e.dummy;
    throw e;
  }
}
