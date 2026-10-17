// Landmark pages: one per property, written from facts already on the property page. Every drive time and distance in the copy comes from
// the commute data in landmarks.js, so the page, the FAQ and the card always agree.
import { kharadiFaqs, vimanFaqs, parentFaqs } from './faqs.js';
import { placeOf, km, driveNote, faqDrive, kharadiDistance, kharadiNear, kharadiFar } from './landmarks.js';
import { offers } from './offers.js';
import { goodluckHead } from './goodluck-title.js';
import { places } from './site.js';
const eon = placeOf('infinity', 'eon-it-park');
const law = placeOf('goodluck', 'symbiosis-law-school'), scmc = placeOf('goodluck', 'symbiosis-scmc');
// The facts the operator confirmed for parents (the curfew and visitor-rule line was taken out on 11 Oct 2026, DC2: not published); shown on the Goodluck landmark page and the Goodluck property page.
export const trust = [
  'Biometric entry',
  'Boom barrier at the gate',
  '24-hour female security guard',
  'In-house pure vegetarian kitchen with Jain options',
  'Wardens fluent in English, Hindi and Marathi',
];
// The EON page's distance text is kharadiDistance() in landmarks.js, worked out from the commute data so it can never disagree with the card.
const rate = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
const answer = (list, start) => list.find((f) => f.q.startsWith(start)).a;
// The offices within 2 km other than WTC Kharadi (which has its own question above), named and timed from the commute data.
const otherNear = (() => {
  const ps = ['city-vista', 'panchshil-business-hub'].map((id) => placeOf('infinity', id));
  if (ps.some((p) => p.km > 2)) throw new Error('otherNear: a named office is no longer within 2 km');
  const lo = Math.min(...ps.map((p) => p.min)), hi = Math.max(...ps.map((p) => p.min));
  return { names: ps.map((p) => p.name).join(' and '), range: lo === hi ? `${lo} minutes` : `${lo} to ${hi} minutes` };
})();

export const landmarks = {
  infinity: {
    key: 'infinity',
    path: '/pg-near-eon-it-park',
    parent: '/pg-in-kharadi',
    parentLabel: 'PG in Kharadi',
    short: 'PG near EON IT Park',
    title: `PG near EON IT Park, Kharadi: ${eon.min} min by drive | Housed`,
    description: `PG for working professionals ${eon.min} min by drive from EON IT Park, Kharadi, with drive times to seven offices and tech parks, pure veg meals included.`,
    h1: 'PG near EON IT Park, Kharadi',
    waText: 'Hi, I am enquiring about Housed Infinity near EON IT Park. Please share availability.',
    summary: `Housed Infinity is a PG for working professionals on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi, ${eon.min} minutes by drive from EON IT Park.`,
    rooms: false, // this page leads on the commute; rooms and prices are on the PG in Kharadi page, and the price cards at the top carry the figures
    // The line under the commute card, in this page's own words (the property page's card keeps the standard one).
    cardNote: `${driveNote('infinity')} Each distance is by road from the PG, and each row opens directions in Google Maps.`,
    // How far each office is, in the order of the drive time (shown under the commute card).
    bands: {
      heading: 'How far is the PG from EON IT Park and the other offices?',
      paragraphs: [
        `${kharadiNear().list} are each within 2 km of the PG, ${kharadiNear().range} by drive. ${kharadiFar().byDrive}`,
        'The commute card above lists each office with its distance by road, and each row opens directions in Google Maps.',
      ],
    },
    intro: `The PG is on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi. EON IT Park is ${eon.min} minutes away by drive and ${km(eon)} by road, and this page gives the drive time and the distance to seven offices and tech parks. Rooms, photos and reviews are on the`,
    nearNote: 'Zensar and the Kharadi bypass are in the same part of Kharadi; message us on WhatsApp for the drive time to either.',
    faqs: [
      { q: 'Is there a PG near EON IT Park?', a: `Yes. Housed Infinity is a PG for working professionals on Pune Nagar Road, in Tulaja Bhawani Nagar, Kharadi. EON IT Park is ${eon.min} minutes by drive and about ${km(eon)} by road from it.` },
      { q: 'How far is the PG from EON IT Park and WTC Kharadi?', a: `${kharadiDistance()} By road, EON IT Park is about ${km(eon)} from the PG. ${driveNote('infinity')}` },
      { q: 'Which other offices are near the PG?', a: `${otherNear.names} are within 2 km of the PG, ${otherNear.range} by drive. ${kharadiFar().byDrive} For Zensar and the Kharadi bypass, message us on WhatsApp for the drive time.` },
      { q: 'Where is the PG?', a: `${places.infinity.address}. Each row of the commute list opens Google Maps directions from the PG.` },
      { q: 'What does the PG near EON IT Park cost?', a: `A Single AC room is ${rate('Single AC')} a month, a Single non-AC room ${rate('Single non-AC')} and a Double Sharing AC room ${rate('Double Sharing AC')} per person, with meals included and electricity on actuals.` },
      { q: 'Are meals included?', a: 'Yes. Breakfast and dinner, home-cooked vegetarian, are included in the rent, with all three meals on Saturday and Sunday.' },
      { q: 'Who is this PG for?', a: 'Working professionals. The PG is open to all of them.' },
      { q: 'How do I book or visit?', a: 'To book or visit, fill in the WhatsApp form on this page with your name and your move-in and visit dates: it opens WhatsApp with your message ready to send. Or send a WhatsApp message or call 080005 80800.' },
    ],
  },
  goodluck: {
    key: 'goodluck',
    path: '/pg-near-symbiosis-viman-nagar',
    parent: '/girls-pg-in-viman-nagar',
    parentLabel: 'Girls PG in Viman Nagar',
    short: 'PG near Symbiosis, Viman Nagar',
    title: 'Girls PG near Symbiosis, Viman Nagar: Pure Veg, Jain',
    description: `Girls PG ${scmc.min} to ${law.min} min by drive from Symbiosis in Viman Nagar: pure veg kitchen with Jain options, breakfast and dinner included, triple sharing ${offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v}.`,
    h1: 'Girls PG near Symbiosis, Viman Nagar',
    h1Tag: ', pure veg',
    h1Sub: goodluckHead.h1Sub,
    waText: 'Hi, I am enquiring about Housed Goodluck near Symbiosis. Please share availability.',
    roomsHeading: 'What does a girls PG near Symbiosis cost?',
    summary: `Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${scmc.min} to ${law.min} minutes by drive from the Symbiosis Centre for Media and Communication and Symbiosis Law School. It has Triple sharing at ₹11,500, Double sharing from ₹15,000 and Single from ₹22,000 per month, with breakfast and dinner included and electricity on actuals.`,
    trust,
    parentFaqs,
    intro: `Pure veg, cooked in our own kitchen, with Jain options. Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${scmc.min} to ${law.min} minutes by drive from the Symbiosis Centre for Media and Communication and Symbiosis Law School. This page gives the drive times and distances to seven places around it. Rooms, photos and reviews are on the`,
    faqs: [
      { q: 'Is there a girls PG near Symbiosis in Viman Nagar?', a: `Yes. Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${scmc.min} to ${law.min} minutes by drive and ${km(scmc)} to ${km(law)} by road from the Symbiosis Centre for Media and Communication and Symbiosis Law School.` },
      { q: 'How far is the PG from the Symbiosis campuses?', a: `By road from the PG: the Symbiosis Centre for Media and Communication about ${km(scmc)} (${scmc.min} min by drive) and Symbiosis Law School about ${km(law)} (${law.min} min). ${driveNote('goodluck')}` },
      { q: 'What else is near the PG?', a: `By drive: ${faqDrive('goodluck', ['poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub', 'panchshil-business-park-tower-b'])}.` },
      { q: 'What does the girls PG near Symbiosis cost?', a: answer(vimanFaqs, 'What does a girls PG') },
      { q: 'Is food included?', a: 'Yes. Breakfast and dinner, pure veg and cooked in our own kitchen, are included.' },
      { q: 'Is this PG only for girls?', a: answer(vimanFaqs, 'Is this PG only for girls') },
      { q: 'Who stays at Housed Goodluck?', a: answer(vimanFaqs, 'Who stays') },
      { q: 'How do I book or visit?', a: 'Message us on WhatsApp or call 080005 80800, or use the WhatsApp form on this page: add your name and your move-in and visit dates, and it opens WhatsApp with your message ready to send.' },
    ],
  },
};
