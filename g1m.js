/* Do it G1: Beranda sederhana. Data, login, dan sinkron tidak diubah. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.m4.home || !X.m4.int) return;
  var S = X.S, C = X.C, I = X.m4.int, M = X.m4.state, esc = X.esc, h0 = X.m4.home;
  function L(a, b) { return (S.pref && S.pref.lang === 'en') ? b : a; }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var PH = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice"><rect width="400" height="260" fill="#CDBDB2"/><circle cx="165" cy="100" r="34" fill="#8A6F63"/><circle cx="238" cy="106" r="31" fill="#6E5650"/><ellipse cx="165" cy="235" rx="58" ry="70" fill="#8A6F63"/><ellipse cx="240" cy="240" rx="55" ry="70" fill="#6E5650"/></svg>');
  function foto() { return lg('g1m.foto') || PH; }
  X.g1foto = foto;

  function isM() { return /manjiro/i.test((S.cfg && S.cfg.user) || ''); }
  function nfm(n) { return C.fmtNum(Math.round(Math.abs(+n))); }
  function rpS(n, sign) { var s = I.rp(Math.abs(n)); return (sign ? (n < 0 ? '\u2212' : '+') : '') + s; }
  function owned(x) { return !(X.a5 && X.a5.owned) || X.a5.owned(x); }
  function mtot(j, ym, untilDay, fromDay) {
    var t = 0;
    Object.keys(S.tx).forEach(function (id) {
      var x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== j || x.Waktu.substr(0, 7) !== ym || !owned(x)) return;
      var d = +x.Waktu.substr(8, 2); if (untilDay && d > untilDay) return; if (fromDay && d < fromDay) return; t += +x.Jumlah || 0;
    });
    return t;
  }
  function ymAdd(ym, n) { var y = +ym.substr(0, 4), m = +ym.substr(5, 2) - 1 + n, D = new Date(y, m, 1); return D.getFullYear() + '-' + (D.getMonth() < 9 ? '0' : '') + (D.getMonth() + 1); }
  function greet(h) { return h < 11 ? L('Selamat pagi', 'Good morning') : h < 15 ? L('Selamat siang', 'Good afternoon') : h < 18 ? L('Selamat sore', 'Good evening') : L('Selamat malam', 'Good night'); }

  function allowance() {
    var today = C.todayLocal(), ym = today.substr(0, 7), d = +today.substr(8, 2), y = +ym.substr(0, 4), m = +ym.substr(5, 2);
    var days = new Date(y, m, 0).getDate(), left = days - d + 1;
    try {
      var B = window.DoIt && DoIt.b5, o = S.cfg && S.cfg.user, E = B && o && B.eff(o, ym), D = E && E.d, Q = D && D.lines && D.lines.length ? B.calc(D, ym) : null;
      if (Q && Q.T && Q.T.pOut > 0) {
        var sisa = Q.T.pOut - Q.T.uOut, todayB = mtot('Expense', ym, d, d);
        return {pagu: Q.T.pOut, spent: Q.T.uOut, before: 0, todaySp: todayB, per: sisa > 0 ? sisa / left : 0, left: left, over: sisa < 0, n: 0, budget: true};
      }
    } catch (e) {}
    var hist = [1, 2, 3].map(function (k) { return mtot('Expense', ymAdd(ym, -k)); }).filter(function (v) { return v > 0; });
    if (!hist.length) return null;
    var pagu = hist.reduce(function (a, b) { return a + b; }, 0) / hist.length;
    var before = mtot('Expense', ym, d - 1), spent = mtot('Expense', ym), todaySp = mtot('Expense', ym, d, d);
    var per = Math.max(0, pagu - before) / left;
    return {pagu: pagu, spent: spent, before: before, todaySp: todaySp, per: per, left: left, over: spent > pagu, n: hist.length};
  }

  X.g1greet = function () { return greet(new Date().getHours()); };

  function heroHTML() {
    var a = allowance(), now = new Date(), name = (S.cfg && S.cfg.user) || '', big, st, src = '';
    if (!a) { big = L('Belum tersedia', 'Not yet'); st = L('Catat transaksi pertama dulu', 'Record a first transaction'); }
    else {
      big = I.rp(Math.round(a.per));
      if (a.over) st = L('Melewati pagu bulan ini', 'Over this month\'s limit');
      else st = L('Terpakai hari ini ', 'Spent today ') + I.rp(a.todaySp);
    }
    return (X.cari ? X.cari.barHTML() : '<p class="g1-hi">' + greet(now.getHours()) + ', ' + esc(name) + '</p>') + '<section class="g1-hero" aria-label="' + L('Boleh per hari', 'Daily allowance') + '"><img src="' + esc(foto()) + '" alt=""><div class="g1-ov"></div><div class="g1-tx">' +
      (function () { var sh = !S.owner || S.owner === 'Semua', hid = false; try { hid = localStorage.getItem('doit_hide') === '1'; } catch (e) {} if (S.m4 && S.m4.hide) hid = true; if (window.DoIt && DoIt.m4 && DoIt.m4.state && DoIt.m4.state.hide) hid = true;
      var ICU = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16.5 14c2.6.1 4.5 1.8 4.5 4.5"/></svg>', ICE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' + (hid ? '<path d="M4 4l16 16"/>' : '') + '</svg>';
      return '<div class="g1-ct"><button type="button" class="g1-cb2" data-x="bers" aria-pressed="' + sh + '" aria-label="' + (sh ? 'Data bersama. Ketuk untuk data pribadi' : 'Data pribadi. Ketuk untuk data bersama') + '">' + ICU + '<span>' + (sh ? 'Bersama' : 'Pribadi') + '</span></button><button type="button" class="g1-cb2 g1-ey" data-m="eye" aria-pressed="' + hid + '" aria-label="' + (hid ? 'Nominal disembunyikan. Ketuk untuk menampilkan' : 'Nominal tampil. Ketuk untuk menyembunyikan') + '">' + ICE + '</button></div>'; })() + '<p class="g1-lb">' + L('Boleh per hari', 'Daily allowance') + '</p><p class="g1-big">' + big + '</p><p class="g1-st">' + st + '</p>' + (src ? '<p class="g1-src">' + src + '</p>' : '') + '</div></section>';
  }

  function banner() {
    if (S.authFail) return '<div class="g1-bn" role="alert"><span>' + L('Sesi tidak valid. Data yang tampil belum diperbarui.', 'Session invalid. Data may be out of date.') + '</span></div>';
    var q = (S.queue || []).length;
    if (S.online === false) return '<div class="g1-bn" role="status"><span>' + L('Tanpa koneksi. Menampilkan data terakhir' + (q ? ', ' + q + ' catatan menunggu dikirim.' : '.'), 'Offline. Showing the last data' + (q ? ', ' + q + ' pending.' : '.')) + '</span><button data-g1="retry">' + L('Coba lagi', 'Retry') + '</button></div>';
    return '';
  }

  function posisi(d) {
    var nw = d.aset - d.utang, f = d.f, lbl = f ? L('Pribadi', 'Personal') : L('Bersama', 'Shared');
    return '<div class="g1-c"><div class="g1-h"><h2>' + L('Posisi', 'Position') + ' \u00B7 ' + lbl + '</h2><button class="g1-lk" data-act="tab" data-v="dompet">' + L('Neraca', 'Balance') + ' \u203A</button></div>' +
      '<div class="g1-r"><span>' + L('Aset', 'Assets') + '</span><b>' + I.rp(d.aset) + '</b></div>' +
      '<div class="g1-r"><span>' + L('Liabilitas', 'Liabilities') + '</span><b>' + I.rp(d.utang) + '</b></div>' +
      '<div class="g1-r g1-tot"><span>' + L('Kekayaan bersih', 'Net worth') + '</span><b>' + I.rp(nw) + '</b></div></div>';
  }
  function bulanIni() {
    var ym = C.todayLocal().substr(0, 7), inc = mtot('Income', ym), exp = mtot('Expense', ym), net = inc - exp;
    var nm = C.namaBulan ? C.namaBulan(+ym.substr(5, 2)) : ym;
    return '<div class="g1-c"><div class="g1-h"><h2>' + L('Bulan ini', 'This month') + ' \u00B7 ' + esc(nm) + '</h2><button class="g1-lk" data-act="tab" data-v="transaksi">' + L('Lihat arus', 'See flow') + ' \u203A</button></div>' +
      '<div class="g1-r"><span>' + L('Masuk', 'In') + '</span><b class="g1-in">' + (inc ? '+' : '') + I.rp(inc) + '</b></div>' +
      '<div class="g1-r"><span>' + L('Keluar', 'Out') + '</span><b class="g1-out">' + (exp ? '\u2212' : '') + I.rp(exp) + '</b></div>' +
      '<div class="g1-r g1-tot"><span>' + L('Selisih', 'Net') + '</span><b class="' + (net < 0 ? 'g1-out' : 'g1-in') + '">' + (net < 0 ? '\u2212' : '+') + I.rp(Math.abs(net)) + '</b></div></div>';
  }
  function utangPiutang(d, goBtn) {
    var D = d.D || {tp: 0, tu: 0};
    return '<div class="g1-c"><div class="g1-h"><h2>' + L('Utang Piutang', 'Debts and loans') + '</h2>' + (goBtn ? '<button class="g1-lk" ' + goBtn + '>' + L('Buka', 'Open') + ' \u203A</button>' : '') + '</div>' +
      '<div class="g1-r"><span>' + L('Piutang', 'Owed to you') + '</span><b class="g1-in">' + (D.tp ? '+' : '') + I.rp(D.tp || 0) + '</b></div>' +
      '<div class="g1-r"><span>' + L('Utang', 'You owe') + '</span><b class="g1-out">' + (D.tu ? '\u2212' : '') + I.rp(D.tu || 0) + '</b></div></div>';
  }
  function perluTindakan(html) {
    var doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html'), tiles = [].slice.call(doc.querySelectorAll('.rm-t')), rows = '';
    tiles.slice(0, 3).forEach(function (b) {
      var n = (b.querySelector('.rm-n') || {}).textContent || '', t = (b.querySelector('span > b') || {}).textContent || '', s = (b.querySelector('small') || {}).textContent || '', g = (b.querySelector('.rm-tg') || {}).textContent || '';
      rows += '<button class="g1-todo" data-x="' + esc(b.getAttribute('data-x') || 'ling') + '"' + (b.getAttribute('data-v') ? ' data-v="' + esc(b.getAttribute('data-v')) + '"' : '') + '><span class="n">' + esc(n) + '</span><span class="t"><b>' + esc(t) + '</b><small>' + esc(s) + '</small></span>' + (g ? '<i>' + esc(g) + '</i>' : '') + '</button>';
    });
    return '<div class="g1-c"><div class="g1-h"><h2>' + L('Perlu tindakan', 'Needs action') + '</h2><button class="g1-lk" data-x="ling">' + L('Semua pengingat', 'All reminders') + ' \u203A</button></div>' +
      (rows || '<p class="g1-empty">' + L('Tidak ada yang perlu dikerjakan.', 'Nothing needs your attention.') + '</p>') + '</div>';
  }
  function terbaru() {
    var f = I.data().f, K = X.t5k, rows = C.recent(S.tx, function (x) { return !f || !x.PemilikDompet || x.PemilikDompet === f.pemilik; }, 300).slice(0, 3), h = '';
    rows.forEach(function (x) {
      var v = K ? K.vw(x) : X.txView(x), k = K ? K.kind(x) : 'other', sg = v.sign > 0 ? '+' : v.sign < 0 ? '\u2212' : '', cl = v.sign > 0 ? 'g1-in' : v.sign < 0 ? 'g1-out' : '';
      var meta = [x.Waktu.substr(11, 5), x.Jenis === 'Transfer' ? '' : (x.Dompet || '')].filter(Boolean).join(' \u00B7 ');
      h += '<button class="g1-tx" data-act="tx-open" data-id="' + esc(x.ID) + '"><span class="ic">' + (K ? (K.TI[k] || K.TI.other) : '') + '</span><span class="t"><b>' + esc(v.title) + '</b><small>' + esc(meta) + '</small></span><span class="a ' + cl + '">' + sg + I.rp(Math.abs(+x.Jumlah)) + '</span></button>';
    });
    return '<div class="g1-c"><div class="g1-h"><h2>' + L('Terbaru', 'Latest') + '</h2><button class="g1-lk" data-act="tab" data-v="transaksi">' + L('Lihat semua', 'See all') + ' \u203A</button></div>' +
      (h || '<p class="g1-empty">' + L('Belum ada transaksi. Tekan tombol + untuk mencatat yang pertama.', 'No transactions yet. Tap + to add the first one.') + '</p>') + '</div>';
  }
  function pintasan(html) {
    var doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html'), its = [].slice.call(doc.querySelectorAll('.fv-it')), h = '';
    its.forEach(function (b) {
      var lb = b.getAttribute('aria-label') || (b.textContent || '').trim(); if (!lb) return;
      h += '<button class="g1-chip" data-x="' + esc(b.getAttribute('data-x') || '') + '"' + (b.getAttribute('data-v') ? ' data-v="' + esc(b.getAttribute('data-v')) + '"' : '') + '>' + esc(lb) + '</button>';
    });
    return h ? '<p class="g1-pl">' + L('Pintasan', 'Shortcuts') + '</p><div class="g1-pt">' + h + '</div>' : '';
  }

  /* judul kartu di luar kartu, rapat ke kartu */
  function outer(html) { var m = /^<div class="g1-c">(<div class="g1-h">[\s\S]*?<\/div>)([\s\S]*)<\/div>$/.exec(html || ''); return m ? '<section class="g1-s">' + m[1] + '<div class="g1-c">' + m[2] + '</div></section>' : html; }
  var cur = null;
  X.m4.home = function () {
    var h = h0.apply(this, arguments);
    try {
      var d = I.data(), qk = (h.match(/<div class="fv-g">[\s\S]*?<\/div>\s*<\/div>/) || [''])[0], rem = (h.match(/<div class="rm-grid">[\s\S]*?<\/div>\s*(?=<div id="v5rd"|<\/div>)/) || [''])[0] || h;
      var goUP = (qk.match(/<button[^>]*(data-v="[^"]*")[^>]*aria-label="Utang Piutang"/) || [])[1];
      var upBtn = goUP ? 'data-x="go" ' + goUP : '';
      document.documentElement.classList.add('g1-on'); document.documentElement.setAttribute('data-g1u', isM() ? 'manjiro' : 'mukijo');
      return '<div class="g1" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">' + banner() + heroHTML() + outer(posisi(d)) + outer(bulanIni()) + outer(utangPiutang(d, upBtn)) + outer(perluTindakan(h)) + outer(terbaru()) + pintasan(h) + '</div>';
    } catch (e) { if (window.console) console.error('g1m', e); return h; }
  };

  /* ---------- penyamaran nominal satu pintu: semua layar, saat mata tertutup ---------- */
  var RE = /(Rp\s?)(\d[\d.,]*)(\s?(?:jt|rb|M|miliar|juta|ribu))?|(\d[\d.,]*)(\s?(?:jt|rb|miliar|juta|ribu)\b)/g, busy = false, pend = false;
  function maskNode(n) { var v = n.nodeValue; if (!v || !/\d/.test(v)) return; var o = v.replace(RE, function (m, a, b, c, d2, e) { return a ? a + '\u2022\u2022\u2022\u2022\u2022\u2022' : '\u2022\u2022\u2022\u2022' + (e || ''); }); if (o !== v) n.nodeValue = o; }
  function sweep() {
    pend = false; if (!M.hide) return; busy = true;
    try {
      var root = document.body; if (!root) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) { var p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.nodeName)) continue; if (p && p.closest && p.closest('#g1p, #g2, #g2t')) continue; list.push(n); }
      list.forEach(maskNode);
      [].forEach.call(root.querySelectorAll('svg text, svg tspan'), function (t) { [].forEach.call(t.childNodes, function (c) { if (c.nodeType === 3) maskNode(c); }); });
    } finally { busy = false; }
  }
  function labelTabs() { [].forEach.call(document.querySelectorAll('#m-bar .m-tab'), function (b) { if (b.getAttribute('aria-label')) return; var s = b.querySelector('span'), t = s && s.textContent.trim(); if (t) b.setAttribute('aria-label', t); }); }
  var qt = 0;
  window.addEventListener('scroll', function () { var B = document.body; if (!B.classList.contains('gl-min')) return; clearTimeout(qt); qt = setTimeout(function () { B.classList.remove('gl-min'); }, 90); }, {passive: true, capture: true});
  function schedule() { labelTabs(); if (pend || busy || !M.hide) return; pend = true; (window.requestAnimationFrame || setTimeout)(sweep); }
  try { new MutationObserver(schedule).observe(document.body, {childList: true, subtree: true, characterData: true}); } catch (e) {}
  document.addEventListener('click', function () { setTimeout(schedule, 60); }, true);

  /* ---------- foto sapaan (disimpan di perangkat ini saja) ---------- */
  var fin = null;
  function loadFoto(file) {
    var r = new FileReader(); r.onload = function () {
      var im = new Image(); im.onload = function () {
        var s = Math.min(1, 1000 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ls('g1m.foto', cv.toDataURL('image/jpeg', 0.82)); X.render();
        if (X.toast) X.toast(L('Foto sapaan diganti', 'Greeting photo changed'));
      }; im.onerror = function () { if (X.toast) X.toast(L('Foto tidak bisa dibaca', 'Could not read the photo')); }; im.src = r.result;
    }; r.readAsDataURL(file);
  }
  X.g1pick = function () {
    if (!fin) { fin = document.createElement('input'); fin.type = 'file'; fin.accept = 'image/*'; fin.hidden = true; fin.addEventListener('change', function () { var f = fin.files && fin.files[0]; if (f) loadFoto(f); fin.value = ''; }); document.body.appendChild(fin); }
    fin.click();
  };
  X.g1fotoReset = function () { try { localStorage.removeItem('g1m.foto'); } catch (e) {} X.render(); };
  X.g1fotoOn = function () { return !!lg('g1m.foto'); };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-g1="retry"]'); if (b && window.__KK) { window.__KK.syncNow({force: true}); } });
  var lastSig = '';
  setInterval(function () { var sig = [S.online, S.authFail, (S.queue || []).length].join('|'); if (sig !== lastSig) { var first = lastSig === ''; lastSig = sig; if (!first && document.querySelector('.g1')) X.render(); } }, 800);
})();
