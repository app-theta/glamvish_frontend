# Glamvish Frontend (Next.js)

Glamvish-এর ওয়েবসাইট — আগের static HTML ডিজাইনটাই, এখন **Next.js 16**-এ। ডেটা আসে Glamvish-এর
**Laravel API** থেকে (`C:\wamp64\www\glamvish`)। কোনো নমুনা (dummy) data নেই — API-তে যা আছে তাই দেখায়,
কিছু না থাকলে "No data found"। Backend-এ পৌঁছানো না গেলে সাইট "We'll be back soon" পেজ দেখায় (৯ নম্বর দেখো)।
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
| `NEXT_PUBLIC_API_BASE_URL` | Laravel-এর ঠিকানা, শেষে `/api` **ছাড়া** | `http://localhost:8000` |
| `NEXT_PUBLIC_SITE_URL` | এই সাইটের নিজের ঠিকানা — canonical URL, sitemap, share preview এর থেকে হয় | `http://localhost:3000` |
| `REVALIDATE_SECRET` | ঐচ্ছিক — backend এটা দিয়ে `/api/revalidate` ডাকলে সাইট সাথে সাথে নতুন data দেখায় | খালি |

লাইভে দেওয়ার সময় `NEXT_PUBLIC_SITE_URL`-এ আসল domain দিতে **ভুলবে না** (যেমন `https://glamvish.com`),
নইলে Google-এর কাছে canonical / sitemap-এ `localhost` যাবে। `.env` বদলালে `npm run dev` / `build` আবার চালাতে হয়।

## ৪. কোন জিনিস কোথায় বদলাবে

| কী বদলাতে চাও | কোথায় |
| --- | --- |
| দোকানের নাম, লোগো, ফোন, ইমেইল, ঠিকানা, social link, কারেন্সি | Laravel admin (business settings) |
| খোলার সময়, Head Office, ব্র্যান্ড ভিডিও, marquee, offer popup | Laravel admin → Website Content |
| footer-এর ছোট লেখা | `src/lib/site.js` (API-তে এর field নেই) |
| সাইটের রং | লাইভে: admin → Website Manage → Website Theme (৯টা রং) · ডিজাইনের নিজের রং: `public/assets/css/style.css`-এর `:root` |
| admin-এর রং কোন CSS ভেরিয়েবলে বসে | `src/theme/websiteTheme.js` |
| মেনু (header, mega menu, Pages) | `src/components/layout/Header.jsx`, মোবাইল: `MobileMenu.jsx` |
| footer | `src/components/layout/Footer.jsx` |
| product card | `src/components/product/ProductCard.jsx` (সব জায়গায় একটাই) |
| Reels পেজ (grid + full screen viewer) | `src/views/Reels.jsx` · লেখা আর দাম: `src/components/reels/reelsKit.js` · CSS: `style.css`-এর শেষের `.rl-*` অংশ (১৩ নম্বর দেখো) |
| কোনো পেজ | `src/app/<url>/page.jsx` (URL অনুযায়ী) আর তার ভেতরের অংশ `src/views/...` |
| বাংলা অনুবাদের শব্দ | `src/i18n/bn.js` (ইংরেজি → বাংলা) |
| SEO (title, description, JSON-LD) | `src/lib/seo.jsx`, `src/lib/ld.jsx`, আর প্রতিটা `page.jsx`-এর `generateMetadata` |
| CSS | `public/assets/css/style.css` (HTML সাইটের কপি + theme token) |
| "We'll be back soon" পেজ | `src/components/common/Maintenance.jsx` (লেখা, ইংরেজি + বাংলা), CSS: `style.css`-এর `.gv-maint` |

## ৫. API-র সাথে জোড়া

সব data দুটো জায়গা দিয়ে আসে:

- `src/lib/api-server.js` — সার্ভারে পড়া (SEO-র পেজগুলো)
- `src/api/client.js` + `src/api/endpoints.js` — ব্রাউজার থেকে কল (cart, checkout, login, account…)

ধাপ:

1. **Laravel চালু করো** আর তার ঠিকানা `NEXT_PUBLIC_API_BASE_URL`-এ দাও।
2. **Laravel `.env`**: `CORS_ALLOWED_ORIGINS=<এই সাইটের ঠিকানা>` (খালি রাখলে সবাই পারে — শুধু development-এ)।
3. **Laravel admin → business settings → `frontend_url`** = এই সাইটের ঠিকানা। এটা দিয়ে backend
   password reset-এর ইমেইল লিংক (`/reset-password?token=&email=`) আর online payment-এর পরে ফেরার লিংক বানায়।
4. `npm run dev`। API-র কোনো উত্তরের আকার বদলালে ঠিক করতে হবে শুধু `src/api` / `src/lib/api-server.js`
   বা যে component সেই field পড়ে।

## ৬. লাইভে দেওয়া (deploy)

- **Vercel**: project import → Environment Variables-এ ৩ নম্বরের সেটিংগুলো → deploy।
- **এখনকার লাইভ (Enhance সার্ভার, testing চলছে frontend.glamvish.com-এ; glamvish.com বন্ধ)**: ওই সার্ভারে build চলে না
  (process-এর সীমা খুব ছোট), তাই build হয় PC-তে, আর build (`.next`) git দিয়ে যায় একটা zip (`next-build.zip`) হয়ে:
  1. PC-তে `npm run build:live` (`scripts/build-live.mjs`): লাইভের ঠিকানা (`https://app.glamvish.com`,
     `https://frontend.glamvish.com`) দিয়ে build করে, আর `.next` (`cache` আর `dev` বাদে) zip করে রাখে root-এর
     `next-build.zip`-এ। লোকালের `.env.local` বদলায় না। খালি `npm run build` লোকালের ঠিকানা বসায়, সেটা লাইভে দেবে না।
  2. `git add -A`, commit, push (zip সহ)।
  3. Server-এ: `cd ~/frontend.glamvish.com && bash deploy.sh`। এটা `git pull` করে, `package-lock.json` বদলালে `npm ci`,
     পুরনো `.next` মুছে zip খোলে, zip মুছে দেয়, backend-এর (`~/app.glamvish.com`) `php artisan cache:clear` চালায়,
     Node বন্ধ করে (Enhance worker-এর Start mode Automatic, তাই নিজেই আবার চালু হয়), তারপর সাইট, /shop,
     robots.txt আর package.json লুকানো কিনা দেখে।
  - Worker: Node 24.23.0, working directory `/frontend.glamvish.com`, `npm start -- -p 3000 -H 0.0.0.0`, port 3000,
    proxy path `/frontend-node-3000` (খালি দিলে worker main domain glamvish.com দখল করে নেয়)।
  - Worker শুধু main domain চালাতে পারে, তাই subdomain থেকে Node-এ যায় root-এর `.htaccess` → `hosting/index.php`
    দিয়ে (PHP proxy)। ফলে project-এর কোনো ফাইল বাইরে থেকে খোলা যায় না।
  - Main domain-এ নিলে: `build-live.mjs` আর `deploy.sh`-এ ঠিকানা `https://glamvish.com`, project `~/public_html`-এ,
    worker-এর proxy path খালি, আর `hosting/` + root `.htaccess` মুছে দেওয়া।
- **নিজের সার্ভার (VPS)**: `npm install` → `npm run build` → `npm start -- -p 3000` (pm2 দিয়ে চালু রাখা ভালো:
  `pm2 start npm --name glamvish -- start`), সামনে Nginx দিয়ে domain।
- cache: home পেজ ২ মিনিট, product / blog / policy / reels পেজ ৫ মিনিট, sitemap ১ ঘণ্টা পর পর নতুন হয়। সাথে সাথে চাইলে
  backend থেকে `POST /api/revalidate` (header `x-revalidate-secret: <REVALIDATE_SECRET>`) — backend এখনো এটা ডাকে না।

## ৭. SEO — যা আছে

- প্রতিটা public পেজ সার্ভারে render হয় (Google পুরো লেখা পায়); নিজের title, description, canonical, Open Graph, Twitter card।
- JSON-LD: OnlineStore (সব পেজে), Product, BreadcrumbList, FAQPage, BlogPosting, Store (contact পেজে খোলার সময় সহ), ItemList (shop)।
- `/sitemap.xml` (পেজ, ক্যাটাগরি, ব্র্যান্ড, product, blog, reels — নিজে থেকে) আর `/robots.txt`।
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
| `/reels`, `/reels/[slug]` | Reels — product ভিডিওর grid; `/reels/[slug]` = ওই reel full screen-এ খোলা (share করার লিংক) |
| `/about`, `/team`, `/contact`, `/faq`, `/privacy`, `/terms` | তথ্যের পেজ |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Login ইত্যাদি |
| `/account` + `/orders`, `/orders/[id]`, `/orders/[id]/invoice`, `/orders/[id]/return`, `/returns`, `/wishlist`, `/addresses`, `/profile`, `/chat`, `/delete` | My Account (login ছাড়া login পেজে পাঠায়) |

## ৯. Backend বন্ধ থাকলে

- সাইট চালাতে Laravel (`NEXT_PUBLIC_API_BASE_URL`) চালু থাকতে হবে — কোনো নমুনা data নেই।
- Backend-এ পৌঁছানো না গেলে সাইট **"We'll be back soon / Under maintenance"** পেজ দেখায় (ইংরেজি / বাংলা,
  ভিজিটরের ভাষায়)। পেজটা ২০ সেকেন্ড পর পর নিজে দেখে, backend ফিরলেই নিজে থেকে reload হয়।
- আগে তৈরি হওয়া পেজ (cache) থাকলে ভিজিটর সেটাই দেখে — maintenance পেজ কখনো cache-এ বসে না, তাই Google-এর
  কাছে ভালো পেজটাই থাকে। (`src/app/layout.jsx` error ছোড়ে, `src/app/global-error.jsx` পেজটা দেখায়।)
- admin-এ দোকান বন্ধ রাখলে (API `423`) একই ডিজাইনে "We're closed right now" আর admin-এর বার্তা দেখায়।
- `npm run build`-এর সময় backend বন্ধ থাকলে build ভাঙে না — পেজগুলো maintenance হিসেবে তৈরি হয়, backend চালু
  হওয়ার পর ২-৫ মিনিটের মধ্যে নিজে থেকে আসল পেজে বদলে যায়।

## ১০. বাকি কাজ

**লাইভ API জোড়ার সময় করতে হবে:**

1. ~~`/order/success`, `/order/cancel`~~ — বানানো হয়েছে। ~~আসল API জোড়া~~ — হয়েছে (`docs/BACKEND-INTEGRATION.md`)।
2. Backend-এ যা নেই সেগুলোর API (Team, ঠিকানার বই …) — তালিকা `docs/BACKEND-INTEGRATION.md`-এর ৪ নম্বরে।
3. ~~Product reels (`/reels`)~~ — বানানো হয়েছে (১৩ নম্বর দেখো)।

Backend-এর কোন API আছে / নেই তার হালনাগাদ তালিকা: `docs/BACKEND-INTEGRATION.md`।
Google / Facebook login: ডিজাইনে বোতাম নেই, তাই যোগ করা হয়নি (API আছে)।

## ১১. সমস্যা হলে

- **অদ্ভুত build error / পুরনো জিনিস দেখাচ্ছে** → `.next` ফোল্ডার মুছে আবার চালাও।
- **`Export Jost doesn't exist`** → কেউ import-এর শেষে `.js` যোগ করেছে। `next/...` থেকে import সবসময় `.js` ছাড়া:
  `from 'next/font/google'`, `from 'next/script'`।
- **port 3000 ব্যস্ত** → `npm run dev -- -p 3001`।
- **`AGENTS.md`** → `next dev` নিজে বানায় (AI টুলের জন্য নোট), রাখলেও ক্ষতি নেই।

## ১২. ফোল্ডার

```
src/app/            URL অনুযায়ী পেজ (page.jsx), layout, global-error.jsx (backend বন্ধ), fonts.js, sitemap.js, robots.js, not-found.jsx, api/revalidate
src/app/providers.jsx  ব্রাউজারের সব context + header/footer
src/views/          বড় পেজগুলোর ভেতরের অংশ (Home, Shop, ProductDetails, Checkout, account/...)
src/components/     layout/ (header, footer, মেনু, side cart), product/, home/, blog/, account/, common/, reels/
src/context/        business, auth, cart, wishlist, quick view, toast, shell
src/hooks/          useApi, useSwiper, useProductActions
src/lib/            api-server.js (সার্ভারে API পড়া), seo.jsx + ld.jsx (SEO), site.js (দোকানের তথ্য পড়ার helper), ui.js, storage.js
src/api/            ব্রাউজারের API client + সব endpoint
src/theme/          admin-এর রং → CSS ভেরিয়েবল
src/utils/          দাম, তারিখ, shop-এর URL ইত্যাদি
public/assets/      CSS, Bootstrap, Swiper, ছবি
```

## ১৩. Reels (`/reels`)

Product-এর ছোট ভিডিও, Facebook reels-এর মতো। AppTheta storefront-গুলোর reels-এর হুবহু একই ডিজাইন আর কাজ।

**দেখতে যেমন:**

- `/reels` — সব reel-এর grid: desktop-এ সারিতে ৪টা, tablet-এ ৩টা, মোবাইলে ২টা। নিচে scroll করলে ১২টা করে আরও আসে।
- কার্ডে mouse রাখলে ভিডিও শব্দ ছাড়া চলে, আর **Like** ও **View details** (product পেজ) বোতাম ওঠে।
  মোবাইলে hover নেই — like-এর সংখ্যা সবসময় দেখা যায়।
- কার্ডে click → full screen viewer: ভিডিও শব্দসহ, পাশে Like / কতবার দেখা হয়েছে / শব্দ চালু-বন্ধ / View details।
  উপর-নিচে scroll (মোবাইলে swipe, keyboard-এ ↑ ↓) করলে আগের / পরের reel; ✕, Esc বা browser-এর Back দিলে বন্ধ।
- খোলা reel-এর ঠিকানা `/reels/<product-slug>` — এই লিংক share করলে সরাসরি ওই reel খোলে, share preview-তে
  ওই product-এর ছবি আর নাম আসে। ভুল slug হলে আসল 404।

**Reel যোগ করা:** Laravel admin-এ product-এর ভিডিও (ফাইল upload বা ভিডিও লিংক — YouTube / Vimeo লিংকও চলে)
দিলেই সেটা reel। admin → **Reels** পেজে তালিকা, বন্ধ করা আর মুছে ফেলা। Business settings-এর `product_reels`
চালু থাকলে header আর মোবাইল মেনুতে "Reels" লিংক দেখায় আর sitemap-এ `/reels` যায়; বন্ধ থাকলে `/reels` home-এ পাঠায়।

**Backend (`routes/apifrontend.php`):**

| API | কোথায় লাগে |
| --- | --- |
| `GET reels` | সব reel (সার্ভারে, `api.reels()` — grid HTML-এই থাকে, Google পায়) |
| `GET reels/{slug}` | login করা কাস্টমার কোন reel-এ like দিয়েছে (`likedReelIds`) |
| `POST reels/{id}/view` | একটা reel একবার দেখা হলে (প্রতি visit-এ একবার) |
| `POST reels/{id}/like` | like / unlike (toggle) — উত্তরে নতুন সংখ্যা |

**জেনে রাখো — guest-এর like:** login ছাড়া like দিলে backend guest-কে চেনে নিজের domain-এর একটা cookie
(`reel_guest_token`) দিয়ে। সাইট আর API আলাদা domain-এ থাকলে সেই cookie ফেরত যায় না, তাই প্রতিবার নতুন guest —
দ্বিতীয়বার চাপলে unlike না হয়ে আরেকটা like হতো। তাই এখন guest একটা reel-এ **একবারই** like দিতে পারে
(ব্রাউজার মনে রাখে, `localStorage`-এর `gv_reels_liked`)। Login করা কাস্টমারের like / unlike পুরোপুরি ঠিক
কাজ করে। পুরো ঠিক করতে: backend guest token-টা cookie-র বদলে header দিয়ে নিক (frontend তখন পাঠাবে)।
