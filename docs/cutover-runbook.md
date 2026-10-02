# Cutover runbook: housed.co.in to Cloudflare Pages

Prepared 2 Oct 2026. **Nothing here has been run. Nothing on housed.co.in changes until the operator's separate GO.**
Preview: https://housed-site.pages.dev (Pages project `housed-site`, production branch `main`).

## 0. What I found (read-only, public DNS via 1.1.1.1 and WHOIS)
- **Registrar is GoDaddy** (WHOIS, expiry 2027-09-12). **The live DNS zone is NOT at GoDaddy.** The domain's nameservers are `ns1.dns-parking.com` and `ns2.dns-parking.com`, and the SOA contact is `dns.hostinger.com`: that is Hostinger's DNS. GoDaddy only holds the nameserver delegation.
- So "the records GoDaddy has" are really Hostinger's zone. Cloudflare's import scan reads public DNS, so it sees them either way.
- **Rollback therefore means setting nameservers back to `ns1.dns-parking.com` / `ns2.dns-parking.com`, not to GoDaddy's default nameservers.** GoDaddy's defaults have no zone with these records and would take the site and mail down.
- Email is on Hostinger (MX below). It must survive the move.

## 1. Current records (probed; copy these into the checklist before touching anything)
| Name | Type | Value |
|---|---|---|
| housed.co.in | NS | ns1.dns-parking.com, ns2.dns-parking.com |
| housed.co.in | A | rotates between Hostinger IPs (seen 147.79.69.134, 93.127.173.107, 93.127.173.243, 147.79.69.22) |
| housed.co.in | AAAA | Hostinger IPv6 (2a02:4780:...), rotates |
| www | CNAME | www.housed.co.in.cdn.hstgr.net |
| **housed.co.in** | **MX** | **5 mx1.hostinger.com, 10 mx2.hostinger.com** |
| housed.co.in | TXT (SPF) | `v=spf1 include:_spf.mail.hostinger.com ~all` |
| _dmarc | TXT | `v=DMARC1; p=none` |
| hostingermail-a._domainkey | CNAME | hostingermail-a.dkim.mail.hostinger.com |
| hostingermail-b._domainkey | CNAME | hostingermail-b.dkim.mail.hostinger.com |
| hostingermail-c._domainkey | CNAME | hostingermail-c.dkim.mail.hostinger.com |
| autodiscover | CNAME | autodiscover.mail.hostinger.com |
| autoconfig | CNAME | autoconfig.mail.hostinger.com |
| housed.co.in | CAA | none |

**Not verifiable from here:** any other subdomain or TXT record (site-verification tokens, SRV, other CNAMEs), TTLs, whether DNSSEC (DS record) is enabled at GoDaddy, and any GoDaddy-side forwarding. Before step 3, open Hostinger hPanel's DNS zone for housed.co.in and GoDaddy's domain page and compare line by line against this table. Anything extra must be recreated in Cloudflare.

## 2. Before the GO (T minus 1 day)
1. Screenshot or export the full Hostinger DNS zone and the GoDaddy nameserver and DNSSEC page. This is the rollback reference.
2. At GoDaddy, check DNSSEC. If a DS record exists, disable it before the nameserver change (a stale DS breaks resolution after the move) and wait for it to clear.
3. Do not edit, delete or cancel anything in Hostinger (hosting or DNS) for at least 7 days after cutover. The rollback depends on that zone staying intact.
4. Decide on `public/_headers` (preview-only noindex). It is host-scoped to `*.pages.dev` and never fires on housed.co.in, so keeping it is harmless and keeps the pages.dev duplicate out of the index (recommended). If you still want it gone, delete `public/_headers`, rebuild, redeploy.

## 3. Cutover, in this order
**A. Add the zone, change nothing live.** Cloudflare dashboard > Add a domain > `housed.co.in` > **Free** plan. Let it scan and import records. Compare the imported list to section 1 and the hPanel zone. Add what is missing. Keep the apex A/AAAA and the `www` CNAME **as imported (pointing at Hostinger)** for now, so the zone behaves exactly like today's. Mail records (MX, the three DKIM CNAMEs, autodiscover, autoconfig, SPF, DMARC) must be present and **DNS only (grey cloud)**; MX is never proxied.
**B. Change nameservers at GoDaddy.** Domain > DNS > Nameservers > Change > "I'll use my own nameservers" > enter the two Cloudflare nameservers shown for the zone. Wait until Cloudflare shows the zone Active (minutes to hours). Because the records were imported unchanged, the site and mail keep working during this wait.
**C. Attach custom domains to Pages.** Workers & Pages > `housed-site` > Custom domains > add `www.housed.co.in`, then `housed.co.in`. Cloudflare will want the existing apex A/AAAA and `www` CNAME gone; delete those web records (and only those) when prompted and let it create the proxied records. The site flips to Pages at this moment. Do not touch MX, TXT or the mail CNAMEs.
**D. Canonical to www.** The site already declares `https://www.housed.co.in/...` in canonicals, sitemap and robots. Add a Redirect Rule (Rules > Redirect Rules): when hostname equals `housed.co.in`, 301 to `concat("https://www.housed.co.in", http.request.uri.path)` with "Preserve query string" on. SSL/TLS mode Full, Always Use HTTPS on.
**E. Search Console.** Add a **Domain** property `housed.co.in`; verify with the DNS TXT record it gives you: Cloudflare DNS > add TXT on the apex (DNS only). A second apex TXT next to the SPF record is fine. Then submit `https://www.housed.co.in/sitemap.xml` and request indexing for `/`, `/pg-in-kharadi`, `/girls-pg-in-viman-nagar`, `/faq`.

## 4. Post-cutover checks (same day)
```bash
for r in / /pg-in-kharadi /girls-pg-in-viman-nagar /faq /robots.txt /sitemap.xml; do curl -s -o /dev/null -w "$r %{http_code}\n" https://www.housed.co.in$r; done
curl -sI https://housed.co.in/ | grep -i -E "HTTP|location"        # expect 301 to https://www.housed.co.in/
curl -sI https://www.housed.co.in/pg-in-kharadi | grep -i x-robots  # expect nothing (no noindex)
curl -sI "https://www.housed.co.in/premium-pg-pune?gclid=t" | grep -i -E "HTTP|location"
dig +short MX housed.co.in @1.1.1.1                                 # expect mx1/mx2.hostinger.com
```
- Send a test email to and from an address on the domain.
- Re-run the redirect table (section 6) against www.housed.co.in. Lighthouse mobile on all four pages.
- One real form test submit with a ZZ_TEST name, then delete the LEADS row.
- Check Google Ads final URLs still land and keep `gclid`.

## 5. Rollback (exact)
1. GoDaddy > Domain > DNS > Nameservers > Change > "I'll use my own nameservers" > **`ns1.dns-parking.com` and `ns2.dns-parking.com`**. Save. (Never GoDaddy's default nameservers.)
2. The Hostinger zone and hosting were left untouched, so the old site and mail resume as resolvers pick the old delegation up. Parent-zone NS records can be cached for up to about 48 hours; expect most resolvers sooner.
3. Optionally remove the custom domains from the Pages project and pause the Cloudflare zone. Leave the Pages deployment alone.
4. If DNSSEC was disabled in step 2.2, re-enable it only after the old nameservers are back and serving.
Mail keeps working through a rollback because both zones carry the same MX.

## 6. Redirect map (public/_redirects, all 301, tested on the preview with and without `?gclid=`)
| Old path | New |
|---|---|
| /pg-in-kharadi, /girls-pg-in-viman-nagar, / | unchanged (same path on new site) |
| /premium-pg-kharadi, /property-details-kharadi, /kharadi, /kharadi/*, /pg/eon-it-park, /ac_pg/kharadi | /pg-in-kharadi |
| /property-details-viman-nagar, /premium-pg-viman-nagar, /viman-nagar, /viman-nagar/* | /girls-pg-in-viman-nagar |
| /blog-post, /blog-post1 to /blog-post5 | / |
| /terms-and-conditions, /housed-rules | /faq (a /terms page is D8; verbatim legacy text saved in docs/legacy/) |
| /pune-living-guide, /property-details-bliss-ful, /single-room-pg-contact-pune, /premium-pg-pune, /single/sharing_ac, /single_at/15000 | / |
| trailing-slash and `.html` variants of the real pages, `/index.html` | the clean path |
| anything else | / |

Judgment calls to review: `/pg/eon-it-park` goes to Kharadi (EON IT Park is in Kharadi) although your rule says "any kharadi path"; `/terms-and-conditions` and `/housed-rules` go to `/faq` until the D8 /terms page exists (legacy text saved under docs/legacy/); `/property-details-bliss-ful` goes to `/`: it is a legacy "Housed Blissful / Housed Glory" page that matches neither current property (see report).
