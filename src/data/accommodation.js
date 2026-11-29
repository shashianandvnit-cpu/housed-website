// AI-93 (17 Nov 2026): the rooms a property page lists in its structured data, one schema.org Accommodation per room type, each with occupancy and leaseLength (P3M, the 3-month lock-in).
// Only the pages that call roomsFor/withRooms change; the shared LodgingBusiness in schema.js is not touched, so no other page's output moves. No rating, no review count, no price here (the Offers carry prices).
// Goodluck lists Double and Triple only (operator, 17 Nov 2026), even though the page also shows a single room. Infinity's Single Non-AC room is added only by /pg-in-kharadi (29 Nov 2026).
const room = (name, people) => ({
  '@type': 'Accommodation',
  name,
  occupancy: { '@type': 'QuantitativeValue', value: people },
  leaseLength: 'P3M',
});

const ROOMS = {
  infinity: [room('Single AC room', 1), room('Double Sharing AC room', 2)],
  goodluck: [room('Double sharing room', 2), room('Triple sharing room', 3)],
};

export const SINGLE_NON_AC = room('Single Non-AC room', 1); // passed to withRooms by the one page that shows it

/** The Accommodation list of one PG. Throws for an unknown key, so a typo cannot ship an empty list. */
export const roomsFor = (key) => {
  if (!ROOMS[key]) throw new Error(`accommodation: no rooms for "${key}"`);
  return ROOMS[key].map((r) => ({ ...r, occupancy: { ...r.occupancy } }));
};

/** The LodgingBusiness node followed by one Accommodation node per room, each pointing back to it (containedInPlace by @id), ready to spread into inGraph(...).
 *  The LodgingBusiness itself is returned unchanged: the site's contract is one entity with the same content on every page that defines it (test/seo-meta.test.mjs, WB3). */
export const withRooms = (node, key, extra = []) => [
  node,
  ...[...roomsFor(key), ...extra].map((r, i) => ({ ...r, '@id': `${node['@id']}-room-${i + 1}`, containedInPlace: { '@id': node['@id'] } })),
];
