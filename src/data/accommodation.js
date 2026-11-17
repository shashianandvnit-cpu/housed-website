// AI-93 (17 Nov 2026): the rooms a property page lists in its structured data, one schema.org Accommodation per room type, each with occupancy and leaseLength (P3M, the 3-month lock-in).
// Only the pages that call roomsFor/withRooms change; the shared LodgingBusiness in schema.js is not touched, so no other page's output moves. No rating, no review count, no price here (the Offers carry prices).
// Goodluck lists Double and Triple only (operator, 17 Nov 2026), even though the page also shows a single room. Infinity never lists a non-AC room.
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

/** The Accommodation list of one PG. Throws for an unknown key, so a typo cannot ship an empty list. */
export const roomsFor = (key) => {
  if (!ROOMS[key]) throw new Error(`accommodation: no rooms for "${key}"`);
  return ROOMS[key].map((r) => ({ ...r, occupancy: { ...r.occupancy } }));
};

/** A copy of a LodgingBusiness node with its rooms in containsPlace. */
export const withRooms = (node, key) => ({ ...node, containsPlace: roomsFor(key) });
