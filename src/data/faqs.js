// a: answer text, or null for a bare CONFIRM. c: true appends a visible CONFIRM after the text (none in use now).
// x: true = shown on /faq only, not on the property page.
import { faqDrive, placeOf, driveNote, kharadiDistance, km, dist } from './landmarks.js';
import { GOODLUCK_AC } from './goodluck-ac.js';
import { places } from './site.js';
import { goodluckSharing } from './offers.js';

export const topics = [
  ['prices', 'Prices'],
  ['food', 'Food'],
  ['security', 'Security'],
  ['commute', 'Commute and location'],
  ['booking', 'Booking'],
  ['policies', 'Policies and facilities'],
];

export const kharadiFaqs = [
  { t: 'prices', q: 'What does a PG in Kharadi cost at Housed Infinity PG?', a: 'A Single AC room is ₹17,000 per month. A Double Sharing AC room is ₹10,000 per person per month. Meals are included in both. Electricity is charged on actuals.' },
  { t: 'prices', q: 'What is included in the rent?', a: 'Meals (home-cooked vegetarian), WiFi, daily housekeeping, maintenance and security are included. Every room has an attached washroom. Electricity is charged on actuals.' },
  { t: 'food', q: 'Is the food vegetarian?', a: 'Yes. Meals are 100% pure vegetarian and home-cooked, made in-house daily. No eggs and no meat.' },
  { t: 'food', q: 'Are meals included?', a: 'Meals are included in the rent.' },
  { t: 'policies', q: 'How fast is the WiFi? Can I work from the PG?', a: 'The PG has 300 Mbps Airtel Fiber, dedicated broadband with no throttling, so you can work from the PG.' },
  { t: 'policies', q: 'Is there power backup?', a: 'Yes. The PG has 100% power backup.' },
  { t: 'policies', q: 'Is this a premium or luxury PG?', a: 'The rent includes meals (home-cooked vegetarian), daily housekeeping, maintenance, 300 Mbps Airtel Fiber WiFi, 100% power backup, AC in the AC rooms, and biometric entry with 24/7 CCTV and a security guard. Prices start at ₹10,000 per person per month for a Double Sharing AC room.' },
  { t: 'security', q: 'What security does the property have?', a: 'Biometric entry, 24/7 CCTV and a security guard.' },
  { t: 'prices', q: 'What is the security deposit?', a: 'The deposit is one month. It is refundable once you have cleared your dues, returned the items given to you at onboarding, caused no damage, completed the 30-day notice period and paid on time. Refunds are made online only, never in cash, by the 15th of the month after you leave, provided your bank details are correct and complete. Any excess payment is refunded with the deposit.' },
  { t: 'prices', q: 'Is there a lock-in period?', a: 'Yes. The lock-in is 3 months.' },
  { t: 'prices', q: 'Is there a booking fee?', a: 'Yes. There is a one-time pre-booking fee of ₹1,000. It is non-refundable if you cancel or do not move in on the date you gave, and it is adjusted against your first month\'s rent when you move in.' },
  { t: 'policies', q: 'What is the notice period?', a: 'The notice period is one month.' },
  { t: 'prices', q: 'Is electricity charged separately?', a: 'Yes. Electricity is charged on actuals.' },
  { t: 'commute', q: 'How far is the PG from EON IT Park and other offices?', a: `${kharadiDistance()} ${driveNote('infinity')}` },
  { t: 'policies', q: 'What is the room sharing like?', a: 'The Single AC room is private, with no roommates. The Double Sharing AC room is for 2 people only.' },
  { t: 'policies', q: 'Are visitors allowed?', a: 'Visitors are allowed in common areas only.' },
  { t: 'policies', q: 'Is laundry available?', a: 'Laundry is not included.' },
  { t: 'policies', q: 'Is parking available?', a: 'Housed Infinity PG has 4 covered two-wheeler parking spots. Otherwise parking is on the street or in the open. Parking is for two-wheelers only; there is no car parking.' },
  { t: 'policies', q: 'Who can stay at this PG?', a: 'Housed Infinity PG is open to all working professionals.' },
  { t: 'booking', q: 'How do I book or visit?', a: 'Message us on WhatsApp or call 080005 80800, or use the WhatsApp form on the Infinity page: add your name and your move-in and visit dates, and it opens WhatsApp with your message ready to send.' },
  { x: true, t: 'commute', q: 'Where is Housed Infinity PG in Kharadi?', a: 'Pune - Nagar Rd, near Chandan Marbles, Tulaja Bhawani Nagar, Kharadi, Pune, Maharashtra 411014.' },
  { x: true, t: 'booking', q: 'What is the Google rating of Housed Infinity PG in Kharadi?', a: `It is rated ${places.infinity.rating} on Google, from ${places.infinity.reviewCount} reviews.` },
  { x: true, t: 'policies', q: 'Are the rooms in Kharadi air-conditioned?', a: 'Yes, the Single AC and Double Sharing AC rooms are air-conditioned.' },
  { x: true, t: 'prices', q: 'Is housekeeping included in the Kharadi rent?', a: 'Yes. Housekeeping is daily and included, along with meals, WiFi, maintenance and security.' },
  { x: true, t: 'booking', q: 'What phone number can I call for the Kharadi PG?', a: '080005 80800, or message on WhatsApp.' },
];

// Questions parents ask about Goodluck Girls PG, answered from the six facts the operator confirmed plus facts already on the page.
// Shashi, 19 Dec 2026 (HS-103): the one place a page may say "boys PG". Used on /pg-in-kharadi and /single-room-pg-in-kharadi only.
export const BOYS_FAQ = { q: 'Is this a boys PG in Kharadi?', a: 'It is open to working men and women; most residents are men.' };

export const parentFaqs = [
  { t: 'security', q: 'Is the PG safe for my daughter?', a: 'Entry is by biometric, there is a boom barrier at the gate, and security is three-tier: society gate guards 24x7, a lady caretaker and a male guard for our building.' },
  { t: 'policies', q: 'Which languages do the wardens speak?', a: 'The wardens are fluent in English, Hindi and Marathi.' },
  { t: 'food', q: 'What food is served?', a: 'The kitchen is in-house and pure vegetarian, with Jain options. Meals are included in the rent.' },
];

export const vimanFaqs = [
  { t: 'prices', q: 'What does a girls PG in Viman Nagar cost at Goodluck Girls PG?', a: `${goodluckSharing()} Electricity is on actuals.` },
  { t: 'prices', q: 'What is included in the rent?', a: 'Meals (pure veg, cooked in our own kitchen), WiFi and daily housekeeping are included. Every room has an attached washroom. ' + GOODLUCK_AC },
  { t: 'policies', q: 'Is this a premium or luxury PG?', a: 'The rent includes meals (pure veg, cooked in our own kitchen), daily housekeeping and WiFi. ' + GOODLUCK_AC + ' Security is a boom barrier, biometric entry, 24x7 CCTV and a guard on duty. Prices at Goodluck Girls PG start at ₹11,500 per month.' },
  { t: 'prices', q: 'Is electricity charged separately?', a: 'Yes. Electricity is on actuals for every room type, including Triple sharing.' },
  { t: 'policies', q: 'Is this PG only for girls?', a: 'Yes. Goodluck Girls PG is 100% female only. No males, no co-ed.' },
  ...parentFaqs,
  { t: 'policies', q: 'Who stays at Goodluck Girls PG?', a: 'Working women and Symbiosis students.' },
  { t: 'food', q: 'Is food included, and is it vegetarian?', a: 'Yes. Meals, pure veg and cooked in our own kitchen, are included.' },
  { t: 'food', q: 'Are meals included?', a: 'Meals are included in the rent.' },
  { t: 'security', q: 'What security does the property have?', a: 'Boom barrier, biometric entry, 24x7 CCTV and a guard on duty.' },
  { t: 'prices', q: 'What is the security deposit?', a: 'The deposit is one month. It is refundable once you have cleared your dues, returned the items given to you at onboarding, caused no damage, completed the 30-day notice period and paid on time. Refunds are made online only, never in cash, by the 15th of the month after you leave, provided your bank details are correct and complete. Any excess payment is refunded with the deposit.' },
  { t: 'prices', q: 'Is there a lock-in period?', a: 'Yes. The lock-in is 3 months.' },
  { t: 'prices', q: 'Is there a booking fee?', a: 'Yes. There is a one-time pre-booking fee of ₹1,000. It is non-refundable if you cancel or do not move in on the date you gave, and it is adjusted against your first month\'s rent when you move in.' },
  { t: 'policies', q: 'What is the notice period?', a: 'The notice period is one month.' },
  { t: 'commute', q: 'How far is the PG from Symbiosis and other places?', a: `${faqDrive('goodluck')}. ${driveNote('goodluck')}` },
  { t: 'policies', q: 'What room types are available?', a: 'Single, double and triple sharing rooms. ' + GOODLUCK_AC },
  { t: 'policies', q: 'Is laundry available?', a: 'Laundry is not included. Self-service machines are available.' },
  { t: 'policies', q: 'Is parking available?', a: 'Yes. Legal two-wheeler parking is available inside the society.' },
  { t: 'policies', q: 'How fast is the WiFi, and is there power backup?', a: 'WiFi is 100 Mbps. Power backup is in common areas.' },
  { t: 'booking', q: 'What is the Google rating of Goodluck Girls PG?', a: `It is rated 4.6 on Google, from ${places.goodluck.reviewCount} reviews.` },
  { t: 'booking', q: 'How do I book or visit?', a: 'Message us on WhatsApp or call 080005 80800, or use the WhatsApp form on the Goodluck page: add your name and your move-in and visit dates, and it opens WhatsApp with your message ready to send.' },
  { x: true, t: 'commute', q: 'Where is Goodluck Girls PG located?', a: 'Ganga Nebula, B4, Mhada Colony, Viman Nagar, Pune, Maharashtra 411014.' },
  { x: true, t: 'booking', q: 'What phone number can I call for the Viman Nagar PG?', a: '+91-80005-80800, or message on WhatsApp.' },
  { x: true, t: 'policies', q: 'Are the rooms in Viman Nagar air-conditioned?', a: `${GOODLUCK_AC} ${goodluckSharing()}` },
  { x: true, t: 'prices', q: 'Is housekeeping included in the Viman Nagar rent?', a: 'Yes. Housekeeping is daily and included, along with meals and WiFi.' },
  { x: true, t: 'commute', q: 'How far is Symbiosis from the Viman Nagar PG?', a: `The Symbiosis Centre for Media and Communication is ${dist(placeOf('goodluck', 'symbiosis-scmc'))} and Symbiosis Law School ${dist(placeOf('goodluck', 'symbiosis-law-school'))}. ${driveNote('goodluck')}` },
];
