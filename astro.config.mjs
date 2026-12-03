import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import geoReady from './integrations/astro-geoready/index.mjs';
import { infinity as w1Infinity, goodluck as w1Goodluck } from './src/data/w1-pages.js';
import { kharadiFaqs, vimanFaqs } from './src/data/faqs.js';
import { landmarks } from './src/data/landmark-pages.js';
import { placeOf, km } from './src/data/landmarks.js';
import { acPage } from './src/data/ac-page.js';
import { localPages, guide } from './src/data/local-pages.js';
import { workingWomenPage } from './src/data/working-women-page.js';
import { goodluckHead } from './src/data/goodluck-title.js';
import { properties, propertiesMarkdown } from './src/data/geo-facts.js';
import { NAME, BOTH } from './src/data/names.js';
import { offers } from './src/data/offers.js';
const goodluckRow = (k) => offers.goodluck.rows.find((r) => r.k === k).v;
import { pageMarkdown, withoutDc2 } from './scripts/page-text.mjs';
import { pageHashes, lastmodFor, readLedger } from './scripts/lastmod-ledger.mjs';

// Questions for /ai/faq.json come from the same data as the visible FAQs, prefixed with the property; curfew and visiting rules are left out (DC2).
// The property page's own ten questions first (the text its page shows), then the shared list's other questions, so the AI files keep every fact the page still shows; an answer with a travel time is left out (SEO W1).
const TRAVEL = /\bminutes?\b|\bmins?\b(?!-)|by drive|\bdrive\b|-minute/i;
const mirrored = (label, own, shared) => [...own, ...shared.filter((f) => !own.some((o) => o.q === f.q) && !TRAVEL.test(f.q + f.a))].map((f) => ({ q: `${label}: ${f.q}`, a: f.a }));
const faqs = withoutDc2([
  // SEO W1 (26 Oct 2026): the two property pages' own ten questions, the same text the pages show (src/data/w1-pages.js); the shared lists no longer feed these two entries.
  ...mirrored(NAME.infinity, w1Infinity.faqs, kharadiFaqs.filter((f) => !f.x)),
  ...mirrored(NAME.goodluck, w1Goodluck.faqs, vimanFaqs.filter((f) => !f.x)),
  ...acPage.faqs.map((f) => ({ q: `AC PG in Kharadi: ${f.q}`, a: f.a })),
  ...workingWomenPage.faqs.map((f) => ({ q: `Working women PG in Viman Nagar: ${f.q}`, a: f.a })),
  ...landmarks.infinity.faqs.map((f) => ({ q: `PG near EON IT Park: ${f.q}`, a: f.a })),
  ...landmarks.goodluck.faqs.map((f) => ({ q: `PG near Symbiosis, Viman Nagar: ${f.q}`, a: f.a })),
]);

// llms.txt is the short file: the page index, each property's address, coordinates, rating, prices and meals, and the contact line (src/data/geo-facts.js).
// llms-full.txt is the long file: the same properties block, then the full text of the money pages, taken from the pages as built (scripts/page-text.mjs).
// Neither carries curfew or visiting rules (DC2).
const contact = ['## Contact', '', 'Phone 080005 80800. Email housed.india@gmail.com. WhatsApp: https://wa.me/918000580800', ''].join('\n');
const details = ['Full text of the main pages: https://www.housed.co.in/llms-full.txt', '', contact].join('\n');
const MONEY_PAGES = ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar'];
const fullDetails = (out) => [
  '## Full text of the main pages', '',
  ...MONEY_PAGES.flatMap((slug) => {
    const file = path.join(out, `${slug}.html`);
    if (!fs.existsSync(file)) return [];
    const [h1, ...rest] = pageMarkdown(fs.readFileSync(file, 'utf8'), 2).split('\n');
    return [h1, '', `Source: https://www.housed.co.in${slug === 'index' ? '/' : `/${slug}`}`, ...rest, ''];
  }),
  contact,
].join('\n');

// sitemap.xml is written into the build from the HTML pages that were built; 404 is not listed. A page's <lastmod> is the day its built HTML last changed, from the committed
// ledger (lastmod-ledger.json, scripts/lastmod-ledger.mjs): a page whose HTML matches the ledger gets the ledger's date; a page that changed and whose ledger entry was not updated yet
// gets the build date (and test/lastmod-ledger.test.mjs fails until `node scripts/lastmod-ledger.mjs --update` is run and the ledger is committed). Audit item 6, 19 Nov 2026: the
// old rule (date of the last commit to any file a page imports) gave nearly every page the same date whenever a shared data file changed.
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const sitemap = {
  name: 'housed-sitemap',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const out = fileURLToPath(dir);
      if (process.env.PREVIEW === '1') { // design preview: nothing for a crawler to find
        fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
        fs.appendFileSync(path.join(out, '_headers'), '\n/*\n  X-Robots-Tag: noindex, nofollow\n');
        return;
      }
      const today = new Date().toISOString().slice(0, 10);
      const slugs = fs.readdirSync(out).filter((f) => f.endsWith('.html') && f !== '404.html').map((f) => f.replace(/\.html$/, '')).sort();
      const paths = ['/', ...slugs.filter((s) => s !== 'index').map((s) => `/${s}`)];
      const hashes = pageHashes(out), ledger = readLedger(path.join(ROOT, 'lastmod-ledger.json'));
      const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...paths.map((p) => `  <url><loc>https://www.housed.co.in${p}</loc><lastmod>${lastmodFor(ledger, p, hashes[p], today)}</lastmod></url>`), '</urlset>', ''].join('\n');
      fs.writeFileSync(path.join(out, 'sitemap.xml'), xml);
    },
  },
};

// Every h2 to h4 in the built pages gets a slug id from its text (kept if it already has one), so a section can be linked and quoted directly (web bundle, 30 Oct 2026).
const slugOf = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, 'and').replace(/&[#\w]+;/g, ' ').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const headingIds = {
  name: 'housed-heading-ids',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const out = fileURLToPath(dir);
      for (const f of fs.readdirSync(out).filter((n) => n.endsWith('.html'))) {
        const used = new Set();
        const file = path.join(out, f);
        const html = fs.readFileSync(file, 'utf8');
        for (const m of html.matchAll(/<h[2-4]\b[^>]*\sid="([^"]+)"/g)) used.add(m[1]);
        const next = html.replace(/<(h[2-4])\b((?:\s[^>]*)?)>([\s\S]*?)<\/\1>/g, (all, tag, attrs, inner) => {
          if (/\sid=/.test(attrs)) return all;
          const base = slugOf(inner) || 'section';
          let id = base, n = 2;
          while (used.has(id)) id = `${base}-${n++}`;
          used.add(id);
          return `<${tag}${attrs} id="${id}">${inner}</${tag}>`;
        });
        if (next !== html) fs.writeFileSync(file, next);
      }
    },
  },
};

export default defineConfig({
  site: 'https://www.housed.co.in',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [
    headingIds,
    sitemap,
    geoReady({
      siteName: BOTH, // names release, 22 Nov 2026: the site is named by its two properties, not by the brand
      description: `Two PGs in Pune: ${NAME.infinity} for working professionals, and ${NAME.goodluck} for women only. Meals are included.`,
      lead: propertiesMarkdown(), // the two property entity blocks come first in llms.txt and llms-full.txt
      titles: {
        'pg-in-kharadi': w1Infinity.title,
        'ac-pg-in-kharadi': acPage.title,
        'working-women-pg-viman-nagar': workingWomenPage.title,
        'pg-near-eon-it-park': 'PG near EON IT Park, Kharadi: Housed Infinity PG', // no travel time on the Infinity pages (operator, 24 Oct 2026)
        'pg-near-symbiosis-viman-nagar': `Girls PG near Symbiosis, Viman Nagar: Goodluck Girls PG, ${km(placeOf('goodluck', 'symbiosis-scmc'))} to ${km(placeOf('goodluck', 'symbiosis-law-school'))} by road`,
        'girls-pg-in-viman-nagar': goodluckHead.title,
        faq: 'FAQ: both PGs, by topic',
        contact: 'Contact Housed: phone, WhatsApp, email, addresses',
        ...Object.fromEntries(Object.entries(localPages).map(([slug, p]) => [slug, p.title])),
        'pg-guide-kharadi-viman-nagar': guide.title,
        privacy: 'Privacy Policy',
        sitemap: 'Sitemap: every page, by PG',
      },
      details,
      fullDetails,
      properties,
      email: 'housed.india@gmail.com',
      faqs,
      service: {
        type: 'Paying guest (PG) accommodation with meals',
        provider: 'Housed',
        offers: [
          { property: NAME.infinity, room: 'Single AC', price: '₹17,000 per month' },
          { property: NAME.infinity, room: 'Double Sharing AC (2 people only)', price: '₹10,000 per person per month' },
          // HS-056 F and addendum (3 Dec 2026): Goodluck prices are read from offers.js; no single price.
          { property: NAME.goodluck, room: 'Triple sharing', price: `${goodluckRow('Triple sharing')} per month, electricity on actuals` },
          { property: NAME.goodluck, room: 'Double sharing', price: `${goodluckRow('Double sharing')} per month` },
          { property: NAME.goodluck, room: 'Bigger double room', price: `${goodluckRow('Bigger double room')} per month` },
        ],
        features: [
          'Meals included, vegetarian and home-cooked',
          'Attached washroom in every room at both properties',
          'Deposit of one month',
          'Lock-in of 3 months at both properties',
          'Goodluck Girls PG is women only',
        ],
      },
    }),
  ],
});
