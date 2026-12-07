# Landing page first screen and AI-answer facts: implementation plan

> **For agentic workers:** executed inline with superpowers:executing-plans (Shashi's dispatch, 8 Dec 2026).

**Goal:** lift the Google Ads landing page rating and get both PGs named in AI answers. One branch (`lp-first-screen`), one release, deploy only on Shashi's GO.

**Spec:** the dispatch of 8 Dec 2026 (eight items).

## Global constraints
CLAUDE.md copy and data rules; title, H1, meta unchanged; no new script loads; prices only from offers.js; km by road only; no men's wording; no single non-AC; no meal schedule.

## Review focus
- A Kharadi page naming Goodluck or the reverse.
- 360 px: table overflowing sideways or pushed under the bottom bar.
- A Goodluck price sentence left without the PG name (generated llms/ai files included).
- A page date moving without a text change.

## Tasks
1. **First screen** (`PropertyPage.astro`, `AnswerFirst.astro`, `answer-first.js`): one line (who, km), then the existing rent table moved up under the H1. WhatsApp and call are the existing bottom bar.
2. **Fact block**: the existing `data-answer` paragraph is rewritten as the fact block (name, rooms, prices, meals, pure veg, address, 8000580800, lock-in, deposit, electricity). No second block.
3. **Ad words** (`pg-in-kharadi.astro`, `w1-pages.js`): add only the missing words that are true.
4. **EON sentence** (`landmark-pages.js`, `LandmarkPage.astro`).
5. **Goodluck price sentence** (`offers.js` `goodluckSharing`, any other price sentence).
6. **Guide**: four short answers (`local-pages.js`, guide page).
7. **IndexNow**: `public/<key>.txt`; submit after release.
8. **Tests** (`test/lp-first-screen.test.mjs` plus updated pins), then ledger, then ledger date pins.

Verification: `npm test`; Lighthouse mobile median of 3, main build against branch build on the same local server; 360 px screenshots before and after.
