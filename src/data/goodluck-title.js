// The Goodluck page's title, description and H1: as they were live (7 Oct), the pair requested ("PG in Viman Nagar for Women") and one alternative that keeps "girls PG" in the title.
// Since 8 Oct `goodluckHead` is the requested H1 and description with a trimmed title ("Girls PG in Viman Nagar for Women, from <price> | Housed", 56 characters); `proposed` and `alternative` above are kept as the earlier options.
import { offers } from './offers.js';

const triple = offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v;

export const goodluckTitleH1 = {
  path: '/girls-pg-in-viman-nagar',
  live: {
    title: `Girls PG in Viman Nagar near Symbiosis, from ${triple} | Housed Goodluck`,
    description: 'Ladies PG in Viman Nagar for working women, near Symbiosis and the Viman Nagar tech parks. Triple sharing ₹11,500, meals included, 24/7 CCTV.',
    h1: 'Girls PG in Viman Nagar near Symbiosis',
    h1Wide: ', for working women and Symbiosis students',
  },
  proposed: {
    title: `PG in Viman Nagar for Women, from ${triple} | Housed Goodluck`,
    description: `PG in Viman Nagar for women: girls only, for working women and Symbiosis students. Triple sharing ${triple}, breakfast and dinner included, 24/7 CCTV and a guard on duty.`,
    h1: 'PG in Viman Nagar for Women',
    h1Wide: ', near Symbiosis and the Viman Nagar tech parks',
  },
  alternative: {
    // Keeps the literal phrase of the query where Goodluck already ranks (girls pg in viman nagar, median 4; ladies pg and female pg, median 2) while the H1 carries the requested wording.
    title: `PG in Viman Nagar for Women: Girls PG near Symbiosis, from ${triple} | Housed Goodluck`,
  },
  why: [
    'The weakest of the twelve Viman Nagar queries for Goodluck is the plain `pg in viman nagar` (median rank 14 on 7 Oct), which the requested H1 names; the three queries where Goodluck is already top 5 (`girls pg in viman nagar` 4, `ladies pg viman nagar` 2, `female pg viman nagar` 2) are carried today by the words girls, ladies and female.',
    'The risk of the requested pair is losing the literal "girls pg" phrase from the title and H1 of the page that ranks for it; the alternative keeps it in the title only. The page body, FAQ and schema still say girls PG and ladies PG, so the change is to the two headline slots.',
    'Not measurable before it is live: whether the change moves any rank. The rank watcher (Tuesday and Friday 07:00) already tracks `girls pg in viman nagar`; `pg in viman nagar` and the other eleven are in the 7 Oct one-off read and would need adding to the watcher to follow them.',
  ],
};

/** What the Goodluck page, the llms files and the catalog use. */
export const goodluckHead = { ...goodluckTitleH1.proposed, title: `Girls PG in Viman Nagar for Women, from ${triple} | Housed` };
