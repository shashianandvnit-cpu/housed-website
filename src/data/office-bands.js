// HS-081 (Shashi 8 Dec 2026): /pg-near-offices-kharadi shows each office as a band, never an exact figure. The one page allowed to carry a travel time (CLAUDE.md copy rule).
// Readings: Google Maps driving route from the PG pin 18.565598, 73.945164, "Depart at 1:00 PM, Wed 9 Dec 2026", read 8 Dec 2026. km = the first route listed; lo and hi = Google's "typically" range.
// Deloitte, KPMG, Zensar and Nyati Plaza pins and the two "Block 1" addresses are their Google Maps listings ("Deloitte USI - Block 1", "KPMG Global Services Private Limited"), read the same day.
// These raw figures are never printed. Rows 1 to 7 are the places on the card's map, in pin order (their pins come from landmarks.js).
import { placeOf } from './landmarks.js';

const pin = (id) => { const p = placeOf('infinity', id); return { lat: p.lat, lng: p.lng }; };

export const officeRows = [
  { id: 'eon-it-park', name: 'EON IT Park', ...pin('eon-it-park'), km: 2.3, lo: 6, hi: 9 },
  { id: 'city-vista', name: 'City Vista', ...pin('city-vista'), km: 1.5, lo: 4, hi: 6 },
  { id: 'panchshil-business-hub', name: 'Panchshil Business Hub', ...pin('panchshil-business-hub'), km: 1.4, lo: 4, hi: 4 },
  { id: 'bny', name: 'BNY (Prestige Alphatech)', ...pin('bny'), km: 1.5, lo: 4, hi: 9 },
  { id: 'wtc-kharadi', name: 'World Trade Center (WTC) Kharadi', ...pin('wtc-kharadi'), km: 1.9, lo: 5, hi: 7 },
  { id: 'itpp', name: 'International Tech Park Pune (ITPP)', ...pin('itpp'), km: 1.8, lo: 5, hi: 8 },
  { id: 'gera-commerzone', name: 'Gera Commerzone', ...pin('gera-commerzone'), km: 2.6, lo: 6, hi: 12 },
  { id: 'deloitte', name: 'Deloitte USI, Block 1, ITPP', lat: 18.5598641, lng: 73.958476, km: 2.4, lo: 8, hi: 12 },
  { id: 'kpmg', name: 'KPMG Global Services, Block 1, ITPP', lat: 18.5595345, lng: 73.9580395, km: 2.5, lo: 8, hi: 12 },
  { id: 'zensar-knowledge-park', name: 'Zensar Knowledge Park', lat: 18.5481174, lng: 73.9425951, km: 3.1, lo: 7, hi: 12 },
  { id: 'nyati-plaza', name: 'Nyati Plaza', lat: 18.5491835, lng: 73.9371565, km: 2.8, lo: 6, hi: 12 },
];

/** Distance rounds up to 2, 3 or 5 km; the middle of the typical range rounds up to 5, 10 or 15 minutes. Anything farther stops the build. */
export const band = ({ km, lo, hi }) => {
  const d = [2, 3, 5].find((x) => km <= x), m = [5, 10, 15].find((x) => (lo + hi) / 2 <= x);
  if (!d || !m) throw new Error(`office-bands: no band for ${km} km, ${lo} to ${hi}`);
  return `within ${d} km and about ${m} minutes' drive`;
};

export const bandOf = (id) => band(officeRows.find((r) => r.id === id));
