// Sales line hours (Shashi, 23 and 24 Nov 2026): the number 8000580800 is answered 9 am to 10 pm IST. Any hours or availability claim in the structured data that is tied to the phone or
// to a ContactPoint must say exactly that. Today the markup carries a `telephone` on every page and no ContactPoint, no `hoursAvailable` and no `availableHours`, so nothing needed changing;
// this test keeps it that way. It does not touch the LodgingBusiness `openingHours` ("Mo-Su 00:00-24:00"), which is the property's own opening hours, not the sales line: that value is
// listed for Shashi in the release report because Config holds no source for it, and it is left as it is.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-phonehours-');
const pages = {};
const walk = (o, f) => { if (Array.isArray(o)) o.forEach((x) => walk(x, f)); else if (o && typeof o === 'object') { f(o); Object.values(o).forEach((x) => walk(x, f)); } };
const nodes = (h) => { const out = []; for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) walk(JSON.parse(m[1]), (n) => out.push(n)); return out; };
const types = (n) => [n['@type']].flat().filter(Boolean);

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html') && f !== '404.html') pages[f.slice(0, -5)] = fs.readFileSync(path.join(OUT, f), 'utf8');
});

test('every page that names the phone in its markup names the one number, +918000580800', () => {
  let seen = 0;
  for (const [p, h] of Object.entries(pages)) for (const n of nodes(h)) if (n.telephone !== undefined) { seen++; assert.equal(n.telephone, '+918000580800', p); }
  assert.ok(seen >= 20, `telephone found on ${seen} nodes`);
});

test('any ContactPoint, hoursAvailable or availableHours in the markup says 9 am to 10 pm and nothing else', () => {
  const claims = [];
  for (const [p, h] of Object.entries(pages)) for (const n of nodes(h)) {
    if (types(n).includes('ContactPoint') || n.contactPoint !== undefined) claims.push({ p, kind: 'ContactPoint', n });
    for (const k of ['hoursAvailable', 'availableHours']) if (n[k] !== undefined) claims.push({ p, kind: k, n: n[k] });
  }
  for (const c of claims) {
    const specs = [];
    walk(c.n, (x) => { if (x.opens !== undefined || x.closes !== undefined) specs.push(x); });
    assert.ok(specs.length > 0, `${c.p}: a ${c.kind} with no hours stated`);
    for (const s of specs) { assert.equal(s.opens, '09:00', `${c.p}: opens`); assert.equal(s.closes, '22:00', `${c.p}: closes`); }
  }
});

test('no 24-hour availability is attached to the telephone: no node has both a telephone and openingHours of 00:00-24:00 unless it is a LodgingBusiness (the property, not the sales line)', () => {
  for (const [p, h] of Object.entries(pages)) for (const n of nodes(h)) {
    if (n.telephone !== undefined && n.openingHours !== undefined && /00:00-24:00/.test(String(n.openingHours))) assert.ok(types(n).includes('LodgingBusiness'), `${p}: ${types(n).join('+')} carries 24-hour openingHours next to the phone`);
  }
});
