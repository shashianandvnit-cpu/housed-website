// Landmark pages: one per property, written from facts already on the property page. Every drive time and distance in the copy comes from
// the commute data in landmarks.js, so the page, the FAQ and the card always agree.
import { kharadiFaqs, vimanFaqs, parentFaqs } from './faqs.js';
import { placeOf, km, driveNote, faqDrive, commute } from './landmarks.js';
import { offers } from './offers.js';
import { goodluckHead } from './goodluck-title.js';
import { places } from './site.js';
const eon = placeOf('infinity', 'eon-it-park'), wtc = placeOf('infinity', 'wtc-kharadi'), itpp = placeOf('infinity', 'itpp');
const law = placeOf('goodluck', 'symbiosis-law-school'), scmc = placeOf('goodluck', 'symbiosis-scmc');
// The facts the operator confirmed for parents (the curfew and visitor-rule line was taken out on 11 Oct 2026, DC2: not published); shown on the Goodluck landmark page and the Goodluck property page.
export const trust = [
  'Biometric entry',
  'Boom barrier at the gate',
  '24-hour female security guard',
  'In-house pure vegetarian kitchen with Jain options',
  'Wardens fluent in English, Hindi and Marathi',
];
// The EON page's own text, worked out from the commute data so it can never disagree with the card.
const kharadiStops = commute.infinity.places;
const byTime = [...kharadiStops].sort((a, b) => a.min - b.min || a.km - b.km);
const nearest = byTime[0], farthest = byTime.at(-1);
const upTo5 = byTime.filter((p) => p.min <= 5), from6 = byTime.filter((p) => p.min > 5);
const listOf = (a) => { const r = a.map((p) => `${p.name} (${p.min} min, ${km(p)})`); return r.length < 2 ? r.join('') : `${r.slice(0, -1).join(', ')} and ${r.at(-1)}`; };
const rate = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
const answer = (list, start) => list.find((f) => f.q.startsWith(start)).a;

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
    summary: `Housed Infinity is on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi. Of the seven offices and tech parks listed here, the nearest is ${nearest.name} at ${nearest.min} minutes by drive and the farthest is ${farthest.name} at ${farthest.min}.`,
    rooms: false, // this page leads on the commute; rooms and prices are on the PG in Kharadi page, and the price cards at the top carry the figures
    // The line under the commute card, in this page's own words (the property page's card keeps the standard one).
    cardNote: `${driveNote('infinity')} Each distance is by road from the PG, and each row opens directions in Google Maps.`,
    // How far each office is, in the order of the drive time (shown under the commute card).
    bands: {
      heading: 'How far each office is',
      paragraphs: [
        `Up to 5 minutes by drive: ${listOf(upTo5)}.`,
        `${from6[0].min} to ${from6.at(-1).min} minutes by drive: ${listOf(from6)}.`,
        `${nearest.name} is the nearest at ${nearest.min} minutes, and ${farthest.name} the farthest at ${farthest.min} minutes.`,
      ],
    },
    intro: `The PG is on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi. EON IT Park is ${eon.min} minutes away by drive and ${km(eon)} by road, and this page gives the drive time and the distance to seven offices and tech parks, among them ${wtc.long}, Global Business Hub and ITPP. Rooms, photos and reviews are on the`,
    nearNote: 'Zensar and the Kharadi bypass are in the same part of Kharadi; message us on WhatsApp for the drive time to either.',
    faqs: [
      { q: 'Is there a PG near EON IT Park?', a: `Yes. Housed Infinity is a PG for working professionals on Pune Nagar Road, in Tulaja Bhawani Nagar, Kharadi. EON IT Park is ${eon.min} minutes by drive and about ${km(eon)} by road from it.` },
      { q: 'How far is the PG from EON IT Park, WTC Kharadi and ITPP?', a: `By road from the PG: EON IT Park about ${km(eon)} (${eon.min} min by drive), WTC Kharadi about ${km(wtc)} (${wtc.min} min) and ITPP about ${km(itpp)} (${itpp.min} min). ${driveNote('infinity')}` },
      { q: 'Which office is nearest to the PG, and which is the farthest?', a: `${nearest.name} is the nearest at ${nearest.min} minutes by drive and ${km(nearest)} by road. ${farthest.name} is the farthest of the seven listed, at ${farthest.min} minutes and ${km(farthest)}.` },
      { q: 'Which other offices are near the PG?', a: `By drive: ${faqDrive('infinity', ['city-vista', 'panchshil-business-hub', 'global-business-hub', 'gera-commerzone'])}. For Zensar and the Kharadi bypass, message us on WhatsApp for the drive time.` },
      { q: 'Where is the PG?', a: `${places.infinity.address}. Each row of the commute list opens Google Maps directions from the PG.` },
      { q: 'What does the PG near EON IT Park cost?', a: `A Single AC room is ${rate('Single AC')} a month, a Single non-AC room ${rate('Single non-AC')} and a Double Sharing AC room ${rate('Double AC')} per person, with meals included and electricity on actuals.` },
      { q: 'Are meals included?', a: 'Yes. Breakfast and dinner, home-cooked vegetarian, are included in the rent.' },
      { q: 'Who is this PG for?', a: 'Working professionals. The PG is open to all of them.' },
      { q: 'How do I book or visit?', a: 'To book or visit, fill in the WhatsApp form on this page with your name and your move-in and visit dates: it opens WhatsApp with your message ready to send. Or send a WhatsApp message or call 080005 80800.' },
    ],
  },
  // Draft (noindex, not yet linked from nav, home or the property page; not in the sitemap-promoted catalogs): GE5's two next-highest-volume
  // Kharadi landmark phrasings after EON IT Park that are not yet pages (BU/reports/ge5_keyword_volumes_2026-10-11.md section 4 row 9 and section 6 row 37).
  'wtc-kharadi': {
    key: 'infinity',
    path: '/pg-near-wtc-kharadi',
    parent: '/pg-in-kharadi',
    parentLabel: 'PG in Kharadi',
    short: 'PG near WTC Kharadi',
    noindex: true,
    title: `PG near WTC Kharadi: ${wtc.min} min by drive | Housed`,
    description: `PG for working professionals ${wtc.min} min by drive from World Trade Center (WTC) Kharadi, with drive times to seven offices and tech parks, pure veg meals included.`,
    h1: 'PG near WTC Kharadi',
    waText: 'Hi, I am enquiring about Housed Infinity near WTC Kharadi. Please share availability.',
    summary: `Housed Infinity is on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi. Of the seven offices and tech parks listed here, the nearest is ${nearest.name} at ${nearest.min} minutes by drive and the farthest is ${farthest.name} at ${farthest.min}.`,
    rooms: false,
    cardNote: `${driveNote('infinity')} Each distance is by road from the PG, and each row opens directions in Google Maps.`,
    bands: {
      heading: 'How far each office is',
      paragraphs: [
        `Up to 5 minutes by drive: ${listOf(upTo5)}.`,
        `${from6[0].min} to ${from6.at(-1).min} minutes by drive: ${listOf(from6)}.`,
        `${nearest.name} is the nearest at ${nearest.min} minutes, and ${farthest.name} the farthest at ${farthest.min} minutes.`,
      ],
    },
    intro: `The PG is on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi. World Trade Center (WTC) Kharadi is ${wtc.min} minutes away by drive and ${km(wtc)} by road, and this page gives the drive time and the distance to seven offices and tech parks, among them EON IT Park, Global Business Hub and ITPP. Rooms, photos and reviews are on the`,
    nearNote: 'Zensar and the Kharadi bypass are in the same part of Kharadi; message us on WhatsApp for the drive time to either.',
    faqs: [
      { q: 'Is there a PG near WTC Kharadi?', a: `Yes. Housed Infinity is a PG for working professionals on Pune Nagar Road, in Tulaja Bhawani Nagar, Kharadi. World Trade Center (WTC) Kharadi is ${wtc.min} minutes by drive and about ${km(wtc)} by road from it.` },
      { q: 'How far is the PG from WTC Kharadi, EON IT Park and ITPP?', a: `By road from the PG: WTC Kharadi about ${km(wtc)} (${wtc.min} min by drive), EON IT Park about ${km(eon)} (${eon.min} min) and ITPP about ${km(itpp)} (${itpp.min} min). ${driveNote('infinity')}` },
      { q: 'Which office is nearest to the PG, and which is the farthest?', a: `${nearest.name} is the nearest at ${nearest.min} minutes by drive and ${km(nearest)} by road. ${farthest.name} is the farthest of the seven listed, at ${farthest.min} minutes and ${km(farthest)}.` },
      { q: 'Which other offices are near the PG?', a: `By drive: ${faqDrive('infinity', ['city-vista', 'panchshil-business-hub', 'global-business-hub', 'gera-commerzone'])}. For Zensar and the Kharadi bypass, message us on WhatsApp for the drive time.` },
      { q: 'Where is the PG?', a: `${places.infinity.address}. Each row of the commute list opens Google Maps directions from the PG.` },
      { q: 'What does the PG near WTC Kharadi cost?', a: `A Single AC room is ${rate('Single AC')} a month, a Single non-AC room ${rate('Single non-AC')} and a Double Sharing AC room ${rate('Double AC')} per person, with meals included and electricity on actuals.` },
      { q: 'Are meals included?', a: 'Yes. Breakfast and dinner, home-cooked vegetarian, are included in the rent.' },
      { q: 'Who is this PG for?', a: 'Working professionals. The PG is open to all of them.' },
      { q: 'How do I book or visit?', a: 'To book or visit, fill in the WhatsApp form on this page with your name and your move-in and visit dates: it opens WhatsApp with your message ready to send. Or send a WhatsApp message or call 080005 80800.' },
    ],
  },
  // Zensar has no confirmed row in src/data/sources/Infinity_nearby_offices_2026-10-09.csv (the CSV's only Zensar-adjacent row is a different
  // company, "Credence Resource Management", on "EPark Zensar Technology Rd Kharadi"; EON's own nearNote already defers Zensar to WhatsApp for
  // the same reason). No drive time is stated for Zensar on this page: every figure below is UNVERIFIED and flagged in the copy, never invented.
  'zensar-kharadi': {
    key: 'infinity',
    path: '/pg-near-zensar-kharadi',
    parent: '/pg-in-kharadi',
    parentLabel: 'PG in Kharadi',
    short: 'PG near Zensar, Kharadi',
    noindex: true,
    title: 'PG near Zensar, Kharadi | Housed',
    description: 'PG for working professionals near Zensar in Kharadi (the drive time to Zensar is UNVERIFIED; ask on WhatsApp), with confirmed drive times to EON IT Park, WTC Kharadi and five more offices, pure veg meals included.',
    h1: 'PG near Zensar, Kharadi',
    waText: 'Hi, I am enquiring about Housed Infinity near Zensar. Please share availability.',
    summary: `Housed Infinity is on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi, the same part of Kharadi as Zensar. The drive time from the PG to Zensar is UNVERIFIED: message us on WhatsApp and we will confirm it. Of the seven offices and tech parks with a confirmed drive time, the nearest is ${nearest.name} at ${nearest.min} minutes by drive and the farthest is ${farthest.name} at ${farthest.min}.`,
    rooms: false,
    cardNote: `${driveNote('infinity')} Each distance is by road from the PG, and each row opens directions in Google Maps. Zensar is not on this list: its drive time is UNVERIFIED.`,
    bands: {
      heading: 'How far each confirmed office is',
      paragraphs: [
        `Up to 5 minutes by drive: ${listOf(upTo5)}.`,
        `${from6[0].min} to ${from6.at(-1).min} minutes by drive: ${listOf(from6)}.`,
        `${nearest.name} is the nearest at ${nearest.min} minutes, and ${farthest.name} the farthest at ${farthest.min} minutes.`,
      ],
    },
    intro: `The PG is on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi, the same part of Kharadi as Zensar. The drive time from the PG to Zensar is UNVERIFIED — message us on WhatsApp and we will confirm it. This page gives the confirmed drive time and distance to seven other offices and tech parks, among them EON IT Park, ${wtc.long} and ITPP. Rooms, photos and reviews are on the`,
    nearNote: 'The Kharadi bypass is in the same part of Kharadi; message us on WhatsApp for the drive time.',
    faqs: [
      { q: 'Is there a PG near Zensar in Kharadi?', a: 'Yes. Housed Infinity is a PG for working professionals on Pune Nagar Road, in Tulaja Bhawani Nagar, Kharadi, the same part of Kharadi as Zensar. The exact drive time from the PG to Zensar is UNVERIFIED: message us on WhatsApp and we will confirm it.' },
      { q: 'How far is the PG from EON IT Park, WTC Kharadi and ITPP?', a: `By road from the PG: EON IT Park about ${km(eon)} (${eon.min} min by drive), WTC Kharadi about ${km(wtc)} (${wtc.min} min) and ITPP about ${km(itpp)} (${itpp.min} min). ${driveNote('infinity')}` },
      { q: 'Which office is nearest to the PG, and which is the farthest, of the confirmed distances?', a: `${nearest.name} is the nearest at ${nearest.min} minutes by drive and ${km(nearest)} by road. ${farthest.name} is the farthest of the seven with a confirmed distance, at ${farthest.min} minutes and ${km(farthest)}.` },
      { q: 'Which other offices are near the PG?', a: `By drive: ${faqDrive('infinity', ['city-vista', 'panchshil-business-hub', 'global-business-hub', 'gera-commerzone'])}. For the Kharadi bypass, message us on WhatsApp for the drive time.` },
      { q: 'Where is the PG?', a: `${places.infinity.address}. Each row of the commute list opens Google Maps directions from the PG.` },
      { q: 'What does the PG near Zensar cost?', a: `A Single AC room is ${rate('Single AC')} a month, a Single non-AC room ${rate('Single non-AC')} and a Double Sharing AC room ${rate('Double AC')} per person, with meals included and electricity on actuals.` },
      { q: 'Are meals included?', a: 'Yes. Breakfast and dinner, home-cooked vegetarian, are included in the rent.' },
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
