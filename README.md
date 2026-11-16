# Glamvish Frontend (Next.js)

Glamvish-এর ওয়েবসাইট — আগের static HTML ডিজাইনটাই, এখন **Next.js 16**-এ। ডেটা আসে Glamvish-এর
**Laravel API** থেকে (`C:\wamp64\www\glamvish`)। এখন সাইটটা **আসল API-তে (live)** চলে; backend ছাড়া দেখাতে চাইলে
`NEXT_PUBLIC_API_MODE=dummy` দিলে নমুনা data দিয়ে চলে (data-র আকার হুবহু API-র মতো)।
Backend-এর সাথে কী কীভাবে জোড়া, কী আছে / নেই — `docs/BACKEND-INTEGRATION.md`।

- ডিজাইন: HTML সাইটের `style.css`, Bootstrap 5.3, Bootstrap Icons, Swiper — সব `public/assets`-এ, হুবহু।
- ফন্ট: Jost আর Cormorant Garamond, `next/font` দিয়ে নিজের সার্ভার থেকে।
- ভাষা: JavaScript (JSX), TypeScript নয়।

---

## ১. প্রথমবার চালানো

দরকার: **Node.js 20.9 বা তার বেশি** (24 দিয়ে পরীক্ষা করা) আর npm।

```bash
cd glamvish
npm install              # node_modules আনবে
cp .env.example .env.local   # .env.local না থাকলে (Windows-এ ফাইলটা কপি করে নাম বদলাও)
npm run dev              # http://localhost:3000
```

অন্য কমান্ড:

| কমান্ড | কাজ |
| --- | --- |
| `npm run dev` | কাজ করার সময় — বদল সাথে সাথে দেখায় |
| `npm run build` | লাইভের জন্য তৈরি করা (`.next` ফোল্ডারে) |
| `npm start` | `build`-এর পরে লাইভ সার্ভার চালানো (port বদলাতে: `npm start -- -p 3100`) |

## ২. ফোল্ডারটা অন্য জায়গায় / অন্য কম্পিউটারে নেওয়া

1. পুরো project ফোল্ডার (`glamvish`) কপি করো — **শুধু এই দুটো বাদ দিতে পারো** (বড়, আবার তৈরি হয়):
   - `node_modules` (~350 MB) → নতুন জায়গায় `npm install` দিলেই আসে
   - `.next` (~400 MB) → `npm run dev` / `npm run build` নিজেই বানায়
2. `.env.local` সাথে নাও (এটা `.gitignore`-এ আছে, git দিয়ে গেলে যাবে না — তখন `.env.example` থেকে আবার বানাও)।
3. নতুন জায়গায়: `npm install` → `npm run dev`।

ফোল্ডারের নাম বা জায়গা বদলালে কোডে কিছু বদলাতে হয় না — কোথাও পুরো path লেখা নেই, সব import
`@/...` দিয়ে (`jsconfig.json` বলে দেয় `@/` = `src/`)। নাম বদলের পর অদ্ভুত error এলে `.next` মুছে আবার চালাও।

## ৩. `.env.local` — সেটিংস

| নাম | মানে | এখন |
| --- | --- | --- |
| `NEXT_PUBLIC_API_MODE` | `dummy` = `src/dummy`-র নমুনা data (backend লাগে না) · `live` = আসল Laravel API | `live` |
| `NEXT_PUBLIC_API_BASE_URL` | Laravel-এর ঠিকানা, শেষে `/api` **ছাড়া** | `http://localhost:8000` |
| `NEXT_PUBLIC_SITE_URL` | এই সাইটের নিজের ঠিকানা — canonical URL, sitemap, share preview এর থেকে হয় | `http://localhost:3000` |
| `REVALIDATE_SECRET` | ঐচ্ছিক — backend এটা দিয়ে `/api/revalidate` ডাকলে সাইট সাথে সাথে নতুন data দেখায় | খালি |

লাইভে দেওয়ার সময় `NEXT_PUBLIC_SITE_URL`-এ আসল domain দিতে **ভুলবে না** (যেমন `https://glamvish.com`),
নইলে Google-এর কাছে canonical / sitemap-এ `localhost` যাবে। `.env` বদলালে `npm run dev` / `build` আবার চালাতে হয়।

## ৪. কোন জিনিস কোথায় বদলাবে

| কী বদলাতে চাও | কোথায় |
| --- | --- |
| দোকানের নাম, লোগো, ফোন, ইমেইল, ঠিকানা, social link, কারেন্সি | লাইভে: Laravel admin (business settings) · dummy-তে: `src/dummy/business.js` |
| খোলার সময় ("0600 hr to 2300 hr"), Head Office, ব্র্যান্ড ভিডিও, footer-এর লেখা | `src/lib/site.js` (API-তে এগুলোর field নেই) |
| সাইটের রং | লাইভে: admin → Website Manage → Website Theme (৯টা রং) · ডিজাইনের নিজের রং: `public/assets/css/style.css`-এর `:root` |
| admin-এর রং কোন CSS ভেরিয়েবলে বসে | `src/theme/websiteTheme.js` |
| মেনু (header, mega menu, Pages) | `src/components/layout/Header.jsx`, মোবাইল: `MobileMenu.jsx` |
| footer | `src/components/layout/Footer.jsx` |
| product card | `src/components/product/ProductCard.jsx` (সব জায়গায় একটাই) |
| কোনো পেজ | `src/app/<url>/page.jsx` (URL অনুযায়ী) আর তার ভেতরের অংশ `src/views/...` |
| বাংলা অনুবাদের শব্দ | `src/i18n/bn.js` (ইংরেজি → বাংলা) |
| SEO (title, description, JSON-LD) | `src/lib/seo.jsx`, `src/lib/ld.jsx`, আর প্রতিটা `page.jsx`-এর `generateMetadata` |
| CSS | `public/assets/css/style.css` (HTML সাইটের কপি + theme token) |
| নমুনা product / blog / order | `src/dummy/products.js`, `src/dummy/content.js` |

## ৫. Dummy থেকে আসল API-তে যাওয়া

সব data দুটো জায়গা দিয়ে আসে — পেজ বা component কিছু জানে না কোথা থেকে আসছে:

- `src/lib/api-server.js` — সার্ভারে পড়া (SEO-র পেজগুলো)
- `src/api/client.js` + `src/api/endpoints.js` — ব্রাউজার থেকে কল (cart, checkout, login, account…)

ধাপ:

1. **Laravel চালু করো** আর তার ঠিকানা `NEXT_PUBLIC_API_BASE_URL`-এ দাও।
2. **Laravel `.env`**: `CORS_ALLOWED_ORIGINS=<এই সাইটের ঠিকানা>` (খালি রাখলে সবাই পারে — শুধু development-এ)।
3. **Laravel admin → business settings → `frontend_url`** = এই সাইটের ঠিকানা। এটা দিয়ে backend
   password reset-এর ইমেইল লিংক (`/reset-password?token=&email=`) আর online payment-এর পরে ফেরার লিংক বানায়।
4. `.env.local`-এ `NEXT_PUBLIC_API_MODE=live` → `npm run dev`।
5. প্রতিটা অংশ চালিয়ে দেখো (নিচের "বাকি কাজ" দেখো)। API-র উত্তর dummy-র থেকে আলাদা হলে ঠিক করতে হবে
   শুধু `src/api` / `src/lib/api-server.js` বা যে component সেই field পড়ে।

## ৬. লাইভে দেওয়া (deploy)

- **Vercel**: project import → Environment Variables-এ ৩ নম্বরের সেটিংগুলো → deploy।
- **নিজের সার্ভার (VPS)**: `npm install` → `npm run build` → `npm start -- -p 3000` (pm2 দিয়ে চালু রাখা ভালো:
  `pm2 start npm --name glamvish -- start`), সামনে Nginx দিয়ে domain।
- cache: home পেজ ২ মিনিট, product / blog / policy পেজ ৫ মিনিট, sitemap ১ ঘণ্টা পর পর নতুন হয়। সাথে সাথে চাইলে
  backend থেকে `POST /api/revalidate` (header `x-revalidate-secret: <REVALIDATE_SECRET>`) — backend এখনো এটা ডাকে না।

## ৭. SEO — যা আছে

- প্রতিটা public পেজ সার্ভারে render হয় (Google পুরো লেখা পায়); নিজের title, description, canonical, Open Graph, Twitter card।
- JSON-LD: OnlineStore (সব পেজে), Product, BreadcrumbList, FAQPage, BlogPosting, Store (contact পেজে খোলার সময় সহ), ItemList (shop)।
- `/sitemap.xml` (পেজ, ক্যাটাগরি, ব্র্যান্ড, product, blog — নিজে থেকে) আর `/robots.txt`।
- cart, checkout, login, account… `noindex`; shop-এর search / দাম / রং / sort-এর ফল `noindex` (একই product-এর কপি জমে না)।
- পুরনো `*.html` লিংক নতুন URL-এ চলে যায় (`next.config.mjs`)।
- Lighthouse SEO: প্রতিটা public পেজে ১০০।

## ৮. পেজ আর URL

| URL | পেজ |
| --- | --- |
| `/` | Home |
| `/shop` (`?category=` `?brand=` `?q=` `?sort=` `?page=`) | Shop |
| `/product/[slug]` | Product details |
| `/cart`, `/checkout`, `/order-success` | Cart → Checkout → অর্ডার হয়েছে |
| `/track-order` (`?order=`) | অর্ডার ট্র্যাক |
| `/blog`, `/blog/[slug]` | Blog |
| `/about`, `/team`, `/contact`, `/faq`, `/privacy`, `/terms` | তথ্যের পেজ |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Login ইত্যাদি |
| `/account` + `/orders`, `/orders/[id]`, `/orders/[id]/invoice`, `/orders/[id]/return`, `/returns`, `/wishlist`, `/addresses`, `/profile`, `/chat`, `/delete` | My Account (login ছাড়া login পেজে পাঠায়) |

## ৯. Dummy mode-এ পরীক্ষা

- Login: যেকোনো ইমেইল + পাসওয়ার্ড → "Sarah Rahman" হিসেবে ঢোকে।
- Coupon: `GLAM10` (১০% ছাড়)।
- Track order: `GV-10248`।
- Cart / wishlist / ঠিকানা ব্রাউজারে (localStorage) থাকে।

## ১০. বাকি কাজ

**লাইভ API জোড়ার সময় করতে হবে:**

1. ~~`/order/success`, `/order/cancel`~~ — বানানো হয়েছে। ~~আসল API জোড়া~~ — হয়েছে (`docs/BACKEND-INTEGRATION.md`)।
2. Backend-এ যা নেই সেগুলোর API (Team, ঠিকানার বই …) — তালিকা `docs/BACKEND-INTEGRATION.md`-এর ৪ নম্বরে।
3. Product reels (`/reels`) — এখনো বানানো হয়নি।

**ডিজাইনে আছে কিন্তু API-তে নেই** (dummy-তে দেখায়, লাইভে লুকিয়ে যায় বা সাধারণ রূপে আসে):

| ডিজাইন | এখন | backend-এ যোগ করলে |
| --- | --- | --- |
| ঠিকানার বই (`/account/addresses`) | ব্রাউজারেই থাকে | address CRUD API |
| shop-এর রং আর capacity filter | শুধু dummy-তে কাজ করে | `scopeProductSearching`-এ filter |
| brand filter | একবারে একটা brand (`brand_id`) | একাধিক `brand_id` |
| NEW badge, রঙের বিন্দু, tag, "Additional information" | `is_new`, `colours`, `tags`, `attributes` (dummy) | `ProductResource`-এ field |
| blog-এর ক্যাটাগরি, tag, ভিডিও, gallery; blog comment | শুধু dummy | blog API-তে field, comment API |
| খোলার সময়, Head Office | `src/lib/site.js` | `business/info`-তে field |
| hero-র ছোট লেখা ("Package", "New Brand") | `views/Home.jsx`-এ লেখা | `SliderResource`-এ subtitle |
| courier / tracking নম্বর / shipment history | `shipping_info`, `tracking_history` (dummy) | `OrderResource`-এ field |
| track order-এ phone মেলানো | phone পাঠানো হয়, API শুধু order নম্বর দেখে | phone-ও মেলানো |
| profile-এর জন্মতারিখ, newsletter চেকবক্স; return-এর "Refund to" ও ছবি; delete-এর কারণ | ফর্মে আছে, API-তে যায় না | API-তে field |
| Google / Facebook login | ডিজাইনে বোতাম নেই, তাই যোগ করা হয়নি | বোতাম লাগলে বানাতে হবে (API আছে) |

## ১১. সমস্যা হলে

- **অদ্ভুত build error / পুরনো জিনিস দেখাচ্ছে** → `.next` ফোল্ডার মুছে আবার চালাও।
- **`Export Jost doesn't exist`** → কেউ import-এর শেষে `.js` যোগ করেছে। `next/...` থেকে import সবসময় `.js` ছাড়া:
  `from 'next/font/google'`, `from 'next/script'`।
- **port 3000 ব্যস্ত** → `npm run dev -- -p 3001`।
- **`AGENTS.md`** → `next dev` নিজে বানায় (AI টুলের জন্য নোট), রাখলেও ক্ষতি নেই।

## ১২. ফোল্ডার

```
src/app/            URL অনুযায়ী পেজ (page.jsx), layout, sitemap.js, robots.js, not-found.jsx, api/revalidate
src/app/providers.jsx  ব্রাউজারের সব context + header/footer
src/views/          বড় পেজগুলোর ভেতরের অংশ (Home, Shop, ProductDetails, Checkout, account/...)
src/components/     layout/ (header, footer, মেনু, side cart), product/, home/, blog/, account/, common/
src/context/        business, auth, cart, wishlist, quick view, toast, shell
src/hooks/          useApi, useSwiper, useProductActions
src/lib/            api-server.js (সার্ভারে API পড়া), seo.jsx + ld.jsx (SEO), site.js (API-তে নেই এমন তথ্য), ui.js, storage.js
src/api/            ব্রাউজারের API client + সব endpoint
src/dummy/          API-র আকারে নমুনা data
src/theme/          admin-এর রং → CSS ভেরিয়েবল
src/utils/          দাম, তারিখ, shop-এর URL ইত্যাদি
public/assets/      CSS, Bootstrap, Swiper, ছবি
```
