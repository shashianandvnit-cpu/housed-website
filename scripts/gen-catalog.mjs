// Writes the ARD catalog (https://agenticresourcediscovery.org/spec/) from one object to the three paths
// Lighthouse and the spec look at: /ai-catalog.json, /.well-known/ai-catalog.json, /.well-known/ard.json.
// Schema checked against spec/schemas/ard-entry.schema.json and Lighthouse's ConformanceTester (specVersion, entries,
// URN identifiers, exactly one of url/data, 2-5 representativeQueries).
import fs from 'node:fs';
import { placeOf, km } from '../src/data/landmarks.js';
import { acPage } from '../src/data/ac-page.js';
import { workingWomenPage } from '../src/data/working-women-page.js';
import { goodluckHead } from '../src/data/goodluck-title.js';
const eon = placeOf('infinity', 'eon-it-park'), law = placeOf('goodluck', 'symbiosis-law-school'), scmc = placeOf('goodluck', 'symbiosis-scmc');
import path from 'node:path';

const SITE = 'https://www.housed.co.in';
const PUB = 'housed.co.in';
const entry = (ns, name, displayName, type, url, description, representativeQueries) => ({
  identifier: `urn:air:${PUB}:${ns}:${name}`, displayName, type, url: `${SITE}${url}`, description, representativeQueries,
});

const catalog = {
  specVersion: '1.0',
  host: { displayName: 'Housed', documentationUrl: `${SITE}/faq`, logoUrl: `${SITE}/img/brand/logo.png` },
  entries: [
    entry('site', 'housed', 'Housed PG in Pune', 'text/html', '/',
      'Housed runs two PGs in Pune: Housed Infinity in Kharadi for working professionals, and Housed Goodluck in Viman Nagar for women only. Meals are included.',
      ['PG in Pune with meals included', 'paying guest accommodation in Kharadi and Viman Nagar', 'Housed PG Pune']),
    entry('page', 'pg-in-kharadi', 'PG in Kharadi near EON IT Park: Housed Infinity', 'text/html', '/pg-in-kharadi',
      'Housed Infinity, a PG in Kharadi for working professionals: Single AC ₹17,000, Single non-AC ₹14,000 and Double Sharing AC ₹10,000 per person per month, all three with meals included, electricity on actuals, 300 Mbps WiFi, 100% power backup.',
      ['PG in Kharadi near EON IT Park', 'PG for working professionals in Kharadi', 'Single AC PG in Kharadi price', 'PG near WTC Kharadi']),
    entry('page', 'ac-pg-in-kharadi', 'AC PG in Kharadi near EON IT Park: Housed Infinity', 'text/html', '/ac-pg-in-kharadi',
      acPage.description,
      ['AC PG in Kharadi', 'single AC room PG Kharadi price', 'double sharing AC PG near EON IT Park']),
    entry('page', 'girls-pg-in-viman-nagar', 'PG in Viman Nagar for Women: Housed Goodluck', 'text/html', '/girls-pg-in-viman-nagar',
      'Housed Goodluck, a girls-only PG in Viman Nagar: Triple sharing ₹11,500 per month with electricity on actuals, Double from ₹15,000, Single from ₹22,000, meals included, boom barrier, biometric entry, 24/7 CCTV and a guard on duty.',
      ['girls PG in Viman Nagar', 'ladies PG near Symbiosis Viman Nagar', 'women only PG Viman Nagar price']),
    entry('page', 'working-women-pg-viman-nagar', 'Working Women PG in Viman Nagar: Housed Goodluck', 'text/html', '/working-women-pg-viman-nagar',
      workingWomenPage.description,
      ['working women PG in Viman Nagar', 'PG for working women near Sky One Corporate Park', 'girls only PG near Weikfield IT Citi Info Park']),
    entry('page', 'pg-near-eon-it-park', 'PG near EON IT Park, Kharadi: Housed Infinity', 'text/html', '/pg-near-eon-it-park',
      `Housed Infinity is ${eon.min} min by drive and about ${km(eon)} by road from EON IT Park in Kharadi, with drive times to seven offices and tech parks: Single AC ₹17,000, Single non-AC ₹14,000 and Double Sharing AC ₹10,000 per person per month, meals included.`,
      ['PG near EON IT Park', 'how far is Housed Infinity from EON IT Park', 'PG near WTC Kharadi and Gera Commerzone']),
    entry('page', 'pg-near-symbiosis-viman-nagar', 'Girls PG near Symbiosis, Viman Nagar: Housed Goodluck', 'text/html', '/pg-near-symbiosis-viman-nagar',
      `Housed Goodluck, a girls-only PG, is ${scmc.min} to ${law.min} min by drive and ${km(scmc)} to ${km(law)} by road from the Symbiosis Centre for Media and Communication and Symbiosis Law School in Viman Nagar, with drive times to seven places: Triple sharing ₹11,500, Double from ₹15,000, Single from ₹22,000, meals included.`,
      ['girls PG near Symbiosis Viman Nagar', 'how far is Housed Goodluck from Symbiosis Law School', 'ladies PG near Symbiosis Centre for Media and Communication']),
    entry('page', 'faq', 'FAQ for both PGs', 'text/html', '/faq',
      'Answers on prices, food, security, commute, booking and policies for Housed Infinity in Kharadi and Housed Goodluck in Viman Nagar.',
      ['Housed PG deposit and lock-in', 'is the food vegetarian at Housed PG', 'Housed PG meal timings']),
    entry('page', 'privacy', 'Privacy Policy', 'text/html', '/privacy',
      'What the Housed website collects when you tap WhatsApp or Call, and why.',
      ['Housed website privacy policy', 'what data does the Housed WhatsApp form collect']),
    entry('page', 'terms', 'Terms', 'text/html', '/terms',
      'Terms of a stay at Housed Infinity and Housed Goodluck: monthly rent in advance, one-month deposit, 3-month lock-in, 1,000 rupee pre-booking fee, 30-day notice and refunds.',
      ['Housed PG terms and conditions', 'Housed PG notice period and deposit refund', 'is there a booking fee at Housed PG']),
    entry('page', 'rules', 'House rules', 'text/html', '/rules',
      'House rules at Housed Infinity and Housed Goodluck: guests, conduct, pantry, water and electricity, CCTV and general rules.',
      ['Housed PG house rules', 'guest policy at Housed PG', 'can I cook in my room at Housed PG']),
    { ...entry('contact', 'housed', 'Contact Housed', 'text/html', '/privacy',
      'Phone 080005 80800 (+91 80005 80800), WhatsApp, or email housed.india@gmail.com.',
      ['how to contact Housed PG', 'Housed PG phone number and WhatsApp']),
      url: 'https://wa.me/918000580800', metadata: { telephone: '+918000580800', whatsapp: 'https://wa.me/918000580800', email: 'housed.india@gmail.com' } },
    entry('llms', 'llms-txt', 'llms.txt', 'text/plain', '/llms.txt',
      'Markdown index of the Housed site for language models, with each PG\'s address, coordinates, Google rating, prices and meals.',
      ['Housed PG llms.txt', 'summary of Housed PGs for an AI assistant']),
    entry('llms', 'llms-full-txt', 'llms-full.txt', 'text/plain', '/llms-full.txt',
      'The full text of the main pages (home, both PGs, the AC, working-women, EON IT Park and Symbiosis pages), with each PG\'s address, coordinates and rating.',
      ['Housed PG full text for an AI assistant', 'Housed PG prices and FAQ in plain text']),
    entry('data', 'summary', 'Site summary', 'application/json', '/ai/summary.json',
      'Machine-readable summary of the Housed site: name, description, URL, page count and, for each PG, address, coordinates and Google rating.',
      ['Housed site summary JSON', 'Housed PG machine-readable overview']),
    entry('data', 'faq', 'FAQ as JSON', 'application/json', '/ai/faq.json',
      'The visible FAQ answers of both PGs as question and answer pairs.',
      ['Housed PG FAQ as JSON', 'Housed PG questions and answers machine-readable']),
    entry('data', 'service', 'Service and prices as JSON', 'application/json', '/ai/service.json',
      'Service descriptor with room types, prices, and features of both PGs.',
      ['Housed PG room prices as JSON', 'Housed PG services and features machine-readable']),
  ],
};

const body = JSON.stringify(catalog, null, 2) + '\n';
for (const f of ['public/ai-catalog.json', 'public/.well-known/ai-catalog.json', 'public/.well-known/ard.json']) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, body);
}
console.log(`gen-catalog: ${catalog.entries.length} entries`);
