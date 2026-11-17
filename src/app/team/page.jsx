import Link from 'next/link';
import NewsSlider from '@/components/common/NewsSlider';
import { api } from '@/lib/api-server.js';
import { JsonLd, breadcrumbLd, pageMetadata } from '@/lib/seo.jsx';
import { telHref } from '@/lib/site';

export const revalidate = 300;

export async function generateMetadata() {
  return pageMetadata({
    title: 'Our Team',
    description: 'Meet the Glamvish team — makeup artists, skincare experts and hair stylists who share our mission of simple, honest and kind beauty.',
    path: '/team',
  });
}

const SOCIAL = [['facebook', 'bi-facebook'], ['instagram', 'bi-instagram'], ['whatsapp', 'bi-whatsapp'], ['youtube', 'bi-youtube']];

const list = (x) => (Array.isArray(x) ? x : []);

/* Admin > Our Team (members) and Website Content > Our Team Page (mission, CEO, features).
   Nothing is made up: a part the admin has not filled in is not shown (no members = "No data found"). */
export default async function TeamPage() {
  const [res, team, page] = await Promise.all([api.blogs({ per_page: 5 }), api.team(), api.page('team')]);
  const blogs = res?.data || [];
  const members = list(team);
  const mission = list(page?.mission_paragraphs);
  const ceo = list(page?.ceo_message_paragraphs);
  const features = list(page?.features);

  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Our Team', '/team']])} />
      <section className="gv-pagehero" style={{ backgroundImage: "url('/assets/images/brand/luchiana_brand_2.jpg')" }}>
        <h1>Our Team</h1>
        <ul className="gv-breadcrumb">
          <li><Link href="/">Home</Link></li>
          <li>Our Team</li>
        </ul>
      </section>
      <main>
        <section className="gv-section">
          <div className="gv-container">
            {members.length ? (
              <div className="gv-team-grid">
                {members.map((m) => {
                  const links = SOCIAL.filter(([key]) => m.social?.[key]);
                  return (
                    <div className="gv-member" key={m.id}>
                      {m.image ? <div className="gv-member-img"><img src={m.image} alt={m.name} loading="lazy" data-ph="" /></div> : null}
                      <div className="gv-member-body">
                        <h3>{m.name}</h3><span className="gv-dot"></span>
                        {m.designation ? <div className="role">{m.designation}</div> : null}
                        {m.bio ? <p>{m.bio}</p> : null}
                        {links.length ? (
                          <div className="gv-team-social">
                            {links.map(([key, icon]) => <a key={key} href={m.social[key]} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on ${key}`}><i className={`bi ${icon}`}></i></a>)}
                          </div>
                        ) : null}
                        {m.phone || m.email ? (
                          <div className="gv-member-contact">
                            {m.phone ? <a href={telHref(m.phone)}><i className="bi bi-telephone"></i> {m.phone}</a> : null}
                            {m.email ? <a href={`mailto:${m.email}`}><i className="bi bi-envelope"></i> {m.email}</a> : null}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : <p className="gv-nodata">No data found</p>}
          </div>
        </section>
        {mission.length || ceo.length ? (
          <section className="gv-section pt-0">
            <div className="gv-container">
              {mission.length ? (
                <>
                  <div className="gv-heading">
                    <div className="gv-eyebrow">Our</div><span className="gv-dot"></span>
                    <h2 className="gv-title">Mission</h2>
                  </div>
                  <div className="gv-mission">
                    {mission.map((p, i) => <p key={i}>{p}</p>)}
                  </div>
                </>
              ) : null}
              {ceo.length ? (
                <div className="gv-ceo">
                  {page?.ceo_image ? <div className="gv-ceo-img"><img src={page.ceo_image} alt="CEO portrait" loading="lazy" data-ph="" /></div> : null}
                  <div className="gv-ceo-box">
                    <div className="gv-heading mb-4">
                      <div className="gv-eyebrow">Hello from</div><span className="gv-dot"></span>
                      <h2 className="gv-title">CEO</h2>
                    </div>
                    {ceo.map((p, i) => <p key={i} className={i === ceo.length - 1 ? 'mb-0' : undefined}>{p}</p>)}
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
        {features.length ? (
          <section className="gv-section gv-features">
            <div className="gv-container">
              <div className="row g-4 g-md-5 text-center justify-content-center">
                {features.map((f, i) => (
                  <div className="col-md-4" key={i}><i className={`bi ${f.icon || 'bi-stars'}`}></i>
                    <h4>{f.title}</h4><span className="gv-dot"></span>
                    {f.text ? <p>{f.text}</p> : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}
        {blogs.length ? (
          <section className="gv-section">
            <div className="gv-container">
              <div className="gv-heading mb-5">
                <div className="gv-eyebrow">Our latest</div><span className="gv-dot"></span>
                <h2 className="gv-title">News</h2>
              </div>
              <NewsSlider blogs={blogs} />
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}
