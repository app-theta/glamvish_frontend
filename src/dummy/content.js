import { byId } from './products';

/* Sample blogs, FAQs, customer, orders, returns and chat - in the API's shapes
   (ContentController, CustomerResource, OrderResource, CustomerReturnController,
   CustomerChatController), with the text of the static HTML design. */

const IMG = '/assets/images';

/* ---------- blog (ContentController) ---------- */
const articleBody = `<p>Beauty industry has long been criticized for its environmental impact, with concerns ranging from wasteful packaging to the use of harmful chemicals in products. However, in recent years, there has been a growing movement towards sustainability, with many brands working to reduce their carbon footprint and promote eco-friendly practices.</p>
<p>One of the biggest areas of focus for sustainability in the beauty industry is packaging. Many brands are now switching to refillable containers, recycled glass and plastic-free materials that can be easily recycled or composted.</p>
<blockquote class="gv-quote"><p>In addition to packaging, many beauty brands are also exploring ways to use more eco-friendly ingredients. This includes using organic and natural ingredients, as well as sourcing ingredients from sustainable and fair-trade sources.</p><cite>— Sarah Rahman</cite></blockquote>
<h2 class="gv-article-h">Sustainability</h2>
<p>However, sustainability in the beauty industry is not just about reducing waste and promoting eco-friendly practices. It also includes promoting ethical and equitable practices throughout the supply chain — fair labor, responsible sourcing of ingredients, and supporting diverse and inclusive communities.</p>
<p>The move towards sustainability is still in its early stages, but there is a clear and growing demand for eco-friendly and ethical beauty products. By embracing sustainability, the beauty industry can reduce its impact on the planet and promote a more ethical approach to beauty.</p>`;

// design-only: categories, tags, video (YouTube id) and gallery (the API has thumbnail + description only)
export const blogs = [
  {
    id: 5, title: 'New Trends in 2026', slug: 'new-trends-in-2026', thumbnail: `${IMG}/banner/luchiana_banner_1.jpg`,
    excerpt: 'As concerns about climate change continue to grow, the beauty industry is starting to take notice and make changes to reduce its impact on the environment.',
    published_at: '2026-10-20', categories: ['Cosmetic', 'Fashion'], tags: ['Gallery', 'Slider'],
    gallery: [`${IMG}/banner/luchiana_banner_1.jpg`, `${IMG}/banner/luchiana_banner_2.jpg`, `${IMG}/brand/luchiana_brand_4.jpg`],
  },
  {
    id: 4, title: 'Video Post', slug: 'video-post', thumbnail: `${IMG}/brand/luchiana_brand_3.jpg`,
    excerpt: 'The beauty industry has long been criticized for its environmental impact, with concerns ranging from wasteful packaging to the use of harmful chemicals in products.',
    published_at: '2026-10-20', categories: ['Beauty', 'Fashion'], tags: ['Video'], video: 'Of7kEdFGLEk',
  },
  {
    id: 3, title: 'Gallery Post', slug: 'gallery-post', thumbnail: `${IMG}/brand/luchiana_brand_2.jpg`,
    excerpt: 'From bold lips to soft glowing skin — a look at the makeup looks that defined this season, captured in our studio.',
    published_at: '2026-10-20', categories: ['Beauty', 'Cosmetic'], tags: ['Gallery'], format: 'gallery',
    gallery: [`${IMG}/brand/luchiana_brand_2.jpg`, `${IMG}/brand/luchiana_brand_4.jpg`, `${IMG}/banner/luchiana_banner_1.jpg`],
  },
  {
    id: 2, title: 'Remember Trends', slug: 'remember-trends', thumbnail: `${IMG}/banner/luchiana_banner_2.jpg`,
    excerpt: 'Some trends fade and some come back stronger. Here are the classic beauty rituals worth bringing back into your routine.',
    published_at: '2026-10-18', categories: ['Fashion'], tags: ['Trends'],
  },
  {
    id: 1, title: 'Natural Skincare Rituals', slug: 'natural-skincare-rituals', thumbnail: `${IMG}/brand/luchiana_brand_4.jpg`,
    excerpt: 'Simple, natural steps for healthy skin: gentle cleansing, a light serum and daily sun protection go a long way.',
    published_at: '2026-10-12', categories: ['Beauty'], tags: ['Make up'],
  },
].map((b) => ({ ...b, description: articleBody }));

/* ---------- FAQ ---------- */
export const faqs = [
  { id: 1, question: 'Payment methods', answer: 'We accept Visa, Mastercard, American Express, bKash, Nagad and cash on delivery. All card payments are processed through a secure, encrypted gateway — we never store your card details.' },
  { id: 2, question: 'International shipping', answer: 'We ship to over 40 countries. International orders are usually delivered within 7–14 business days. Duties and taxes are calculated at checkout so there are no surprises on delivery.' },
  { id: 3, question: 'Cashback program', answer: 'Every purchase earns 10% cashback as Glamvish points. Points are added to your account once the order is delivered and can be used on any future order.' },
  { id: 4, question: 'Money back warranty', answer: 'Not in love with your product? Return it within 30 days of delivery for a full refund — even if it has been opened. Just contact our support team to start a return.' },
  { id: 5, question: 'How do I track my order?', answer: 'Once your order ships, you will receive an email and SMS with a tracking link. You can also see live order status under My Account → Orders.' },
  { id: 6, question: 'Are your products cruelty-free?', answer: 'Yes. All Glamvish products are cruelty-free and never tested on animals. Most of our range is also vegan and made with natural, organic ingredients.' },
];

/* ---------- customer (CustomerResource) ---------- */
export const customer = {
  id: 1, unique_code: 'CUS-0001', first_name: 'Sarah', last_name: 'Rahman', username: 'sarah',
  email: 'sarah.rahman@example.com', phone: '+1 305 555 0142', country: 'United States', city: 'Miami Beach',
  address: '742 Ocean Drive, Apt 5B', avatar: null, gender: 'Female', balance: 0,
  is_email_verified: true, is_phone_verified: true, status: 'Active',
  joining_date: '12 Mar 2025 10:00:00 AM', last_update: '01 Nov 2026 09:00:00 AM',
};

const shippingAddress = {
  name: 'Sarah Rahman', email: 'sarah.rahman@example.com', phone: '+1 305 555 0142', country: 'United States',
  city: 'Miami Beach, FL', zip_code: '33139', address: '742 Ocean Drive, Apt 5B',
};

/* ---------- orders (OrderResource) ---------- */
function line(id, productId, qty) {
  const p = byId(productId);
  const price = Number(p.barcode.discount_selling_amount);
  return { id, product_id: productId, quantity: qty, selling_price: price, subtotal_price: price * qty, product: p, barcode: p.barcode };
}

function order(no, date, status, lines, extra = {}) {
  const sub = lines.reduce((a, l) => a + l.subtotal_price, 0);
  return {
    id: no, unique_code: `GV-${no}`, invoice_no: `GV-${no}`, sale_type: 'Web',
    payment_type: extra.payment_type || 'SSL', payment_method: extra.payment_method || 'Visa ending in 4242',
    date, sub_total: sub, discount_type: null, discount_value: 0, discount_amount: 0, discount_coupon_amount: 0,
    shipping_charge: 0, total_amount: sub, returned_amount: 0,
    paid_amount: status === 'Cancelled' ? 0 : sub, due_amount: 0,
    sale_status: status, sale_paid_status: status === 'Cancelled' ? 'Unpaid' : 'Paid',
    can_cancel: status === 'Pending', can_request_return: status === 'Delivery',
    note: null, customer, products: lines, shipping_address: shippingAddress,
    status_activities: extra.activities || [{ status: 'Pending', note: 'Order placed', date_time: `${date} 10:24:00` }],
    // design-only: carrier / tracking (the API has none yet)
    shipping_info: extra.shipping_info || null,
    tracking_history: extra.tracking_history || null,
  };
}

export const orders = [
  order(10252, '2026-11-01', 'Processing', [line(1, 4, 1)]),
  order(10248, '2026-10-28', 'Confirmed', [line(2, 11, 1), line(3, 8, 1), line(4, 7, 1)], {
    activities: [
      { status: 'Pending', note: 'Order placed', date_time: '2026-10-28 10:24:00' },
      { status: 'Processing', note: 'Packed', date_time: '2026-10-29 16:05:00' },
      { status: 'Confirmed', note: 'Shipped', date_time: '2026-10-30 09:40:00' },
    ],
    shipping_info: { carrier: 'UPS Ground', tracking_number: '1Z999AA10123456784', expected_delivery: '2026-11-04' },
    tracking_history: [
      { title: 'In transit', place: 'Departed UPS facility · Hialeah, FL', time: 'Nov 3, 2026 · 06:50' },
      { title: 'Arrived at facility', place: 'UPS sorting center · Hialeah, FL', time: 'Nov 2, 2026 · 07:15' },
      { title: 'Shipped', place: 'Handed over to UPS · Miami, FL', time: 'Oct 30, 2026 · 09:40' },
      { title: 'Packed', place: 'Glamvish warehouse · Mohakhali DOHS, Dhaka', time: 'Oct 29, 2026 · 16:05' },
      { title: 'Order placed', place: 'Payment confirmed', time: 'Oct 28, 2026 · 10:24' },
    ],
  }),
  order(10231, '2026-10-19', 'Delivery', [line(5, 2, 1)]),
  order(10207, '2026-10-05', 'Delivery', [line(6, 8, 1), line(7, 4, 1)]),
  order(10186, '2026-09-22', 'Delivery', [line(8, 12, 1), line(9, 7, 1), line(10, 15, 1), line(11, 14, 1)]),
  order(10152, '2026-09-03', 'Cancelled', [line(12, 8, 1)]),
  order(10119, '2026-08-14', 'Delivery', [line(13, 5, 1), line(14, 14, 1)]),
  order(10098, '2026-07-30', 'Delivery', [line(15, 3, 1)]),
  order(10071, '2026-07-11', 'Delivery', [line(16, 9, 1)]),
  order(10042, '2026-06-20', 'Delivery', [line(17, 13, 1)]),
  order(10017, '2026-05-28', 'Delivery', [line(18, 6, 1)]),
  order(10003, '2026-05-02', 'Delivery', [line(19, 1, 1)]),
];

export const findOrder = (key) => orders.find((o) => String(o.id) === String(key) || o.unique_code === String(key) || o.invoice_no === String(key)) || null;

/* ---------- returns (CustomerReturnController) ---------- */
export const returnReasons = [
  { id: 1, name: 'Damaged on arrival' },
  { id: 2, name: 'Wrong item received' },
  { id: 3, name: 'Wrong shade or size' },
  { id: 4, name: 'Not as described' },
  { id: 5, name: 'Changed my mind' },
  { id: 6, name: 'Other' },
];

function ret(no, orderNo, status, reason, productId, date) {
  const p = byId(productId);
  const price = Number(p.barcode.discount_selling_amount);
  return {
    id: no, return_no: `RT-${no}`, order: { id: orderNo, invoice_no: `GV-${orderNo}` }, status, reason,
    customer_note: null, shop_note: null, total_amount: price, refunded_amount: status === 'Refunded' ? price : 0,
    requested_at: `${date} 10:00:00`, completed_at: null,
    items: [{ sale_product_id: productId, product: p.name, thumbnail: p.thumbnail, combination: p.barcode.combination, quantity: 1, unit_price: price, total: price }],
  };
}

export const returns = [
  ret(2063, 10231, 'Requested', 'Changed my mind', 2, '2026-10-30'),
  ret(2051, 10207, 'Refunded', 'Damaged on arrival', 4, '2026-10-15'),
  ret(2038, 10119, 'Rejected', 'Wrong shade', 5, '2026-08-25'),
];

/* ---------- live chat (CustomerChatController) ---------- */
// CustomerChatController: show -> {chat, messages, realtime}; messages -> {chat, messages, read_up_to}
const msg = (id, sender_type, message, clock, extra = {}) => ({
  id, sender_type, sender_name: sender_type === 'Customer' ? 'Sarah Rahman' : 'Nadia', store_name: 'Glamvish',
  sender_avatar: null, message, file: null, file_name: null, is_image: false, is_system: false, read: true,
  order: null, product: null, date: '03 Nov 2026', clock, created_at: '2026-11-03T10:12:00+06:00', ...extra,
});

export const chat = {
  info: { id: 1, status: 'Open', blocked: false, rating: null, can_rate: false, unread: 0, store: { name: 'Nadia · Glamvish', logo: null } },
  messages: [
    msg(1, 'User', 'Hi Sarah 👋 Welcome to Glamvish support. How can I help you today?', '10:12'),
    msg(2, 'Customer', 'Hi! I placed an order on Oct 28 (#GV-10248). When will it arrive?', '10:13'),
    msg(3, 'User', 'Good news — your order shipped on Oct 30 with UPS and is expected on November 4. Your tracking number is 1Z999AA10123456784.', '10:14', {
      order: { id: 'GV-10248', unique_code: 'GV-10248', invoice_no: 'GV-10248', total: 285, status: 'Confirmed', date: '28 Oct 2026', items: 3, image: '/assets/images/product/luchiana-3000062647-260x230.jpg' },
    }),
    msg(4, 'Customer', 'Great, thank you! Can I still add a cleanser to it?', '10:15'),
    msg(5, 'User', "Since it has already shipped we can't change it, but here's 10% off your next order: GLAM10", '10:16'),
  ],
};

/** The last order placed in this browser (checkout -> order success) - the design's sample. */
export const sampleSuccessOrder = order(10253, '2026-11-03', 'Pending', [line(20, 2, 1), line(21, 8, 1)], { payment_type: 'Cash On Delivery', payment_method: null });
