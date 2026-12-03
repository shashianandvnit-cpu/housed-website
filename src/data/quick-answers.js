// "Quick answers": the eight things a renter asks first, per PG, from the operator's answer sheet of 16 Oct 2026. They are shown in the body of the property,
// landmark, AC and working-women pages and on /faq, and merged (deduplicated by question) into each page's one FAQPage.
// Each answer has three wordings, one per page of the PG, with the same facts: the three Kharadi pages may not share exact sentences (WB2, under 15%),
// and the three Goodluck pages follow the same practice. Variant 0 is the property page's and the one /faq shows.
// Prices and drive times are read from offers.js and landmarks.js, never typed here. The Kharadi distance is the operator's standard (kharadiDistance in landmarks.js,
// 16 Oct 2026, reworded 17 Oct 2026); the offices within 2 km are named from kharadiNear(), never typed here.
import { offers } from './offers.js';
import { placeOf, km, kharadiNear, eonKm, eonIs } from './landmarks.js';
import { GOODLUCK_AC } from './goodluck-ac.js';
import { places } from './site.js';
import { linkPhrases } from './page-links.js';

const rate = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
const gl = (label) => offers.goodluck.rows.find((r) => r.k === label).v;
const kmNear = ['poloroche-business-avenue', 'panchshil-business-park-tower-b', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub'].map((id) => placeOf('goodluck', id).km);
const kmRange = `${Math.min(...kmNear).toFixed(1)} to ${Math.max(...kmNear).toFixed(1)} km`; // kilometres by road, no travel time (26 Oct 2026)
const NEAR = kharadiNear(); // the offices within 2 km (the long form of WTC at its first mention on a page, GE1)
const skyKm = km(placeOf('goodluck', 'sky-one-corporate-park'));
const FEE = ['A ₹1,000 pre-booking fee holds the room and is adjusted against rent.', 'A ₹1,000 pre-booking fee holds the room, and the amount is adjusted against rent.', 'The room is held with a ₹1,000 pre-booking fee, which is adjusted against rent.'];
const PHONE = '080005 80800';
const PRICES_I = (a, b) => `Single AC is ${a} a month and Double Sharing AC is ${b} per person a month, with meals included.`;
const PRICES_G = () => `Triple sharing is ${gl('Triple sharing')} a month, double sharing is from ${gl('Double from')} and single is from ${gl('Single from')}.`;

// [question, answer] x 3 wordings per topic. The Infinity pages: /pg-in-kharadi, /ac-pg-in-kharadi, /pg-near-eon-it-park.
// The Goodluck pages: /girls-pg-in-viman-nagar, /pg-near-symbiosis-viman-nagar, /working-women-pg-viman-nagar.
const infinity = [
  [
    ['Who is Housed Infinity PG in Kharadi for?', `Housed Infinity PG is a co-living PG for working professionals in Kharadi, Pune, on Pune - Nagar Rd near Chandan Marbles. It is rated ${places.infinity.rating} on Google from ${places.infinity.reviewCount} reviews, and the rent includes meals.`],
    ['Who can stay at the AC PG in Kharadi?', 'The AC PG is open to working professionals who live together in a co-living house in Kharadi. Both rooms, the Single AC room and the Double Sharing AC room, are air-conditioned, and meals are included in the rent.'],
    ['Who stays at the PG near EON IT Park?', 'Working professionals live here: Housed Infinity PG is a co-living PG close to EON IT Park, on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi. The PG is open to all of them, and meals are included in the rent.'],
  ],
  [
    ['What are the room types and prices at Housed Infinity PG?', `A single AC room is ${rate('Single AC')} a month and a double sharing AC room is ${rate('Double Sharing AC')} per person a month. Both rooms are air-conditioned. Meals are included in both rooms, and electricity is billed on actuals.`],
    ['Which rooms have AC, and what do they cost?', `Single AC is ${rate('Single AC')} a month and double sharing AC is ${rate('Double Sharing AC')} per person a month. Both are air-conditioned. Both include meals, and electricity is billed on actuals. The Double Sharing AC room is shared by 2 people.`],
    ['What does a room cost at the PG near EON IT Park?', `Rent is ${rate('Single AC')} for a single AC room and ${rate('Double Sharing AC')} per person for a double sharing AC room, each by the month. Both rooms have AC, and meals are included in both. Electricity is billed on actuals.`],
  ],
  [
    ['What is included in the rent at Housed Infinity PG?', 'Rent covers meals, WiFi, housekeeping, maintenance, security, power backup and two-wheeler parking. Electricity is billed on actuals. There is no other monthly charge. There is no brokerage, and the ₹1,000 pre-booking fee is adjusted against rent. Every room has an attached washroom.'],
    ['What does the rent cover at the AC PG?', 'The rent covers meals, WiFi, housekeeping, maintenance, security, power backup and two-wheeler parking. Electricity is billed on actuals, and there is no other monthly charge. The ₹1,000 pre-booking fee is adjusted against rent, and there is no brokerage. Each room comes with an attached washroom.'],
    ['What do I get for the rent near EON IT Park?', 'For the rent you get meals, WiFi, housekeeping, maintenance, security, power backup and two-wheeler parking. You pay for electricity on actuals, and there is no other monthly charge. There is no brokerage. All rooms have an attached washroom.'],
  ],
  [
    ['What meals does Housed Infinity PG serve?', 'Meals are pure vegetarian and included in the rent, and residents can also cook in the pantry room.'],
    ['Is the food at the AC PG vegetarian, and how many meals are there?', 'The food is pure vegetarian. Meals come with the rent, and residents may also cook in the pantry room.'],
    ['What food do residents get near EON IT Park?', 'Pure vegetarian meals are served. The rent includes these meals, and the pantry room is there for residents who want to cook.'],
  ],
  [
    ['Can I cook at Housed Infinity PG?', 'Yes, residents can cook. Cooking is in the pantry room, as set out in the House rules. Meals are also included in the rent.'],
    ['Is cooking allowed at the AC PG?', 'Residents are allowed to cook, in the pantry room. The House rules say how to use it. Meals are included in the rent as well.'],
    ['Can residents cook near EON IT Park?', 'Yes. Residents can cook in the pantry room, following the House rules. Meals are included in the rent as well, home-cooked vegetarian.'],
  ],
  [
    ['How far is Housed Infinity PG from EON IT Park and other offices?', `Housed Infinity PG is near ${eonKm()} by road. ${NEAR.list} are each within 2 km. The offices list on this page gives the distance to each by road.`],
    ['How far is the AC PG from EON IT Park?', `The PG is near ${eonKm()} by road. ${NEAR.list} are all within 2 km. The PG near EON IT Park page has the map and directions.`],
    ['Which offices are close to the PG near EON IT Park?', `${eonIs()}. Within 2 km are ${NEAR.list}. Each row of the list above opens directions in Google Maps.`],
  ],
  [
    ['How do I find out which rooms are open at Housed Infinity PG?', `Message us on WhatsApp or call ${PHONE} and we will tell you which rooms are open and arrange a visit. ${PRICES_I(rate('Single AC'), rate('Double Sharing AC'))}`],
    ['How do I find out which rooms are open at the AC PG?', `WhatsApp us or call ${PHONE}: we will tell you which rooms are open, and arrange a visit. The Single AC room is ${rate('Single AC')} a month and the Double Sharing AC room ${rate('Double Sharing AC')} per person a month, meals included.`],
    ['How can I check which rooms are open near EON IT Park?', `Contact us on WhatsApp or at ${PHONE}. We will say which rooms are open and set up a visit. Single AC is ${rate('Single AC')} a month; Double Sharing AC is ${rate('Double Sharing AC')} per person; meals are included in both.`],
  ],
  [
    ['What are the deposit, lock-in and notice terms at Housed Infinity PG?', 'The deposit is one month\'s rent, the lock-in is 3 months and the notice period is one month. There is no brokerage. The deposit is refunded as per the Terms page. ' + FEE[0]],
    ['What are the lock-in, notice and deposit at the AC PG?', 'There is a 3-month lock-in and a 1-month notice period. The deposit is one month\'s rent, refunded as per the Terms page, and there is no brokerage. ' + FEE[1]],
    ['Is there brokerage, and what is the deposit near EON IT Park?', 'There is no brokerage. The deposit is one month\'s rent and is refunded as per the Terms page, with a 3-month lock-in and one month\'s notice. ' + FEE[2]],
  ],
];

const goodluck = [
  [
    ['Who is Goodluck Girls PG in Viman Nagar for?', `Goodluck Girls PG is a PG for women in Viman Nagar, Pune. Students and working professionals stay here in about equal numbers. It is at Ganga Nebula, B4, Mhada Colony, and rated ${places.goodluck.rating} on Google from ${places.goodluck.reviewCount} reviews.`],
    ['Who stays at the PG near Symbiosis?', 'Goodluck Girls PG is a PG for women near Symbiosis. Students and working professionals live here in about equal numbers. It is in Mhada Colony, Viman Nagar, and meals are included in the rent.'],
    ['Is Goodluck Girls PG for working women or students?', 'Both. It is a PG for women, and working professionals and students live here in about equal numbers. Goodluck Girls PG is a PG for women in Viman Nagar, Pune, and meals are included in the rent.'],
  ],
  [
    ['What are the room types and prices at Goodluck Girls PG?', `Triple sharing is ${gl('Triple sharing')} a month, double sharing is from ${gl('Double from')} and single is from ${gl('Single from')}. ${GOODLUCK_AC} Meals, WiFi and housekeeping are included in the rent.`],
    ['What does a bed cost at the PG near Symbiosis?', `A triple sharing room is ${gl('Triple sharing')} a month. Double sharing rooms start from ${gl('Double from')} and single rooms from ${gl('Single from')}. ${GOODLUCK_AC}`],
    ['Which rooms can a working woman choose, and at what price?', `Choose triple sharing at ${gl('Triple sharing')} a month, double sharing from ${gl('Double from')} or single from ${gl('Single from')}. ${GOODLUCK_AC} Meals, WiFi and housekeeping are covered by the rent.`],
  ],
  [
    ['What is included in the rent at Goodluck Girls PG?', `Meals, WiFi and housekeeping are included in the rent. Electricity is charged on actuals. Meals are pure vegetarian with Jain options. ${GOODLUCK_AC} Every room has an attached washroom.`],
    ['What does the rent include near Symbiosis?', `The rent includes meals, WiFi and housekeeping, and electricity is charged on actuals. Meals are pure vegetarian with Jain options. ${GOODLUCK_AC} Every room has an attached washroom.`],
    ['What is covered by the rent for working women?', `Rent covers meals, WiFi and housekeeping. Electricity is billed on actuals. Meals are pure vegetarian with Jain options. ${GOODLUCK_AC} Every room has an attached washroom.`],
  ],
  [
    ['What meals does Goodluck Girls PG serve?', 'Meals are pure vegetarian, with Jain options. Meals are included in the rent, and mini cooking is also allowed for residents, as set out in the House rules.'],
    ['Is the food pure veg, and are Jain meals served?', 'The food is pure vegetarian, and Jain options are available. Meals are part of the rent. Residents can also do mini cooking, in line with the House rules, and WiFi and housekeeping are included too.'],
    ['What do meals look like at Goodluck Girls PG?', 'Pure vegetarian meals with Jain options are served. Meals come with the room. Mini cooking is also allowed for residents, following the House rules, and the rent includes WiFi and housekeeping.'],
  ],
  [
    ['Can I cook at Goodluck Girls PG?', 'Mini cooking is allowed, as set out in the House rules. Meals are included in the rent, pure vegetarian with Jain options, and the rent also covers WiFi and housekeeping.'],
    ['Is cooking allowed near Symbiosis?', 'Yes, mini cooking is allowed, in line with the House rules. Meals are part of the rent, pure vegetarian with Jain options, and electricity is charged on actuals.'],
    ['Can I do mini cooking at Goodluck Girls PG?', 'Mini cooking is allowed for residents, following the House rules. Meals are included, pure vegetarian with Jain options, and the rent also covers WiFi and housekeeping, with electricity billed on actuals.'],
  ],
  [
    ['How far is Goodluck Girls PG from Symbiosis and the offices nearby?', `Symbiosis Law School is about ${km(placeOf('goodluck', 'symbiosis-law-school'))} and the Symbiosis Centre for Media and Communication about ${km(placeOf('goodluck', 'symbiosis-scmc'))} from the PG, by road. Sky One Corporate Park is about ${skyKm}, and Weikfield IT Citi Info Park and the other Viman Nagar business parks are ${kmRange} away.`],
    ['Which Symbiosis campus is closest to the PG?', `By road from the PG, the Symbiosis Centre for Media and Communication is about ${km(placeOf('goodluck', 'symbiosis-scmc'))} and Symbiosis Law School about ${km(placeOf('goodluck', 'symbiosis-law-school'))}. Sky One Corporate Park is about ${skyKm} away.`],
    ['How far are Sky One and the offices from the PG?', `Sky One Corporate Park is about ${skyKm} from the PG by road. Weikfield IT Citi Info Park and the other Viman Nagar business parks are ${kmRange} away, and the Symbiosis campuses are ${km(placeOf('goodluck', 'symbiosis-scmc'))} and ${km(placeOf('goodluck', 'symbiosis-law-school'))} away.`],
  ],
  [
    ['How do I check bed availability at Goodluck Girls PG?', `Ask us on WhatsApp or call ${PHONE} which beds are open, and arrange a visit. ${PRICES_G()}`],
    ['How do I check for a bed near Symbiosis?', `Ask us on WhatsApp or call ${PHONE} which beds are open, and arrange a visit. ${PRICES_G()}`],
    ['How does a working woman join the PG?', `Ask us on WhatsApp or call ${PHONE} which beds are open, and arrange a visit. ${PRICES_G()}`],
  ],
  [
    ['What are the deposit, lock-in and notice terms at Goodluck Girls PG?', 'The deposit is one month\'s rent, the lock-in is 3 months and the notice period is one month. There is no brokerage. The deposit is refunded as per the Terms page. ' + FEE[0]],
    ['What are the lock-in, notice and deposit near Symbiosis?', 'There is a 3-month lock-in and a 1-month notice period. The deposit is one month\'s rent, refunded as per the Terms page, and there is no brokerage. ' + FEE[1]],
    ['Is there brokerage at Goodluck Girls PG, and what is the deposit?', 'There is no brokerage. The deposit is one month\'s rent and is refunded as per the Terms page, with a 3-month lock-in and one month\'s notice. ' + FEE[2]],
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

/** The quick answers a page shows: the PG's wording for that page. /pg-in-kharadi swaps the non-AC price and the distance answers. */
export const quickFor = (property, page) => quick(property, VARIANT[page]).map((f) => {
  // HS-055 task 3 (3 Dec 2026): the AC page's distance answer links the offices page, from a sentence added to the answer (plain in the structured data).
  if (page === 'ac-pg-in-kharadi' && /are all within 2 km\./.test(f.a)) return { q: f.q, a: f.a.replace(' The PG near EON IT Park page', ' More offices are on the PG near WTC Kharadi, Gera Commerzone page. The PG near EON IT Park page') };
  if (page !== 'pg-in-kharadi') return f;
  // 24 Oct 2026 (operator): /pg-in-kharadi gives no Single non-AC and its own distance wording; no Infinity page makes an availability claim (see the "How do I find out which rooms are open" answer above).
  if (/non-AC/.test(f.a) && /prices/.test(f.q)) return { q: f.q, a: `A single AC room is ${rate('Single AC')} a month and a double sharing AC room is ${rate('Double Sharing AC')} per person a month. Both rooms are air-conditioned.` };
  if (/How far/.test(f.q)) return { q: 'Which offices is Housed Infinity PG near?', a: `Housed Infinity PG is near ${eonKm()} by road. World Trade Center (WTC) Kharadi, City Vista and Panchshil Business Hub are nearby too, and the offices list on this page gives the distance to each by road. More offices are on the PG near WTC Kharadi, Gera Commerzone page.` };
  if (f.q === 'Who is Housed Infinity PG in Kharadi for?') return { q: f.q, a: `${f.a} The PG for working professionals near Kharadi page has the rooms and what each includes.` };
  return f;
});

/** Where an answer names a page of the site, link it (the text stays plain in the structured data). */
export const linkify = (a) => linkPhrases(a
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace('Terms page', '<a href="/terms">Terms page</a>')
  .replace('House rules', '<a href="/rules">House rules</a>'));
