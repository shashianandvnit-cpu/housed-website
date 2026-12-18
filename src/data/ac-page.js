// /ac-pg-in-kharadi: what AC means at Housed Infinity PG, which room is for whom, meals, the EON commute and an FAQ. Every sentence restates a fact that is
// already published on the Kharadi page, the FAQ, the Terms or the House rules; the prices and drive times are read from offers.js and landmarks.js.
import { placeOf, km, dist, kharadiDistance, eonIs } from './landmarks.js';
import { offers } from './offers.js';
import { places, SITE } from './site.js';
import { NAME } from './names.js';

const eon = placeOf('infinity', 'eon-it-park');
const price = (name) => offers.infinity.priceCards.find((c) => c.l === name).v;
const singleAc = price('Single AC'), doubleAc = price('Double Sharing AC');
// AI-93 (17 Nov 2026): the first paragraph reads the EON IT Park phase distances from landmarks.js (one decimal, km by road) and the lowest rent (Double Sharing AC, per person) from offers.js.
const [p1, p2] = eon.phases.map((x) => x.km.toFixed(1)), from = doubleAc;

export const acPage = {
  key: 'infinity',
  path: '/ac-pg-in-kharadi',
  url: `${SITE}/ac-pg-in-kharadi`,
  parent: '/pg-in-kharadi',
  parentLabel: 'PG in Kharadi',
  short: 'AC PG in Kharadi',
  title: `AC PG in Kharadi: Single AC ${singleAc}, Double ${doubleAc}`,
  description: `AC PG in Kharadi: Single AC ${singleAc}, Double ${doubleAc} per person. EON IT Park Phase 1 ${p1} km and BNY ${placeOf('infinity', 'bny').km.toFixed(1)} km by road, WTC Kharadi ${dist(placeOf('infinity', 'wtc-kharadi'))}.`, // 18 Dec 2026 (Shashi): this wording, 139 characters; BNY stays on the site, it is only kept out of ads. shortcut: EON and BNY are written as by road; landmarks tests fail if either becomes a walk figure
  h1: 'AC PG in Kharadi near EON IT Park',
  intro: `${NAME.infinity}, a PG for working professionals in Kharadi, Pune, is ${p1} km by road from EON IT Park Phase 1 and ${p2} km from Phase 2. Its two air-conditioned rooms start from ${from} per person a month with meals included, on a 3-month lock-in.`,
  waText: 'Hi Housed Infinity PG, I am looking for an AC room in Kharadi',
  // The two room cards on this page describe the air conditioning; the other facts about the rooms are in the lists below and on the PG in Kharadi page.
  roomDesc: { 'Single AC room': 'Your own air-conditioned room, with no roommates.', 'Double sharing AC': 'Air-conditioned, for 2 people only.' },
  // What AC means here: each line carries the page it comes from.
  meaning: {
    heading: 'What does AC mean here?',
    items: [
      { t: 'Both rooms, the Single AC room and the Double Sharing AC room, are air-conditioned.' },
      { t: 'The rent includes AC in the AC rooms, with meals, WiFi, daily housekeeping, maintenance, and biometric entry, 24/7 CCTV and a security guard.' },
      { t: 'ACs are serviced every 6 months.' },
      { t: 'Electricity is billed on actuals, per unit at the MSEB rate. Meter readings are taken by the 28th of each month and the charge is split between residents by how long each stayed.', link: ['/terms', 'Terms'] },
      { t: 'Power backup is 100%: when power runs on generator backup, use of ACs, geysers, washing machines and lifts is restricted, and management may switch them off temporarily to save backup power.', link: ['/rules', 'House rules'] },
      { t: 'When you leave the room, switch off lights, fans and all appliances, including the AC.', link: ['/rules', 'House rules'] },
    ],
  },
  whom: {
    heading: 'Which room is for whom?',
    rows: [
      { k: 'Single AC room', v: singleAc, t: 'A private room with AC and no roommates, for a working professional who wants a private single room.', link: ['/single-room-pg-in-kharadi', 'Single room PG in Kharadi, Pune'] },
      { k: 'Double Sharing AC room', v: `${doubleAc} per person`, t: 'A room with AC for 2 people only, priced per person.' },
    ],
    note: 'Any working professional can take either room, and meals are included in both.',
    link: ['/single-or-double-room-in-kharadi', 'Single or double room in Kharadi'], // audit fix 2 (24 Nov 2026): href, anchor text
  },
  // Deposit, lock-in and the pre-booking fee. Kharadi facts only on this page (A1 batch, 17 Nov 2026): the lock-in line names Housed Infinity PG alone; /terms keeps the two-property sentence (test/seo-meta.test.mjs).
  booking: {
    heading: 'What are the deposit, lock-in and pre-booking fee?',
    items: [
      'The security deposit is one month.',
      'The lock-in is 3 months at Housed Infinity PG.',
      'There is a one-time pre-booking fee of ₹1,000. It is non-refundable.',
      "On move-in, the ₹1,000 is adjusted against your first month's rent.",
    ],
    link: ['/terms', 'Read the full terms'],
  },
  meals: {
    heading: 'Are meals included?',
    text: 'Meals are included in the rent. They are 100% pure vegetarian and home-cooked, made in-house daily, with no eggs and no meat.',
  },
  // Where the AC page stops on the commute: the EON figure and a pointer; the seven-row table and the map belong to the EON page.
  commute: {
    heading: 'How far are the offices near the PG?',
    text: `${eonIs(' from the PG')}. The map and directions to each office are on the`,
    link: ['/pg-near-eon-it-park', 'PG near EON IT Park'],
  },
  // Single AC and Double Sharing AC side by side (an HTML table on the page). Every cell restates a fact already on this page or on /terms.
  compare: {
    heading: 'Single AC and Double Sharing AC compared',
    caption: 'Single AC and Double Sharing AC at Housed Infinity PG, Kharadi',
    cols: ['Room', 'Single AC', 'Double Sharing AC'],
    rows: [
      ['Rent', `${singleAc} a month`, `${doubleAc} per person a month`],
      ['Who is in the room', 'You alone: a private room, no roommates', '2 people only'],
      ['Air conditioning', 'Yes', 'Yes'],
      ['Meals', 'Meals included', 'Meals included'],
      ['Also in the rent', 'WiFi, daily housekeeping, maintenance and security', 'WiFi, daily housekeeping, maintenance and security'],
      ['Washroom', 'Attached washroom in every room', 'Attached washroom in every room'],
      ['Electricity', 'Billed separately, on actuals', 'Billed separately, on actuals'],
      ['Security deposit', 'One month', 'One month'],
      ['Lock-in', '3 months', '3 months'],
      ['Pre-booking fee', "₹1,000, adjusted against your first month's rent", "₹1,000, adjusted against your first month's rent"],
    ],
  },
  commuteLead: `Nearby offices: ${kharadiDistance()}`,
  faqs: [
    { q: 'How much is an AC room at Housed Infinity PG in Kharadi?', a: `Single AC is ${singleAc} a month and Double Sharing AC is ${doubleAc} per person a month. Meals are included in both, and electricity is billed on actuals.` },
    { q: 'Are the rooms in Kharadi air-conditioned?', a: 'Yes. Both rooms are air-conditioned: the Single AC room and the Double Sharing AC room.' },
    { q: 'Is AC included in the rent, or charged extra?', a: 'The rent includes AC in the AC rooms, with meals, WiFi, daily housekeeping, maintenance and security. Electricity is charged separately, on actuals.' },
    { q: 'Does the AC run when the power goes?', a: 'Power backup is 100%. When power runs on generator backup, use of ACs, geysers, washing machines and lifts is restricted, and management may switch them off temporarily to save backup power.' },
    { q: 'Who is the Double Sharing AC room for?', a: `It is for 2 people only, at ${doubleAc} per person per month. Any working professional can take it.` },
    { q: 'Is the room single or sharing?', a: `The Single AC room is private, with no roommates, at ${singleAc} a month. The Double Sharing AC room is for 2 people only, at ${doubleAc} per person per month.` },
    { q: 'Is the food vegetarian?', a: 'Yes. Meals are pure vegetarian and cooked in-house every day, with no eggs and no meat.' },
    { q: 'How far is the PG from EON IT Park?', a: `${kharadiDistance()} ${eonIs(' from the PG')}. The PG near EON IT Park page has the map and directions.` },
    { q: 'How do I give my move-in date?', a: 'Add your move-in date and your visit date in the WhatsApp form on this page, and it opens WhatsApp with your message ready to send. The one-time pre-booking fee of ₹1,000 is non-refundable if you do not move in on the date you gave, and it is adjusted against your first month\'s rent when you move in.' },
    { q: 'How do I book or visit?', a: 'Use the WhatsApp form on this page: add your name and your move-in and visit dates, and it opens WhatsApp with your message ready to send. You can also message us on WhatsApp or call 080005 80800.' },
  ],
  summary: `Housed Infinity PG has two AC rooms: Single AC at ${singleAc} and Double Sharing AC at ${doubleAc} per person, both per month with meals included and electricity on actuals.`,
};
