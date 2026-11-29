# Option A restyle preview (same layout), Hallmark theme

Status: Shashi picked Garden and approved this note, 30 Nov 01:18 IST. Phase 2 was approved and Phase 3 (gates, review, fixes) is done on the branch. Nothing is released.

## Intent
Shashi, 30 Nov 00:47 IST: see the site restyled with a free Hallmark theme and choose the theme before the full build. The earlier "no colour or font change" limit is lifted for this preview only.

## Goals, non-goals
- Change only type, colour, surfaces, buttons and spacing, through `global.css` and the shared components.
- Do not change layout, copy, headings, titles, meta, schema, URLs, prices, wiring, photos, the logo or the names. No forms, offers or new content.
- Gender-neutral look (Goodluck is female-only; Infinity is not women-specific).
- Fonts self-hosted, no new outside request, page weight and LCP no worse than now.
- No merge, deploy or push. Release only on Shashi's go, after the 6 Dec reads.

## Approaches
1. **Theme tokens mapped onto the existing stylesheet (chosen, from the dispatch).** Keeps markup, wiring and tests; the look changes less than a rebuild would.
2. Hallmark's own `redesign` run. It rewrites page structure, which the dispatch rules out.
3. Hallmark's `scaffold` files imported beside `global.css`. Two token systems to keep in step, for no visible gain.

## Shortlist (Phase 1)
Atelier, Kiln, Terrazzo, Wayfind, Solstice, Garden. Dropped: Almanac (magenta-pink accent), Vellum (blackletter headings). The theme values come from Hallmark 04977e1 `references/themes/<slug>.md`; the mapping to this site, the heading sizes and the darker muted text are mine (`design/restyle-a/themes.py`). Kiln is the only dark one.

## Locked today (what Phase 2 has to respect or change openly)
Tokens: Newsreader 400 (headings, prices) and Manrope (text); ground `#fbfcfb`, surface `#eef4f2`, ink `#0b1f1e`, accent `#0E7C7B`, star `#f4b63f`; radii 18/28/14 px; spacing gutter 20/64 px; all in `src/styles/global.css` (the last `:root` block wins), plus `<style is:global>` in four components.

| Test | What it pins | Phase 2 |
|---|---|---|
| `site-wiring` (fonts) | font URLs are exactly Manrope and Newsreader, Newsreader under 20 KB, its OFL file present | must change with the new fonts |
| `site-wiring` (colours) | six banned hex values never appear | keep |
| `website-pass` A4 | `--muted` at least 7:1 on ground and surface, tokens written as hex | keep; write hex |
| `website-pass` (rules) | third price card width, price label, hidden mobile buttons, static side box, sign focus point, h1 balance, tablet photo height, bar buttons on one line | keep |
| `design29-03` to `-08`, `-photo` | price-card row, 16 px small headings and body, 44 px stand-alone links, 62-character lines, rent table, title-block spacing | keep |
| `design29-01`, `-02`, `-09`, `-10`, `lcp`, `static-cache` | sticky bar, first-screen buttons, landmarks, image files, font caching | keep |

No test measures the first screen or photo offsets in a browser; `design/restyle-a/shots.mjs` does.

## Phase 2, after the pick (my proposal)
- Write the chosen tokens into `global.css`, replacing the v3-bold `:root` block and its literal colours; no override file.
- Fonts: subset to the glyphs used (including the rupee sign), two or three files, near today's 34 KB; add licence files. Sentient and Boska are Fontshare faces and need their licence checked before release. If the weight cannot come close, say so before continuing.
- Before and after for `/`, `/pg-in-kharadi`, `/girls-pg-in-viman-nagar` at 390 and 1440.

## Phase 3
Full suite, Lighthouse mobile median of 3 on six pages, layout probe, `sloplint`, independent review, report in Downloads.

## Effort so far (30 Nov, one session, from the 00:55 start)
- Phase 0: about 3 minutes. Cost more than expected: a guard hook blocked the first install command.
- Phase 1: about 10 minutes. Cost more than expected: Google Fonts served one file per weight; heading sizes needed two tuning rounds; the 7:1 muted rule was found late and needed a re-shoot; a hook blocked a scratch clean-up; one Chrome launch timed out.
- Phase 2: about 22 minutes (01:19 to 01:41 IST). Cost more than expected: the suite caught an old colour; a long title pushed the photo down at 360; the screenshot server first served the logo with the wrong type.
- Phase 3: about 2 hours by the clock (about 01:50 to 03:50 IST), including one stop when a skill gate blocked a wake-up prompt. Cost more than expected: two unreadable text colours; photo offsets at widths Phase 2 had not measured; my sweep first measured the map in place of the photo; review fixes; the largest paint on `/pg-in-kharadi` flipped from text to photo; two commands refused by safety checks; slow Chrome starts.
