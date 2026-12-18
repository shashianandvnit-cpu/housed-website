// "Single or double room in Kharadi" (Shashi 21 Nov 2026): a new page for Housed Infinity PG. Every fact is one the site already states: rents from offers.js, distances from
// landmarks.js, the terms from the corrections log (deposit one month, refundable, 19 Nov; lock-in 3 months). Kilometres by road only. No travel time, offer, year, meal
// timing or other operator. Single AC and Double Sharing AC only (Shashi, 29 Nov 2026).
import { offers } from './offers.js';
import { NAME } from './names.js';
import { placeOf, km, dist } from './landmarks.js';

export const PATH = '/single-or-double-room-in-kharadi';
import { NOTICE } from './shared-sentences.js';
import { dateOf } from './updated.js'; // this page's date, the same day the sitemap gives
export const LAST_UPDATED = dateOf(PATH).iso;
export const LAST_UPDATED_LABEL = dateOf(PATH).label;

const rent = (l) => offers.infinity.priceCards.find((c) => c.l === l).v;
export const R = { singleAc: rent('Single AC'), doubleAc: rent('Double Sharing AC') };
const gap = (n) => `₹${(n).toLocaleString('en-IN')}`;
const num = (s) => Number(s.replace(/[^\d]/g, ''));

export const title = `Single or double room in Kharadi, ${R.doubleAc} to ${R.singleAc}`;
export const description = `Single or double room at Housed Infinity PG in Kharadi: Single AC ${R.singleAc}, Double Sharing AC ${R.doubleAc} per person a month, meals included.`;

export const answer = `Take a Single AC room if you want a room to yourself: ${R.singleAc} a month. Take a Double Sharing AC room if you are happy to share with one person and want the lowest rent: ${R.doubleAc} per person a month. Meals are included in every room at ${NAME.infinity}, a PG for working professionals in Kharadi.`;

export const table = {
  caption: 'Rent per person per month at Housed Infinity PG',
  cols: ['Room', 'Rent per person per month', 'Who is in the room'],
  rows: [
    ['Single AC', R.singleAc, 'One person, no roommates'],
    ['Double Sharing AC', R.doubleAc, 'Two people only'],
  ],
};

export const same = ['Meals included, pure veg', 'Electricity on actuals', 'Deposit one month, refundable', 'Lock-in 3 months', NOTICE, '24x7 CCTV'];

const rows = [
  ['BNY (Prestige Alphatech)', 'bny'], ['World Trade Center (WTC) Kharadi', 'wtc-kharadi'], ['EON IT Park', 'eon-it-park'], ['Gera Commerzone', 'gera-commerzone'],
].flatMap(([name, id]) => {
  const p = placeOf('infinity', id);
  return p.phases ? p.phases.map((x) => ({ name: `${name} ${x.label}`, km: x.km, mode: 'road' })) : [{ name, km: p.km, mode: p.mode }];
}).sort((a, b) => a.km - b.km || a.name.localeCompare(b.name));
export const distances = { heading: 'How far the PG is from the offices', note: 'Distances are approximate: the shortest Google Maps distance from the PG, walking or by road.', rows: rows.map((r) => [r.name, `${r.km.toFixed(1)} km ${r.mode === 'walk' ? 'walk' : 'by road'}`]) };

export const gapMonthly = gap(num(R.singleAc) - num(R.doubleAc));
export const choose = [
  `A Single room has no roommates. Single AC is ${R.singleAc} a month.`,
  `A Double Sharing AC room is for two people only. At ${R.doubleAc} per person it costs ${gapMonthly} a month less per person than a Single AC room.`,
  'There is no triple sharing. Rooms are single or double sharing.',
];

export const faqs = [
  { q: 'Is a single or a double room cheaper in Kharadi?', a: `A double room. Double Sharing AC is ${R.doubleAc} per person a month, against ${R.singleAc} for Single AC. A Double Sharing AC room is shared by two people only.` },
  { q: 'What is the same in every room?', a: 'Meals are included and are pure veg, electricity is on actuals, the deposit is one month and refundable, the lock-in is 3 months, and there is 24x7 CCTV.' },
  { q: 'How far is the PG from EON IT Park?', a: `EON IT Park ${km(placeOf('infinity', 'eon-it-park'))} by road. BNY (Prestige Alphatech) is ${dist(placeOf('infinity', 'bny'))}, World Trade Center (WTC) Kharadi ${dist(placeOf('infinity', 'wtc-kharadi'))} and Gera Commerzone ${dist(placeOf('infinity', 'gera-commerzone'))}.` },
  { q: 'Do I pay rent per room or per person?', a: `Per person. The table shows the rent per person per month: ${R.singleAc} for Single AC and ${R.doubleAc} for Double Sharing AC.` },
  { q: 'How do I book a visit?', a: 'Message the PG on WhatsApp or call 8000580800 and ask to see a single or a double room.' },
];
