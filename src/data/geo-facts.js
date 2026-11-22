// The facts about each property that the AI-facing files carry (llms.txt, llms-full.txt, ai/summary.json): street address, coordinates (the same values as the
// LodgingBusiness geo in schema.js), Google rating, phone, prices and meals. Everything is read from the data files the pages use; nothing is typed here.
// Not carried: curfew or visiting rules (decision DC2).
import { SITE, PHONE_E164, phone, places } from './site.js';
import { commute, kharadiDistance, km } from './landmarks.js';
import { GOODLUCK_AC } from './goodluck-ac.js';
import { offers } from './offers.js';
import { NAME } from './names.js';

const goodluckDistance = () => `${commute.goodluck.places.map((p) => `${p.name} ${km(p)}`).join(', ')}, by road from the PG.`;

const MEALS = {
  infinity: 'Meals are included, pure vegetarian and home-cooked.',
  goodluck: 'Meals are included: pure veg, cooked in our own kitchen, with Jain options.',
};
const FOR = { infinity: 'PG for working professionals, near EON IT Park', goodluck: 'Girls-only PG for working women and Symbiosis students' };

/** One entry per property, for ai/summary.json. */
export const properties = ['infinity', 'goodluck'].map((key) => {
  const p = places[key], o = commute[key].origin;
  return {
    name: NAME[key], url: `${SITE}${p.page}`, address: p.address,
    geo: { latitude: o.lat, longitude: o.lng },
    rating: { value: p.rating, reviews: p.reviewCount, source: 'Google' },
    telephone: PHONE_E164,
  };
});

/** The two property entity blocks of llms.txt and llms-full.txt: one `##` section per property, headed by its exact Google Business Profile name, each with its own facts only. */
export const propertiesMarkdown = () => [...['infinity', 'goodluck'].flatMap((key) => {
  const p = places[key], o = commute[key].origin, prices = offers[key].priceCards.map((c) => `${c.l} ${c.v} (${c.n})`).join('; ');
  return [
    `## ${NAME[key]}`,
    '',
    `- Page: ${SITE}${p.page}`,
    `- Address: ${p.address}`,
    `- Coordinates: ${o.lat}, ${o.lng}`,
    `- Rating: ${p.rating} on Google from ${p.reviewCount} reviews`,
    `- Phone: ${phone} (${PHONE_E164})`,
    `- For: ${FOR[key]}`,
    `- Prices: ${prices}`,
    `- Meals: ${MEALS[key]}`,
    '- Rooms: every room has an attached washroom.',
    ...(key === 'goodluck' ? [`- AC: ${GOODLUCK_AC}`] : []),
    '- Deposit: one month. Lock-in: 3 months.',
    // SEO W1 (26 Oct 2026): no travel time in the AI-facing files either; Goodluck's places are given in kilometres by road, like Infinity's.
    `- Nearby: ${key === 'infinity' ? kharadiDistance() : goodluckDistance()}`,
    '',
  ];
})].join('\n');
