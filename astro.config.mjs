import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import geoReady from './integrations/astro-geoready/index.mjs';
import { kharadiFaqs, vimanFaqs } from './src/data/faqs.js';
import { about } from './src/data/about.js';
import { landmarks } from './src/data/landmark-pages.js';
import { commute, km, placeOf } from './src/data/landmarks.js';
import { acPage } from './src/data/ac-page.js';
import { workingWomenPage } from './src/data/working-women-page.js';
import { goodluckHead } from './src/data/goodluck-title.js';

// Questions for /ai/faq.json come from the same data as the visible FAQs, prefixed with the property.
const faqs = [
  ...kharadiFaqs.filter((f) => !f.x).map((f) => ({ q: `Housed Infinity, Kharadi: ${f.q}`, a: f.a })),
  ...vimanFaqs.filter((f) => !f.x).map((f) => ({ q: `Housed Goodluck, Viman Nagar: ${f.q}`, a: f.a })),
  ...acPage.faqs.map((f) => ({ q: `AC PG in Kharadi: ${f.q}`, a: f.a })),
  ...workingWomenPage.faqs.map((f) => ({ q: `Working women PG in Viman Nagar: ${f.q}`, a: f.a })),
  ...landmarks.infinity.faqs.map((f) => ({ q: `PG near EON IT Park: ${f.q}`, a: f.a })),
  ...landmarks.goodluck.faqs.map((f) => ({ q: `PG near Symbiosis, Viman Nagar: ${f.q}`, a: f.a })),
];

// Long-form body of llms.txt, from the same data the pages render: About sentences and every visible FAQ.
const section = (title, sentences, list) => [
  `## ${title}`, '', ...sentences.map((t) => `${t}`), '',
  ...list.filter((f) => !f.x).flatMap((f) => [`### ${f.q}`, '', f.a, '']),
].join('\n');
const details = [
  section('About Housed Infinity, Kharadi', about.infinity, kharadiFaqs),
  section('About Housed Goodluck, Viman Nagar', about.goodluck, vimanFaqs),
  section(acPage.h1, [acPage.intro, ...acPage.meaning.items.map((i) => i.t), ...acPage.whom.rows.map((r) => `${r.k}, ${r.v}: ${r.t}`), acPage.meals.text, acPage.commuteLead], acPage.faqs),
  section(workingWomenPage.h1, [workingWomenPage.intro, ...workingWomenPage.whom.items.map((i) => i.t), ...workingWomenPage.safety.items.map((i) => i.t), workingWomenPage.meals.text, ...workingWomenPage.rent.rows.map((r) => `${r.k}: ${r.v}`), workingWomenPage.commuteLead], workingWomenPage.faqs),
  ...Object.values(landmarks).map((l) => section(l.h1, [`${l.intro} ${l.parentLabel} page.`, ...commute[l.key].places.map((p) => `${p.name}: about ${km(p)} by road, ${p.min} min by drive.`)], l.faqs)),
  '## Contact', '', 'Phone 080005 80800. Email housed.india@gmail.com. WhatsApp: https://wa.me/918000580800', '',
].join('\n');

// sitemap.xml is written into the build with today's date as <lastmod> on every URL (the build date), from the HTML pages that were built; 404 is not listed.
const sitemap = {
  name: 'housed-sitemap',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const out = fileURLToPath(dir);
      const lastmod = new Date().toISOString().slice(0, 10);
      const slugs = fs.readdirSync(out).filter((f) => f.endsWith('.html') && f !== '404.html').map((f) => f.replace(/\.html$/, '')).sort();
      const paths = ['/', ...slugs.filter((s) => s !== 'index').map((s) => `/${s}`)];
      const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...paths.map((p) => `  <url><loc>https://www.housed.co.in${p}</loc><lastmod>${lastmod}</lastmod></url>`), '</urlset>', ''].join('\n');
      fs.writeFileSync(path.join(out, 'sitemap.xml'), xml);
    },
  },
};

export default defineConfig({
  site: 'https://www.housed.co.in',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [
    sitemap,
    geoReady({
      siteName: 'Housed',
      description:
        'Housed runs two PGs in Pune: Housed Infinity in Kharadi for working professionals, and Housed Goodluck in Viman Nagar for women only. Meals are included.',
      titles: {
        'pg-in-kharadi': 'PG in Kharadi near EON IT Park: Housed Infinity, from ₹10,000',
        'ac-pg-in-kharadi': acPage.title,
        'working-women-pg-viman-nagar': workingWomenPage.title,
        'pg-near-eon-it-park': `PG near EON IT Park, Kharadi: Housed Infinity, ${placeOf('infinity', 'eon-it-park').min} min by drive`,
        'pg-near-symbiosis-viman-nagar': `Girls PG near Symbiosis, Viman Nagar: Housed Goodluck, ${placeOf('goodluck', 'symbiosis-scmc').min} to ${placeOf('goodluck', 'symbiosis-law-school').min} min by drive`,
        'girls-pg-in-viman-nagar': goodluckHead.title,
        faq: 'FAQ: both PGs, by topic',
        privacy: 'Privacy Policy',
      },
      details,
      email: 'housed.india@gmail.com',
      faqs,
      service: {
        type: 'Paying guest (PG) accommodation with meals',
        provider: 'Housed',
        offers: [
          { property: 'Housed Infinity, Kharadi', room: 'Single AC', price: '₹17,000 per month' },
          { property: 'Housed Infinity, Kharadi', room: 'Single non-AC', price: '₹14,000 per month, meals included' },
          { property: 'Housed Infinity, Kharadi', room: 'Double Sharing AC (2 people only)', price: '₹10,000 per person per month' },
          { property: 'Housed Goodluck, Viman Nagar', room: 'Triple sharing', price: '₹11,500 per month, electricity on actuals' },
          { property: 'Housed Goodluck, Viman Nagar', room: 'Double sharing', price: 'from ₹15,000 per month' },
          { property: 'Housed Goodluck, Viman Nagar', room: 'Single', price: 'from ₹22,000 per month' },
        ],
        features: [
          'Breakfast and dinner included, vegetarian and home-cooked',
          'Deposit of one month',
          'Lock-in of 3 months at both properties',
          'Housed Goodluck is women only',
        ],
      },
    }),
  ],
});
