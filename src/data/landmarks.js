// Landmark pages: one per property, written from facts already on the property page plus road distances measured from the
// listing pins on Google Maps (the pins are in mktg/rank/config.json). Drive times are the ones the property page gives.
import { kharadiFaqs, vimanFaqs, parentFaqs } from './faqs.js';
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
    title: 'PG near EON IT Park, Kharadi: 6 min by drive | Housed Infinity',
    description: 'PG for working professionals 6 min by drive from EON IT Park, Kharadi: about 2.3 km by road, the route, nearby offices, prices, meals included.',
    h1: 'PG near EON IT Park, Kharadi',
    waText: 'Hi, I am enquiring about Housed Infinity near EON IT Park. Please share availability.',
    summary: 'Housed Infinity is a PG for working professionals in Tulja Bhavani Nagar, Kharadi, 6 minutes by drive from EON IT Park. It has Single AC rooms at ₹17,000, Single non-AC rooms at ₹14,000 and Double Sharing AC rooms at ₹10,000 per person, per month, with meals included and electricity on actuals.',
    intro: 'Housed Infinity is a PG for working professionals in Tulja Bhavani Nagar, Kharadi, 6 minutes by drive from EON IT Park. This page gives the distances, the route and the offices around it. Rooms, photos and reviews are on the',
    companies: ['Allianz', 'Axtria', 'Citco', 'CitiusTech', 'Eaton', 'Euronet Worldwide', 'KION India', 'Mphasis', 'SG Analytics', 'Synechron', 'Veradigm', 'Virtusa', 'XPO'],
    nearHead: 'Offices around Kharadi',
    nearNote: 'Zensar, International Tech Park (ITPP) and the Kharadi bypass are in the same part of Kharadi; message us on WhatsApp for the drive time to any of them.',
    distances: [
      { name: 'EON IT Park', km: '2.3', time: '6 min' },
      { name: 'WTC Kharadi', km: '2.0', time: '5 min' },
      { name: 'Gera Commerzone', km: '2.1', time: '5 min' },
    ],
    faqs: [
      { q: 'Is there a PG near EON IT Park?', a: 'Yes. Housed Infinity is a PG for working professionals in Tulja Bhavani Nagar, Kharadi, 6 minutes by drive and about 2.3 km by road from EON IT Park.' },
      { q: 'How far is the PG from EON IT Park, WTC Kharadi and Gera Commerzone?', a: 'By road from the PG: EON IT Park about 2.3 km (6 min by drive), WTC Kharadi about 2.0 km (5 min) and Gera Commerzone about 2.1 km (5 min).' },
      { q: 'Which companies are in EON IT Park and EON Free Zone?', a: 'Companies with offices at EON IT Park and EON Free Zone in Kharadi include Allianz, Axtria, Citco, CitiusTech, Eaton, Euronet Worldwide, KION India, Mphasis, SG Analytics, Synechron, Veradigm, Virtusa and XPO. The list is not complete.' },
      { q: 'Which other offices are near the PG?', a: 'By drive: BNY Mellon 4 min, Barclays 6 min, Synechron 7 min and ZS Associates 5 min. Zensar, ITPP and the Kharadi bypass are in the same part of Kharadi; message us on WhatsApp for the drive time.' },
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
    title: 'Girls PG near Symbiosis, Viman Nagar: 3 min by drive | Housed Goodluck',
    description: 'Girls-only PG 3 min by drive from Symbiosis SCMS in Viman Nagar, about 0.9 km by road: the route, Phoenix Marketcity and the airport nearby, prices, meals included.',
    h1: 'Girls PG near Symbiosis, Viman Nagar',
    waText: 'Hi, I am enquiring about Goodluck Girls PG near Symbiosis. Please share availability.',
    summary: 'Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, 3 minutes by drive from Symbiosis SCMS. It has Triple sharing at ₹11,500, Double sharing from ₹15,000 and Single from ₹22,000 per month, with breakfast and dinner included and electricity on actuals.',
    trust,
    parentFaqs,
    intro: 'Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, 3 minutes by drive from Symbiosis SCMS. This page gives the distances, the route and what is nearby. Rooms, photos and reviews are on the',
    nearHead: 'Around Viman Nagar',
    nearNote: 'Panchshil Tech Park is an office park, Phoenix Marketcity a mall, and the airport is Pune International Airport at Lohegaon.',
    distances: [
      { name: 'Symbiosis SCMS', km: '0.9', time: '3 min' },
      { name: 'Phoenix Marketcity', km: '1.4', time: '7 min' },
      { name: 'Pune airport', km: '1.8', time: '7 min' },
    ],
    faqs: [
      { q: 'Is there a girls PG near Symbiosis in Viman Nagar?', a: 'Yes. Housed Goodluck is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, 3 minutes by drive and about 0.9 km by road from Symbiosis SCMS.' },
      { q: 'How far is the PG from Symbiosis SCMS?', a: 'About 0.9 km by road, 3 min by drive.' },
      { q: 'What else is near the PG?', a: 'By drive: Panchshil Tech Park 5 min, Phoenix Marketcity 7 min and the airport 7 min. By road from the PG, Phoenix Marketcity is about 1.4 km and the airport about 1.8 km.' },
      { q: 'What does the girls PG near Symbiosis cost?', a: answer(vimanFaqs, 'What does a girls PG') },
      { q: 'Is food included?', a: 'Yes. Breakfast and dinner, home-cooked vegetarian, are included.' },
      { q: 'Is this PG only for girls?', a: answer(vimanFaqs, 'Is this PG only for girls') },
      { q: 'Who stays at Housed Goodluck?', a: answer(vimanFaqs, 'Who stays') },
      { q: 'How do I book or visit?', a: 'Message us on WhatsApp or call 080005 80800, or use the WhatsApp form on the Girls PG in Viman Nagar page: add your name and your move-in and visit dates, and it opens WhatsApp with your message ready to send.' },
    ],
  },
};
