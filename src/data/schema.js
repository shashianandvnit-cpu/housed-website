// Structured data that more than one page shares. Each PG is ONE LodgingBusiness with a stable @id, defined in full (lodging(key), same content everywhere) in one
// @graph with the page's FAQPage on the home page and on every page of that PG (property, AC, EON, working-women, Symbiosis; AEO pass 17 Oct 2026, so the FAQPage
// `about` resolves inside its own document), and referred to by @id only (lodgingRef(key)) from the Organization's subOrganization and from /faq. No page carries a Place of its own.
import { SITE, PHONE_E164, places, sameAs as siteSameAs } from './site.js';
import { SHORT } from './names.js';
import { commute } from './landmarks.js';
import { gallery } from './gallery.js';

// sameAs for a PG: its Google Business Profile and the two app store pages (the Housed app), nothing else. No directory page is listed: none has been verified against the profile (22 Nov 2026).
const APP_STORES = siteSameAs.filter((u) => /^https:\/\/(apps\.apple\.com|play\.google\.com\/store)\//.test(u));
// "Housed" is the brand behind both PGs, and it appears in a PG's data only here, as its parent organisation (22 Nov 2026).
const PARENT = { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Housed', url: `${SITE}/` };
const IDS = { infinity: `${SITE}/#housed-infinity`, goodluck: `${SITE}/#housed-goodluck` };
export const lodgingRef = (key) => ({ '@id': IDS[key] });
// The sales line and when it is answered: 9 am to 10 pm IST, written as local time (Shashi 24 Nov 2026, corrections log; test/web-phone-hours.test.mjs). On the Organization and both PG entities (29 Nov 2026).
export const SALES_CONTACT = { '@type': 'ContactPoint', contactType: 'sales', telephone: PHONE_E164,
  hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '09:00', closes: '22:00' } };

// What is specific to each PG; everything else (name, url, phone, pin, image, map) is read from the shared data files.
// name is the Google listing name exactly (places[key].gbp); alternateName is the earlier site name, so both resolve to the one entity. Visitors read the short display name in copy.
// areaServed (23 Nov 2026): the locality each PG's own page states, as a Place with its Wikidata and Wikipedia entries, plus the street or colony its Config address names
// (Tulaja Bhawani Nagar, Mhada Colony). Wikidata Q6400523 "Kharadi" (neighbourhood, Pune) and Q36123 "Viman Nagar" (neighbourhood), both looked up and the label and coordinates
// checked against the PG's pin on 23 Nov 2026. No further neighbourhood is named: Config and the pages state none.
const PUNE = { '@type': 'City', name: 'Pune' };
const AREA = {
  infinity: [
    { '@type': 'Place', name: 'Kharadi', containedInPlace: PUNE, sameAs: ['https://www.wikidata.org/wiki/Q6400523', 'https://en.wikipedia.org/wiki/Kharadi'] },
    { '@type': 'Place', name: 'Tulaja Bhawani Nagar, Kharadi', containedInPlace: PUNE },
  ],
  goodluck: [
    { '@type': 'Place', name: 'Viman Nagar', containedInPlace: PUNE, sameAs: ['https://www.wikidata.org/wiki/Q36123', 'https://en.wikipedia.org/wiki/Vimannagar'] },
    { '@type': 'Place', name: 'Mhada Colony, Viman Nagar', containedInPlace: PUNE },
  ],
};
const ALTERNATE = SHORT; // the short names the copy uses (names.js); "Housed Goodluck" is retired (22 Nov 2026)

const FACTS = {
  infinity: {
    description: 'Paying guest accommodation in Kharadi, Pune with Single AC and Double Sharing AC rooms and 300 Mbps Airtel Fiber WiFi.',
    priceRange: '₹10,000 to ₹17,000',
    streetAddress: 'Pune - Nagar Rd, near Chandan Marbles, Tulaja Bhawani Nagar, Kharadi', // exactly as on the Business Profile (AI-74, 15 Nov 2026)
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'Free WiFi (300 Mbps Airtel Fiber)', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Air-conditioned rooms', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Attached washroom in every room', value: true },
    ],
    makesOffer: [
      ['Single AC room', '17000', 'per month'],
      ['Double Sharing AC room, per person', '10000', 'per month'],
    ].map(([name, price, per]) => ({
      '@type': 'Offer', name, description: `${name}: ₹${Number(price).toLocaleString('en-IN')} ${per}, meals included`,
      priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'INR', unitText: 'MONTH' },
    })),
    // The map link and the old second share link (nxQCnB...) resolve to the same Google listing (kgmid /g/11yskvlcy5, checked 10 Oct 2026); one link is kept.
  },
  goodluck: {
    description: 'Female-only paying guest accommodation in Viman Nagar, Pune with meals included (pure veg, cooked in our own kitchen), biometric entry, 24x7 CCTV and a guard on duty.',
    priceRange: '₹11,500+',
    streetAddress: 'Ganga Nebula, B4, Mhada Colony, Viman Nagar',
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'Pure veg meals, cooked in our own kitchen, included', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Security: boom barrier, biometric entry, 24x7 CCTV, guard on duty', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'WiFi included', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Attached washroom in every room', value: true },
    ],
  },
};

/** The full LodgingBusiness of one PG. Emitted on that PG's own property page and on the home page (same @id, same content); every other page uses lodgingRef. */
export const lodging = (key, { without } = {}) => {
  // without: a word to leave out of this page's copy of the offer (Infinity's Single non-AC on /pg-in-kharadi); omitted, the shared content, the same everywhere.
  const p = places[key], { origin } = commute[key];
  const f0 = FACTS[key];
  const f = without ? { ...f0, description: f0.description.replace('Single AC, Single non-AC and Double Sharing AC rooms', 'Single AC and Double Sharing AC rooms'), makesOffer: f0.makesOffer?.filter((o) => !o.name.includes(without)) } : f0;
  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    '@id': IDS[key],
    name: p.gbp,
    alternateName: ALTERNATE[key],
    url: `${SITE}${p.page}`,
    description: f.description,
    telephone: PHONE_E164,
    contactPoint: SALES_CONTACT,
    priceRange: f.priceRange,
    image: `${SITE}/img/g/${key}/${gallery[key][0].id}-1200.webp`,
    address: { '@type': 'PostalAddress', streetAddress: f.streetAddress, addressLocality: 'Pune', addressRegion: 'Maharashtra', postalCode: '411014', addressCountry: 'IN' },
    geo: { '@type': 'GeoCoordinates', latitude: origin.lat, longitude: origin.lng },
    hasMap: p.maps,
    areaServed: AREA[key],
    // Goodluck 09:00-22:00 (operator, 29 Nov 2026). Infinity 24 hours (operator, 26 Oct 2026: its Business Profile read open 24 hours).
    openingHours: key === 'goodluck' ? 'Mo-Su 09:00-22:00' : 'Mo-Su 00:00-24:00',
    amenityFeature: f.amenityFeature,
    ...(f.makesOffer ? { makesOffer: f.makesOffer } : {}),
    parentOrganization: PARENT,
    sameAs: [p.maps, ...APP_STORES],
  };
};

/** A page's FAQPage, built from the list the page renders; `about` names the PG(s) it is about, by reference. */
export const faqPage = (faqs, about = []) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  ...(about.length ? { about: about.map(lodgingRef) } : {}),
});

/** Question lists joined in order, one entry per question (case and spacing ignored): the first one wins, so the quick answers lead and are never repeated. */
export const dedupeFaqs = (...lists) => {
  const seen = new Set();
  return lists.flat().filter((f) => { const k = f.q.trim().toLowerCase().replace(/\s+/g, ' '); return seen.has(k) ? false : (seen.add(k), true); });
};

/** `second` with every question that `first` also asks (same words, case and spacing ignored) prefixed, so no question name repeats on a page that shows both PGs
 *  (home, /faq): the two PGs word twelve questions alike and answer them differently, and both answers stay visible. */
export const prefixRepeats = (first, second, prefix) => {
  const key = (f) => f.q.trim().toLowerCase().replace(/\s+/g, ' ');
  const seen = new Set(first.map(key));
  return second.map((f) => (seen.has(key(f)) ? { ...f, q: `${prefix}${f.q}` } : f));
};

/** AI-74 (15 Nov 2026): a page's JSON-LD references only ids it defines. Reference-only entries ({ '@id' }) in `subOrganization` and `about` whose id no node on the page defines in full
 *  are dropped, and the key goes with its last entry. The Organization names the PGs defined on that page; /faq and the guide, which define neither, carry no reference. */
export const resolveRefs = (blocks) => {
  const nodes = blocks.flatMap((b) => b['@graph'] ?? [b]);
  const defined = new Set(nodes.filter((n) => n['@id'] && Object.keys(n).some((k) => k !== '@id' && k !== '@context')).map((n) => n['@id']));
  const isRef = (x) => x && typeof x === 'object' && Object.keys(x).length === 1 && x['@id'];
  const fix = (n) => {
    const out = { ...n };
    for (const k of ['subOrganization', 'about']) {
      if (!Array.isArray(out[k])) continue;
      const kept = out[k].filter((x) => !isRef(x) || defined.has(x['@id']));
      if (kept.length) out[k] = kept; else delete out[k];
    }
    return out;
  };
  return blocks.map((b) => (b['@graph'] ? { ...b, '@graph': b['@graph'].map(fix) } : fix(b)));
};

/** One JSON-LD block holding several nodes as one @graph (the property pages: the LodgingBusiness and the FAQPage). */
export const inGraph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes.map(({ '@context': _, ...n }) => n) });
