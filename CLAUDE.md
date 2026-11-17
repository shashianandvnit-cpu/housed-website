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
- After a production upload the command writes a deploy record (`scripts/deploy-record.mjs`: deployment id, source commit, time, sitemap URL count, previous deployment id, plus the build's `_redirects` and `robots.txt`) to `~/HousedPG/BU/deploys/website/` on the mini and `/Volumes/MacAir-Internal/HousedPG/BU/deploys/website/` on the Air. The site watch compares the live site with it, and its alerts name the record's previous deployment as the rollback target. If the Air record fails the command exits 4 and says the site is live but the Air record was not written; fix it with `node scripts/deploy-record.mjs --backfill <id> --source <sha> --previous <id>`.
- After a deploy: live checks with curl, then `git rev-parse main` must equal the deployment's source commit (`wrangler pages deployment list --project-name housed-site`). The previous deployment ID is the rollback target; do not roll back without the operator's GO.

## Copy and data rules (standing)
- Prices only from `src/data/offers.js`. Distances in km by road only, no travel times. No men's or boys wording; the Infinity PG is "PG for working professionals".
- Goodluck Girls PG has no AC room type: "AC on request at extra charge; listed prices are without AC." Infinity: no non-AC price on any web page (Single non-AC is ₹15,000 in the portal listings only, offers.js listingsOnly, operator 17 Nov 2026). No same-day move-in, no four-sharing, no Meta-only discount.
- Never mix Kharadi and Viman Nagar on a property page.
- Stage commits by exact pathspec, never `git add -A`.

## Hooks
This repo has no Claude Code hooks of its own (`.claude/` holds skills only), so the rule above is documented, not enforced by a hook.

## Routing

Required skill, MCP server and repo per job: `~/.claude/TOOL_ROUTING.md`. Check it before starting a job; if you skip the listed tool, say why in the report.
