# Google Maps key for the commute map (operator steps)

The commute card on both property pages and both landmark pages shows one map image, `/map/infinity.png` or `/map/goodluck.png`. It is served by a
Cloudflare Pages Function (`functions/map/[property].js`). The Function builds the Google Static Maps URL from `src/data/landmarks.js`, calls Google with the
key from the `MAPS_STATIC_KEY` secret and `Referer: https://www.housed.co.in/`, and keeps the image at the Cloudflare edge for 30 days
(`Cache-Control: public, max-age=2592000, stale-while-revalidate=86400`). So:

- the key is read at run time from the Cloudflare secret, never at build time, and is not in any page, response, error body or log;
- visitors' browsers talk only to housed.co.in, never to Google, so the privacy page needs no map sentence;
- Google is called about once per property per month (per edge location), not once per visitor; a query string on the URL does not make a new entry;
- an unknown name is a 404; a missing secret or any Google error is a 502 with the body `Map unavailable` (and `no-store`), and the page shows the image's alt text.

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
image is one same-origin request that loads only when you scroll to the card.
403 from Google in the Functions log (Pages, Functions, Real-time logs shows `map infinity: Google answered 403 ...`) means the key restriction does not match the Referer.

## Rotating
Create a second key with the same restrictions, put it in the secret, redeploy, `curl` a property, delete the old key. The cached image keeps serving meanwhile.
To force a fresh map after a landmark change, purge `/map/*` in Cloudflare (Caching, Configuration, Purge by URL) or wait out the 30 days.
