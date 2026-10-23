// "Quick answers": the eight things a renter asks first, per PG, from the operator's answer sheet of 16 Oct 2026. They are shown in the body of the property,
// landmark, AC and working-women pages and on /faq, and merged (deduplicated by question) into each page's one FAQPage.
// Each answer has three wordings, one per page of the PG, with the same facts: the three Kharadi pages may not share exact sentences (WB2, under 15%),
// and the three Goodluck pages follow the same practice. Variant 0 is the property page's and the one /faq shows.
// Prices and drive times are read from offers.js and landmarks.js, never typed here. The Kharadi distance is the operator's standard (kharadiDistance in landmarks.js,
// 16 Oct 2026, reworded 17 Oct 2026); the offices within 2 km are named from kharadiNear(), never typed here.
import { offers } from './offers.js';
import { placeOf, km, kharadiNear } from './landmarks.js';

const rate = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
const gl = (label) => offers.goodluck.rows.find((r) => r.k === label).v;
const m = (key, id) => placeOf(key, id).min;
const eon = m('infinity', 'eon-it-park'), city = m('infinity', 'city-vista'), pbh = m('infinity', 'panchshil-business-hub');
const scmc = m('goodluck', 'symbiosis-scmc'), law = m('goodluck', 'symbiosis-law-school');
const near = ['poloroche-business-avenue', 'panchshil-business-park-tower-b', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub'].map((id) => m('goodluck', id));
const lo = Math.min(...near), hi = Math.max(...near);
const NEAR = kharadiNear(); // the offices within 2 km (the long form of WTC at its first mention on a page, GE1), and their minutes
const range = (a, b) => (a === b ? `${a} minutes` : `${a} to ${b} minutes`);
const skyKm = km(placeOf('goodluck', 'sky-one-corporate-park'));
const FEE = ['A ₹1,000 pre-booking fee holds the room and is adjusted against rent.', 'A ₹1,000 pre-booking fee holds the room, and the amount is adjusted against rent.', 'The room is held with a ₹1,000 pre-booking fee, which is adjusted against rent.'];
const same = (a, b) => (a === b ? `${a} minutes` : `${a} and ${b} minutes`);
const PHONE = '080005 80800';

// [question, answer] x 3 wordings per topic. The Infinity pages: /pg-in-kharadi, /ac-pg-in-kharadi, /pg-near-eon-it-park.
// The Goodluck pages: /girls-pg-in-viman-nagar, /pg-near-symbiosis-viman-nagar, /working-women-pg-viman-nagar.
const infinity = [
  [
    ['Who is Housed Infinity in Kharadi for?', 'Housed Infinity is a co-living PG for working professionals in Kharadi, Pune.'],
    ['Who can stay at the Housed Infinity AC PG?', 'The AC PG is open to working professionals who live together in a co-living house in Kharadi.'],
    ['Who stays at the PG near EON IT Park?', 'Working professionals live here: Housed Infinity is a co-living PG close to EON IT Park.'],
  ],
  [
    ['What are the room types and prices at Housed Infinity?', `A single AC room is ${rate('Single AC')} a month, a single non-AC room is ${rate('Single non-AC')} a month and a double sharing AC room is ${rate('Double Sharing AC')} per person a month. The two AC rooms are air-conditioned; the single non-AC room is not.`],
    ['Which rooms have AC, and what do they cost?', `Single AC is ${rate('Single AC')} a month and double sharing AC is ${rate('Double Sharing AC')} per person a month. The single non-AC room, at ${rate('Single non-AC')} a month, has no AC.`],
    ['What does a room cost at the PG near EON IT Park?', `Rent is ${rate('Single AC')} for a single AC room, ${rate('Single non-AC')} for a single non-AC room and ${rate('Double Sharing AC')} per person for a double sharing AC room, each by the month.`],
  ],
  [
    ['What is included in the rent at Housed Infinity?', 'Rent covers meals, WiFi, housekeeping, maintenance, security, power backup and two-wheeler parking. Electricity is billed on actuals. There is no other monthly charge.'],
    ['What does the rent cover at the AC PG?', 'The rent covers meals, WiFi, housekeeping, maintenance, security, power backup and two-wheeler parking. Electricity is billed on actuals, and there is no other monthly charge.'],
    ['What do I get for the rent near EON IT Park?', 'For the rent you get meals, WiFi, housekeeping, maintenance, security, power backup and two-wheeler parking. You pay for electricity on actuals, and there is no other monthly charge.'],
  ],
  [
    ['What meals does Housed Infinity serve?', 'Meals are pure vegetarian. From Monday to Friday you get breakfast and dinner. On Saturday and Sunday you get all three meals.'],
    ['Is the food at the AC PG vegetarian, and how many meals are there?', 'The food is pure vegetarian. Breakfast and dinner are served Monday to Friday, and all three meals are served on Saturday and Sunday.'],
    ['What food do residents get near EON IT Park?', 'Pure vegetarian meals are served. Weekdays have breakfast and dinner, and weekends have breakfast, lunch and dinner.'],
  ],
  [
    ['Can I cook at Housed Infinity?', 'Yes, residents can cook. Cooking is in the pantry room, as set out in the House rules.'],
    ['Is cooking allowed at the AC PG?', 'Residents are allowed to cook, in the pantry room. The House rules say how to use it.'],
    ['Can residents cook near EON IT Park?', 'Yes. Residents can cook in the pantry room, following the House rules.'],
  ],
  [
    ['How far is Housed Infinity from EON IT Park and other offices?', `Housed Infinity is near EON IT Park, ${km(placeOf('infinity', 'eon-it-park'))} by road. ${NEAR.list} are each within 2 km.`],
    ['How far is the AC PG from EON IT Park?', `The PG is near EON IT Park, about ${km(placeOf('infinity', 'eon-it-park'))} by road. ${NEAR.list} are all within 2 km.`],
    ['Which offices are close to the PG near EON IT Park?', `EON IT Park is close, about ${km(placeOf('infinity', 'eon-it-park'))} by road. Within 2 km are ${NEAR.list}.`],
  ],
  [
    ['Are rooms available now at Housed Infinity?', `Yes, rooms are available now, and we can move you in at short notice. Message us on WhatsApp or call ${PHONE} to arrange a visit.`],
    ['How soon can I move in to the AC PG?', `Rooms are available now, so you can move in at short notice. WhatsApp us or call ${PHONE} and we will arrange a visit.`],
    ['Is a room available near EON IT Park right now?', `Yes, rooms are available now, with move-in at short notice. Contact us on WhatsApp or at ${PHONE} to see the PG.`],
  ],
  [
    ['What are the deposit, lock-in and notice terms at Housed Infinity?', 'The deposit is one month\'s rent, the lock-in is 3 months and the notice period is one month. There is no brokerage. The deposit is refunded as per the Terms page. ' + FEE[0]],
    ['What are the lock-in, notice and deposit at the AC PG?', 'There is a 3-month lock-in and a 1-month notice period. The deposit is one month\'s rent, refunded as per the Terms page, and there is no brokerage. ' + FEE[1]],
    ['Is there brokerage, and what is the deposit near EON IT Park?', 'There is no brokerage. The deposit is one month\'s rent and is refunded as per the Terms page, with a 3-month lock-in and one month\'s notice. ' + FEE[2]],
  ],
];

const goodluck = [
  [
    ['Who is Housed Goodluck in Viman Nagar for?', 'Housed Goodluck is a PG for women in Viman Nagar, Pune. Students and working professionals stay here in about equal numbers.'],
    ['Who stays at the PG near Symbiosis?', 'Housed Goodluck is a PG for women near Symbiosis. Students and working professionals live here in about equal numbers.'],
    ['Is Housed Goodluck for working women or students?', 'Both. It is a PG for women, and working professionals and students live here in about equal numbers.'],
  ],
  [
    ['What are the room types and prices at Housed Goodluck?', `Triple sharing is ${gl('Triple sharing')} a month, double sharing is from ${gl('Double from')} and single is from ${gl('Single from')}. The prices are without AC. AC is available on request at an extra charge.`],
    ['What does a bed cost at the PG near Symbiosis?', `A triple sharing room is ${gl('Triple sharing')} a month. Double sharing rooms start from ${gl('Double from')} and single rooms from ${gl('Single from')}. The prices are without AC, which can be added on request at an extra charge.`],
    ['Which rooms can a working woman choose, and at what price?', `Choose triple sharing at ${gl('Triple sharing')} a month, double sharing from ${gl('Double from')} or single from ${gl('Single from')}. The prices are without AC; AC is on request, at an extra charge.`],
  ],
  [
    ['What is included in the rent at Housed Goodluck?', 'Meals, WiFi and housekeeping are included in the rent. Electricity is charged on actuals.'],
    ['What does the rent include near Symbiosis?', 'The rent includes meals, WiFi and housekeeping, and electricity is charged on actuals.'],
    ['What is covered by the rent for working women?', 'Rent covers meals, WiFi and housekeeping. Electricity is billed on actuals.'],
  ],
  [
    ['What meals does Housed Goodluck serve?', 'Meals are pure vegetarian, with Jain options. Breakfast and dinner are included.'],
    ['Is the food pure veg, and are Jain meals served?', 'The food is pure vegetarian, and Jain options are available. Breakfast and dinner are part of the rent.'],
    ['What do meals look like at Housed Goodluck?', 'Pure vegetarian meals with Jain options are served. Breakfast and dinner come with the room.'],
  ],
  [
    ['Can I cook at Housed Goodluck?', 'Mini cooking is allowed, as set out in the House rules.'],
    ['Is cooking allowed near Symbiosis?', 'Yes, mini cooking is allowed, in line with the House rules.'],
    ['Can I do mini cooking at Housed Goodluck?', 'Mini cooking is allowed for residents, following the House rules.'],
  ],
  [
    ['How far is Housed Goodluck from Symbiosis and the offices nearby?', `Both Symbiosis campuses are within walking distance. Sky One Corporate Park is about ${skyKm}, a 20-minute walk. By drive, Symbiosis Centre for Media and Communication is ${scmc} minutes and Symbiosis Law School ${law} minutes. Weikfield IT Citi Info Park, Sky One and the other Viman Nagar business parks are ${range(lo, hi)} by drive.`],
    ['Can I walk to Symbiosis from the PG?', `Yes. Both Symbiosis campuses are within walking distance. Sky One Corporate Park is about ${skyKm}, a 20-minute walk. By drive, the Centre for Media and Communication is ${scmc} minutes and Symbiosis Law School ${law} minutes away.`],
    ['How far are Sky One and the offices from the PG?', `Both Symbiosis campuses are within walking distance. Sky One Corporate Park is about ${skyKm} away, a 20-minute walk. Weikfield IT Citi Info Park and the other Viman Nagar business parks are ${range(lo, hi)} by drive.`],
  ],
  [
    ['Are beds available now at Housed Goodluck?', `Yes, beds are available now. Message us on WhatsApp or call ${PHONE} to arrange a visit.`],
    ['Is a bed available near Symbiosis now?', `Yes, beds are available now. WhatsApp us or call ${PHONE} to arrange a visit.`],
    ['Can a working woman move in now?', `Beds are available now. Contact us on WhatsApp or at ${PHONE} to visit.`],
  ],
  [
    ['What are the deposit, lock-in and notice terms at Housed Goodluck?', 'The deposit is one month\'s rent, the lock-in is 3 months and the notice period is one month. There is no brokerage. The deposit is refunded as per the Terms page. ' + FEE[0]],
    ['What are the lock-in, notice and deposit near Symbiosis?', 'There is a 3-month lock-in and a 1-month notice period. The deposit is one month\'s rent, refunded as per the Terms page, and there is no brokerage. ' + FEE[1]],
    ['Is there brokerage at Housed Goodluck, and what is the deposit?', 'There is no brokerage. The deposit is one month\'s rent and is refunded as per the Terms page, with a 3-month lock-in and one month\'s notice. ' + FEE[2]],
  ],
];

const TOPICS = { infinity, goodluck };
/** The eight quick answers of one PG, in wording `variant` (0, 1 or 2) as [{ q, a }]. */
export const quick = (property, variant = 0) => TOPICS[property].map((t) => ({ q: t[variant][0], a: t[variant][1] }));
/** The wording each page uses: the PG's own page and /faq the first, the second landmark or AC page the second, the last the third. */
export const VARIANT = {
  'pg-in-kharadi': 0, 'ac-pg-in-kharadi': 1, 'pg-near-eon-it-park': 2,
  'girls-pg-in-viman-nagar': 0, 'pg-near-symbiosis-viman-nagar': 1, 'working-women-pg-viman-nagar': 2, faq: 0,
};

/** The quick answers a page shows: the PG's wording for that page. /pg-in-kharadi swaps the "rooms available now" answer, which asserted availability, for one that only says how to find out. */
export const quickFor = (property, page) => quick(property, VARIANT[page]).map((f) => {
  if (page !== 'pg-in-kharadi') return f;
  // 24 Oct 2026 (operator): /pg-in-kharadi gives no travel time, no Single non-AC and no availability claim; its own wording for those three answers.
  if (/available now/.test(f.q + f.a)) return { q: 'How do I find out which rooms are open at Housed Infinity?', a: `Message us on WhatsApp or call ${PHONE} and we will tell you which rooms are open and arrange a visit.` };
  if (/non-AC/.test(f.a) && /prices/.test(f.q)) return { q: f.q, a: `A single AC room is ${rate('Single AC')} a month and a double sharing AC room is ${rate('Double Sharing AC')} per person a month. Both rooms are air-conditioned.` };
  if (/How far/.test(f.q)) return { q: 'Which offices is Housed Infinity near?', a: 'Housed Infinity is near EON IT Park. World Trade Center (WTC) Kharadi, City Vista and Panchshil Business Hub are nearby too.' };
  return f;
});

/** Where an answer names a page of the site, link it (the text stays plain in the structured data). */
export const linkify = (a) => a
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace('Terms page', '<a href="/terms">Terms page</a>')
  .replace('House rules', '<a href="/rules">House rules</a>');
