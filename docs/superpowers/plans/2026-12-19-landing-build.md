# Landing build (19 Dec 2026) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (native, one fresh-agent review of the final diff). Steps are checkboxes.

**Goal:** One release that raises Google Ads landing page experience and enquiries per visit, and makes the pages easier to quote, on `/pg-in-kharadi`, `/ac-pg-in-kharadi`, `/pg-near-offices-kharadi`, `/girls-pg-in-viman-nagar` and a new `/about`.

**Architecture:** Astro static pages, shared components changed once. A new `CallbackForm.astro` posts two fields to the existing Worker route `https://api.housed.co.in/lead` (no Worker change). Facts live in `src/data/`, and every number on a page is read from there.

**Tech stack:** Astro 7, Cloudflare Pages, node:test. No new dependency.

**Spec:** the 19 Dec dispatch (items 1 to 37) plus Shashi's Option A conditions (19 Dec 02:18). Item numbers below are the dispatch's.

## Global Constraints
- Prices only from `src/data/offers.js`. Km only, no travel times. No meal timings or menu. Kharadi and Viman Nagar never mixed on a property page. No offers, no "all-inclusive", no "same-day move-in". Titles and URLs unchanged. Approved photos only (the files already in `public/img/g/`).
- Ratings: Infinity 4.8 from 59, Goodluck 4.6 from 187 (Business Profile API, 19 Dec 2026). One source: `places.*.rating` and `reviewCount` in `src/data/site.js`.
- Facts: Infinity 71 beds and opened December 2025; Goodluck 80 beds; Housed started 2024 with Goodluck. **Bed counts are used only after Shashi confirms them in this window.**
- AC at Goodluck: "costs extra", no figure. Flat rents: no numbers until the sourced table arrives.
- Mobile PageSpeed 95 or higher, LCP under 2.5 s, CLS 0 on the four pages. Inline CSS stays under 20,000 bytes.
- Copy passes copy_rules validators and stop-slop. Pathspec commits. No `.env` reads. Lastmod ledger: build, `--update`, build, commit.

## Why the callback form was retired on 6 Oct
**No reason is recorded.** Checked: commit `63c92fc` message, `wa_form_1_preview_2026-10-06.md`, `wa_form_1_live_2026-10-06.md`, the corrections log, the brain, other session transcripts. The preview report states only what changed, and warned that the WhatsApp form loses the click ID on the lead. There is no sign of spam or duplicates. Cheap protection goes in anyway: honeypot field, 10-digit mobile check, one send per phone per day in the browser (the Worker already limits 10 per IP per hour; it has no per-phone limit).

## Sketches

First screen, mobile 390 px.

```
V1 price first (my pick)      V2 photo first               V3 compact
+------------------------+    +------------------------+   +------------------------+
| PG in Kharadi          |    | PG in Kharadi          |   | PG in Kharadi          |
| 4.8 on Google, 59 rev. |    | [ room photo       ]   |   | 4.8 on Google, 59 rev. |
| [ room photo, 16:9   ] |    | 4.8 on Google, 59 rev. |   | [photo] Single 17,000  |
| Single AC    17,000    |    | Single AC    17,000    |   |         Double 10,000  |
| Double, pp   10,000    |    | Double, pp   10,000    |   | Name  [___] Phone [___]|
| Name  [____________]   |    | Name  [____________]   |   | [ Request a callback ] |
| Phone [____________]   |    | Phone [____________]   |   | answer-first paragraph |
| [ Request a callback ] |    | [ Request a callback ] |   |                        |
|------------------------|    |------------------------|   |------------------------|
| [WhatsApp ####] [Call] |    | [WhatsApp ####] [Call] |   | [WhatsApp ####] [Call] |
+------------------------+    +------------------------+   +------------------------+
```

Desktop card, sticky in the right column.

```
F1 (my pick)                F2 price table             F3 slim
+----------------------+    +----------------------+   +----------------------+
| From 10,000 a month  |    | Single AC     17,000 |   | From 10,000 a month  |
| [ WhatsApp        ]  |    | Double, pp    10,000 |   | Name  [___________]  |
| [ Call 080005 80800] |    | Name  [___________]  |   | Phone [___________]  |
| or we call you       |    | Phone [___________]  |   | [ Request callback ] |
| Name  [___________]  |    | [ Request callback ] |   | WhatsApp · Call      |
| Phone [___________]  |    | [WhatsApp]  [Call]   |   +----------------------+
| [ Request callback ] |    +----------------------+
+----------------------+
```
The preview ships V1 and F1; `?v=2` / `?v=3` is not built. If you pick another, it is a CSS and order change.

## Decisions I am taking (say if wrong)
1. **D test ends on the five release pages only.** Items 10 and 12 delete its blocks there. It keeps running on the other pages it covers.
2. **Offices page gets km per office.** This reverses the 8 Dec "no figure on this page" rule (item 16). I update `CLAUDE.md` and its test, and remove the "Minutes from Kharadi's IT offices" line. Offices with no figure in `landmarks.js` stay as names.
3. **Lead owner is Naresh for both PGs**, `lead_type` Normal, `move_in` "Just exploring" (what the old form's sheet accepts).
4. **Static footer map reuses the committed commute map images**, linked to directions. No Google call.
5. **Item 37:** I check AI crawlers with `robots.txt` and requests with AI user agents. The Cloudflare report needs your dashboard login. The optional audit skill is skipped.
6. **Item 13:** built figures on the business parks page already match the girls page (checked 19 Dec); I add a test instead of a fix.

## Kharadi audience line (item 22), pick one
- **A (my pick):** "For working professionals, men and women."
- **B:** "A PG for men and women who work in and around Kharadi."

`CLAUDE.md` bans men's or boys' wording; "men and women" needs that line narrowed to "no men-only or boys wording".

## Review Focus
- Endpoint slow, blocked or down: the visitor reaches WhatsApp with name and phone filled in, within 15 s.
- Double tap on send: one request.
- Name with `&`, `#`, emoji or line breaks: survives the WhatsApp fallback link; cut at 60 characters.
- Phone typed as `+91 98765 43210` or `098765 43210`: accepted.
- No JavaScript: no dead form; WhatsApp and Call still work.

---

## Tasks
Each task: write the named test, see it fail, implement, see it pass, commit by pathspec.

### Task 1: Ratings and facts (items 4, 25 data)
Files: `src/data/site.js`; new `src/data/facts.js`; `src/components/Rating.astro`; test `test/rating-facts.test.mjs`; replace the assertions in `test/rating-text-removed.test.mjs` and the rating tests that pin 4.7/4.6 160+.
Produces: `facts = { infinity: { beds: 71, opened: 'December 2025' }, goodluck: { beds: 80, opened: '2024' } }`; `Rating` renders `4.8 on Google from 59 reviews`, linked to the listing.
Test: each property page, AC, offices and About show their own PG's line in the first screen; schema `ratingValue` and `reviewCount` equal `site.js`.

### Task 2: Callback form (items 5, 6, 9; conditions 1 to 3)
Files: new `src/components/CallbackForm.astro`, `src/scripts/callback.js`; test `test/callback-form.test.mjs` (runs the script against a stub DOM, as `wa-form.test.mjs` does).
Produces: `<CallbackForm property="Infinity"|"Goodluck" />`; POST JSON `{name, phone, property, owner:'Naresh', lead_type:'Normal', move_in:'Just exploring', lead_source, gclid, gbraid, wbraid, ctwa_clid:''}` from `window.housedAttr()`; `lead_source` = `website` or `website|utm_campaign=..|utm_term=..`.
Tests: success only on 200 with `ok:true`; 400 marks the field; 429, 502, network error and 15 s timeout set `location.href` to `https://wa.me/918000580800?text=` with name, phone, property and `Ref`, and show the same link; filled honeypot sends nothing; bad phone sends nothing; same phone twice in a day sends once; preview build sends nothing; nothing is written to `console`.

### Task 3: First screen (items 1, 2, 3, 20, 21)
Files: `PropertyPage.astro`, `pg-in-kharadi.astro`, `girls-pg-in-viman-nagar.astro`, `LandmarkPage.astro`, `local-pages.js`, `answer-first.js`; test `test/first-screen.test.mjs`.
Tests: H1 is exactly `PG in Kharadi` / `Girls PG in Viman Nagar` and titles unchanged; one `<img fetchpriority="high">` with width and height before the prices, its WebP at 800 w between 40 and 80 KB; offices first screen has `from ₹10,000`; girls first screen says women only, AC costs extra, CCTV, warden, gate closes 22:30, opens 06:00, residents can enter 24x7.

### Task 4: Sticky bar, desktop card, prefill (items 5, 7, 8)
Files: `StickyBar.astro`, `global.css`, `PropertyPage.astro`, `site.js`; test `test/sticky-bar.test.mjs`.
Tests: bar has exactly WhatsApp (filled, first) then Call; its CSS height is at most 126 px (15% of 844); no dialog or popup element; desktop aside holds price, WhatsApp, Call, the callback form and, below, the existing 4-field form; every page's `wa.me` text names that page.
Check: measure the bar at 390x844 in the built-in browser.

### Task 5: Remove and merge (items 10, 11, 12)
Files: `PropertyPage.astro`, `LandmarkPage.astro`, `ac-pg-in-kharadi.astro`, `d-test.js`, `w1-pages.js`; test `test/one-faq.test.mjs`.
Tests on the five pages: no `At a glance`, no `Other ways people search`, no h4/h5/h6, exactly one FAQ section, each question once, FAQPage schema equals the visible questions and answers.

### Task 6: Kharadi and AC content (items 14, 18, 22, 23, 24, 28, 34)
Files: `ac-page.js`, `ac-pg-in-kharadi.astro`, `pg-in-kharadi.astro`, `offers.js` (no price change); test `test/kharadi-content.test.mjs`.
Tests: AC H2 is `Offices near the PG` with a table (office, km, walk or road) from `cardPlaces('infinity')`; `Electricity is charged per unit at the MSEB rate` on both pages; comparison table rows rent, deposit, washroom, AC, who shares on Kharadi and girls; audience line appears once; AC page has at least 3 resident quotes and 4 photos.

### Task 7: Offices page (items 15, 16, 17)
Files: `local-pages.js`, `LandmarkPage.astro`, `CLAUDE.md`, `test/no-travel-times.test.mjs`; test `test/offices-page.test.mjs`.
Tests: table km per office equals `landmarks.js`, walk rows say `walk`; no two answers identical; 4 to 6 room photos; 3 to 5 quotes from `googleReviews.infinity`; rent table from `offers.js`; no `Minutes` text.

### Task 8: Girls page navigation and distances (items 13, 19)
Files: `Base.astro`; test `test/girls-nav.test.mjs`.
Tests: header and footer of the girls page link nowhere with `kharadi` or `eon`; every km on `/pg-near-business-parks-viman-nagar` and the girls page equals `landmarks.js`.

### Task 9: Answer-first, summary, questions, plain sentences (items 26, 27, 28, 30, 29)
Files: `answer-first.js`, page data; test `test/answer-first-words.test.mjs`.
Tests: each of the five pages opens with 45 to 60 words naming who it suits, rents from `offers.js`, meals, nearest landmark in km and deposit; a summary block follows; schema validates and matches visible text.

### Task 10: PG or flat table, trade-offs, About (items 25, 31, 32, 33)
Files: new `src/components/FlatCompare.astro`, `src/data/flat-rents.js` (`export const flatRents = [];` rows `{ item, pg, flat, source, url }`), `pg-near...` guide data, new `src/pages/about.astro`; test `test/about-and-flat.test.mjs`.
Tests: with no rows the component renders nothing; with a fixture row it shows the source link; `/about` states who runs both PGs (Housed), since 2024, Infinity since December 2025, bed counts (only once confirmed), wardens' languages; `/about` in sitemap and footer.
**Needs from you:** app screenshots and names of who runs the PGs, if `/about` should show more than "Housed". Without them those parts are listed as not done.

### Task 11: Privacy (condition 4)
Files: `privacy.astro`; test `test/privacy-form.test.mjs`.
Tests: names the two fields, the property, gclid, gbraid, wbraid and campaign values, where they are sent, the 90-day delivery record (last four digits, no name), the WhatsApp fallback, and the consent line under the button.

### Task 12: Speed and checks (items 35, 36, 37)
Files: `SiteFooter.astro`, `public/_headers`; test `test/footer-map.test.mjs`.
Tests: no `<iframe` on any page; footer map is an image with width, height, lazy, linked to directions; long cache on `/img/*` and `/fonts/*`.
Run: Lighthouse on the preview, 3 runs, four pages; AI user-agent requests.

### Task 13: Release
1. Ledger sequence, full `npm test`, dist-guard.
2. `PREVIEW=1 npm run deploy -- --branch landing-build`. **STOP for GO.**
3. Fresh-agent review of the final diff; you type `/review`.
4. On GO: `npm run deploy`, curl live pages, one test lead on each PG (**a real Sys 1 row each; I ask again before sending**), push main.
5. Report `~/HousedPG/BU/reports/landing_build_2026-12-19.md`, one line per item.

## Second pass (19 Dec 2026, Shashi's message "Not GO yet. Second pass")

Test first for each; same constraints as above. Not done without input: item 10 (needs Shashi's yes), flat cost table (file with links not received).

- Fixes 1, 2, 3, 7: one high-priority image; spam trap; girls room lines; +91 formats. `callback.test.mjs`, `landing-first-screen.test.mjs`.
- Fixes 4 to 6: no `<img>` without src (lightbox image created on open, `Gallery.astro`); comparison table becomes one card per room with photo below 1024 px (`RentTable.astro`); tap targets at least 44 px on AC and offices.
- Item 8: `/pg-near-eon-it-park` and `/single-room-pg-in-kharadi` join `release.js` and `firstScreen`: one FAQ list, no stuffed blocks, rating, price, callback form, question H2s, 45 to 60 word opening.
- Item 9: girls page H2s phrased as questions.
- Items 11 to 16: icon row, section chips, quote cards, "How booking works", desktop photo beside H1, FAQ details rows.
- Then: skill checks on six pages, full suite, preview, screenshots, Lighthouse (3 runs each), one fresh review, report, stop for GO.
