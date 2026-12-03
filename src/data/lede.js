// Definition-first opening line for the three pages that carry it (version 3: compact, under the title; on a phone it takes the place of the old one-line subtitle). Every figure is read from offers.js and landmarks.js,
// never typed here, so the line can never disagree with the price cards, the commute card or the distance sentence. One sentence, no dates, no claim the page does not already make.
import { offers } from './offers.js';
import { placeOf } from './landmarks.js';
import { NAME } from './names.js';

const card = (key, label) => offers[key].priceCards.find((c) => c.l === label).v;
const eon = placeOf('infinity', 'eon-it-park').min;
// EON IT Park is two phases at two distances (landmarks.js); the km are read from there, one decimal, by road (audit ticket 04, 19 Nov 2026).
const [p1, p2] = placeOf('infinity', 'eon-it-park').phases.map((x) => x.km.toFixed(1));
const sAC = card('infinity', 'Single AC'), dAC = card('infinity', 'Double Sharing AC'), triple = card('goodluck', 'Triple sharing');

export const lede = {
  '/pg-in-kharadi': `Housed Infinity PG is a PG in Kharadi, Pune for working professionals: Single AC ${sAC} and Double Sharing AC ${dAC} per person a month, meals included, near EON IT Park.`,
  '/pg-near-eon-it-park': `${NAME.infinity} is a PG near EON IT Park in Kharadi, Pune for working professionals, ${p1} km by road from Phase 1 and ${p2} km from Phase 2, with rooms from ${dAC} per person a month, meals included, on a 3-month lock-in.`,
  '/girls-pg-in-viman-nagar': `Goodluck Girls PG is a PG in Viman Nagar, Pune, girls only: pure veg, meals included, near Symbiosis Law School, triple sharing ${triple} a month.`,
};
