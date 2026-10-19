// Definition-first opening line for the three pages that carry it (version 2: question-led, after the price cards). Every figure is read from offers.js and landmarks.js,
// never typed here, so the line can never disagree with the price cards, the commute card or the distance sentence. One sentence, no dates, no claim the page does not already make.
import { offers } from './offers.js';
import { placeOf } from './landmarks.js';

const card = (key, label) => offers[key].priceCards.find((c) => c.l === label).v;
const eon = placeOf('infinity', 'eon-it-park').min;
const law = placeOf('goodluck', 'symbiosis-law-school').min;
const sAC = card('infinity', 'Single AC'), dAC = card('infinity', 'Double Sharing AC'), triple = card('goodluck', 'Triple sharing');

export const lede = {
  '/pg-in-kharadi': `If you are searching for the best PG in Kharadi, Housed Infinity is a Kharadi PG for working professionals, with Single AC at ${sAC} a month and Double Sharing AC at ${dAC} a month per person, meals included, ${eon} minutes by drive to EON IT Park.`,
  '/pg-near-eon-it-park': `If you want a PG near EON IT Park, Housed Infinity in Kharadi, Pune is ${eon} minutes by drive, with Single AC at ${sAC} a month and Double Sharing AC at ${dAC} a month per person, meals included.`,
  '/girls-pg-in-viman-nagar': `If you are looking for a PG in Viman Nagar, Pune, Housed Goodluck is girls only, with breakfast and dinner included and pure veg, ${law} minutes by drive to Symbiosis Law School and triple sharing at ${triple} a month with electricity on actuals.`,
};
