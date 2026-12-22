/* Do it v6.1 - cari seluruh app dari Beranda. Hanya membaca data di perangkat, tidak menulis apa pun selain riwayat pencarian. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || X.cari) return;
  var S = X.S, C = X.C, root = null, q = '', lastFocus = null, KEY = 'doit_cari';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function hidden() { try { if (localStorage.getItem('doit_hide') === '1') return true; } catch (e) {} return !!(S.m4 && S.m4.hide); }
  function rp(n) { if (hidden()) return 'Rp \u2022\u2022\u2022\u2022\u2022\u2022'; n = Math.round(+n || 0); return (n < 0 ? '\u2212' : '') + 'Rp ' + Math.abs(n).toLocaleString('id-ID'); }
  function dn(s) { return X.dn ? X.dn(s) : s; }
  function recent() { try { return JSON.parse(localStorage.getItem(KEY) || '[]').slice(0, 5); } catch (e) { return []; } }
  function remember(v) { v = (v || '').trim(); if (v.length < 2) return; try { localStorage.setItem(KEY, JSON.stringify([v].concat(recent().filter(function (r) { return r.toLowerCase() !== v.toLowerCase(); })).slice(0, 5))); } catch (e) {} }
  function mine(o) { return !S.owner || S.owner === 'Semua' || !o || o === S.owner; }

  var P = {sr: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', bk: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M7 7l10 10M17 7L7 17"/>', cr: '<path d="M9 6l6 6-6 6"/>',
    w: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 10h18"/>', t: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', p: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    h: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', g: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', c: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    f: '<path d="M5 21V4h13l-3 4 3 4H5"/>', n: '<path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0zM19 8l-2.5 6a3 3 0 0 0 5 0z"/>'};
  function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[k] + '</svg>'; }

  /* ---------- kepala Beranda ---------- */
  function barHTML() {
    return '<div class="cr-bar" role="search"><button type="button" class="cr-fake" data-cr="open" aria-label="Cari transaksi, toko, akun, menu">' + ic('sr') + '<span class="cr-ph" aria-hidden="true">' + (phOff() ? 'Cari transaksi, toko, akun' : esc(PHT)) + '</span></button></div>';
  }

  /* contoh pencarian yang diketik: dari kebiasaan 7 hari terakhir di perangkat dan akun ini */
  var PHT = '', PH = [], phI = 0, phN = 0, phD = 1, UK = 'doit_menu7';
  function phOff() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function menu7() { try { var t = Date.now() - 7 * 864e5; return JSON.parse(localStorage.getItem(UK) || '[]').filter(function (o) { return o && o.t > t; }); } catch (e) { return []; } }
  function menuUse(id) { if (!id) return; try { localStorage.setItem(UK, JSON.stringify(menu7().concat([{m: id, t: Date.now()}]).slice(-80))); } catch (e) {} }
  function rank(L) { var n = {}; L.forEach(function (v) { v = String(v || '').trim(); if (v.length > 1) n[v] = (n[v] || 0) + 1; }); return Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }); }
  function habit() {
    var d = new Date(Date.now() - 6 * 864e5), p = function (n) { return (n < 10 ? '0' : '') + n; }, since = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), L = [];
    try { L = allTx().filter(function (x) { return String(x.Waktu) >= since; }); } catch (e) {}
    var tx = rank(L.map(function (x) { return x.Barang; })).slice(0, 3).concat(rank(L.map(function (x) { return x.Toko; })).slice(0, 1), rank(L.map(function (x) { return x.Pihak; })).slice(0, 1), rank(L.map(function (x) { return x.Dompet; })).slice(0, 2));
    var mn = rank(menu7().map(function (o) { return o.m; })).concat(['budget', 'goal', 'dp']), seen = {}, ms = [];
    mn.forEach(function (id) { var m = MODS.filter(function (x) { return x[0] === id; })[0]; if (m && !seen[id] && ms.length < 3) { seen[id] = 1; ms.push(m[1]); } });
    var out = [], a = 0, b = 0; while (a < tx.length || b < ms.length) { if (a < tx.length) out.push(tx[a++]); if (a < tx.length) out.push(tx[a++]); if (b < ms.length) out.push(ms[b++]); }
    return out.filter(function (v, i) { return out.indexOf(v) === i; }).slice(0, 9);
  }
  function phTick() {
    var e = document.querySelector('.cr-fake .cr-ph'), w = 900;
    if (e && !phOff() && !root && !document.hidden && !document.documentElement.classList.contains('g2-open')) {
      if (!PH.length || (phN === 0 && phI >= PH.length)) { PH = habit(); phI = 0; }
      var t = 'mis. ' + (PH[phI] || 'Budget');
      if (phD > 0) { phN = Math.min(t.length, Math.max(phN + 1, 6)); w = 75; if (phN >= t.length) { phD = -1; w = 1900; } }
      else { phN = Math.max(5, phN - 2); w = 26; if (phN <= 5) { phN = 0; phD = 1; phI++; w = 380; } }
      PHT = t.slice(0, phN || 5); e.textContent = PHT;
    }
    setTimeout(phTick, w);
  }

  /* ---------- data ---------- */
  function allTx() { return Object.keys(S.tx).map(function (k) { return S.tx[k]; }).filter(function (x) { return x.Status === 'Aktif' && x.Jenis !== 'Saldo awal' && mine(x.PemilikDompet); }).sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; }); }
  function hit(x, v) {
    var dg = v.replace(/[.\s]/g, ''); if (/^\d{3,}$/.test(dg)) return String(Math.round(+x.Jumlah || 0)).indexOf(dg) >= 0;
    return [x.Barang, x.Toko, x.Lokasi, x.Catatan, x.Tag, x.Pihak, x.Dompet, x.DompetTujuan, dn(x.Kategori), dn(x.SubKategori)].join(' ').toLowerCase().indexOf(v) >= 0;
  }
  function accounts() { try { return C.walletBalances(X.getLines(), S.M, null).filter(function (w) { var m = S.M.dompet && S.M.dompet[w.nama]; return mine((m && m.Pemilik) || w.Pemilik); }); } catch (e) { return []; } }
  function uniq(L, k) { var seen = {}, out = []; L.forEach(function (x) { var v = x[k]; if (v && !seen[v]) { seen[v] = 1; out.push(v); } }); return out; }
  function rc(t) { try { return X.rc.list(t) || []; } catch (e) { return []; } }
  function title(x) { if (x.Jenis === 'Utang/Piutang') return x.Pihak || x.SubJenis; if (x.Jenis === 'Transfer') return x.Dompet + ' ke ' + x.DompetTujuan; return x.Barang || x.Toko || dn(x.SubKategori || x.Kategori) || x.Jenis; }

  /* ---------- tampilan ---------- */
  function mark(s) { s = String(s || ''); var i = q ? s.toLowerCase().indexOf(q.toLowerCase()) : -1; return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length)); }
  function row(icon, t, s, r, go, val) {
    return '<button type="button" class="cr-row" data-cr="' + go + '" data-v="' + esc(val) + '"><span class="cr-ic">' + (go === 'acc' && X.akunImg && X.akunImg(val) ? '<img src="' + esc(X.akunImg(val)) + '" alt="">' : ic(icon)) + '</span><span class="cr-tx"><b>' + mark(t) + '</b>' + (s ? '<small>' + esc(s) + '</small>' : '') + '</span>' +
      (r ? '<span class="cr-am">' + r + '</span>' : '<span class="cr-ch">' + ic('cr') + '</span>') + '</button>';
  }
  function sec(h, rows, more) { return rows.length ? '<div class="cr-h"><h3>' + h + '</h3>' + (more || '') + '</div><div class="cr-card">' + rows.join('') + '</div>' : ''; }
  function chip(icon, label, go, val) { return '<button type="button" class="cr-chip" data-cr="' + go + '" data-v="' + esc(val) + '">' + ic(icon) + '<span>' + esc(label) + '</span></button>'; }
  var MODS = [['budget', 'Budget', 'g', 'anggaran pos'], ['event', 'Event', 'c', 'acara agenda'], ['goal', 'Dana Tujuan', 'f', 'tabungan target'], ['neraca', 'Neraca', 'n', 'aset liabilitas akun kekayaan'], ['dp', 'Utang Piutang', 'p', 'hutang pinjaman'], ['lap', 'Laporan', 't', 'analisis'], ['set', 'Pengaturan', 'fl', 'tema tampilan']];

  function emptyHTML() {
    var r = recent(), h = '';
    if (r.length) h += '<div class="cr-h"><h3>Terakhir dicari</h3><button type="button" class="cr-more" data-cr="clear">Hapus</button></div><div class="cr-chips">' + r.map(function (v) { return chip('h', v, 'q', v); }).join('') + '</div>';
    h += '<div class="cr-h"><h3>Buka cepat</h3></div><div class="cr-chips">' + MODS.slice(0, 5).map(function (m) { return chip(m[2], m[1], 'mod', m[0]); }).join('') + '</div>';
    var since = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10), use = {};
    allTx().forEach(function (x) { if (x.Waktu >= since && x.Dompet) use[x.Dompet] = (use[x.Dompet] || 0) + 1; });
    var A = accounts().filter(function (w) { return use[w.nama]; }).sort(function (a, b) { return use[b.nama] - use[a.nama]; }).slice(0, 3);
    return h + sec('Akun sering dipakai', A.map(function (w) { return row('w', w.nama, 'Buka rincian akun', rp(w.saldo), 'acc', w.nama); }));
  }
  function resultHTML() {
    var v = q.toLowerCase().trim(), L = allTx(), M = L.filter(function (x) { return hit(x, v); }), h = '';
    h += sec('Akun', accounts().filter(function (w) { return w.nama.toLowerCase().indexOf(v) >= 0; }).slice(0, 3).map(function (w) { return row('w', w.nama, 'Saldo sekarang', rp(w.saldo), 'acc', w.nama); }));
    var jump = [];
    MODS.forEach(function (m) { if ((m[1] + ' ' + m[3]).toLowerCase().indexOf(v) >= 0) jump.push(row(m[2], m[1], 'Buka menu', '', 'mod', m[0])); });
    rc('event').filter(function (e) { return String(e.nama || '').toLowerCase().indexOf(v) >= 0; }).slice(0, 3).forEach(function (e) { jump.push(row('c', e.nama, 'Event', '', 'mod', 'event')); });
    rc('tujuan').filter(function (g) { return String(g.nama || '').toLowerCase().indexOf(v) >= 0; }).slice(0, 3).forEach(function (g) { jump.push(row('f', g.nama, 'Dana Tujuan', '', 'mod', 'goal')); });
    uniq(L.filter(function (x) { return x.Jenis === 'Expense' || x.Jenis === 'Income'; }), 'Kategori').filter(function (c) { return dn(c).toLowerCase().indexOf(v) >= 0; }).slice(0, 3).forEach(function (c) {
      if (L.some(function (x) { return x.Jenis === 'Expense' && x.Kategori === c; })) jump.push(row('g', 'Budget ' + dn(c), 'Buka menu Budget', '', 'mod', 'budget'));
      jump.push(row('t', dn(c), 'Semua transaksi kategori ini', '', 'cat', c));
    });
    h += sec('Lompat ke', jump);
    var debt = L.filter(function (x) { return x.Jenis === 'Utang/Piutang' && x.Pihak; });
    h += sec('Pihak', uniq(debt, 'Pihak').filter(function (p) { return p.toLowerCase().indexOf(v) >= 0; }).slice(0, 3).map(function (p) { return row('p', p, debt.filter(function (x) { return x.Pihak === p; }).length + ' catatan utang piutang', '', 'who', p); }));
    h += sec('Transaksi', M.slice(0, 8).map(function (x) {
      var d = new Date(x.Waktu), sg = x.Jenis === 'Income' ? '+' : x.Jenis === 'Expense' ? '\u2212' : '';
      return row('t', title(x), d.toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric'}) + ' \u00b7 ' + (x.Jenis === 'Utang/Piutang' ? x.SubJenis : x.Dompet), sg + rp(x.Jumlah), 'tx', x.TxID || x.id || x.ID);
    }), M.length > 8 ? '<button type="button" class="cr-more" data-cr="all">Semua ' + M.length + '</button>' : '');
    return h || '<div class="cr-no"><b>Tidak ada hasil untuk \u201c' + esc(q) + '\u201d</b><p>Coba nama toko, barang, orang, akun, atau nominal seperti 35000.</p></div>';
  }
  function paint() { if (!root) return; root.querySelector('.cr-body').innerHTML = q.trim().length ? resultHTML() : emptyHTML(); root.querySelector('.cr-x').hidden = !q; }

  function open() {
    if (root) return; lastFocus = document.activeElement; q = '';
    root = document.createElement('div'); root.id = 'cr'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Cari');
    root.innerHTML = '<div class="cr-top"><button type="button" class="cr-bk" data-cr="close" aria-label="Tutup pencarian">' + ic('bk') + '</button><div class="cr-field">' + ic('sr') +
      '<input type="search" enterkeyhint="search" autocomplete="off" aria-label="Cari transaksi, toko, akun" placeholder="Cari transaksi, toko, akun"><button type="button" class="cr-x" data-cr="erase" aria-label="Kosongkan" hidden>' + ic('x') + '</button></div></div><div class="cr-body"></div>';
    document.body.appendChild(root); paint();
    var i = root.querySelector('input'); i.focus();
    i.addEventListener('input', function () { q = i.value; paint(); });
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { remember(q); i.blur(); } if (e.key === 'Escape') close(); });
  }
  function close() { if (!root) return; root.remove(); root = null; if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); }

  /* ---------- tujuan: menekan tombol yang sama dengan yang ditekan pengguna ---------- */
  function when(sel, fn, n) { var e = document.querySelector(sel); if (e) return fn(e); if ((n || 0) < 25) setTimeout(function () { when(sel, fn, (n || 0) + 1); }, 60); }
  function press(sel, then) { when(sel, function (e) { e.click(); if (then) setTimeout(then, 90); }); }
  function tabBar(v, then) { var e = [].filter.call(document.querySelectorAll('#m-bar .m-tab[data-v="' + v + '"]'), function (b) { return !b.hidden; })[0]; if (e) { e.click(); if (then) setTimeout(then, 120); } }
  function toTx(set) {
    var G = X.g3 && X.g3.state; tabBar('transaksi', function () {
      if (!G) return; G.q = ''; G.type = 'all'; G.cats = []; G.subs = []; G.accs = []; G.pihak = []; G.tags = []; G.own = 'all'; G.vd = false; G.dr = {m: 'all'}; set(G); X.render(); window.scrollTo(0, 0);
    });
  }
  function toAcc(name) {
    tabBar('dompet', function () {
      var find = function () { return [].filter.call(document.querySelectorAll('#app [data-g4="acc"]'), function (b) { return name === b.dataset.n || name.indexOf(b.dataset.n + ' ') === 0; })[0]; };
      var hitB = find(), heads = [].slice.call(document.querySelectorAll('#app [data-g4="tg"]')), k = 0;
      (function next() { hitB = find(); if (hitB) return hitB.click(); var h = [].slice.call(document.querySelectorAll('#app [data-g4="tg"]'))[k++]; if (!h) return; if (h.getAttribute('aria-expanded') !== 'true') h.click(); setTimeout(next, 70); })();
    });
  }
  function toMod(m) {
    if (m === 'budget' || m === 'event' || m === 'goal') return tabBar('laporan', function () { press('#app [data-g4="tab"][data-v="' + m + '"]'); });
    if (m === 'neraca') return tabBar('dompet');
    if (m === 'dp') return press('.g1 [data-x="go"][data-v="dp"]');
    if (m === 'lap') return press('[data-g4="lapb"]');
    if (m === 'set') return press('[data-g4="set"]');
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-cr]'); if (!el) return;
    ev.preventDefault(); ev.stopPropagation();
    var a = el.dataset.cr, v = el.dataset.v;
    if (a === 'open') return open();
    if (a === 'close') return close();
    if (a === 'erase' || a === 'q') { q = a === 'q' ? v : ''; var i = root.querySelector('input'); i.value = q; i.focus(); return paint(); }
    if (a === 'clear') { try { localStorage.removeItem(KEY); } catch (e) {} return paint(); }
    var typed = q; remember(typed); close();
    if (a === 'mod') return toMod(v);
    if (a === 'acc') return toAcc(v);
    if (a === 'who') { if (X.u5 && X.u5.has && X.u5.has(v)) return X.u5.party(v); return toTx(function (G) { G.pihak = [v]; }); }
    if (a === 'cat') return toTx(function (G) { G.cats = [v]; });
    if (a === 'all') return toTx(function (G) { G.q = typed; });
    if (a === 'tx') return tabBar('transaksi', function () { if (X.g3) X.g3.open(v); });
  }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-g4="tab"],[data-g4="lapb"],[data-g4="set"],#m-bar .m-tab[data-v="dompet"],[data-x="go"][data-v="dp"]'); if (!b) return;
    menuUse(b.dataset.g4 === 'tab' ? b.dataset.v : b.dataset.g4 === 'lapb' ? 'lap' : b.dataset.g4 === 'set' ? 'set' : b.dataset.v === 'dp' ? 'dp' : 'neraca');
  }, true);
  setTimeout(phTick, 600);
  if (X.m4 && X.m4.back) { var ob = X.m4.back; X.m4.back = function () { if (X.g2back && X.g2back()) return true; if (root) { close(); return true; } return ob.apply(this, arguments); }; }

  X.cari = {open: open, close: close, barHTML: barHTML};
})();
