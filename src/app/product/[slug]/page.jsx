import { notFound } from 'next/navigation';
import ProductDetails from '@/views/ProductDetails.jsx';
import PageHead from '@/components/common/PageHead';
import { getBundle, getProduct } from '@/lib/api-server.js';
import { JsonLd, excerpt, pageMetadata, productLd } from '@/lib/seo.jsx';
import { inStock, productImage, productPrice } from '@/utils/product';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { product: p } = await getProduct(slug);
  if (!p) return { title: 'Product not found', robots: { index: false } };
  return pageMetadata({
    title: p.name,
    description: excerpt(p.short_description || p.long_description, 160),
    path: `/product/${p.slug}`,
    images: [...new Set([productImage(p), ...(p.images || [])].filter(Boolean))].slice(0, 4),
    keywords: [p.category?.name, p.brand?.name, ...(p.tags || [])].filter(Boolean).join(', '),
  });
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const { product: p } = await getProduct(slug);
  if (!p) notFound();
  const { bundle } = await getBundle();
  const currency = bundle?.business?.site_currency || 'BDT';
  const images = [...new Set([productImage(p), ...(p.images || [])].filter(Boolean))];

  return (
    <>
      <JsonLd data={productLd(p, { currency, price: productPrice(p).price, inStock: inStock(p), images })} />
      <PageHead title={false} className="pb-4" trail={[['Shop', '/shop'], ...(p.category ? [[p.category.name, `/shop?category=${p.category.slug || p.category.id}`]] : []), [p.name]]} />
      <ProductDetails product={p} />
    </>
  );
}
