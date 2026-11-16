import PageHead from './PageHead';
import { plain } from '@/utils/text';

/** Gives every <h2> an id (unless its <section> has one) and lists them for the "On this page" menu. */
export function legalToc(html = '') {
  const toc = [];
  const used = new Set();
  const slug = (s) => {
    let base = plain(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
    let id = base;
    for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
    used.add(id);
    return id;
  };
  let out = String(html);
  if (/<section[^>]*id="/.test(out)) {
    out.replace(/<section[^>]*id="([^"]+)"[^>]*>\s*<h2[^>]*>([\s\S]*?)<\/h2>/g, (_, id, title) => { used.add(id); toc.push([id, plain(title)]); return _; });
  } else {
    out = out.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (_, attrs, title) => {
      const existing = attrs.match(/id="([^"]+)"/);
      const id = existing ? existing[1] : slug(title);
      toc.push([id, plain(title)]);
      return existing ? _ : `<h2${attrs} id="${id}">${title}</h2>`;
    });
  }
  return { html: out, toc };
}

/** Privacy / terms / return... a policy text from business/info, in the design's legal layout. */
export default function LegalPage({ title, html }) {
  const { html: body, toc } = legalToc(html);
  return (
    <>
      <PageHead title={title} trail={[[title]]} />
      <main className="gv-container pb-5">
        <div className="gv-legal">
          {toc.length ? (
            <aside className="gv-legal-toc">
              <nav aria-label="On this page">
                <b>On this page</b>
                <ol>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
              </nav>
            </aside>
          ) : null}
          <article className="gv-box gv-legal-body" dangerouslySetInnerHTML={{ __html: body || '<p>This page is being updated.</p>' }} />
        </div>
      </main>
    </>
  );
}
