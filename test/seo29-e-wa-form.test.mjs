// SEO audit fixes, item e (29 Nov 2026): the visit form with one PG shows its name as text, announces a past date, and describes its button. The WhatsApp message
// and the prefill are byte-identical to those of 968efad (test/fixtures: that commit's script, and each form page's link and property options from its build).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const file = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const NEW = file('../src/scripts/wa-form.js'), OLD = file('./fixtures/wa-form.968efad.js'), GCLID = file('../src/scripts/gclid-ref.js');
const BEFORE = JSON.parse(file('./fixtures/wa-form-pages.968efad.json'));
const NOW = new Date(2026, 9, 6, 15, 0, 0).getTime(); // 6 Oct 2026
class FakeDate extends Date { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } }
const el = (value = '') => { const l = {}; return { value, tagName: 'INPUT', textContent: '', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(t, f) { (l[t] ||= []).push(f); }, fire(t) { (l[t] || []).forEach((f) => f({ target: this })); } }; };
function load(script, { fields = {}, search = '', pathname = '/pg-in-kharadi' } = {}) {
  const a = { ...el(), href: 'about:blank' };
  const els = { 'wa-form': el(), 'w-send': a, 'w-name': el(fields.name), 'w-prop': el(fields.prop ?? 'Housed Infinity PG, Kharadi'), 'w-move': el(fields.move), 'w-visit': el(fields.visit), 'w-status': el() };
  const m = new Map(), window = { localStorage: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) } };
  const sandbox = { window, location: { search, pathname }, URLSearchParams, URL, Math, Date: FakeDate, encodeURIComponent, document: { readyState: 'complete', addEventListener() {}, getElementById: (id) => els[id] || null, querySelectorAll: () => [] } };
  for (const code of [GCLID, script]) vm.runInNewContext(code, sandbox);
  return { a, els, send() { els['w-send'].fire('click'); return a.href; }, change() { els['wa-form'].fire('change'); return els['w-status'].textContent; } };
}

test('the WhatsApp link is byte-identical to the 968efad script for the same inputs', () => {
  const names = ['', 'Asha Rao', '  A\nB  C&D=E?#  ', 'x'.repeat(200), 'आशा'];
  const dates = ['', '2026-10-05', '2026-10-06', '2027-01-31', 'tomorrow', '2026-13-01'];
  const props = ['Housed Infinity PG, Kharadi', 'Goodluck Girls PG, Viman Nagar'];
  let n = 0;
  for (const name of names) for (const move of dates) for (const visit of dates) for (const prop of props) for (const search of ['', '?gclid=WEBTEST06']) {
    const input = { fields: { name, move, visit, prop }, search };
    assert.equal(load(NEW, input).send(), load(OLD, input).send(), JSON.stringify(input)); n += 1;
  }
  assert.equal(n, 720);
});

test('a past date is announced in the status line; an accepted or empty date is not', () => {
  const say = (fields) => load(NEW, { fields }).change();
  assert.equal(say({ move: '2026-10-05' }), 'The move-in date is before today, so it is left out of the message.');
  assert.equal(say({ visit: '2025-01-01' }), 'The visit date is before today, so it is left out of the message.');
  assert.equal(say({ move: '2026-10-01', visit: '2026-10-02' }), 'The move-in date and the visit date are before today, so they are left out of the message.');
  for (const ok of [{}, { move: '2026-10-06' }, { move: '2027-01-01', visit: '2026-10-07' }]) assert.equal(say(ok), '', JSON.stringify(ok));
  const v = load(NEW, { fields: { move: '2026-10-05' } }); v.change(); v.els['w-move'].value = '2026-10-09';
  assert.equal(v.change(), '', 'the line clears when the date is corrected');
});

// The pages recorded at 968efad that are still built: /pg-in-viman-nagar became a 301 on 29 Nov 2026.
const FORM_PAGES = Object.entries(BEFORE).filter(([p]) => p !== 'pg-in-viman-nagar');

const OUT = tmpDir('housed-seo29e-');
const read = (p) => fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
before(() => { const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); });
const formOf = (h) => h.match(/<div id="wa-form"[\s\S]*?<\/div>/)[0];

test('each form page keeps its prefill link and sends the same property value', () => {
  assert.ok(Object.keys(BEFORE).length >= 5);
  for (const [p, was] of FORM_PAGES) {
    const form = formOf(read(p));
    assert.equal(form.match(/<a id="w-send"[^>]*?href="([^"]*)"/)[1], was.send, p);
    if (was.options.length === 1) {
      assert.ok(!form.includes('<select'), `${p}: no one-option select`);
      assert.equal(form.match(/<input id="w-prop" type="hidden" value="([^"]*)"/)[1], was.options[0], p);
      assert.ok(form.includes(`>${was.options[0]}</p>`), `${p}: the name is shown as text`);
      assert.ok(!/for="w-prop"/.test(form), `${p}: no label for a hidden field`);
    } else assert.deepEqual([...form.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]), was.options, p);
  }
});
test('production build: a polite status line, and the button is described by a hint that exists', () => {
  for (const [p] of FORM_PAGES) {
    const form = formOf(read(p));
    assert.match(form, /<p id="w-status" class="note" role="status" aria-live="polite"><\/p>/, p);
    assert.match(form, /<a id="w-send"[^>]*aria-describedby="w-hint"/, p);
    assert.match(form, /<span id="w-hint" hidden>Opens WhatsApp with your message ready to send\.<\/span>/, p);
    assert.ok(!form.includes('data-preview'), p);
  }
});
