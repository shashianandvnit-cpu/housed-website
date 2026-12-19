// A flat against a bed here, per person a month (design B2 and its Viman Nagar add-on, Shashi 19 Dec 2026). Flat figures only: our rent is read
// from offers.js by `card`. Rents are medians of listings read 19 Dec 2026; the other figures are estimates. The two areas stay separate.
export const flats = {
  kharadi: {
    property: 'infinity',
    heading: 'What does a room in a Kharadi flat cost against a room here?',
    teaser: (flat, here) => `Living in a room in a Kharadi flat costs about ${flat} a month with food and bills. A single AC room here is ${here} plus electricity.`, // under the first screen of the property page
    guideId: 'compare',
    tables: [
      {
        id: 'single', tab: 'Single room', card: 'Single AC', flatCol: 'Own room in a shared flat', homeCol: 'Housed Single AC',
        rows: [
          { item: 'Rent', flat: 17500 },
          { item: 'Furniture', flat: 'In rent', home: 'Included' },
          { item: 'Cook', flat: 3000, home: 'Meals included' },
          { item: 'Groceries', flat: 6000, home: 'Meals included' },
          { item: 'Housekeeping maid', flat: 1250, home: 'Included' },
          { item: 'WiFi', flat: 470, home: 'Included' },
          { item: 'Electricity with AC', flat: 2950, home: 'On actuals' },
        ],
        total: 31200,
      },
      {
        id: 'double', tab: 'Double sharing', card: 'Double Sharing AC', flatCol: 'Shared room in a flat', homeCol: 'Housed Double AC',
        rows: [
          { item: 'Rent', flat: 8750 },
          { item: 'Furniture', flat: 'In rent', home: 'Included' },
          { item: 'Cook', flat: 1500, home: 'Meals included' },
          { item: 'Groceries', flat: 6000, home: 'Meals included' },
          { item: 'Housekeeping maid', flat: 625, home: 'Included' },
          { item: 'WiFi', flat: 240, home: 'Included' },
          { item: 'Electricity with AC', flat: 1480, home: 'On actuals' },
        ],
        total: 18600,
      },
    ],
    footnote: 'Flat rent is the median of 35 Kharadi rooms listed in December 2026. Cook, groceries, maid, WiFi and electricity are estimates.',
    methodId: 'flat-method',
    method: [
      'Rent: the median of 35 room-in-flat listings in Kharadi, read on 19 December 2026. They ran from ₹11,800 to ₹26,899.',
      'Shared room: that rent split by two.',
      'Cook: ₹6,000 a month, split between 2 flatmates for your own room and 4 for a shared room.',
      'Groceries: we estimate ₹6,000 a month for each person.',
      'Maid: ₹2,500 a month for two people. Each person in a shared room pays half as much.',
      'WiFi: ₹943 a month, split the same way as the cook.',
      'Electricity with AC: about 250 units a month for one person. Each person in a shared room pays half.',
      'Furniture: 32 of the 35 rooms were furnished, so we add nothing for it.',
      'Some shares are rounded to the nearest ₹10, and totals to the nearest ₹100.',
    ],
  },
  vimanNagar: {
    property: 'goodluck',
    heading: 'What does sharing a flat in Viman Nagar cost against a bed here?',
    teaser: (flat, here) => `Sharing a flat in Viman Nagar costs about ${flat} a month each with food and bills. A double sharing bed here is ${here} plus electricity.`,
    guideId: 'compare-viman-nagar',
    tables: [
      {
        // `from`: the bigger double room costs more, and its price is not shown here.
        id: 'double', tab: 'Double sharing', card: 'Double sharing', from: true, flatCol: '2BHK flat shared by four', homeCol: 'Goodluck Double sharing',
        rows: [
          { item: 'Rent', flat: 11250 },
          { item: 'Furniture', flat: 'In rent', home: 'Included' },
          { item: 'Cook', flat: 2750, home: 'Meals included' },
          { item: 'Groceries, gas', flat: 5850, home: 'Meals included' },
          { item: 'Housekeeping maid', flat: 1460, home: 'Included' },
          { item: 'WiFi', flat: 300, home: 'Included' },
          { item: 'Electricity, water', flat: 670, home: 'Electricity on actuals' },
        ],
        total: 22300,
      },
      {
        id: 'triple', tab: 'Triple sharing', card: 'Triple sharing', flatCol: '2BHK flat shared by six', homeCol: 'Goodluck Triple sharing',
        rows: [
          { item: 'Rent', flat: 7500 },
          { item: 'Furniture', flat: 'In rent', home: 'Included' },
          { item: 'Cook', flat: 2080, home: 'Meals included' },
          { item: 'Groceries, gas', flat: 5820, home: 'Meals included' },
          { item: 'Housekeeping maid', flat: 970, home: 'Included' },
          { item: 'WiFi', flat: 300, home: 'Included' },
          { item: 'Electricity, water', flat: 590, home: 'Electricity on actuals' },
        ],
        total: 17300,
      },
    ],
    footnote: 'Flat rent is the median of 14 furnished Viman Nagar society flats listed in December 2026. Cook, groceries, maid, WiFi and electricity are estimates.',
    methodId: 'flat-method-viman-nagar',
    method: [
      'Rent: a 2BHK has a median rent of ₹45,000 a month across 14 furnished society flats in Viman Nagar whose listing accepts bachelors, read on 19 December 2026. They ran from ₹40,000 to ₹60,000.',
      'Each person: that rent split by four for double sharing and by six for triple sharing.',
      'Cook: ₹11,000 a month for four people and ₹12,500 for six.',
      'Groceries: ₹5,500 a month for each person, plus a share of the cooking gas.',
      'Maid: ₹5,832 a month for the flat, split the same way as the rent.',
      'WiFi: ₹300 a month for each person.',
      'Electricity and water: worked out for a flat without AC.',
      'Furniture: the flats were furnished, so we add nothing for it.',
      'Some shares are rounded to the nearest ₹10, and totals to the nearest ₹100.',
    ],
  },
};
