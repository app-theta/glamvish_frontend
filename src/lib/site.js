/* Store details the API has no field for (yet). Everything else - name, logo, phone,
   email, address, social links, currency - comes from business/info. */

export const site = {
  // client-supplied, shown as given
  openingHours: '0600 hr to 2300 hr',
  // schema.org openingHours for the JSON-LD (06:00-23:00 every day)
  openingHoursLd: 'Mo-Su 06:00-23:00',
  operationsAddress: 'Mohakhali DOHS, Dhaka',
  headOffice: 'Gulshan, Dhaka',
  // the brand video (home page, blog) - YouTube id
  videoId: 'Of7kEdFGLEk',
  footerAbout: 'Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.',
};

/** "Mohakhali DOHS, Dhaka" from the business address fields. */
export function shortAddress(business) {
  return [business?.address, business?.city].filter(Boolean).join(', ') || site.operationsAddress;
}

/** tel: link target from a shown phone number. */
export const telHref = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;

/** WhatsApp chat link from the store phone. */
export const whatsappHref = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : '#';
};

/** YouTube id from a watch / share / embed URL (or the id itself). */
export function youtubeId(url) {
  const s = String(url || '');
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : /^[\w-]{11}$/.test(s) ? s : null;
}
