import Link from 'next/link';
import TopProducts from '@/components/home/TopProducts';
import ProductSlider from '@/components/home/ProductSlider';
import Countdown from '@/components/common/Countdown';
import { PromoPopup } from '@/components/layout/Extras';
import { brandVideoId } from '@/lib/site';
import { categoryImage } from '@/utils/images';

/** "Big Discounts" -> eyebrow "Big", title "Discounts" (the design's two-line heading). */
function splitTitle(title = '') {
  const words = String(title).trim().split(/\s+/);
  return words.length > 1 ? [words[0], words.slice(1).join(' ')] : ['', words[0] || ''];
}

// how many banners the design has room for (Banner::SHOWN in the backend)
const SHOWN = { Header: 2, Bottom: 3 };

export default function Home({ name, info = {}, banners = [], categories = [], features = {}, topProducts = [], campaign, hotDeals }) {
  // admin > Website Manage > Banners (basic/banners): Header on top, Bottom as the row near the end
  const hero = banners.filter((b) => b.position === 'Header').slice(0, SHOWN.Header);
  const promos = banners.filter((b) => b.position === 'Bottom').slice(0, SHOWN.Bottom);
  // Website Content > Home: the marquee and the brand video show only when the admin set them
  const marquee = Array.isArray(info.home_marquee) ? info.home_marquee.filter(Boolean) : [];
  const videoId = brandVideoId(info);
  const [eyebrow, title] = splitTitle(campaign?.title);
  const [dealEyebrow, dealTitle] = hotDeals?.title ? splitTitle(hotDeals.title) : ['Flash', 'Sale'];

  return (
    <main>
      <h1 className="visually-hidden">{name} — Natural Beauty &amp; Cosmetics Store</h1>

      {/* Hero */}
      <section className="gv-hero">
        {hero.length ? null : <div className="gv-hero-empty gv-nodata">No data found</div>}
        {hero.map((s, i) => (
          <div className="gv-hero-item" key={s.id} style={{ backgroundImage: `url('${s.image}')` }}>
            {i === 0 ? (
              <div className="gv-badge-round" aria-hidden="true">
                <svg viewBox="0 0 110 110">
                  <defs><path id="circ" d="M55,55 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" /></defs>
                  <text><textPath href="#circ">· All products is natural · 2000+ customers</textPath></text>
                </svg>
              </div>
            ) : null}
            <div className="content">
              {s.subtitle ? <div className="gv-eyebrow">{s.subtitle}</div> : null}
              <h2>{s.title}</h2>
              <Link href={s.url || '/shop'} className="btn-gv">Explore</Link>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section className="gv-section">
        <div className="gv-container">
          <div className="gv-cats">
            {categories.filter((c) => !c.parent_id).slice(0, 6).map((c, i) => {
              const img = categoryImage(c, i);
              return (
                <Link href={`/shop?category=${c.slug}`} className="gv-cat" key={c.id}>
                  {img
                    ? <div className="circle"><img src={img} alt="" loading="lazy" data-ph="" /></div>
                    : <div className="circle gv-ph" aria-hidden="true"></div>}
                  <span>{c.name}</span>
                </Link>
              );
            })}
            {categories.some((c) => !c.parent_id) ? null : <p className="gv-nodata">No data found</p>}
          </div>
        </div>
      </section>

      <TopProducts initial={topProducts} />

      {/* Video (the admin's brand video) */}
      {videoId ? (
        <section className="gv-video" style={{ backgroundImage: "url('/assets/images/brand/luchiana_brand_1.jpg')" }}>
          <button className="gv-play" data-bs-toggle="modal" data-bs-target="#videoModal" data-video={videoId} aria-label="Play video">
            <i className="bi bi-play-fill"></i>
          </button>
          <h3>Watch the brand presentation</h3>
        </section>
      ) : null}

      {/* Discounts slider = the running campaign */}
      {features.enable_campaign && campaign?.products?.length ? (
        <section className="gv-section">
          <div className="gv-container">
            <div className="gv-discount">
              <div>
                <div className="gv-eyebrow">{eyebrow}</div>
                <h2 className="gv-title">{title}</h2>
                {campaign.ends_at ? <Countdown endsAt={campaign.ends_at} /> : null}
                {campaign.description ? <p>{campaign.description}</p> : null}
                <Link href="/shop" className="btn-gv">Explore</Link>
              </div>
              <ProductSlider id="discountSlider" products={campaign.products} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Flash sale = hot deals (same layout as the campaign, mirrored, no countdown) */}
      {features.enable_hotdeal_product && hotDeals?.products?.length ? (
        <section className="gv-section pt-5">
          <div className="gv-container">
            <div className="gv-discount is-reverse">
              <div>
                <div className="gv-eyebrow">{dealEyebrow}</div>
                <h2 className="gv-title">{dealTitle}</h2>
                {hotDeals.description ? <p>{hotDeals.description}</p> : null}
                <Link href="/shop" className="btn-gv">Shop now</Link>
              </div>
              <ProductSlider id="flashSlider" products={hotDeals.products} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Marquee (the admin's lines) */}
      {marquee.length ? (
        <div className="gv-marquee" aria-hidden="true">
          <div className="gv-marquee-track">
            {[0, 1, 2, 3].flatMap((r) => marquee.map((m, i) => <span key={`${r}-${i}`}>{m}</span>))}
          </div>
        </div>
      ) : null}

      {/* Bottom banners (the middle one is the design's light banner) */}
      <section className="gv-promos">
        {promos.length ? null : <p className="gv-nodata" style={{ gridColumn: '1/-1' }}>No data found</p>}
        {promos.map((p, i) => (
          <div className={`gv-promo${i === 1 ? ' light' : ''}`} key={p.id} style={p.image ? { backgroundImage: `url('${p.image}')` } : undefined}>
            <div>
              {p.subtitle ? <div className="gv-eyebrow">{p.subtitle}</div> : null}
              <h3>{p.title}</h3><Link href={p.url || '/shop'} className={`btn-gv${i === 1 ? ' btn-gv-light' : ''}`}>Explore</Link>
            </div>
          </div>
        ))}
      </section>

      {/* the admin's offer (Website Content > Offer popup) - only while the popup is switched on */}
      {info.offer_popup ? <PromoPopup offer={info.offer_popup} /> : null}
    </main>
  );
}
