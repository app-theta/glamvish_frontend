import { get, post, postForm, postFormRaw, postRaw, del } from './client';

/* Every storefront endpoint of the Glamvish Laravel API (routes/apifrontend.php, routes/api.php),
   one function each. Paths are relative to /api. */

const F = '/ecom-frontend';

export const basic = {
  all: (params, config) => get(`${F}/basic/all/list`, params, config),
  businessInfo: () => get(`${F}/business/info`),
  categories: () => get(`${F}/basic/category`),
  brands: () => get(`${F}/basic/brand`),
  colours: () => get(`${F}/basic/colour`),
  attributes: () => get(`${F}/basic/attribute`),
  sliders: () => get(`${F}/basic/slider`),
  // home page banners: { position: 'Header' | 'Bottom' } or both
  banners: (params) => get(`${F}/basic/banners`, params),
  seoMeta: () => get(`${F}/basic/seo-meta`),
  featuredProducts: () => get(`${F}/basic/featured-products`),
  hotDeals: () => get(`${F}/basic/hot-deals`),
  campaigns: (params) => get(`${F}/basic/campaigns`, params),
  campaign: (slug, params) => get(`${F}/campaigns/${encodeURIComponent(slug)}`, params),
  homeSummary: (params) => get(`${F}/home/summary`, params),
};

export const products = {
  list: (params, config) => get(`${F}/products`, params, config),
  details: (slug) => get(`${F}/products/${encodeURIComponent(slug)}`),
};

export const reviews = {
  list: (productId, params) => get(`${F}/product-review/list/${productId}`, params),
  store: (data) => post(`${F}/product-review/store`, data),
  reply: (data) => post(`${F}/product-review/reply`, data),
  reaction: (data) => post(`${F}/product-review/reaction`, data),
};

export const reels = {
  list: (params) => get(`${F}/reels`, params),
  show: (slug) => get(`${F}/reels/${encodeURIComponent(slug)}`),
  view: (id) => post(`${F}/reels/${id}/view`),
  like: (id) => post(`${F}/reels/${id}/like`),
};

export const content = {
  // ?keyword= ?category= ?tag=
  blogs: (params) => get(`${F}/blogs`, params),
  blogTaxonomy: () => get(`${F}/blogs/taxonomy`),
  blog: (slug) => get(`${F}/blogs/${encodeURIComponent(slug)}`),
  // { name, email, comment, website: '' } - shows once the store approves it
  blogComment: (slug, data) => postRaw(`${F}/blogs/${encodeURIComponent(slug)}/comments`, data),
  faqs: () => get(`${F}/faqs`),
  team: () => get(`${F}/team`),
  // 'about' | 'team'
  page: (name) => get(`${F}/pages/${name}`),
  contact: (data) => post(`${F}/contact-us`, data),
  subscribe: (data) => post(`${F}/subscribe`, data),
};

export const orders = {
  track: (data) => post(`${F}/orders/track`, data),
};

export const cart = {
  price: (data) => postRaw(`${F}/cart/price`, data),
  applyCoupon: (data) => postRaw(`${F}/coupon/apply`, data),
};

export const checkout = {
  sendOtp: (data) => post(`${F}/checkout/otp/send`, data), // { phone }
  verifyOtp: (data) => post(`${F}/checkout/otp/verify`, data), // { phone, otp_code }
  // multipart when a Send Money screenshot comes along (manual_screenshot: File)
  place: (data) => (data?.manual_screenshot ? postFormRaw : postRaw)(`${F}/checkout`, data),
  draft: (data) => post(`${F}/checkout/draft/create-or-update`, data),
  // "Pay now" for an unpaid online order: { unique_code, token, payment_type? } -> { payment_url }
  pay: (data) => post(`${F}/checkout/pay`, data),
};

// customer auth (routes/api.php)
export const auth = {
  login: (data) => post('/customer/login', data),
  register: (data) => post('/customer/register', data),
  social: (provider, data) => post(`/customer/social/${provider}`, data),
  forgotPassword: (data) => post('/customer/forgot/password', data),
  resetPassword: (data) => post('/customer/reset/password', data),
  logout: () => post('/customer/logout'),
  profile: () => get('/customer/profile/info'),
  // first_name, last_name, address, city, country, gender, avatar (file) - not email / phone
  updateProfile: (data) => postForm('/customer/profile/update', data),
  // old_password, password, password_confirmation
  changePassword: (data) => post('/customer/profile/change-password', data),
  // email / phone change: send/otp?type=email&email=… (or type=phone&phone=…), then change-contact {type, email|phone, otp_code}
  sendOtp: (params) => get('/customer/profile/send/otp', params),
  changeContact: (data) => post('/customer/profile/change-contact', data),
};

// logged-in customer (auth.customer)
export const account = {
  dashboard: () => get(`${F}/dashboard`),
  orders: (params) => get(`${F}/orders`, params),
  order: (orderId) => get(`${F}/orders/details/${orderId}`),
  cancelOrder: (orderId) => post(`${F}/orders/cancel/${orderId}`),
  invoice: (id) => get(`${F}/orders/download/${id}`),
  orderReturns: (orderId) => get(`${F}/orders/${orderId}/returns`),
  // { items: [{sale_product_id, quantity}], sale_return_reason_id, note, refund_to, images: File[] } - multipart when photos come along
  requestReturn: (orderId, data) => (data?.images?.length ? postForm : post)(`${F}/orders/${orderId}/returns`, data),
  // Send Money: a new payment after the store rejected the last one
  // { manual_account_id, manual_sender_number, manual_transaction_id, manual_amount, manual_screenshot: File }
  resendSendMoney: (orderId, data) => postForm(`${F}/orders/${orderId}/send-money`, data),
  returnReasons: () => get(`${F}/return-reasons`),
  returns: (params) => get(`${F}/returns`, params),
  wishlist: () => get(`${F}/wishlist`),
  addWishlist: (data) => post(`${F}/wishlist/store`, data),
  removeWishlist: (id) => del(`${F}/wishlist/delete/${id}`),
  reviews: () => get(`${F}/reviews`),
  deleteReview: (id) => del(`${F}/reviews/delete/${id}`),
  // { password, agree: true, reason, note } - a DELETE with a body
  deleteAccount: (data) => del(`${F}/account/delete`, { data }),
};

export const chat = {
  // { chat: {id, status, unread, store...}, messages: [...], realtime: {...} }
  show: () => get(`${F}/chat`),
  messages: (params) => get(`${F}/chat/messages`, params),
  // message (+ file, sale_id, product_id); socketId keeps Pusher from echoing it back to this tab
  send: (data, socketId) => {
    const config = socketId ? { headers: { 'X-Socket-ID': socketId } } : {};
    return data?.file ? postForm(`${F}/chat/messages`, data, config) : post(`${F}/chat/messages`, data, config);
  },
  // Pusher private-channel auth - answers with Pusher's own {auth} JSON
  broadcastAuth: (data) => post(`${F}/chat/broadcast-auth`, data),
  read: () => post(`${F}/chat/read`),
  typing: () => post(`${F}/chat/typing`),
  unread: () => get(`${F}/chat/unread`),
  rate: (data) => post(`${F}/chat/rate`, data),
};
