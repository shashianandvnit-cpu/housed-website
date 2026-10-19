// Definition-first opening line for the three pages that carry it (version 1: plain, under the title). Every figure is read from offers.js and landmarks.js,
// never typed here, so the line can never disagree with the price cards, the commute card or the distance sentence. One sentence, no dates, no claim the page does not already make.
import { offers } from './offers.js';
import { placeOf } from './landmarks.js';

const card = (key, label) => offers[key].priceCards.find((c) => c.l === label).v;
const eon = placeOf('infinity', 'eon-it-park').min;
const law = placeOf('goodluck', 'symbiosis-law-school').min;
const sAC = card('infinity', 'Single AC'), dAC = card('infinity', 'Double Sharing AC'), triple = card('goodluck', 'Triple sharing');

export const lede = {
  '/pg-in-kharadi': `Housed Infinity is a PG in Kharadi, Pune for working professionals, with Single AC rooms at ${sAC} a month and Double Sharing AC rooms at ${dAC} a month per person, meals included, and it is ${eon} minutes by drive to EON IT Park.`,
  '/pg-near-eon-it-park': `Housed Infinity is a PG near EON IT Park, in Kharadi, Pune: ${eon} minutes by drive, with Single AC rooms at ${sAC} a month and Double Sharing AC rooms at ${dAC} a month per person, meals included.`,
  '/girls-pg-in-viman-nagar': `Housed Goodluck is a PG in Viman Nagar, Pune, for girls only: breakfast and dinner are included and pure veg, Symbiosis Law School is ${law} minutes by drive, and triple sharing is ${triple} a month with electricity on actuals.`,
};
