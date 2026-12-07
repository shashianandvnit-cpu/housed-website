# Single-room first screen (HS-071 follow-up), 8 Dec 2026

**Goal:** /single-room-pg-in-kharadi gets the /pg-in-kharadi first screen; close the three open review points.
**Spec:** Shashi's dispatch of 8 Dec 2026, part 2. Stop at commit; no push or deploy.
**Global constraints:** prices only from offers.js; Single AC only, no non-AC anywhere; no men's wording; km by road only; no Viman Nagar on a Kharadi page; title, H1, meta locked; no new scripts; exact pathspec.

## Tasks
1. Failing tests: `test/lp-single-room.test.mjs` (order and content of who line, Single AC table, fact block); Goodluck price test in `test/lp-first-screen.test.mjs` flags any sentence with a Goodluck figure that lacks the PG name unless it is a bare label; name appears once in the fact block and each catalog description, not in the guide "Goodluck rooms" row.
2. `src/components/RentTable.astro` (who line + table + styles) used by PropertyPage and LandmarkPage; `answerFirst.singleRoom` data.
3. Goodluck wording: `goodluckRents` clause in offers.js; use in the fact block, catalog girls entry, guide row; remove `table.heading`.
4. Build, `lastmod-ledger --update`, build; `npm test`; `deploy --check`; Lighthouse main vs branch; 360 px shots; review; commit.

**Review focus:** page overlap between Kharadi pages (audit05, under 30%); LCP element after the photo moves down; table at 360 px.
