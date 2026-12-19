// The offer of each property, shared by the property page and its landmark page so the two always match. (Drive times live in landmarks.js.)
export const offers = {
  infinity: {
    priceCards: [
      { l: 'Single AC', v: '₹17,000', n: 'per month, meals included' },
      { l: 'Double Sharing AC', v: '₹10,000', n: 'per person, meals included' },
    ],
    rows: [{ k: 'Single AC', v: '₹17,000' }, { k: 'Double Sharing AC, per person', v: '₹10,000' }],
    note: 'Per month, meals included. Electricity on actuals. 1-month deposit, 3-month lock-in. ₹1,000 pre-booking fee, adjusted against rent.',
    // Q7 (operator, 17 Nov 2026): Single non-AC is ₹15,000 in the portal listings only (AI-92). No page reads listingsOnly, so no page shows it.
    listingsOnly: { 'Single non-AC': '₹15,000' },
    // The two room cards with a photo (gallery.js id), shared by the Kharadi page and the AC page.
    rooms: [
      { name: 'Single AC room', photo: '02_room',
        desc: 'Private room, no roommates. Meals, WiFi, daily housekeeping, maintenance and security included. Every room has an attached washroom.', price: '₹17,000', unit: 'per month', unitWide: ', meals included' },
      { name: 'Double sharing AC', photo: '07_collage', // until a double-room photo is shot (Shashi, 19 Dec 2026)
        desc: '2 people only. Meals, WiFi, daily housekeeping, maintenance and security included. Every room has an attached washroom.', price: '₹10,000', unit: 'per person per month', unitWide: ', meals included' },
    ],
    terms: 'Direct owner, fully furnished, move in at short notice · 1-month deposit · 3-month lock-in · 1-month notice · electricity on actuals · no brokerage · ₹1,000 pre-booking fee, non-refundable, adjusted against rent',
  },
  goodluck: {
    priceCards: [
      { l: 'Triple sharing', v: '₹11,500', n: 'per month, electricity on actuals' },
      { l: 'Double sharing', v: '₹15,000', n: 'per month, meals included; ₹17,500 for the bigger double room' },
    ],
    // 3 Dec 2026 (Shashi, 17:12 IST, HS-056): the Goodluck single price is off the website; the double is ₹15,000, or ₹17,500 for the bigger double room (a room-size difference only; no other reason is written).
    rows: [{ k: 'Triple sharing', v: '₹11,500' }, { k: 'Double sharing', v: '₹15,000' }, { k: 'Bigger double room', v: '₹17,500' }],
    note: 'Per month. Electricity on actuals; meals, WiFi and housekeeping included. 1-month deposit, 3-month lock-in. ₹1,000 pre-booking fee, adjusted against rent.',
    terms: '1-month deposit · 3-month lock-in · 1-month notice · electricity on actuals · no brokerage · ₹1,000 pre-booking fee, non-refundable, adjusted against rent',
  },
};

/** The one Goodluck sharing sentence (Shashi, 3 Dec 2026, 17:12 IST). Every page, FAQ answer and generated file that states the Triple and Double prices uses it; figures come from `rows` above. */
const gRow = (k) => offers.goodluck.rows.find((r) => r.k === k).v;
export const goodluckRents = () => `triple sharing is ${gRow('Triple sharing')} a month and double sharing is ${gRow('Double sharing')}, or ${gRow('Bigger double room')} for the bigger double room`; // for a sentence or row that has already named the PG
export const goodluckSharing = () => `At Goodluck Girls PG, ${goodluckRents()}.`;
