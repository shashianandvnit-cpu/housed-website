# Restyle A, Phase 2: Garden on the whole site

Spec: `docs/superpowers/specs/2026-11-30-restyle-a-design.md` plus the dispatch of 30 Nov (Garden picked 01:18 IST).

Global constraints: same layout, copy, headings, titles, meta, schema, URLs, prices, wiring. Only type, colour, surfaces, buttons, spacing. Muted text 7:1 or better. WhatsApp or Call in the first screen on every view. Property photo within 3 px of today on phones. Only tests that pin old font files or colour values may change. No merge, push or deploy. Explicit pathspec.

1. **Fonts.** Vollkorn 600 and Hanken Grotesk 400 to 700 from `github.com/google/fonts` (`ofl/`), subset to printable ASCII plus every character in the built pages, keeping `kern, liga, lnum, tnum`. Fallback faces with measured metrics. Expected: two files near 34 KB in total; if not near, stop and tell Shashi.
2. **Test first.** `site-wiring` font test names the two new files and their OFL files. Expected: fails before step 3, passes after.
3. **Apply.** `global.css` tokens and the v3-bold block get Garden values in hex; `Base.astro` preloads and theme colour; old font files removed. No override file.
4. **Verify.** Full suite; every page at 390 and 1440 (plus 360, 412, 414 for the property pages): first-screen buttons, sideways scroll, photo top against a build of `2b73c3a`; font bytes per page; text of every page identical to the base build.
5. **Sheet.** Before and after for `/`, `/pg-in-kharadi`, `/girls-pg-in-viman-nagar` at 390 and 1440: HTML and PDF in `~/Downloads`. Stop for review.

The whole-branch review is Phase 3, after Shashi's review.
