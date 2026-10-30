// The facts about each property that the AI-facing files carry (llms.txt, llms-full.txt, ai/summary.json): street address, coordinates (the same values as the
// LodgingBusiness geo in schema.js), Google rating, phone, prices and meals. Everything is read from the data files the pages use; nothing is typed here.
// Not carried: curfew or visiting rules (decision DC2).
import { SITE, PHONE_E164, phone, places } from './site.js';
import { commute, kharadiDistance, km } from './landmarks.js';
import { GOODLUCK_AC } from './goodluck-ac.js';
import { offers } from './offers.js';

const goodluckDistance = () => `${commute.goodluck.places.map((p) => `${p.name} ${km(p)}`).join(', ')}, by road from the PG.`;

const MEALS = {
  infinity: 'Breakfast and dinner are included, pure vegetarian and home-cooked, with all three meals on Saturday and Sunday.',
  goodluck: 'Breakfast and dinner are included: pure veg, cooked in our own kitchen, with Jain options.',
};
const FOR = { infinity: 'PG for working professionals, near EON IT Park', goodluck: 'Girls-only PG for working women and Symbiosis students' };

/** One entry per property, for ai/summary.json. */
export const properties = ['infinity', 'goodluck'].map((key) => {
  const p = places[key], o = commute[key].origin;
  return {
    name: p.short, url: `${SITE}${p.page}`, address: p.address,
    geo: { latitude: o.lat, longitude: o.lng },
    rating: { value: p.rating, reviews: p.reviewCount, source: 'Google' },
    telephone: PHONE_E164,
  };
});

/** The "Properties" section of llms.txt and llms-full.txt. */
export const propertiesMarkdown = () => ['## Properties', '', ...['infinity', 'goodluck'].flatMap((key) => {
  const p = places[key], o = commute[key].origin, prices = offers[key].priceCards.map((c) => `${c.l} ${c.v} (${c.n})`).join('; ');
  return [
    `### ${p.short}, ${key === 'infinity' ? 'Kharadi' : 'Viman Nagar'}`,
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
