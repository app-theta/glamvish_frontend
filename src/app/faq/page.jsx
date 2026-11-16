import PageHead from '@/components/common/PageHead';
import { api } from '@/lib/api-server.js';
import { JsonLd, faqLd, pageMetadata } from '@/lib/seo.jsx';

export const revalidate = 300;

export async function generateMetadata() {
  return pageMetadata({
    title: 'FAQ',
    description: 'Answers to common questions about payment, shipping, cashback, returns, order tracking and our cruelty-free products.',
    path: '/faq',
  });
}

export default async function FaqPage() {
  const faqs = (await api.faqs()) || [];
  return (
    <>
      {faqs.length ? <JsonLd data={faqLd(faqs)} /> : null}
      <PageHead title="FAQ" trail={[['FAQ']]} />
      <main className="gv-container pb-5">
        <div className="accordion gv-faq" id="faqAcc">
          {faqs.map((f, i) => (
            <div className="accordion-item" key={f.id}>
              <h2 className="accordion-header">
                <button className={`accordion-button${i ? ' collapsed' : ''}`} type="button" data-bs-toggle="collapse"
                  data-bs-target={`#faq${i}`} aria-expanded={i === 0} aria-controls={`faq${i}`}>{f.question}</button>
              </h2>
              <div id={`faq${i}`} className={`accordion-collapse collapse${i ? '' : ' show'}`} data-bs-parent="#faqAcc">
                <div className="accordion-body" dangerouslySetInnerHTML={{ __html: f.answer }} />
              </div>
            </div>
          ))}
          {faqs.length ? null : <p className="gv-nodata">No data found</p>}
        </div>
      </main>
    </>
  );
}
