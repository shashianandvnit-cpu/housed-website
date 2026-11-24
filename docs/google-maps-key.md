# Google Maps key for the commute map (operator steps)

The commute card on both property pages and both landmark pages shows one map image, `/map/infinity.png` or `/map/goodluck.png`. It is served by a
Cloudflare Pages Function (`functions/map/[property].js`). The Function builds the Google Static Maps URL from `src/data/landmarks.js`, calls Google with the
key from the `MAPS_STATIC_KEY` secret and `Referer: https://www.housed.co.in/`, and keeps the image at the Cloudflare edge for 30 days
(`Cache-Control: public, max-age=2592000, stale-while-revalidate=86400`). So:

- the key is read at run time from the Cloudflare secret, never at build time, and is not in any page, response, error body or log;
- visitors' browsers talk only to housed.co.in, never to Google, so the privacy page needs no map sentence;
- Google is called about once per property per month (per edge location), not once per visitor; a query string on the URL does not make a new entry;
- an unknown name is a 404; a missing secret or any Google error is a 502 with the body `Map unavailable` (and `no-store`), and the page shows the image's alt text.

## AVIF and WebP copies (24 Nov 2026) — a stored copy, a decision for the owner
The page shows the map in a `<picture>`: `/img/map/<property>-<version>.avif`, then `.webp`, then the Function's PNG as the fallback. The two smaller files are **committed to the repo**
(`public/img/map/`), made by `node scripts/gen-map-images.mjs` from the PNG the live Function serves (AVIF about 56 to 58% and WebP about 41 to 43% smaller than the 135 KB and 118 KB PNGs).
This departs from the rule above that nothing is kept longer than the 30-day edge cache: these files are a stored copy of Google's map image for as long as the map version stays the same.
Shashi released it on 24 Nov; if it must go, revert the commit "Map images: AVIF and WebP in a picture" and the PNG alone is served again, as before.
- The file names carry the map's fingerprint (`mapVersion` in `src/data/landmarks.js`). Change a landmark or a pin colour and `test/web-map-images.test.mjs` fails until you deploy the new
  Function code and run `node scripts/gen-map-images.mjs --from <that deployment>`: the source must already serve the new map, because the script reads the PNG from it. It needs no key and refuses a PNG that is not 1200 x 600.
- The Function, the key and the 30-day edge cache are unchanged and still serve the fallback PNG.

## One-time setup in the Google Cloud Console
1. https://console.cloud.google.com, pick (or create) the Housed project, billing on (Maps Platform needs a billing account).
2. APIs & Services, Library: "Maps Static API", Enable.
3. APIs & Services, Credentials: Create credentials, API key, name it `housed-site-static-maps`.
4. Edit the key:
   - Application restrictions: **Websites**, add exactly `https://www.housed.co.in/*`. The Function sends that Referer, which is what this restriction checks
     (it is a Referer check, not an IP check, so a Worker can satisfy it; it is not a strong secret on its own, which is why the key stays server-side).
   - API restrictions: **Restrict key**, tick **Maps Static API** only.
5. Maps Static API, Quotas: set a daily cap you are happy to pay for in the worst case; Billing, Budgets & alerts: add a budget alert.

## The secret in Cloudflare
Workers & Pages, housed-site, Settings, Variables and Secrets: `MAPS_STATIC_KEY`, type Secret, **environments: Production and Preview**.
A Pages Function only sees the variables of the environment it runs in: production (main) reads the Production value, every branch preview
(`<branch>.housed-site.pages.dev`) reads the Preview value. With Preview missing, preview pages answer `/map/*.png` with a 502 and show the alt text.
Changing a secret takes effect on the next deployment, not on the running one.

Locally: `cp .dev.vars.example .dev.vars`, put the key in, then `npm run build && npx wrangler pages dev dist` (`.dev.vars` is gitignored).

## Deploy
```bash
cd ~/HousedPG/website
npm run build
npx wrangler pages deploy dist --project-name housed-site --branch <branch or main>   # from the repo root, so functions/ is bundled
```

## Checking it works
`curl -sI https://www.housed.co.in/map/infinity.png` gives 200, `content-type: image/png`, the `cache-control` above; a second call shows
`cf-cache-status: HIT` (or the Function's own cache serving it). In DevTools, Network, a property page makes no request to `maps.googleapis.com`; the
map is one same-origin request that loads only when you scroll to the card: normally `/img/map/<property>-<version>.avif` (or `.webp`), and `/map/<property>.png` only for a browser that supports neither.
So the `/map/*.png` URL is also what to `curl` to see the Function working, but it is no longer what a visitor's browser asks for first.
403 from Google in the Functions log (Pages, Functions, Real-time logs shows `map infinity: Google answered 403 ...`) means the key restriction does not match the Referer.

## Rotating
Create a second key with the same restrictions, put it in the secret, redeploy, `curl` a property, delete the old key. The cached image keeps serving meanwhile.
To force a fresh map after a landmark change, purge `/map/*` in Cloudflare (Caching, Configuration, Purge by URL) or wait out the 30 days, then run `node scripts/gen-map-images.mjs` against the
deployment that serves the new map so the AVIF and WebP copies follow (section above). Rotating the key does not change the stored copies.
