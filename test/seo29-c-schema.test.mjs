// SEO audit fixes, item c (29 Nov 2026): the home page's Goodluck node lists Double and Triple Offers as the Goodluck page words them (no Single); the Organization
// and both LodgingBusiness entities carry the sales line's contactPoint, answered 9 am to 10 pm IST (corrections log, 24 Nov). @type is untouched; Goodluck openingHours are 09:00-22:00 (29 Nov 2026), Infinity's stay 24 hours.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-seo29c-');
const nodes = (p) => [...fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { const b = JSON.parse(m[1]); return b['@graph'] ?? [b]; });
const entity = (p, key) => nodes(p).find((n) => n['@id'] === `https://www.housed.co.in/#housed-${key}` && n.name);
before(() => { const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); });

const CONTACT = { '@type': 'ContactPoint', contactType: 'sales', telephone: '+918000580800',
  hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '09:00', closes: '22:00' } };

test('home #housed-goodluck: the Goodluck page\'s Triple and Double offers, and no Single', () => {
  const home = entity('index', 'goodluck').makesOffer, page = entity('girls-pg-in-viman-nagar', 'goodluck').makesOffer;
  assert.deepEqual(home.map((o) => o.name), ['Triple sharing', 'Double sharing']);
  assert.deepEqual(home, page.filter((o) => o.name !== 'Single'));
  assert.deepEqual(page.map((o) => o.name), ['Triple sharing', 'Double sharing', 'Single'], 'the Goodluck page is unchanged');
});
test('Organization and every full LodgingBusiness definition carry the contactPoint', () => {
  assert.deepEqual(nodes('index').find((n) => n['@type'] === 'Organization').contactPoint, CONTACT);
  for (const [p, key] of [['index', 'infinity'], ['index', 'goodluck'], ['pg-in-kharadi', 'infinity'], ['ac-pg-in-kharadi', 'infinity'], ['pg-near-eon-it-park', 'infinity'],
    ['girls-pg-in-viman-nagar', 'goodluck'], ['working-women-pg-viman-nagar', 'goodluck'], ['pg-near-symbiosis-viman-nagar', 'goodluck']]) assert.deepEqual(entity(p, key).contactPoint, CONTACT, `${p} ${key}`);
});
const HOURS = { infinity: 'Mo-Su 00:00-24:00', goodluck: 'Mo-Su 09:00-22:00' };
test('@type is as it was; Goodluck is open 09:00-22:00 every day on every page that defines it, Infinity 24 hours', () => {
  for (const key of ['infinity', 'goodluck']) assert.deepEqual([entity('index', key)['@type'], entity('index', key).openingHours], ['LodgingBusiness', HOURS[key]]);
  for (const [p, key] of [['pg-in-kharadi', 'infinity'], ['girls-pg-in-viman-nagar', 'goodluck']]) assert.deepEqual([entity(p, key)['@type'], entity(p, key).openingHours], [['LodgingBusiness', 'LocalBusiness'], HOURS[key]]);
  for (const p of ['working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar']) { const n = entity(p, 'goodluck'); if (n?.address) assert.equal(n.openingHours, HOURS.goodluck, p); }
  assert.equal(nodes('index').find((n) => n['@type'] === 'Organization').openingHours, undefined);
});
