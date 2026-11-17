// Behaviour of src/scripts/wa-form.js and the ref code it takes from gclid-ref.js, run as the browser runs them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const form = fs.readFileSync(new URL('../src/scripts/wa-form.js', import.meta.url), 'utf8');
const gclid = fs.readFileSync(new URL('../src/scripts/gclid-ref.js', import.meta.url), 'utf8');
const T0 = 1_790_000_000_000;
// The page's clock: 6 Oct 2026, 15:00 local time of the machine running the tests, so "today" is 2026-10-06 whatever the time zone.
const NOW = new Date(2026, 9, 6, 15, 0, 0).getTime();
class FakeDate extends Date { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } }
const PAGE_LINK = 'https://wa.me/918000580800?text=Hi%20Housed%20Infinity%20PG';

function makeStore() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) };
}
function el(value = '') {
  const l = {};
  return { value, tagName: 'INPUT', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(t, f) { (l[t] ||= []).push(f); }, fire(t, e = {}) { (l[t] || []).forEach((f) => f({ target: this, ...e })); } };
}
// One page load with the form on it. `search` is the landing query, `store` the browser's localStorage.
function visit({ search = '', store = makeStore(), fields = {}, scripts = [gclid, form] } = {}) {
  const a = { href: PAGE_LINK, ...el(), clicks: 0, click() { this.clicks++; this.fire('click'); } };
  const els = {
    'wa-form': el(), 'w-send': a, 'w-name': el(fields.name), 'w-prop': { ...el(fields.prop ?? 'Housed Infinity PG, Kharadi'), tagName: 'SELECT' },
    'w-move': el(fields.move), 'w-visit': el(fields.visit),
  };
  const window = { localStorage: store };
  const sandbox = {
    window, location: { search, pathname: '/' }, URLSearchParams, URL, Math, Date: FakeDate, encodeURIComponent,
    document: { readyState: 'complete', addEventListener() {}, getElementById: (id) => els[id] || null, querySelectorAll: () => [] },
  };
  for (const code of scripts) vm.runInNewContext(code, sandbox);
  const text = () => decodeURIComponent(new URL(a.href).searchParams.get('text'));
  return { a, els, text, press: () => { els['w-send'].fire('click'); return text(); } };
}

test('all fields filled, no stored click id: the exact message, no Ref', () => {
  const v = visit({ fields: { name: 'Asha Rao', move: '2026-10-20', visit: '2026-10-12' } });
  assert.equal(v.press(), 'Hi, I am Asha Rao. Interested in Housed Infinity PG, Kharadi. Move-in: 20 Oct 2026. Visit: 12 Oct 2026.');
  assert.ok(v.a.href.startsWith('https://wa.me/918000580800?text='));
});

test('with a stored click id the message ends with Ref G-<code>, the code the WhatsApp links already carry', () => {
  const v = visit({ search: '?gclid=WEBTEST06', fields: { name: 'Asha Rao', move: '2026-10-20', visit: '2026-10-12' } });
  assert.equal(v.press(), 'Hi, I am Asha Rao. Interested in Housed Infinity PG, Kharadi. Move-in: 20 Oct 2026. Visit: 12 Oct 2026. Ref G-H3YDWK');
  assert.equal(visit({ search: '?gclid=WEBTEST05' }).press().endsWith(' Ref G-5Q3WLU'), true);
});

test('a return visit inside 30 days keeps the Ref; after 30 days it is gone', () => {
  assert.ok(!visit().press().includes('Ref'), 'a fresh browser has no click id');
  const store = makeStore();
  visit({ search: '?gclid=WEBTEST06', store });
  assert.ok(visit({ store }).press().endsWith(' Ref G-H3YDWK'), 'a later visit, no parameters, same browser');
});

test('empty fields are dropped and never block the send', () => {
  assert.equal(visit().press(), 'Hi. Interested in Housed Infinity PG, Kharadi.');
  assert.equal(visit({ fields: { name: 'Asha' } }).press(), 'Hi, I am Asha. Interested in Housed Infinity PG, Kharadi.');
  assert.equal(visit({ fields: { visit: '2026-10-12' } }).press(), 'Hi. Interested in Housed Infinity PG, Kharadi. Visit: 12 Oct 2026.');
  assert.equal(visit({ fields: { move: '2026-10-20' } }).press(), 'Hi. Interested in Housed Infinity PG, Kharadi. Move-in: 20 Oct 2026.');
});

test('the property field is used as selected, and a bad date or a long name cannot break the message', () => {
  assert.equal(visit({ fields: { prop: 'Goodluck Girls PG, Viman Nagar' } }).press(), 'Hi. Interested in Goodluck Girls PG, Viman Nagar.');
  assert.equal(visit({ fields: { move: 'tomorrow' } }).press(), 'Hi. Interested in Housed Infinity PG, Kharadi.');
  const long = visit({ fields: { name: 'x'.repeat(200) } }).press();
  assert.ok(long.startsWith('Hi, I am ' + 'x'.repeat(60) + '.'));
  assert.equal(visit({ fields: { name: 'A\nB  C&D=E?#' } }).press(), 'Hi, I am A B C&D=E?#. Interested in Housed Infinity PG, Kharadi.');
});

test('the link is rebuilt as fields change, and Enter in a field presses the button', () => {
  const v = visit();
  v.els['w-name'].value = 'Ravi';
  v.els['wa-form'].fire('input');
  assert.equal(v.text(), 'Hi, I am Ravi. Interested in Housed Infinity PG, Kharadi.');
  let prevented = false;
  v.els['wa-form'].fire('keydown', { key: 'Enter', target: v.els['w-name'], preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(v.a.clicks, 1);
});

test('with storage blocked the message still builds, and without gclid-ref.js there is simply no Ref', () => {
  assert.equal(visit({ scripts: [form] }).press(), 'Hi. Interested in Housed Infinity PG, Kharadi.');
  const blocked = {}; Object.defineProperty(blocked, 'getItem', { get() { throw new Error('blocked'); } });
  const open = visit({ search: '?gclid=G1' }).press();
  assert.equal(visit({ search: '?gclid=G1', store: blocked }).press(), open, 'the click on this page is still carried in memory');
  assert.match(open, /^Hi\. Interested in Housed Infinity PG, Kharadi\. Ref G-[A-Z0-9]{6}$/);
});

test('nothing happens on a page without the form', () => {
  const sandbox = { window: {}, document: { getElementById: () => null } };
  assert.doesNotThrow(() => vm.runInNewContext(form, sandbox));
});

test('on load both date fields get min = today; the static page has none (the no-JavaScript fallback)', () => {
  const v = visit();
  assert.equal(v.els['w-move'].attrs.min, '2026-10-06');
  assert.equal(v.els['w-visit'].attrs.min, '2026-10-06');
  assert.equal(v.els['w-name'].attrs.min, undefined);
  assert.equal(visit({ scripts: [] }).els['w-move'].attrs.min, undefined, 'without the script nothing sets min');
});

test('a date before today is left out of the message; today and later are kept', () => {
  assert.equal(visit({ fields: { move: '2026-10-05', visit: '2026-10-05' } }).press(), 'Hi. Interested in Housed Infinity PG, Kharadi.');
  assert.equal(visit({ fields: { move: '2026-10-06', visit: '2026-10-07' } }).press(), 'Hi. Interested in Housed Infinity PG, Kharadi. Move-in: 6 Oct 2026. Visit: 7 Oct 2026.');
  assert.equal(visit({ fields: { move: '2025-12-31', visit: '2026-11-01' } }).press(), 'Hi. Interested in Housed Infinity PG, Kharadi. Visit: 1 Nov 2026.');
});
