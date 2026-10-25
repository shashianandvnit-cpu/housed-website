// The quick answers /ac-pg-in-kharadi shows (W-AI1, 26 Oct 2026, operator): the PG's shared list in this page's wording (quick-answers.js, variant 1), with the one answer that names
// Single non-AC replaced by the AC-only wording. It lives here, not in quick-answers.js, because that file is read by every page and the sitemap <lastmod> of each one would move.
import { quickFor } from './quick-answers.js';
import { offers } from './offers.js';

const card = (label) => offers.infinity.priceCards.find((c) => c.l === label).v;

export const acQuick = () => quickFor('infinity', 'ac-pg-in-kharadi').map((f) => (/non-AC/.test(f.a)
  ? { q: f.q, a: `Single AC is ${card('Single AC')} a month and double sharing AC is ${card('Double Sharing AC')} per person a month. Both rooms are air-conditioned.` }
  : f));
