// Title tests (AI-40 W1, 15 Nov 2026): the three pages with the most search impressions get a new <title>; the old one is kept here as the record to compare against.
// Each title keeps the property name, the area and the starting price (from offers.js), and the house title rules the tests hold: lead keyword first, under 60 characters. Infinity: "PG for working professionals", never men's or boys.
// Verdict: 28 days after the start date, compare Search Console CTR and average position of the exact page URL (no query-string variants) with the baseline below.
import { offers } from './offers.js';
import { NAME } from './names.js';

const infinityFrom = offers.infinity.priceCards.find((c) => c.l === 'Double Sharing AC').v; // the starting price of Infinity
const goodluckFrom = offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v;          // the starting price of Goodluck

export const titleTests = {
  startDate: '2026-11-15',   // the day the titles go live; moved to the deploy date if that is a later day
  verdictDate: '2026-12-13', // start date + 28 days
  baseline: {
    source: 'Search Console, sc-domain:housed.co.in, web search, 28 days 13 Oct to 10 Nov 2026, page dimension, exact page URL with no query string (pulled 15 Nov 2026; no separate 10 Nov audit file was found)',
    pages: {
      '/': { clicks: 42, impressions: 2962, ctr: 0.0142, position: 7.1 },
      '/pg-in-kharadi': { clicks: 36, impressions: 1807, ctr: 0.0199, position: 7.3 },
      '/girls-pg-in-viman-nagar': { clicks: 25, impressions: 1864, ctr: 0.0134, position: 6.4 },
    },
  },
  pages: {
    '/': {
      current: `Housed PG in Pune: Kharadi from ${infinityFrom}, Viman Nagar ${goodluckFrom}`,
      proposed: 'Housed Infinity PG, Kharadi | Goodluck Girls PG, Viman Nagar', // names release, 22 Nov 2026 (Shashi): the two property names lead; the brand "Housed" is not a title word
    },
    '/pg-in-kharadi': {
      current: `PG in Kharadi, Pune for Professionals from ${infinityFrom} | Housed`,
      proposed: `${NAME.infinity}: PG from ${infinityFrom}`, // names release, 22 Nov 2026: the exact Business Profile name leads (was "PG in Kharadi near EON IT Park, from ₹10,000 | Housed", audit ticket 06 T1) // audit ticket 06, T1, approved by Shashi 19 Nov 2026 (replaces "PG in Kharadi, Pune: Housed Infinity PG, from ₹10,000"); the cohort wording ("PG for working professionals") stays in the H1, description and body
    },
    '/girls-pg-in-viman-nagar': {
      current: `Girls PG in Viman Nagar, Pure Veg & Jain, ${goodluckFrom} | Housed`,
      proposed: `${NAME.goodluck}: PG from ${goodluckFrom}`, // names release, 22 Nov 2026 (was "Girls PG in Viman Nagar: Goodluck, Pure Veg & Jain, ₹11,500")
    },
  },
};
