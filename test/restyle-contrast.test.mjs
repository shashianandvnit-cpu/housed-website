// Restyle A, Phase 3 (30 Nov): two text colour rules that made text unreadable. The browser check is design/restyle-a/gates_contrast.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync('src/styles/global.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('a link colour inside a page header never reaches the buttons', () => {
  const rules = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)].map((m) => m[1].trim());
  const bare = rules.flatMap((s) => s.split(',')).map((s) => s.trim()).filter((s) => /(^|\s)\.page-h p a$/.test(s));
  assert.deepEqual(bare, [], '.page-h p a also matches the .btn links in .cta-row and overrides their text colour');
});

test('the focus ring on the dark footer and in the photo viewer is the light colour', () => {
  const rule = css.match(/([^{}]*):focus-visible\{outline-color:var\(--on-band\)\}/g)?.join(' ') ?? '';
  for (const box of ['.foot', '.photo-viewer', '.dark']) assert.ok(rule.includes(`${box} :focus-visible`), `${box} has a light focus ring`);
});

test('on-band is the light ground colour in the light theme', () => {
  assert.match(css, /--on-band:#f7f1df;/);
  assert.match(css, /--ground:#f7f1df;/);
});

test('paragraphs in a dark prose section use the on-dark colour', () => {
  assert.match(css, /\.dark\.prose p\{[^}]*color:var\(--on-dark\)/);
  assert.ok(css.indexOf('.dark.prose p{') > css.indexOf('.prose p,.prose li{'), 'the dark rule comes after the light one');
});

test('outline buttons change on hover, as they did before the restyle', () => {
  assert.ok(!css.includes('.btn--ghost,.btn--ghost:hover{'), 'the resting rule also sets the hover look, so hover does nothing');
  assert.ok(css.indexOf('.btn--ghost:hover{background:var(--surface);color:var(--text)}') > css.indexOf('.btn--ghost{background:transparent;color:var(--text);border:1px solid'), 'a hover rule follows the resting rule');
  assert.match(css, /\.dark \.btn--ghost:hover\{background:rgba\(255,255,255,\.16\);color:var\(--on-band\)\}/); // .btn:hover would otherwise set the filled button's text colour
});

test('folded FAQ questions use the body font, as on /faq', () => {
  assert.match(css, /\.faq-list summary h3\{font-family:inherit;letter-spacing:normal;font-variant-numeric:normal\}/);
});

test('the rupee sign has a web font face of its own (Hanken Grotesk has no rupee)', () => {
  assert.match(css, /@font-face\{font-family:"Hanken Grotesk";src:url\(\/fonts\/manrope-rupee\.woff2\)[^}]*unicode-range:U\+20B9\}/);
});
