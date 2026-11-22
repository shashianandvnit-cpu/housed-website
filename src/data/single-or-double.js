// "Single or double room in Kharadi" (Shashi 21 Nov 2026): a new page for Housed Infinity PG. Every fact is one the site already states: rents from offers.js (the Single
// non-AC price is the one recorded under listingsOnly on 17 Nov 2026 and allowed on a page that shows the Single room), distances from landmarks.js, the terms from the
// corrections log (deposit one month, refundable, 19 Nov; lock-in 3 months). Kilometres by road only. No travel time, offer, year, meal timing or other operator.
import { offers } from './offers.js';
import { placeOf, km } from './landmarks.js';

export const PATH = '/single-or-double-room-in-kharadi';
import { UPDATED, UPDATED_LABEL } from './updated.js'; // one source for every date the pages state (22 Nov 2026)
export const LAST_UPDATED = UPDATED;
export const LAST_UPDATED_LABEL = UPDATED_LABEL;

const rent = (l) => offers.infinity.priceCards.find((c) => c.l === l).v;
export const R = { singleAc: rent('Single AC'), singleNonAc: offers.infinity.listingsOnly['Single non-AC'], doubleAc: rent('Double Sharing AC') };
const gap = (n) => `₹${(n).toLocaleString('en-IN')}`;
const num = (s) => Number(s.replace(/[^\d]/g, ''));

export const title = `Single or double room in Kharadi, ${R.doubleAc} to ${R.singleAc}`;
export const description = `Single or double room at Housed Infinity PG in Kharadi: Single AC ${R.singleAc}, Single Non-AC ${R.singleNonAc}, Double Sharing AC ${R.doubleAc} per person a month, meals included.`;

export const answer = `Take a Single room if you want a room to yourself: ${R.singleAc} a month with AC or ${R.singleNonAc} without. Take a Double Sharing AC room if you are happy to share with one person and want the lowest rent: ${R.doubleAc} per person a month. Meals are included in every room at Housed Infinity PG, a PG for working professionals in Kharadi.`;

export const table = {
  caption: 'Rent per person per month at Housed Infinity PG',
  cols: ['Room', 'Rent per person per month', 'Who is in the room'],
  rows: [
    ['Single AC', R.singleAc, 'One person, no roommates'],
    ['Single Non-AC', R.singleNonAc, 'One person, no roommates'],
    ['Double Sharing AC', R.doubleAc, 'Two people only'],
  ],
};

export const same = ['Meals included, pure veg', 'Electricity on actuals', 'Deposit one month, refundable', 'Lock-in 3 months', '24x7 CCTV'];

const rows = [
  ['BNY (Prestige Alphatech)', 'bny'], ['World Trade Center (WTC) Kharadi', 'wtc-kharadi'], ['EON IT Park', 'eon-it-park'], ['Gera Commerzone', 'gera-commerzone'],
].flatMap(([name, id]) => {
  const p = placeOf('infinity', id);
  return p.phases ? p.phases.map((x) => ({ name: `${name} ${x.label}`, km: x.km })) : [{ name, km: p.km }];
}).sort((a, b) => a.km - b.km || a.name.localeCompare(b.name));
export const distances = { heading: 'How far the PG is from the offices', note: 'Distances are approximate and measured by road from the PG.', rows: rows.map((r) => [r.name, `${r.km.toFixed(1)} km`]) };

export const gapMonthly = gap(num(R.singleAc) - num(R.doubleAc));
export const choose = [
  `A Single room has no roommates. Single AC is ${R.singleAc} a month and Single Non-AC is ${R.singleNonAc}.`,
  `A Double Sharing AC room is for two people only. At ${R.doubleAc} per person it costs ${gapMonthly} a month less per person than a Single AC room.`,
];

export const faqs = [
  { q: 'Is a single or a double room cheaper in Kharadi?', a: `A double room. Double Sharing AC is ${R.doubleAc} per person a month, against ${R.singleAc} for Single AC and ${R.singleNonAc} for Single Non-AC. A Double Sharing AC room is shared by two people only.` },
  { q: 'What is the same in every room?', a: 'Meals are included and are pure veg, electricity is on actuals, the deposit is one month and refundable, the lock-in is 3 months, and there is 24x7 CCTV.' },
  { q: 'How far is the PG from EON IT Park?', a: `By road, EON IT Park ${km(placeOf('infinity', 'eon-it-park'))}. BNY (Prestige Alphatech) is 1.4 km, World Trade Center (WTC) Kharadi 1.8 km and Gera Commerzone 2.1 km.` },
  { q: 'Do I pay rent per room or per person?', a: `Per person. The table shows the rent per person per month: ${R.singleAc} for Single AC, ${R.singleNonAc} for Single Non-AC and ${R.doubleAc} for Double Sharing AC.` },
  { q: 'How do I book a visit?', a: 'Message the PG on WhatsApp or call 8000580800 and ask to see a single or a double room.' },
];
