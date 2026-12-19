// 29 Nov 2026: items 2, 5, 6 and 7 together pushed the property photo down 53 to 118 px. These are the spacing rules that give the room back.
// The real check is a browser measurement of the photo's top against 7209e92 (see the build report); this only stops the rules being lost.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { page, css, PROPERTY } from './design29-build.mjs';

// 19 Dec 2026 release: the hero-meta row left with the desktop buttons; the side card replaces it (test/landing-first-screen.test.mjs).
test('photo: on both property pages the title block stays closed up', () => {
  for (const p of PROPERTY) {
    const c = css(p);
    assert.match(c, /\.top \.title\{[^}]*gap:6px/, p);
    assert.match(c, /\.top \.title \.rating a\{margin-block:-11px\}/, p);
  }
});
