import Link from 'next/link';
import PageHead from '@/components/common/PageHead';
import ContactForm from '@/components/common/ContactForm';
import { JsonLd, localBusinessLd, pageMetadata, siteInfo } from '@/lib/seo.jsx';
import { site, shortAddress, telHref } from '@/lib/site';

export const revalidate = 300;

export async function generateMetadata() {
  const { seo } = await siteInfo();
  return pageMetadata({
    title: 'Contact Us',
    description: seo.contact_description || `Contact Glamvish by phone, email or our contact form. We are open from ${site.openingHours}.`,
    keywords: seo.contact_keywords,
    robots: seo.contact_robots,
    path: '/contact',
  });
}

export default async function ContactPage() {
  const { business: b, name } = await siteInfo();
  const mapQuery = encodeURIComponent(shortAddress(b));
  return (
    <>
      <JsonLd data={localBusinessLd(b, name)} />
      <PageHead title="Contact Us" trail={[['Contact']]} />
      <main className="gv-container pb-5">
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="gv-box h-100">
              <h2 className="gv-contact-title">Get in touch</h2>
              <p className="text-muted mb-4">Questions about an order, a product or your skincare routine? Send us a message
                and our team will get back to you.</p>
              <ul className="gv-contact-list">
                <li><i className="bi bi-geo-alt"></i>
                  <div><small>Address</small>Operations: {shortAddress(b)}<br />Head Office: {site.headOffice}</div>
                </li>
                {b?.phone ? (
                  <li><i className="bi bi-telephone"></i>
                    <div><small>Phone</small><a href={telHref(b.phone)}>{b.phone}</a></div>
                  </li>
                ) : null}
                {b?.email ? (
                  <li><i className="bi bi-envelope"></i>
                    <div><small>Email</small><a href={`mailto:${b.email}`}>{b.email}</a></div>
                  </li>
                ) : null}
                <li><i className="bi bi-clock"></i>
                  <div><small>Opening hours</small>{site.openingHours}</div>
                </li>
              </ul>
              <p className="text-muted mt-4 mb-0">Looking for a quick answer? Visit our <Link href="/faq">FAQ</Link>.</p>
            </div>
          </div>
          <div className="col-lg-7">
            <div className="gv-box h-100">
              <h2 className="gv-contact-title">Send a message</h2>
              <ContactForm />
            </div>
          </div>
          <div className="col-12">
            <div className="gv-contact-map">
              <iframe title={`${name} location on Google Maps`} src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
