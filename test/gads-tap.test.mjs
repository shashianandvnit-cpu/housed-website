// The tap-conversion listener in Base.astro: one conversion per link type per session; a desktop tel: tap fires nothing; a phone tel: tap fires once.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8');
const body = src.match(/const gadsTag = `([\s\S]*?)`;\n/)[1].replace('${GADS.tag}', 'AW-1').replace('${GADS.call}', 'AW-1/CALL').replace('${GADS.wa}', 'AW-1/WA');
function page({ coarse = false, ua = 'Mozilla/5.0 (Macintosh)', storage = true } = {}) {
  const sent = []; let handler; const store = {};
  const ctx = {
    document: { readyState: 'loading', addEventListener: (t, f) => { handler = f; }, createElement: () => ({}), head: { appendChild() {} } },
    navigator: { userAgent: ua }, matchMedia: () => ({ matches: coarse }), Date,
    sessionStorage: storage ? { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } : { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } },
  };
  ctx.window = ctx; ctx.addEventListener = () => {}; vm.createContext(ctx); vm.runInContext(body, ctx);
  const tap = (href) => { const a = { getAttribute: () => href }; handler({ target: { closest: () => a } }); };
  const conv = () => Array.from(ctx.dataLayer).filter((x) => x[0] === 'event').map((x) => x[2].send_to);
  return { tap, conv, sent };
}
test('WhatsApp: five taps on different links in one session send one conversion', () => {
  const p = page(); for (const h of ['https://wa.me/1', 'https://wa.me/1?text=a', 'https://wa.me/1?text=b', 'https://wa.me/1', 'https://wa.me/1']) p.tap(h);
  assert.deepEqual(p.conv(), ['AW-1/WA']);
});
test('phone: tel: taps send one call conversion, and a WhatsApp tap still sends its own', () => {
  const p = page({ coarse: true }); p.tap('tel:+918000580800'); p.tap('tel:+918000580800'); p.tap('https://wa.me/1'); p.tap('https://wa.me/1');
  assert.deepEqual(p.conv(), ['AW-1/CALL', 'AW-1/WA']);
});
test('desktop: a tel: tap sends nothing, and does not use up the once-per-session flag', () => {
  const p = page(); p.tap('tel:+918000580800'); p.tap('tel:+918000580800'); assert.deepEqual(p.conv(), []);
});
test('mobile user agent without a coarse pointer still counts as a phone', () => {
  const p = page({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17) Mobile' }); p.tap('tel:+918000580800'); assert.deepEqual(p.conv(), ['AW-1/CALL']);
});
test('sessionStorage blocked: falls back to memory, still once per link type', () => {
  const p = page({ coarse: true, storage: false }); p.tap('tel:1'); p.tap('tel:1'); p.tap('https://wa.me/1'); p.tap('https://wa.me/1');
  assert.deepEqual(p.conv(), ['AW-1/CALL', 'AW-1/WA']);
});
test('a non-link click sends nothing', () => {
  const p = page(); const before = p.conv().length; assert.equal(before, 0);
});
