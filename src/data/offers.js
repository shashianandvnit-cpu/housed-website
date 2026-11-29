// The offer of each property, shared by the property page and its landmark page so the two always match. (Drive times live in landmarks.js.)
export const offers = {
  infinity: {
    priceCards: [
      { l: 'Single AC', v: '₹17,000', n: 'per month, meals included' },
      { l: 'Double Sharing AC', v: '₹10,000', n: 'per person, meals included' },
    ],
    rows: [{ k: 'Single AC', v: '₹17,000' }, { k: 'Double Sharing AC, per person', v: '₹10,000' }],
    note: 'Per month, meals included. Electricity on actuals. 1-month deposit, 3-month lock-in. ₹1,000 pre-booking fee, adjusted against rent.',
    // Q7 (operator, 17 Nov 2026): Single non-AC is ₹15,000 in the portal listings (AI-92), and on the web only on a page that shows the Single room (18 Nov):
    // /single-or-double-room-in-kharadi (21 Nov) and /pg-in-kharadi (29 Nov).
    listingsOnly: { 'Single non-AC': '₹15,000' },
    // The two room cards with a photo (gallery.js id), shared by the Kharadi page and the AC page.
    rooms: [
      { name: 'Single AC room', photo: '02_room',
        desc: 'Private room, no roommates. Meals, WiFi, daily housekeeping, maintenance and security included. Every room has an attached washroom.', price: '₹17,000', unit: 'per month', unitWide: ', meals included' },
      { name: 'Double sharing AC', photo: '03_room',
        desc: '2 people only. Meals, WiFi, daily housekeeping, maintenance and security included. Every room has an attached washroom.', price: '₹10,000', unit: 'per person per month', unitWide: ', meals included' },
    ],
    terms: 'Direct owner, fully furnished, move in at short notice · 1-month deposit · 3-month lock-in · 1-month notice · electricity on actuals · no brokerage · ₹1,000 pre-booking fee, non-refundable, adjusted against rent',
  },
  goodluck: {
    priceCards: [
      { l: 'Triple sharing', v: '₹11,500', n: 'per month, electricity on actuals' },
      { l: 'Double sharing, from', v: '₹15,000', n: 'Single from ₹22,000, meals included' },
    ],
    rows: [{ k: 'Triple sharing', v: '₹11,500' }, { k: 'Double from', v: '₹15,000' }, { k: 'Single from', v: '₹22,000' }],
    note: 'Per month. Electricity on actuals; meals, WiFi and housekeeping included. 1-month deposit, 3-month lock-in. ₹1,000 pre-booking fee, adjusted against rent.',
    terms: '1-month deposit · 3-month lock-in · 1-month notice · electricity on actuals · no brokerage · ₹1,000 pre-booking fee, non-refundable, adjusted against rent',
  },
};
