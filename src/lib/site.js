/* Store details from business/info (admin > Website Content / Business Settings). Nothing here
   makes data up: a detail the admin has not filled in is '' / null and its place stays hidden. */

export const site = {
  // the footer's line about the store - the design's text (the API has no field for it)
  footerAbout: 'Our formulas are made with natural, organic, and cruelty-free ingredients that are gentle, effective, and good for you and the environment.',
};

/** "10 AM - 10 PM" as the admin wrote it, or ''. */
export const openingHours = (info) => String(info?.opening_hours || '').trim();
export const headOffice = (info) => String(info?.head_office || '').trim();
/** The brand video's YouTube id from the admin's link, or null. */
export const brandVideoId = (info) => youtubeId(info?.brand_video_url);

/** "Mohakhali DOHS, Dhaka" from the business address fields, or ''. */
export function shortAddress(business) {
  return [business?.address, business?.city].filter(Boolean).join(', ');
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
