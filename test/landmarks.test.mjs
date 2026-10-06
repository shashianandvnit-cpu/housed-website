// The commute data and the helpers that build the card's links and the Static Maps URL.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commute, commuteMeta, minutes, directionsUrl, staticMapUrl, mapVersion, km, faqDrive, aboutDrive, DRIVE_NOTE } from '../src/data/landmarks.js';

test('each PG has seven places, unique ids, real coordinates near Pune, a Google place id, a distance and a whole drive time of at least 1 minute', () => {
  for (const [key, { origin, places }] of Object.entries(commute)) {
    assert.equal(places.length, 7, key);
    assert.equal(new Set(places.map((p) => p.id)).size, 7, `${key} ids are unique`);
    assert.match(origin.fid, /^0x[0-9a-f]+:0x[0-9a-f]+$/);
    for (const p of [origin, ...places]) { assert.ok(p.lat > 18.4 && p.lat < 18.7 && p.lng > 73.7 && p.lng < 74.1, `${key} ${p.id ?? 'origin'} is near Pune`); }
    for (const p of places) {
      assert.match(p.fid, /^0x[0-9a-f]+:0x[0-9a-f]+$/, p.id);
      assert.ok(Number.isInteger(p.min) && p.min >= 1 && p.min <= 30, `${p.id} minutes ${p.min}`);
      assert.ok(Number.isInteger(p.osrmSec) && p.osrmSec > 30, `${p.id} keeps its OSRM free-flow seconds`);
      assert.ok(p.km > 0 && p.km < 10 && Math.round(p.km * 10) === p.km * 10, `${p.id} km ${p.km} has one decimal`);
    }
  }
});

test('the places are the ones the card names, in the order it numbers them', () => {
  assert.deepEqual(commute.infinity.places.map((p) => p.name), ['EON IT Park', 'WTC Kharadi', 'ITPP', 'Gera Commerzone', 'Panchshil Business Hub', 'BNY', 'AP4 Tech Park']);
  assert.deepEqual(commute.goodluck.places.map((p) => p.name), ['Symbiosis Law School', 'Symbiosis Centre for Media and Communication', 'Poloroche Business Avenue', 'Sky One Corporate Park', 'Weikfield IT Citi Info Park', 'Solitaire Business Hub', 'Panchshil Business Park Tower B']);
});

test('directions open Google Maps from the PG pin to the place by car', () => {
  const p = commute.infinity.places[0], u = new URL(directionsUrl('infinity', p));
  assert.equal(u.origin + u.pathname, 'https://www.google.com/maps/dir/');
  assert.equal(u.searchParams.get('origin'), '18.565598,73.945164');
  assert.equal(u.searchParams.get('destination'), `${p.lat},${p.lng}`);
  assert.equal(u.searchParams.get('travelmode'), 'driving');
});

test('the Static Maps URL: 600x300 at scale 2, the PG pin in teal, the places as numbered pins, the key from the argument, nothing without a key', () => {
  assert.equal(staticMapUrl('infinity', ''), '');
  assert.equal(staticMapUrl('infinity', undefined), '');
  const u = new URL(staticMapUrl('goodluck', 'K&1 2')), q = u.searchParams;
  assert.equal(u.origin + u.pathname, 'https://maps.googleapis.com/maps/api/staticmap');
  assert.equal(q.get('size'), '600x300'); assert.equal(q.get('scale'), '2'); assert.equal(q.get('key'), 'K&1 2');
  const markers = q.getAll('markers');
  assert.equal(markers.length, 8);
  assert.match(markers[0], /^color:0x0E7C7B\|size:mid\|label:H\|18\.568389,73\.909735$/);
  markers.slice(1).forEach((m, i) => assert.match(m, new RegExp(`^color:0x1d1d1f\\|size:mid\\|label:${i + 1}\\|`)));
  assert.ok(u.href.length < 8192, 'under the Static Maps URL limit');
});

test('copy helpers read the same data: minutes, km, the FAQ list and the About sentence', () => {
  assert.equal(minutes('infinity', 'eon-it-park'), `${commute.infinity.places[0].min} min`);
  assert.equal(km({ km: 2 }), '2.0 km');
  assert.equal(faqDrive('infinity', ['bny']), `BNY ${commute.infinity.places[5].min} min`);
  assert.match(aboutDrive('goodluck'), /^Symbiosis Law School is \d+ minutes away by drive, Symbiosis Centre for Media and Communication \d+, .* and Panchshil Business Park Tower B \d+\.$/);
  assert.equal(DRIVE_NOTE, 'Drive times are for typical daytime traffic.');
});

test('drive times: EON IT Park 6 and WTC Kharadi 5 are locked; the other twelve are the free-flow OSRM time x 1.6, rounded up; factor and source are in the file', () => {
  assert.equal(commuteMeta.trafficFactor, 1.6);
  assert.match(commuteMeta.source, /OSRM/); assert.match(commuteMeta.source, /locked operator values/);
  const places = Object.values(commute).flatMap((c) => c.places), locked = places.filter((p) => p.locked);
  assert.deepEqual(locked.map((p) => [p.id, p.min]), [['eon-it-park', 6], ['wtc-kharadi', 5]]);
  const others = places.filter((p) => !p.locked);
  assert.equal(others.length, 12);
  for (const p of others) {
    assert.ok(Number.isInteger(p.osrmSec) && p.osrmSec > 30, `${p.id} has its free-flow seconds`);
    assert.equal(p.min, Math.max(1, Math.ceil(Number(((p.osrmSec / 60) * commuteMeta.trafficFactor).toFixed(6)))), `${p.id}: ${p.osrmSec} s x 1.6 rounded up`);
    assert.ok(p.min >= Math.ceil(p.osrmSec / 60), `${p.id} is never below the free-flow time`);
  }
});

test('mapVersion is stable, differs per property, and changes when a place moves', () => {
  assert.equal(mapVersion('infinity'), mapVersion('infinity'));
  assert.notEqual(mapVersion('infinity'), mapVersion('goodluck'));
  assert.match(mapVersion('infinity'), /^[0-9a-z]{4,8}$/);
  const p = commute.infinity.places[0], lat = p.lat;
  const before = mapVersion('infinity');
  p.lat = lat + 0.001;
  try { assert.notEqual(mapVersion('infinity'), before); } finally { p.lat = lat; }
  assert.equal(mapVersion('infinity'), before);
});

test('landmark pins are near-black, the property pin is teal (no navy)', () => {
  const m = new URL(staticMapUrl('infinity', 'k')).searchParams.getAll('markers');
  assert.match(m[0], /^color:0x0E7C7B\|size:mid\|label:H\|/);
  for (const x of m.slice(1)) assert.match(x, /^color:0x1d1d1f\|/);
  assert.ok(!staticMapUrl('goodluck', 'k').includes('1f2d5c'));
});
