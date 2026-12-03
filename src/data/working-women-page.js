// /working-women-pg-viman-nagar: who Goodluck Girls PG is for, safety, meals, rent, the Viman Nagar tech-park commute and an FAQ. Same shape as ac-page.js. Every sentence
// restates a fact already published on the Goodluck page, the FAQ, the rules or the commute card; prices and drive times are READ from offers.js, landmarks.js and faqs.js, never retyped.
// Not stated, because the site does not publish it: curfew and visiting rules (DC2), the number of rooms, the age of residents, any claim about other PGs. (Drafted 8 Oct on branch goodluck-1, built 8 Oct.)
import { placeOf, faqDrive, driveNote, km } from './landmarks.js';
import { offers } from './offers.js';
import { GOODLUCK_AC } from './goodluck-ac.js';
import { goodluckHead } from './goodluck-title.js';
import { vimanFaqs } from './faqs.js';
import { places, SITE } from './site.js';
import { NAME } from './names.js';

const TECH = ['poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub', 'panchshil-business-park-tower-b'];
const sky = placeOf('goodluck', 'sky-one-corporate-park');
const wf = placeOf('goodluck', 'weikfield-it-citi-info-park');
const law = placeOf('goodluck', 'symbiosis-law-school');
const triple = offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v;
const dbl = offers.goodluck.rows.find((r) => r.k === 'Double from').v;
const single = offers.goodluck.rows.find((r) => r.k === 'Single from').v;
const vfaq = (start) => {
  const f = vimanFaqs.find((x) => x.q.startsWith(start));
  if (!f) throw new Error(`working-women-page: Goodluck FAQ not found: ${start}`);
  return { q: f.q, a: f.a };
};

export const workingWomenPage = {
  key: 'goodluck',
  path: '/working-women-pg-viman-nagar',
  url: `${SITE}/working-women-pg-viman-nagar`,
  parent: '/girls-pg-in-viman-nagar',
  parentLabel: 'Girls PG in Viman Nagar',
  short: 'Working women PG in Viman Nagar',
  title: 'Working Women PG in Viman Nagar: Pure Veg, Jain',
  description: `Working women PG in Viman Nagar, girls only: pure veg kitchen with Jain options, meals included, ${km(sky)} from Sky One Corporate Park.`,
  h1: 'Working Women PG in Viman Nagar',
  h1Tag: ', pure veg',
  h1Sub: goodluckHead.h1Sub,
  h1Wide: ', girls only',
  intro: `${NAME.goodluck} is a girls-only PG in Viman Nagar for working women and Symbiosis students; residents are 100% female. Triple sharing is ${triple} a month, Double sharing starts from ${dbl} and Single from ${single}, with meals included and electricity on actuals. Sky One Corporate Park is ${km(sky)} away by road and Weikfield IT Citi Info Park ${km(wf)}.`,
  waText: 'Hi Goodluck Girls PG, I am looking for a PG in Viman Nagar for a working woman',
  whom: {
    heading: 'Who it is for',
    items: [
      { t: 'Goodluck Girls PG is 100% female only. No males, no co-ed. Working women and Symbiosis students stay here.', link: ['/pg-near-business-parks-viman-nagar', 'PG near Viman Nagar offices for women'] },
      { t: `The rent covers meals, WiFi and daily housekeeping. ${GOODLUCK_AC}` },
      { t: 'The kitchen is in-house and pure vegetarian, with Jain options.' },
      { t: 'Every room has an attached washroom.' },
    ],
  },
  safety: {
    heading: 'Safety',
    items: [
      { t: 'Entry is by biometric, there is a boom barrier at the gate, CCTV runs 24x7, and security is three-tier: society gate guards 24x7, a lady caretaker and a male guard for our building.' },
    ],
  },
  meals: {
    heading: 'Pure veg meals, cooked in our own kitchen, included',
    text: 'Meals are included in the rent: pure veg, cooked in our own kitchen, with Jain options.',
  },
  commuteLead: `Nearby from the PG: ${faqDrive('goodluck', TECH)}. ${driveNote('goodluck')}`,
  rent: { heading: `What does a working women PG in Viman Nagar cost?`, rows: offers.goodluck.rows, note: offers.goodluck.note, terms: offers.goodluck.terms },
  faqs: [
    vfaq('Who stays at Goodluck Girls PG'),
    vfaq('Is this PG only for girls'),
    vfaq('Is the PG safe for my daughter'),
    vfaq('What food is served'),
    vfaq('What does a girls PG in Viman Nagar cost'),
    vfaq('What is included in the rent'),
    vfaq('Is electricity charged separately'),
    { q: 'How far is the PG from the Viman Nagar tech parks?', a: `${faqDrive('goodluck', TECH)}. ${driveNote('goodluck')}` },
    vfaq('What is the security deposit'),
    vfaq('Is there a lock-in period'),
    vfaq('How do I book or visit'),
  ],
  summary: `Goodluck Girls PG is a girls-only PG for working women and Symbiosis students at Ganga Nebula, Mhada Colony, Viman Nagar, Pune ${places.goodluck.address.slice(-6)}. Triple sharing is ${triple}, Double sharing from ${dbl} and Single from ${single} per month, with meals included (pure veg, cooked in our own kitchen). Sky One Corporate Park is ${km(sky)} away by road and Symbiosis Law School ${km(law)}.`,
};
