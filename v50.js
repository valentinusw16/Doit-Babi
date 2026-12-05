if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v50'] = '5.0.0';
/* Do it v5.0 - Beranda baru (HP): blok duotone mengikuti tema, carousel Net Worth -> Aset -> Liabilitas
   (geser kiri-kanan), dan Menu Cepat satu warna. Data dan jalur simpan tidak berubah. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.m4.home || !X.m4w || !X.m4w.int) return;
  var S = X.S, I = X.m4.int, W = X.m4w.int, M = X.m4.state, IC = I.IC, esc = X.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function en() { return S.pref && S.pref.lang === 'en'; }
  var h0 = X.m4.home;
  function card(c, i) {
    if (c.kind === 'nw') {
      return '<div class="v50-cd nw" data-v50="' + c.id + '"><div class="v50-hr"><span class="v50-lb">' + esc(c.n) + '</span><button class="v50-eye" data-m="eye" aria-label="' + (en() ? 'Hide balance' : 'Sembunyikan saldo') + '">' + (M.hide ? IC.eyeoff : IC.eye) + '</button></div><div class="v50-big">' + c.tot + '</div>' + I.ytdPill() + '</div>';
    }
    return '<div class="v50-cd ' + c.id + '" data-v50="' + c.id + '" role="button" tabindex="0"><div class="v50-hr"><span class="v50-lb">' + esc(c.n) + '</span><span class="v50-go">' + (en() ? 'View' : 'Lihat') + IC.chev + '</span></div><div class="v50-big">' + c.tot + '</div><div class="v50-sub">' + esc(c.s) + '</div></div>';
  }
  X.m4.home = function () {
    var h = h0.apply(this, arguments);
    try {
      var g = h.match(/<div class="m-gr">[\s\S]*?<\/div>/), a = h.indexOf('<div class="w4home"'), q = h.indexOf('<div class="m-panel x-qk');
      if (!g || a < 0 || q < a) return h;
      var items = W.itemsHome();
      var top = '<section class="v50-top">' + g[0] + '<div class="v50-car" id="v50car">' + items.map(card).join('') + '</div><div class="v50-dots" id="v50dots">' + items.map(function (c, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div></section>';
      return h.slice(0, h.indexOf(g[0])) + top + h.slice(q);
    } catch (e) { return h; }
  };
  /* ketuk kartu Aset / Liabilitas -> Portofolio */
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.v50-cd'); if (!c || e.target.closest('[data-m]')) return;
    var id = c.getAttribute('data-v50'); if (id === 'nw') return;
    M.wk = id; M.wl2 = null; M.wal = null; M.q = ''; S.anim = 'fwd'; X.setTab('dompet');
  });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('v50-cd') && e.target.getAttribute('data-v50') !== 'nw') { e.preventDefault(); e.target.click(); } });
  /* titik indikator + tinggi latar duotone */
  function sync() {
    var top = $('.v50-top'); document.body.classList.toggle('v50h', !!top);
    if (!top) return;
    var r = top.getBoundingClientRect(); document.documentElement.style.setProperty('--v50-h', Math.round(r.bottom + (window.pageYOffset || 0) + 16) + 'px');
    var car = $('#v50car'), dots = $('#v50dots'); if (!car || !dots || car._v50) return; car._v50 = 1;
    car.addEventListener('scroll', function () {
      var cs = car.children, w = cs.length > 1 ? cs[1].offsetLeft - cs[0].offsetLeft : car.clientWidth, n = Math.max(0, Math.min(cs.length - 1, Math.round(car.scrollLeft / (w || 1))));
      [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === n); });
    }, {passive: true});
  }
  var app = document.getElementById('app') || document.body, q = false;
  if (window.MutationObserver) new MutationObserver(function () { if (!q) { q = true; requestAnimationFrame(function () { q = false; sync(); }); } }).observe(app, {childList: true, subtree: true});
  window.addEventListener('resize', sync); setTimeout(sync, 300);
  X.v50 = {sync: sync};
})();
