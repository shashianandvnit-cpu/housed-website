// Long cache for static files (Shashi 20 Nov 2026, corrections log "Cloudflare settings for housed.co.in"): hashed /_astro/* is immutable for a year,
// /fonts/* and /img/* last a week, and HTML pages carry no Cache-Control rule of ours (Cloudflare Pages serves them public, max-age=0, must-revalidate).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rules = (txt) => { const m = {}; let cur = null; for (const l of txt.split('\n')) { if (/^\s*#/.test(l) || !l.trim()) continue; if (/^\S/.test(l)) { cur = l.trim(); m[cur] ??= []; } else if (cur) m[cur].push(l.trim()); } return m; };
const src = rules(fs.readFileSync('public/_headers', 'utf8'));
const cc = (p) => (src[p] ?? []).filter((l) => /^Cache-Control:/i.test(l));

test('/_astro/* is public, one year, immutable (file names are content hashes)', () => {
  assert.deepEqual(cc('/_astro/*'), ['Cache-Control: public, max-age=31536000, immutable']);
});
test('/fonts/* and /img/* are public for one week', () => {
  assert.deepEqual(cc('/fonts/*'), ['Cache-Control: public, max-age=604800']);
  assert.deepEqual(cc('/img/*'), ['Cache-Control: public, max-age=604800']);
});
test('no Cache-Control on /* or on any other path: HTML stays at the platform default (public, max-age=0, must-revalidate)', () => {
  for (const p of Object.keys(src)) if (!['/_astro/*', '/fonts/*', '/img/*'].includes(p)) assert.equal(cc(p).length, 0, p);
});
test('the security headers on /* are untouched', () => {
  const s = src['/*'].join('|');
  for (const x of ['X-Content-Type-Options: nosniff', 'Strict-Transport-Security: max-age=31536000', 'X-Frame-Options: SAMEORIGIN']) assert.ok(s.includes(x), x);
});
test('/_astro/ files are hashed names, /fonts and /img exist in public', () => {
  assert.ok(fs.existsSync('public/fonts') && fs.existsSync('public/img'));
  if (fs.existsSync('dist/_astro')) for (const f of fs.readdirSync('dist/_astro')) assert.match(f, /\.[A-Za-z0-9_-]{8}\./, f);
});
