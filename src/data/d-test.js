// D (Shashi 19 Nov 2026): extra on-page text. A contained test on /pg-near-eon-it-park and /pg-in-viman-nagar (20:46), then site-wide on every property and local page (22:09).
// Nothing here is a new fact: distances come from landmarks.js, rents from offers.js, the address from site.js, the wording rules are the site's own.
// To end it on a page, delete its key here; to end it everywhere, empty `dTest`. The page returns to its earlier build. Revert rule: see reports/web_d_sitewide_2026-11-19.md.
import { eonIs, nearestFirst, placeOf, km } from './landmarks.js';
import { offers } from './offers.js';
import { places } from './site.js';
import { GOODLUCK_AC } from './goodluck-ac.js';
import { linkPhrases } from './page-links.js';

const rateI = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
const rateG = (label) => offers.goodluck.rows.find((r) => r.k === label).v;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Escape the text, then wrap the first occurrence of each term in <strong>. Terms are matched as written (case-sensitive). */
const inf = (id) => km(placeOf('infinity', id));
export const boldTerms = (text, terms) => linkPhrases(terms.reduce((s, t) => s.replace(esc(t), `<strong>${esc(t)}</strong>`), esc(text)));


// The facts, each already on the pages that use it.
const I = {
  dist: `${eonIs(' from the PG')}.`,
  rent: `Single AC ${rateI('Single AC')} a month and Double Sharing AC ${rateI('Double Sharing AC')} per person a month, both with meals included.`,
  // Two more wordings of the same two distances, so the three Kharadi pages do not repeat one sentence (the WB2 duplication limit).
  dist2: `By road the PG is ${placeOf('infinity', 'eon-it-park').phases[0].km.toFixed(1)} km from EON IT Park ${placeOf('infinity', 'eon-it-park').phases[0].label} and ${placeOf('infinity', 'eon-it-park').phases[1].km.toFixed(1)} km from ${placeOf('infinity', 'eon-it-park').phases[1].label}.`,
  dist3: `The distance by road to EON IT Park is ${placeOf('infinity', 'eon-it-park').phases[0].km.toFixed(1)} km for ${placeOf('infinity', 'eon-it-park').phases[0].label} and ${placeOf('infinity', 'eon-it-park').phases[1].km.toFixed(1)} km for ${placeOf('infinity', 'eon-it-park').phases[1].label}.`,
  dist4: `From the PG, EON IT Park ${placeOf('infinity', 'eon-it-park').phases[0].label} is ${placeOf('infinity', 'eon-it-park').phases[0].km.toFixed(1)} km by road, and ${placeOf('infinity', 'eon-it-park').phases[1].label} is ${placeOf('infinity', 'eon-it-park').phases[1].km.toFixed(1)} km.`,
  meal: 'Pure vegetarian meals are included in the rent.',
  addr: `${places.infinity.address}.`,
};
const G = {
  who: 'Women only: working women and Symbiosis students. Pure vegetarian meals with Jain options are included.',
  dist: `From the PG by road, nearest first: ${nearestFirst('goodluck', ['symbiosis-scmc', 'symbiosis-law-school'])}.`,
  distLong: `The Symbiosis Centre for Media and Communication is ${km(placeOf('goodluck', 'symbiosis-scmc'))} by road and Symbiosis Law School ${km(placeOf('goodluck', 'symbiosis-law-school'))}.`,
  rent: `Triple sharing ${rateG('Triple sharing')} a month, double sharing from ${rateG('Double from')} and single from ${rateG('Single from')}. ${GOODLUCK_AC} Electricity on actuals.`,
  rentLong: `Rent is triple sharing ${rateG('Triple sharing')} a month, double sharing from ${rateG('Double from')} and single from ${rateG('Single from')}, with pure vegetarian meals and Jain options included.`,
  addr: `${places.goodluck.address}.`,
};
const NEAR = (list) => `Other ways people search for it: ${list.join(', ')}.`;

/** One entry. topic = the page's own phrase; the three headings and the lead of the accordion carry it. */
const entry = ({ prop, topic, alt, bold = [], h4, h5, h6, nearMe, lead, variants, more = [], rent }) => {
  const inf_ = prop === 'infinity';
  return {
    bold,
    altSuffix: alt,
    heading: `${topic} at a glance`,
    h3: inf_ ? 'Housed Infinity PG, Kharadi' : 'Goodluck Girls PG, Viman Nagar',
    h4, h5, h6,
    more: {
      summary: `More about ${topic}`,
      paragraphs: [`Looking for a ${nearMe}? ${lead}`, NEAR(variants), ...more, inf_ ? (rent ?? I.rent) : G.rentLong],
      bold: [nearMe, ...variants.slice(0, 2)],
    },
  };
};
const kharadiRows = (h5, h6, rent = I.rent, meal = I.meal) => ({ h5: { h: h5, p: rent, bold: ['Single AC', 'Double Sharing AC'] }, h6: { h: h6, p: meal, bold: [meal.match(/pure vegetarian( meals)?/i)[0]] } });
const vimanRows = (h5, h6, p5 = G.dist, b5 = ['by road']) => ({ h5: { h: h5, p: p5, bold: b5 }, h6: { h: h6, p: G.rent, bold: ['Triple sharing'] } });

export const dTest = {
  '/pg-near-eon-it-park': entry({
    prop: 'infinity', topic: 'PG near EON IT Park', alt: ', a PG for working professionals near EON IT Park, Kharadi, Pune', bold: ['EON IT Park', 'Pune Nagar Road'],
    h4: { h: 'PG for working professionals near EON IT Park', p: I.dist4, bold: ['EON IT Park'] },
    ...kharadiRows('Single AC and Double Sharing AC rooms near EON IT Park', 'Meals included at the PG near EON IT Park'),
    nearMe: 'PG near me close to EON IT Park',
    lead: `Housed Infinity PG is a PG near EON IT Park for working professionals, on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi, Pune. ${I.dist4} For the rooms, see the PG for working professionals near Kharadi page.`,
    variants: ['paying guest near EON IT Park', 'PG in Kharadi near EON IT Park', 'PG near EON Free Zone', 'PG for working professionals near me in Kharadi', 'PG near International Tech Park in Kharadi'],
  }),
  '/pg-in-viman-nagar': entry({
    prop: 'goodluck', topic: 'PG in Viman Nagar for women', alt: ', Goodluck Girls PG, a women-only PG in Viman Nagar, Pune', bold: ['PG for women only', 'Viman Nagar'],
    h4: { h: "Women's PG in Viman Nagar, pure veg", p: G.who, bold: ['Women only', 'Jain options'] },
    ...vimanRows('Girls PG in Viman Nagar near Symbiosis', 'Triple, double and single rooms in Viman Nagar'),
    nearMe: 'ladies PG near me in Viman Nagar',
    lead: `Goodluck Girls PG is a PG for women only in Viman Nagar, Pune, for working women and Symbiosis students. ${G.distLong}`,
    variants: ['girls PG in Viman Nagar', "women's PG in Viman Nagar", 'paying guest for women in Viman Nagar', 'PG for girls near me in Viman Nagar'],
  }),
  '/pg-in-kharadi': entry({
    prop: 'infinity', topic: 'PG in Kharadi', alt: `, ${places.infinity.gbp}`, bold: ['PG in Kharadi'],
    h4: { h: 'PG in Kharadi for working professionals', p: `Housed Infinity PG is a PG for working professionals in Kharadi, Pune. ${I.dist2}`, bold: ['PG in Kharadi'] },
    ...kharadiRows('Single AC and Double Sharing AC rooms in Kharadi', 'Meals included at the PG in Kharadi', `At the PG in Kharadi, Single AC is ${rateI('Single AC')} a month and Double Sharing AC is ${rateI('Double Sharing AC')} per person a month, meals included.`, 'Meals at the PG in Kharadi are pure vegetarian and included in the rent.'),
    rent: `At the PG in Kharadi, Single AC is ${rateI('Single AC')} a month and Double Sharing AC is ${rateI('Double Sharing AC')} per person a month, meals included.`,
    nearMe: 'PG near me in Kharadi',
    lead: `Housed Infinity PG is a PG in Kharadi, Pune for working professionals. ${I.dist2}`,
    variants: ['PG in Kharadi Pune', 'paying guest in Kharadi', 'PG in Kharadi near EON IT Park', 'PG for working professionals in Kharadi', 'PG near me for working professionals in Kharadi'],
  }),
  '/ac-pg-in-kharadi': entry({
    prop: 'infinity', topic: 'AC PG in Kharadi', alt: ', AC rooms for working professionals in Kharadi, Pune', bold: ['AC PG in Kharadi'],
    h4: { h: 'AC PG in Kharadi for working professionals', p: `Housed Infinity PG is a PG for working professionals in Kharadi, Pune, with air-conditioned rooms. ${I.dist3}`, bold: ['AC PG in Kharadi'] },
    ...kharadiRows('AC rooms at the PG in Kharadi: Single AC and Double Sharing AC', 'Meals included with the AC rooms in Kharadi', `The AC rooms: Single AC at ${rateI('Single AC')} a month for one person, Double Sharing AC at ${rateI('Double Sharing AC')} per person a month, meals included.`, 'Meals come with both AC rooms and are pure vegetarian.'),
    rent: `The AC rooms: Single AC at ${rateI('Single AC')} a month for one person, Double Sharing AC at ${rateI('Double Sharing AC')} per person a month, meals included.`,
    nearMe: 'AC PG near me in Kharadi',
    lead: `Housed Infinity PG is an AC PG in Kharadi, Pune for working professionals. ${I.dist3}`,
    variants: ['AC PG in Kharadi Pune', 'PG with AC in Kharadi', 'AC rooms for working professionals in Kharadi', 'paying guest with AC in Kharadi'],
  }),
  '/single-room-pg-in-kharadi': entry({
    prop: 'infinity', topic: 'Single room PG in Kharadi', alt: ', a PG in Kharadi, Pune with private Single AC rooms', bold: ['Single AC room'],
    h4: { h: 'Single room PG in Kharadi for working professionals', p: `Housed Infinity PG is a PG for working professionals in Kharadi, Pune. ${I.dist}`, bold: ['Single room PG in Kharadi'] },
    h5: { h: 'Private Single AC room in Kharadi', p: `Single AC is ${rateI('Single AC')} a month for one person, with no roommate, and meals included.`, bold: ['Single AC'] },
    h6: { h: 'Meals included with the single room in Kharadi', p: I.meal, bold: ['Pure vegetarian meals'] },
    nearMe: 'single room PG near me in Kharadi',
    lead: `Housed Infinity PG is a single room PG in Kharadi, Pune for working professionals. ${I.dist}`,
    variants: ['single room PG in Kharadi Pune', 'private room PG in Kharadi', 'single room for working professionals in Kharadi', 'paying guest single room in Kharadi'],
  }),
  '/working-professionals-pg-kharadi': entry({
    prop: 'infinity', topic: 'PG for working professionals in Kharadi', alt: ', a PG for working professionals in Kharadi, Pune', bold: ['PG for working professionals'],
    h4: { h: 'PG for working professionals in Kharadi, Pune', p: `Housed Infinity PG is a PG for working professionals. ${I.dist}`, bold: ['PG for working professionals'] },
    ...kharadiRows('Single AC and Double Sharing AC rooms for working professionals in Kharadi', 'Meals included for working professionals in Kharadi'),
    nearMe: 'PG for working professionals near me in Kharadi',
    lead: `Housed Infinity PG is a PG for working professionals in Kharadi, Pune. ${I.dist}`,
    variants: ['working professionals PG in Kharadi', 'paying guest for working professionals in Kharadi', 'PG in Kharadi near EON IT Park', 'PG in Kharadi with meals'],
  }),
  '/pg-near-offices-kharadi': entry({
    prop: 'infinity', topic: 'PG near Kharadi offices', alt: ', a PG for working professionals near Kharadi offices and IT parks, Pune', bold: ['PG for working professionals'],
    h4: { h: 'PG near Kharadi offices and IT parks', p: `World Trade Center (WTC) Kharadi is ${inf('wtc-kharadi')} from the PG and Gera Commerzone is ${inf('gera-commerzone')}.`, bold: ['WTC'] },
    ...kharadiRows('Single AC and Double Sharing AC rooms near Kharadi offices', 'Meals included at the PG near Kharadi offices'),
    nearMe: 'PG near me in Kharadi near offices',
    lead: `Housed Infinity PG is a PG for working professionals near Kharadi offices. World Trade Center (WTC) Kharadi is ${inf('wtc-kharadi')} from the PG and Gera Commerzone is ${inf('gera-commerzone')}.`,
    variants: ['PG near WTC Kharadi', 'PG near Gera Commerzone', 'PG near ITPP Kharadi', 'paying guest near Kharadi offices'],
  }),
  '/girls-pg-in-viman-nagar': entry({
    prop: 'goodluck', topic: 'Girls PG in Viman Nagar', alt: `, ${places.goodluck.gbp}`, bold: ['Girls PG in Viman Nagar'],
    h4: { h: 'Girls PG in Viman Nagar for working women and students', p: G.who, bold: ['Women only', 'Jain options'] },
    ...vimanRows('Girls PG in Viman Nagar near Symbiosis', 'Triple, double and single rooms in Viman Nagar'),
    nearMe: 'girls PG near me in Viman Nagar',
    lead: `Goodluck Girls PG is a girls PG in Viman Nagar, Pune, for working women and Symbiosis students. ${G.distLong}`,
    variants: ['ladies PG in Viman Nagar', 'women PG in Viman Nagar', 'female PG in Viman Nagar', 'paying guest for girls in Viman Nagar'],
  }),
  '/working-women-pg-viman-nagar': entry({
    prop: 'goodluck', topic: 'Working women PG in Viman Nagar', alt: undefined, bold: ['Working women PG in Viman Nagar'],
    h4: { h: 'Working women PG in Viman Nagar, pure veg', p: G.who, bold: ['Women only', 'Jain options'] },
    ...vimanRows('Working women PG in Viman Nagar near Symbiosis', 'Triple, double and single rooms for working women in Viman Nagar'),
    nearMe: 'working women PG near me in Viman Nagar',
    lead: `Goodluck Girls PG is a PG for working women in Viman Nagar, Pune. ${G.distLong}`,
    variants: ['PG for working women in Viman Nagar', 'ladies PG for working women in Viman Nagar', 'paying guest for working women in Viman Nagar', 'women PG in Viman Nagar'],
  }),
  '/pg-near-symbiosis-viman-nagar': entry({
    prop: 'goodluck', topic: 'Girls PG near Symbiosis', alt: ', a girls PG near Symbiosis in Viman Nagar, Pune', bold: ['Girls PG near Symbiosis'],
    h4: { h: 'Girls PG near Symbiosis in Viman Nagar', p: G.who, bold: ['Women only', 'Jain options'] },
    ...vimanRows('Distances to Symbiosis from the girls PG', 'Triple, double and single rooms near Symbiosis'),
    nearMe: 'girls PG near me near Symbiosis in Viman Nagar',
    lead: `Goodluck Girls PG is a girls-only PG in Viman Nagar, Pune, near Symbiosis. ${G.distLong}`,
    variants: ['PG near Symbiosis Viman Nagar', 'ladies PG near Symbiosis', 'paying guest for girls near Symbiosis', 'women PG near Symbiosis Law School'],
  }),
  '/pg-near-business-parks-viman-nagar': entry({
    prop: 'goodluck', topic: 'PG near Viman Nagar offices', alt: ', Goodluck Girls PG, a PG for women near Viman Nagar offices', bold: ['PG for women only'],
    h4: { h: "Women's PG near Viman Nagar offices", p: G.who, bold: ['Women only', 'Jain options'] },
    ...vimanRows('PG near Viman Nagar business parks', 'Triple, double and single rooms near Viman Nagar offices', `From the PG by road, nearest first: ${nearestFirst('goodluck', ['panchshil-business-park-tower-b', 'solitaire-business-hub', 'poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park'])}.`),
    nearMe: 'PG for women near me in Viman Nagar offices',
    lead: `Goodluck Girls PG is a PG for women only in Viman Nagar, Pune. Panchshil Business Park Tower B is ${km(placeOf('goodluck', 'panchshil-business-park-tower-b'))} from the PG and Solitaire Business Hub is ${km(placeOf('goodluck', 'solitaire-business-hub'))}.`,
    variants: ['PG near Viman Nagar business parks', 'women PG near Panchshil Business Park', 'ladies PG near Solitaire Business Hub', 'paying guest for working women near Viman Nagar offices'],
  }),
};
