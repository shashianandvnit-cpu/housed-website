// HS-024 (20 Nov 2026): every URL that had Search Console clicks or impressions before 30 Sep 2026 (gsc_pages_16m.json) either answers 200 or 301s to its closest current page, never a 404.
// The nine that returned 404 on 20 Nov get a 301 (with and without the trailing slash). No page and no copy is added. A URL that already 301s to the home page (/premium-pg-pune) stays.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rules = fs.readFileSync('public/_redirects', 'utf8').split('\n').map((l) => l.trim().split(/\s+/)).filter((p) => p.length === 3 && !p[0].startsWith('#'));
const find = (from) => rules.find((r) => r[0] === from);
const GUIDE = '/pg-guide-kharadi-viman-nagar';
const MAP = [
  ['/reach-us', '/contact'],
  ['/blogs', GUIDE], ['/which-pg-is-best-in-pune-', GUIDE], ['/is-it-easy-to-get-pgs-in-pune-', GUIDE], ['/is-hostel-life-difficult', GUIDE], ['/do-we-get-food-in-pune-', GUIDE],
  ['/our-residences', '/'], // old Hostinger menu URL, 404 until 20 Nov 2026 (Shashi)
  ['/best-co-working-cafes-in-pune', '/'], ['/best-drives-in-pune-to-enjoy-with-your-friends-', '/'], ['/property-details-youth-heaven', '/'],
];
test('each old URL that was a 404 now 301s to its closest current page, with and without the trailing slash', () => {
  for (const [from, to] of MAP) {
    assert.deepEqual(find(from)?.slice(1), [to, '301'], from);
    assert.deepEqual(find(from + '/')?.slice(1), [to, '301'], from + '/');
    if (to !== '/') assert.ok(fs.existsSync(path.join('dist', to.slice(1) + '.html')), `${to} is a built page`);
  }
});
test('the earlier 301s from the same list are unchanged', () => {
  for (const [from, to] of [['/premium-pg-pune', '/'], ['/premium-pg-kharadi', '/pg-in-kharadi'], ['/do-you-get-privacy-in-hostel', '/single-room-pg-in-kharadi'], ['/best-places-to-do-winter-shopping-in-pune', GUIDE], ['/single-room-pg-contact-pune', '/pg-in-kharadi']]) assert.deepEqual(find(from)?.slice(1), [to, '301'], from);
});
test('Kharadi old URLs go to /pg-in-kharadi, Viman Nagar and girls ones to /girls-pg-in-viman-nagar (the rule for any URL not named above)', () => {
  for (const r of rules.filter((x) => x[2] === '301' && /kharadi/i.test(x[0]) && !/viman/i.test(x[0]) && /^\/premium|^\/single-room-pg-contact/.test(x[0]))) assert.ok(/kharadi/.test(r[1]), r.join(' '));
  for (const r of rules.filter((x) => x[2] === '301' && /^\/premium-pg-viman/.test(x[0]))) assert.equal(r[1], '/girls-pg-in-viman-nagar');
});
test('no redirect loops, none above a live route, and no 301 points at another 301', () => {
  const live = new Set(rules.filter((r) => r[2] === '200').map((r) => r[0]));
  const from301 = new Map(rules.filter((r) => r[2] === '301').map((r) => [r[0], r[1]]));
  for (const [f, t] of from301) { assert.ok(!live.has(f), `${f} is both 200 and 301`); assert.notEqual(f, t); assert.ok(!from301.has(t), `${f} -> ${t} which is itself a redirect`); }
});
test('the 404 page itself still exists for URLs with no match (no catch-all)', () => {
  assert.ok(!rules.some((r) => r[0] === '/*' || r[0] === '/:splat'));
});
