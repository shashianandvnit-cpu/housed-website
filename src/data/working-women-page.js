// /working-women-pg-viman-nagar: who Housed Goodluck is for, safety and visitors, meals, rent, the Viman Nagar tech-park commute and an FAQ. Same shape as ac-page.js. Every sentence
// restates a fact already published on the Goodluck page, the FAQ, the rules or the commute card; prices and drive times are READ from offers.js, landmarks.js and faqs.js, never retyped.
// Not stated, because the site does not publish it: the curfew time, the number of rooms, the age of residents, any claim about other PGs. (Drafted 8 Oct on branch goodluck-1, built 8 Oct.)
import { placeOf, faqDrive, driveNote, commute } from './landmarks.js';
import { offers } from './offers.js';
import { goodluckHead } from './goodluck-title.js';
import { vimanFaqs } from './faqs.js';
import { places, SITE, PHONE_E164 } from './site.js';

const TECH = ['poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub', 'panchshil-business-park-tower-b'];
const sky = placeOf('goodluck', 'sky-one-corporate-park');
const wf = placeOf('goodluck', 'weikfield-it-citi-info-park');
const law = placeOf('goodluck', 'symbiosis-law-school');
const triple = offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v;
const dbl = offers.goodluck.rows.find((r) => r.k === 'Double from').v;
const single = offers.goodluck.rows.find((r) => r.k === 'Single from').v;
const vfaq = (start) => {
  const f = vimanFaqs.find((x) => x.q.startsWith(start));
  if (!f) throw new Error(`working-women-page: Goodluck FAQ not found: ${start}`);
  return { q: f.q, a: f.a };
};

export const workingWomenPage = {
  key: 'goodluck',
  path: '/working-women-pg-viman-nagar',
  url: `${SITE}/working-women-pg-viman-nagar`,
  parent: '/girls-pg-in-viman-nagar',
  parentLabel: 'Girls PG in Viman Nagar',
  short: 'Working women PG in Viman Nagar',
  title: 'Working Women PG in Viman Nagar: Pure Veg, Jain | Housed',
  description: `Working women PG in Viman Nagar, girls only: pure veg kitchen with Jain options, breakfast and dinner included, ${sky.min} min by drive from Sky One Corporate Park.`,
  h1: 'Working Women PG in Viman Nagar',
  h1Tag: ', pure veg',
  h1Sub: goodluckHead.h1Sub,
  h1Wide: ', girls only',
  intro: `Housed Goodluck is a girls-only PG in Viman Nagar for working women and Symbiosis students; residents are 100% female. Triple sharing is ${triple} a month, Double sharing starts from ${dbl} and Single from ${single}, with breakfast and dinner included and electricity on actuals. By drive, Sky One Corporate Park is ${sky.min} min away and Weikfield IT Citi Info Park ${wf.min} min.`,
  waText: 'Hi Housed Goodluck, I am looking for a PG in Viman Nagar for a working woman',
  whom: {
    heading: 'Who it is for',
    items: [
      { t: 'Housed Goodluck is 100% female only. No males, no co-ed. Working women and Symbiosis students stay here.' },
      { t: `The rent covers breakfast and dinner, WiFi and daily housekeeping. Triple sharing at ${triple} also covers AC; Double and Single have AC in select rooms.` },
      { t: 'The kitchen is in-house and pure vegetarian, with Jain options.' },
    ],
  },
  safety: {
    heading: 'Safety and visitors',
    items: [
      { t: 'Entry is by biometric, there is a boom barrier at the gate, CCTV runs 24/7, and a female security guard is on duty 24 hours.' },
      { t: 'Visitors, including family, are received in the common area only; no males in the living areas.', link: ['/rules', 'House rules'] },
      { t: 'There is a night curfew, with visitor rules approved by parents.', link: ['/rules', 'House rules'] },
    ],
  },
  meals: {
    heading: 'Home-cooked vegetarian meals, included',
    text: 'Breakfast and dinner are included in the rent: home-cooked vegetarian from the in-house kitchen, with Jain options. Breakfast is 7:30 to 9:00 am and dinner is 7:30 to 9:30 pm.',
  },
  commuteLead: `By drive from the PG: ${faqDrive('goodluck', TECH)}. ${driveNote('goodluck')}`,
  rent: { heading: `Rent, per month`, rows: offers.goodluck.rows, note: offers.goodluck.note, terms: offers.goodluck.terms },
  faqs: [
    vfaq('Who stays at Housed Goodluck'),
    vfaq('Is this PG only for girls'),
    vfaq('Is the PG safe for my daughter'),
    vfaq('Is there a curfew'),
    vfaq('What food is served'),
    vfaq('What does a girls PG in Viman Nagar cost'),
    vfaq('What is included in the rent'),
    vfaq('Is electricity charged separately'),
    { q: 'How far is the PG from the Viman Nagar tech parks?', a: `By drive: ${faqDrive('goodluck', TECH)}. ${driveNote('goodluck')}` },
    vfaq('What is the security deposit'),
    vfaq('Is there a lock-in period'),
    vfaq('How do I book or visit'),
  ],
  summary: `Housed Goodluck is a girls-only PG for working women and Symbiosis students at Ganga Nebula, Mhada Colony, Viman Nagar, Pune ${places.goodluck.address.slice(-6)}. Triple sharing is ${triple}, Double sharing from ${dbl} and Single from ${single} per month, with breakfast and dinner included (home-cooked vegetarian). Sky One Corporate Park is ${sky.min} minutes by drive and Symbiosis Law School ${law.min}.`,
};

/** Place structured data, same facts as the Goodluck page's own schema. */
export const workingWomenPlaceSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Place',
  '@id': `${workingWomenPage.url}#place`,
  name: places.goodluck.name,
  url: workingWomenPage.url,
  description: workingWomenPage.description,
  telephone: PHONE_E164,
  address: { '@type': 'PostalAddress', streetAddress: 'Ganga Nebula, B4, Mhada Colony, Viman Nagar', addressLocality: 'Pune', addressRegion: 'Maharashtra', postalCode: '411014', addressCountry: 'IN' },
  geo: { '@type': 'GeoCoordinates', latitude: commute.goodluck.origin.lat, longitude: commute.goodluck.origin.lng },
  hasMap: places.goodluck.maps,
  containedInPlace: { '@type': 'City', name: 'Pune' },
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Girls only (100% female)', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Home-cooked vegetarian meals included', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Security: boom barrier, biometric entry, 24/7 CCTV, guard on duty', value: true },
  ],
  sameAs: [places.goodluck.maps],
});
