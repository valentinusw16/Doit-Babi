if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['k566'] = '5.5.70';
/* Do it v5.5.70 - Cocokkan saldo: halaman semua akun (hero progres, ikon filter, daftar status), sheet per akun
   (saldo sebenarnya -> selisih langsung -> Buat penyesuaian / Cari transaksinya), riwayat, dan ikon di Aset. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.x42 || !X.rem || !X.info || !X.a5) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, L = Z.L, rp = Z.rp, IX = Z.IX, A = X.a5, IC = A.IC;
  function $(s) { return document.querySelector(s); }
  var LS = 'doit_k5open', K = {}, FIL = 'all';
  function opn() { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } }
  function osave(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function sgn(n) { return (n < 0 ? '−' : '+') + rp(Math.abs(n)); }
  X.info.add('k5', L('Cara memakai Cocokkan saldo', 'Using Check balance'), [L('Bandingkan saldo di aplikasi dengan saldo asli di rekening, e-wallet, atau dompet.', 'Compare the app balance with the real one.'), L('Ketuk akun, isi saldo sebenarnya. Selisih langsung dihitung.', 'Tap an account and enter the real balance.'), L('Buat penyesuaian: aplikasi mencatat transaksi koreksi supaya saldo cocok. Cari transaksinya: selisih disimpan, kamu cek transaksi yang terlewat dulu.', 'Adjust, or look for missing transactions.'), L('Selisih muncul karena ada transaksi yang belum dicatat, biaya admin, atau salah nominal.', 'Differences come from unrecorded items, fees or typos.')]);

  function rows() {
    var last = Z.lastAdjust(), t = C.todayLocal(), o = opn();
    return Z.myWallets().map(function (w) {
      var l = last[w.nama], d = l ? C2.daysBetween(l, t) : null, op = o[w.nama] || null;
      var st = op ? 'open' : d == null ? 'never' : d === 0 ? 'ok0' : d <= 7 ? 'ok' : d <= 30 ? 'old' : 'stale';
      return {w: w, d: d, st: st, op: op};
    });
  }
  var ORD = {open: 0, never: 1, stale: 2, old: 3, ok: 4, ok0: 5};
  function need(r) { return r.st === 'open' || r.st === 'never' || r.st === 'old' || r.st === 'stale'; }
  function tagTxt(r) {
    if (r.st === 'open') return L('Selisih ' + sgn(r.op.real - r.op.book), 'Diff ' + sgn(r.op.real - r.op.book));
    if (r.st === 'never') return L('Belum pernah', 'Never');
    if (r.st === 'ok0') return L('Cocok hari ini', 'Matched today');
    return L(r.d + ' hari lalu', r.d + ' days ago');
  }

  /* ikon di Aset */
  function qa() {
    var n = rows().filter(need).length;
    return '<div class="a5acts b5acts h5qa k5qa"><button data-k5="page"><i>' + IX.scale + (n ? '<u>' + n + '</u>' : '') + '</i>' + L('Cocokkan saldo', 'Check balance') + '</button><button data-k5="hist"><i>' + (IC.clock || IX.scale) + '</i>' + L('Riwayat cocok', 'History') + '</button></div>';
  }

  /* halaman */
  function pageHTML() {
    var r = rows(), tot = r.length, ok = r.filter(function (x) { return x.st === 'ok' || x.st === 'ok0'; }).length, nd = r.filter(need).length, no = r.filter(function (x) { return x.st === 'open'; }).length, pc = tot ? Math.round(ok / tot * 100) : 0;
    var h = '<div class="a5 k5"><div class="a5hero k5hr">' + X.info.btn('k5', 'hi') + '<i class="tp"></i><small>' + L('Dicocokkan 7 hari terakhir', 'Checked in the last 7 days') + '</small><div class="k5big"><b>' + ok + '</b><span>' + L('dari ', 'of ') + tot + L(' akun', ' accounts') + '</span></div><div class="k5bar"><i style="width:' + pc + '%"></i></div><div class="k5hl">' + (nd ? nd + L(' akun perlu dicocokkan', ' accounts need a check') : L('Semua akun sudah cocok', 'All accounts match')) + '</div></div>' +
      '<div class="a5acts b5acts h5qa k5qa k5f">' + [['all', L('Semua', 'All'), IX.scale, 0], ['need', L('Perlu cocok', 'To check'), IC.bell || IX.scale, nd], ['open', L('Selisih', 'Open diff'), IC.out || IX.scale, no], ['hist', L('Riwayat', 'History'), IC.clock || IX.scale, 0]].map(function (x) { return '<button data-k5="' + (x[0] === 'hist' ? 'hist' : 'fil') + '" data-v="' + x[0] + '" class="' + (FIL === x[0] ? 'on' : '') + '"><i>' + x[2] + (x[3] ? '<u>' + x[3] + '</u>' : '') + '</i>' + x[1] + '</button>'; }).join('') + '</div>';
    var f = r.filter(function (x) { return FIL === 'need' ? need(x) : FIL === 'open' ? x.st === 'open' : true; }).sort(function (a, b) { return ORD[a.st] - ORD[b.st]; });
    if (!f.length) return h + '<div class="m-empty">' + (FIL === 'open' ? L('Tidak ada selisih yang terbuka.', 'No open differences.') : L('Tidak ada akun di sini. Semua sudah cocok.', 'Nothing here.')) + '</div></div>';
    var g = {}, ks = []; f.forEach(function (x) { var k = x.w.kel || ''; if (!g[k]) { g[k] = []; ks.push(k); } g[k].push(x); });
    ks.forEach(function (k) {
      h += '<h4 class="k5gh">' + esc(Z.dn(k) || k) + '<b>' + g[k].length + '</b></h4><div class="k5ls">' + g[k].map(function (x) {
        return '<button class="k5row s-' + x.st + '" data-k5="acc" data-v="' + esc(x.w.nama) + '"><i class="k5dot">' + IX.scale + '</i><span class="k5t"><b>' + esc(x.w.nama) + '</b><small>' + L('Buku ', 'Book ') + rp(x.w.saldo) + '</small></span><em>' + tagTxt(x) + '</em></button>';
      }).join('') + '</div>';
    });
    return h + '</div>';
  }
  Z.page('eb', {title: function () { return L('Cocokkan saldo', 'Check balances'); }, render: pageHTML});

  /* sheet per akun */
  function W(n) { return Z.myWallets().filter(function (w) { return w.nama === n; })[0]; }
  function val() { var s = String(K.v || ''); if (!/^-?\d+$/.test(s)) return NaN; return +s; }
  function fmtIn(raw) { var neg = /^-/.test(raw), d = raw.replace(/\D/g, ''); return (neg ? '-' : '') + (d ? C.fmtNum(+d) : ''); }
  function resHTML(w) {
    var real = val(); if (isNaN(real)) return '<div class="k5hint">' + L('Isi saldo sebenarnya. Selisih dihitung otomatis.', 'Enter the real balance.') + '</div>';
    var df = real - w.saldo;
    if (!df) return '<div class="k5ok"><i>' + IC.check + '</i><b>' + L('Saldo cocok', 'Balance matches') + '</b></div><button class="x-b1 b5g k5go" data-k5="okgo">' + L('Catat cocok', 'Mark as matched') + '</button>';
    var h = '<div class="k5df ' + (df > 0 ? 'p' : 'm') + '"><small>' + L('Selisih', 'Difference') + '</small><b>' + sgn(df) + '</b><span>' + (df < 0 ? L('Saldo di aplikasi lebih besar. Mungkin ada pengeluaran atau biaya yang belum dicatat.', 'App balance is higher. Maybe unrecorded expenses.') : L('Saldo asli lebih besar. Mungkin ada pemasukan yang belum dicatat.', 'Real balance is higher. Maybe unrecorded income.')) + '</span></div>';
    if (K.mode === 'adj') return h + '<div class="x-fld"><label>' + L('Catatan penyesuaian', 'Adjustment note') + '</label><input id="k5nt" value="' + esc(K.note) + '" autocomplete="off"></div><button class="x-b1 k5go" data-k5="adjgo">' + L('Catat penyesuaian ', 'Record adjustment ') + sgn(df) + '</button><button class="x-b2 k5bk2" data-k5="back">' + L('Kembali', 'Back') + '</button>';
    return h + '<button class="k5opt" data-k5="adj"><b>' + L('Buat penyesuaian', 'Make an adjustment') + '</b><small>' + L('Aplikasi mencatat transaksi koreksi supaya saldo cocok.', 'Records a correcting entry.') + '</small></button><button class="k5opt" data-k5="seek"><b>' + L('Cari transaksinya', 'Look for the transactions') + '</b><small>' + L('Selisih disimpan. Cek dulu transaksi yang terlewat, lalu cocokkan lagi.', 'Saved. Check for missing items first.') + '</small></button>';
  }
  function sheetHTML() {
    var w = W(K.n), o = opn()[K.n];
    return '<div class="k5sh"><i class="tp"></i><h3>' + esc(K.n) + X.info.btn('k5') + '</h3><div class="k5bk"><small>' + L('Saldo di aplikasi', 'App balance') + '</small><b>' + rp(w.saldo) + '</b></div>' + (o ? '<div class="b5wn k5wn">' + L('Selisih ' + sgn(o.real - o.book) + ' tercatat ' + C.fmtTgl(o.d) + '. Sudah ketemu penyebabnya?', 'Open difference from ' + C.fmtTgl(o.d)) + '</div>' : '') +
      '<div class="x-fld"><label>' + L('Saldo sebenarnya (di rekening atau dompet)', 'Real balance') + '</label><input id="k5in" inputmode="numeric" data-nocalc="1" placeholder="' + C.fmtNum(w.saldo) + '" value="' + (K.v !== '' ? fmtIn(K.v) : '') + '" autocomplete="off"></div><div class="b5qch"><button data-k5="same">' + L('Sama persis dengan aplikasi', 'Same as app') + '</button></div><div id="k5res">' + resHTML(w) + '</div></div>' + Z.foot('<span></span>', '<button class="x-b2" data-k5="x">' + L('Tutup', 'Close') + '</button>');
  }
  function openSheet(n) { var o = opn()[n]; K = {n: n, v: o ? String(o.real) : '', mode: 'inp', note: L('Penyesuaian saldo', 'Balance adjustment')}; if (!W(n)) { X.toast(L('Saldo hanya bisa dicocokkan oleh pemilik akun', 'Only the owner can check this balance')); return; } if ($('#m-ovl .m-sheet.x-sh')) Z.resheet(sheetHTML()); else Z.sheet('k5', sheetHTML()); }
  function upd() { var w = W(K.n), r = $('#k5res'); if (w && r) r.innerHTML = resHTML(w); }

  /* riwayat */
  function histHTML() {
    var kat = {}, it = []; S.M.kategori.forEach(function (k) { if (k.SubKategori === 'Adjust Gain' || k.SubKategori === 'Adjust Loss') kat[k.KodeAkun] = 1; });
    for (var id in S.tx) { var x = S.tx[id]; if (x.Status !== 'Aktif' || !kat[x.KodeAkun]) continue; it.push({d: x.Waktu.substr(0, 10), n: x.Dompet, a: (x.Jenis === 'Income' ? 1 : -1) * Math.abs(+x.Jumlah), t: x.Catatan || ''}); }
    var mk = X.rem.marks(); for (var q in mk) it.push({d: mk[q], n: q, a: 0, t: ''});
    it.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    return '<h3>' + L('Riwayat cocok', 'History') + '</h3><div class="m-sub">' + L('Penyesuaian dan saldo yang dicatat cocok', 'Adjustments and matches') + '</div>' + (it.length ? '<div class="k5hs">' + it.slice(0, 30).map(function (e) { return '<div class="k5hi"><span class="d">' + C.fmtTgl(e.d) + '</span><span class="tx"><b>' + esc(e.n) + '</b><small>' + (e.a ? esc(e.t) : L('Dicatat cocok', 'Marked as matched')) + '</small></span><span class="am ' + (e.a < 0 ? 'out' : e.a > 0 ? 'in' : 'ok') + '">' + (e.a ? sgn(e.a) : '✓') + '</span></div>'; }).join('') + '</div>' : '<div class="m-empty">' + L('Belum ada riwayat.', 'No history yet.') + '</div>') + Z.foot('<span></span>', '<button class="x-b2" data-k5="x">' + L('Tutup', 'Close') + '</button>');
  }

  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t || !t.id) return;
    if (t.id === 'k5in') { var f = fmtIn(t.value.replace(/[^\d-]/g, '').replace(/(?!^)-/g, '')); t.value = f; K.v = f.replace(/\./g, '').replace(/,/g, ''); K.mode = 'inp'; upd(); }
    if (t.id === 'k5nt') K.note = t.value;
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-k5]'); if (!b) return; ev.stopPropagation();
    var a = b.getAttribute('data-k5'), v = b.getAttribute('data-v') || '', w = K.n ? W(K.n) : null, o;
    if (a === 'page') { Z.go('eb'); return; }
    if (a === 'fil') { FIL = v; X.render(); return; }
    if (a === 'hist') { Z.sheet('k5h', histHTML()); return; }
    if (a === 'acc') { openSheet(v); return; }
    if (a === 'x') { Z.close(); return; }
    if (a === 'same' && w) { K.v = String(w.saldo); K.mode = 'inp'; var i = $('#k5in'); if (i) i.value = fmtIn(K.v); upd(); return; }
    if (a === 'adj') { K.mode = 'adj'; upd(); return; }
    if (a === 'back') { K.mode = 'inp'; upd(); return; }
    if (a === 'okgo' && w) { o = opn(); delete o[K.n]; osave(o); var nm = K.n; Z.close(function () { X.rem.cek(nm); }); return; }
    if (a === 'seek' && w) { o = opn(); o[K.n] = {d: C.todayLocal(), real: val(), book: w.saldo}; osave(o); Z.close(function () { X.toast(L('Selisih disimpan. Cek transaksi akun ini, lalu cocokkan lagi.', 'Saved. Check the account, then match again.')); X.render(); }); return; }
    if (a === 'adjgo' && w) { try { Z.postAdjust(w, val(), K.note || L('Penyesuaian saldo', 'Balance adjustment')); o = opn(); delete o[K.n]; osave(o); Z.close(function () { X.touch(); X.render(); X.toast(L('Penyesuaian dicatat. Saldo sekarang cocok.', 'Adjustment recorded.')); if (X.syncNow) X.syncNow(); }); } catch (er) { X.toast(er.message); } return; }
  }, true);
  X.k5 = {qa: qa, sheet: openSheet};
})();
