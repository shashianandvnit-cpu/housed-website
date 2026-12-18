// The answer-first opening (45 to 60 words) and the short summary under it, per release page (19 Dec 2026). Every figure is read from offers.js and landmarks.js.
import { offers } from './offers.js';
import { lede } from './lede.js';
import { placeOf, dist } from './landmarks.js';
import { facts } from './facts.js';
import { NAME } from './names.js';

const inf = (l) => offers.infinity.priceCards.find((c) => c.l === l).v;
const gl = (k) => offers.goodluck.rows.find((r) => r.k === k).v;
const single = inf('Single AC'), double = inf('Double Sharing AC');
const vista = dist(placeOf('infinity', 'city-vista'));
const eon = placeOf('infinity', 'eon-it-park').phases[0].km.toFixed(1);
const scmc = dist(placeOf('goodluck', 'symbiosis-scmc'));
const infSummary = [['Rent', `Single AC ${single} a month, Double Sharing AC ${double} per person a month`], ['Meals', 'Included, pure veg'], ['Nearest', `City Vista, ${vista}`], ['Deposit', 'One month, refundable']];

export const openings = {
  '/pg-in-kharadi': {
    text: `${NAME.infinity} suits working professionals in Kharadi. A Single AC room is ${single} a month. Double Sharing AC is ${double} per person. Meals are included. City Vista is ${vista} from the PG. EON IT Park Phase 1 is ${eon} km by road. The deposit is one month and refundable.`,
    summary: infSummary,
  },
  '/ac-pg-in-kharadi': {
    text: `Both room types at ${NAME.infinity} have AC for working professionals. You pay ${single} a month for a room to yourself, or ${double} each to share, with meals. The PG is ${vista} from City Vista and ${eon} km by road from EON IT Park Phase 1. The refundable deposit is one month.`,
    summary: [['AC rooms', `Single AC ${single}, Double Sharing AC ${double} each`], ['Meals', 'Included, pure veg'], ['Nearest', `City Vista, ${vista}`], ['Deposit', 'One month, refundable']],
  },
  '/pg-near-offices-kharadi': {
    text: `${NAME.infinity} suits people who work at Kharadi's offices. Double Sharing AC is ${double} per person a month, and a Single AC room is ${single}. Meals are included. City Vista is ${vista} from the PG. The deposit is one month and refundable. The lock-in is 3 months.`,
    summary: infSummary,
  },
  '/girls-pg-in-viman-nagar': {
    text: `${NAME.goodluck} suits working women and students in Viman Nagar. At Goodluck, triple sharing is ${gl('Triple sharing')} a month. Goodluck double sharing is ${gl('Double sharing')}, or ${gl('Bigger double room')} for the bigger room. Meals are included. Symbiosis Centre for Media and Communication is ${scmc}. The deposit is one month and refundable.`,
    summary: [['Rent', `Goodluck triple sharing ${gl('Triple sharing')}, double sharing ${gl('Double sharing')} a month`], ['Meals', 'Included, pure veg, Jain options'], ['Nearest', `SCMC, ${scmc}`], ['Deposit', 'One month, refundable']],
  },
  '/pg-near-eon-it-park': {
    text: lede['/pg-near-eon-it-park'], // the page's own opening line (GSC pass and audit ticket 04), already a 45 to 60 word answer
    summary: [['Rent', `From ${double} per person a month, sharing; ${single} for a room to yourself`], ['Meals', 'Included, pure veg'], ['EON IT Park', `Phase 1, ${eon} km by road`], ['Deposit', 'One month, refundable']],
  },
  '/single-room-pg-in-kharadi': {
    text: `${NAME.infinity} has a private single room with AC for one working professional in Kharadi. The rent is ${single} a month with meals included. The room has an attached washroom. City Vista is ${vista} from the PG. The deposit is one month and refundable.`,
    summary: [['Single room', `${single} a month, meals included`], ['Meals', 'Included, pure veg'], ['Nearest', `City Vista, ${vista}`], ['Deposit', 'One month, refundable']],
  },
  '/about': {
    text: `Housed runs two PGs in Pune. Housed Infinity PG in Kharadi is for working professionals. Goodluck Girls PG in Viman Nagar is for women. Rents start from ${double} per person at Infinity and ${gl('Triple sharing')} at Goodluck. Meals are included. City Vista is ${vista} from Infinity. The deposit is one month and refundable.`,
    summary: [['Started', `${facts.since}, with Goodluck`], ['Infinity', `${facts.infinity.beds} beds, opened ${facts.infinity.opened}`], ['Goodluck', `${facts.goodluck.beds} beds, opened ${facts.goodluck.opened}`]],
  },
};
