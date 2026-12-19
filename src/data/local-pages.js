// The four local-search pages built from the operator's drafts of 30 Oct 2026 (BU/upload/local_seo_drafts_2026-10-30.html), in the landmark-page template
// (LandmarkPage.astro), plus the guide's data. Every distance and price is read from landmarks.js and offers.js, never typed here.
// Each page stands alone: drop one by deleting its key here and its file in src/pages; the footer links follow this list.
import { commute, placeOf, km, dist, eonIs, eonKm, nearestFirst, driveNote, extraPlaces } from './landmarks.js';
import { offers, goodluckSharing, goodluckRents } from './offers.js';
import { GOODLUCK_AC } from './goodluck-ac.js';
import { places } from './site.js';
import { NAME } from './names.js';
import { BOYS_FAQ } from './faqs.js';
import { NOTICE, SAFETY_INFINITY, SAFETY_GOODLUCK } from './shared-sentences.js';

const I = offers.infinity, G = offers.goodluck;
const gl = (id) => dist(placeOf('goodluck', id));
const inf = (id) => dist(placeOf('infinity', id));
const rateI = (label) => I.priceCards.find((c) => c.l === label).v;
const rateG = (label) => G.rows.find((r) => r.k === label).v;

// AI-62 (15 Nov 2026): the three pages that repeated the whole terms block (working professionals, single room, PG in Viman Nagar) keep one short line per item and link /terms for the rest.
const feeOf = (O) => O.terms.match(/₹[\d,]+(?= pre-booking fee)/)[0];
const termsShort = (O) => [
  "Deposit: one month's rent.",
  'Lock-in: 3 months. Notice: 30 days.',
  'Brokerage: none.',
  `Pre-booking fee: ${feeOf(O)}, non-refundable, adjusted against the first month's rent.`,
  'Rent: monthly in advance. Electricity: on actuals.',
  'Refunds, rent dates and electricity are set out on the Terms page.',
];
const INCLUDED_I = ['Meals', '300 Mbps WiFi', 'AC', 'Daily housekeeping', 'Attached washroom in every room', 'Maintenance', 'Security (biometric, CCTV, guard)', '100% power backup', '4 covered two-wheeler spots, no car parking'];
const MEALS_I = 'Pure vegetarian. Meals included. Residents may cook in the pantry room.';
// Audit fix 2 (24 Nov 2026): the Rooms section of a Kharadi page links to the page that compares the two room types (href, anchor text). Kharadi pages only; no Viman Nagar page has it.
const ROOM_LINK = ['/single-or-double-room-in-kharadi', 'Single or double room in Kharadi'];
const INCLUDED_G = ['Meals included', '100 Mbps WiFi', 'Daily housekeeping', 'Attached washroom in every room', 'Power backup in common areas', 'Boom barrier, biometric, CCTV, three-tier security', 'Self-service laundry', 'Two-wheeler parking'];
const MEALS_G = 'Pure vegetarian with Jain options; meals included. Mini cooking allowed per house rules.';
const PRICES_I = `Single AC ${rateI('Single AC')} a month and Double Sharing AC ${rateI('Double Sharing AC')} per person a month, both with meals included.`;
const ADDR_I = places.infinity.address.replace(', Pune, Maharashtra 411014', ', Pune 411014');
const ADDR_G = places.goodluck.address.replace(', Pune, Maharashtra 411014', ', Pune 411014');

const closestI = () => {
  const all = ['bny', 'city-vista', 'panchshil-business-hub', 'wtc-kharadi', 'itpp', 'gera-commerzone', 'ap4-tech-park', 'eon-it-park'].map((id) => placeOf('infinity', id));
  const kms = all.flatMap((p) => (p.phases ? p.phases.map((x) => x.km) : [p.km]));
  const near = all.filter((p) => !p.phases).reduce((x, y) => (y.km < x.km ? y : x));
  return `${near.long ?? near.name} is the closest, ${dist(near)} from the PG. All eight places on the list above are within ${Math.max(...kms).toFixed(1)} km of the PG.`;
};
const closestG = () => {
  const ps = placeOf('goodluck', 'symbiosis-scmc');
  const far = Math.max(...['symbiosis-law-school', 'symbiosis-scmc', 'poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub', 'panchshil-business-park-tower-b'].map((id) => placeOf('goodluck', id).km));
  return `${ps.name} is the closest, ${dist(ps)} from the PG. All seven places on the list above are within ${far.toFixed(1)} km of the PG.`;
};

const section = (id, heading, extra) => ({ id, heading, ...extra });
const nearQ = (who, text) => ({ q: `Is there a PG for women near ${who}?`, a: `Yes. ${text}` });


export const localPages = {
  'pg-near-business-parks-viman-nagar': {
    key: 'goodluck', path: '/pg-near-business-parks-viman-nagar', parent: '/girls-pg-in-viman-nagar', parentLabel: 'Girls PG in Viman Nagar',
    short: 'PG near Viman Nagar offices',
    title: "Women's PG near Viman Nagar Offices: Pure Veg, Jain",
    description: `PG for women near Viman Nagar business parks and Symbiosis: pure veg kitchen with Jain options, meals included, triple sharing ${rateG('Triple sharing')}.`,
    h1: 'PG near Viman Nagar Offices for Women', h1Tag: ', pure veg', h1Sub: 'Jain options available. Goodluck Girls PG is for women only.',
    waText: 'Hi Goodluck Girls PG, I work in Viman Nagar and am enquiring about a room near my office.',
    intro: `${NAME.goodluck} is a PG for women only in Viman Nagar, Pune. Panchshil Business Park Tower B is ${gl('panchshil-business-park-tower-b')} from the PG and Solitaire Business Hub is ${gl('solitaire-business-hub')}. Rooms, photos and reviews are on the`,
    roomsHeading: 'Rooms and rent', cardHeading: 'Distance from the PG to each office park and college', quick: false,
    summary: `Goodluck Girls PG is a PG for women only in Viman Nagar, Pune, at ${ADDR_G}.`,
    sections: [
      section('closest', 'Which place is closest', { paragraphs: [closestG(), `From the PG, nearest first: ${nearestFirst('goodluck', ['panchshil-business-park-tower-b', 'solitaire-business-hub', 'poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park'])}.`] }),
      section('included', 'Meals and what is included', { paragraphs: [MEALS_G], items: INCLUDED_G }),
      section('safety', 'Safety', { paragraphs: [SAFETY_GOODLUCK] }),
      section('notice', 'Notice period', { paragraphs: [NOTICE] }),
    ],
    links: [['/girls-pg-in-viman-nagar', 'Girls PG in Viman Nagar: rooms, photos and reviews'], ['/girls-pg-in-viman-nagar', 'PG in Viman Nagar for women'], ['/pg-near-symbiosis-viman-nagar', 'PG near Symbiosis'], ['/working-women-pg-viman-nagar', 'Working women PG in Viman Nagar']],
    faqs: [
      nearQ('Panchshil Business Park Tower B', `Goodluck Girls PG is ${gl('panchshil-business-park-tower-b')} from Panchshil Business Park Tower B. Goodluck Girls PG is a PG for women only.`),
      nearQ('Solitaire Business Hub', `Goodluck Girls PG is ${gl('solitaire-business-hub')} from Solitaire Business Hub. Goodluck Girls PG is a PG for women only.`),
      nearQ('Poloroche Business Avenue', `Goodluck Girls PG is ${gl('poloroche-business-avenue')} from Poloroche Business Avenue. Goodluck Girls PG is a PG for women only.`),
      nearQ('Sky One Corporate Park', `Goodluck Girls PG is ${gl('sky-one-corporate-park')} from Sky One Corporate Park. Goodluck Girls PG is a PG for women only.`),
      nearQ('Weikfield IT Citi Info Park', `Goodluck Girls PG is ${gl('weikfield-it-citi-info-park')} from Weikfield IT Citi Info Park. Goodluck Girls PG is a PG for women only.`),
      nearQ('Symbiosis Law School', `Goodluck Girls PG is ${gl('symbiosis-law-school')} from Symbiosis Law School. Goodluck Girls PG is a PG for women only.`),
      { q: 'What does a room cost?', a: `${goodluckSharing()} Electricity is on actuals. ${GOODLUCK_AC}` },
      { q: 'Is Jain food available?', a: `Yes. ${MEALS_G}` },
    ],
  },
  'working-professionals-pg-kharadi': {
    key: 'infinity', path: '/working-professionals-pg-kharadi', parent: '/pg-in-kharadi', parentLabel: 'PG in Kharadi', roomLink: ROOM_LINK,
    short: 'PG for working professionals in Kharadi',
    title: 'Working Professionals PG in Kharadi: Meals, WiFi, AC',
    description: `PG in Kharadi for working professionals: Single AC ${rateI('Single AC')} and Double Sharing AC ${rateI('Double Sharing AC')} per person, meals included, 300 Mbps WiFi.`,
    h1: 'PG for Working Professionals in Kharadi, Pune', h1Sub: 'Housed Infinity PG: for working professionals, near EON IT Park.',
    waText: 'Hi Housed Infinity PG, I am enquiring about the PG for working professionals in Kharadi.',
    intro: `${NAME.infinity} is a PG for working professionals in Kharadi, Pune at ${ADDR_I}. ${PRICES_I} Rooms, photos and reviews are on the`,
    roomsHeading: 'Rooms and rent', cardHeading: 'Offices and tech parks near the PG', quick: false,
    summary: `Housed Infinity PG is a PG for working professionals in Kharadi, Pune, at ${ADDR_I}.`,
    sections: [
      section('who', 'Who this PG in Kharadi is for', { paragraphs: [`Housed Infinity PG is a PG for working professionals in Kharadi, Pune. ${eonIs(' from the PG')}.`, `Housed Infinity PG is open to working professionals, with two room choices: Double Sharing AC at ${rateI('Double Sharing AC')} per person a month for 2 people only, or Single AC at ${rateI('Single AC')} a month for one. Both include meals, and the lock-in is 3 months at either.`] }),
      section('included', 'Meals and what is included', { paragraphs: [MEALS_I], items: INCLUDED_I }),
      section('terms', 'Booking terms', { items: termsShort(I) }),
    ],
    links: [['/pg-in-kharadi', 'PG in Kharadi: rooms, photos and reviews'], ['/ac-pg-in-kharadi', 'AC PG in Kharadi'], ['/pg-near-eon-it-park', 'PG near EON IT Park'], ['/pg-near-offices-kharadi', 'PG near Kharadi offices']],
    faqs: [
      { q: 'Is there a PG for working professionals in Kharadi?', a: `Yes. Housed Infinity PG is a PG for working professionals in Kharadi, Pune, and it has a Single AC room at ${rateI('Single AC')} per month with meals included.` },
      { q: 'What is the rent at Housed Infinity PG?', a: `Single AC: ${rateI('Single AC')} per month, meals included. Double Sharing AC: ${rateI('Double Sharing AC')} per person per month, meals included.` },
      { q: 'Are meals included?', a: 'Yes. Pure vegetarian meals are included, and residents can cook in the pantry room.' },
      { q: 'What is included in the rent?', a: 'The rent includes meals, 300 Mbps WiFi, AC, daily housekeeping, maintenance, 100% power backup, four covered two-wheeler spots (no car parking), and security with biometric entry, CCTV and a guard. Every room has an attached washroom. Electricity is on actuals.' },
      { q: 'How far is EON IT Park from the PG?', a: `${eonIs(' from the PG')}.` },
      { q: 'Which offices are near the PG?', a: `Near the PG: ${eonKm()} by road, City Vista ${inf('city-vista')}, Panchshil Business Hub ${inf('panchshil-business-hub')}, BNY (Prestige Alphatech) ${inf('bny')}, WTC Kharadi ${inf('wtc-kharadi')}, ITPP ${inf('itpp')} and Gera Commerzone ${inf('gera-commerzone')}.` },
      { q: 'Is there parking?', a: 'Parking: 4 covered two-wheeler spots, no car parking.' },
      { q: 'What are the deposit, lock-in and notice period?', a: "The deposit is one month's rent with a 3-month lock-in and 30-day notice; there is no brokerage and a one-time non-refundable pre-booking fee of ₹1,000 adjusted against the first month's rent." },
      { q: 'Is brokerage charged?', a: 'No, there is no brokerage.' },
    ],
  },
  // AI-39 (11 Nov 2026): the landing page for the Infinity single-room ad groups and the "single room pg kharadi" searches. Same facts as the AC page, led by the single room.
  'single-room-pg-in-kharadi': {
    key: 'infinity', path: '/single-room-pg-in-kharadi', parent: '/pg-in-kharadi', parentLabel: 'PG in Kharadi', roomLink: ROOM_LINK,
    // 19 Dec 2026: the first-screen template, led by the single room's price.
    firstScreen: true, opening: true, proof: true, quotesAt: [4, 6], from: `Single AC ${rateI('Single AC')} a month, meals included`,
    short: 'Single room PG in Kharadi',
    title: `Single Room PG in Kharadi: Private AC Room ${rateI('Single AC')}`,
    description: `Single room PG in Kharadi: a private AC room with an attached washroom at ${rateI('Single AC')} a month, meals included, near EON IT Park, WTC and BNY.`,
    h1: 'Single Room PG in Kharadi', h1Tag: ', private AC room', h1Sub: 'Housed Infinity PG: for working professionals, near EON IT Park.',
    waText: 'Hi Housed Infinity PG, I am enquiring about a single room in Kharadi.',
    intro: `${NAME.infinity} in Kharadi, Pune has a private Single AC room at ${rateI('Single AC')} a month, with no roommates, an attached washroom and meals included. The PG is at ${ADDR_I}. Rooms, photos and reviews are on the`,
    roomsHeading: 'What do the single and double rooms cost?', cardHeading: 'How far is the single room from the offices?', cardNote: `${driveNote('infinity')} Each row opens directions in Google Maps.`, quick: false,
    summary: `Housed Infinity PG has a private Single AC room in Kharadi, Pune at ${rateI('Single AC')} a month with meals included, at ${ADDR_I}.`,
    sections: [
      section('room', 'What does the single room have?',{ paragraphs: [`Single AC is ${rateI('Single AC')} a month for one person, with no roommate; Double Sharing AC is ${rateI('Double Sharing AC')} per person a month for 2 people. Meals and an attached washroom come with both.`], items: [
        `Rent: ${rateI('Single AC')} a month, meals included. Electricity is billed separately, on actuals.`,
        'Your own room, with no roommates.',
        'Air conditioning in the room.',
        'Attached washroom.',
        'Fully furnished, with daily housekeeping.',
        '300 Mbps WiFi.',
      ] }),
      section('who', 'Who is the single room for?',{ paragraphs: [`A working professional in Kharadi who wants a private room close to the office. ${closestI()}`] }),
      section('safety', 'Is the PG safe?', { paragraphs: [SAFETY_INFINITY] }),
      section('included', 'Are meals included with the single room?',{ paragraphs: [`Meals are included in the ${rateI('Single AC')} rent and are pure vegetarian. The rent also covers WiFi, AC, daily housekeeping and maintenance; the working professionals page has the full list.`] }),
      section('terms', 'What are the terms for the single room?',{ items: [`A ${feeOf(I)} pre-booking fee holds the room, is non-refundable and is adjusted against the first month's rent.`, "The deposit is one month's rent, the lock-in is 3 months, the notice period is 30 days and there is no brokerage.", 'The full terms, including refunds and rent dates, are on the Terms page.'] }),
    ],
    links: [['/pg-in-kharadi', 'PG in Kharadi: rooms, photos and reviews'], ['/ac-pg-in-kharadi', 'AC PG in Kharadi'], ['/pg-near-eon-it-park', 'PG near EON IT Park'], ['/pg-near-offices-kharadi', 'PG near Kharadi offices']],
    faqs: [
      { q: 'Is there a single room PG in Kharadi?', a: `Yes. Housed Infinity PG in Kharadi, Pune has a private Single AC room at ${rateI('Single AC')} a month, with meals included and an attached washroom.` },
      { q: 'How much is a single room at Housed Infinity PG?', a: `The Single AC room is ${rateI('Single AC')} a month with meals included. Electricity is billed on actuals.` },
      { q: 'Is the single room shared with anyone?', a: 'No. The Single AC room is a private room with no roommates.' },
      { q: 'Does the single room have an attached washroom?', a: 'Yes. Every room at Housed Infinity PG has an attached washroom.' },
      { q: 'Is the single room air-conditioned?', a: 'Yes. The Single AC room is air-conditioned.' },
      { q: 'Does the single room rent include meals?', a: `Yes. The ${rateI('Single AC')} rent for the single room includes pure vegetarian meals.` },
      { q: 'How far is the single room from EON IT Park?', a: `The single room is in the same building as every room at the PG, which is ${placeOf('infinity', 'eon-it-park').phases[0].km.toFixed(1)} km by road from EON IT Park Phase 1 and ${placeOf('infinity', 'eon-it-park').phases[1].km.toFixed(1)} km from Phase 2.` },
      { q: 'Which offices are close to the single room?', a: `BNY (Prestige Alphatech) is ${inf('bny')}, WTC Kharadi ${inf('wtc-kharadi')} and ITPP ${inf('itpp')}.` },
      { q: 'How do I book the single room?', a: `A ${feeOf(I)} non-refundable pre-booking fee holds the room and is adjusted against your first month's rent. The lock-in is 3 months.` },
      BOYS_FAQ,
    ],
  },
  'pg-near-offices-kharadi': {
    key: 'infinity', firstScreen: true, path: '/pg-near-offices-kharadi', parent: '/pg-in-kharadi', parentLabel: 'PG in Kharadi',
    short: 'PG near Kharadi offices',
    title: 'PG near WTC Kharadi, Gera Commerzone, ITPP',
    description: 'PG for working professionals near Kharadi offices: WTC Kharadi, Gera Commerzone, ITPP, EON IT Park, City Vista, Zensar and more.',
    h1: 'PG near Kharadi Offices and IT Parks', h1Sub: 'Housed Infinity PG: for working professionals.',
    waText: 'Hi Housed Infinity PG, I work in Kharadi and am enquiring about a room near my office.',
    intro: `${NAME.infinity} is a PG for working professionals in Kharadi, Pune, near Chandan Marbles and Tulaja Bhawani Nagar at Pune - Nagar Rd. Rooms, photos and reviews are on the`,
    roomsHeading: 'What does a room cost?', quick: false,
    // HS-081 option B (Shashi 8 Dec 2026): names only, no figure. A building appears once; companies in it follow its name. The button leaves the origin blank, so Maps starts from the visitor.
    // 19 Dec 2026 (items 15 to 17): km per office from landmarks.js. This replaces the 8 Dec names-only rule.
    opening: true, proof: true,
    officeTable: { inFull: ['itpp'], also: { 'panchshil-business-hub': 'Citi', itpp: 'Deloitte USI, KPMG Global Services', 'gera-commerzone': 'BP Business Solutions' }, rest: [['Zensar Knowledge Park', `${extraPlaces.infinity.find((x) => x.id === 'zensar-knowledge-park').km.toFixed(1)} km by road`], ['Nyati Plaza', 'ask us']] },
    routeUrl: `https://www.google.com/maps/dir/?api=1&destination=${commute.infinity.origin.lat},${commute.infinity.origin.lng}`,
    summary: `Housed Infinity PG is a PG for working professionals in Kharadi, Pune, at ${ADDR_I}.`,
    sections: [
      section('included', 'What is included in the rent?', { paragraphs: [MEALS_I], items: INCLUDED_I }),
      section('notice', 'What is the notice period?', { paragraphs: [NOTICE] }),
    ],
    links: [['/pg-in-kharadi', 'PG in Kharadi: rooms, photos and reviews'], ['/pg-near-eon-it-park', 'PG near EON IT Park'], ['/working-professionals-pg-kharadi', 'PG for working professionals in Kharadi']],
    faqs: [
      { q: 'Is there a PG near WTC Kharadi?', a: `WTC Kharadi is ${inf('wtc-kharadi')} from Housed Infinity PG.` },
      { q: 'Is there a PG near Gera Commerzone?', a: `BP Business Solutions is at Gera Commerzone, ${inf('gera-commerzone')} from Housed Infinity PG.` },
      { q: 'Is there a PG near ITPP?', a: `International Tech Park Pune (ITPP), with Deloitte USI and KPMG Global Services, is ${inf('itpp')} from Housed Infinity PG.` },
      { q: 'Is there a PG near BNY?', a: `BNY at Prestige Alphatech is ${inf('bny')} from Housed Infinity PG.` },
      { q: 'Is there a PG near City Vista?', a: `City Vista is the closest office on our list, ${inf('city-vista')} from Housed Infinity PG.` },
      { q: 'Is there a PG near Panchshil Business Hub?', a: `Citi is at Panchshil Business Hub, ${inf('panchshil-business-hub')} from Housed Infinity PG.` },
      { q: 'Is there a PG near EON IT Park?', a: `${eonIs(' from the PG')}.` },
      { q: 'What does a room cost?', a: `A Single AC costs ${rateI('Single AC')} per month with meals included; a Double Sharing AC costs ${rateI('Double Sharing AC')} per person per month with meals included.` },
      { q: 'Are meals included?', a: 'Yes. Pure vegetarian meals are included, and residents can cook in the pantry room.' },
    ],
  },
};

// The guide: nine questions to ask any PG before you pay, with the answers at both PGs. Plain text only (the page renders them as headings and paragraphs).
export const guide = {
  path: '/pg-guide-kharadi-viman-nagar',
  tradeoffs: {
    heading: 'What are the trade-offs of each neighbourhood?',
    items: [
      `Kharadi: Housed Infinity PG is on Pune Nagar Road, ${dist(placeOf('infinity', 'city-vista'))} from City Vista. Both room types on this site have AC. The rent is higher for a room of your own, and there is no car parking.`,
      `Viman Nagar: Goodluck Girls PG is for women only, ${dist(placeOf('goodluck', 'symbiosis-law-school'))} from Symbiosis Law School. The lowest rent there is for triple sharing. AC costs extra, and power backup covers common areas only.`,
    ],
  },
  title: 'PG Guide for Kharadi and Viman Nagar, Pune',
  description: 'PG guide for Kharadi and Viman Nagar: nine questions to ask before you pay, with the answers at Housed Infinity PG and Goodluck Girls PG.',
  h1: 'PG Guide: Kharadi and Viman Nagar',
  sub: 'Nine questions to ask any PG before you pay, with our answers.',
  waText: 'Hi Housed, I read your PG guide for Kharadi and Viman Nagar. My area: Kharadi / Viman Nagar.',
  intro: `Housed Infinity PG is a PG for working professionals in Kharadi, Pune at ${ADDR_I}. Goodluck Girls PG is a PG for women only in Viman Nagar, Pune.`,
  // 8 Dec 2026: four searches answered in a few sentences each. General advice, then what is true at our PGs.
  shortHeading: 'Short answers',
  short: [
    { q: 'How do I find a PG in Kharadi without a broker?', a: 'Contact the PG directly, visit it, and ask for the rent, deposit, lock-in and notice terms in writing. Housed Infinity PG in Kharadi is booked directly with us, with no brokerage: WhatsApp or call 8000580800.' },
    { q: 'Should I take a flat or a PG when starting a job?', a: 'A PG suits you if you want a furnished room and meals without arranging furniture, cooking or utilities yourself. A flat suits you if you want your own kitchen and house rules. Compare the full monthly cost and the lock-in of both. At Housed, meals are included, electricity is on actuals and the lock-in is 3 months.' },
    { q: 'How do I check that a PG is safe for a girl student?', a: `Visit in person. Ask who can enter and how, whether there is CCTV, who is on duty at night and who to call in an emergency, and read the house rules. At Goodluck Girls PG: ${SAFETY_GOODLUCK.charAt(0).toLowerCase()}${SAFETY_GOODLUCK.slice(1)}` },
    { q: 'What should a parent check in a Viman Nagar PG?', a: `Check the distance to the college by road, see the room and the washroom, ask about the food, and get the deposit, refund and notice terms in writing. Goodluck Girls PG is ${dist(placeOf('goodluck', 'symbiosis-law-school'))} from Symbiosis Law School, is girls only and serves pure veg meals with Jain options.` },
  ],
  questionsHeading: 'Nine questions to ask any PG before you pay',
  questionsLead: 'Ask these at every PG you visit, in Kharadi, Viman Nagar or anywhere else in Pune, and ask for the answers in writing. Our answers follow each question.',
  questions: [
    { q: 'What is in the rent?', a: `At Housed Infinity PG: ${INCLUDED_I.join(', ')}. At Goodluck Girls PG: ${INCLUDED_G.join(', ')}.` },
    { q: 'Is electricity extra?', a: 'At Housed: on actuals at both PGs; meter readings by the 28th; split between residents by how long each stayed.' },
    { q: 'What is the deposit and when does it come back?', a: "At Housed: one month's rent, refunded online by the 15th of the month after leaving, once dues are clear, items returned, no damage and the 30-day notice served." },
    { q: 'What are the lock-in and the notice period?', a: 'At Housed: lock-in is 3 months and notice is 30 days.' },
    { q: 'Is there brokerage or a booking fee?', a: "At Housed: no brokerage. Pre-booking fee ₹1,000: one-time, non-refundable, adjusted against the first month's rent." },
    { q: 'When is rent due and how is it paid?', a: 'At Housed: monthly in advance through the Housed app, by the 5th.' },
    { q: 'What are the meals?', a: `Housed Infinity PG: ${MEALS_I} Goodluck Girls PG: ${MEALS_G}` },
    { q: 'How do I manage my stay after moving in?', a: 'At Housed: residents manage their stay on the Housed app, where rent is paid and notice is raised. Or call 080005 80800 or message us on WhatsApp.' },
    { q: 'What security is there?', a: 'Housed Infinity PG: security with biometric entry, CCTV and a guard. Goodluck Girls PG: boom barrier, biometric entry, CCTV and three-tier security (society gate guards 24x7, a lady caretaker and a male guard for our building).' },
  ],
  glance: [
    ['Housed Infinity PG, Kharadi', 'For working professionals'],
    ['Infinity rooms', PRICES_I],
    ['Infinity: EON IT Park', eonIs(' from the PG')],
    ['Goodluck Girls PG, Viman Nagar', 'For women only: working women and Symbiosis students'],
    ['Goodluck rooms', `Triple sharing${goodluckRents().slice('triple sharing'.length)}. ${GOODLUCK_AC} Electricity on actuals.`],
    ['Goodluck: Symbiosis Law School', `${gl('symbiosis-law-school')} from the PG`],
  ],
  faqs: [
    { q: 'Which PG in Kharadi is for working professionals?', a: 'Housed Infinity PG is a PG for working professionals in Kharadi, Pune.' },
    { q: 'Which PG in Viman Nagar is for women?', a: `Goodluck Girls PG is a PG for women only at ${ADDR_G}.` },
    { q: 'What does a room cost in Kharadi at Housed Infinity PG?', a: `A Single AC room costs ${rateI('Single AC')} per month with meals included, and a Double Sharing AC room is ${rateI('Double Sharing AC')} per person per month with meals included, at Housed Infinity PG in Kharadi.` },
    { q: 'What does a room cost in Viman Nagar at Goodluck Girls PG?', a: `${goodluckSharing()} Electricity is on actuals. ${GOODLUCK_AC}` },
    { q: 'How far is EON IT Park from Housed Infinity PG?', a: `${eonIs(' from the PG')}.` },
    { q: 'How far is Symbiosis Law School from Goodluck Girls PG?', a: `Symbiosis Law School is ${gl('symbiosis-law-school')} from the PG at ${ADDR_G}.` },
    { q: 'Are meals included at Housed Infinity PG?', a: 'Yes. Meals are included, and residents may cook in the pantry room at Housed Infinity PG.' },
    { q: 'Are meals included at Goodluck Girls PG?', a: 'Yes. Meals are pure vegetarian with Jain options and are included, and mini cooking is allowed per house rules at Goodluck Girls PG.' },
  ],
  links: [['/pg-in-kharadi', 'PG in Kharadi'], ['/girls-pg-in-viman-nagar', 'Girls PG in Viman Nagar'], ['/faq', 'All questions'], ['/', 'Home']],
};
