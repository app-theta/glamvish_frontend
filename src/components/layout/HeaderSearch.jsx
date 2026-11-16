'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { products as productsApi } from '@/api/endpoints';
import { useBusiness } from '@/context/BusinessContext';
import { useShell } from '@/context/ShellContext';
import { priceParts, productImage, productUrl } from '@/utils/product';

const TAGS = ['Fragrance', 'Serum', 'Lip', 'Shampoo'];

/** The header's search drop: live results from products?keyword=, Enter goes to the shop. */
export default function HeaderSearch() {
  const { searchOpen, toggleSearch, close } = useShell();
  const { currencySymbol } = useBusiness();
  const router = useRouter();
  const wrap = useRef(null);
  const input = useRef(null);
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchOpen) setTimeout(() => input.current?.focus(), 150);
  }, [searchOpen]);

  // a click outside closes it
  useEffect(() => {
    if (!searchOpen) return undefined;
    const onDoc = (e) => {
      if (wrap.current?.contains(e.target) || e.target.closest?.('[data-search-toggle]')) return;
      close();
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, [searchOpen, close]);

  // live results, a moment after typing stops
  useEffect(() => {
    const term = q.trim();
    if (!term) { setResults([]); return undefined; }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await productsApi.list({ keyword: term, per_page: 6 });
        setResults(res?.data || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const submit = (e) => {
    e.preventDefault();
    close();
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
  };

  const term = q.trim();
  return (
    <div className="gv-search-wrap" ref={wrap}>
      <button className="gv-icon-btn" data-search-toggle="" data-tip="Search" aria-label="Search" aria-expanded={searchOpen}
        onClick={(e) => { e.preventDefault(); toggleSearch(); }}>
        <i className="bi bi-search"></i>
      </button>
      <div className={`gv-search-drop${searchOpen ? ' open' : ''}`}>
        <form action="/shop" className="input-group" role="search" onSubmit={submit}>
          <input ref={input} type="search" name="q" className="form-control" placeholder="Search products..." autoComplete="off"
            aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" type="submit" aria-label="Search"><i className="bi bi-search"></i></button>
        </form>
        <ul className="gv-search-results" hidden={!term}>
          {results.map((p) => (
            <li key={p.id}>
              <Link href={productUrl(p)} onClick={close}>
                <span className="thumb"><img src={productImage(p)} alt="" loading="lazy" /></span>
                <span className="gv-sr-info"><b>{p.name}</b><small>{p.category?.name} · {priceParts(p, currencySymbol).text}</small></span>
              </Link>
            </li>
          ))}
          <li className="gv-search-empty" hidden={loading || results.length > 0}>No products found</li>
        </ul>
        <div className="gv-search-tags" hidden={!!term}>
          {TAGS.map((t) => <Link key={t} href={`/shop?q=${t}`} onClick={close}>{t}</Link>)}
        </div>
      </div>
    </div>
  );
}
