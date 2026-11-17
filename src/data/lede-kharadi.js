// The opening paragraph of /pg-in-kharadi (W-AI1, 26 Oct 2026). It lives here, not in lede.js, because lede.js is read by other pages (EON, Symbiosis, Viman Nagar) and the
// sitemap <lastmod> of every page that imports a changed file moves. Prices are read from offers.js, never typed. One sentence, 50 words or fewer, no travel time, no date.
import { offers } from './offers.js';
import { placeOf } from './landmarks.js';

const card = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;
// EON IT Park is two phases at two distances (landmarks.js, operator 30 Oct 2026); the km are read from there, one decimal, by road.
const [p1, p2] = placeOf('infinity', 'eon-it-park').phases.map((x) => x.km.toFixed(1));
const from = card('Double Sharing AC'); // the lowest rent: Double Sharing AC, per person

export const ledeKharadi = `Housed Infinity PG is a PG in Kharadi, Pune for working professionals, ${p1} km by road from EON IT Park Phase 1 and ${p2} km from Phase 2: rooms from ${from} per person a month, meals included, with a 3-month lock-in.`;
