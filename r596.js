if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['r596'] = '5.9.6';
/* Do it v5.9.6 - Landing masuk (pilih akun, geser ke atas), Beranda pribadi sesuai akun, header 3 ikon, nominal tersamar saat masuk.
   Akun tersimpan di perangkat: localStorage 'kk.accts' (alamat server + kunci, sama seperti 'kk.cfg'). Data dan sinkron tidak diubah. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.S) return;
  var S = X.S, lsGet = X.lsGet, lsSet = X.lsSet, DB = X.DB;
  var WM = '<svg viewBox="-1 100 149.6 64" role="img" aria-label="Do it" xmlns="http://www.w3.org/2000/svg"><g fill="currentColor"><path fill-rule="evenodd" transform="translate(-19.2 100.0) scale(0.6)" d="M42 20 H68 A40 40 0 0 1 68 100 H42 Q32 100 32 90 V30 Q32 20 42 20 Z M56 35 H68 A25 25 0 0 1 68 85 H56 Q50 85 50 79 V41 Q50 35 56 35 Z"/><path transform="translate(46.60 0)" d="M1.85 141.59Q1.85 135.91 4.36 131.59Q6.86 127.26 11.22 124.95Q15.58 122.64 20.99 122.64Q26.4 122.64 30.76 124.95Q35.11 127.26 37.62 131.59Q40.13 135.91 40.13 141.59Q40.13 147.26 37.59 151.58Q35.05 155.91 30.66 158.22Q26.27 160.53 20.86 160.53Q15.44 160.53 11.12 158.22Q6.8 155.91 4.32 151.62Q1.85 147.33 1.85 141.59ZM28.64 141.59Q28.64 137.16 26.43 134.79Q24.22 132.41 20.99 132.41Q17.69 132.41 15.51 134.75Q13.33 137.1 13.33 141.59Q13.33 146.01 15.48 148.38Q17.62 150.76 20.86 150.76Q24.09 150.76 26.37 148.38Q28.64 146.01 28.64 141.59ZM70.27 123.17V160H58.98V123.17ZM98.84 150.43V160H93.1Q86.96 160 83.53 157Q80.09 153.99 80.09 147.2V132.54H75.61V123.17H80.09V114.2H91.38V123.17H98.77V132.54H91.38V147.33Q91.38 148.98 92.17 149.7Q92.96 150.43 94.81 150.43Z"/></g><circle cx="111.23" cy="113" r="7" fill="#F59E0B"/></svg>';
  var CH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>';
  var COL = {mukijo: '#1B2A4A', manjiro: '#6F1D4A'}, COLD = {mukijo: '#2A4170', manjiro: '#8F3066'};
  var el = null, sel = '', wide = function () { return window.matchMedia && matchMedia('(min-width:1100px)').matches; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function key(u) { return /manjiro/i.test(u) ? 'manjiro' : 'mukijo'; }
  function isDark() { var m = (lsGet('kk.pref') || {}).mode || 'auto'; return m === 'dark' || (m !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
  function ini(u) { return String(u || '?').trim().slice(0, 2).replace(/^./, function (c) { return c.toUpperCase(); }); }

  /* ---- daftar akun tersimpan di perangkat ---- */
  function accts() { var a = lsGet('kk.accts'); return Array.isArray(a) ? a.filter(function (x) { return x && x.user && x.url && x.key; }) : []; }
  function regCur() {
    var c = lsGet('kk.cfg'); if (!c || !c.user || !c.url || !c.key) return;
    var a = accts(), i = a.map(function (x) { return x.user; }).indexOf(c.user), o = {user: c.user, url: c.url, key: c.key};
    if (i < 0) { a.push(o); lsSet('kk.accts', a); }
    else if (a[i].url !== o.url || a[i].key !== o.key) { a[i] = o; lsSet('kk.accts', a); }
  }
  var lastUser = (lsGet('kk.cfg') || {}).user || '';
  setInterval(function () {
    var c = lsGet('kk.cfg');
    if (c && c.user) { regCur(); lastUser = c.user; }
    else if (lastUser) { lsSet('kk.accts', accts().filter(function (x) { return x.user !== lastUser; })); lastUser = ''; }   // keluar: akun itu dihapus dari daftar
  }, 2000);
  regCur();

  /* latar layar masuk: foto kartu sapaan yang tersimpan di perangkat ini (atau foto bawaan), diburamkan */
  function bgFoto(n) {
    var b = el && el.querySelector('.lg-bg'), f = ''; if (!b) return;
    try { f = localStorage.getItem('g1m.foto') || ''; if (f.charAt(0) === '"') f = JSON.parse(f); } catch (e) {}
    if (!f && X.g1foto) f = X.g1foto();
    if (f) { b.innerHTML = '<img alt="" src="' + esc(f) + '">'; requestAnimationFrame(function () { b.classList.add('on'); }); }
    else if (n < 40) setTimeout(function () { bgFoto(n + 1); }, 60);
  }

  /* ---- bangun landing ---- */
  function build(stage) {
    if (el) return;
    var a = accts(), cur = (lsGet('kk.cfg') || {}).user || '';
    sel = cur || (a[0] && a[0].user) || '';
    el = document.createElement('div'); el.id = 'lg'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Masuk ke Do it');
    el.dataset.stage = stage; el.dataset.user = key(sel); el.dataset.dark = isDark() ? '1' : '0';
    el.classList.add('ph');
    el.innerHTML = '<div class="lg-bg" aria-hidden="true"></div><button type="button" class="lg-logo" tabindex="-1" aria-label="Do it">' + WM + '</button>' +
      '<section class="lg-land"><div class="lg-intro"><p class="lg-tag">Personal Finance</p><h2>Masuk sebagai</h2><p class="lg-sub">Pilih akun yang aktif di perangkat ini.</p></div>' +
      '<div class="lg-panel"><div class="lg-accs" role="radiogroup" aria-label="Akun"></div>' +
      '<button type="button" class="lg-add">Tambah akun</button><p class="lg-note" role="status"></p>' +
      '<div class="lg-go"><button type="button" class="lg-swipe"><span class="lg-chev">' + CH + '</span><span class="lg-lbl-m">Geser ke atas untuk masuk</span><span class="lg-lbl-d">Masuk</span></button>' +
      '<p class="lg-info">Atau tekan Enter.</p></div></div></section>';
    document.body.appendChild(el); bgFoto(0);
    document.documentElement.classList.remove('lg-on');
    var app = document.getElementById('app'); try { if (app) app.inert = true; } catch (e) {}
    var m = document.querySelector('meta[name=theme-color]'); if (m) { el.dataset.tc = m.getAttribute('content'); m.setAttribute('content', getComputedStyle(el).backgroundColor); }
    renderAccs(); bind();
    if (stage === 'splash') setTimeout(function () { if (el && el.dataset.stage === 'splash') el.dataset.stage = 'landing'; focusSel(); }, window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 800);
    else setTimeout(focusSel, 700);
  }
  function focusSel() { try { el.focus({preventScroll: true}); } catch (e) {} }
  function renderAccs() {
    var box = el.querySelector('.lg-accs'), a = accts(), cur = (lsGet('kk.cfg') || {}).user || '', dk = isDark();
    box.innerHTML = a.map(function (x) {
      var k = key(x.user), c = (dk ? COLD : COL)[k];
      return '<button type="button" class="lg-acc" role="radio" aria-checked="' + (x.user === sel) + '" tabindex="' + (x.user === sel ? 0 : -1) + '" data-u="' + esc(x.user) + '">' +
        '<span class="lg-av" style="--c:' + c + '" aria-hidden="true">' + esc(ini(x.user)) + '</span><span class="lg-who"><span class="lg-name">' + esc(x.user) + '</span><span class="lg-meta">' + (x.user === cur ? 'Aktif di perangkat ini' : 'Tersimpan di perangkat ini') + '</span></span><span class="lg-act">Dipilih</span></button>';
    }).join('');
    el.querySelector('.lg-swipe').setAttribute('aria-label', 'Masuk sebagai ' + sel + '. Geser ke atas, atau tekan Enter.');
  }
  function note(t) { var n = el && el.querySelector('.lg-note'); if (n) n.textContent = t || ''; }
  function pick(u, focus) {
    sel = u; el.dataset.user = key(u); note('');
    [].forEach.call(el.querySelectorAll('.lg-acc'), function (b) { var on = b.dataset.u === u; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    el.querySelector('.lg-swipe').setAttribute('aria-label', 'Masuk sebagai ' + u + '. Geser ke atas, atau tekan Enter.');
  }
  function pending() { return (S.queue && S.queue.length) || 0; }
  function warn() { var n = pending(); note('Ada ' + n + ' catatan yang belum tersinkron. Sinkronkan dulu sebelum mengganti akun.'); return n; }

  /* ---- masuk ---- */
  function enter() {
    if (!el || el.dataset.stage !== 'landing') return;
    var cur = (lsGet('kk.cfg') || {}).user || '';
    if (sel !== cur) {   // ganti akun: simpan data lokal dikosongkan lalu muat ulang dengan akun terpilih
      if (warn()) { nudge(); return; }
      var t = accts().filter(function (x) { return x.user === sel; })[0]; if (!t) return;
      lsSet('kk.cfg', {url: t.url, key: t.key, user: t.user}); try { sessionStorage.setItem('lg.skip', '1'); } catch (e) {}
      var go = function () { location.reload(); };
      try { DB.set('state', null).then(go, go); } catch (e) { go(); }
      return;
    }
    close();
  }
  function close() {
    if (!el) return;
    var e = el; e.classList.add('out'); e.style.setProperty('--dy', '0px');
    var app = document.getElementById('app'); try { if (app) app.inert = false; } catch (x) {}
    try { X.applyTheme(); } catch (x) {}
    setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); if (el === e) el = null; try { var b = document.querySelector('.m-avs,.dk-pb'); } catch (x) {} }, 700);
  }
  function nudge() { var b = el.querySelector('.lg-swipe'); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }

  /* ---- gestur ---- */
  var dragging = false, sy = 0, t0 = 0, dy = 0, onBtn = false, H = 800;
  function setDy(px) { dy = px; el.style.setProperty('--dy', px + 'px'); }
  function bind() {
    el.addEventListener('pointerdown', function (e) {
      if (el.dataset.stage !== 'landing' || e.target.closest('.lg-acc,.lg-add')) return;
      onBtn = !!e.target.closest('.lg-swipe'); H = el.clientHeight; dragging = true; sy = e.clientY; t0 = performance.now();
      try { el.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add('drag');
    });
    el.addEventListener('pointermove', function (e) { if (dragging) setDy(Math.max(0, Math.min(H * .7, sy - e.clientY))); });
    var end = function () {
      if (!dragging) return; dragging = false; el.classList.remove('drag');
      var v = dy / Math.max(1, performance.now() - t0), moved = dy;
      if (moved / H > .28 || (v > .55 && moved > 60)) { setDy(0); enter(); }
      else { setDy(0); if (moved < 8 && onBtn) { if (wide()) enter(); else nudge(); } }
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.querySelector('.lg-swipe').addEventListener('click', function (e) { if (e.detail === 0) enter(); });
    var box = el.querySelector('.lg-accs');
    box.addEventListener('click', function (e) { var b = e.target.closest('.lg-acc'); if (b) pick(b.dataset.u, false); });
    box.addEventListener('keydown', function (e) {
      var b = e.target.closest('.lg-acc'); if (!b) return;
      var k = e.key, d = (k === 'ArrowRight' || k === 'ArrowDown') ? 1 : (k === 'ArrowLeft' || k === 'ArrowUp') ? -1 : 0; if (!d) return;
      e.preventDefault(); var a = accts(), i = a.map(function (x) { return x.user; }).indexOf(b.dataset.u); pick(a[(i + d + a.length) % a.length].user, true);
    });
    el.querySelector('.lg-add').addEventListener('click', function () {
      if (warn()) return;
      try { sessionStorage.setItem('lg.adding', '1'); } catch (e) {}
      var e = el; el = null; e.parentNode.removeChild(e);
      var app = document.getElementById('app'); try { if (app) app.inert = false; } catch (x) {}
      try { X.openSetup(); } catch (x) {} watchSetup();
    });
  }
  /* layar setup saat menambah akun: beri jalan kembali */
  function watchSetup() {
    var n = 0, iv = setInterval(function () {
      var s = document.querySelector('.setup'); n++;
      if (s && !s.querySelector('.lg-back')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'lg-back'; b.textContent = 'Kembali'; b.addEventListener('click', function () { try { sessionStorage.setItem('lg.skip', '0'); } catch (e) {} location.reload(); }); s.appendChild(b); }
      if (!s && n > 3) clearInterval(iv); if (n > 600) clearInterval(iv);
    }, 300);
  }

  X.landing = {open: function () { if (el) return; build('landing'); }, close: close};

  /* ---- awal: tampilkan landing bila ada akun tersimpan ---- */
  var skip = false; try { skip = sessionStorage.getItem('lg.skip') === '1'; sessionStorage.removeItem('lg.skip'); } catch (e) {}
  var adding = false; try { adding = sessionStorage.getItem('lg.adding') === '1'; sessionStorage.removeItem('lg.adding'); } catch (e) {}
  if (accts().length && !skip && !(adding && !(lsGet('kk.cfg') || {}).user)) build('splash');
  else { document.documentElement.classList.remove('lg-on'); if (adding) watchSetup(); }

  /* ---- Beranda: pribadi sesuai akun, ikon bersama/pribadi ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-x="bers"]'); if (b) { e.preventDefault(); e.stopPropagation(); X.toggleOwner(); return; }
    var g = e.target.closest && e.target.closest('[data-x="ganti"]'); if (g) { e.preventDefault(); e.stopPropagation(); X.landing.open(); }
  }, true);
  X.toggleOwner = function () { var me = S.cfg && S.cfg.user, sh = !S.owner || S.owner === 'Semua'; S.owner = sh ? me : 'Semua'; X.render(); };
})();
