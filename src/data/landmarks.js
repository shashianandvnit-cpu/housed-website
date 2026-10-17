// The places each PG's commute card shows, in the order the card numbers them. lat and lng are the coordinates of the Google Maps place
// (the place URL's !3d/!4d pair, resolved 7 Oct 2026, City Vista 10 Oct 2026; fid is Google's place id). Two Kharadi pins come from OpenStreetMap
// instead (17 Oct 2026, the operator's correction; they carry `osm`, the OSM way, and no fid): Gera Commerzone, the building on Grant Road beside EON Free Zone Phase 2
// (OSM has no feature named Gera Commerzone; the pin is the centroid of the nearest commercial-scale building, way 1526464039, 76 m from the EON Phase 2 area; the earlier
// Google pin was in Vitthal Nagar, 3.1 km by road), and BNY at Prestige Alphatech, Ashoka Nagar (Nominatim, the Prestige Alphatech commercial area, way 1134553968).
// Kharadi (infinity): `min` and `km` are the drive minutes and distance in the CSV named by commuteMeta.csv.infinity (weekday 9 am Google Maps readings, midpoint of Google's
// range; for Gera Commerzone, ITPP and BNY the operator's Google Maps directions of 17 Oct 2026, with Gera's km from OSRM, see the CSV rows); each place names its row in
// `csv`, and `node scripts/commute-from-csv.mjs --write` copies the two numbers from that row. Nothing else supplies or adjusts a Kharadi number, except `minOverride` (see
// commuteMeta.overrides: EON IT Park, 6 min, DC15). The card is EON IT Park first (the Kharadi pages' headline place), then the nearest offices by CSV drive time and km,
// at most seven. Left off: Barclays (10 min, the farthest candidate), Global Business Hub (taken off by the operator on 17 Oct 2026) and AP4 Tech Park (not in the CSV).
// Goodluck: `km` is the road distance from the PG's pin and `osrmSec` the free-flow drive time in whole seconds from the OSRM driving router, both computed
// once by `node scripts/compute-commute.mjs --write` (not at every build); `min` is ceil(osrmSec / 60 x commuteMeta.trafficFactor).
export const commuteMeta = {
  trafficFactor: 1.6, // Goodluck only
  rounding: 'up to the whole minute', // Goodluck only
  csv: { infinity: 'src/data/sources/Infinity_nearby_offices_2026-10-17.csv' },
  // The one hand-set Kharadi number: the operator's decision overrides the CSV row (which says 8), and commute-from-csv.mjs keeps it.
  overrides: { 'eon-it-park': 'DC15 (operator decision, 10 Oct 2026): EON IT Park is 6 min everywhere; the CSV row says 8' },
  sources: {
    infinity: 'Google Maps, weekday 9 am, checked 9 Oct 2026, with Gera Commerzone, ITPP and BNY corrected on 17 Oct 2026 from the operator\'s Google Maps directions; EON IT Park is the operator figure (overrides)',
    goodluck: 'OSRM driving router (OpenStreetMap data), free-flow duration x trafficFactor, 7 Oct 2026',
  },
  // The line shown with drive times, per PG (the card, the FAQ answers, llms.txt and the ai files all read it through driveNote).
  notes: {
    infinity: 'Approximate drive times by car.',
    goodluck: 'Drive times are for typical daytime traffic.',
  },
};
export const commute = {
  infinity: {
    origin: { lat: 18.565598, lng: 73.945164, fid: '0x3bc2c345f8a20873:0xfb8985a584ac7c59' },
    places: [
      { id: 'eon-it-park', csv: 'EON IT Park', name: 'EON IT Park', lat: 18.5510613, lng: 73.9508552, fid: '0x3bc2c3c50999945d:0xf045ba636617a089', km: 2.3, min: 6, minOverride: 6 },
      { id: 'city-vista', csv: 'City Vista', name: 'City Vista', lat: 18.5613519, lng: 73.9448264, fid: '0x3bc2c390adb64e07:0x7a3379b70dfb3894', km: 1.5, min: 4 },
      { id: 'panchshil-business-hub', csv: 'Panchshil Business Hub', name: 'Panchshil Business Hub', lat: 18.5562366, lng: 73.9442003, fid: '0x3bc2c3f6ef7a3541:0x322a2b4241270dc8', km: 1.6, min: 4 },
      { id: 'bny', csv: 'BNY', name: 'BNY', long: 'BNY (Prestige Alphatech)', lat: 18.5562934, lng: 73.9385749, osm: 'way/1134553968', km: 1.4, min: 5 },
      { id: 'wtc-kharadi', csv: 'World Trade Center Pune', name: 'WTC Kharadi', long: 'World Trade Center (WTC) Kharadi', lat: 18.5522991, lng: 73.9480975, fid: '0x3bc2c3c4e6d47d57:0x1498d250fd70ddd8', km: 1.8, min: 5 },
      { id: 'itpp', csv: 'International Tech Park Pune (ITPP)', name: 'ITPP', lat: 18.5615918, lng: 73.9552464, fid: '0x3bc2c376ec6af44f:0xd3ee9968f2453572', km: 1.8, min: 5 },
      { id: 'gera-commerzone', csv: 'Gera Commerzone', name: 'Gera Commerzone', lat: 18.550665, lng: 73.956403, osm: 'way/1526464039', km: 2.8, min: 6 },
    ],
  },
  goodluck: {
    origin: { lat: 18.568389, lng: 73.909735, fid: '0x3bc2c15074484a9f:0x4cc0bcc0303bee4f' },
    places: [
      { id: 'symbiosis-law-school', name: 'Symbiosis Law School', lat: 18.5753371, lng: 73.9084427, fid: '0x3bc2c1342c81afc5:0xdb604c5136e9b23d', km: 1.3, osrmSec: 122, min: 4 },
      { id: 'symbiosis-scmc', name: 'Symbiosis Centre for Media and Communication', lat: 18.5659599, lng: 73.9076713, fid: '0x3bc2c1399c414ac7:0x50cfe7733d76d5f2', km: 0.7, osrmSec: 81, min: 3 },
      { id: 'poloroche-business-avenue', name: 'Poloroche Business Avenue', lat: 18.5751114, lng: 73.9070101, fid: '0x3bc2c10fedf507b5:0xb193a86f6a7a960d', km: 1.3, osrmSec: 124, min: 4 },
      { id: 'sky-one-corporate-park', name: 'Sky One Corporate Park', lat: 18.5755029, lng: 73.9029142, fid: '0x3bc2c15c22b80979:0x98aa4d6fe4d0ba97', km: 1.8, osrmSec: 183, min: 5 },
      { id: 'weikfield-it-citi-info-park', name: 'Weikfield IT Citi Info Park', lat: 18.5606939, lng: 73.9111814, fid: '0x3bc2c13f120b95d9:0xbfdde2f42e221a78', km: 1.8, osrmSec: 183, min: 5 },
      { id: 'solitaire-business-hub', name: 'Solitaire Business Hub', lat: 18.5630066, lng: 73.914696, fid: '0x3bc2c1a9d17181d1:0xa43b5ca862fdefd7', km: 1.2, osrmSec: 151, min: 5 },
      { id: 'panchshil-business-park-tower-b', name: 'Panchshil Business Park Tower B', lat: 18.5646307, lng: 73.9144107, fid: '0x3bc2c1988efbe595:0xcafad9c23028ed8a', km: 1.1, osrmSec: 143, min: 4 },
    ],
  },
};

const at = (key, id) => commute[key].places.find((p) => p.id === id);
/** "5 min" for a place on a PG's card. */
export const minutes = (key, id) => `${at(key, id).min} min`;
/** Google Maps directions from the PG's pin to the place; opens the Maps app on a phone. */
export const directionsUrl = (key, p) => {
  const o = commute[key].origin;
  return `https://www.google.com/maps/dir/?api=1&origin=${o.lat},${o.lng}&destination=${p.lat},${p.lng}&travelmode=driving`;
};
/** The Google Static Maps image for a PG's card: 600x300 at scale 2 (a 1200x600 image), the PG pin in teal (H), the places as numbered pins.
 *  The key comes from MAPS_STATIC_KEY at build time; without it there is no image (the card still lists every place). */
export const staticMapUrl = (key, apiKey) => {
  if (!apiKey) return '';
  const { origin, places } = commute[key];
  const q = [
    'size=600x300', 'scale=2', 'maptype=roadmap', 'language=en', 'region=IN',
    'style=feature:poi|visibility:off', 'style=feature:transit|visibility:off',
    `markers=${encodeURIComponent(`color:0x0E7C7B|size:mid|label:H|${origin.lat},${origin.lng}`)}`,
    ...places.map((p, i) => `markers=${encodeURIComponent(`color:0x1d1d1f|size:mid|label:${i + 1}|${p.lat},${p.lng}`)}`),
    `key=${encodeURIComponent(apiKey)}`,
  ];
  return `https://maps.googleapis.com/maps/api/staticmap?${q.join('&')}`;
};

/** A short fingerprint of the map as Google is asked for it (places, pins, style; not the key). It rides on the image URL and keys the edge cache,
 *  so changing a landmark or a pin colour gives a new URL instead of waiting out 30 days of cache. */
export const mapVersion = (key) => {
  let h = 0x811c9dc5;
  for (const ch of staticMapUrl(key, 'k')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
};

const joinAnd = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
/** One place of a PG, by id. */
export const placeOf = (key, id) => at(key, id);
/** "2.3 km" with one decimal, always. */
export const km = (p) => `${p.km.toFixed(1)} km`;
/** The line that goes wherever a PG's drive times are listed: Kharadi says "approximate, by car" (true for the CSV rows and the EON override alike), Goodluck keeps its own wording. */
export const driveNote = (key) => commuteMeta.notes[key];
/** Goodluck's line, kept for the Goodluck draft file that still imports it. Use driveNote(key) for anything new. */
export const DRIVE_NOTE = commuteMeta.notes.goodluck;
// In sentences a place goes by its `long` name where it has one (World Trade Center (WTC) Kharadi), so the abbreviation is introduced before it is used; the card rows keep the short name.
const said = (p) => p.long ?? p.name;
/** "EON IT Park 5 min, World Trade Center (WTC) Kharadi 3 min, ..." for the PG's whole list, in card order. */
export const faqDrive = (key, ids) => commute[key].places.filter((p) => !ids || ids.includes(p.id)).map((p) => `${said(p)} ${p.min} min`).join(', ');
/** "EON IT Park is 5 minutes away by drive, WTC Kharadi 3, ..." for the About paragraph. */
export const aboutDrive = (key) => {
  const [f, ...rest] = commute[key].places;
  return `${said(f)} is ${f.min} minutes away by drive, ${joinAnd(rest.map((p) => `${said(p)} ${p.min}`))}.`;
};

/** The Kharadi distance standard every Kharadi page, answer and FAQ uses (operator standard, 16 Oct 2026, reworded 17 Oct 2026): the EON figure, the offices within 2 km, then the
 *  offices that are given by minutes only. The figures are read from the commute data above, and the build stops if the data stops supporting "within 2 km".
 *  WTC is said in its long form so the abbreviation is introduced where it is first used (GE1); BNY goes by its long form, "BNY (Prestige Alphatech)". */
const NEAR_KHARADI = ['wtc-kharadi', 'city-vista', 'panchshil-business-hub'];
const FAR_KHARADI = ['itpp', 'bny', 'gera-commerzone'];
/** The Kharadi offices within 2 km, as { list: "WTC ..., City Vista and ...", lo, hi, range } (minutes by drive). */
export const kharadiNear = () => {
  const near = NEAR_KHARADI.map((id) => at('infinity', id));
  if (near.some((p) => p.km > 2)) throw new Error('kharadiNear: a named office is no longer within 2 km');
  const lo = Math.min(...near.map((p) => p.min)), hi = Math.max(...near.map((p) => p.min));
  return { list: joinAnd(near.map(said)), lo, hi, range: lo === hi ? `${lo} minutes` : `${lo} to ${hi} minutes` };
};
/** The offices given by minutes only, grouped by minutes, nearest group first: { sentence: "ITPP and BNY (Prestige Alphatech) are 5 minutes, and Gera Commerzone is 6 minutes.",
 *  byDrive: "By drive, ITPP and BNY (Prestige Alphatech) take 5 minutes and Gera Commerzone takes 6 minutes." } (the second wording is for a page's own paragraphs, so the three Kharadi pages do not share it, WB2). */
export const kharadiFar = () => {
  const far = FAR_KHARADI.map((id) => at('infinity', id));
  const mins = [...new Set(far.map((p) => p.min))].sort((x, y) => x - y);
  const groups = mins.map((m) => ({ m, g: far.filter((p) => p.min === m) }));
  const parts = groups.map(({ m, g }) => `${joinAnd(g.map(said))} ${g.length > 1 ? 'are' : 'is'} ${m} minutes`);
  const drive = groups.map(({ m, g }) => `${joinAnd(g.map(said))} ${g.length > 1 ? 'take' : 'takes'} ${m} minutes`);
  return { sentence: `${parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts.at(-1)}` : parts[0]}.`, byDrive: `By drive, ${joinAnd(drive)}.` };
};
export const kharadiDistance = () => {
  const { list, range } = kharadiNear();
  return `${at('infinity', 'eon-it-park').min} minutes by drive to EON IT Park. ${list} are within 2 km, ${range} by drive. ${kharadiFar().sentence}`;
};
