import Link from 'next/link';
import PageHead from '@/components/common/PageHead';
import ContactForm from '@/components/common/ContactForm';
import { JsonLd, localBusinessLd, pageMetadata, siteInfo } from '@/lib/seo.jsx';
import { headOffice, openingHours, shortAddress, telHref } from '@/lib/site';

export const revalidate = 300;

export async function generateMetadata() {
  const { seo, business, name } = await siteInfo();
  return pageMetadata({
    title: 'Contact Us',
    description: seo.contact_description || `Contact ${name} by phone, email or our contact form.${openingHours(business) ? ` We are open from ${openingHours(business)}.` : ''}`,
    keywords: seo.contact_keywords,
    robots: seo.contact_robots,
    path: '/contact',
  });
}

export default async function ContactPage() {
  const { business: b, name } = await siteInfo();
  // only what the admin filled in shows
  const address = shortAddress(b);
  const office = headOffice(b);
  const hours = openingHours(b);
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
                {address || office ? (
                  <li><i className="bi bi-geo-alt"></i>
                    <div><small>Address</small>
                      {address ? <>Operations: {address}</> : null}
                      {address && office ? <br /> : null}
                      {office ? <>Head Office: {office}</> : null}
                    </div>
                  </li>
                ) : null}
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
                {hours ? (
                  <li><i className="bi bi-clock"></i>
                    <div><small>Opening hours</small>{hours}</div>
                  </li>
                ) : null}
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
          {address ? (
            <div className="col-12">
              <div className="gv-contact-map">
                <iframe title={`${name} location on Google Maps`} src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe>
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </>
  );
}
