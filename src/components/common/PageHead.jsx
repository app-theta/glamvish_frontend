import Link from 'next/link';
import { JsonLd, breadcrumbLd } from '@/lib/ld';

/**
 * The page title band (.gv-pagehead) with its breadcrumb - and the same trail as
 * BreadcrumbList JSON-LD for Google. `trail`: [[label, href?], ...] after "Home".
 * `title` false = breadcrumb only (product page).
 */
export default function PageHead({ title, trail = [], className = '', heading = 'h1', ld = true }) {
  const items = [['Home', '/'], ...trail];
  const H = heading;
  const ldItems = items.filter(([, href]) => href).map(([l, h]) => [l, h]);
  return (
    <section className={`gv-pagehead${className ? ` ${className}` : ''}`}>
      <div className="gv-container">
        {title ? <H className="gv-title">{title}</H> : null}
        <ul className={`gv-breadcrumb${title ? '' : ' mt-0'}`}>
          {items.map(([label, href], i) => (
            <li key={`${label}-${i}`}>{href && i < items.length - 1 ? <Link href={href}>{label}</Link> : label}</li>
          ))}
        </ul>
        {ld && ldItems.length > 1 ? <JsonLd data={breadcrumbLd(ldItems)} /> : null}
      </div>
    </section>
  );
}
