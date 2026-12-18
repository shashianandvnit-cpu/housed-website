// The commute data and the helpers that build the card's links and the Static Maps URL.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commute, commuteMeta, placeOf, directionsUrl, staticMapUrl, mapVersion, km, dist, faqDrive, aboutDrive, driveNote, kharadiDistance } from '../src/data/landmarks.js';

test('each PG has its places (Goodluck seven, Kharadi eight since 18 Dec 2026), unique ids, real coordinates near Pune, a Google place id, a distance and a whole drive time of at least 1 minute', () => {
  for (const [key, { origin, places }] of Object.entries(commute)) {
    const n = key === 'infinity' ? 8 : 7;
    assert.equal(places.length, n, key);
    assert.equal(new Set(places.map((p) => p.id)).size, n, `${key} ids are unique`);
    assert.match(origin.fid, /^0x[0-9a-f]+:0x[0-9a-f]+$/);
    for (const p of [origin, ...places]) { assert.ok(p.lat > 18.4 && p.lat < 18.7 && p.lng > 73.7 && p.lng < 74.1, `${key} ${p.id ?? 'origin'} is near Pune`); }
    for (const p of places) {
      if (p.osm || p.src) { if (p.osm) assert.match(p.osm, /^(way|node)\/\d+$/, `${p.id} names its OpenStreetMap feature`); else assert.match(p.src, /operator/, `${p.id} says whose pin it is`); assert.ok(!('fid' in p), `${p.id} has no Google place id of its own`); }
      else assert.match(p.fid, /^0x[0-9a-f]+:0x[0-9a-f]+$/, p.id);
      assert.ok(Number.isInteger(p.min) && p.min >= 1 && p.min <= 30, `${p.id} minutes ${p.min}`);
      if (key === 'goodluck') assert.ok(Number.isInteger(p.osrmSec) && p.osrmSec > 30, `${p.id} keeps its OSRM free-flow seconds`);
      else assert.ok(p.csv, `${p.id} names the CSV row its numbers come from`);
      assert.ok(p.km > 0 && p.km < 10 && Math.round(p.km * 10) === p.km * 10, `${p.id} km ${p.km} has one decimal`);
    }
  }
});

test('the places are the ones the card names, in the order it numbers them', () => {
  assert.deepEqual(commute.infinity.places.map((p) => p.name), ['EON IT Park', 'City Vista', 'Panchshil Business Hub', 'BNY', 'WTC Kharadi', 'ITPP', 'Gera Commerzone', 'AP4 Tech Park']);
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

test('copy helpers read the same data: km, the FAQ list and the About sentence', () => {
  assert.equal(km({ km: 2 }), '2.0 km');
  assert.equal(faqDrive('infinity', ['gera-commerzone']), `Gera Commerzone ${dist(placeOf('infinity', 'gera-commerzone'))}`); // each figure with its mode since 18 Dec 2026
  assert.match(aboutDrive('goodluck'), /^Symbiosis Law School is 1\.2 km walk, Symbiosis Centre for Media and Communication 0\.9 km walk, .* and Panchshil Business Park Tower B 1\.0 km by road\.$/);
  assert.equal(driveNote('goodluck'), 'Shortest Google Maps distance from the PG, walking or by road.');
  assert.equal(driveNote('infinity'), 'Shortest Google Maps distance from the PG, walking or by road.');
});

test('Goodluck drive times: the free-flow OSRM time x 1.6, rounded up; factor and source are in the file (Kharadi comes from the CSV, see commute-csv.test.mjs)', () => {
  assert.equal(commuteMeta.trafficFactor, 1.6);
  assert.match(commuteMeta.sources.goodluck, /OSRM/);
  const places = commute.goodluck.places;
  assert.equal(places.length, 7);
  for (const p of places) {
    assert.ok(!p.locked, `${p.id} is not hand-set`);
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

test('kharadiDistance() is exactly the operator sentence of 17 Oct 2026, and the Kharadi pins the map draws are the ones in this file', () => {
  // 24 Oct 2026 (operator): the Infinity pages carry distances only, no travel time.
  assert.equal(kharadiDistance(), 'Near EON IT Park Phase 1 1.8 km, Phase 2 2.2 km by road. World Trade Center (WTC) Kharadi, City Vista and Panchshil Business Hub are within 2 km. ITPP 1.4 km by road, BNY (Prestige Alphatech) 1.5 km by road and Gera Commerzone 2.1 km walk.');
  // the /map function draws its pins from staticMapUrl(), which reads commute.infinity: every place, in card order, at its own lat and lng, and nothing else
  const markers = new URL(staticMapUrl('infinity', 'K')).searchParams.getAll('markers');
  const pinned = commute.infinity.places.filter((p) => !p.offMap); // AP4 Tech Park is on the card but has no pin until the map image is regenerated (landmarks.js, 18 Dec 2026)
  assert.equal(commute.infinity.places.length - pinned.length, 1);
  assert.equal(markers.length, 1 + pinned.length);
  pinned.forEach((p, i) => assert.ok(markers[i + 1].endsWith(`|${p.lat},${p.lng}`), `${p.id} pin`));
  assert.ok(!staticMapUrl('infinity', 'K').includes('18.5535698'), 'the Global Business Hub pin (18.5535698,73.9493916) is gone from the map');
  // the corrected pins: Gera Commerzone at the Google Maps place "Gera Commerzone Kharadi" (operator), BNY at Prestige Alphatech (OSM); the old Vitthal Nagar pin and the OSM building pin are gone
  assert.deepEqual([placeOf('infinity', 'gera-commerzone').lat, placeOf('infinity', 'gera-commerzone').lng], [18.5548527, 73.955664]);
  assert.deepEqual([placeOf('infinity', 'bny').lat, placeOf('infinity', 'bny').lng], [18.5562934, 73.9385749]);
  assert.ok(!staticMapUrl('infinity', 'K').includes('73.961224'), 'the old Gera pin (Vitthal Nagar) is gone from the map');
  assert.ok(!staticMapUrl('infinity', 'K').includes('18.550665'), 'the OpenStreetMap building pin for Gera is gone from the map');
});
