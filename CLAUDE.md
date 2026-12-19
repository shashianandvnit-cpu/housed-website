# housed-website: rules for working in this repo

## Deploy: one path only
The only way to put this site on Cloudflare Pages is `npm run deploy` (`scripts/deploy.mjs`). It runs, in this order, and stops with a non-zero exit before any upload if a step fails:

1. `npm run build`
2. `scripts/dist-guard.mjs` on `dist/`: every page in the sitemap has its canonical and no noindex, `robots.txt` does not block everything, `_headers` sends no site-wide noindex
3. `wrangler pages deploy dist --project-name housed-site --branch main` with the commit hash and subject

- Production is `--branch main` (the default): `npm run deploy`. `npm run deploy -- --check` builds and runs the guard and stops before the upload.
- Never run `wrangler pages deploy` directly: it skips the guard. (A preview build with `PREVIEW=1` goes out with `npm run deploy -- --branch <name>`; the guard is skipped for it because a preview is noindex on purpose, and a PREVIEW build can never go to `main`.)
- The Pages project `housed-site` has no Git integration (checked 15 Nov 2026, `wrangler pages project list`: Git Provider "No"), so a push to GitHub does not build or deploy anything.
- Deploy to production only on the operator's GO. Run `npm test` first (it includes the same guard on a fresh build, `test/dist-guard.test.mjs`).
- After a production upload the command writes a deploy record (`scripts/deploy-record.mjs`: deployment id, source commit, time, sitemap URL count, previous deployment id, plus the build's `_redirects` and `robots.txt`). The Air's deploy record is the only record (18 Nov 2026): `~/HousedPG/BU/deploys/website/` in the Air home, written over the cable (ssh BatchMode to 10.0.77.2; `DEPLOY_RECORD_AIR_HOST` overrides the host) when you deploy from the mini, written locally when the executor deploys on the Air (`DEPLOY_RECORD_AIR`), never through the `/Volumes` mount. The mini copy is retired (moved to `~/HousedPG/BU/deploys/website_RETIRED_20261118`, not updated, not read by anything). Mini sessions read the record with `node scripts/deploy-record.mjs --show` (it prints the Air copy). The site watch and the magnet executor's record check read the Air copy. If the Air record cannot be written the command exits 4 and says the site is live but the Air record was not written; fix it with `node scripts/deploy-record.mjs --backfill <id> --source <sha> --previous <id>`.
- Then it runs the speed check (`scripts/speed-check.mjs`, HS-021, 19 Nov 2026): the site's own Lighthouse (13.6.0, pinned in devDependencies; never the 12.6.1 that `unlighthouse` used to pull in), mobile, median of 3, on `/`, `/pg-in-kharadi`, `/ac-pg-in-kharadi`, `/girls-pg-in-viman-nagar` against live. LCP over 2500 ms or CLS over 0.1 prints a WARNING and never blocks; the medians are added to the deploy record (`speed`). `node scripts/speed-check.mjs` runs it alone. Browser, in this order: `CHROME_PATH`; the default, Playwright's Chrome for Testing (newest `chromium-<revision>` in `PLAYWRIGHT_BROWSERS_PATH`, `/Volumes/M6Data/Mini/caches/playwright`, `~/Library/Caches/ms-playwright`, `~/.hermes/tools`); then `/Applications` Google Chrome; then puppeteer's cache. With none, the check says `no browser for Lighthouse`, names the folders and is skipped; the deploy is unaffected and nothing is downloaded.
- One date per page (29 Nov 2026): the sitemap `<lastmod>`, the on-page "Updated" and "Last updated" dates and `dateModified` come from `lastmod-ledger.json`, not from git (/privacy also prints its own policy date). A page's date moves only when its title, meta description or main text changes; the header, footer, sticky bar, booking form, scripts, structured data, attributes and the dates themselves do not count. After a content change run `npm run build`, then `node scripts/lastmod-ledger.mjs --update`, then build again, and commit the ledger; `npm test` fails while the ledger is stale (`npm run deploy` does not check it). The old `[lastmod-skip]` commit marker no longer does anything.
- Monthly refresh check (3 Dec 2026, HS-055): `scripts/monthly-refresh-check.mjs` lists each page's ledger date, age in days (`due` at 30 or more) and the source files whose facts to re-verify. It is read-only, never moves a date, and ships DISABLED (without `--run` it prints one line and exits 0). It is turned on only when a named reader exists, for example the magnet digest or a Marketing Tasks row; until then nothing runs it.
- After a deploy: live checks with curl, then `git rev-parse main` must equal the deployment's source commit (`wrangler pages deployment list --project-name housed-site`). The previous deployment ID is the rollback target; do not roll back without the operator's GO.

## Copy and data rules (standing)
- Prices only from `src/data/offers.js`. Distances in km only (a walking figure says "walk"), no travel times. `/pg-near-offices-kharadi` gives km per office (19 Dec 2026, replaces the 8 Dec names-only rule). No men-only or boys wording; the Infinity PG is for working professionals, and `/pg-in-kharadi` says "men and women" once (19 Dec 2026).
- Release pages (`src/data/release.js`, 19 Dec 2026): Google rating as plain text from `site.js` (one source, updated from the Business Profile), the 2-field callback form (posts to `api.housed.co.in/lead`, owner Naresh for both PGs, no move-in value), two-button sticky bar. Other pages keep "Read reviews on Google" and Book a visit.
- Goodluck Girls PG has no AC room type: "AC on request at extra charge; listed prices are without AC." Infinity: Single Non-AC is not marketed on any page (Shashi, 29 Nov 2026); the portal-only price (₹15,000, operator 17 Nov 2026) stays in `offers.js` `listingsOnly`, which no page reads. No same-day move-in, no four-sharing, no Meta-only discount.
- Never mix Kharadi and Viman Nagar on a property page.
- Stage commits by exact pathspec, never `git add -A`.

## Hooks
The `impeccable` skill adds hooks in `.claude/settings.local.json` (SessionStart, after Edit or Write, Stop). They run only when Claude Code is started in this folder. No hook enforces the staging rule above.

## Browsers (19 Dec 2026)
- Page checks and screenshots by hand: use Claude in Chrome, one agent at a time (subagents share its tabs); do not write launch scripts.
- Every scripted browser launch of our own takes its flags from `scripts/chrome-launch.mjs` (mock keychain, so no "Chromium Safe Storage" prompt); Puppeteer and Lighthouse's launcher already add it by default.

## Routing

Required skill, MCP server and repo per job: `~/.claude/TOOL_ROUTING.md`. Check it before starting a job; if you skip the listed tool, say why in the report.
