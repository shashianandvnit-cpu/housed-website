// 29 Nov 2026 audit item i: /contact says when calls are answered (corrections log, 24 Nov 2026: 9 am to 10 pm IST).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('/contact shows "Calls answered 9 am to 10 pm IST" once, directly under the phone number', () => {
  const h = fs.readFileSync('dist/contact.html', 'utf8');
  assert.equal(h.split('Calls answered 9 am to 10 pm IST').length - 1, 1);
  assert.match(h, /<p>Phone: <a href="tel:\+918000580800"[^>]*>[^<]+<\/a><\/p>\s*<p>Calls answered 9 am to 10 pm IST<\/p>/);
});
