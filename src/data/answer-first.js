// Released 21 Nov 2026 (Shashi 21 Nov 23:55, brought forward from 25 Nov): the answer-first block, the pricing table and the "Last updated" date on /pg-in-kharadi and /girls-pg-in-viman-nagar.
// Facts only from offers.js, landmarks.js and the corrections log: deposit one month refundable (19 Nov), lock-in 3 months, electricity on actuals. Goodluck: girls only,
// Triple and Double from only (no single, no four-sharing, no AC price). LAST_UPDATED is the day the block's content last changed; bump it with each edit.
import { offers } from './offers.js';
import { placeOf, km } from './landmarks.js';
import { NAME } from './names.js';

import { UPDATED, UPDATED_LABEL } from './updated.js'; // one source for every date the pages state (22 Nov 2026)
export const LAST_UPDATED = UPDATED;
export const LAST_UPDATED_LABEL = UPDATED_LABEL;
const inf = (l) => offers.infinity.priceCards.find((c) => c.l === l).v;
const gl = (k) => offers.goodluck.rows.find((r) => r.k === k).v;
const eon = placeOf('infinity', 'eon-it-park'), scmc = placeOf('goodluck', 'symbiosis-scmc');

export const answerFirst = {
  infinity: {
    answer: `${NAME.infinity} is a PG for working professionals in Kharadi, Pune. Rent is per person per month with meals included: Single AC ${inf('Single AC')} and Double Sharing AC ${inf('Double Sharing AC')}. By road, EON IT Park is ${km(eon)}. The lock-in is 3 months, the deposit is one month and refundable, and electricity is on actuals.`,
    table: { heading: 'Rent for each room', caption: 'Rent per person per month at Housed Infinity PG', cols: ['Room', 'Rent per person per month', 'Who is in the room'],
      rows: [['Single AC', inf('Single AC'), 'One person, no roommates'], ['Double Sharing AC', inf('Double Sharing AC'), 'Two people only']] },
    link: { href: '/single-or-double-room-in-kharadi', label: 'Single or double room in Kharadi' },
  },
  goodluck: {
    answer: `${NAME.goodluck} is a girls-only PG in Viman Nagar, Pune. Triple sharing is ${gl('Triple sharing')} a month and Double sharing starts from ${gl('Double from')}, with pure veg meals included and Jain options. The lock-in is 3 months, the deposit is one month and refundable, and electricity is on actuals. The Symbiosis Centre for Media and Communication is ${km(scmc)} by road.`,
    table: { heading: 'Rent for each room', caption: 'Rent per month at Goodluck Girls PG', cols: ['Room', 'Rent per month'],
      rows: [['Triple sharing', gl('Triple sharing')], ['Double sharing', `From ${gl('Double from')}`]] },
  },
};
