(function () {
  // The WhatsApp form: builds the wa.me link from the fields as they change, so a tap, a long-press or a middle-click all open WhatsApp
  // with the message ready, and the link's ping fires as for any other WhatsApp link. Nothing is sent to the site. Empty fields are
  // left out of the message and never stop the send. On load both date fields get min = today's date (the visitor's own clock), and a
  // date before it is left out of the message and the status line under the button says so. Without this script the button is the page's plain wa.me link and the fields have no min.
  var g = document.getElementById('wa-form'), a = document.getElementById('w-send');
  if (!g || !a) return;
  var name = document.getElementById('w-name'), prop = document.getElementById('w-prop'), move = document.getElementById('w-move'), visit = document.getElementById('w-visit');
  var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var now = new Date(), today = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  move.setAttribute('min', today);
  visit.setAttribute('min', today);
  function day(v) { var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ''); return p && M[p[2] - 1] && v >= today ? Number(p[3]) + ' ' + M[p[2] - 1] + ' ' + p[1] : ''; }
  function build() {
    var n = (name.value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60), m = day(move.value), v = day(visit.value), r = '';
    try { r = (window.housedCode && window.housedCode()) || (window.housedRef && window.housedRef()) || ''; } catch (e) {} // G-<code> for an ad click, else the page's O-W-<page> (both from gclid-ref.js)
    var t = (n ? 'Hi, I am ' + n + '.' : 'Hi.') + ' Interested in ' + prop.value + '.' + (m ? ' Move-in: ' + m + '.' : '') + (v ? ' Visit: ' + v + '.' : '') + (r ? ' Ref ' + r : '');
    a.href = 'https://wa.me/918000580800?text=' + encodeURIComponent(t);
  }
  if (typeof g.getAttribute === 'function' && g.getAttribute('data-preview') === '1') { // design preview: the form never opens WhatsApp
    a.addEventListener('click', function (e) { e.preventDefault(); var s = document.getElementById('w-status'); if (s) s.textContent = 'preview, not sent'; });
    return;
  }
  // A date before today is left out of the message; the status line says so (a screen reader hears it, aria-live).
  function warn() {
    var s = document.getElementById('w-status');
    if (!s) return;
    var past = [['move-in date', move.value], ['visit date', visit.value]].filter(function (d) { return /^\d{4}-\d\d-\d\d$/.test(d[1] || '') && d[1] < today; }).map(function (d) { return d[0]; });
    s.textContent = !past.length ? '' : 'The ' + past.join(' and the ') + (past.length > 1 ? ' are before today, so they are' : ' is before today, so it is') + ' left out of the message.';
  }
  g.addEventListener('change', warn);
  g.addEventListener('input', build);
  g.addEventListener('change', build);
  a.addEventListener('click', build);
  g.addEventListener('keydown', function (e) {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') { e.preventDefault(); a.click(); }
  });
})();
