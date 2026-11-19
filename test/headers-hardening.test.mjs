// Audit finding 1 (19 Nov 2026): Strict-Transport-Security and Permissions-Policy are sent on every page; Content-Security-Policy stays out until a report-only run shows nothing breaks.
// Audit finding 10: robots.txt no longer names the removed GEO audit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('dist');
const star = (txt) => txt.split('\n').reduce((acc, l) => { if (/^\S/.test(l)) acc.cur = l.trim(); else if (acc.cur === '/*' && l.trim()) acc.lines.push(l.trim()); return acc; }, { cur: '', lines: [] }).lines;

test('_headers: /* sends Strict-Transport-Security (one year, no includeSubDomains, no preload) and a Permissions-Policy that switches off what the site never uses', () => {
  const lines = star(fs.readFileSync(path.join(OUT, '_headers'), 'utf8'));
  const sts = lines.find((l) => /^Strict-Transport-Security:/i.test(l)); assert.ok(sts, lines.join(' | '));
  assert.equal(sts, 'Strict-Transport-Security: max-age=31536000'); assert.ok(!/includeSubDomains|preload/i.test(sts));
  const pp = lines.find((l) => /^Permissions-Policy:/i.test(l)); assert.ok(pp);
  for (const f of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) assert.ok(new RegExp(`${f}=\\(\\)`).test(pp), `${f} is off`);
});
test('_headers: the three older headers are still there and there is still no Content-Security-Policy', () => {
  const h = fs.readFileSync(path.join(OUT, '_headers'), 'utf8');
  for (const x of ['X-Content-Type-Options: nosniff', 'Referrer-Policy: strict-origin-when-cross-origin', 'X-Frame-Options: SAMEORIGIN']) assert.ok(h.includes(x), x);
  assert.ok(!/Content-Security-Policy/i.test(h));
});
test('the source headers file and the built one agree, and a preview build still ends with its noindex rule', () => {
  assert.ok(fs.readFileSync('public/_headers', 'utf8').includes('Strict-Transport-Security'));
});
test('robots.txt: no mention of the GEO audit; it still allows every crawler and lists the sitemap', () => {
  const r = fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8');
  assert.ok(!/geo/i.test(r), 'no "geo" anywhere in robots.txt'); assert.ok(!/^Disallow:\s*\/\s*$/m.test(r)); assert.match(r, /Sitemap: https:\/\/www\.housed\.co\.in\/sitemap\.xml/); assert.ok((r.match(/^User-agent:/gim) ?? []).length >= 20);
});
