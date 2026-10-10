// DRAFT for the operator's decision (branch goodluck-1, 8 Oct 2026). DATA ONLY: nothing imports this file and nothing is changed on any Google account. It is the plan for a
// structural pass on the Goodluck Girls PG - Viman Nagar Branch Business Profile, drawn from the 8 Oct logged-out read of the profile and the nine named competitors plus the
// other top-3 listings (BU/reports/goodluck_competitor_profiles_2026-10-08.md) and the 7 Oct rank read (competitor_ranks_viman_2026-10-07.md).
// Prices and drive times are READ from offers.js and landmarks.js. A service is named as the query it should answer, as typed in the rank read.
import { offers } from '../../offers.js';
import { placeOf, DRIVE_NOTE } from '../../landmarks.js';

const row = (k) => offers.goodluck.rows.find((r) => r.k === k).v;
const triple = row('Triple sharing'), dbl = row('Double from'), single = row('Single from');
const scmc = placeOf('goodluck', 'symbiosis-scmc'), law = placeOf('goodluck', 'symbiosis-law-school');
const RENT_INCLUDES = 'Breakfast and dinner (pure veg, cooked in our own kitchen), WiFi and daily housekeeping are included; electricity is on actuals.';

export const gbpGoodluckPass = {
  profile: 'Goodluck Girls PG - Viman Nagar Branch',
  read: {
    when: '2026-10-08, logged out (Maps limited view)',
    seen: { category: "Girls' hostel", rating: 4.6, hours: 'none shown', website: 'housed.co.in/girls-pg-in-viman-nagar with utm tags', whatsapp: 'link present', attributes: ['Identifies as women-owned'], latestOwnerPost: '2026-08-08' },
    notSeenFromHere: ['secondary categories', 'services and products', 'description text', 'photo count and categories', 'review count and velocity', 'Q&A'],
  },
  // 1. Categories. The primary matches the audience and is the same as the two girls-hostel profiles ranking 1 and 2 for `girls pg in viman nagar`. Secondary categories are not visible logged out, so
  //    this lists only categories observed on competitor profiles; the operator confirms which exist in the profile editor and which are already set.
  categories: {
    primary: { keep: "Girls' hostel", reason: "Goodluck is girls-only; 16 of the 34 top-3 slots across the twelve queries are 'Girls' hostel' (Goyal's, Agrawal Stay), 13 are 'Boys' hostel', 4 'Student dormitory'." },
    secondaryToCheck: [
      { name: 'Student dormitory', observed: 'on 4 of 34 top-3 slots (Kesari Luxury PG, Goswami Girls Pg)', fits: 'Symbiosis students stay here' },
      { name: 'Hostel', observed: 'not seen on the profiles read', fits: 'generic; confirm it exists in the editor', onlyIfAvailable: true },
    ],
    doNotAdd: 'Boys\' hostel (the PG is 100% female).',
  },
  // 2. Services: one per query, named as the query, priced from offers.js. Each description is under 300 characters and states only published facts.
  //    The Phoenix and airport services carry no drive time because landmarks.js has no such place yet (see needs).
  services: [
    { name: 'PG in Viman Nagar', price: triple, priceNote: 'from, per month', desc: `Girls-only PG at Ganga Nebula, Mhada Colony, Viman Nagar. Triple sharing ${triple}, Double from ${dbl}, Single from ${single} a month. ${RENT_INCLUDES}` },
    { name: 'Girls PG in Viman Nagar', price: triple, priceNote: 'from, per month', desc: `100% female, no males, no co-ed. Biometric entry, boom barrier, 24/7 CCTV and a guard on duty. ${RENT_INCLUDES}` },
    { name: 'Ladies PG Viman Nagar', price: triple, priceNote: 'from, per month', desc: `Ladies PG for working women and Symbiosis students. Visitors, including family, are received in the common area only. ${RENT_INCLUDES}` },
    { name: 'Working Women PG Viman Nagar', price: triple, priceNote: 'from, per month', desc: `For working women: breakfast and dinner included, WiFi 100 Mbps, daily housekeeping. Triple sharing ${triple}, Double from ${dbl}, Single from ${single}. Electricity on actuals.` },
    { name: 'PG near Symbiosis Viman Nagar', price: triple, priceNote: 'from, per month', desc: `By drive: Symbiosis Centre for Media and Communication ${scmc.min} min, Symbiosis Law School ${law.min} min. ${DRIVE_NOTE} ${RENT_INCLUDES}` },
    { name: 'PG near Symbiosis Law School', price: triple, priceNote: 'from, per month', desc: `Symbiosis Law School is ${law.min} min away by drive. ${DRIVE_NOTE} Girls only; breakfast and dinner included.` },
    { name: 'Veg PG Viman Nagar', price: triple, priceNote: 'from, per month', desc: 'Pure veg, cooked in our own kitchen, with Jain options. Breakfast 7:30 to 9:00 am and dinner 7:30 to 9:30 pm are included in the rent.' },
    { name: 'AC PG Viman Nagar', price: triple, priceNote: 'from, per month, without AC', desc: `AC is available on request at an extra charge. The prices shown (Triple sharing ${triple}, Double from ${dbl}, Single from ${single}) are without AC. Meals, WiFi and daily housekeeping included.` },
    { name: 'Single Room PG Viman Nagar', price: single, priceNote: 'from, per month', desc: `Single room from ${single} a month. Breakfast and dinner, WiFi and daily housekeeping included; electricity on actuals.` },
    { name: 'PG near Phoenix Mall Viman Nagar', price: triple, priceNote: 'from, per month', desc: `Girls-only PG in Viman Nagar. ${RENT_INCLUDES}`, needs: "No drive time to Phoenix Marketcity on the site yet: add the place to landmarks.js with scripts/compute-commute.mjs, then add 'N min by drive' here." },
    { name: 'PG near Pune Airport', price: triple, priceNote: 'from, per month', desc: `Girls-only PG in Viman Nagar. ${RENT_INCLUDES}`, needs: "No drive time to Pune Airport on the site yet (the airport is where Goodluck is not in the top 20 on any point): add it to landmarks.js first; do not state a time before." },
    { name: 'Female PG Viman Nagar', price: triple, priceNote: 'from, per month', desc: `Women only: residents are 100% female. ${RENT_INCLUDES}` },
  ],
  // 3. Hours. 20 of the 34 top-3 slots show opening hours; Goodluck shows none. Which hours are true is the operator's call.
  hours: {
    gap: '20 of 34 top-3 slots show hours (Goyal\'s PG and others: "Open 24 hours"); Goodluck shows none',
    operatorDecides: ['24 hours, only if the front desk or warden answers visitors and calls all day and night (a guard is on duty 24 hours)', 'visit and reception hours, as the real hours for enquiries and visits'],
  },
  // 4. Attributes: set only what is true. The profile shows 'Identifies as women-owned'. Wheelchair and hearing-loop attributes appear on several competitors but nothing on the site says Goodluck has them, so they are not proposed.
  attributes: { alreadyShown: ['Identifies as women-owned'], proposeIfTrue: ['Free Wi-Fi (the site says 100 Mbps WiFi)'], doNotClaim: ['wheelchair-accessible entrance, car park, seating or toilet', 'LGBTQ+ friendly', 'assistive hearing loop'] },
  // 5. Posts. Newest visible owner post: 8 Aug 2026. One competitor (SMART LIVING PG) had a post 15 hours old at the read. A 3 to 16 Oct schedule with captions and photos already exists
  //    (mktg/gbp_posts_2026-10/schedule.md); the profile still shows the August post, so either it was not published or the limited view does not show a newer one.
  posts: { newestVisible: '2026-08-08', cadence: 'weekly, one post per query theme in rotation', themes: ['veg meals and Jain options', 'working women: tech parks within 4 to 5 min', 'Symbiosis: 3 and 4 min', 'AC: Triple sharing covers AC', 'single room from ' + single, 'security and visitors'], source: 'mktg/gbp_posts_2026-10/schedule.md' },
  // 6. Not changed: the business name stays the real-world name (some competitors put search phrases in the name; that is outside Google's guidelines and is not proposed), the website link and its utm tags, the phone number.
  keep: ['name', 'website link and utm tags', 'phone +91 80005 80800', 'the description already live'],
  // 7. Needs a signed-in read before it is acted on.
  signedInChecks: ['secondary categories already set', 'whether a Services list already exists and its text', 'photo count and categories', 'review count in the last 90 days and replies', 'Q&A questions waiting for an answer'],
};
