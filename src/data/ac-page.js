// /ac-pg-in-kharadi: what AC means at Housed Infinity, which room is for whom, meals, the EON commute and an FAQ. Every sentence restates a fact that is
// already published on the Kharadi page, the FAQ, the Terms or the House rules; the prices and drive times are read from offers.js and landmarks.js.
import { placeOf, faqDrive, driveNote, commute } from './landmarks.js';
import { offers } from './offers.js';
import { kharadiFaqs } from './faqs.js';
import { places, SITE } from './site.js';

const eon = placeOf('infinity', 'eon-it-park');
const price = (name) => offers.infinity.priceCards.find((c) => c.l === name).v;
const singleAc = price('Single AC'), doubleAc = price('Double AC'), singleNon = price('Single non-AC');
const kfaq = (q) => {
  const f = kharadiFaqs.find((x) => x.q === q);
  if (!f) throw new Error(`ac-page: Kharadi FAQ not found: ${q}`);
  return { q: f.q, a: f.a };
};

export const acPage = {
  key: 'infinity',
  path: '/ac-pg-in-kharadi',
  url: `${SITE}/ac-pg-in-kharadi`,
  parent: '/pg-in-kharadi',
  parentLabel: 'PG in Kharadi',
  short: 'AC PG in Kharadi',
  title: `AC PG in Kharadi near EON IT Park: Single AC ${singleAc}, Double AC ${doubleAc} | Housed Infinity`,
  description: `AC PG in Kharadi with pure vegetarian meals: Single AC room ${singleAc} and Double Sharing AC room ${doubleAc} per person per month at Housed Infinity, ${eon.min} min by drive from EON IT Park.`,
  h1: 'AC PG in Kharadi near EON IT Park',
  intro: `Housed Infinity has two AC rooms: Single AC at ${singleAc} a month and Double Sharing AC at ${doubleAc} per person a month, with meals included. It is a PG for working professionals in Tulaja Bhawani Nagar, Kharadi, ${eon.min} minutes by drive from EON IT Park.`,
  waText: 'Hi Housed Infinity, I am looking for an AC room in Kharadi',
  // What AC means here: each line carries the page it comes from.
  meaning: {
    heading: 'What AC means here',
    items: [
      { t: `The Single AC room and the Double Sharing AC room are air-conditioned. The Single non-AC room, at ${singleNon} a month, is not.` },
      { t: 'The rent includes AC in the AC rooms, with breakfast and dinner, WiFi, daily housekeeping, maintenance, and biometric entry, 24/7 CCTV and a security guard.' },
      { t: 'Electricity is billed separately, on actuals. Meter readings are taken by the 28th of each month and the charge is split between residents by how long each stayed.', link: ['/terms', 'Terms'] },
      { t: 'The PG has 100% power backup. When power runs on generator backup, use of ACs, geysers, washing machines and lifts is restricted, and management may switch them off temporarily to save backup power.', link: ['/rules', 'House rules'] },
      { t: 'When you leave the room, switch off lights, fans and all appliances, including the AC.', link: ['/rules', 'House rules'] },
    ],
  },
  whom: {
    heading: 'Which room is for whom',
    rows: [
      { k: 'Single AC room', v: singleAc, t: 'A private room with AC and no roommates, for a working professional who wants a private single room.' },
      { k: 'Double Sharing AC room', v: `${doubleAc} per person`, t: 'A room with AC for 2 people only, priced per person.' },
      { k: 'Single non-AC room', v: singleNon, t: 'A private room without AC and with no roommates.' },
    ],
    note: 'Housed Infinity is open to all working professionals. Meals are included in all three.',
  },
  meals: {
    heading: 'Pure vegetarian meals, included',
    text: 'Breakfast and dinner are included in the rent. They are 100% pure vegetarian and home-cooked, made in-house daily, with no eggs and no meat. Breakfast is 7:30 to 9:00 am and dinner is 7:30 to 9:30 pm.',
  },
  commuteLead: `By drive from the PG: ${faqDrive('infinity')}.`,
  faqs: [
    { q: 'How much is an AC room at Housed Infinity in Kharadi?', a: `A Single AC room is ${singleAc} per month and a Double Sharing AC room is ${doubleAc} per person per month. Meals are included in both. Electricity is charged on actuals.` },
    kfaq('Are the rooms in Kharadi air-conditioned?'),
    { q: 'Is AC included in the rent, or charged extra?', a: 'The rent includes AC in the AC rooms, with breakfast and dinner, WiFi, daily housekeeping, maintenance and security. Electricity is charged separately, on actuals.' },
    { q: 'Does the AC run when the power goes?', a: 'The PG has 100% power backup. When power runs on generator backup, use of ACs, geysers, washing machines and lifts is restricted, and management may switch them off temporarily to save backup power.' },
    { q: 'Who is the Double Sharing AC room for?', a: `It is for 2 people only, at ${doubleAc} per person per month. Housed Infinity is open to all working professionals.` },
    { q: 'Is the food vegetarian?', a: kfaq('Is the food vegetarian?').a },
    { q: 'How far is the PG from EON IT Park?', a: `By drive: ${faqDrive('infinity')}. ${driveNote('infinity')}` },
    kfaq('How do I book or visit?'),
  ],
  summary: `Housed Infinity is a PG for working professionals in Tulja Bhavani Nagar, Kharadi, ${eon.min} minutes by drive from EON IT Park. It has Single AC rooms at ${singleAc}, Single non-AC rooms at ${singleNon} and Double Sharing AC rooms at ${doubleAc} per person, per month, with meals included and electricity on actuals.`,
};

/** Place structured data for the page; geo is the PG's own pin, the one the commute card measures from. */
export const acPlaceSchema = () => {
  const { origin } = commute.infinity, p = places.infinity;
  return {
    '@context': 'https://schema.org',
    '@type': 'Place',
    '@id': `${acPage.url}#place`,
    name: p.name,
    url: acPage.url,
    description: acPage.description,
    telephone: '+91-80005-80800',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Pune Nagar Rd, near Chandan Marbles, Tulaja Bhawani Nagar, Kharadi',
      addressLocality: 'Pune', addressRegion: 'Maharashtra', postalCode: '411014', addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: origin.lat, longitude: origin.lng },
    hasMap: p.maps,
    containedInPlace: { '@type': 'City', name: 'Pune' },
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'Air-conditioned rooms (Single AC and Double Sharing AC)', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Pure vegetarian meals included (breakfast and dinner)', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Free WiFi (300 Mbps Airtel Fiber)', value: true },
      { '@type': 'LocationFeatureSpecification', name: '100% power backup', value: true },
    ],
    sameAs: [p.maps],
  };
};
