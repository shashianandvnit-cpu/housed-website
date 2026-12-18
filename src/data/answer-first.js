// Released 21 Nov 2026 (Shashi 21 Nov 23:55, brought forward from 25 Nov): the answer-first block, the pricing table and the "Last updated" date on /pg-in-kharadi and /girls-pg-in-viman-nagar.
// Facts only from offers.js, landmarks.js and the corrections log: deposit one month refundable (19 Nov), lock-in 3 months, electricity on actuals. Goodluck: girls only,
// Triple and Double from only (no single, no four-sharing, no AC price). The "Last updated" date under the block is the page's own (updated.js).
import { offers, goodluckRents } from './offers.js';
import { placeOf, km, dist } from './landmarks.js';
import { NAME, SHORT } from './names.js';
import { places } from './site.js';

const inf = (l) => offers.infinity.priceCards.find((c) => c.l === l).v;
const gl = (k) => offers.goodluck.rows.find((r) => r.k === k).v;
const eon = placeOf('infinity', 'eon-it-park'), scmc = placeOf('goodluck', 'symbiosis-scmc'), law = placeOf('goodluck', 'symbiosis-law-school');
// 8 Dec 2026: `first` is the line under the H1, above the rent table; `answer` is the one fact block per PG (plain sentences that name it: rooms, prices, meals, pure veg, address, phone).
const fact = (k, at = `${SHORT[k]} is at`) => `${at} ${places[k].address}. Phone 8000580800. The lock-in is 3 months, the deposit is one month and refundable, and electricity is on actuals.`;

export const answerFirst = {
  // /single-room-pg-in-kharadi (8 Dec 2026): the same first screen, Single AC only.
  singleRoom: {
    first: `PG for working professionals in Kharadi: private Single AC room, ${eon.phases[0].km.toFixed(1)} km by road to EON IT Park Phase 1. Meals included.`,
    // Short name: the page's intro already carries the full profile name once (HS-055).
    answer: `${SHORT.infinity} has a private Single AC room for one working professional at ${inf('Single AC')} a month. Meals are included in the rent and are pure veg. ${fact('infinity', 'The address is')}`,
    table: { caption: 'Single room rent per month at Housed Infinity PG', cols: ['Room', 'Rent per month', 'Who is in the room'],
      rows: [['Single AC', inf('Single AC'), 'One person, no roommates']] },
  },
  infinity: {
    first: `PG for working professionals in Kharadi, ${eon.phases[0].km.toFixed(1)} km by road to EON IT Park Phase 1. Meals included.`,
    answer: `${NAME.infinity} is a PG for working professionals with Single AC rooms at ${inf('Single AC')} and Double Sharing AC rooms at ${inf('Double Sharing AC')} per person a month. Meals are included in the rent and are pure veg. ${fact('infinity')}`,
    table: { caption: 'Rooms at Housed Infinity PG, rent per person per month', cols: ['Room', 'Rent', 'Deposit', 'Washroom', 'AC', 'Who shares'],
      rows: [['Single AC', inf('Single AC'), 'One month', 'Attached', 'Yes', 'One person, no roommates'], ['Double Sharing AC', inf('Double Sharing AC'), 'One month', 'Attached', 'Yes', 'Two people only']] },
    link: { href: '/single-or-double-room-in-kharadi', label: 'Single or double room in Kharadi' },
  },
  goodluck: {
    first: `Girls-only PG in Viman Nagar for working women and students. From the PG: Symbiosis Law School ${dist(law)}, Symbiosis Centre for Media and Communication ${dist(scmc)}. Meals included.`,
    answer: `${NAME.goodluck} is a girls-only PG where ${goodluckRents()}. Meals are included, pure veg, with Jain options. ${fact('goodluck', 'The address is')}`,
    table: { caption: 'Rooms at Goodluck Girls PG, rent per month', cols: ['Room', 'Rent', 'Deposit', 'Washroom', 'AC', 'Who shares'],
      rows: [['Triple sharing', gl('Triple sharing'), 'One month', 'Attached', 'Extra charge', 'Three women'], ['Double sharing', gl('Double sharing'), 'One month', 'Attached', 'Extra charge', 'Two women'], ['Bigger double room', gl('Bigger double room'), 'One month', 'Attached', 'Extra charge', 'Two women']] },
  },
};
