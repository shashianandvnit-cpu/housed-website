// SEO W1 (26 Oct 2026, operator): the two property pages, /pg-in-kharadi and /girls-pg-in-viman-nagar, each with a query-led title and description, an "At a glance" block, its own
// FAQ, and LocalBusiness data. It lives in this file, not in the shared data files, so no other page's content or sitemap <lastmod> changes. Every figure is read from offers.js,
// landmarks.js and site.js, never typed here. No travel time anywhere: distances are kilometres by road. One Infinity fact is still owed by the operator (the move-in date); it is an "ask" placeholder and carries no fact.
import { offers } from './offers.js';
import { placeOf, km, eonKm, eonIs, officesNamed } from './landmarks.js';
import { GOODLUCK_AC } from './goodluck-ac.js';
import { places, phone } from './site.js';
import { quick, quickFor } from './quick-answers.js';
import { kharadiFaqs, vimanFaqs } from './faqs.js';
import { titleTests } from './title-tests.js';

const ic = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
const gl = (label) => offers.goodluck.rows.find((r) => r.k === label).v;
const eon = placeOf('infinity', 'eon-it-park');
const law = placeOf('goodluck', 'symbiosis-law-school'), scmc = placeOf('goodluck', 'symbiosis-scmc'), sky = placeOf('goodluck', 'sky-one-corporate-park');
const parks = ['poloroche-business-avenue', 'panchshil-business-park-tower-b', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub'].map((id) => placeOf('goodluck', id).km);
const kmRange = `${Math.min(...parks).toFixed(1)} to ${Math.max(...parks).toFixed(1)} km`;
// The answers the site already words one way (the deposit with its refund terms, DC11; parking, 11 Oct 2026; how to book) are taken from faqs.js, so they cannot drift.
const std = (list, q, onPage = false) => { const f = list.find((x) => x.q === q); if (!f) throw new Error(`w1-pages: faqs.js no longer has the question "${q}"`); return { q: f.q, a: onPage ? f.a.replace(/form on the (Infinity|Goodluck) page/, 'form on this page') : f.a }; };
// AI-40 W2 (15 Nov 2026): the advance and the deposit refund, from the wording the site already states (offers.js terms, faqs.js, /terms).
const FEE = offers.infinity.terms.match(/₹[\d,]+(?= pre-booking fee)/)[0];
const advanceFaq = { q: 'Is the advance refunded if I cannot move in?', a: `No. The ${FEE} pre-booking fee is non-refundable if you cancel or do not move in on the date you gave. If you do move in, it is adjusted against your first month's rent.` };
const depositRefundFaq = { q: 'How is the security deposit refunded?', a: 'The deposit is one month. It is refunded online only, never in cash, by the 15th of the month after you leave, once you have cleared your dues, returned the items given to you at onboarding, caused no damage, completed the 30-day notice period and paid on time, and your bank details are correct and complete. Any excess payment is refunded with the deposit. The full terms are on the Terms page.' };
const ASK = `Please ask us on WhatsApp or call ${phone}.`;

export const infinity = {
  title: titleTests.pages['/pg-in-kharadi'].proposed, // title test, 15 Nov 2026 (src/data/title-tests.js)
  description: `PG in Kharadi near ${officesNamed(['eon-it-park'], { firstPhaseOnly: true })}, ${officesNamed(['bny', 'wtc-kharadi'], { longIds: ['wtc-kharadi'] })}: Single AC ${ic('Single AC')}, Double Sharing AC ${ic('Double Sharing AC')}.`,
  commuteHeading: `Offices near the PG: ${officesNamed(undefined, { longIds: ['wtc-kharadi', 'bny'] })}`, // used by /pg-in-kharadi
  glance: [
    `Double Sharing AC ${ic('Double Sharing AC')} per person a month`,
    `Single AC ${ic('Single AC')} a month`,
    'Breakfast and dinner included, all three meals on Saturday and Sunday',
    `Near ${eonKm()} by road`,
    "Deposit one month's rent, lock-in 3 months",
    `Rated ${places.infinity.rating} on Google from ${places.infinity.reviewCount} reviews`,
  ],
  faqs: [
    { q: 'How much is a PG in Kharadi?', a: `A Single AC room is ${ic('Single AC')} a month and a Double Sharing AC room is ${ic('Double Sharing AC')} per person a month, with meals included.` },
    { q: 'Is there a PG near EON IT Park?', a: `Yes. ${eonIs(' from Housed Infinity PG')}.` },
    // The one "without AC" line kept on this page by the operator's 24 Oct 2026 decision, for visitors who ask.
    { q: 'Is there a single room without AC?', a: `A single room without AC is also offered. ${ASK.replace('Please ask', 'Message')}` },
    { q: 'Does the PG in Kharadi include food?', a: 'Yes, breakfast and dinner are included in the rent, and all three meals are served on Saturday and Sunday.' },
    std(kharadiFaqs, 'What is the security deposit?'),
    std(kharadiFaqs, 'Is there a booking fee?'),
    { q: 'What is the earliest move-in date at Housed Infinity PG?', a: ASK },
    std(kharadiFaqs, 'Is parking available?'),
    std(kharadiFaqs, 'How do I book or visit?', true),
    // AI-40 W2 (15 Nov 2026, operator facts): the three upkeep answers are the same at both PGs; the room types are not (Infinity has no triple room, Goodluck does).
    { q: 'What room types does Housed Infinity PG have?', a: `Single and double sharing rooms: Single AC is ${ic('Single AC')} a month, and Double Sharing AC is ${ic('Double Sharing AC')} per person a month, for 2 people only, with meals included.` },
    { q: 'Is pest control done at Housed Infinity PG?', a: 'Yes, pest control is scheduled at Housed Infinity PG.' },
    { q: 'How do I get something repaired at Housed Infinity PG?', a: 'Raise the repair in the Housed app. A technician is resident at the PG.' },
    { q: 'What drinking water does Housed Infinity PG provide?', a: 'Drinking water is RO, bought from an authorised vendor.' },
    advanceFaq,
    depositRefundFaq,
  ],
};
/** /pg-in-kharadi's quick answers: the shared list as it is. Cooking is confirmed by the operator (26 Oct 2026: the Business Profile and /rules say residents may cook in the pantry room), so its answer stays. */
export const infinityQuick = () => quickFor('infinity', 'pg-in-kharadi');

export const goodluck = {
  lede: `Goodluck Girls PG is a PG in Viman Nagar, Pune, girls only: pure veg, breakfast and dinner included, near Symbiosis Law School, triple sharing ${gl('Triple sharing')} a month.`,
  sub: `Goodluck Girls PG · girls only · ${km(law)} to Symbiosis Law School`,
  commuteHeading: 'Places nearby',
  commuteNote: 'Approximate distances by road from the PG. Tap a row for directions in Google Maps.',
  suits: `Goodluck Girls PG is a ladies PG in Viman Nagar, a girls-only PG for working women and Symbiosis students, with breakfast and dinner included. Triple sharing is ${gl('Triple sharing')} with electricity on actuals; Double sharing starts from ${gl('Double from')} and Single from ${gl('Single from')}. It is ${km(law)} from Symbiosis Law School, ${km(scmc)} from the Symbiosis Centre for Media and Communication and ${km(sky)} from Sky One Corporate Park, by road. Residents are 100% female, with a boom barrier, biometric entry, 24/7 CCTV and a guard on duty.`,
  glance: [
    `Triple sharing ${gl('Triple sharing')} a month. ${GOODLUCK_AC}`,
    `Double sharing from ${gl('Double from')}, single from ${gl('Single from')}`,
    'Girls only, for working women and Symbiosis students',
    'Breakfast and dinner included, pure veg with Jain options',
    `Symbiosis Law School ${km(law)} from the PG by road`,
    "Deposit one month's rent, lock-in 3 months",
  ],
  faqs: [
    { q: 'How much is a girls PG in Viman Nagar?', a: `Triple sharing is ${gl('Triple sharing')} a month, double sharing starts from ${gl('Double from')} and single from ${gl('Single from')}. ${GOODLUCK_AC}` },
    { q: 'Is there a girls PG near Symbiosis in Viman Nagar?', a: `Yes, Goodluck Girls PG is ${km(scmc)} from the Symbiosis Centre for Media and Communication and ${km(law)} from Symbiosis Law School, by road.` },
    { q: 'Is Goodluck Girls PG only for girls?', a: 'Yes, it is 100% female only, with no males and no co-ed.' },
    { q: 'Is food included at the girls PG?', a: 'Yes, breakfast and dinner are included, pure veg, cooked in our own kitchen, with Jain options.' },
    { q: 'Does the PG have AC?', a: GOODLUCK_AC },
    { q: 'Is the PG safe for girls?', a: 'Entry is by biometric, there is a boom barrier at the gate, 24/7 CCTV and a guard on duty.' },
    std(vimanFaqs, 'What is the security deposit?'),
    std(vimanFaqs, 'Is there a booking fee?'),
    std(vimanFaqs, 'Is parking available?'),
    std(vimanFaqs, 'How do I book or visit?', true),
    // AI-40 W2 (15 Nov 2026, operator facts): Goodluck has triple sharing as well as double and single, so its room answer never says "single and double only".
    { q: 'What room types does Goodluck Girls PG have?', a: `Triple, double and single sharing rooms: Triple sharing is ${gl('Triple sharing')} a month, Double starts from ${gl('Double from')} and Single from ${gl('Single from')}.` },
    { q: 'Is pest control done at Goodluck Girls PG?', a: 'Yes, pest control is scheduled at Goodluck Girls PG.' },
    { q: 'How do I get something repaired at Goodluck Girls PG?', a: 'Raise the repair in the Housed app. A technician is resident at the PG.' },
    { q: 'What drinking water does Goodluck Girls PG provide?', a: 'Drinking water is RO, bought from an authorised vendor.' },
    advanceFaq,
    depositRefundFaq,
  ],
};
/** /girls-pg-in-viman-nagar's quick answers: the shared list, with the distance answer in kilometres by road (no walk time, no drive time). */
export const goodluckQuick = () => quick('goodluck', 0).map((f) => (/^How far/.test(f.q)
  ? { q: f.q, a: `Symbiosis Law School is about ${km(law)} and the Symbiosis Centre for Media and Communication about ${km(scmc)} from the PG, by road. Sky One Corporate Park is about ${km(sky)}, and Weikfield IT Citi Info Park and the other Viman Nagar business parks are ${kmRange} away.` }
  : f));

/** The page's LodgingBusiness node as LocalBusiness data too (a LodgingBusiness is a LocalBusiness), with the offers of that PG. */
export const asLocalBusiness = (node, offerList) => ({
  ...node,
  '@type': ['LodgingBusiness', 'LocalBusiness'],
  openingHours: 'Mo-Su 00:00-24:00', // operator, 26 Oct 2026: both Business Profiles read open 24 hours
  // "from" prices are minimums (minPrice), not fixed prices.
  ...(offerList ? { makesOffer: offerList.map(([name, price, from]) => ({ '@type': 'Offer', name, description: `${name}: ${from ? 'from ' : ''}₹${Number(price).toLocaleString('en-IN')} a month, meals included`, priceSpecification: { '@type': 'UnitPriceSpecification', [from ? 'minPrice' : 'price']: String(price), priceCurrency: 'INR', unitText: 'MONTH' } })) } : {}),
});
const num = (v) => v.replace(/[^\d]/g, '');
export const goodluckOffers = [['Triple sharing', num(gl('Triple sharing'))], ['Double sharing', num(gl('Double from')), true], ['Single', num(gl('Single from')), true]];
