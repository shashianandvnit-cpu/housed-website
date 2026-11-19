// D test (Shashi 19 Nov 2026, "Hidden on-page factors (D) taken as a contained test"): extra on-page text for exactly two pages, /pg-near-eon-it-park and /pg-in-viman-nagar.
// Nothing here is a new fact: distances come from landmarks.js, rents from offers.js, the address from site.js, the wording rules are the site's own.
// To end the test, delete a key here (or this file and its import in LandmarkPage.astro); the page returns to its earlier build.
import { eonIs, nearestFirst, placeOf, km } from './landmarks.js';
import { offers } from './offers.js';
import { places } from './site.js';
import { GOODLUCK_AC } from './goodluck-ac.js';

const rateI = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
const rateG = (label) => offers.goodluck.rows.find((r) => r.k === label).v;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Escape the text, then wrap the first occurrence of each term in <strong>. Terms are matched as written (case-sensitive). */
export const boldTerms = (text, terms) => terms.reduce((s, t) => s.replace(esc(t), `<strong>${esc(t)}</strong>`), esc(text));

export const dTest = {
  '/pg-near-eon-it-park': {
    bold: ['EON IT Park', 'Pune Nagar Road'],
    altSuffix: ', a PG for working professionals near EON IT Park, Kharadi, Pune',
    heading: 'PG near EON IT Park at a glance',
    h3: 'Housed Infinity PG, Kharadi',
    h4: { h: 'PG for working professionals near EON IT Park', p: `${eonIs(' from the PG')}.`, bold: ['EON IT Park'] },
    h5: { h: 'Single AC and Double Sharing AC rooms near EON IT Park', p: `Single AC ${rateI('Single AC')} a month and Double Sharing AC ${rateI('Double Sharing AC')} per person a month, both with meals included.`, bold: ['Single AC', 'Double Sharing AC'] },
    h6: { h: 'Meals included at the PG near EON IT Park', p: 'Pure vegetarian meals are included in the rent.', bold: ['Pure vegetarian meals'] },
    more: {
      summary: 'More about this PG near EON IT Park',
      paragraphs: [
        `Looking for a PG near me in Kharadi? Housed Infinity PG is a PG near EON IT Park for working professionals, on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi, Pune. ${eonIs(' from the PG')}.`,
        'Other ways people search for it: paying guest near EON IT Park, PG in Kharadi near EON IT Park, PG near EON Free Zone, PG for working professionals near me in Kharadi, PG near International Tech Park in Kharadi.',
        `The rooms are Single AC at ${rateI('Single AC')} a month and Double Sharing AC at ${rateI('Double Sharing AC')} per person a month, with meals included and electricity on actuals. ${places.infinity.address}.`,
      ],
      bold: ['PG near me in Kharadi', 'PG near EON IT Park', 'paying guest near EON IT Park'],
    },
  },
  '/pg-in-viman-nagar': {
    bold: ['PG for women only', 'Viman Nagar'],
    altSuffix: ', Goodluck Girls PG, a women-only PG in Viman Nagar, Pune',
    heading: 'PG in Viman Nagar for women at a glance',
    h3: 'Goodluck Girls PG, Viman Nagar',
    h4: { h: "Women's PG in Viman Nagar, pure veg", p: 'Women only: working women and Symbiosis students. Pure vegetarian meals with Jain options are included.', bold: ['Women only', 'Jain options'] },
    h5: { h: 'Girls PG in Viman Nagar near Symbiosis', p: `From the PG by road, nearest first: ${nearestFirst('goodluck', ['symbiosis-scmc', 'symbiosis-law-school'])}.`, bold: ['by road'] },
    h6: { h: 'Triple, double and single rooms in Viman Nagar', p: `Triple sharing ${rateG('Triple sharing')} a month, double sharing from ${rateG('Double from')} and single from ${rateG('Single from')}. ${GOODLUCK_AC} Electricity on actuals.`, bold: ['Triple sharing'] },
    more: {
      summary: 'More about this PG in Viman Nagar',
      paragraphs: [
        `Looking for a ladies PG near me in Viman Nagar? Goodluck Girls PG is a PG for women only in Viman Nagar, Pune, for working women and Symbiosis students. The Symbiosis Centre for Media and Communication is ${km(placeOf('goodluck', 'symbiosis-scmc'))} by road and Symbiosis Law School ${km(placeOf('goodluck', 'symbiosis-law-school'))}.`,
        "Other ways people search for it: girls PG in Viman Nagar, women's PG in Viman Nagar, paying guest for women in Viman Nagar, PG for girls near me in Viman Nagar.",
        `Rent is triple sharing ${rateG('Triple sharing')} a month, double sharing from ${rateG('Double from')} and single from ${rateG('Single from')}, with pure vegetarian meals and Jain options included. ${places.goodluck.address}.`,
      ],
      bold: ['ladies PG near me in Viman Nagar', 'girls PG in Viman Nagar', "women's PG in Viman Nagar"],
    },
  },
};
