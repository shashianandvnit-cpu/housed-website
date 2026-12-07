// Released 21 Nov 2026 (Shashi 21 Nov 23:55, brought forward from 25 Nov): the answer-first block, the pricing table and the "Last updated" date on /pg-in-kharadi and /girls-pg-in-viman-nagar.
// Facts only from offers.js, landmarks.js and the corrections log: deposit one month refundable (19 Nov), lock-in 3 months, electricity on actuals. Goodluck: girls only,
// Triple and Double from only (no single, no four-sharing, no AC price). The "Last updated" date under the block is the page's own (updated.js).
import { offers, goodluckSharing } from './offers.js';
import { placeOf, km } from './landmarks.js';
import { NAME, SHORT } from './names.js';
import { places } from './site.js';

const inf = (l) => offers.infinity.priceCards.find((c) => c.l === l).v;
const gl = (k) => offers.goodluck.rows.find((r) => r.k === k).v;
const eon = placeOf('infinity', 'eon-it-park'), scmc = placeOf('goodluck', 'symbiosis-scmc'), law = placeOf('goodluck', 'symbiosis-law-school');
// 8 Dec 2026: `first` is the line under the H1, above the rent table; `answer` is the one fact block per PG (plain sentences that name it: rooms, prices, meals, pure veg, address, phone).
const fact = (k) => `${SHORT[k]} is at ${places[k].address}. Phone 8000580800. The lock-in is 3 months, the deposit is one month and refundable, and electricity is on actuals.`;

export const answerFirst = {
  infinity: {
    first: `PG for working professionals in Kharadi, ${eon.phases[0].km.toFixed(1)} km by road to EON IT Park Phase 1. Meals included.`,
    answer: `${NAME.infinity} is a PG for working professionals with Single AC rooms at ${inf('Single AC')} and Double Sharing AC rooms at ${inf('Double Sharing AC')} per person a month. Meals are included in the rent and are pure veg. ${fact('infinity')}`,
    table: { heading: 'Rent for each room', caption: 'Rent per person per month at Housed Infinity PG', cols: ['Room', 'Rent per person per month', 'Who is in the room'],
      rows: [['Single AC', inf('Single AC'), 'One person, no roommates'], ['Double Sharing AC', inf('Double Sharing AC'), 'Two people only']] },
    link: { href: '/single-or-double-room-in-kharadi', label: 'Single or double room in Kharadi' },
  },
  goodluck: {
    first: `Girls-only PG in Viman Nagar for working women and students. By road: Symbiosis Law School ${km(law)}, Symbiosis Centre for Media and Communication ${km(scmc)}. Meals included.`,
    answer: `${NAME.goodluck} is a girls-only PG. ${goodluckSharing()} Meals are included, pure veg, with Jain options. ${fact('goodluck')}`,
    table: { heading: 'Rent for each room', caption: 'Rent per month at Goodluck Girls PG', cols: ['Room', 'Rent per month'],
      rows: [['Triple sharing', gl('Triple sharing')], ['Double sharing', gl('Double sharing')], ['Bigger double room', gl('Bigger double room')]] },
  },
};
