// Shared facts. Addresses and phone are as shown on the Google Business Profiles (read 3 Oct 2026).
export const SITE = 'https://www.housed.co.in';
export const ratingAsOf = '3 October 2026';
export const sameAs = [
  'https://share.google/t31MghNS1W03l5l4L',
  'https://share.google/ZfeVnkqIWoJon3Zoj',
  'https://www.facebook.com/housedpg',
  'https://apps.apple.com/in/app/housed/id6702028353',
  'https://play.google.com/store/apps/details?id=com.crib.housed&hl=en_IN',
];
export const phone = '080005 80800';
export const places = {
  infinity: {
    name: 'Housed Infinity PG - Kharadi Branch', short: 'Housed Infinity', page: '/pg-in-kharadi',
    address: 'Pune - Nagar Rd, near Chandan Marbles, Tulaja Bhawani Nagar, Kharadi, Pune, Maharashtra 411014',
    rating: '4.6', reviewCount: '55', wa: 'https://wa.me/918000580800?text=Hi%20Housed%20Infinity', maps: 'https://share.google/t31MghNS1W03l5l4L', formName: 'Housed Infinity, Kharadi',
    map: { w: 800, h: 480, alt: 'Map of Housed Infinity PG in Kharadi, with the road routes to EON IT Park and WTC Kharadi. © OpenStreetMap contributors.' },
  },
  goodluck: {
    name: 'Goodluck Girls PG - Viman Nagar Branch', short: 'Housed Goodluck', page: '/girls-pg-in-viman-nagar',
    address: 'Ganga Nebula, B4, Mhada Colony, Viman Nagar, Pune, Maharashtra 411014',
    rating: '4.6', reviewCount: '171', wa: 'https://wa.me/918000580800?text=Hi%20Housed%20Goodluck', maps: 'https://share.google/ZfeVnkqIWoJon3Zoj', formName: 'Goodluck Girls PG, Viman Nagar',
    map: { w: 800, h: 400, alt: 'Map of Housed Goodluck in Viman Nagar, with the road route to Symbiosis SCMS. © OpenStreetMap contributors.' },
  },
};

// Click counter for WhatsApp and Call links: the ping attribute makes the browser POST to this URL when the link is clicked, with no script.
// k is wa or call; p is the page slug (home for the front page).
export const ping = (k, pathname) => {
  const p = pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '').replace(/^\/+|\/+$/g, '') || 'home';
  return `https://api.housed.co.in/c?k=${k}&p=${encodeURIComponent(p)}`;
};
