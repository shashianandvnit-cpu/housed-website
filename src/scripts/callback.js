(function () {
  // "Request a callback": name and phone, posted to the existing lead endpoint. If it cannot be saved the visitor goes to WhatsApp with both filled in, so no enquiry is lost.
  function setup(f) {
    function el(n) { return f.querySelector('[data-' + n + ']'); }
    var name = el('name'), phone = el('phone'), trap = el('trap'), status = el('status'), wa = el('wa'), send = el('send');
    var property = f.getAttribute('data-property'), busy = false;
    function say(t) { status.textContent = t; }
    function bad(field, t) { field.setAttribute('aria-invalid', 'true'); field.focus(); say(t); }
    function toWhatsApp(n, p) {
      var r = (window.housedCode && window.housedCode()) || '';
      var t = 'Hi, I am ' + n + '. My number is ' + p + '. Please call me about ' + (property === 'Goodluck' ? 'Goodluck Girls PG' : 'Housed Infinity PG') + '.' + (r ? ' Ref ' + r : '');
      wa.href = 'https://wa.me/918000580800?text=' + encodeURIComponent(t);
      wa.hidden = false;
      say('Could not send. Continue on WhatsApp.');
      location.href = wa.href;
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      name.removeAttribute('aria-invalid');
      phone.removeAttribute('aria-invalid');
      var n = (name.value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
      var p = (phone.value || '').replace(/[\s\-().]/g, '').replace(/^(\+91|0091|91(?=0?\d{10}$))?0?/, ''); // "+91 098…", "(+91)…"
      if (!n) return bad(name, 'Enter your name.');
      if (!/^[6-9]\d{9}$/.test(p)) return bad(phone, 'Enter a 10-digit mobile number.');
      if (f.getAttribute('data-preview') === '1') return say('preview, not sent');
      if (trap.value) return toWhatsApp(n, p); // spam trap filled: nothing is posted, but the button is never dead
      var mark, store = null;
      try { store = window.localStorage; } catch (x) {}
      var a = (window.housedAttr && window.housedAttr()) || {}, source = 'website';
      if (a.utm_campaign) source += '|utm_campaign=' + a.utm_campaign;
      if (a.utm_term) source += '|utm_term=' + a.utm_term;
      var body = { name: n, phone: p, property: property, owner: 'Naresh', lead_type: 'Normal', move_in: '', lead_source: source, gclid: a.gclid || '', gbraid: a.gbraid || '', wbraid: a.wbraid || '', ctwa_clid: '' };
      var code = 0;
      for (var i = 0; i < p.length; i++) code = (code * 31 + p.charCodeAt(i)) | 0;
      mark = property + '|' + code + '|' + new Date().toDateString(); // once per PG per day; a code, not the number
      try { if (store && store.getItem('housed_cb') === mark) return say('We already have your number. We will call you back.'); } catch (x) {}
      if (!window.fetch) return toWhatsApp(n, p);
      busy = true;
      send.disabled = true;
      say('Sending…');
      var stop = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (stop) stop.abort(); }, 12000);
      function done() { clearTimeout(timer); busy = false; send.disabled = false; }
      fetch('https://api.housed.co.in/lead', { method: 'POST', credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: stop ? stop.signal : undefined })
        .then(function (res) {
          return res.json().catch(function () { return null; }).then(function (j) {
            done();
            if (res.status === 200 && j && j.ok) {
              try { store.setItem('housed_cb', mark); } catch (x) {}
              return say('Thanks. We will call you back.');
            }
            if (res.status === 400 && j && (j.error === 'phone' || j.error === 'name')) return bad(j.error === 'phone' ? phone : name, 'Check your ' + (j.error === 'phone' ? 'mobile number.' : 'name.'));
            toWhatsApp(n, p);
          });
        })
        .catch(function () { done(); toWhatsApp(n, p); });
    });
  }
  var forms = document.querySelectorAll('form[data-callback]'), i;
  for (i = 0; i < forms.length; i++) setup(forms[i]);
})();
