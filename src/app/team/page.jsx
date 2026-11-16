import Link from 'next/link';
import NewsSlider from '@/components/common/NewsSlider';
import { api } from '@/lib/api-server.js';
import { JsonLd, breadcrumbLd, pageMetadata } from '@/lib/seo.jsx';

export const revalidate = 300;

export async function generateMetadata() {
  return pageMetadata({
    title: 'Our Team',
    description: 'Meet the Glamvish team — makeup artists, skincare experts and hair stylists who share our mission of simple, honest and kind beauty.',
    path: '/team',
  });
}

export default async function TeamPage() {
  const res = await api.blogs({ per_page: 5 });
  const blogs = res?.data || [];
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
              <div className="gv-team-grid">
                <div className="gv-member">
                  <div className="gv-member-img"><img src="/assets/images/brand/luchiana_brand_4.jpg" alt="Maria Culhane" loading="lazy" data-ph="" /></div>
                  <div className="gv-member-body">
                    <h3>Maria Culhane</h3><span className="gv-dot"></span>
                    <div className="role">Makeup Artist</div>
                    <p>Passionate about natural beauty and helping every client feel confident in their own skin.</p>
                    <div className="gv-team-social"><a href="#"><i className="bi bi-facebook"></i></a><a href="#"><i className="bi bi-instagram"></i></a><a href="#"><i className="bi bi-whatsapp"></i></a><a href="#"><i className="bi bi-youtube"></i></a></div>
                    <div className="gv-member-contact"><a href="tel:+1234567788"><i className="bi bi-telephone"></i> +123 456 77
                        88</a><a href="mailto:info@glamvish.com"><i className="bi bi-envelope"></i> info@glamvish.com</a></div>
                  </div>
                </div>
                <div className="gv-member">
                  <div className="gv-member-img"><img src="/assets/images/brand/luchiana_brand_3.jpg" alt="Emery Herwitz" loading="lazy" data-ph="" /></div>
                  <div className="gv-member-body">
                    <h3>Emery Herwitz</h3><span className="gv-dot"></span>
                    <div className="role">Makeup Artist</div>
                    <p>Passionate about natural beauty and helping every client feel confident in their own skin.</p>
                    <div className="gv-team-social"><a href="#"><i className="bi bi-facebook"></i></a><a href="#"><i className="bi bi-instagram"></i></a><a href="#"><i className="bi bi-whatsapp"></i></a><a href="#"><i className="bi bi-youtube"></i></a></div>
                    <div className="gv-member-contact"><a href="tel:+1234567788"><i className="bi bi-telephone"></i> +123 456 77
                        88</a><a href="mailto:info@glamvish.com"><i className="bi bi-envelope"></i> info@glamvish.com</a></div>
                  </div>
                </div>
                <div className="gv-member">
                  <div className="gv-member-img"><img src="/assets/images/brand/luchiana_brand_1.jpg" alt="Sofia Rahman" loading="lazy" data-ph="" /></div>
                  <div className="gv-member-body">
                    <h3>Sofia Rahman</h3><span className="gv-dot"></span>
                    <div className="role">Skincare Expert</div>
                    <p>Passionate about natural beauty and helping every client feel confident in their own skin.</p>
                    <div className="gv-team-social"><a href="#"><i className="bi bi-facebook"></i></a><a href="#"><i className="bi bi-instagram"></i></a><a href="#"><i className="bi bi-whatsapp"></i></a><a href="#"><i className="bi bi-youtube"></i></a></div>
                    <div className="gv-member-contact"><a href="tel:+1234567788"><i className="bi bi-telephone"></i> +123 456 77
                        88</a><a href="mailto:info@glamvish.com"><i className="bi bi-envelope"></i> info@glamvish.com</a></div>
                  </div>
                </div>
                <div className="gv-member">
                  <div className="gv-member-img"><img src="/assets/images/brand/luchiana_brand_2.jpg" alt="Lena Moreau" loading="lazy" data-ph="" /></div>
                  <div className="gv-member-body">
                    <h3>Lena Moreau</h3><span className="gv-dot"></span>
                    <div className="role">Hair Stylist</div>
                    <p>Passionate about natural beauty and helping every client feel confident in their own skin.</p>
                    <div className="gv-team-social"><a href="#"><i className="bi bi-facebook"></i></a><a href="#"><i className="bi bi-instagram"></i></a><a href="#"><i className="bi bi-whatsapp"></i></a><a href="#"><i className="bi bi-youtube"></i></a></div>
                    <div className="gv-member-contact"><a href="tel:+1234567788"><i className="bi bi-telephone"></i> +123 456 77
                        88</a><a href="mailto:info@glamvish.com"><i className="bi bi-envelope"></i> info@glamvish.com</a></div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="gv-section pt-0">
            <div className="gv-container">
              <div className="gv-heading">
                <div className="gv-eyebrow">Our</div><span className="gv-dot"></span>
                <h2 className="gv-title">Mission</h2>
              </div>
              <div className="gv-mission">
                <p>We believe beauty should be simple, honest and kind. Every Glamvish formula starts with natural, carefully
                  sourced ingredients and is tested by real people — never on animals.</p>
                <p>Our goal is to make high-quality skincare and makeup accessible to everyone, with fair prices, sustainable
                  packaging and a team that is always ready to help you find what works for you.</p>
              </div>
              <div className="gv-ceo">
                <div className="gv-ceo-img"><img src="/assets/images/brand/luchiana_brand_1.jpg" alt="CEO portrait" loading="lazy" data-ph="" /></div>
                <div className="gv-ceo-box">
                  <div className="gv-heading mb-4">
                    <div className="gv-eyebrow">Hello from</div><span className="gv-dot"></span>
                    <h2 className="gv-title">CEO</h2>
                  </div>
                  <p>When we started Glamvish, we wanted to build a beauty brand we would trust ourselves. Today our community
                    has grown beyond what we imagined, but our promise is the same: clean ingredients, beautiful results and
                    products that respect both you and the planet.</p>
                  <p className="mb-0">Thank you for being part of our story — we can't wait to share what's next.</p>
                </div>
              </div>
            </div>
          </section>
          <section className="gv-section gv-features">
            <div className="gv-container">
              <div className="row g-4 g-md-5 text-center justify-content-center">
                <div className="col-md-4"><i className="bi bi-flower1"></i>
                  <h4>All Natural</h4><span className="gv-dot"></span>
                  <p>Plant-based, organic ingredients chosen for skin that looks and feels healthy.</p>
                </div>
                <div className="col-md-4"><i className="bi bi-gem"></i>
                  <h4>Top Quality</h4><span className="gv-dot"></span>
                  <p>Every product is dermatologically tested and made in certified facilities.</p>
                </div>
                <div className="col-md-4"><i className="bi bi-coin"></i>
                  <h4>10% Cashback</h4><span className="gv-dot"></span>
                  <p>Earn points on every order and spend them on your next favourite product.</p>
                </div>
              </div>
            </div>
          </section>
          <section className="gv-section">
            <div className="gv-container">
              <div className="gv-heading mb-5">
                <div className="gv-eyebrow">Our latest</div><span className="gv-dot"></span>
                <h2 className="gv-title">News</h2>
              </div>
              <NewsSlider blogs={blogs} />
            </div>
          </section>
        </main>
    </>
  );
}
