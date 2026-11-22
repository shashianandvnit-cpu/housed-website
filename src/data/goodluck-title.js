// The Goodluck page's title, description and H1: as they were live (7 Oct), the pair requested ("PG in Viman Nagar for Women") and one alternative that keeps "girls PG" in the title.
// `proposed` and `alternative` below are the earlier options (kept as a record); `goodluckHead` at the bottom is what the site uses.
import { offers } from './offers.js';
import { titleTests } from './title-tests.js';
import { NAME } from './names.js';

const triple = offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v;

export const goodluckTitleH1 = {
  path: '/girls-pg-in-viman-nagar',
  live: {
    title: `Girls PG in Viman Nagar near Symbiosis, from ${triple} | Goodluck Girls PG`,
    description: 'Ladies PG in Viman Nagar for working women, near Symbiosis and the Viman Nagar tech parks. Triple sharing ₹11,500, meals included, 24x7 CCTV.',
    h1: 'Girls PG in Viman Nagar near Symbiosis',
    h1Wide: ', for working women and Symbiosis students',
  },
  proposed: {
    title: `PG in Viman Nagar for Women, from ${triple} | Goodluck Girls PG`,
    description: `PG in Viman Nagar for women: girls only, for working women and Symbiosis students. Triple sharing ${triple}, meals included, 24x7 CCTV and a guard on duty.`,
    h1: 'PG in Viman Nagar for Women',
    h1Wide: ', near Symbiosis and the Viman Nagar tech parks',
  },
  alternative: {
    // Keeps the literal phrase of the query where Goodluck already ranks (girls pg in viman nagar, median 4; ladies pg and female pg, median 2) while the H1 carries the requested wording.
    title: `PG in Viman Nagar for Women: Girls PG near Symbiosis, from ${triple} | Goodluck Girls PG`,
  },
  why: [
    'The weakest of the twelve Viman Nagar queries for Goodluck is the plain `pg in viman nagar` (median rank 14 on 7 Oct), which the requested H1 names; the three queries where Goodluck is already top 5 (`girls pg in viman nagar` 4, `ladies pg viman nagar` 2, `female pg viman nagar` 2) are carried today by the words girls, ladies and female.',
    'The risk of the requested pair is losing the literal "girls pg" phrase from the title and H1 of the page that ranks for it; the alternative keeps it in the title only. The page body, FAQ and schema still say girls PG and ladies PG, so the change is to the two headline slots.',
    'Not measurable before it is live: whether the change moves any rank. The rank watcher (Tuesday and Friday 07:00) already tracks `girls pg in viman nagar`; `pg in viman nagar` and the other eleven are in the 7 Oct one-off read and would need adding to the watcher to follow them.',
  ],
};

/** What the Goodluck page, the llms files and the catalog use. Since 10 Oct 2026 (WB4): "Girls PG in Viman Nagar" leads the title, and pure veg and Jain are in the
 *  title, the H1 and the description; the H1 name (`h1`) is what the WhatsApp prefill quotes, `h1Tag` follows it on every screen, `h1Sub` is the line under it, `h1Wide` is the desktop-only tail. */
export const goodluckHead = {
  // SEO W1 (26 Oct 2026): query first, then pure veg and Jain (WB4), the price and the cohort.
  title: titleTests.pages['/girls-pg-in-viman-nagar'].proposed, // title test, 15 Nov 2026 (src/data/title-tests.js)
  description: `${NAME.goodluck}: girls PG for working women and Symbiosis students, pure veg, Jain options, meals included, from ${triple}.`, // names release, 22 Nov 2026
  h1: NAME.goodluck, // 22 Nov 2026: the exact Business Profile name (was 'Girls PG in Viman Nagar', 19 Nov 2026 22:33: the H1 leads with the query that ranks (the title keeps "PG in Viman Nagar for Women")
  waName: 'PG in Viman Nagar for Women', // the WhatsApp prefill keeps the name it had before the H1 change (as pg-in-kharadi does)
  h1Tag: '', // 22 Nov 2026: the full profile name takes two lines on a 390 px phone, so ", pure veg" moves to the desktop tail
  h1Sub: 'Jain options available.', // the line directly under the H1 (the other Goodluck pages share it)
  h1Wide: ', pure veg, near Symbiosis',
};
