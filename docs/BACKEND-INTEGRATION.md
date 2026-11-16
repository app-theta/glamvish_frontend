# Backend ↔ Frontend — সংযোগ ও মিলিয়ে দেখা

Frontend: এই Next.js project (`D:\Projects\ulterious_aus\glamvish`)
Backend: Laravel (`C:\wamp64\www\glamvish`), চলছে `http://localhost:8000`-এ
যাচাইয়ের তারিখ: 2026-11-15 — backend চালিয়ে প্রতিটা public endpoint আর demo customer
(`customer@gmail.com` / `password`) দিয়ে account-এর GET endpoint ডেকে দেখা হয়েছে। কিছু বানানো / মোছা হয়নি
(login-এর token logout করে মুছে দেওয়া হয়েছে)।

চিহ্ন: ✅ মিলে যায়, শুধু জোড়া বাকি · ⚠️ জোড়ার সময় frontend-এ ছোট বদল লাগবে · 🟡 frontend-এ আছে, backend-এ নেই · 🔵 backend-এ আছে, frontend-এ নেই

---

## ১. সংযোগ কীভাবে কাজ করে

```
Browser ──► Next.js (localhost:3000)
              │  সার্ভারে পড়া (SEO পেজ): src/lib/api-server.js
              │  ব্রাউজার থেকে কল (cart, checkout, login, account): src/api/client.js + endpoints.js
              ▼
         Laravel  http://localhost:8000/api/...
              ├─ /api/ecom-frontend/*   (routes/apifrontend.php)  — দোকানের সব data
              └─ /api/customer/*        (routes/api.php)          — login, register, profile
```

- **ঠিকানা:** frontend-এর `.env.local` → `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` (শেষে `/api` ছাড়া), আর
  `NEXT_PUBLIC_API_MODE=live`।
- **উত্তরের আকার:** সব endpoint একই খামে (envelope) উত্তর দেয় — `{ status, message, data, code }`। ভুল হলে `status:false`
  আর `code` (404, 422, 401…)। Frontend-এর `src/api/client.js` এটা খুলে শুধু `data` দেয়।
- **Middleware (backend):**
  - `storefront` — অনুরোধটা ওয়েবসাইটের বলে চিহ্নিত করে; দোকান বন্ধ থাকলে 503। কোনো key লাগে না।
  - `throttle:storefront` — প্রতি IP মিনিটে ১২০টা অনুরোধ। login ৫/মিনিট, password reset ৩/মিনিট, OTP ৫/মিনিট,
    checkout ১০/মিনিট, contact / subscribe ৫/মিনিট।
  - `load.business.config` — admin-এর সেটিং (ইমেইল, পেমেন্ট ইত্যাদি) প্রতিটা অনুরোধে চালু করে।
  - `auth.customer` — account-এর API-তে `Authorization: Bearer <token>` লাগে (Sanctum)। token আসে login / register থেকে,
    frontend রাখে `localStorage`-এ (`glamvish_token`)। 401 এলে frontend নিজে থেকে sign out করে।
  - `business.feature:customer_live_chat` — admin live chat বন্ধ রাখলে chat API 403।
- **CORS:** Laravel `.env` → `CORS_ALLOWED_ORIGINS=http://localhost:3000` (লাইভে আসল domain)। খালি = সবাই পারে।
- **Payment-এর পরে ফেরা:** bKash / Nagad / SSLCommerz / AamarPay / Stripe / PayPal নিজেরা backend-এর callback
  (`routes/payment.php`) ডাকে → backend যাচাই করে → কাস্টমারকে পাঠায়
  `{frontend_url}/order/success?order=…&message=…` বা `/order/cancel`। `frontend_url` সেট হয় Laravel admin →
  business settings-এ। Password reset-এর ইমেইল লিংকও এটা দিয়ে: `{frontend_url}/reset-password?token=…&email=…`।

## ২. Backend-এ এখন কী data আছে (live check)

| | সংখ্যা | মন্তব্য |
| --- | --- | --- |
| Products | 67 | demo data (Men Fashion, Kitchen, Electronics… ) — দাম ৳ (BDT), যেমন 3515, 1501 |
| Categories | 11 | `image` সব `null` |
| Brands | 4 | Apple, Samsung, AKA Sports, EVD |
| Colours | 15 | |
| Featured products | 32 | |
| Sliders | **0** | home-এর hero খালি হবে |
| Hot deals | **0** | Flash Sale সেকশন খালি |
| Campaigns | **0** | Big Discounts সেকশন খালি |
| Blogs | **0** | |
| FAQs | **0** | |
| Reels | **0** | |
| Payment methods চালু | **7** | Cash, bKash, Nagad, SSLCommerz, AamarPay, Stripe, PayPal |
| Logo / favicon | demo ছবি | `default/demo_image.jpg` — admin থেকে আসল লোগো দিতে হবে |
| Currency | ৳ / BDT | dummy-তে ছিল `$` |
| Shipping | ভেতরে ৳60, বাইরে ৳120, ৳2000-এর বেশি ফ্রি | |

## ৩. পেজ ধরে মিলিয়ে দেখা

| Frontend | Backend API | অবস্থা | মন্তব্য |
| --- | --- | --- | --- |
| সব পেজ — header, footer, মেনু, রং, SEO meta | `basic/all/list` | ✅ | business, categories, brands, colours, sliders, seo-meta একসাথে |
| Home — hero | `basic/slider` (all/list-এর ভেতরে) | ⚠️ | এখন ০টা slider; hero-র ছোট লেখা ("Package") API-তে নেই |
| Home — গোল ক্যাটাগরি | categories | ⚠️ | ছবি `null` → placeholder দেখাবে |
| Home — Top Products (Newest / Popular / Category / Brand) | `products?sort=…&category_id=…&brand_id=…` | ✅ | |
| Home — Big Discounts (countdown) | `basic/campaigns` | ✅ | এখন খালি → সেকশন লুকিয়ে যায় |
| Home — Flash Sale | `basic/hot-deals` | ✅ | এখন খালি; সেকশনের লেখা ("20% off…") API-তে নেই |
| Header — Brands mega menu-র ৩টা product | `basic/featured-products` | ✅ | |
| Header — live search | `products?keyword=` | ✅ | |
| Shop — list, ক্যাটাগরি, brand, sort, page | `products` | ✅ | |
| Shop — দামের filter | `min_price`, `max_price` | ⚠️ | frontend-এ range 20–200 ফিক্সড ($-এর জন্য) — ৳-এর দামে data থেকে range বানাতে হবে |
| Shop — রং, capacity filter | — | 🟡 | API-তে filter নেই |
| Shop — একাধিক brand | `brand_id` (একটা) | 🟡 | |
| Product details | `products/{slug}` | ✅ | barcodes (variant), related_products, reviews, unit, size_chart আসে |
| Product — ক্যাটাগরি লিংক | | ⚠️ | product-এর ভেতরের `category.slug` আসে `null` → id দিয়ে লিংক (কাজ করে) |
| Product — gallery | `images` | ⚠️ | এখন সব product-এ খালি → শুধু thumbnail |
| Product — ভিডিও | `has_reel_video`, `reel_video_url` | ✅ | |
| Product — review লেখা | `product-review/store` | ⚠️ | login লাগে **এবং** product-টা কিনে থাকতে হয় (`sale_id` খোঁজে) — নইলে error message দেখাতে হবে |
| Product — NEW badge, রঙের বিন্দু, tag, "Additional information" | — | 🟡 | |
| Cart | `cart/price` | ✅ | cart ব্রাউজারে থাকে, দাম API দিয়ে মিলিয়ে নেয় |
| Checkout — coupon | `coupon/apply` | ✅ | |
| Checkout — shipping | business `shipping` | ✅ | Inside / Outside city |
| Checkout — payment | business `payment_methods` + `checkout` | ⚠️ | backend-এ **৭টা** চালু, design-এ ৩টার জায়গা — frontend সব চালু method দেখায় (নিচে নোট) |
| Checkout — OTP | `checkout/otp/send`, `otp/verify` | ⚠️ | verify-তে field-এর নাম `otp_code` (frontend পাঠায় `otp`) |
| Checkout — online payment | `checkout` → `payment_url` | ✅ | frontend সেই URL-এ পাঠায় |
| **Payment-এর পরে ফেরা** | backend → `/order/success`, `/order/cancel` | ❌ **frontend-এ পেজ নেই** | বানাতে হবে, নইলে 404 |
| Order success | checkout-এর উত্তর (`order`) | ✅ | backend-এ `step_after_order_success` তালিকা আছে — "What happens next"-এ বসানো যায় |
| Track order | `orders/track` (`unique_code`) | ✅ | phone পাঠানো হয় কিন্তু backend দেখে না |
| Track — courier, tracking no., shipment history | — | 🟡 | `status_activities` দিয়ে শুধু ধাপগুলো দেখানো যায় |
| Blog list / details | `blogs`, `blogs/{slug}` | ✅ | এখন ০টা blog |
| Blog — ক্যাটাগরি, tag, ভিডিও, gallery, comment | — | 🟡 | |
| FAQ | `faqs` | ✅ | এখন ০টা |
| Contact form | `contact-us` | ✅ | |
| Newsletter | `subscribe` | ✅ | |
| Privacy / Terms | business `privacy_policy`, `terms_condition` | ✅ | এখন demo লেখা ("This is a demo…") |
| About | — | 🟡 | পুরো পেজ ডিজাইনের লেখা |
| **Team** | — | 🟡 | সদস্য তালিকার API নেই |
| খোলার সময়, Head Office | — | 🟡 | `src/lib/site.js` |
| Login / Register | `customer/login`, `customer/register` | ✅ | register-এ phone লাগে (frontend-এ আছে) |
| Forgot / Reset password | `customer/forgot/password`, `reset/password` | ✅ | ইমেইলের লিংক `frontend_url` থেকে |
| Account — dashboard | `dashboard` | ✅ | |
| Account — orders, details | `orders`, `orders/details/{id}` | ✅ | status দিয়ে filter আছে |
| Account — invoice | `orders/details/{id}` | ✅ | backend PDF-ও দেয়: `orders/download/{id}` → `download_url` |
| Account — returns, return request | `returns`, `{order}/returns`, `return-reasons` | ✅ | "Refund to" আর ছবি API-তে যায় না 🟡 |
| Account — wishlist | `wishlist`, `wishlist/store`, `wishlist/delete/{id}` | ✅ | login থাকলে API থেকে; guest-এর জিনিস login-এর পর account-এ যোগ হয় |
| Account — profile | `customer/profile/info`, `profile/update` | ✅ | update-এ নাম, ঠিকানা, শহর, দেশ (তিনটাই required, ফর্মে ঘর আছে), gender, `avatar` (ফাইল) — **email / phone নয়** (ওটার জন্য OTP: `send/otp` + `change-contact`) |
| Account — password | `customer/profile/change-password` | ✅ | পুরনো password-এর field `old_password` |
| Account — জন্মতারিখ, newsletter চেকবক্স | — | 🟡 | |
| **Account — addresses** | — | 🟡 | ঠিকানার বইয়ের API নেই |
| Account — live chat | `chat`, `chat/messages`, `chat/messages` (POST) | ⚠️ | উত্তরের আকার আলাদা: `{chat, messages, realtime}`; বার্তা `{id, sender_type, message, file, order, product…}`; পাঠাতে `message` (+ `file`, `sale_id`, `product_id`); realtime Pusher দিয়ে |
| Account — delete | `account/delete` | ✅ | কারণ / password API-তে যায় না 🟡 |

## ৪. 🟡 Frontend-এ আছে, backend-এ নেই — backend-এ বানাতে হবে (তুমি বানিয়ে API দেবে)

| # | কী | কোন পেজ | backend-এ যা লাগবে (প্রস্তাব) |
| --- | --- | --- | --- |
| 1 | **Team সদস্য** (ছবি, নাম, পদ, লেখা, social, ফোন, ইমেইল) | `/team` | `team` table + `GET ecom-frontend/team` |
| 2 | **ঠিকানার বই** | `/account/addresses`, checkout | `GET/POST/PUT/DELETE ecom-frontend/addresses`, default ঠিকানা |
| 3 | About পেজের লেখা (গল্প, পরিসংখ্যান, "What we believe") | `/about` | `about` content API (বা page builder) |
| 4 | খোলার সময়, Head Office | topbar, footer, contact | `business/info`-তে `opening_hours`, `head_office` |
| 5 | Hero-র ছোট লেখা ("Package", "New Brand") | home | `SliderResource`-এ `subtitle` |
| 6 | Shop: রং আর capacity filter, একাধিক brand | `/shop` | `scopeProductSearching`-এ `colour_id`, `capacity`, `brand_id[]` |
| 7 | Product: NEW badge, রঙের বিন্দু, tag, "Additional information" | card, details | `ProductResource`-এ `is_new` (বা `created_at`), `colours`, `tags`, `attributes` |
| 8 | Blog: ক্যাটাগরি, tag, ভিডিও, gallery; blog comment | `/blog` | blog API-তে field + comment API |
| 9 | Order: courier, tracking number, expected date, shipment history | order details, track | `OrderResource`-এ field (`BdCourierService` আছে — হয়তো এটা দিয়েই) |
| 10 | Track order-এ phone মেলানো | `/track-order` | `TrackOrderRequest`-এ phone |
| 11 | Profile: জন্মতারিখ, newsletter চেকবক্স | `/account/profile` | customer table-এ field |
| 12 | Return request: "Refund to", ছবি | return পেজ | `returns` store-এ field + file |
| 13 | Delete account: কারণ, password যাচাই | `/account/delete` | `account/delete`-এ `reason`, `password` |
| 14 | Flash Sale-এর লেখা ("Hand-picked favourites at 20% off…") | home | hot deal-এ `title` / `description` |
| 15 | Offer popup (GLAM10) | home | popup content API (বা newsletter_popup সেটিং-এ লেখা) |
| 16 | Promo banner ৩টা, marquee, ভিডিও সেকশন | home | banner API (দরকার হলে) |

## ৫. 🔵 Backend-এ আছে, frontend-এ নেই — পরে ঠিক করবে রাখবে না বাদ দেবে

| # | Backend | কাজ | মন্তব্য |
| --- | --- | --- | --- |
| 1 | `reels`, `reels/{slug}`, `{id}/view`, `{id}/like` | Product reels | তুমি পরে করতে বলেছ |
| 2 | **৭টা payment method** | Nagad, AamarPay, Stripe, PayPal-ও চালু | design-এ ৩টা; frontend সব চালু method দেখাবে (একই ডিজাইনের বক্স, নিচে নিচে) |
| 3 | `orders/cancel/{id}` | অর্ডার বাতিল (Pending থাকলে, `can_cancel`) | ডিজাইনে বাতিলের বোতাম নেই |
| 4 | `orders/download/{id}` | invoice-এর PDF | invoice পেজে "Download PDF" বোতাম যোগ করা যায় |
| 5 | `reviews`, `reviews/delete/{id}` | কাস্টমারের নিজের review তালিকা | account-এ "My reviews" পেজ নেই |
| 6 | `product-review/list`, `reply`, `reaction` | review-এর পাতা, উত্তর, like/dislike | ডিজাইনে শুধু review লেখার ফর্ম |
| 7 | `customer/social/{google,facebook}` + business `social_login` | Google / Facebook login | login পেজে বোতাম নেই |
| 8 | `profile/send/otp`, `profile/change-contact` | OTP দিয়ে email / phone বদল | profile পেজে আলাদা ধাপ নেই |
| 9 | `chat/read`, `typing`, `unread`, `rate`, `broadcast-auth` + Pusher | realtime chat, "typing…", rating | frontend-এ শুধু বার্তা দেখা / পাঠানো |
| 10 | `checkout/draft/create-or-update` (+ `draft_orders` feature) | অসমাপ্ত checkout সেভ | frontend পাঠায় না |
| 11 | `campaigns/{slug}` | একটা campaign-এর পুরো পেজ | design-এ campaign পেজ নেই |
| 12 | `home/summary` | featured + latest + reels এক কলে | frontend tab-গুলোর জন্য `products` ব্যবহার করে |
| 13 | business `return_policy`, `refund_policy`, `shipping_policy` | আরও ৩টা নীতির লেখা | frontend-এ শুধু Privacy আর Terms পেজ |
| 14 | business `step_after_order_success` | অর্ডারের পরে কী হবে | order success-এ বসানো যায় |
| 15 | business `facebook_pixel_id` | Facebook Pixel | frontend-এ বসানো হয়নি |
| 16 | business `features.email_verification`, `phone_verification`, `enable_fraud_check` | যাচাই, fraud check | checkout-এ honeypot + সময় পাঠানো হয়; বাকিটা backend নিজে করে |

## ৬. Backend খালি থাকলে কী দেখাবে (প্রস্তাব)

তুমি বলেছ — যা API-তে পাওয়া যাবে না, সেটা আপাতত demo-ই থাকবে। তাই:

- **শুধু দেখানোর জিনিস** (hero banner, FAQ, blog, team, about, policy লেখা, ক্যাটাগরির ছবি): API-তে না থাকলে / খালি
  এলে **ডিজাইনের demo** দেখাবে। API-তে data এলেই সেটা নিজে থেকে বদলে যাবে।
- **কেনা যায় এমন জিনিস** (product, campaign, hot deal): এখানে demo product দেখালে কেউ cart-এ নিলে checkout ভেঙে যাবে।
  তাই খালি হলে সেকশন লুকানো থাকবে (Big Discounts, Flash Sale) — admin data দিলেই দেখা যাবে।
- লোগো / favicon: API-র লোগো demo ছবি হলে ডিজাইনের লোগো রাখা যায় — চাইলে।

## ৭. জোড়ার কাজ — কী করা হয়েছে (2026-11-16)

Frontend এখন **live mode**-এ (`.env.local` → `NEXT_PUBLIC_API_MODE=live`, `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`)।
আসল backend দিয়ে চালিয়ে দেখা হয়েছে (34টা ধাপের test — নিচে)।

| কাজ | অবস্থা |
| --- | --- |
| `/order/success`, `/order/cancel` পেজ (payment-এর পরে ফেরা) | ✅ বানানো — success পেজ `orders/track` দিয়ে অর্ডার দেখায়, cart খালি করে |
| Checkout OTP → `otp_code` | ✅ |
| Password বদল → `old_password` + `password_confirmation` | ✅ |
| Profile update → FormData (`avatar` ফাইল), email / phone বদলে OTP ধাপ (`send/otp` + `change-contact`) | ✅ |
| Live chat — নতুন আকার, ৮ সেকেন্ড পর পর নতুন বার্তা (`?after=`), ফাইল পাঠানো, অর্ডারের কার্ড | ✅ (Pusher realtime পরে) |
| Wishlist — login থাকলে API (`wishlist`, `store`, `delete/{row id}`); guest-এর জিনিস login-এর পরে account-এ যায় | ✅ |
| Shop-এর দামের slider — দোকানের সবচেয়ে কম / বেশি দাম থেকে (৳568 – ৳4920), ডিজাইন একই range slider | ✅ |
| ৭টা payment method — ডিজাইনের ৩টা আগে (Cash, Card, bKash), বাকিগুলো একই বক্সে নিচে | ✅ |
| Coupon-এর ভুল কোডে backend-এর আসল বার্তা ("The coupon code does not exist.") | ✅ |
| Account-এর অর্ডার লিংক numeric id দিয়ে (backend `findOrFail($id)`) | ✅ |
| খালি data: hero slider, FAQ, blog → ডিজাইনের demo; লোগো / favicon / ক্যাটাগরির ছবি placeholder হলে ডিজাইনের ছবি | ✅ |
| Review — login না থাকলে "Please sign in…", না কিনলে backend-এর বার্তা | ✅ |
| বাংলা / English (topbar-এর বোতাম) | ✅ — নিচে ৯ নম্বর |

**Test-এ যা চালিয়ে দেখা হয়নি (backend-এ সত্যিকারের রেকর্ড বানায়):** অর্ডার দেওয়া (COD-তে OTP SMS লাগে),
নতুন account খোলা, profile সেভ, return request, contact / newsletter, account delete। এগুলোর কোড API অনুযায়ী
বসানো — তুমি নিজে একবার করে দেখে নিও।

## ৮. জোড়ার সময় নতুন যা পাওয়া গেল (backend-এর জন্য নোট)

| # | কী | কেন দরকার |
| --- | --- | --- |
| 1 | Profile update-এ `address` (৩–১৫০ অক্ষর), `city`, `country` বাধ্যতামূলক — **backend যেমন আছে তেমনই থাকবে** | **frontend-এ ঠিক করা হয়েছে (2026-11-16):** profile ফর্মে "Street address *", "Town / City *", "Country *" ঘর যোগ হয়েছে, তিনটাই required। খালি / ৩ অক্ষরের কম / শুধু space হলে ব্রাউজারেই আটকায়, API-তে যায় না। backend-এ কিছু বদলাতে হবে না |
| 2 | **অর্ডার তালিকায় আইটেম সংখ্যা নেই** (`orders` endpoint `saleProducts` load করে না) | তালিকার "Items" ঘরে এখন "—"। `withCount('saleProducts')` বা `products_count` যোগ করলে দেখানো যাবে |
| 3 | চ্যাটের বার্তায় অর্ডারের কার্ডে আইটেম সংখ্যা / ছবি নেই | কার্ডে শুধু নম্বর, তারিখ, দাম, অবস্থা দেখায় |
| 4 | ~~Chat realtime (Pusher)~~ **চালু (2026-11-16)** — নিচে ১১ নম্বর | |
| 5 | Product-এর ভেতরের `category.slug`, `brand.slug` আসে `null` | লিংক id দিয়ে হয় (`/shop?category=1`); slug এলে URL সুন্দর হবে |
| 6 | Product-এর `short_description` প্রায় সব `null` | কার্ডে বিবরণের লাইন ফাঁকা থাকে; details-এ `long_description` থেকে দেখায় |
| 7 | Backend-এর demo ছবি (`default/demo_image.jpg`) | product-এ এটাই দেখায় (data) — admin থেকে আসল ছবি দিলে ঠিক হবে |

## ৯. বাংলা / English

- Topbar-এর **English / বাংলা** বোতাম। বাছাই ব্রাউজারে থাকে (`gv_lang`)।
- অনুবাদ: `src/i18n/bn.js` — ইংরেজি লেখা → বাংলা (৫৭০+ শব্দ / বাক্য), আর সংখ্যা মেশানো লেখার নিয়ম (`bnPatterns`)।
  নতুন লেখা যোগ করলে এখানে একটা লাইন: `'English text': 'বাংলা'`।
- কাজ করে পেজের ভেতরে (`src/context/LangContext.jsx`) — কোনো component বা ডিজাইন বদলায়নি। API-র লেখা (product-এর নাম,
  ক্যাটাগরি, policy) অনুবাদ হয় না।
- বাংলা অক্ষরের ফন্ট: Noto Sans Bengali (শুধু বাংলা থাকলে নামে)। অনুবাদ হওয়া লেখায় letter-spacing বন্ধ
  (যুক্তাক্ষর ভাঙে) — ইংরেজির ডিজাইন অপরিবর্তিত।
- সীমাবদ্ধতা: পেজ প্রথমে ইংরেজিতে আসে, এক মুহূর্ত পরে বাংলা হয়; Google ইংরেজিটাই দেখে (SEO একই থাকে)।
  backend-এর বার্তা (ভুলের লেখা) ইংরেজিতেই আসে — backend-এ বাংলা চাইলে Laravel-এর `lang` ফাইল লাগবে।

## ১১. Pusher — live chat আর অর্ডারের notification (2026-11-16)

**Backend সেটিং:** Pusher-এর credential থাকে business-এর নিজের সেটিংয়ে (`businesses` table — `.env` নয়; backend
`.env`-এ কখনো ফেরে না): `pusher_app_id`, `pusher_key`, `pusher_secret`, `pusher_cluster` (ap2), `pusher_status = 1`,
`live_notification = 1`। বদলালে `php artisan cache:clear` (business info ৩০ মিনিট cache থাকে)।

**Live chat (frontend `src/lib/realtime.js` + account chat):**
- `GET chat` → `realtime: {enabled, key, cluster, channel}` → `pusher-js` দিয়ে `private-customer-chat.{id}`-এ যুক্ত হয়;
  অনুমতি `POST chat/broadcast-auth` (Bearer token)।
- নতুন বার্তা (`message` event) সাথে সাথে আসে; পাঠানোর সময় `X-Socket-ID` যায়, তাই নিজের বার্তা দু'বার আসে না।
- "…" (typing) চিহ্ন শুধু store টাইপ করলে (`typing` event, `side` ≠ Customer) — ৪ সেকেন্ড পরে বা উত্তর এলে চলে যায়।
- কাস্টমার টাইপ করলে store-কে জানায় (`chat/typing`, ৩ সেকেন্ডে একবার)।
- Pusher যুক্ত থাকলে ৬০ সেকেন্ডে একবার নিরাপত্তার জন্য নতুন বার্তা দেখে; Pusher না থাকলে ৮ সেকেন্ড পর পর।

**পরীক্ষা (আসল backend + আসল Pusher):**

| | ফল |
| --- | --- |
| ওয়েবসাইট Pusher-এ যুক্ত হয় | ✅ connected |
| store টাইপ না করলে "…" নেই, টাইপ করলে আসে | ✅ |
| store-এর উত্তর reload ছাড়াই আসে, "…" চলে যায় | ✅ |
| কাস্টমারের বার্তা backend-এ সেভ হয় | ✅ |
| ওয়েবসাইট থেকে COD অর্ডার → admin channel-এ `order.placed` live notification | ✅ "Demo Customer placed a new order — WEB-000003 (৳3,912.00)" |
| Profile সেভ (ঠিকানা, শহর, দেশ সহ) → backend-এ সেভ, reload-এ ফিরে আসে | ✅ |
| ঠিকানা খালি / ছোট / শুধু space → ব্রাউজারেই আটকায়, API call হয় না | ✅ |

**Test-এ backend-এ যা তৈরি হয়েছে:** অর্ডার **WEB-000003** (Non-Stick Cookware Set, note: "TEST ORDER - live notification
check") আর demo customer-এর chat-এ কয়েকটা test বার্তা। দরকার না থাকলে admin থেকে অর্ডারটা বাতিল / মুছে দিও।

## ১০. পরের ধাপ

1. ৪ নম্বরের 🟡 তালিকা থেকে backend-এ API বানানো (Team, ঠিকানার বই, …) — API দিলে frontend-এ জুড়ে দেওয়া হবে।
2. ৫ নম্বরের 🔵 তালিকা থেকে ঠিক করা কোনগুলো frontend-এ আনবে (Reels, অর্ডার বাতিল, invoice PDF, Google login…)।
3. ৮ নম্বরের নোট backend-এ ঠিক করা।
