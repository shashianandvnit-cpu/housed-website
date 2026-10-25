// What the Infinity half of /faq shows without Single non-AC (W-AI2, 26 Oct 2026, operator). It lives here, not in quick-answers.js, because that file is read by every page
// and the sitemap <lastmod> of each one would move. Prices are read from offers.js.
import { quick, VARIANT } from './quick-answers.js';
import { offers } from './offers.js';

export const card = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;

/** The Infinity quick answers of /faq: the PG's shared list (variant of /faq), with the room-types answer in AC-only wording (the same text /pg-in-kharadi shows). */
export const faqInfinityQuick = () => quick('infinity', VARIANT.faq).map((f) => (/non-AC/.test(f.a) && /prices/.test(f.q)
  ? { q: f.q, a: `A single AC room is ${card('Single AC')} a month and a double sharing AC room is ${card('Double Sharing AC')} per person a month. Both rooms are air-conditioned.` }
  : f));
