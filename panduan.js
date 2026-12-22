/* Do it - Panduan: tombol "Coba panduan" dan bingkai Mode latihan. Tidak membaca atau menulis data asli. */
(function () {
  var X = window.DoIt; if (!X) return;
  var OV = null, FR = null, ST = null, BUSY = false;
  function txt(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.text(); }); }
  function safe(s) { return s.replace(/<\/script/gi, '<\\/script'); }
  function assets() {
    if (window.__LAT_FILES) return Promise.resolve(window.__LAT_FILES);
    return Promise.all(['index.html', 'latihan-backend.js', 'latihan-steps.js'].map(txt)).then(function (a) {
      var doc = a[0], refs = [];
      doc.replace(/<link rel="stylesheet" href="([^"]+)">|<script src="([^"]+)"><\/script>/g, function (m, c, j) { refs.push({m: m, u: c || j, css: !!c}); return m; });
      return Promise.all(refs.map(function (r) { return /^https?:/.test(r.u) ? Promise.resolve(null) : txt(r.u); })).then(function (bodies) {
        refs.forEach(function (r, i) { var b = bodies[i]; if (b == null) return; doc = doc.replace(r.m, function () { return r.css ? '<style>\n' + b + '\n</style>' : '<script>\n' + safe(b) + '\n</script>'; }); });
        return {doc: doc, backend: a[1], steps: a[2]};
      });
    });
  }
  function build(F) {
    var head = '<meta http-equiv="Content-Security-Policy" content="connect-src data: blob:; form-action \'none\'">' +
      '<base href="' + location.href.split('#')[0].replace(/"/g, '') + '">' +
      '<script>window.__MODE=' + (document.documentElement.getAttribute('data-dark') === '1' ? '"dark"' : '"light"') + ';</script>' +
      '<script>window.__LAT=' + safe(JSON.stringify(ST)) + ';</script><script>' + safe(F.backend) + '</script>';
    var d = F.doc.replace(/<link rel="manifest"[^>]*>/, '').replace(/<head>/i, function () { return '<head>' + head; });
    var i = d.lastIndexOf('</body>');
    return d.slice(0, i) + '<script>' + safe(F.steps) + '</script>' + d.slice(i);
  }
  function load() {
    BUSY = true; OV.querySelector('.pd-wait').hidden = false;
    assets().then(function (F) {
      if (!OV) return;
      var n = document.createElement('iframe'); n.className = 'pd-fr'; n.title = 'Mode latihan'; n.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-downloads');
      n.srcdoc = build(F); if (FR) FR.remove(); FR = n; OV.querySelector('.pd-body').appendChild(n);
    }).catch(function () { if (OV) OV.querySelector('.pd-wait').textContent = 'Panduan belum bisa dimuat. Periksa koneksi lalu coba lagi.'; });
  }
  function panel(s) {
    var p = OV.querySelector('.pd-pn');
    p.querySelector('.pd-no').textContent = s.done ? 'Selesai' : 'Langkah ' + (s.i + 1) + ' dari ' + s.n;
    p.querySelector('h2').textContent = s.title;
    p.querySelector('.pd-tx').textContent = s.text;
    var a = p.querySelector('.pd-act'); a.hidden = !s.action; a.textContent = s.action || '';
    p.querySelector('.pd-bar i').style.width = Math.round((s.done ? 1 : s.i / s.n) * 100) + '%';
    p.querySelector('.pd-hl').hidden = !!s.done || !!s.action; p.querySelector('[data-pd=skip]').hidden = !!s.done;
  }
  function send(m) { if (FR && FR.contentWindow) FR.contentWindow.postMessage(Object.assign({pd: 1}, m), '*'); }
  function onMsg(ev) {
    if (!OV || !FR || ev.source !== FR.contentWindow || !ev.data || ev.data.pd !== 1) return;
    var m = ev.data;
    if (m.type === 'step') { BUSY = false; OV.querySelector('.pd-wait').hidden = true; ST.step = m.i; ST.mem = m.mem; panel(m); }
    else if (m.type === 'reload') { ST = m.state; load(); }
  }
  function close() { if (!OV) return; window.removeEventListener('message', onMsg); OV.remove(); OV = null; FR = null; ST = null; document.documentElement.classList.remove('pd-on'); }
  function open(mod) {
    if (OV) return;
    mod = mod || 'event'; ST = {mod: mod, user: 'Mukijo', offset: 0, step: 0, mem: {}, snap: null};
    OV = document.createElement('div'); OV.className = 'pd-ov'; OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true'); OV.setAttribute('aria-label', 'Mode latihan');
    OV.innerHTML = '<div class="pd-hd"><span><b>Mode latihan</b><small>Data contoh, tidak disimpan ke akunmu</small></span><button type="button" data-pd="x">Keluar</button></div>' +
      '<div class="pd-body"><div class="pd-wait">Menyiapkan data latihan…</div></div>' +
      '<div class="pd-pn" aria-live="polite"><div class="pd-bar"><i></i></div><div class="pd-ph"><span class="pd-no">Panduan</span><button type="button" data-pd="min" aria-expanded="true">Kecilkan</button></div>' +
      '<div class="pd-bd"><h2></h2><p class="pd-tx"></p><div class="pd-bt"><button type="button" class="pd-act" data-pd="act" hidden></button><button type="button" class="pd-hl" data-pd="hl">Tunjukkan tombolnya</button><button type="button" class="pd-sk" data-pd="skip">Isi otomatis</button><button type="button" class="pd-sk" data-pd="re">Ulang dari awal</button></div></div></div>';
    OV.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pd]'); if (!b) return; var a = b.dataset.pd;
      if (a === 'x') close();
      else if (a === 'min') { var m = OV.querySelector('.pd-pn').classList.toggle('min'); b.textContent = m ? 'Buka' : 'Kecilkan'; b.setAttribute('aria-expanded', String(!m)); }
      else if (a === 're') { ST = {mod: mod, user: 'Mukijo', offset: 0, step: 0, mem: {}, snap: null}; load(); }
      else if (!BUSY) send({type: a});
    });
    window.addEventListener('message', onMsg);
    document.body.appendChild(OV); document.documentElement.classList.add('pd-on'); load();
  }
  X.panduan = {open: open, close: close};
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pdopen]'); if (b) open(b.getAttribute('data-pdopen')); });
})();
