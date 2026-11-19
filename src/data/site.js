// Shared facts. Addresses and phone are as shown on the Google Business Profiles (read 3 Oct 2026). One name per property: `short` (Housed Infinity PG, Goodluck Girls PG), the display name in copy.
// `gbp` is the Google Business Profile listing name, exactly as Google shows it; it is the schema.org name (src/data/schema.js). Decision 29 Oct 2026: the GBP names are kept, the site follows them.
export const SITE = 'https://www.housed.co.in';
export const ratingAsOf = '15 November 2026';
export const sameAs = [
  'https://share.google/t31MghNS1W03l5l4L',
  'https://share.google/ZfeVnkqIWoJon3Zoj',
  'https://www.facebook.com/housedpg',
  // facebook.com/profile.php?id=108321148154278 redirects to facebook.com/housedpg (same Page), so it is not listed twice (20 Nov 2026).
  'https://www.instagram.com/housed_coliving/', // the Instagram account linked to that Page
  'https://www.linkedin.com/company/housed-pg-pune',
  'https://www.youtube.com/channel/UCOWM6x9LhlQO088gePrrSNA',
  'https://www.pinterest.com/housedpg',
  'https://x.com/Housed_Coliv',
  'https://apps.apple.com/in/app/housed/id6702028353',
  'https://play.google.com/store/apps/details?id=com.crib.housed&hl=en_IN',
];
export const phone = '080005 80800';
/** The one phone format in structured data (JSON-LD). `phone` above is the display form. */
export const PHONE_E164 = '+918000580800';
export const places = {
  infinity: {
    short: 'Housed Infinity PG', gbp: 'Housed Infinity PG - Kharadi Branch', page: '/pg-in-kharadi',
    address: 'Pune - Nagar Rd, near Chandan Marbles, Tulaja Bhawani Nagar, Kharadi, Pune, Maharashtra 411014',
    rating: '4.7', reviewCount: '50+', wa: 'https://wa.me/918000580800?text=Hi%20Housed%20Infinity%20PG', maps: 'https://share.google/t31MghNS1W03l5l4L', formName: 'Housed Infinity PG, Kharadi',
  },
  goodluck: {
    short: 'Goodluck Girls PG', gbp: 'Goodluck Girls PG - Viman Nagar Branch', page: '/girls-pg-in-viman-nagar',
    address: 'Ganga Nebula, B4, Mhada Colony, Viman Nagar, Pune, Maharashtra 411014',
    rating: '4.6', reviewCount: '160+', wa: 'https://wa.me/918000580800?text=Hi%20Goodluck%20Girls%20PG', maps: 'https://share.google/ZfeVnkqIWoJon3Zoj', formName: 'Goodluck Girls PG, Viman Nagar',
  },
};

// Click counter for WhatsApp and Call links: the ping attribute makes the browser POST to this URL when the link is clicked, with no script.
// k is wa or call; p is the page slug (home for the front page).
export const PREVIEW = process.env.PREVIEW === '1'; // preview builds (design previews): noindex, no sitemap, no tap pings, form does not send
export const ping = (k, pathname) => {
  if (PREVIEW) return undefined; // no ping attribute at all, so nothing is ever POSTed to api.housed.co.in from a preview
  const p = pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '').replace(/^\/+|\/+$/g, '') || 'home';
  return `https://api.housed.co.in/c?k=${k}&p=${encodeURIComponent(p)}`;
};

/** A property page's WhatsApp link: the usual greeting plus the property's name as the page's H1 gives it, so the message says which page it came from.
 *  The runtime "Ref G-" suffix is added by src/scripts/gclid-ref.js, unchanged, and lands after this text. */
export const waNamed = (key, name) => `https://wa.me/918000580800?text=${encodeURIComponent(`Hi ${places[key].short}, I am enquiring about ${name}`)}`;
