'use client';

import { useBusiness } from '@/context/BusinessContext';

/* A variant product's shade / size pickers - the product page and the quick view use the same one.
   Each barcode (variant) has a colour (shade), an attribute (size: "30 mL") or both. */

const uniqueValues = (barcodes, field) => [...new Set(barcodes.map((b) => b[field]).filter(Boolean))];

/** A variant's stock: the product page API sends stock_qty (null = never stocked = 0). */
export const variantStock = (b) => (!b ? 0 : b.stock_qty === undefined ? Infinity : Number(b.stock_qty || 0));

/** The variant picked to start with: the first one in stock. */
export const firstVariant = (barcodes) => barcodes.find((b) => variantStock(b) > 0) || barcodes[0] || null;

export default function VariantPicker({ product: p, barcodes, barcode, onPick }) {
  const { colours: allColours } = useBusiness();
  const shades = uniqueValues(barcodes, 'colour');
  const sizes = uniqueValues(barcodes, 'attribute');
  const codeOf = (name) => (p.colours || []).find((c) => c.name === name)?.code
    || (allColours || []).find((c) => c.name === name)?.colour_code || '#ddd';
  // the variant this option leads to, keeping the other side when that combination exists
  const target = (field, value) => {
    const other = field === 'colour' ? 'attribute' : 'colour';
    const same = barcodes.filter((b) => (b[field] || null) === value);
    return same.find((b) => (b[other] || null) === (barcode?.[other] || null))
      || same.find((b) => variantStock(b) > 0) || same[0];
  };
  const button = (field, value, children) => {
    const b = target(field, value);
    const out = variantStock(b) <= 0;
    const on = (barcode?.[field] || null) === value;
    return (
      <button key={value} type="button" className={[on ? 'active' : '', out ? 'is-out' : ''].filter(Boolean).join(' ') || undefined}
        aria-pressed={on} title={out ? `${value} - out of stock` : value} onClick={() => onPick(b)}>
        {children}
      </button>
    );
  };

  return (
    <div className="gv-variants">
      {shades.length ? (
        <div className="gv-variant">
          <div className="gv-variant-label">Shade: <b>{barcode?.colour || ''}</b></div>
          <div className="gv-shades" role="group" aria-label="Shade">
            {shades.map((name) => button('colour', name, <span style={{ background: codeOf(name) }}><span className="visually-hidden">{name}</span></span>))}
          </div>
        </div>
      ) : null}
      {sizes.length ? (
        <div className="gv-variant">
          <div className="gv-variant-label">{p.variant_size_label || 'Size'}: <b>{barcode?.attribute || ''}</b></div>
          <div className="gv-size" role="group" aria-label={p.variant_size_label || 'Size'}>
            {sizes.map((name) => button('attribute', name, name))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
