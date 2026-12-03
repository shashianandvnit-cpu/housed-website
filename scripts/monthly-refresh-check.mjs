// HS-055 task 5 (3 Dec 2026, D2 option A). A monthly reminder, read-only: for each page it prints the ledger date, the age in days and the source files whose facts to re-verify;
// a page 30 days or older is "due". It reads lastmod-ledger.json only and never writes a file. It never moves a date: a date moves only when a page's text really changes (lastmod-ledger.mjs).
// DISABLED by default (prints one line and exits 0). It is turned on only when a named reader exists (for example the magnet digest or a Marketing Tasks row): see CLAUDE.md, "Monthly refresh check".
// Usage: node scripts/monthly-refresh-check.mjs --run [--today YYYY-MM-DD] [--ledger <file>]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
if (!process.argv.includes('--run')) {
  console.log('monthly-refresh-check is disabled: it has no named reader yet (CLAUDE.md, "Monthly refresh check"). Run it with --run to list the pages by age.');
  process.exit(0);
}
const ledgerFile = arg('--ledger') ?? fileURLToPath(new URL('../lastmod-ledger.json', import.meta.url));
const today = arg('--today') ?? new Date().toISOString().slice(0, 10);
const LIMIT = 30;
const SHARED = new Set(['/', '/faq', '/contact', '/pg-guide-kharadi-viman-nagar']), LEGAL = new Set(['/terms', '/rules', '/privacy', '/sitemap']);
/** The files whose facts a page restates: prices and terms, distances, name and address, review counts. */
const sources = (p) => (LEGAL.has(p) ? 'site.js' : SHARED.has(p) ? 'offers.js, site.js, reviews.js' : 'offers.js, landmarks.js, site.js, reviews.js');
const days = (d) => Math.round((Date.parse(today) - Date.parse(d)) / 864e5);

const ledger = JSON.parse(fs.readFileSync(ledgerFile, 'utf8'));
const rows = Object.entries(ledger.pages).map(([p, v]) => ({ p, lastmod: v.lastmod, age: days(v.lastmod) })).sort((a, b) => b.age - a.age);
console.log(`Monthly refresh check, ${today}: ledger date, age in days, due at ${LIMIT} or more, files to re-verify. Nothing is written and no date is moved.`);
for (const r of rows) console.log(`${r.p}  ${r.lastmod}  ${r.age}  ${r.age >= LIMIT ? 'due' : 'ok'}  ${sources(r.p)}`);
console.log(`${rows.filter((r) => r.age >= LIMIT).length} of ${rows.length} pages due.`);
