// Definition-first opening line for the three pages that carry it (version 3: compact, under the title; on a phone it takes the place of the old one-line subtitle). Every figure is read from offers.js and landmarks.js,
// never typed here, so the line can never disagree with the price cards, the commute card or the distance sentence. One sentence, no dates, no claim the page does not already make.
import { offers } from './offers.js';
import { placeOf } from './landmarks.js';

const card = (key, label) => offers[key].priceCards.find((c) => c.l === label).v;
const eon = placeOf('infinity', 'eon-it-park').min;
const law = placeOf('goodluck', 'symbiosis-law-school').min;
const sAC = card('infinity', 'Single AC'), dAC = card('infinity', 'Double Sharing AC'), triple = card('goodluck', 'Triple sharing');

export const lede = {
  '/pg-in-kharadi': `Housed Infinity is a PG in Kharadi, Pune for working professionals: Single AC ${sAC} and Double Sharing AC ${dAC} per person a month, meals included, near EON IT Park.`,
  '/pg-near-eon-it-park': `Housed Infinity is a PG near EON IT Park, Kharadi, by EON Free Zone and International Tech Park, in Tulaja Bhawani Nagar, Pune Nagar Road, near Chandan Marbles: Single AC ${sAC} and Double Sharing AC ${dAC} per person a month, meals included.`,
  '/girls-pg-in-viman-nagar': `Housed Goodluck is a PG in Viman Nagar, Pune, girls only: pure veg, breakfast and dinner included, ${law} minutes by drive to Symbiosis Law School, triple sharing ${triple} a month.`,
};
