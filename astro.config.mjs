import { defineConfig } from 'astro/config';
import geoReady from './integrations/astro-geoready/index.mjs';
import { kharadiFaqs, vimanFaqs } from './src/data/faqs.js';

// Questions for /ai/faq.json come from the same data as the visible FAQs, prefixed with the property.
const faqs = [
  ...kharadiFaqs.filter((f) => !f.x).map((f) => ({ q: `Housed Infinity, Kharadi: ${f.q}`, a: f.a })),
  ...vimanFaqs.filter((f) => !f.x).map((f) => ({ q: `Housed Goodluck, Viman Nagar: ${f.q}`, a: f.a })),
];

export default defineConfig({
  site: 'https://www.housed.co.in',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [
    geoReady({
      siteName: 'Housed',
      description:
        'Housed runs two PGs in Pune: Housed Infinity in Kharadi for working men and women, and Housed Goodluck in Viman Nagar for women only. Meals are included. Prices are as of 2 October 2026.',
      titles: {
        'pg-in-kharadi': 'PG in Kharadi near EON IT Park: Housed Infinity, from ₹10,000',
        'girls-pg-in-viman-nagar': 'Girls PG in Viman Nagar near Symbiosis: Housed Goodluck, from ₹11,500',
        faq: 'FAQ: both PGs, by topic',
        privacy: 'Privacy Policy',
      },
      faqs,
      service: {
        type: 'Paying guest (PG) accommodation with meals',
        provider: 'Housed',
        offers: [
          { property: 'Housed Infinity, Kharadi', room: 'Single AC', price: '₹17,000 per month' },
          { property: 'Housed Infinity, Kharadi', room: 'Double Sharing AC (2 people only)', price: '₹10,000 per person per month' },
          { property: 'Housed Goodluck, Viman Nagar', room: 'Triple sharing', price: '₹11,500 per month, all-inclusive except electricity' },
          { property: 'Housed Goodluck, Viman Nagar', room: 'Double sharing', price: 'from ₹15,000 per month' },
          { property: 'Housed Goodluck, Viman Nagar', room: 'Single', price: 'from ₹22,000 per month' },
        ],
        features: [
          'Breakfast and dinner included, vegetarian and home-cooked',
          'Deposit of one month',
          'Lock-in of 3 months at Kharadi and 6 months at Viman Nagar',
          'Housed Goodluck is women only',
        ],
      },
    }),
  ],
});
