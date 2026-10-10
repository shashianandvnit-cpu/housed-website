// Landmark pages: one per property, written from facts already on the property page. Every drive time and distance in the copy comes from
// the commute data in landmarks.js, so the page, the FAQ and the card always agree.
import { kharadiFaqs, vimanFaqs, parentFaqs } from './faqs.js';
import { placeOf, km, driveNote, faqDrive } from './landmarks.js';
import { offers } from './offers.js';
import { goodluckHead } from './goodluck-title.js';
const eon = placeOf('infinity', 'eon-it-park'), wtc = placeOf('infinity', 'wtc-kharadi'), itpp = placeOf('infinity', 'itpp');
const law = placeOf('goodluck', 'symbiosis-law-school'), scmc = placeOf('goodluck', 'symbiosis-scmc');
// The six facts the operator confirmed for parents; shown on the Goodluck landmark page and the Goodluck property page.
export const trust = [
  'Biometric entry',
  'Boom barrier at the gate',
  '24-hour female security guard',
  'In-house pure vegetarian kitchen with Jain options',
  'Wardens fluent in English, Hindi and Marathi',
  'Night curfew with parent-approved visitor rules',
];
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
    summary: `Housed Infinity is a PG for working professionals in Tulja Bhavani Nagar, Kharadi, ${eon.min} minutes by drive from EON IT Park. It has Single AC rooms at ₹17,000, Single non-AC rooms at ₹14,000 and Double Sharing AC rooms at ₹10,000 per person, per month, with meals included and electricity on actuals.`,
    intro: `Housed Infinity is a PG for working professionals in Tulja Bhavani Nagar, Kharadi, ${eon.min} minutes by drive from EON IT Park. This page gives the drive times and distances to seven offices and tech parks around it. Rooms, photos and reviews are on the`,
    companies: ['Allianz', 'Axtria', 'Citco', 'CitiusTech', 'Eaton', 'Euronet Worldwide', 'KION India', 'Mphasis', 'SG Analytics', 'Synechron', 'Veradigm', 'Virtusa', 'XPO'],
    nearNote: 'Zensar and the Kharadi bypass are in the same part of Kharadi; message us on WhatsApp for the drive time to either.',
    faqs: [
      { q: 'Is there a PG near EON IT Park?', a: `Yes. Housed Infinity is a PG for working professionals in Tulja Bhavani Nagar, Kharadi, ${eon.min} minutes by drive and about ${km(eon)} by road from EON IT Park.` },
      { q: 'How far is the PG from EON IT Park, WTC Kharadi and ITPP?', a: `By road from the PG: EON IT Park about ${km(eon)} (${eon.min} min by drive), WTC Kharadi about ${km(wtc)} (${wtc.min} min) and ITPP about ${km(itpp)} (${itpp.min} min). ${driveNote('infinity')}` },
      { q: 'Which companies are in EON IT Park and EON Free Zone?', a: 'Companies with offices at EON IT Park and EON Free Zone in Kharadi include Allianz, Axtria, Citco, CitiusTech, Eaton, Euronet Worldwide, KION India, Mphasis, SG Analytics, Synechron, Veradigm, Virtusa and XPO. The list is not complete.' },
      { q: 'Which other offices are near the PG?', a: `By drive: ${faqDrive('infinity', ['city-vista', 'panchshil-business-hub', 'global-business-hub', 'gera-commerzone'])}. Zensar and the Kharadi bypass are in the same part of Kharadi; message us on WhatsApp for the drive time to either.` },
      { q: 'What does the PG near EON IT Park cost?', a: answer(kharadiFaqs, 'What does a PG in Kharadi cost') },
      { q: 'Are meals included?', a: 'Yes. Breakfast and dinner, home-cooked vegetarian, are included in the rent.' },
      { q: 'Who can stay at this PG?', a: answer(kharadiFaqs, 'Who can stay') },
      { q: 'How do I book or visit?', a: 'Message us on WhatsApp or call 080005 80800, or use the WhatsApp form on the PG in Kharadi page: add your name and your move-in and visit dates, and it opens WhatsApp with your message ready to send.' },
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
    waText: 'Hi, I am enquiring about Goodluck Girls PG near Symbiosis. Please share availability.',
    summary: `Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${scmc.min} to ${law.min} minutes by drive from the Symbiosis Centre for Media and Communication and Symbiosis Law School. It has Triple sharing at ₹11,500, Double sharing from ₹15,000 and Single from ₹22,000 per month, with breakfast and dinner included and electricity on actuals.`,
    trust,
    parentFaqs,
    intro: `Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${scmc.min} to ${law.min} minutes by drive from the Symbiosis Centre for Media and Communication and Symbiosis Law School. This page gives the drive times and distances to seven places around it. Rooms, photos and reviews are on the`,
    faqs: [
      { q: 'Is there a girls PG near Symbiosis in Viman Nagar?', a: `Yes. Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${scmc.min} to ${law.min} minutes by drive and ${km(scmc)} to ${km(law)} by road from the Symbiosis Centre for Media and Communication and Symbiosis Law School.` },
      { q: 'How far is the PG from the Symbiosis campuses?', a: `By road from the PG: the Symbiosis Centre for Media and Communication about ${km(scmc)} (${scmc.min} min by drive) and Symbiosis Law School about ${km(law)} (${law.min} min). ${driveNote('goodluck')}` },
      { q: 'What else is near the PG?', a: `By drive: ${faqDrive('goodluck', ['poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub', 'panchshil-business-park-tower-b'])}.` },
      { q: 'What does the girls PG near Symbiosis cost?', a: answer(vimanFaqs, 'What does a girls PG') },
      { q: 'Is food included?', a: 'Yes. Breakfast and dinner, home-cooked vegetarian, are included.' },
      { q: 'Is this PG only for girls?', a: answer(vimanFaqs, 'Is this PG only for girls') },
      { q: 'Who stays at Housed Goodluck?', a: answer(vimanFaqs, 'Who stays') },
      { q: 'How do I book or visit?', a: 'Message us on WhatsApp or call 080005 80800, or use the WhatsApp form on the Girls PG in Viman Nagar page: add your name and your move-in and visit dates, and it opens WhatsApp with your message ready to send.' },
    ],
  },
};
