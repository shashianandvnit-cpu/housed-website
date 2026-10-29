// The opening paragraph of /pg-in-kharadi (W-AI1, 26 Oct 2026). It lives here, not in lede.js, because lede.js is read by other pages (EON, Symbiosis, Viman Nagar) and the
// sitemap <lastmod> of every page that imports a changed file moves. Prices are read from offers.js, never typed. One sentence, 50 words or fewer, no travel time, no date.
import { offers } from './offers.js';

const card = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;

export const ledeKharadi = `Housed Infinity PG is a PG in Kharadi, Pune for working professionals: Double Sharing AC from ${card('Double Sharing AC')} per person a month and Single AC ${card('Single AC')}, meals included, near EON IT Park.`;
