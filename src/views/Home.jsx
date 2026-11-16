import Link from 'next/link';
import TopProducts from '@/components/home/TopProducts';
import ProductSlider from '@/components/home/ProductSlider';
import Countdown from '@/components/common/Countdown';
import { PromoPopup } from '@/components/layout/Extras';
import { site } from '@/lib/site';
import { categoryImage } from '@/utils/images';

const HERO_EYEBROWS = ['Package', 'New Brand'];
const MARQUEE = ['Free Shipping', '24/7 Support', 'Money Back Warranty', 'All Products Is Eco'];

/** "Big Discounts" -> eyebrow "Big", title "Discounts" (the design's two-line heading). */
function splitTitle(title = '') {
  const words = String(title).trim().split(/\s+/);
  return words.length > 1 ? [words[0], words.slice(1).join(' ')] : ['', words[0] || ''];
}

export default function Home({ name, sliders = [], categories = [], features = {}, topProducts = [], campaign, hotDeals }) {
  const hero = sliders.slice(0, 2);
  const [eyebrow, title] = splitTitle(campaign?.title);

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
              <div className="gv-eyebrow">{HERO_EYEBROWS[i] || ''}</div>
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

      {/* Video */}
      <section className="gv-video" style={{ backgroundImage: "url('/assets/images/brand/luchiana_brand_1.jpg')" }}>
        <button className="gv-play" data-bs-toggle="modal" data-bs-target="#videoModal" data-video={site.videoId} aria-label="Play video">
          <i className="bi bi-play-fill"></i>
        </button>
        <h3>Watch the brand presentation</h3>
      </section>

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
        <section className="gv-section pt-0">
          <div className="gv-container">
            <div className="gv-discount is-reverse">
              <div>
                <div className="gv-eyebrow">Flash</div>
                <h2 className="gv-title">Sale</h2>
                <p>Hand-picked favourites at 20% off — grab them while stocks last.</p>
                <Link href="/shop" className="btn-gv">Shop now</Link>
              </div>
              <ProductSlider id="flashSlider" products={hotDeals.products} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Marquee */}
      <div className="gv-marquee" aria-hidden="true">
        <div className="gv-marquee-track">
          {[0, 1, 2, 3].flatMap((r) => MARQUEE.map((m) => <span key={`${r}-${m}`}>{m}</span>))}
        </div>
      </div>

      {/* Promo banners */}
      <section className="gv-promos">
        <div className="gv-promo" style={{ backgroundImage: "url('/assets/images/brand/luchiana_brand_4.jpg')" }}>
          <div>
            <div className="gv-eyebrow">Collection</div>
            <h3>My Roses</h3><Link href="/shop" className="btn-gv">Explore</Link>
          </div>
        </div>
        <div className="gv-promo light" style={{ backgroundImage: "url('/assets/images/brand/luchiana_brand_2.jpg')" }}>
          <div>
            <div className="gv-eyebrow">Hair Health</div>
            <h3>15% Off</h3><Link href="/shop?category=haircare" className="btn-gv btn-gv-light">Explore</Link>
          </div>
        </div>
        <div className="gv-promo" style={{ backgroundImage: "url('/assets/images/brand/luchiana_brand_3.jpg')" }}>
          <div>
            <div className="gv-eyebrow">Bodyshowers</div>
            <h3>20% Off</h3><Link href="/shop?category=bath-body" className="btn-gv">Explore</Link>
          </div>
        </div>
      </section>

      {features.newsletter_popup ? <PromoPopup /> : null}
    </main>
  );
}
