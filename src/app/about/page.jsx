import Link from 'next/link';
import { JsonLd, breadcrumbLd, pageMetadata, siteInfo } from '@/lib/seo.jsx';

export async function generateMetadata() {
  const { seo } = await siteInfo();
  return pageMetadata({
    title: 'About Us',
    description: seo.about_description || 'Glamvish makes natural, cruelty-free skincare, makeup, fragrance and hair care. Discover our story and what we believe in.',
    keywords: seo.about_keywords,
    robots: seo.about_robots,
    path: '/about',
  });
}

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['About Us', '/about']])} />
        <section className="gv-pagehero is-light" style={{ backgroundImage: "url('/assets/images/banner/luchiana_banner_2.jpg')" }}>
          <h1>About Us</h1>
          <ul className="gv-breadcrumb">
            <li><Link href="/">Home</Link></li>
            <li>About Us</li>
          </ul>
        </section>
      <main>
          <section className="gv-section">
            <div className="gv-container">
              <div className="gv-about">
                <div className="gv-about-img"><img src="/assets/images/banner/luchiana_banner_1.jpg" alt="Glamvish serum on silk" loading="lazy" data-ph="" /></div>
                <div className="gv-about-text">
                  <div className="gv-heading text-start mb-4">
                    <div className="gv-eyebrow">Our</div><span className="gv-dot"></span>
                    <h2 className="gv-title">Story</h2>
                  </div>
                  <p>Glamvish began with a simple idea: beauty products should be as kind to your skin as they are to look
                    at. We were tired of long ingredient lists we couldn't pronounce, so we set out to make our own.</p>
                  <p>Today we create skincare, makeup, fragrance and hair care with natural, carefully sourced ingredients
                    — tested by real people and never on animals. Every formula is made to be gentle, effective and good for
                    you and the environment.</p>
                  <Link href="/team" className="btn-gv mt-3">Meet our team</Link>
                </div>
              </div>
            </div>
          </section>
          <section className="gv-about-stats">
            <div className="gv-container">
              <ul>
                <li><b>2000+</b><span>Happy customers</span></li>
                <li><b>40+</b><span>Countries we ship to</span></li>
                <li><b>100%</b><span>Cruelty-free</span></li>
                <li><b>30 days</b><span>Money back warranty</span></li>
              </ul>
            </div>
          </section>
          <section className="gv-section gv-features">
            <div className="gv-container">
              <div className="gv-heading">
                <div className="gv-eyebrow">What we</div><span className="gv-dot"></span>
                <h2 className="gv-title">Believe In</h2>
              </div>
              <div className="row g-4 g-md-5 text-center justify-content-center">
                <div className="col-md-4"><i className="bi bi-flower1"></i>
                  <h4>Clean Ingredients</h4><span className="gv-dot"></span>
                  <p>Plant-based, organic ingredients chosen for skin that looks and feels healthy.</p>
                </div>
                <div className="col-md-4"><i className="bi bi-recycle"></i>
                  <h4>Kind Packaging</h4><span className="gv-dot"></span>
                  <p>Refillable containers, recycled glass and plastic-free materials wherever we can.</p>
                </div>
                <div className="col-md-4"><i className="bi bi-heart"></i>
                  <h4>Real Care</h4><span className="gv-dot"></span>
                  <p>Our beauty experts are always ready to help you find what works for you.</p>
                </div>
              </div>
            </div>
          </section>
          <section className="gv-section">
            <div className="gv-container">
              <div className="gv-about-cta">
                <h2 className="gv-title">Find your new favourite</h2>
                <p className="text-muted">Explore skincare, makeup, fragrance and hair care made with love.</p>
                <div className="gv-dash-actions justify-content-center">
                  <Link href="/shop" className="btn-gv btn-gv-dark">Shop now</Link>
                  <Link href="/contact" className="btn-gv">Contact us</Link>
                </div>
              </div>
            </div>
          </section>
        </main>
    </>
  );
}
