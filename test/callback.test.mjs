// src/scripts/callback.js, the 2-field "Request a callback" form (19 Dec 2026): posts to the existing lead endpoint; on any failure the visitor goes to WhatsApp with name and phone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (f) => fs.readFileSync(new URL(`../src/scripts/${f}`, import.meta.url), 'utf8');
const tick = () => new Promise((r) => setImmediate(r));
const settle = async () => { for (let i = 0; i < 6; i++) await tick(); };
const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) }; };
const node = (value = '') => ({ value, textContent: '', href: '', hidden: true, disabled: false, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; }, focus() {} });

function visit({ name = 'Asha', phone = '9876543210', hp = '', property = 'Infinity', search = '', reply = { status: 200, body: { ok: true } }, shared = store(), preview = false, timeout = false } = {}) {
  const els = { name: node(name), phone: node(phone), trap: node(hp), status: node(), wa: node(), send: node() };
  const listeners = {};
  const form = { getAttribute: (k) => ({ 'data-property': property, 'data-preview': preview ? '1' : null })[k], querySelector: (s) => els[s.slice(6, -1)], addEventListener: (t, f) => (listeners[t] = f) }; // s = [data-x]
  const sent = [], logs = [], timers = [];
  const location = { search, pathname: '/pg-in-kharadi', href: '' };
  const window = { localStorage: shared };
  const sandbox = {
    window, location, URL, URLSearchParams, Math, Date, JSON, encodeURIComponent, AbortController,
    console: { log: (...a) => logs.push(a), error: (...a) => logs.push(a), warn: (...a) => logs.push(a) },
    setTimeout: (f, ms) => timers.push({ f, ms }), clearTimeout() {},
    fetch: (url, o) => {
      sent.push({ url, body: JSON.parse(o.body), credentials: o.credentials });
      if (timeout) return new Promise((_, no) => o.signal.addEventListener('abort', () => no(new Error('abort'))));
      if (reply === 'network') return Promise.reject(new Error('net'));
      return Promise.resolve({ status: reply.status, json: () => Promise.resolve(reply.body) });
    },
    document: { readyState: 'complete', addEventListener() {}, querySelectorAll: (s) => (s === 'form[data-callback]' ? [form] : []) },
  };
  window.fetch = sandbox.fetch;
  for (const f of ['gclid-ref.js', 'callback.js']) vm.runInNewContext(read(f), sandbox);
  const submit = async () => { listeners.submit({ preventDefault() {} }); await settle(); };
  return { els, sent, logs, location, submit, timers };
}
const waText = (href) => decodeURIComponent(href.split('?text=')[1]);

test('the payload: two fields, the property, owner Naresh, move-in empty, click ids and campaign; success says so and stays', async () => {
  const v = visit({ search: '?gbraid=GB1&utm_campaign=c1&utm_term=pg%20kharadi', phone: '+91 98765 43210' });
  await v.submit();
  assert.equal(v.sent.length, 1);
  assert.equal(v.sent[0].url, 'https://api.housed.co.in/lead');
  assert.equal(v.sent[0].credentials, 'omit');
  assert.deepEqual(v.sent[0].body, { name: 'Asha', phone: '9876543210', property: 'Infinity', owner: 'Naresh', lead_type: 'Normal', move_in: '', lead_source: 'website|utm_campaign=c1|utm_term=pg kharadi', gclid: '', gbraid: 'GB1', wbraid: '', ctwa_clid: '' });
  assert.equal(v.els.status.textContent, 'Thanks. We will call you back.');
  assert.equal(v.location.href, '');
});

test('Goodluck goes to Naresh too; a plain visit has lead_source website; 098765 43210 is accepted', async () => {
  const v = visit({ property: 'Goodluck', phone: '098765 43210' });
  await v.submit();
  assert.deepEqual([v.sent[0].body.owner, v.sent[0].body.lead_source, v.sent[0].body.phone], ['Naresh', 'website', '9876543210']);
});

for (const [what, reply] of [['429', { status: 429, body: { ok: false } }], ['502', { status: 502, body: null }], ['200 without ok', { status: 200, body: {} }], ['network error', 'network']]) {
  test(`${what}: the visitor is sent to WhatsApp with name and phone filled in`, async () => {
    const v = visit({ reply, name: 'A & B #1' });
    await v.submit();
    assert.match(waText(v.location.href), /^Hi, I am A & B #1\. My number is 9876543210\. Please call me about Housed Infinity PG\. Ref O-W-pg-in-kharadi$/);
    assert.equal(v.els.wa.href, v.location.href);
    assert.equal(v.els.wa.hidden, false);
  });
}

test('no answer in 12 seconds: aborted, then WhatsApp', async () => {
  const v = visit({ timeout: true });
  await v.submit();
  assert.equal(v.timers[0].ms, 12000);
  v.timers[0].f();
  await settle();
  assert.match(v.location.href, /^https:\/\/wa\.me\//);
});

test('400 marks the field and does not leave the page', async () => {
  const v = visit({ reply: { status: 400, body: { ok: false, error: 'phone' } } });
  await v.submit();
  assert.equal(v.els.phone.attrs['aria-invalid'], 'true');
  assert.equal(v.location.href, '');
});

test('a bad phone or an empty name sends nothing', async () => {
  for (const o of [{ phone: '12345' }, { phone: '1234567890' }, { name: '  ' }]) {
    const v = visit(o);
    await v.submit();
    assert.equal(v.sent.length, 0, JSON.stringify(o));
  }
});

test('the same phone on the same day, or a double tap, sends once; nothing is logged', async () => {
  const shared = store();
  const a = visit({ shared });
  await Promise.all([a.submit(), a.submit()]);
  const b = visit({ shared });
  await b.submit();
  assert.equal(a.sent.length + b.sent.length, 1);
  assert.equal(b.els.status.textContent, 'We already have your number. We will call you back.');
  assert.equal(a.logs.length, 0);
});

test('a preview build sends nothing', async () => {
  const v = visit({ preview: true });
  await v.submit();
  assert.equal(v.sent.length, 0);
  assert.equal(v.els.status.textContent, 'preview, not sent');
});

test('the same number can enquire about the other PG the same day; the browser mark holds no full number', async () => {
  const shared = store(), seen = [];
  const set = shared.setItem;
  shared.setItem = (k, v) => { seen.push(v); set(k, v); };
  const a = visit({ shared });
  await a.submit();
  const b = visit({ shared, property: 'Goodluck' });
  await b.submit();
  assert.equal(b.sent.length, 1, 'the Goodluck enquiry is sent');
  const c = visit({ shared, property: 'Goodluck' });
  await c.submit();
  assert.equal(c.sent.length, 0, 'the same PG twice is not sent again');
  assert.ok(seen.length && seen.every((v) => !v.includes('9876543210')), String(seen));
});

test('a corrected number with the same last four digits is still sent the same day: no lost lead', async () => {
  const shared = store();
  await visit({ shared, phone: '9876543210' }).submit();
  const b = visit({ shared, phone: '9123453210' });
  await b.submit();
  assert.equal(b.sent.length, 1);
});

test('a filled spam trap posts nothing and sends the visitor to WhatsApp with name and phone: never a dead button', async () => {
  const v = visit({ hp: 'x' });
  await v.submit();
  assert.equal(v.sent.length, 0);
  assert.match(waText(v.location.href), /^Hi, I am Asha\. My number is 9876543210\./);
  assert.equal(v.els.wa.hidden, false);
});

for (const phone of ['+91 098765 43210', '(+91) 98765 43210', '(+91)-098765-43210', '0091 98765 43210', '919876543210', '9198765432']) {
  test(`phone ${phone} is accepted`, async () => {
    const v = visit({ phone });
    await v.submit();
    assert.equal(v.sent[0]?.body.phone, phone === '9198765432' ? '9198765432' : '9876543210');
  });
}
