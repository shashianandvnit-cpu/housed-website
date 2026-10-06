# Google Maps API key for the commute card (operator steps)

The commute card on both property pages and both landmark pages shows one Google Static Maps image. The image URL is built at build time from the
environment variable `GOOGLE_MAPS_API_KEY` and ends up in the page HTML, so the key is public by design; its restrictions are what protect it.
Without the variable the site still builds: the cards show their rows and no map image, and the build prints a warning.

## One-time setup in the Google Cloud Console
1. Open https://console.cloud.google.com, pick (or create) the Housed project, and make sure billing is on for it (Maps Platform needs a billing
   account; check the current free allowance for the Maps Static API on the Maps Platform pricing page).
2. APIs & Services, Library: search "Maps Static API", Enable.
3. APIs & Services, Credentials: Create credentials, API key. Name it `housed-site-static-maps`.
4. Edit the key:
   - Application restrictions: **Websites**, and add exactly `https://www.housed.co.in/*`.
     (To look at a Cloudflare preview, add `https://*.housed-site.pages.dev/*` for the length of the check and remove it afterwards.)
   - API restrictions: **Restrict key**, tick **Maps Static API** only.
5. APIs & Services, Maps Static API, Quotas: set a daily request cap you are happy to pay for in the worst case, and add a budget alert under
   Billing, Budgets & alerts.

## Building with the key
```bash
cd ~/HousedPG/website
GOOGLE_MAPS_API_KEY='the-key' npm run build      # or put GOOGLE_MAPS_API_KEY=... in .env (gitignored) once
npx wrangler pages deploy dist --project-name housed-site --branch <branch or main>
```
Never commit the key. The image tag sends `Referer: https://www.housed.co.in/` (origin only, `referrerpolicy="origin"`), which is what the website
restriction matches.

## Checking it works
Open a property page, DevTools, Network: exactly one request to `maps.googleapis.com/maps/api/staticmap`, status 200, type image, and it loads
only when you scroll to the card (lazy). A 403 saying the referer is not allowed means the restriction does not match the page's origin.

## Rotating
Create a second key with the same restrictions, rebuild and deploy with it, check the card, then delete the old key.
