// The offer and the drive times of each property, shared by the property page and its landmark page so the two always match.
export const offers = {
  infinity: {
    priceCards: [
      { l: 'Single AC', v: '₹17,000', n: 'per month, meals included' },
      { l: 'Double AC', v: '₹10,000', n: 'per person, meals included' },
      { l: 'Single non-AC', v: '₹14,000', n: 'per month, meals included' },
    ],
    rows: [{ k: 'Single AC', v: '₹17,000' }, { k: 'Single non-AC, meals included', v: '₹14,000' }, { k: 'Double AC, per person', v: '₹10,000' }],
    note: 'Per month, meals included. Electricity on actuals. 1-month deposit, 3-month lock-in. ₹1,000 pre-booking fee, adjusted against rent.',
    terms: 'Direct owner, fully furnished, immediate move-in · 1-month deposit · 3-month lock-in · 1-month notice · electricity on actuals · no brokerage · ₹1,000 pre-booking fee, adjusted against rent',
    drive: [
      { name: 'EON IT Park', time: '6 min', query: 'EON Free Zone IT Park, Kharadi, Pune' },
      { name: 'WTC Kharadi', time: '5 min', query: 'World Trade Center Kharadi, Pune' },
      { name: 'Gera Commerzone', time: '5 min', query: 'Gera Commerzone, Kharadi, Pune' },
      { name: 'BNY Mellon', time: '4 min', query: 'BNY Mellon, Kharadi, Pune' },
      { name: 'Barclays', time: '6 min', query: 'Barclays, Kharadi, Pune' },
      { name: 'Synechron', time: '7 min', query: 'Synechron, Kharadi, Pune' },
      { name: 'ZS Associates', time: '5 min', query: 'ZS Associates, Pune' },
    ],
  },
  goodluck: {
    priceCards: [
      { l: 'Triple sharing', v: '₹11,500', n: 'per month, electricity on actuals' },
      { l: 'Double sharing, from', v: '₹15,000', n: 'Single from ₹22,000, meals included' },
    ],
    rows: [{ k: 'Triple sharing', v: '₹11,500' }, { k: 'Double from', v: '₹15,000' }, { k: 'Single from', v: '₹22,000' }],
    note: 'Per month. Electricity on actuals; meals, WiFi and housekeeping included. 1-month deposit, 3-month lock-in. ₹1,000 pre-booking fee, adjusted against rent.',
    terms: '1-month deposit · 3-month lock-in · 1-month notice · electricity on actuals · no brokerage · ₹1,000 pre-booking fee, adjusted against rent',
    drive: [
      { name: 'Symbiosis SCMS', time: '3 min', query: 'Symbiosis SCMS, Viman Nagar, Pune' },
      { name: 'Panchshil Tech Park', time: '5 min', query: 'Panchshil Tech Park, Viman Nagar, Pune' },
      { name: 'Phoenix Marketcity', time: '7 min', query: 'Phoenix Marketcity, Viman Nagar, Pune' },
      { name: 'Airport', time: '7 min', query: 'Pune International Airport, Lohegaon, Pune' },
    ],
  },
};
