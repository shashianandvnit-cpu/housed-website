// The answer-first opening (45 to 60 words) and the short summary under it, per release page (19 Dec 2026). Every figure is read from offers.js and landmarks.js.
import { offers } from './offers.js';
import { placeOf, dist } from './landmarks.js';
import { facts } from './facts.js';

const inf = (l) => offers.infinity.priceCards.find((c) => c.l === l).v;
const gl = (k) => offers.goodluck.rows.find((r) => r.k === k).v;
const single = inf('Single AC'), double = inf('Double Sharing AC');
const vista = dist(placeOf('infinity', 'city-vista'));
const eon = placeOf('infinity', 'eon-it-park').phases[0].km.toFixed(1);
const scmc = dist(placeOf('goodluck', 'symbiosis-scmc'));
const infSummary = [['Rent', `Single AC ${single}, Double Sharing AC ${double} per person, a month`], ['Meals', 'Included, pure veg'], ['Nearest', `City Vista, ${vista}`], ['Deposit', 'One month, refundable']];

export const openings = {
  '/pg-in-kharadi': {
    text: `Housed Infinity PG suits working professionals in Kharadi. A Single AC room is ${single} a month. Double Sharing AC is ${double} per person. Meals are included. City Vista is ${vista} from the PG. EON IT Park Phase 1 is ${eon} km by road. The deposit is one month and refundable.`,
    summary: infSummary,
  },
  '/ac-pg-in-kharadi': {
    text: `The AC rooms at Housed Infinity PG suit working professionals. A Single AC room is ${single} a month. Double Sharing AC is ${double} per person. Meals are included. City Vista is ${vista} from the PG. EON IT Park Phase 1 is ${eon} km by road. The deposit is one month and refundable.`,
    summary: infSummary,
  },
  '/pg-near-offices-kharadi': {
    text: `Housed Infinity PG suits people who work at Kharadi's offices. Double Sharing AC is ${double} per person a month, and a Single AC room is ${single}. Meals are included. City Vista is ${vista} from the PG. The deposit is one month and refundable. The lock-in is 3 months.`,
    summary: infSummary,
  },
  '/girls-pg-in-viman-nagar': {
    text: `Goodluck Girls PG suits working women and students in Viman Nagar. Triple sharing is ${gl('Triple sharing')} a month. Double sharing is ${gl('Double sharing')}, or ${gl('Bigger double room')} for the bigger room. Meals are included. Symbiosis Centre for Media and Communication is ${scmc}. The deposit is one month and refundable.`,
    summary: [['Rent', `Triple ${gl('Triple sharing')}, Double ${gl('Double sharing')} a month`], ['Meals', 'Included, pure veg, Jain options'], ['Nearest', `SCMC, ${scmc}`], ['Deposit', 'One month, refundable']],
  },
  '/about': {
    text: `Housed runs two PGs in Pune. Housed Infinity PG in Kharadi is for working professionals. Goodluck Girls PG in Viman Nagar is for women. Rents start from ${double} per person at Infinity and ${gl('Triple sharing')} at Goodluck. Meals are included. City Vista is ${vista} from Infinity. The deposit is one month and refundable.`,
    summary: [['Started', `${facts.since}, with Goodluck`], ['Infinity', `${facts.infinity.beds} beds, opened ${facts.infinity.opened}`], ['Goodluck', `${facts.goodluck.beds} beds, opened ${facts.goodluck.opened}`]],
  },
};
