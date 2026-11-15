import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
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
import { pageMarkdown, withoutDc2 } from './scripts/page-text.mjs';

// Questions for /ai/faq.json come from the same data as the visible FAQs, prefixed with the property; curfew and visiting rules are left out (DC2).
// The property page's own ten questions first (the text its page shows), then the shared list's other questions, so the AI files keep every fact the page still shows; an answer with a travel time is left out (SEO W1).
const TRAVEL = /\bminutes?\b|\bmins?\b(?!-)|by drive|\bdrive\b|-minute/i;
const mirrored = (label, own, shared) => [...own, ...shared.filter((f) => !own.some((o) => o.q === f.q) && !TRAVEL.test(f.q + f.a))].map((f) => ({ q: `${label}: ${f.q}`, a: f.a }));
const faqs = withoutDc2([
  // SEO W1 (26 Oct 2026): the two property pages' own ten questions, the same text the pages show (src/data/w1-pages.js); the shared lists no longer feed these two entries.
  ...mirrored('Housed Infinity PG, Kharadi', w1Infinity.faqs, kharadiFaqs.filter((f) => !f.x)),
  ...mirrored('Goodluck Girls PG, Viman Nagar', w1Goodluck.faqs, vimanFaqs.filter((f) => !f.x)),
  ...acPage.faqs.map((f) => ({ q: `AC PG in Kharadi: ${f.q}`, a: f.a })),
  ...workingWomenPage.faqs.map((f) => ({ q: `Working women PG in Viman Nagar: ${f.q}`, a: f.a })),
  ...landmarks.infinity.faqs.map((f) => ({ q: `PG near EON IT Park: ${f.q}`, a: f.a })),
  ...landmarks.goodluck.faqs.map((f) => ({ q: `PG near Symbiosis, Viman Nagar: ${f.q}`, a: f.a })),
]);

// llms.txt is the short file: the page index, each property's address, coordinates, rating, prices and meals, and the contact line (src/data/geo-facts.js).
// llms-full.txt is the long file: the same properties block, then the full text of the money pages, taken from the pages as built (scripts/page-text.mjs).
// Neither carries curfew or visiting rules (DC2).
const contact = ['## Contact', '', 'Phone 080005 80800. Email housed.india@gmail.com. WhatsApp: https://wa.me/918000580800', ''].join('\n');
const details = [propertiesMarkdown(), 'Full text of the main pages: https://www.housed.co.in/llms-full.txt', '', contact].join('\n');
const MONEY_PAGES = ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar'];
const fullDetails = (out) => [
  propertiesMarkdown(),
  '## Full text of the main pages', '',
  ...MONEY_PAGES.flatMap((slug) => {
    const file = path.join(out, `${slug}.html`);
    if (!fs.existsSync(file)) return [];
    const [h1, ...rest] = pageMarkdown(fs.readFileSync(file, 'utf8'), 2).split('\n');
    return [h1, '', `Source: https://www.housed.co.in${slug === 'index' ? '/' : `/${slug}`}`, ...rest, ''];
  }),
  contact,
].join('\n');

// sitemap.xml is written into the build from the HTML pages that were built; 404 is not listed. A page's <lastmod> is the date of the last commit that touched its source:
// the page file and every file it imports (components, data, styles), because most of a page's text lives in src/data and the shared components. A page whose source
// has uncommitted changes, or any case where git cannot answer, gets the build date.
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const IMPORT = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]/g;
const sourceFiles = (entry) => {
  const seen = new Set(), stack = [entry];
  while (stack.length) {
    const f = stack.pop();
    if (seen.has(f) || !fs.existsSync(f)) continue;
    seen.add(f);
    if (!/\.(astro|js|mjs)$/.test(f)) continue;
    for (const m of fs.readFileSync(f, 'utf8').matchAll(IMPORT)) {
      const spec = (m[1] || m[2]).split('?')[0];
      if (spec.startsWith('.')) stack.push(path.resolve(path.dirname(f), spec));
    }
  }
  // The shared frame (layouts, the footer, global styles) is on every page, so a commit to it would give every page the same date: left out (AI-40 W1.4, 15 Nov 2026).
  // What counts is the page file and the data and components that carry that page's own content.
  return [...seen].map((f) => path.relative(ROOT, f)).filter((f) => !/^src\/(layouts\/|components\/SiteFooter\.astro$|styles\/)/.test(f));
};
const lastmodOf = (slug, today) => {
  try {
    const files = sourceFiles(path.join(ROOT, 'src/pages', `${slug === '/' ? 'index' : slug.slice(1)}.astro`));
    const git = (...args) => execFileSync('git', args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    if (git('status', '--porcelain', '--', ...files)) return today;
    // A commit whose message carries [lastmod-skip] (a change to a shared layout or component that changes no page's content) does not move a page's date.
    const ts = git('log', '-1', '--format=%ct', '--invert-grep', '--grep=\\[lastmod-skip\\]', '--', ...files); // commit time, as a UTC date like the build date
    return ts ? new Date(Number(ts) * 1000).toISOString().slice(0, 10) : today;
  } catch { return today; }
};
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
      const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...paths.map((p) => `  <url><loc>https://www.housed.co.in${p}</loc><lastmod>${lastmodOf(p, today)}</lastmod></url>`), '</urlset>', ''].join('\n');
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
      siteName: 'Housed',
      description:
        'Housed runs two PGs in Pune: Housed Infinity PG in Kharadi for working professionals, and Goodluck Girls PG in Viman Nagar for women only. Meals are included.',
      titles: {
        'pg-in-kharadi': 'PG in Kharadi, Pune near EON IT Park: Housed Infinity PG, from ₹10,000',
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
          { property: 'Housed Infinity PG, Kharadi', room: 'Single AC', price: '₹17,000 per month' },
          { property: 'Housed Infinity PG, Kharadi', room: 'Double Sharing AC (2 people only)', price: '₹10,000 per person per month' },
          { property: 'Goodluck Girls PG, Viman Nagar', room: 'Triple sharing', price: '₹11,500 per month, electricity on actuals' },
          { property: 'Goodluck Girls PG, Viman Nagar', room: 'Double sharing', price: 'from ₹15,000 per month' },
          { property: 'Goodluck Girls PG, Viman Nagar', room: 'Single', price: 'from ₹22,000 per month' },
        ],
        features: [
          'Breakfast and dinner included, vegetarian and home-cooked',
          'Attached washroom in every room at both properties',
          'Deposit of one month',
          'Lock-in of 3 months at both properties',
          'Goodluck Girls PG is women only',
        ],
      },
    }),
  ],
});
