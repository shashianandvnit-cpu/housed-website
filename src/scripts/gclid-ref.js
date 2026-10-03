(function () {
  var K = 'housed_gclid', T = 'housed_clid_type', R = 'housed_ref', gclid = '', type = '', ref, s, q, j, P = ['gclid', 'gbraid', 'wbraid'];
  try { s = window.sessionStorage; } catch (e) { s = null; }
  try {
    q = new URLSearchParams(location.search);
    for (j = 0; j < 3 && !gclid; j++) { gclid = (q.get(P[j]) || '').replace(/[^\w-]/g, ''); type = gclid ? P[j] : ''; }
  } catch (e) { gclid = ''; }
  // Campaign attribution: utm_campaign and utm_term are kept for the tab session when present on landing.
  // Only letters, digits, space, _ - . and + survive, so the value cannot carry the | or = delimiters; 80 characters at most each, so lead_source (website|utm_campaign=...|utm_term=...) stays under the Worker's 200-character cap.
  if (s) try {
    ['utm_campaign', 'utm_term'].forEach(function (k) {
      var v = ((q && q.get(k)) || '').replace(/[^\w .+-]/g, '').trim().slice(0, 80);
      if (v) s.setItem('housed_' + k, v);
    });
  } catch (e) {}
  if (gclid) {
    var h = 2166136261, i, A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    for (i = 0; i < gclid.length; i++) h = Math.imul(h ^ gclid.charCodeAt(i), 16777619) >>> 0;
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
    for (ref = '', i = 0; i < 6; i++) ref += A[(h >>> (i * 5)) & 31];
    if (s) try { s.setItem(K, gclid); s.setItem(T, type); s.setItem(R, ref); } catch (e) {}
  } else if (s) {
    try { ref = s.getItem(R) || ''; } catch (e) { ref = ''; }
  }
  if (!ref) return;
  function tag() {
    var links = document.querySelectorAll('a[href*="wa.me/"]'), n, u, t;
    for (n = 0; n < links.length; n++) {
      try {
        u = new URL(links[n].href);
        if (u.hostname !== 'wa.me') continue;
        t = u.searchParams.get('text') || '';
        if (/Ref G-[A-Z0-9]{6}$/.test(t)) continue;
        u.searchParams.set('text', (t ? t + ' ' : '') + 'Ref G-' + ref);
        links[n].href = u.toString().replace(/\+/g, '%20');
      } catch (e) {}
    }
  }
  document.addEventListener('click', tag, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tag); else tag();
})();
