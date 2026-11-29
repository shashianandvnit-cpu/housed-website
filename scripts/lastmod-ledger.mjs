// Sitemap <lastmod> and on-page dates from each page's real last change (audit item 6, 19 Nov 2026; narrowed 29 Nov 2026). lastmod-ledger.json (committed) records, for every built page,
// the hash of its title, meta description and main text and the day those last changed. The build reads it (astro.config.mjs, src/data/updated.js); `node scripts/lastmod-ledger.mjs --update`
// after a build stamps today on the pages whose content differs and leaves the rest (then build again so the pages print the new dates);
// `--check` exits 1 when the ledger is stale (test/lastmod-ledger.test.mjs runs the same comparison). Options: --dist <dir> (default dist), --ledger <file> (default lastmod-ledger.json).
// The old rule (date of the last commit to any file a page imports) moved nearly every page whenever a shared data file changed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const slugOf = (f) => (f === 'index.html' ? '/' : '/' + f.replace(/\.html$/, ''));
export const hashHtml = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);

/** What moves a page's date: its title, meta description and main text. Not the header, footer, sticky bar, the first-screen button row, booking form, scripts, structured data, attributes or the dates themselves. */
export function pageContent(html) {
  const at = html.indexOf('<body');
  if (at < 0) return html;
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const text = html.slice(at)
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>|<!--[\s\S]*?-->/g, ' ')
    .replace(/<a class="skip"[\s\S]*?<\/a>|<(div|header) class="hd">[\s\S]*?<\/details>\s*<\/\1>/g, ' ')
    .replace(/<footer\b[\s\S]*?<\/footer>|<div class="cta-bar">[\s\S]*?<\/div>|<div id="wa-form"[\s\S]*?<\/div>/g, ' ')
    .replace(/<p>Last updated: <time\b[\s\S]*?<\/p>/g, ' ')
    .replace(/<p class="cta-row hero-row"[^>]*>[\s\S]*?<\/p>/g, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return [title, description, text].join('\n');
}

/** { '/': content hash, '/faq': hash, ... } for every built page in `dist` (404 left out). */
export function pageHashes(dist) {
  const out = {};
  for (const f of fs.readdirSync(dist).filter((x) => x.endsWith('.html') && x !== '404.html').sort()) out[slugOf(f)] = hashHtml(pageContent(fs.readFileSync(path.join(dist, f), 'utf8')));
  return out;
}
/** A new ledger: a page whose hash changed or that is new gets `today`; an unchanged page keeps its entry; a page no longer built is dropped. The input is not mutated. */
export function updateLedger(ledger, hashes, today) {
  const pages = {};
  for (const [p, h] of Object.entries(hashes)) { const old = ledger?.pages?.[p]; pages[p] = old && old.hash === h ? { ...old } : { hash: h, lastmod: today }; }
  return { ...ledger, version: 1, pages };
}
/** The date for the sitemap: the ledger's when the page still matches it, otherwise today (the page changed and the ledger was not updated yet). */
export const lastmodFor = (ledger, p, hash, today) => { const e = ledger?.pages?.[p]; return e && e.hash === hash ? e.lastmod : today; };
/** Pages the ledger does not match: changed, new, or listed but no longer built. */
export function staleSlugs(ledger, hashes) {
  const pages = ledger?.pages ?? {};
  return [...new Set([...Object.keys(hashes).filter((p) => pages[p]?.hash !== hashes[p]), ...Object.keys(pages).filter((p) => !(p in hashes))])].sort();
}
export const readLedger = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return { version: 1, pages: {} }; } };

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv.slice(2), v = (n, d) => { const i = a.indexOf(n); return i >= 0 && a[i + 1] ? a[i + 1] : d; };
  const dist = path.resolve(v('--dist', 'dist')), file = path.resolve(v('--ledger', 'lastmod-ledger.json'));
  const today = process.env.LASTMOD_TODAY || new Date().toISOString().slice(0, 10);
  const hashes = pageHashes(dist), ledger = readLedger(file), stale = staleSlugs(ledger, hashes);
  if (a.includes('--check')) { if (stale.length) { console.error(`lastmod ledger is stale for: ${stale.join(', ')}  (run: node scripts/lastmod-ledger.mjs --update)`); process.exit(1); } console.log('lastmod ledger is current'); process.exit(0); }
  if (a.includes('--update')) {
    const next = updateLedger(ledger, hashes, today);
    fs.writeFileSync(file, JSON.stringify(next, null, 2) + '\n');
    console.log(stale.length ? `lastmod ledger updated; ${today} stamped on: ${stale.join(', ')}` : 'lastmod ledger already current');
    process.exit(0);
  }
  console.error('usage: node scripts/lastmod-ledger.mjs --update | --check [--dist dist] [--ledger lastmod-ledger.json]'); process.exit(2);
}
