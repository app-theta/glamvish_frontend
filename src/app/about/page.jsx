import Link from 'next/link';
import { api } from '@/lib/api-server.js';
import { JsonLd, breadcrumbLd, pageMetadata, siteInfo } from '@/lib/seo.jsx';

export const revalidate = 300;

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

const list = (x) => (Array.isArray(x) ? x : []);

/* Website Content > About page: story, picture, numbers and values. Nothing is made up - a part the
   admin has not filled in is not shown (nothing at all = "No data found"). */
export default async function AboutPage() {
  const page = await api.page('about');
  const story = list(page?.story_paragraphs);
  const stats = list(page?.stats);
  const values = list(page?.values);
  const empty = !story.length && !page?.image && !stats.length && !values.length;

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
        {empty ? (
          <section className="gv-section"><div className="gv-container"><p className="gv-nodata">No data found</p></div></section>
        ) : null}
        {story.length || page?.image ? (
          <section className="gv-section">
            <div className="gv-container">
              <div className="gv-about">
                {page?.image ? <div className="gv-about-img"><img src={page.image} alt="Our story" loading="lazy" data-ph="" /></div> : null}
                <div className="gv-about-text">
                  <div className="gv-heading text-start mb-4">
                    <div className="gv-eyebrow">Our</div><span className="gv-dot"></span>
                    <h2 className="gv-title">Story</h2>
                  </div>
                  {story.map((p, i) => <p key={i}>{p}</p>)}
                  <Link href="/team" className="btn-gv mt-3">Meet our team</Link>
                </div>
              </div>
            </div>
          </section>
        ) : null}
        {stats.length ? (
          <section className="gv-about-stats">
            <div className="gv-container">
              <ul>
                {stats.map((s, i) => <li key={i}><b>{s.value}</b><span>{s.label}</span></li>)}
              </ul>
            </div>
          </section>
        ) : null}
        {values.length ? (
          <section className="gv-section gv-features">
            <div className="gv-container">
              <div className="gv-heading">
                <div className="gv-eyebrow">What we</div><span className="gv-dot"></span>
                <h2 className="gv-title">Believe In</h2>
              </div>
              <div className="row g-4 g-md-5 text-center justify-content-center">
                {values.map((v, i) => (
                  <div className="col-md-4" key={i}><i className={`bi ${v.icon || 'bi-stars'}`}></i>
                    <h4>{v.title}</h4><span className="gv-dot"></span>
                    {v.text ? <p>{v.text}</p> : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}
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
