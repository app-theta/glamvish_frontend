'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { products as productsApi } from '@/api/endpoints';
import { useBusiness } from '@/context/BusinessContext';
import ProductCard from '@/components/product/ProductCard';
import { offcanvas } from '@/lib/ui';
import { DEFAULT_BOUNDS, SORTS, apiParams, readShopQuery, shopHref, toggle } from '@/utils/shopQuery';

/** One filter panel (sidebar and the mobile offcanvas show the same one). */
function Filters({ state, go, categories, brands, colours, attributes, symbol }) {
  const { min: lo, max: hi } = state.bounds;
  const [range, setRange] = useState([state.min, state.max]);
  useEffect(() => { setRange([state.min, state.max]); }, [state.min, state.max]);
  const [a, b] = range[0] <= range[1] ? range : [range[1], range[0]];

  return (
    <div>
      <div className="gv-widget">
        <h5>Categories</h5>
        <ul>
          {categories.filter((c) => !c.parent_id).map((c) => (
            <li key={c.id}>
              <a href={shopHref({ ...state, category: c.slug, page: 1 })} className={state.category === c.slug ? 'active' : undefined}
                onClick={(e) => { e.preventDefault(); go({ category: state.category === c.slug ? '' : c.slug }); }}>{c.name}</a>
            </li>
          ))}
        </ul>
      </div>
      <div className="gv-widget">
        <h5>Price</h5>
        <div className="gv-range">
          <input type="range" min={lo} max={hi} value={range[0]} aria-label="Min price" onChange={(e) => setRange([+e.target.value, range[1]])} />
          <input type="range" min={lo} max={hi} value={range[1]} aria-label="Max price" onChange={(e) => setRange([range[0], +e.target.value])} />
        </div>
        <div className="small text-muted mb-4">Price: {symbol}{a} — {symbol}{b}</div>
        <button className="btn-gv w-100 py-2" style={{ fontSize: '11px' }} onClick={() => { go({ min: a, max: b }); offcanvas('filterCanvas')?.hide(); }}>Filter</button>
      </div>
      {colours.length ? (
        <div className="gv-widget">
          <h5>Color</h5>
          <div className="gv-swatches justify-content-start" style={{ gap: '14px' }}>
            {colours.map((c) => {
              const on = state.colours.includes(String(c.id));
              return (
                <span key={c.id} role="checkbox" aria-checked={on} tabIndex={0} aria-label={c.name} title={c.name}
                  style={{ background: c.colour_code, width: '22px', height: '22px', outlineColor: on ? 'var(--gv-dark)' : undefined }}
                  onClick={() => go({ colours: toggle(state.colours, c.id) })}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go({ colours: toggle(state.colours, c.id) }); } }}></span>
              );
            })}
          </div>
        </div>
      ) : null}
      {/* admin > Attributes: one block per group (Capacity, Size...) */}
      {attributes.map((group) => (
        <div className="gv-widget" key={group.id}>
          <h5>{group.name}</h5>
          <div className="gv-size">
            {(group.values || []).map((v) => {
              const on = state.attrs.includes(String(v.id));
              return <button key={v.id} type="button" className={on ? 'active' : undefined} aria-pressed={on} onClick={() => go({ attrs: toggle(state.attrs, v.id) })}>{v.name}</button>;
            })}
          </div>
        </div>
      ))}
      {brands.length ? (
        <div className="gv-widget">
          <h5>Brand</h5>
          <ul>
            {brands.map((br) => (
              <li key={br.id}>
                <label className="gv-check">
                  <input type="checkbox" checked={state.brands.includes(br.slug)} onChange={() => go({ brands: toggle(state.brands, br.slug) })} /> {br.name}
                </label>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function Pagination({ meta, state }) {
  const last = Number(meta?.last_page || 1);
  const cur = Number(meta?.current_page || 1);
  if (last < 1) return null;
  const pages = Array.from({ length: last }, (_, i) => i + 1);
  return (
    <nav className="gv-pagination" aria-label="Shop pages">
      {pages.map((p) => (
        <Link key={p} href={shopHref({ ...state, page: p })} className={p === cur ? 'active' : undefined} aria-current={p === cur ? 'page' : undefined} scroll>{p}</Link>
      ))}
      {cur < last ? <Link href={shopHref({ ...state, page: cur + 1 })} aria-label="Next page"><i className="bi bi-chevron-right"></i></Link> : null}
    </nav>
  );
}

/** The shop: filters, sort and the product grid. The URL holds the filters, so every view can be shared and indexed. */
export default function Shop({ initial, bounds = DEFAULT_BOUNDS }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { categories, brands, colours, attributes, currencySymbol } = useBusiness();
  const state = useMemo(() => readShopQuery(sp, bounds), [sp, bounds]);
  const [result, setResult] = useState(initial);
  const [loading, setLoading] = useState(false);
  const first = useRef(true);

  // a new URL (filter / sort / page) loads its products; the server already sent the first set
  useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    let alive = true;
    setLoading(true);
    productsApi.list(apiParams(state, { categories, brands }))
      .then((res) => { if (alive) setResult(res); })
      .catch(() => { if (alive) setResult({ data: [], meta: { total: 0 } }); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [state, categories, brands]);

  const go = (patch) => router.push(shopHref({ ...state, ...patch, page: 1 }), { scroll: false });

  const list = result?.data || [];
  const meta = result?.meta || {};
  const total = Number(meta.total ?? list.length);
  const from = Number(meta.from || (list.length ? 1 : 0));
  const to = Number(meta.to || list.length);
  const filterProps = { state, go, categories, brands, colours, attributes: attributes || [], symbol: currencySymbol };

  return (
    <>
      <main className="gv-container pb-5">
        <div className="gv-shop">
          <aside className="gv-sidebar"><Filters {...filterProps} /></aside>
          <div>
            <div className="gv-shop-bar">
              <button className="btn-gv gv-filter-btn py-2 px-3" data-bs-toggle="offcanvas" data-bs-target="#filterCanvas" style={{ fontSize: '11px' }}>
                <i className="bi bi-sliders"></i> Filter
              </button>
              <span className="d-none d-sm-inline">{total ? `Showing ${from}–${to} of ${total} results` : 'No results'}</span>
              <select id="shopSort" aria-label="Sort" value={state.sort} onChange={(e) => go({ sort: e.target.value })}>
                {SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </select>
            </div>
            <div className="gv-shop-grid" id="shopGrid" style={{ transition: 'opacity .25s', opacity: loading ? 0.4 : 1 }}>
              {list.map((p) => <ProductCard key={p.id} product={p} />)}
              <p className={`text-center text-muted py-5${list.length ? ' d-none' : ''}`} style={{ gridColumn: '1/-1' }}>No products match your filters.</p>
            </div>
            <Pagination meta={meta} state={state} />
          </div>
        </div>
      </main>
      <div className="offcanvas offcanvas-start" tabIndex={-1} id="filterCanvas" style={{ width: '300px' }} aria-label="Filters">
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" style={{ letterSpacing: '.2em', textTransform: 'uppercase', fontSize: '15px' }}>Filters</h5>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div className="offcanvas-body p-0"><Filters {...filterProps} /></div>
      </div>
    </>
  );
}
