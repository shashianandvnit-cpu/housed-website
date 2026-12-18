// The places each PG's commute card shows, in the order the card numbers them. lat and lng are the coordinates of the Google Maps place
// (the place URL's !3d/!4d pair, resolved 7 Oct 2026, City Vista 10 Oct 2026; fid is Google's place id). Two Kharadi pins carry no fid (17 Oct 2026, the operator's corrections):
// Gera Commerzone is the coordinates of the Google Maps place "Gera Commerzone Kharadi" as the operator confirmed them (`src`; the earlier Vitthal Nagar pin, and an OpenStreetMap
// building guess made the same day, were both wrong), and BNY is at Prestige Alphatech, Ashoka Nagar, from Nominatim (`osm`, the Prestige Alphatech commercial area, way 1134553968).
// Kharadi (infinity): `min` and `km` are the drive minutes and distance in the CSV named by commuteMeta.csv.infinity (weekday 9 am Google Maps readings, midpoint of Google's
// range; for Gera Commerzone, ITPP and BNY the operator's Google Maps readings of 17 Oct 2026, with Gera's km from OSRM to its pin, see the CSV rows); each place names its row in
// `csv`, and `node scripts/commute-from-csv.mjs --write` copies the two numbers from that row. Nothing else supplies or adjusts a Kharadi number, except `minOverride` (see
// commuteMeta.overrides: EON IT Park, 6 min, DC15). The card is EON IT Park first (the Kharadi pages' headline place), then the nearest offices by CSV drive time and km,
// eight since 18 Dec 2026 (the cap of seven is lifted for AP4 Tech Park, the 8th place). Left off: Barclays (10 min, the farthest candidate) and Global Business Hub (taken off by the operator on 17 Oct 2026).
// 18 Dec 2026 (Shashi): every km is the SHORTEST Google Maps distance from the PG pin to the place pin, walking or by road, read in the built-in browser; `mode` is 'walk' or 'road' and dist(p) shows it ("1.0 km walk", "1.4 km by road"; a tie is shown by road).
// The readings, with route names and the date, are in commuteMeta.csv.distances; `node scripts/commute-from-csv.mjs --write` copies km and mode from it (both PGs). EON IT Park stays at the operator's phase figures (30 Oct 2026), by road, until Shashi gives the two Maps places.
// Order (18 Dec 2026, Shashi): the Kharadi card and its map list the places closest first by the shown km (EON by its closest phase; ties keep the order of this array), see cardPlaces(). All 8 are pinned and the pin number is the row number. The array order itself feeds the copy (FAQ lists, About), which is unchanged.
// Goodluck: `km` is the road distance from the PG's pin and `osrmSec` the free-flow drive time in whole seconds from the OSRM driving router, both computed
// once by `node scripts/compute-commute.mjs --write` (not at every build); `min` is ceil(osrmSec / 60 x commuteMeta.trafficFactor).
export const commuteMeta = {
  trafficFactor: 1.6, // Goodluck only
  rounding: 'up to the whole minute', // Goodluck only
  csv: { infinity: 'src/data/sources/Infinity_nearby_offices_2026-10-17.csv', distances: 'src/data/sources/Distances_shortest_2026-12-18.csv' }, // infinity: drive minutes (`min`); distances: km and mode, both PGs
  // The one hand-set Kharadi number: the operator's decision overrides the CSV row (which says 8), and commute-from-csv.mjs keeps it.
  overrides: { 'eon-it-park': 'DC15 (operator decision, 10 Oct 2026): EON IT Park is 6 min everywhere; the CSV row says 8. Operator, 30 Oct 2026: EON IT Park distances are Phase 1 1.8 km and Phase 2 2.2 km (phases), not the CSV 2.3 km' },
  sources: {
    infinity: 'Google Maps, shortest of walking and driving from the PG pin, read 18 Dec 2026; drive minutes from the 9 Oct 2026 CSV with Gera Commerzone, ITPP and BNY corrected on 17 Oct 2026; EON IT Park is the operator figure (overrides)',
    goodluck: 'Google Maps, shortest of walking and driving from the PG pin, read 18 Dec 2026; OSRM free-flow duration x trafficFactor for `min`, 7 Oct 2026',
  },
  // The line shown with drive times, per PG (the card, the FAQ answers, llms.txt and the ai files all read it through driveNote).
  notes: {
    infinity: 'Shortest Google Maps distance from the PG, walking or by road.',
    goodluck: 'Shortest Google Maps distance from the PG, walking or by road.',
  },
};
export const commute = {
  infinity: {
    origin: { lat: 18.565598, lng: 73.945164, fid: '0x3bc2c345f8a20873:0xfb8985a584ac7c59' },
    places: [
      { id: 'eon-it-park', csv: 'EON IT Park', name: 'EON IT Park', lat: 18.5510613, lng: 73.9508552, fid: '0x3bc2c3c50999945d:0xf045ba636617a089', km: 2.3, min: 6, minOverride: 6, mode: 'road', phases: [{ label: 'Phase 1', km: 1.8 }, { label: 'Phase 2', km: 2.2 }] }, // operator, 30 Oct 2026: EON IT Park is Phase 1 at 1.8 km and Phase 2 at 2.2 km; `km` stays the CSV reading for the CSV check and is not shown
      { id: 'city-vista', csv: 'City Vista', name: 'City Vista', lat: 18.5613519, lng: 73.9448264, fid: '0x3bc2c390adb64e07:0x7a3379b70dfb3894', km: 0.7, min: 4, mode: 'walk' },
      { id: 'panchshil-business-hub', csv: 'Panchshil Business Hub', name: 'Panchshil Business Hub', lat: 18.5562366, lng: 73.9442003, fid: '0x3bc2c3f6ef7a3541:0x322a2b4241270dc8', km: 1.4, min: 4, mode: 'road' },
      { id: 'bny', csv: 'BNY', name: 'BNY', long: 'BNY (Prestige Alphatech)', lat: 18.5562934, lng: 73.9385749, osm: 'way/1134553968', km: 1.5, min: 5, mode: 'road' },
      { id: 'wtc-kharadi', csv: 'World Trade Center Pune', name: 'WTC Kharadi', long: 'World Trade Center (WTC) Kharadi', lat: 18.5522991, lng: 73.9480975, fid: '0x3bc2c3c4e6d47d57:0x1498d250fd70ddd8', km: 1.8, min: 5, mode: 'walk' },
      { id: 'itpp', csv: 'International Tech Park Pune (ITPP)', name: 'ITPP', lat: 18.5615918, lng: 73.9552464, fid: '0x3bc2c376ec6af44f:0xd3ee9968f2453572', km: 1.4, min: 5, mode: 'road' },
      { id: 'gera-commerzone', csv: 'Gera Commerzone', name: 'Gera Commerzone', lat: 18.5548527, lng: 73.955664, src: 'Google Maps place "Gera Commerzone Kharadi" (operator, 17 Oct 2026)', km: 2.1, min: 6, mode: 'walk' },
      { id: 'ap4-tech-park', csv: 'AP4 Tech Park', name: 'AP4 Tech Park', lat: 18.5699892, lng: 73.9527223, fid: '0x3bc2c3c7e02e3799:0xc1aa4e3df444023', km: 1.0, min: 8, mode: 'walk' },
    ],
  },
  goodluck: {
    origin: { lat: 18.568389, lng: 73.909735, fid: '0x3bc2c15074484a9f:0x4cc0bcc0303bee4f' },
    places: [
      { id: 'symbiosis-law-school', name: 'Symbiosis Law School', lat: 18.5753371, lng: 73.9084427, fid: '0x3bc2c1342c81afc5:0xdb604c5136e9b23d', km: 1.2, osrmSec: 122, min: 4, mode: 'walk' },
      { id: 'symbiosis-scmc', name: 'Symbiosis Centre for Media and Communication', lat: 18.5659599, lng: 73.9076713, fid: '0x3bc2c1399c414ac7:0x50cfe7733d76d5f2', km: 0.9, osrmSec: 81, min: 3, mode: 'walk' },
      { id: 'poloroche-business-avenue', name: 'Poloroche Business Avenue', lat: 18.5751114, lng: 73.9070101, fid: '0x3bc2c10fedf507b5:0xb193a86f6a7a960d', km: 1.1, osrmSec: 124, min: 4, mode: 'walk' },
      { id: 'sky-one-corporate-park', name: 'Sky One Corporate Park', lat: 18.5755029, lng: 73.9029142, fid: '0x3bc2c15c22b80979:0x98aa4d6fe4d0ba97', km: 1.6, osrmSec: 183, min: 5, mode: 'walk' },
      { id: 'weikfield-it-citi-info-park', name: 'Weikfield IT Citi Info Park', lat: 18.5606939, lng: 73.9111814, fid: '0x3bc2c13f120b95d9:0xbfdde2f42e221a78', km: 1.7, osrmSec: 183, min: 5, mode: 'road' },
      { id: 'solitaire-business-hub', name: 'Solitaire Business Hub', lat: 18.5630066, lng: 73.914696, fid: '0x3bc2c1a9d17181d1:0xa43b5ca862fdefd7', km: 1.2, osrmSec: 151, min: 5, mode: 'walk' },
      { id: 'panchshil-business-park-tower-b', name: 'Panchshil Business Park Tower B', lat: 18.5646307, lng: 73.9144107, fid: '0x3bc2c1988efbe595:0xcafad9c23028ed8a', km: 1.0, osrmSec: 143, min: 4, mode: 'road' },
    ],
  },
};

/** The places in the order the card numbers them and the map pins them (pin number = row number). Kharadi: closest first by the shown km, EON by its closest phase, a stable sort so ties keep the array order; Goodluck keeps the array order. */
const closestKm = (p) => (p.phases ? Math.min(...p.phases.map((x) => x.km)) : p.km);
export const cardPlaces = (key) => (key === 'infinity' ? [...commute[key].places].sort((a, b) => closestKm(a) - closestKm(b)) : commute[key].places);
const at = (key, id) => commute[key].places.find((p) => p.id === id);
/** Google Maps directions from the PG's pin to the place; opens the Maps app on a phone. */
export const directionsUrl = (key, p) => {
  const o = commute[key].origin;
  return `https://www.google.com/maps/dir/?api=1&origin=${o.lat},${o.lng}&destination=${p.lat},${p.lng}&travelmode=driving`;
};
/** The Google Static Maps image for a PG's card: 600x300 at scale 2 (a 1200x600 image), the PG pin in teal (H), the places as numbered pins.
 *  The key comes from MAPS_STATIC_KEY at build time; without it there is no image (the card still lists every place). */
export const staticMapUrl = (key, apiKey) => {
  if (!apiKey) return '';
  const { origin } = commute[key];
  const places = cardPlaces(key);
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

/** Places a page names in its text that are not on the map (the map is the eight places above; a new pin would need a new map image, a paid Static Maps call).
 *  Zensar Knowledge Park: 3.1 km by road, Google Maps, measured by Claude in Chrome on 3 Dec 2026 from the PG pin 18.565598, 73.945164 (report chrome_zensar_distance_2026-12-03.md, HS-055). Km only. */
export const extraPlaces = {
  infinity: [{ id: 'zensar-knowledge-park', name: 'Zensar Knowledge Park', km: 3.1, src: 'Google Maps, measured by Claude in Chrome on 3 Dec 2026 from 18.565598, 73.945164 (chrome_zensar_distance_2026-12-03.md)' }],
};

const joinAnd = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
/** The places of a PG, nearest first, as one sentence tail: "BNY (Prestige Alphatech) 1.4 km, City Vista 1.5 km, A and B 1.8 km each, ...". Distances in km by road; an entry with phases (EON IT Park) is split into its phases;
. `ids` picks the places (default all); equal distances keep their alphabetical order. Built from the commute data, so it cannot disagree with the card (AI-62, 15 Nov 2026). */
export const nearestFirst = (key, ids) => joinAnd(commute[key].places.filter((p) => !ids || ids.includes(p.id))
  .flatMap((p) => (p.phases ? p.phases.map((x) => ({ label: `${p.name} ${x.label}`, km: x.km, mode: 'road' })) : [{ label: p.long ?? p.name, km: p.km, mode: p.mode }]))
  .sort((a, b) => a.km - b.km || a.label.localeCompare(b.label))
  .map((r) => `${r.label} ${r.km.toFixed(1)} km ${modeOf(r)}`));
/** "walk" or "by road": the mode word that follows a figure. A walking figure is never called "by road" (18 Dec 2026). */
const modeOf = (p) => (p.mode === 'walk' ? 'walk' : 'by road');
/** One place of a PG, by id. */
export const placeOf = (key, id) => at(key, id);
/** "2.3 km" with one decimal, always. A place with phases (EON IT Park) reads "Phase 1 1.8 km, Phase 2 2.2 km". */
export const dist = (p) => `${km(p)} ${modeOf(p)}`; // "1.0 km walk" or "1.4 km by road"; EON's phases are by road
export const km = (p) => (p.phases ? p.phases.map((x) => `${x.label} ${x.km.toFixed(1)} km`).join(', ') : `${p.km.toFixed(1)} km`);
/** The named offices for a title, meta description or heading, nearest first, km only: "BNY 1.4 km, WTC Kharadi 1.8 km, ITPP 1.8 km, EON IT Park Phase 1 1.8 km, Gera Commerzone 2.1 km, EON IT Park Phase 2 2.2 km".
 *  `ids` picks places (default: the six the operator named on 30 Oct 2026); an EON IT Park entry is split into its phases. */
export const officesNamed = (ids = ['bny', 'wtc-kharadi', 'itpp', 'eon-it-park', 'gera-commerzone'], { firstPhaseOnly = false, longIds = [] } = {}) => commute.infinity.places
  .filter((p) => ids.includes(p.id))
  .flatMap((p) => (p.phases ? (firstPhaseOnly ? p.phases.slice(0, 1) : p.phases).map((x) => ({ label: `${p.name} ${x.label}`, km: x.km, mode: 'road' })) : [{ label: longIds.includes(p.id) ? (p.long ?? p.name) : p.name, km: p.km, mode: p.mode }]))
  .sort((a, b) => a.km - b.km)
  .map((x) => `${x.label} ${x.km.toFixed(1)} km ${modeOf(x)}`).join(', ');
/** EON IT Park in a sentence: "EON IT Park Phase 1 1.8 km, Phase 2 2.2 km". */
export const eonKm = () => `${placeOf('infinity', 'eon-it-park').name} ${km(placeOf('infinity', 'eon-it-park'))}`;
/** EON IT Park as a full clause: "EON IT Park Phase 1 is 1.8 km and Phase 2 is 2.2 km by road" (tail: " from the PG"). */
export const eonIs = (tail = '') => {
  const p = placeOf('infinity', 'eon-it-park');
  return `${p.name} ${p.phases.map((x) => `${x.label} is ${x.km.toFixed(1)} km`).join(' and ')} by road${tail}`;
};
/** The line that goes wherever a PG's drive times are listed: Kharadi says "approximate, by car" (true for the CSV rows and the EON override alike), Goodluck keeps its own wording. */
export const driveNote = (key) => commuteMeta.notes[key];
/** Goodluck's line, kept for the Goodluck draft file that still imports it. Use driveNote(key) for anything new. */
export const DRIVE_NOTE = commuteMeta.notes.goodluck;
// In sentences a place goes by its `long` name where it has one (World Trade Center (WTC) Kharadi), so the abbreviation is introduced before it is used; the card rows keep the short name.
const said = (p) => p.long ?? p.name;
/** "Symbiosis Law School 1.3 km, Symbiosis Centre for Media and Communication 0.7 km, ..." for the PG's list (or the named places), in card order. Kilometres by road; no travel time anywhere (operator, 26 Oct 2026). */
export const faqDrive = (key, ids) => commute[key].places.filter((p) => !ids || ids.includes(p.id)).map((p) => `${said(p)} ${dist(p)}`).join(', ');
/** "Symbiosis Law School is 1.3 km away by road, the Symbiosis Centre ... 0.7 km, ..." for the About paragraph. */
export const aboutDrive = (key) => {
  const [f, ...rest] = commute[key].places;
  return `${f.phases ? eonIs() : `${said(f)} is ${dist(f)}`}, ${joinAnd(rest.map((p) => `${said(p)} ${dist(p)}`))}.`;
};

/** The Kharadi distance standard every Kharadi page, answer and FAQ uses (operator standard, 16 Oct 2026, reworded 17 Oct 2026): the EON figure, the offices within 2 km, then the
 *  farther offices, given in km. The figures are read from the commute data above, and the build stops if the data stops supporting "within 2 km".
 *  WTC is said in its long form so the abbreviation is introduced where it is first used (GE1); BNY goes by its long form, "BNY (Prestige Alphatech)". */
const NEAR_KHARADI = ['wtc-kharadi', 'city-vista', 'panchshil-business-hub'];
const FAR_KHARADI = ['itpp', 'bny', 'gera-commerzone'];
/** The Kharadi offices within 2 km, as { list: "WTC ..., City Vista and ..." }. No travel time: the Infinity pages carry distances only (operator, 24 Oct 2026). */
export const kharadiNear = () => {
  const near = NEAR_KHARADI.map((id) => at('infinity', id));
  if (near.some((p) => p.km > 2)) throw new Error('kharadiNear: a named office is no longer within 2 km');
  return { list: joinAnd(near.map(said)) };
};
/** The three farther offices, in kilometres by road: { sentence: "ITPP 1.8 km, BNY (Prestige Alphatech) 1.4 km and Gera Commerzone 2.1 km by road.", byRoad: "By road from the PG, ..." }
 *  (the second wording is for a page's own paragraphs, so the three Kharadi pages do not share it, WB2). No travel time anywhere (operator, 20 Nov 2026). */
export const kharadiFar = () => {
  const far = FAR_KHARADI.map((id) => at('infinity', id));
  const one = (p) => `${said(p)} ${dist(p)}`;
  return { sentence: `${joinAnd(far.map(one))}.`, byRoad: `From the PG, ${joinAnd(far.map(one))}.` };
};
export const kharadiDistance = () => {
  const { list } = kharadiNear();
  return `Near ${eonKm()} by road. ${list} are within 2 km. ${kharadiFar().sentence}`;
};
