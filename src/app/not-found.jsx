import Link from 'next/link';

export const metadata = { title: 'Page not found', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main className="gv-container">
      <div className="gv-404">
        <div className="gv-404-code">404</div>
        <h1 className="gv-title">Page not found</h1>
        <p className="text-muted">Sorry, the page you are looking for doesn&apos;t exist or has been moved. Try searching for a
          product instead.</p>
        <form action="/shop" className="input-group gv-404-search" role="search">
          <label htmlFor="nfSearch" className="visually-hidden">Search products</label>
          <input id="nfSearch" type="search" name="q" className="form-control" placeholder="Search products..." />
          <button className="btn" type="submit" aria-label="Search"><i className="bi bi-search"></i></button>
        </form>
        <div className="gv-dash-actions justify-content-center">
          <Link href="/" className="btn-gv btn-gv-dark">Back to home</Link>
          <Link href="/shop" className="btn-gv">Go to shop</Link>
        </div>
        <ul className="gv-404-links">
          <li><Link href="/track-order">Track order</Link></li>
          <li><Link href="/faq">FAQ</Link></li>
          <li><Link href="/contact">Contact</Link></li>
        </ul>
      </div>
    </main>
  );
}
