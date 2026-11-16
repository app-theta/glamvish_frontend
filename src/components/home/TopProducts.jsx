'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { products as productsApi } from '@/api/endpoints';
import { useBusiness } from '@/context/BusinessContext';
import ProductCard from '@/components/product/ProductCard';
import { tabParams } from '@/utils/homeTabs';

const TABS = [
  ['newest', 'Newest'],
  ['popular', 'Popular'],
  ['category', 'Category'],
  ['brand', 'Brand'],
];

/** Home: "Top Products" with its tabs - each tab loads its list, with the design's fade. */
export default function TopProducts({ initial = [] }) {
  const { categories, brands } = useBusiness();
  const [tab, setTab] = useState('newest');
  const [list, setList] = useState(initial);
  const [fading, setFading] = useState(false);
  const tabsRef = useRef(null);

  const pick = async (key, btn) => {
    if (key === tab) return;
    setTab(key);
    tabsRef.current?.scrollTo({ left: btn.offsetLeft - 40, behavior: 'smooth' });
    setFading(true);
    try {
      const res = await productsApi.list(tabParams(key, { categories, brands }));
      setList(res?.data || []);
    } catch {
      setList([]);
    } finally {
      setFading(false);
    }
  };

  return (
    <section className="gv-section pt-0">
      <div className="gv-container">
        <h2 className="gv-title text-center">Top Products</h2>
        <div className="gv-tabs" ref={tabsRef} role="tablist">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'active' : undefined}
              onClick={(e) => pick(key, e.currentTarget)}>{label}</button>
          ))}
        </div>
        <div className="gv-grid" id="topProducts" style={{ transition: 'opacity .25s', opacity: fading ? 0 : 1 }}>
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
          {list.length || fading ? null : <p className="gv-nodata" style={{ gridColumn: '1/-1' }}>No data found</p>}
        </div>
        <div className="text-center mt-5"><Link href="/shop" className="btn-gv">View All</Link></div>
      </div>
    </section>
  );
}
