'use client';

import { useBusiness } from '@/context/BusinessContext';
import { useLang } from '@/context/LangContext';
import { openingHours, shortAddress, telHref, whatsappHref } from '@/lib/site';

export function SocialLinks({ info, x = false }) {
  const links = [
    ['Facebook', 'bi-facebook', info?.facebook_link],
    ['Instagram', 'bi-instagram', info?.instagram_link],
    x ? ['X', 'bi-twitter-x', info?.x_link] : ['WhatsApp', 'bi-whatsapp', whatsappHref(info?.phone)],
    ['YouTube', 'bi-youtube', info?.youtube_link],
  ];
  return links.map(([label, icon, href]) => (
    <a key={label} href={href || '#'} aria-label={label} {...(href && href !== '#' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <i className={`bi ${icon}`}></i>
    </a>
  ));
}

export default function Topbar() {
  const { info } = useBusiness();
  const { lang, setLang } = useLang();
  const pick = (l) => (e) => { e.preventDefault(); setLang(l); };
  return (
    <div className="gv-topbar">
      <div className="gv-container">
        <div className="social">
          <SocialLinks info={info} />
        </div>
        <div className="info">
          {info?.phone ? <a href={telHref(info.phone)}><i className="bi bi-telephone"></i>{info.phone}</a> : null}
          {info?.email ? <a href={`mailto:${info.email}`}><i className="bi bi-envelope"></i>{info.email}</a> : null}
          {shortAddress(info) ? <span className="addr"><i className="bi bi-geo-alt"></i>{shortAddress(info)}</span> : null}
          {openingHours(info) ? <span className="hours"><i className="bi bi-clock"></i>{openingHours(info)}</span> : null}
          {/* language switch - the label is set here, not by the translator */}
          <div className="dropdown" data-no-i18n="">
            <a href="#" className="dropdown-toggle" data-bs-toggle="dropdown" aria-label="Language" onClick={(e) => e.preventDefault()}>{lang === 'bn' ? 'বাংলা' : 'English'}</a>
            <ul className="dropdown-menu dropdown-menu-end">
              <li><a className={`dropdown-item${lang === 'en' ? ' active' : ''}`} href="#" lang="en" onClick={pick('en')}>English</a></li>
              <li><a className={`dropdown-item${lang === 'bn' ? ' active' : ''}`} href="#" lang="bn" onClick={pick('bn')}>বাংলা</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
