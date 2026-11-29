// 30 Nov 2026: at 360 to 363 px wide "Viman Nagar" ran 2 px past its button in the bottom bar of /, /contact and /faq.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync('src/styles/global.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('from 360 px the home bar sizes its two WhatsApp buttons by their labels, so the longer one gets more room', () => {
  assert.match(css, /@media \(min-width:360px\) and \(max-width:379\.98px\)\{\.cta-bar \.btn\[aria-label\^="WhatsApp"\]\{flex:1 1 auto\}\}/);
});
