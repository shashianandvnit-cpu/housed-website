// Landmark pages: one per property, written from facts already on the property page. Every drive time and distance in the copy comes from
// the commute data in landmarks.js, so the page, the FAQ and the card always agree.
import { kharadiFaqs, vimanFaqs, parentFaqs } from './faqs.js';
import { placeOf, km, dist, driveNote, faqDrive, kharadiDistance, kharadiNear, kharadiFar, eonIs, extraPlaces } from './landmarks.js';
import { offers, goodluckSharing } from './offers.js';
import { goodluckHead } from './goodluck-title.js';
import { places } from './site.js';
import { NAME } from './names.js';
import { SAFETY_INFINITY } from './shared-sentences.js';
const eon = placeOf('infinity', 'eon-it-park');
// AI-62 (15 Nov 2026): the one paragraph only each landmark page carries, worked out from the commute data.
const gera = placeOf('infinity', 'gera-commerzone');
const [phase1, phase2] = eon.phases;
const eonPhases = `${eon.name} is built in two phases, and they are not the same distance from the PG: ${phase1.label} is ${phase1.km.toFixed(1)} km and ${phase2.label} is ${phase2.km.toFixed(1)} km by road from Housed Infinity PG, a difference of ${(phase2.km - phase1.km).toFixed(1)} km. ${gera.name} is ${dist(gera)}, between the distances of the two phases. ${phase1.label} is the nearer of the two.`;
const law = placeOf('goodluck', 'symbiosis-law-school'), scmc = placeOf('goodluck', 'symbiosis-scmc');
// The facts the operator confirmed for parents (the curfew and visitor-rule line was taken out on 11 Oct 2026, DC2: not published); shown on the Goodluck landmark page and the Goodluck property page.
export const trust = [
  'Biometric entry',
  'Boom barrier at the gate',
  'Three-tier security: society gate guards 24x7, a lady caretaker and a male guard for our building',
  'In-house pure vegetarian kitchen with Jain options',
  'Wardens fluent in English, Hindi and Marathi',
];
// The EON page's distance text is kharadiDistance() in landmarks.js, worked out from the commute data so it can never disagree with the card.
const rate = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
const answer = (list, start) => list.find((f) => f.q.startsWith(start)).a;
// The offices within 2 km other than WTC Kharadi (which has its own question above), named from the commute data.
// Zensar Knowledge Park: 3.1 km by road (extraPlaces, HS-055); the EON page says it from the data, /pg-near-offices-kharadi names Zensar with no figure (HS-081).
const zensar = extraPlaces.infinity.find((p) => p.id === 'zensar-knowledge-park');
const zensarIs = `${zensar.name} is ${zensar.km.toFixed(1)} km by road from the PG`;
const otherNear = (() => {
  const ps = ['city-vista', 'panchshil-business-hub'].map((id) => placeOf('infinity', id));
  if (ps.some((p) => p.km > 2)) throw new Error('otherNear: a named office is no longer within 2 km');
  return { names: ps.map((p) => p.name).join(' and ') };
})();

export const landmarks = {
  infinity: {
    key: 'infinity',
    path: '/pg-near-eon-it-park',
    // 19 Dec 2026: an ad landing page, so it uses the first-screen template: rating, price, callback form, one FAQ list, answer-first opening.
    firstScreen: true, opening: true, proof: true, quotesAt: [4, 6], cardHeading: 'Which offices are near the PG?',
    from: `From ${rate('Double Sharing AC')} a month per person, single AC ${rate('Single AC')}, meals included`, // the ads that open this page lead with the single price
    links: [['/working-professionals-pg-kharadi', 'PG for working professionals near Kharadi']],
    topLine: `Housed Infinity PG is ${placeOf('infinity', 'eon-it-park').phases[0].km.toFixed(1)} km by road from EON IT Park Phase 1.`, // 8 Dec 2026: one liftable sentence under the H1
    parent: '/pg-in-kharadi',
    parentLabel: 'PG in Kharadi',
    short: 'PG near EON IT Park',
    title: 'PG near EON IT Park, Kharadi, for professionals',
    description: 'PG for working professionals near EON IT Park, Kharadi, with distances to eight offices and tech parks, pure veg meals included.',
    h1: 'PG near EON IT Park, Kharadi',
    waText: 'Hi, I am enquiring about Housed Infinity PG near EON IT Park. Please share availability.',
    summary: `Housed Infinity PG is a PG for working professionals on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi, near EON IT Park.`,
    rooms: false, // this page leads on the commute; rooms and prices are on the PG in Kharadi page, and the price cards at the top carry the figures
    // The line under the commute card, in this page's own words (the property page's card keeps the standard one).
    // Its own sentence, not driveNote(): the property page shows that one (15% limit). Keep the method the same as commuteMeta.notes.
    cardNote: 'Each figure is the shortest one Google Maps gives from the PG, on foot or by road. Each row opens directions in Google Maps.',
    proofHeading: 'What are the rooms like inside?',
    // How far each office is, as distances by road (shown under the commute card).
    bands: {
      heading: 'Which offices are within 2 km of the PG?',
      paragraphs: [
        `${kharadiNear().list} are each within 2 km of the PG. ${kharadiFar().byRoad}`,
        'The commute card above lists each office with its shortest Google Maps distance, walking or by road, and each row opens directions in Google Maps.',
      ],
    },
    sections: [{ id: 'phases', heading: 'Where are the two phases of EON IT Park?', paragraphs: [eonPhases] }, { id: 'safety', heading: 'Is the PG safe?', paragraphs: [SAFETY_INFINITY] }],
    intro: `The PG is on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi. ${eonIs()}, and this page gives the distance to eight offices and tech parks. Rooms, photos and reviews are on the`,
    nearNote: `${zensarIs}. The Kharadi bypass is in the same part of Kharadi; message us on WhatsApp for directions.`,
    faqs: [
      { q: 'Is there a PG near EON IT Park?', a: `Yes. Housed Infinity PG is a PG for working professionals on Pune Nagar Road, in Tulaja Bhawani Nagar, Kharadi. ${eonIs(' from it')}.` },
      { q: 'How far is the PG from EON IT Park and WTC Kharadi?', a: `${kharadiDistance()} ${driveNote('infinity')}` },
      { q: 'Which other offices are near the PG?', a: `${otherNear.names} are within 2 km of the PG. ${kharadiFar().byRoad} ${zensarIs}. For the Kharadi bypass, message us on WhatsApp for directions.` },
      { q: 'Where is the PG?', a: `${places.infinity.address}. Each row of the commute list opens Google Maps directions from the PG.` },
      { q: 'What does the PG near EON IT Park cost?', a: `A Single AC room is ${rate('Single AC')} a month and a Double Sharing AC room ${rate('Double Sharing AC')} per person, with meals included and electricity on actuals.` },
      { q: 'Are meals included?', a: 'Yes. Meals, home-cooked vegetarian, are included in the rent.' },
      { q: 'Who is this PG for?', a: 'Working professionals. The PG is open to all of them.' },
      { q: 'How do I book or visit?', a: 'To book or visit, fill in the WhatsApp form on this page with your name and your move-in and visit dates: it opens WhatsApp with your message ready to send. Or send a WhatsApp message or call 080005 80800.' },
    ],
  },
  goodluck: {
    key: 'goodluck',
    path: '/pg-near-symbiosis-viman-nagar',
    parent: '/girls-pg-in-viman-nagar',
    parentLabel: 'Girls PG in Viman Nagar',
    short: 'PG near Symbiosis, Viman Nagar',
    title: 'Girls PG near Symbiosis, Viman Nagar: Pure Veg, Jain',
    description: `Girls PG ${dist(scmc)} to ${dist(law)} from Symbiosis in Viman Nagar: pure veg kitchen with Jain options, meals included, triple sharing ${offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v}.`,
    h1: 'Girls PG near Symbiosis, Viman Nagar',
    h1Tag: ', pure veg',
    h1Sub: goodluckHead.h1Sub,
    // AI-74 batch 2: the answer to the Symbiosis-hostel searches in the opening lines (food first, as GE1 asks; then girls-only, km by road, rooms, prices, meals). Figures come from offers.js and landmarks.js; the PG is a neighbour of the campuses, not a Symbiosis hostel.
    lede: `Pure veg, cooked in our own kitchen, with Jain options. ${NAME.goodluck} is a girls-only PG in Viman Nagar near Symbiosis, ${dist(scmc)} from the Symbiosis Centre for Media and Communication and ${dist(law)} from Symbiosis Law School, with meals included. ${goodluckSharing()} It is an independent PG near the campuses, not a Symbiosis hostel.`,
    waText: 'Hi, I am enquiring about Goodluck Girls PG near Symbiosis. Please share availability.',
    roomsHeading: 'What does a girls PG near Symbiosis cost?',
    summary: `Goodluck Girls PG is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${dist(scmc)} from the Symbiosis Centre for Media and Communication and ${dist(law)} from Symbiosis Law School. ${goodluckSharing()} Meals are included and electricity is on actuals.`,
    sections: [{ id: 'campuses', heading: 'The two Symbiosis campuses', paragraphs: [`Goodluck Girls PG is ${dist(scmc)} from the Symbiosis Centre for Media and Communication and ${dist(law)} from Symbiosis Law School, so the Law School is ${(law.km - scmc.km).toFixed(1)} km further from the PG than the Centre. At Goodluck Girls PG, triple sharing is ${offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v} a month.`] }],
    trust,
    parentFaqs,
    intro: `Pure veg, cooked in our own kitchen, with Jain options. Goodluck Girls PG is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${dist(scmc)} from the Symbiosis Centre for Media and Communication and ${dist(law)} from Symbiosis Law School. This page gives the distances to seven places around it. Rooms, photos and reviews are on the`,
    faqs: [
      { q: 'Is there a girls PG near Symbiosis in Viman Nagar?', a: `Yes. Goodluck Girls PG is a girls-only PG for working women and Symbiosis students in Mhada Colony, Viman Nagar, ${dist(scmc)} from the Symbiosis Centre for Media and Communication and ${dist(law)} from Symbiosis Law School.` },
      { q: 'How far is the PG from the Symbiosis campuses?', a: `From the PG: the Symbiosis Centre for Media and Communication about ${dist(scmc)} and Symbiosis Law School about ${dist(law)}. ${driveNote('goodluck')}` },
      { q: 'What else is near the PG?', a: `${faqDrive('goodluck', ['poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub', 'panchshil-business-park-tower-b'])}.` },
      { q: 'What does the girls PG near Symbiosis cost?', a: answer(vimanFaqs, 'What does a girls PG') },
      { q: 'Is food included?', a: 'Yes. Meals, pure veg and cooked in our own kitchen, are included.' },
      { q: 'Is this PG only for girls?', a: answer(vimanFaqs, 'Is this PG only for girls') },
      { q: 'Who stays at Goodluck Girls PG?', a: answer(vimanFaqs, 'Who stays') },
      { q: 'How do I book or visit?', a: 'Message us on WhatsApp or call 080005 80800, or use the WhatsApp form on this page: add your name and your move-in and visit dates, and it opens WhatsApp with your message ready to send.' },
    ],
  },
};
