(function () {
  // Ad attribution for the WhatsApp links and form. One record per browser, in localStorage, kept for
  // 30 days from the ad click: the click id (first of gclid, gbraid, wbraid), its type, the 6-character ref that is
  // appended to WhatsApp links, and utm_campaign / utm_term. The click counter reads the id through window.housedAttr() and the WhatsApp form reads the ref through window.housedRef().
  var K = 'housed_gclid', T = 'housed_clid_type', R = 'housed_ref', C = 'housed_utm_campaign', M = 'housed_utm_term', X = 'housed_exp';
  var TTL = 30 * 24 * 60 * 60 * 1000, P = ['gclid', 'gbraid', 'wbraid'], now = Date.now();
  var s, q, j, id = '', type = '', ref = '', campaign = '', term = '';
  try { s = window.localStorage; s.getItem(X); } catch (e) { s = null; }
  function get(k) { try { return (s && s.getItem(k)) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { if (v) s.setItem(k, v); else s.removeItem(k); } catch (e) {} }
  function live() { return Number(get(X)) > Date.now(); }
  // utm values: only letters, digits, space, _ - . and + survive, so they cannot carry the | or = delimiters of
  // lead_source; 80 characters at most each, so lead_source stays under the Worker's 200-character cap.
  function clean(v) { return (v || '').replace(/[^\w .+-]/g, '').trim().slice(0, 80); }
  function hash(v) {
    var h = 2166136261, i, out = '', A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    for (i = 0; i < v.length; i++) h = Math.imul(h ^ v.charCodeAt(i), 16777619) >>> 0;
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
    for (i = 0; i < 6; i++) out += A[(h >>> (i * 5)) & 31];
    return out;
  }
  if (s && !live()) [K, T, R, C, M, X].forEach(function (k) { put(k, ''); });
  try {
    q = new URLSearchParams(location.search);
    for (j = 0; j < 3 && !id; j++) { id = (q.get(P[j]) || '').replace(/[^\w-]/g, ''); type = id ? P[j] : ''; }
    campaign = clean(q.get('utm_campaign')); term = clean(q.get('utm_term'));
  } catch (e) { id = ''; type = ''; }
  if (id) {
    // A new click replaces the whole record, campaign values included, and starts its own 30 days.
    // The same id again (a reload or a bookmark of the landing URL) changes nothing, so the 30 days run from the click.
    ref = hash(id);
    if (get(K) !== id) { put(K, id); put(T, type); put(R, ref); put(C, campaign); put(M, term); put(X, String(now + TTL)); }
    if (get(K) !== id) s = null; // storage refused the write: serve this page from memory
  } else {
    // A tagged landing without a click id: ignored while a click id is stored (its campaign values belong to that
    // click); otherwise the pair is replaced as a unit and gets its own 30 days.
    if ((campaign || term) && !get(K)) { put(C, campaign); put(M, term); put(X, String(now + TTL)); }
    ref = get(R);
  }
  window.housedAttr = function () {
    var o = { gclid: '', gbraid: '', wbraid: '', utm_campaign: '', utm_term: '' }, t = s ? get(T) : type;
    if (s && !live()) return o;
    if (t === 'gclid' || t === 'gbraid' || t === 'wbraid') o[t] = s ? get(K) : id;
    o.utm_campaign = s ? get(C) : campaign;
    o.utm_term = s ? get(M) : term;
    return o;
  };
  window.housedRef = function () { return ref && !(s && !live()) ? 'G-' + ref : ''; };
  // U2 organic attribution (15 Nov 2026): a visit with no ad click tags WhatsApp links with the page's organic code,
  // "Ref O-W-<page>" (home for /), so the Air and Magnet can credit the lead to the page. Ads keep "Ref G-<ref>".
  var page = (location.pathname.replace(/^\/+|\/+$/g, '') || 'home').toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 40);
  var code = ref ? 'G-' + ref : 'O-W-' + page;
  // The enquiry form asks for the same code at the moment of the tap (a stored click can expire while the page is open): the G- code while a click is stored, else this page's organic code.
  window.housedCode = function () { return window.housedRef() || 'O-W-' + page; };
  // The click counter links carry the stored click id too: ping=".../c?k=wa&p=home" becomes ".../c?k=wa&p=home&cid=<id>".
  function pings() {
    var a = window.housedAttr(), cid = a.gclid || a.gbraid || a.wbraid, links = document.querySelectorAll('a[ping]'), n, u;
    if (!cid) return;
    for (n = 0; n < links.length; n++) {
      try {
        u = new URL(links[n].getAttribute('ping'));
        if (u.hostname !== 'api.housed.co.in') continue;
        u.searchParams.set('cid', cid);
        links[n].setAttribute('ping', u.toString());
      } catch (e) {}
    }
  }
  function tag() {
    pings();
    var links = document.querySelectorAll('a[href*="wa.me/"]'), n, u, t;
    for (n = 0; n < links.length; n++) {
      try {
        u = new URL(links[n].href);
        if (u.hostname !== 'wa.me') continue;
        t = u.searchParams.get('text') || '';
        if (/Ref (G-[A-Z0-9]{6}|O-[A-Z]+-?[a-z0-9-]*)$/.test(t)) continue;
        u.searchParams.set('text', (t ? t + ' ' : '') + 'Ref ' + code);
        links[n].href = u.toString().replace(/\+/g, '%20');
      } catch (e) {}
    }
  }
  document.addEventListener('click', tag, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tag); else tag();
})();
