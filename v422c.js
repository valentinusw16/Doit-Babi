if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v422c'] = '5.3.0';
/* Do it v4.2.2 - Catat transaksi kotak berurutan (HP). Dasar lama (4.0.5): bentuk kalimat: 4 jenis (Pengeluaran, Pendapatan, Transfer, Utang/Piutang), kalkulator mode lanjutan,
   roda tanggal/jam, saran dari kebiasaan 2 bulan terakhir, pelunasan utang/piutang. Memakai jalur simpan yang sama dengan formulir lama
   (C.makeTx + antrean sinkron), tanpa perubahan server. Mengubah transaksi (v4.4.1) memakai form yang sama: semua kotak terisi, ketuk untuk mengubah, Simpan = koreksi (batalkan lama + catat baru). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.S || !X.C) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc;
  var SH = null;   // shadow root: gaya formulir ini terpisah dari CSS aplikasi (kelas .amt, .kp, .row, dll ada di style.css)
  function $(s, r) { return (r || SH || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || SH || document).querySelectorAll(s)); }
  var P = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var I = {nxt: P('<path d="M5 12h14M13 6l6 6-6 6"/>', 2.4), x: P('<path d="M6 6l12 12M18 6L6 18"/>'), dn: P('<path d="M6 9l6 6 6-6"/>', 2.2), bk: P('<path d="M20 5H9l-6 7 6 7h11z"/><path d="M13 9.5l4 5M17 9.5l-4 5"/>', 1.9), ok: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6)};
  var JEN = {out: 'Expense', 'in': 'Income', trf: 'Transfer', debt: 'Utang/Piutang'};
  var TYPES = {out: {n: 'Pengeluaran', c: 'var(--out)'}, 'in': {n: 'Pendapatan', c: 'var(--in)'}, trf: {n: 'Transfer', c: 'var(--trf)'}, debt: {n: 'Utang / Piutang', c: 'var(--warn)'}};
  var ARAH = {lend: 'meminjamkan', borrow: 'meminjam', recv: 'menerima pelunasan', pay: 'membayar utang'};
  var SUBJ = {lend: 'Beri pinjaman', borrow: 'Pinjam', recv: 'Terima pelunasan', pay: 'Bayar utang'};
  var Q = null, UNDO = null;

  /* ---------- util ---------- */
  function p2(n) { return String(n).padStart(2, '0'); }
  function rp(n) { return C.fmtRp(n); }
  function t12(d) { var h = d.getHours(); return (h % 12 || 12) + ':' + p2(d.getMinutes()) + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function dOnly(d) { return d.toLocaleDateString(S.pref && S.pref.lang === 'en' ? 'en-GB' : 'id-ID', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'}); }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function fmtW(d) { return ymd(d) + 'T' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function parseW(s) { var m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : new Date(); }
  function fmtN(n) { return C.fmtNum(Math.round(n * 100) / 100); }
  function amt() { var r = X.exprEval(Q.expr, false); return isFinite(r) && r > 0 ? r : 0; }
  function fmtX(e) { return String(e).replace(/\d+(?:\.\d*)?/g, function (m) { var q = m.split('.'); return C.fmtNum(+q[0]) + (q.length > 1 ? ',' + q[1] : ''); }); }
  function hasOp() { return /[+−×÷()]/.test(String(Q.expr).replace(/^−/, '')); }
  var PAL = ['#35609a', '#3f7568', '#8a4658', '#5b4a86', '#a1583f', '#4a5568', '#a08545', '#2f4a73', '#2d7a67', '#7a5a3a'];
  function colOf(s) { var h = 0; String(s).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return PAL[h % PAL.length]; }
  function dn(x) { return X.dn ? X.dn(x) : x; }

  /* ---------- data ---------- */
  function accs() {
    var bal = {}; try { C.walletBalances(X.getLines(), S.M, null).forEach(function (r) { bal[r.nama] = r.saldo; }); } catch (e) {}
    var use = {}; C.recent(S.tx, function (x) { return x.Dompet; }, 300).forEach(function (x) { use[x.Dompet] = (use[x.Dompet] || 0) + 1; if (x.DompetTujuan) use[x.DompetTujuan] = (use[x.DompetTujuan] || 0) + 1; });
    return S.M.dompetAktif.slice().sort(function (a, b) { return ((a.Pemilik === S.cfg.user ? 1 : 0) - (b.Pemilik === S.cfg.user ? 1 : 0)) * -0.5 + ((use[b.Nama] || 0) - (use[a.Nama] || 0)) || String(a.Nama).localeCompare(b.Nama); })
      .map(function (d) { return {id: d.Nama, n: d.Nama, s: d.Pemilik || '', b: bal[d.Nama], c: colOf(d.Nama)}; });
  }
  function cats() {
    var j = JEN[Q.t], fr = {}; C.recent(S.tx, function (x) { return x.Jenis === j; }, 800).forEach(function (x) { fr[x.KodeAkun] = (fr[x.KodeAkun] || 0) + 1; });
    return S.M.kategori.filter(function (k) { return k.Jenis === j && k.Aktif; }).sort(function (a, b) { return (fr[b.KodeAkun] || 0) - (fr[a.KodeAkun] || 0); });
  }
  function catName(kode) { var k = S.M.katByKode[kode]; return k ? dn(k.SubKategori) : ''; }
  function accName(id) { return id || ''; }
  function evTags() { try { return X.e5 && X.e5.tagList ? X.e5.tagList() : []; } catch (e) { return []; } }
  function allTags() { var l = evTags().slice(); Q.tags.forEach(function (t) { if (l.indexOf(t) < 0) l.push(t); }); return l; }
  function openL(kind) { var f = X.fObj(S.owner); return C.openLoans(S.tx).filter(function (l) { return l.kind === kind && (!f || !f.pemilik || l.pemilik === f.pemilik); }); }
  function kindOf(a) { return a === 'recv' ? 'Piutang' : a === 'pay' ? 'Utang' : null; }
  function mmLoans() { var kd = kindOf(Q.arah); return kd ? openL(kd) : []; }
  function mmTot() { var by = {}, t = 0; mmLoans().forEach(function (l) { by[l.id] = l; }); (Q.mm || []).forEach(function (id) { if (by[id]) t += by[id].sisa; }); return t; }
  function mmSplit() { var by = {}, rem = amt(), m = {}, tot = 0; mmLoans().forEach(function (l) { by[l.id] = l; }); if (!rem) rem = mmTot();
    (Q.mm || []).forEach(function (id) { var l = by[id]; if (!l) return; tot += l.sisa; var q = Math.min(l.sisa, Math.max(0, rem)); m[id] = q; rem -= q; });
    return {m: m, tot: tot, over: Math.max(0, Math.round(rem)), n: (Q.mm || []).length}; }
  function mmSync() { var tot = mmTot(); if (!Q.expr || String(Q.mmAuto) === Q.expr) { Q.expr = tot ? String(tot) : ''; Q.fill = 1; Q.mmAuto = tot; } }
  function refO() { return Q.ref ? openL(kindOf(Q.arah) || 'Piutang').concat(openL('Utang')).filter(function (l) { return l.id === Q.ref; })[0] : null; }
  function loanKet(l) { var x = S.tx[l.id] || {}; return x.Catatan || x.Barang || x.Toko || ''; }
  var HC = {key: '', rows: []};
  function habits() {
    var j = JEN[Q.t], key = S.rev + '|' + Object.keys(S.tx).length + '|' + j; if (HC.key === key) return HC.rows;
    var cut = X.C2.addDays(C.todayLocal(), -61);
    HC.rows = C.recent(S.tx, function (x) { return x.Jenis === j && x.Waktu.substr(0, 10) >= cut; }, 1500).map(function (x) {
      return {barang: C.clean(x.Barang), toko: C.clean(x.Toko), lokasi: C.clean(x.Lokasi), kode: x.KodeAkun, dompet: x.Dompet, jumlah: +x.Jumlah, tags: String(x.Tag || '').split(/[\s,]+/).map(function (t) { return t.replace(/^#/, ''); }).filter(Boolean), hour: +x.Waktu.substr(11, 2)};
    });
    HC.key = key; return HC.rows;
  }
  function hdist(a, b) { var d = Math.abs(a - b); return Math.min(d, 24 - d); }
  function agg(field, q, ctx) {
    var map = {}, nowH = new Date().getHours(); q = (q || '').toLowerCase();
    habits().forEach(function (r) { var k = r[field]; if (!k) return; var m = map[k.toLowerCase()] || (map[k.toLowerCase()] = {k: k, f: 0, sum: 0, rows: [], hd: 99}); m.f++; m.sum += r.jumlah; m.rows.push(r); m.hd = Math.min(m.hd, hdist(r.hour, nowH)); });
    return Object.keys(map).map(function (kk) {
      var m = map[kk], pos = kk.indexOf(q), sc = Math.log(m.f + 1) - m.hd * 0.12;
      if (q) { if (pos < 0) return null; sc += pos === 0 ? 4 : 2.5; }
      if (ctx && ctx(m)) sc += 3; m.avg = m.sum / m.f; m.top = m.rows[0]; m.sc = sc; return m;
    }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 6);
  }
  function topNow() {
    var f = Q.t === 'in' ? 'toko' : 'barang', nowH = new Date().getHours();
    return agg(f, '', null).filter(function (m) { return m.f >= 2; }).map(function (m) { return {m: m, sc: Math.log(m.f + 1) - hdist(m.top.hour, nowH) * 0.5}; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3).map(function (x) { return x.m.top; });
  }
  function applyRow(r) {
    Q.prev = {barang: Q.barang, toko: Q.toko, lokasi: Q.lokasi, cat: Q.cat, acc: Q.acc, expr: Q.expr, tags: Q.tags.slice(), fill: Q.fill};
    Q.barang = r.barang; Q.toko = r.toko; Q.lokasi = r.lokasi; if (S.M.katByKode[r.kode] && S.M.katByKode[r.kode].Aktif) Q.cat = r.kode;
    if (S.M.dompet[r.dompet] && S.M.dompet[r.dompet].Aktif) Q.acc = r.dompet; Q.tags = r.tags.filter(function (t) { return evTags().indexOf(String(t).toLowerCase()) >= 0; });
    if (!Q.expr) { Q.expr = String(r.jumlah); Q.fill = 1; } Q.auto = r;
  }

  /* ---------- v4.2.0: saran akun + kalender ---------- */
  function accRank(kind) {
    var j = JEN[Q.t], src = C.recent(S.tx, function (x) { return Q.t === 'trf' || Q.t === 'debt' ? true : x.Jenis === j; }, 600), sc = {}, cnt = {}, why = {};
    src.forEach(function (x) {
      var a = kind === 'acc2' ? x.DompetTujuan : x.Dompet; if (!a) return; cnt[a] = (cnt[a] || 0) + 1; var w = 1;
      if (Q.t === 'out' || Q.t === 'in') { var m = Q.toko && x.Toko === Q.toko ? Q.toko : Q.cat && x.KodeAkun === Q.cat ? catName(Q.cat) : Q.barang && x.Barang === Q.barang ? Q.barang : ''; if (m) { w = 4; if (!why[a]) why[a] = m; } }
      if (Q.t === 'debt' && Q.pihak && x.Pihak === Q.pihak) { w = 4; if (!why[a]) why[a] = Q.pihak; }
      sc[a] = (sc[a] || 0) + w;
    });
    if (kind === 'acc2') delete sc[Q.acc];
    var act = {}; S.M.dompetAktif.forEach(function (d) { act[d.Nama] = 1; });
    return {top: Object.keys(sc).filter(function (a) { return act[a]; }).sort(function (a, b) { return sc[b] - sc[a]; }).slice(0, 3), cnt: cnt, why: why};
  }
  function d0(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  /* ---------- bahasa, urutan isian, draf (Rev 13) ---------- */
  function en() { return S.pref && S.pref.lang === 'en'; }
  function Lx(a, b) { return en() ? b : a; }
  function tr(root) { if (en() && X.m5en) X.m5en.tr(root); }


  /* ===== v4.2.2: kotak berurutan ===== */
  var IC = {
    cash: '<rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5 12v8h14v-8"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    wallet: '<path d="M4 7a2 2 0 0 1 2-2h11v4"/><rect x="4" y="7" width="16" height="12" rx="3"/><circle cx="16" cy="13" r="1.2"/>',
    note: '<path d="M6 4h9l4 4v12H6z"/><path d="M9 12h7M9 16h5"/>',
    hash: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',
    swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    srch: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    chl: '<path d="M15 6l-6 6 6 6"/>',
    chr: '<path d="M9 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    arr: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    bs: '<path d="M20 6H9l-5 6 5 6h11z"/><path d="M12 10l4 4M16 10l-4 4"/>',
    up: '<path d="M7 17L17 7M8 7h9v9"/>',
    dn: '<path d="M17 7L7 17M16 17H7V8"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v9M9.5 10a2 2 0 0 1 2-1.5h1.3a1.7 1.7 0 0 1 0 3.5h-1.6a1.7 1.7 0 0 0 0 3.5h1.4a2 2 0 0 0 2-1.5"/>'
  };
  function Ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (IC[n] || IC.grid) + '</svg>'; }
  var TI = {out: 'up', 'in': 'dn', trf: 'swap', pi: 'coin', ut: 'coin'};
  var TCOL = {out: 'var(--out)', 'in': 'var(--in)', trf: 'var(--trf)', pi: 'var(--warn)', ut: 'var(--warn)'};
  function tkey() { return Q.t === 'debt' ? (Q.side || (Q.arah === 'borrow' || Q.arah === 'pay' ? 'ut' : 'pi')) : Q.t; }
  function TLb(k) { return {out: Lx('Pengeluaran', 'Expense'), 'in': Lx('Pendapatan', 'Income'), trf: 'Transfer', pi: Lx('Piutang', 'Receivable'), ut: Lx('Utang', 'Debt')}[k]; }
  function esc2(s) { return esc(s); }
  function nz(x) { return String(x || '').toLowerCase(); }
  /* v4.6.3: pilihan menutup setelah dipilih (Q.pk), kategori & akun cari-dulu (Q.qs) */
  function PK() { return Q.pk || (Q.pk = {}); }
  function isSQ(k) { return k === 'cat' || k === 'acc' || k === 'acc2' || k === 'ag'; }

  /* urutan isian (sama dengan mockup) */
  var FORD = {out: ['amt', 'barang', 'toko', 'lokasi', 'cat', 'acc', 'tgl', 'jam', 'note', 'tag'], 'in': ['amt', 'toko', 'cat', 'acc', 'tgl', 'jam', 'note', 'tag'], trf: ['amt', 'acc', 'acc2', 'fee', 'tgl', 'jam', 'note', 'tag']};
  function FL() {
    if (Q.t !== 'debt') { var f0 = FORD[Q.t]; try { if (X.b5 && X.b5.fOn(Q)) { f0 = f0.slice(); f0.splice(f0.indexOf(Q.t === 'trf' ? 'acc2' : 'cat') + 1, 0, 'bud'); } } catch (e) {} if (Q.t === 'out' && Q.e5 && f0.indexOf('tag') >= 0) { f0 = f0.slice(); f0.push('ag'); } return f0; }
    var rec = Q.arah === 'recv' || Q.arah === 'pay';
    if (rec && Q.mm && Q.mmFirst) return ['arah', 'pihak', 'ref', 'amt', 'acc', 'tgl', 'jam', 'note', 'tag'];
    return ['amt', 'arah', 'pihak', 'acc'].concat(rec ? ['ref'] : [], ['tgl', 'jam'], rec ? [] : ['due'], ['note', 'tag']);
  }
  function LBL(k) {
    var t = Q.t, inc = t === 'in' || Q.arah === 'recv' || Q.arah === 'borrow';
    return {
      amt: t === 'out' ? Lx('Jumlah keluar', 'Amount spent') : t === 'in' ? Lx('Jumlah masuk', 'Amount received') : t === 'trf' ? Lx('Jumlah dipindah', 'Amount moved') : Lx('Jumlah', 'Amount'),
      barang: Lx('Barang / untuk apa', 'Item / purpose'), toko: t === 'in' ? Lx('Dari mana / siapa', 'From where / whom') : Lx('Toko / dengan siapa', 'Store / with whom'), lokasi: Lx('Lokasi / dekat mana', 'Place / near where'),
      cat: t === 'in' ? Lx('Kategori pendapatan', 'Income category') : Lx('Kategori', 'Category'),
      acc: t === 'trf' ? Lx('Dari akun', 'From account') : inc ? Lx('Masuk ke', 'Goes into') : Lx('Dibayar dari', 'Paid from'), acc2: Lx('Ke akun', 'To account'),
      fee: Lx('Biaya admin', 'Admin fee'), tgl: Lx('Tanggal', 'Date'), jam: Lx('Jam', 'Time'), note: Lx('Catatan', 'Note'), tag: 'Tag', ag: Lx('Agenda event', 'Event agenda'),
      bud: Lx('Masuk budget', 'Budget line'), arah: Lx('Jenis catatan', 'Entry type'), pihak: Lx('Dengan siapa', 'With whom'), ref: Lx('Pelunasan untuk', 'Repayment for'), due: Lx('Jatuh tempo', 'Due date')
    }[k];
  }
  var ICN = {bud: 'grid', amt: 'cash', barang: 'bag', toko: 'store', lokasi: 'pin', cat: 'grid', acc: 'wallet', acc2: 'wallet', fee: 'cash', tgl: 'cal', jam: 'clock', note: 'note', tag: 'hash', ag: 'cal', arah: 'swap', pihak: 'user', ref: 'note', due: 'cal'};
  function PHD(k) { return {barang: Lx('Nama barang atau keperluannya', 'Item name or purpose'), toko: Lx('Nama toko atau orangnya', 'Store name or person'), lokasi: Lx('Nama tempat atau patokan', 'Place name or landmark'), note: Lx('Tulis catatan', 'Write a note'), tag: Lx('Tambah tag', 'Add a tag'), pihak: Lx('Nama orang', 'Person name'), fee: '0'}[k] || ''; }
  var OPT = {bud: 1, note: 1, tag: 1, due: 1, fee: 1};
  function reqKeys() { return Q.t === 'out' ? ['barang', 'toko', 'lokasi'] : Q.t === 'in' ? ['toko'] : []; }
  var AUTO = {acc: 1, tgl: 1, jam: 1};
  var TXT = {barang: 1, toko: 1, lokasi: 1, note: 1, tag: 1, fee: 1};
  function isTxt(k) { return !!TXT[k] || (k === 'pihak' && (Q.arah === 'lend' || Q.arah === 'borrow')); }
  function arahLbl() { return Q.arah ? Lx(SUBJ[Q.arah], {lend: 'Lend money', borrow: 'Borrow', recv: 'Receive repayment', pay: 'Repay debt'}[Q.arah]) : ''; }
  function catLabel(kode) { var k = S.M.katByKode[kode]; if (!k) return ''; var g = dn(k.Kategori), s = dn(k.SubKategori); return nz(g) === nz(s) ? s : g + ' › ' + s; }
  function VAL(k) {
    if (k === 'amt') return amt() ? rp(amt()) : '';
    if (k === 'bud') { try { return X.b5 ? X.b5.fVal(Q) : ''; } catch (e) { return ''; } }
    if (k === 'tgl') return dOnly(Q.dt);
    if (k === 'jam') return t12(Q.dt);
    if (k === 'due') return Q.due ? dOnly(Q.due) : '';
    if (k === 'tag') return Q.tags.map(function (x) { return '#' + x; }).join(' ');
    if (k === 'ag') return Q.e5 && Q.e5.a && X.e5 ? X.e5.agName(Q) : '';
    if (k === 'cat') return Q.cat ? catLabel(Q.cat) : '';
    if (k === 'arah') return arahLbl();
    if (k === 'acc') return Q.acc || '';
    if (k === 'acc2') return Q.acc2 || '';
    if (k === 'fee') return Q.fee ? rp(Q.fee) : '';
    if (k === 'ref' && Q.mm) return Q.mm.length ? Q.mm.length + Lx(' pinjaman · sisa ', ' loans · left ') + rp(mmTot()) : ''; if (k === 'ref') { var o = refO(); return o ? C.fmtTgl(o.tanggal) + ' · ' + Lx('sisa ', 'left ') + rp(o.sisa) : ''; }
    return Q[k] || '';
  }

  /* ---------- katalog kategori (kategori → subkategori) ---------- */
  var CGC = {key: '', g: null};
  function icoOf(k) { try { return X.catIcon ? X.catIcon(k.Kategori, k.SubKategori, k.KodeAkun) : Ic('grid', 22); } catch (e) { return Ic('grid', 22); } }
  function groups() {
    var key = S.rev + '|' + Q.t + '|' + (en() ? 1 : 0) + '|' + Object.keys(S.tx).length; if (CGC.key === key && CGC.g) return CGC.g;
    var map = {}, out = [];
    cats().forEach(function (k) {
      var g = map[k.Kategori]; if (!g) { g = map[k.Kategori] = {key: k.Kategori, name: dn(k.Kategori), items: []}; out.push(g); }
      g.items.push({kode: k.KodeAkun, sub: dn(k.SubKategori), ic: icoOf(k)});
    });
    out.forEach(function (g) { g.ic = g.items[0].ic; g.single = g.items.length === 1 && nz(g.items[0].sub) === nz(g.name); });
    CGC = {key: key, g: out}; return out;
  }
  function groupOf(kode) { var k = S.M.katByKode[kode]; return k ? groups().filter(function (g) { return g.key === k.Kategori; })[0] : null; }
  function itemOf(kode) { var g = groupOf(kode); return g ? g.items.filter(function (i) { return i.kode === kode; })[0] : null; }
  function catSug() {
    var sc = {}, cn = {}, hh = {}, cx = {}, nowH = new Date().getHours();
    habits().forEach(function (r) {
      var k = r.kode; if (!k || !itemOf(k)) return; var near = hdist(r.hour, nowH) <= 2, w = near ? 2 : 1, c = null;
      if (Q.barang && r.barang === Q.barang) c = Q.barang; else if (Q.toko && r.toko === Q.toko) c = Q.toko;
      if (c) { w *= 5; cx[k] = cx[k] || c; } sc[k] = (sc[k] || 0) + w; cn[k] = (cn[k] || 0) + 1; if (near) hh[k] = 1;
    });
    return Object.keys(sc).sort(function (a, b) { return sc[b] - sc[a]; }).slice(0, 6).map(function (k) { return {kode: k, n: cx[k] ? Lx('biasa untuk ', 'usual for ') + cx[k] : hh[k] ? Lx('biasa jam ini', 'usual at this hour') : cn[k] + '×'}; });
  }
  function catHits(q, only) {
    q = nz(q).trim(); var out = [];
    groups().forEach(function (g) { if (only && g !== only) return; g.items.forEach(function (it) { if (!q || nz(it.sub).indexOf(q) >= 0 || (!only && nz(g.name).indexOf(q) >= 0)) out.push({g: g, it: it}); }); });
    return out;
  }

  /* ---------- saran dari kebiasaan ---------- */
  function noteOf(r, k) { return k; }
  function amtSug() {
    var sc = {}, nowH = new Date().getHours(), near = {};
    habits().forEach(function (r) { if (!r.jumlah) return; var n = hdist(r.hour, nowH) <= 2; sc[r.jumlah] = (sc[r.jumlah] || 0) + (n ? 2 : 1); if (n) near[r.jumlah] = 1; });
    return Object.keys(sc).sort(function (a, b) { return sc[b] - sc[a]; }).slice(0, 4).map(function (a) { return {v: a, l: rp(+a), n: near[a] ? Lx('biasa jam ini', 'usual at this hour') : ''}; });
  }
  function txtSug(k) {
    var q = (k === 'tag' ? Q.tbuf : Q[k]) || '', ctx = null, nowH = new Date().getHours();
    if (k === 'note') {
      var cnt = {}, ctxN = {}; C.recent(S.tx, function (x) { return x.Catatan && x.Jenis === JEN[Q.t] || (x.Catatan && Q.t === 'debt'); }, 500).forEach(function (x) { var n = C.clean(x.Catatan); if (!n) return; cnt[n] = (cnt[n] || 0) + 1; if ((Q.barang && x.Barang === Q.barang) || (Q.toko && x.Toko === Q.toko) || (Q.pihak && x.Pihak === Q.pihak)) ctxN[n] = 1; });
      return Object.keys(cnt).filter(function (n) { return !q || nz(n).indexOf(nz(q)) >= 0; }).sort(function (a, b) { return ((ctxN[b] ? 99 : 0) + cnt[b]) - ((ctxN[a] ? 99 : 0) + cnt[a]); }).slice(0, 6).map(function (n) { return {v: n, n: ctxN[n] ? Lx('biasa untuk ini', 'usual for this') : cnt[n] + '×'}; });
    }
    if (k === 'tag') return allTags().filter(function (t) { return !q || nz(t).indexOf(nz(q.replace(/^#/, ''))) >= 0; }).slice(0, 14).map(function (t) { return {v: t, n: '', tag: 1}; });
    if (k === 'fee' || k === 'pihak') return [];
    if (k === 'toko' && Q.barang) ctx = function (m) { return m.rows.some(function (r) { return r.barang === Q.barang; }); };
    if (k === 'lokasi' && Q.toko) ctx = function (m) { return m.rows.some(function (r) { return r.toko === Q.toko; }); };
    if (k === 'barang' && Q.toko) ctx = function (m) { return m.rows.some(function (r) { return r.toko === Q.toko; }); };
    return agg(k, q, ctx).map(function (m) { var cx = ctx && ctx(m); return {v: m.k, n: cx ? Lx('biasa untuk ', 'usual for ') + (k === 'toko' ? Q.barang : Q.toko) : m.hd <= 2 ? Lx('biasa jam ini', 'usual at this hour') : m.f + '×'}; });
  }
  function pihakSug() {
    var kd = kindOf(Q.arah), q = nz(Q.pihak);
    if (kd) {
      var grp = {}; openL(kd).forEach(function (l) { var g = grp[l.pihak] || (grp[l.pihak] = {p: l.pihak, s: 0}); g.s += l.sisa; });
      return Object.keys(grp).filter(function (p) { return !q || nz(p).indexOf(q) >= 0; }).map(function (p) { return {v: p, n: (kd === 'Piutang' ? Lx('berutang ', 'owes ') : Lx('kamu berutang ', 'you owe ')) + rp(grp[p].s)}; });
    }
    var fr = {}; C.recent(S.tx, function (x) { return x.Pihak; }, 300).forEach(function (x) { fr[x.Pihak] = (fr[x.Pihak] || 0) + 1; });
    var names = (S.M.pihak || []).filter(function (x) { return x.Aktif; }).map(function (x) { return x.Nama; });
    return names.filter(function (p) { return !q || nz(p).indexOf(q) >= 0; }).sort(function (a, b) { return (fr[b] || 0) - (fr[a] || 0); }).slice(0, 8).map(function (p) { return {v: p, n: fr[p] ? fr[p] + '×' : ''}; });
  }


  /* ---------- draf (satu), bisa dibuka lagi dari bar di atas pill ---------- */
  var DK = 'doit_draft';
  function hasContent() { return !!(Q && !Q.edit && (Q.expr || Q.barang || Q.toko || Q.lokasi || Q.cat || Q.note || Q.pihak || Q.tags.length)); }
  function dsum() {
    var v = amt(); return {c: Q.t, n: rp(v), s: Q.t === 'trf' ? (Q.acc || '') + ' → ' + (Q.acc2 || '') : Q.t === 'debt' ? (Q.pihak || '') : [Q.cat ? catLabel(Q.cat) : '', Q.barang].filter(Boolean).join(' · ')};
  }
  var DRAFT = null;
  function dLoad() { try { var j = JSON.parse(localStorage.getItem(DK) || 'null'); if (j && j.q) { j.q.dt = new Date(j.q.dt); if (j.q.due) j.q.due = new Date(j.q.due); return j; } } catch (e) {} return null; }
  function dSave() { try { if (DRAFT) localStorage.setItem(DK, JSON.stringify(DRAFT)); else localStorage.removeItem(DK); } catch (e) {} }
  function dShow() { if (X.m4w && X.m4w.draft) X.m4w.draft.set(DRAFT ? DRAFT.s : null); }
  function mini() {
    if (!hasContent()) { closeForm(); return; }
    var q = Object.assign({}, Q, {open: null, ov: null, pending: null, err: '', browse: null, qs: '', prev: null, auto: null, _cm: null, _wl: 0});
    DRAFT = {q: q, s: dsum()}; dSave(); closeForm(); dShow();
    setTimeout(function () { toast('<div>' + Lx('Disimpan sebagai draf', 'Saved as draft') + '</div>', 2200); }, 200);
  }
  function dClear() { DRAFT = null; dSave(); dShow(); }
  function resume() {
    if (!DRAFT) return; ensure(); Q = DRAFT.q; Q.open = null; Q.ov = null; Q.pending = null; Q.err = ''; Q.browse = null; Q.qs = ''; Q.conf = Q.conf || {}; Q.i = Q.i || 0; DRAFT = null; dSave(); dShow();
    ovClose(); $('#m5c').classList.add('on'); SH.host.style.pointerEvents = 'auto'; if (X.m4w && X.m4w.lock) X.m4w.lock(1); var b = $('#m-bar'); if (b) b.classList.add('away');
    render(); if (SH._fit) SH._fit();
  }
  function ovClose() { var o = $('#m5o'); if (o) o.remove(); if (Q) Q.ov = null; }
  function ovShow(h) { ovClose(); $('#m5c').insertAdjacentHTML('beforeend', h); }
  function xConfirm() {
    Q.ov = 'xc';
    ovShow('<div class="cfo" id="m5o" data-a="dkeep"><div class="cfb"><h3>' + Lx('Tutup form ini?', 'Close this form?') + '</h3><p>' + Lx('Isianmu belum disimpan.', 'What you entered is not saved yet.') + '</p><button class="y" data-a="dmini">' + Lx('Simpan sebagai draf', 'Save as draft') + '</button><button class="d" data-a="ddiscard">' + Lx('Buang', 'Discard') + '</button><button class="g" data-a="dkeep">' + Lx('Lanjut mengisi', 'Keep editing') + '</button></div></div>');
  }
  function shake() { var b = $('#m5d .nx'); if (!b) return; b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); var h = $('.fd.c .bxx'); if (h) { h.classList.remove('sh'); void h.offsetWidth; h.classList.add('sh'); } }
  var GH = 0;

  /* ---------- kalender ---------- */
  function calHTML(kind) {
    var due = kind === 'due', sel = due ? (Q.due ? d0(Q.due) : null) : d0(Q.dt), today = d0(new Date()), max = due ? null : new Date(today.getTime() + 7 * 864e5), min = due ? today : null;
    var m = Q._cm || new Date((sel || today).getFullYear(), (sel || today).getMonth(), 1); Q._cm = m;
    var ee = en(), ML = ee ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], DN = ee ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    var busy = {}; if (!due) { var pre = m.getFullYear() + '-' + p2(m.getMonth() + 1); for (var id in S.tx) { var x = S.tx[id]; if (x.Status === 'Aktif' && x.Waktu.substr(0, 7) === pre) busy[+x.Waktu.substr(8, 2)] = 1; } }
    var first = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), cells = '';
    for (var i = 0; i < first; i++) cells += '<span></span>';
    for (var k = 1; k <= n; k++) {
      var d = new Date(m.getFullYear(), m.getMonth(), k), off = (max && d > max) || (min && d < min), cls = [sel && d.getTime() === sel.getTime() ? 'sel' : '', d.getTime() === today.getTime() ? 'tdy' : '', d.getDay() === 0 ? 'sun' : '', off ? 'off' : ''].join(' ');
      cells += '<button class="cd ' + cls + '" ' + (off ? 'disabled' : '') + ' data-a="cald" data-k="' + kind + '" data-v="' + d.getTime() + '">' + k + (busy[k] ? '<i></i>' : '') + '</button>';
    }
    var prevOk = !min || new Date(m.getFullYear(), m.getMonth(), 0) >= min, nextOk = !max || new Date(m.getFullYear(), m.getMonth() + 1, 1) <= max;
    var qk = due ? [[Lx('1 minggu', '1 week'), 7], [Lx('2 minggu', '2 weeks'), 14], [Lx('1 bulan', '1 month'), 30]].map(function (q) { return '<button data-a="cald" data-k="due" data-v="' + (today.getTime() + q[1] * 864e5) + '">' + q[0] + '</button>'; }).join('') + '<button class="g" data-a="duec">' + Lx('Tanpa jatuh tempo', 'No due date') + '</button>'
      : [[Lx('Hari ini', 'Today'), 0], [Lx('Kemarin', 'Yesterday'), 1], [Lx('2 hari lalu', '2 days ago'), 2]].map(function (q) { return '<button data-a="cald" data-k="tgl" data-v="' + (today.getTime() - q[1] * 864e5) + '">' + q[0] + '</button>'; }).join('');
    return '<div class="cal"><div class="qcs">' + qk + '</div><div class="mh"><button data-a="calm" data-k="' + kind + '" data-v="-1" ' + (prevOk ? '' : 'disabled') + ' aria-label="prev">' + Ic('chl', 18) + '</button><b>' + ML[m.getMonth()] + ' ' + m.getFullYear() + '</b><button data-a="calm" data-k="' + kind + '" data-v="1" ' + (nextOk ? '' : 'disabled') + ' aria-label="next">' + Ic('chr', 18) + '</button></div>' +
      '<div class="cw">' + DN.map(function (x, i) { return '<span style="' + (i === 6 ? 'color:var(--out)' : '') + '">' + x + '</span>'; }).join('') + '</div><div class="cg2">' + cells + '</div></div>';
  }

  /* ---------- roda jam ---------- */
  function wheelChips() { return [[Lx('Sekarang', 'Now'), null, ''], ['07:00 AM', [7, 0], Lx('sarapan', 'breakfast')], ['12:15 PM', [12, 15], Lx('makan siang', 'lunch')], ['07:00 PM', [19, 0], Lx('malam', 'evening')]]; }
  function wheelHTML() {
    var col = function (id, arr, fmt) { return '<div class="wc" data-w="' + id + '"><i class="sp"></i>' + arr.map(function (x) { return '<div class="wi" data-x="' + x + '">' + fmt(x) + '</div>'; }).join('') + '<i class="sp"></i></div>'; };
    var hs = [], ms = []; for (var i = 1; i <= 12; i++) hs.push(i); for (i = 0; i < 60; i++) ms.push(i);
    return '<div class="sg"><span class="lb">' + Ic('spark', 13) + Lx('Biasanya', 'Usually') + '</span>' + wheelChips().map(function (c, i) { return '<button data-a="tc" data-v="' + i + '">' + c[0] + (c[2] ? '<small>' + c[2] + '</small>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="wh"><div class="wsel"></div>' + col('h', hs, function (x) { return x; }) + '<div class="cl">:</div>' + col('m', ms, p2) + col('ap', ['AM', 'PM'], function (x) { return x; }) + '</div>';
  }
  function setWheel() {
    var hs = $('.wc[data-w=h]'); if (!hs) return;
    var h24 = Q.dt.getHours(), ix = {h: (h24 % 12 || 12) - 1, m: Q.dt.getMinutes(), ap: h24 >= 12 ? 1 : 0};
    Q._wl = Date.now() + 400;
    ['h', 'm', 'ap'].forEach(function (id) { var c = $('.wc[data-w=' + id + ']'); c.scrollTop = ix[id] * 40; markW(c); });
  }
  function markW(c) { var i = Math.round(c.scrollTop / 40); $$('.wi', c).forEach(function (e, j) { e.classList.toggle('cur', j === i); }); }
  function wheelRead() {
    var v = {}; ['h', 'm', 'ap'].forEach(function (id) { var c = $('.wc[data-w=' + id + ']'), els = c.querySelectorAll('.wi'), i = Math.max(0, Math.min(els.length - 1, Math.round(c.scrollTop / 40))); v[id] = els[i].dataset.x; });
    var h = (+v.h) % 12 + (v.ap === 'PM' ? 12 : 0), d = new Date(Q.dt); d.setHours(h, +v.m, 0, 0); return d;
  }
  function wInit() {
    $$('.wc').forEach(function (c) {
      c.onscroll = function () { markW(c); clearTimeout(c._t); c._t = setTimeout(function () { if (Date.now() < (Q._wl || 0)) return; Q.dt = wheelRead(); Q.dtSet = true; var b = $('.fd.c .bxx .v'); if (b) b.textContent = t12(Q.dt); }, 90); };
      c.onclick = function (e) { var it = e.target.closest('.wi'); if (it && !c._mv) c.scrollTo({top: [].indexOf.call(c.querySelectorAll('.wi'), it) * 40, behavior: 'smooth'}); };
      c.onpointerdown = function (e) { if (e.pointerType !== 'mouse') return; c._d = {y: e.clientY, s: c.scrollTop}; c._mv = false; c.style.scrollSnapType = 'none'; c.setPointerCapture(e.pointerId); };
      c.onpointermove = function (e) { if (!c._d) return; var dy = e.clientY - c._d.y; if (Math.abs(dy) > 3) c._mv = true; c.scrollTop = c._d.s - dy; };
      c.onpointerup = function () { if (!c._d) return; c._d = null; c.style.scrollSnapType = ''; c.scrollTo({top: Math.round(c.scrollTop / 40) * 40, behavior: 'smooth'}); setTimeout(function () { c._mv = false; }, 50); };
    });
    setWheel();
  }

  /* ---------- panel per isian ---------- */
  function chip(k, v, label, note, sel) { return '<button data-a="sv" data-k="' + k + '" data-v="' + esc(v) + '" class="' + (sel ? 's' : '') + '">' + esc(label) + (note ? '<small>' + esc(note) + '</small>' : '') + '</button>'; }
  function sgrp(title, chips, spark) { return chips ? '<div class="sg"><span class="lb">' + (spark === false ? '' : Ic('spark', 13)) + title + '</span>' + chips + '</div>' : ''; }
  function subRow(g, it, note, sel) {
    var nm = g.single ? g.name : it.sub;
    return '<button class="sr ' + (sel ? 's' : '') + '" data-a="cs" data-v="' + esc(it.kode) + '"><span class="ci2">' + it.ic + '</span><span class="tx"><b>' + esc(nm) + '</b><small>' + (g.single ? (note || Lx('tanpa subkategori', 'no subcategory')) : esc(g.name) + (note ? ' · ' + esc(note) : '')) + '</small></span>' + (sel ? Ic('check', 18) : '') + '</button>';
  }
  function catPanel() {
    var sel = Q.cat, none = '<div class="nr">' + Lx('Tidak ada hasil', 'No results') + '</div>';
    if (Q.browse) {
      var g = groups().filter(function (x) { return x.key === Q.browse; })[0]; if (!g) { Q.browse = null; return catPanel(); }
      var hits = catHits(Q.qs, g);
      return '<div class="sbh"><button class="bk" data-a="cb" aria-label="' + Lx('Kembali', 'Back') + '">' + Ic('chl', 18) + '</button><span class="ci">' + g.ic + '</span><div><b>' + esc(g.name) + '</b><small>' + g.items.length + ' ' + Lx('subkategori', 'subcategories') + '</small></div></div><div class="slst bw lim5" id="m5bw">' +
        (hits.length ? hits.map(function (h) { return '<button class="sr ' + (sel === h.it.kode ? 's' : '') + '" data-a="cs" data-v="' + esc(h.it.kode) + '"><span class="ci2">' + h.it.ic + '</span><span class="tx"><b>' + esc(h.it.sub) + '</b>' + (function () { var q = qOf(h.it.kode); return q == null ? '' : '<small class="' + (q < 0 ? 'qn' : 'qp') + '">' + (q < 0 ? Lx('Lewat ', 'Over ') + sRp(-q) : Lx('Sisa ', 'Left ') + sRp(q)) + '</small>'; })() + '</span>' + (sel === h.it.kode ? Ic('check', 18) : '') + '</button>'; }).join('') : none) + '</div>';
    }
    if (nz(Q.qs).trim()) {
      var hh = catHits(Q.qs).slice(0, 40);
      return '<div class="slst bw" id="m5bw">' + (hh.length ? hh.map(function (h) { return subRow(h.g, h.it, '', sel === h.it.kode); }).join('') : none) + '</div>';
    }
    var top = catSug(), gs = groups();
    var gtile = function (t) {
      var g = groupOf(t.kode), it = itemOf(t.kode); if (!g || !it) return ''; var q = qOf(t.kode), on = sel === t.kode;
      return '<button class="gt ' + (on ? 's' : '') + '" data-a="cs" data-v="' + esc(t.kode) + '"><span class="ci2">' + it.ic + '</span><b>' + esc(g.single ? g.name : it.sub) + '</b><small>' + esc(g.single ? t.n : g.name) + '</small>' +
        (q != null ? '<small class="q' + (q < 0 ? ' n' : '') + '">' + (q < 0 ? Lx('Lewat ', 'Over ') + sRp(-q) : Lx('Sisa ', 'Left ') + sRp(q)) + '</small>' : '') + (on ? Ic('check', 14).replace('<svg', '<svg class="ck"') : '') + '</button>';
    };
    var row = function (g) { var n = g.single ? 0 : g.items.length, on = !!sel && g.items.some(function (i) { return i.kode === sel; }); return '<button class="sr ' + (on ? 's' : '') + '" data-a="cat" data-v="' + esc(g.key) + '"><span class="ci2">' + g.ic + '</span><span class="tx"><b>' + esc(g.name) + '</b></span><small class="cn">' + (n ? n + ' sub' : Lx('tanpa sub', 'no sub')) + '</small>' + Ic('chr', 15) + '</button>'; };
    return (top.length ? '<div class="sg sh"><span class="lb">' + Ic('spark', 13) + Lx('Biasanya', 'Usually') + '</span>' + (Q.t === 'out' ? '<em class="hn">' + Lx('sisa kuota bulan ini', 'budget left this month') + '</em>' : '') + '</div><div class="gg">' + top.map(gtile).join('') + '</div>' : '') +
      '<div class="sg sh"><span class="lb">' + Lx('Semua kategori', 'All categories') + '</span><em class="hn">' + Lx('geser', 'scroll') + ' · ' + gs.length + '</em></div><div class="slst lim5">' + gs.map(row).join('') + '</div>';
  }
  function logoImg(n) { try { var r = X.rc.list('akun').filter(function (x) { return x.dompet === n; })[0]; return r && r.logo || ''; } catch (e) { return ''; } }
  function accKel(n) { var d = S.M.dompet && S.M.dompet[n], a = d && S.M.akun[d.KodeAkun]; return a ? a.Kelompok : ''; }
  function lgHTML(n) {
    var im = logoImg(n), ac = X.lgCol ? X.lgCol(n, '') : ''; if (im) return '<span class="lg im"' + (ac ? ' style="--ac:' + ac + '"' : '') + '><img src="' + esc(im) + '" alt=""></span>';
    var gi = ''; try { gi = X.genericIco ? X.genericIco(n, accKel(n)) : ''; } catch (e) {}
    return gi ? '<span class="lg gen">' + gi + '</span>' : '<span class="lg" style="background:' + colOf(n) + '">' + esc(String(n).charAt(0)) + '</span>';
  }
  function accGrp(a) { try { var d = S.M.dompet[a.id], id = X.grp.of(d.KodeAkun, accKel(a.id), a.id), g = X.grp.list().filter(function (x) { return x.id === id; })[0]; return g ? g.n : ''; } catch (e) { return ''; } }
  function dropdown(k, label, vals, cur) {
    return '<div class="ddw"><button class="dd ' + (Q.aDd === k ? 'open' : '') + '" data-a="add" data-v="' + k + '"><span><small>' + label + '</small><b>' + esc(cur) + '</b></span>' + Ic('chev', 14).replace('<svg', '<svg class="dv"') + '</button>' +
      (Q.aDd === k ? '<div class="pop">' + vals.map(function (x) { return '<button class="' + (x === cur ? 's' : '') + '" data-a="' + (k === 'own' ? 'aown' : 'agrp') + '" data-v="' + esc(x) + '">' + esc(x) + (x === cur ? Ic('check', 14) : '') + '</button>'; }).join('') + '</div>' : '') + '</div>';
  }
  function accPanel(kind) {
    var cur = Q[kind], base = accs().filter(function (a) { return !(kind === 'acc2' && a.id === Q.acc) && !(kind === 'acc' && Q.t === 'trf' && a.id === Q.acc2); }), rk = accRank(kind), ALL = Lx('Semua', 'All');
    base.forEach(function (a) { a.g = accGrp(a); });
    var owners = [ALL], grps = [ALL]; base.forEach(function (a) { if (a.s && owners.indexOf(a.s) < 0) owners.push(a.s); if (a.g && grps.indexOf(a.g) < 0) grps.push(a.g); });
    var fo = Q.aOwn && owners.indexOf(Q.aOwn) >= 0 ? Q.aOwn : ALL, fg = Q.aGrp && grps.indexOf(Q.aGrp) >= 0 ? Q.aGrp : ALL;
    var list = base.filter(function (a) { return (fo === ALL || a.s === fo) && (fg === ALL || a.g === fg); }), byId = {}; list.forEach(function (a) { byId[a.id] = a; });
    var q = nz(Q.qs).trim(), filt = fo !== ALL || fg !== ALL || !!q;
    var tops = rk.top.map(function (id) { return byId[id]; }).filter(Boolean).slice(0, 3);
    var hits = list.filter(function (a) { return !q || nz(a.n).indexOf(q) >= 0 || nz(a.s).indexOf(q) >= 0 || nz(a.g).indexOf(q) >= 0; });
    hits.sort(function (a, b) { var pa = nz(a.n).indexOf(q) === 0 ? 0 : 1, pb = nz(b.n).indexOf(q) === 0 ? 0 : 1; return pa - pb; });
    var tile = function (a) { var on = a.id === cur; return '<button class="at ' + (on ? 's' : '') + '" data-a="setacc" data-k="' + kind + '" data-v="' + esc(a.id) + '">' + lgHTML(a.id) + '<b>' + esc(a.n) + '</b><small>' + esc(a.s) + '</small>' + (a.b == null ? '' : '<small class="sd">' + esc(rp(a.b)) + '</small>') + (on ? Ic('check', 14).replace('<svg', '<svg class="ck"') : '') + '</button>'; };
    var row = function (a) { var on = a.id === cur; return '<button class="ar ' + (on ? 's' : '') + '" data-a="setacc" data-k="' + kind + '" data-v="' + esc(a.id) + '">' + lgHTML(a.id) + '<span class="tx"><b>' + esc(a.n) + '</b><small>' + esc(a.s + (a.g ? ' · ' + a.g : '')) + '</small></span>' + (a.b == null ? '' : '<span class="bl">' + esc(rp(a.b)) + '</span>') + (on ? Ic('check', 18) : '') + '</button>'; };
    var drop = '<div class="ddr">' + dropdown('own', Lx('Pemilik', 'Owner'), owners, fo) + dropdown('grp', Lx('Jenis akun', 'Account type'), grps, fg) + '</div>';
    if (!filt) return drop + (tops.length ? '<div class="sg"><span class="lb">' + Ic('spark', 13) + Lx('Sering dipakai', 'Most used') + '</span></div><div class="ag">' + tops.map(tile).join('') + '</div>' : '') + '<div class="nr hint">' + Lx('Ketik nama akun untuk mencari', 'Type an account name to search') + '</div>';
    var shown = hits.slice(0, 4), more = hits.length - shown.length;
    return drop + '<div class="alst r4">' + (shown.map(row).join('') || '<div class="nr">' + Lx('Tidak ada akun yang cocok', 'No matching accounts') + '</div>') + '</div>' + (more > 0 ? '<div class="nr more">' + Lx('+' + more + ' akun lainnya, ketik lebih spesifik', '+' + more + ' more, type to narrow') + '</div>' : '');
  }
  function refPanel() {
    var kd = kindOf(Q.arah), L = openL(kd).filter(function (l) { return !Q.pihak || l.pihak === Q.pihak; });
    var bar = L.length > 1 || Q.mm ? '<div class="mmbar"><button class="mmt' + (Q.mm ? ' on' : '') + '" data-a="mmtog">' + (Q.mm ? Lx('Pilih satu saja', 'Pick one only') : Lx('Pilih beberapa', 'Select several')) + '</button></div>' : '';
    if (Q.mm) { var sp = mmSplit();
      return bar + '<div class="alst">' + (L.map(function (l) { var on = Q.mm.indexOf(l.id) >= 0; return '<button class="ar mm ' + (on ? 's' : '') + '" data-a="mmchk" data-v="' + esc(l.id) + '"><span class="mmc">' + (on ? Ic('check', 16) : '') + '</span><span class="tx"><b>' + esc(l.pihak + (loanKet(l) ? ' · ' + loanKet(l) : '')) + '</b><small>' + esc(C.fmtTgl(l.tanggal) + ' · ' + Lx('awal ', 'initial ') + rp(l.jumlah)) + '</small></span><span class="bl">' + (on ? Lx('bayar ', 'pay ') + esc(rp(sp.m[l.id] || 0)) : Lx('sisa ', 'left ') + esc(rp(l.sisa))) + '</span></button>'; }).join('') || '<div class="nr">' + Lx('Tidak ada catatan terbuka untuk pihak ini.', 'No open entries for this party.') + '</div>') + '</div>' +
        '<div class="mmft' + (sp.over ? ' bad' : '') + '"><span>' + sp.n + Lx(' pinjaman dipilih · sisa total ', ' selected · total left ') + esc(rp(sp.tot)) + '</span>' + (sp.over ? '<b>' + Lx('Jumlah melebihi sisa ', 'Amount exceeds balance by ') + esc(rp(sp.over)) + '</b>' : '<em>' + Lx('Jumlah bayar mengikuti kolom Jumlah; bila kurang, dibagi sesuai urutan centang.', 'Amount follows the Amount field; if less, split in tick order.') + '</em>') + '</div>';
    }
    return bar + '<div class="alst">' + (L.map(function (l) { var on = l.id === Q.ref; return '<button class="ar ' + (on ? 's' : '') + '" data-a="setref" data-v="' + esc(l.id) + '"><span class="lg" style="background:' + colOf(l.pihak) + '">' + esc(l.pihak.charAt(0)) + '</span><span class="tx"><b>' + esc(l.pihak + (loanKet(l) ? ' · ' + loanKet(l) : '')) + '</b><small>' + esc(C.fmtTgl(l.tanggal) + ' · ' + Lx('awal ', 'initial ') + rp(l.jumlah)) + '</small></span><span class="bl">' + Lx('sisa ', 'left ') + esc(rp(l.sisa)) + '</span>' + (on ? Ic('check', 18) : '') + '</button>'; }).join('') || '<div class="nr">' + Lx('Tidak ada catatan terbuka untuk pihak ini.', 'No open entries for this party.') + '</div>') + '</div>';
  }
  function panel(k) {
    if (Q.pk && Q.pk[k]) return '';
    if (k === 'tgl') return calHTML('tgl'); if (k === 'due') return calHTML('due'); if (k === 'jam') return wheelHTML();
    if (k === 'ag') return agPanel();
    if (k === 'bud') { try { return X.b5 ? X.b5.fPanel(Q, sgrp) : ''; } catch (e) { return ''; } }
    if (k === 'cat') return catPanel(); if (k === 'acc' || k === 'acc2') return accPanel(k); if (k === 'ref') return refPanel();
    if (k === 'amt') return sgrp(Lx('Biasanya', 'Usually'), amtSug().map(function (x) { return chip('amt', x.v, x.l, x.n, String(amt()) === String(x.v)); }).join(''));
    if (k === 'arah') {
      var opts = ['lend', 'borrow', 'recv', 'pay'].filter(function (x) { return !Q.side || (Q.side === 'pi' ? x === 'lend' || x === 'recv' : x === 'borrow' || x === 'pay'); });
      return sgrp(Lx('Pilih', 'Choose'), opts.map(function (x) { return '<button data-a="setarah" data-v="' + x + '" class="' + (Q.arah === x ? 's' : '') + '">' + Lx(SUBJ[x], {lend: 'Lend money', borrow: 'Borrow', recv: 'Receive repayment', pay: 'Repay debt'}[x]) + '</button>'; }).join(''), false);
    }
    if (k === 'pihak') {
      var ps = pihakSug(), kd = kindOf(Q.arah);
      var t = kd ? Lx('Yang masih terbuka', 'Still open') : Lx('Sering', 'Frequent');
      return ps.length ? sgrp(t, ps.map(function (x) { return chip('pihak', x.v, x.v, x.n, Q.pihak === x.v); }).join(''), !!kd ? false : true) : (kd ? '<div class="nr">' + Lx('Tidak ada yang terbuka.', 'Nothing open.') + '</div>' : '');
    }
    if (k === 'tag') return sgrp(Lx('Event', 'Events'), txtSug('tag').map(function (x) { return chip('tag', x.v, '#' + x.v, '', Q.tags.indexOf(x.v) >= 0); }).join('')) + '<div class="sg"><span class="lb">' + Lx('Ketik tag baru di atas, lalu Lanjut', 'Type a new tag above, then Next') + '</span></div>';
    if (k === 'fee') return '';
    return sgrp(Lx('Biasanya', 'Usually'), txtSug(k).map(function (x) { return chip(k, x.v, x.v, x.n, Q[k] === x.v); }).join(''));
  }


  /* ---------- tampilan ---------- */
  function vi(k, val) {
    if (!val) return '';
    if (k === 'cat') { var it = itemOf(Q.cat); return '<span class="ci">' + (it ? it.ic : Ic('grid', 17)) + '</span>'; }
    if (k === 'acc' || k === 'acc2') return lgHTML(val);
    return '';
  }
  function head() {
    var root = $('#m5c'), f = $('#m5f'); root.dataset.t = Q.t; root.dataset.dk = document.documentElement.getAttribute('data-dark') === '1' ? '1' : '0';
    if (!f.querySelector('#m5l')) f.innerHTML = '<div class="gr"></div><div class="fh"></div><div class="ls" id="m5l"></div><div class="dk" id="m5d"></div>';
    var tk = tkey();
    f.querySelector('.fh').innerHTML = (Q.edit ? '<span class="tsw ed" style="--tc:' + TCOL[tk] + '">' + Ic(TI[tk], 15) + esc(TLb(tk)) + '</span><span class="edt">' + Lx('Ubah transaksi', 'Edit transaction') + '</span>' : '<button class="tsw" data-a="tmenu">' + Ic(TI[tk], 15) + esc(TLb(tk)) + Ic('chev', 14) + '</button>') + '<div class="hb"><button class="xb mn" data-a="mini" aria-label="' + Lx('Simpan sebagai draf', 'Save as draft') + '">' + Ic('chev', 18) + '</button><button class="xb" data-a="close" aria-label="' + Lx('Tutup', 'Close') + '">' + Ic('x', 18) + '</button></div>' +
      '<div class="tmenu" id="m5tm">' + ['out', 'in', 'trf', 'pi', 'ut'].map(function (k) { return '<button class="' + (k === tk ? 'cur' : '') + '" data-a="type" data-v="' + k + '" style="color:' + TCOL[k] + '">' + Ic(TI[k], 17) + '<span>' + esc(TLb(k)) + '</span></button>'; }).join('') + '</div>';
  }
  function render(keep) { head(); renderList(keep); }
  /* v4.6.0: kuota anggaran subkategori (Budget) di kotak "Biasanya" dan kartu di bawah form */
  var QM = {key: '', m: null};
  function qModel() {
    var ym = ymd(Q.dt).substr(0, 7), key = ym + '|' + S.rev + '|' + Object.keys(S.tx).length; if (QM.key === key && QM.m) return QM.m;
    var m = {}; try { X.bu.model('Expense', ym).items.forEach(function (i) { m[i.kode] = i; }); } catch (e) {} QM = {key: key, m: m}; return m;
  }
  function sRp(n) { n = Math.round(n); var a = Math.abs(n); return a >= 1e6 ? (a / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + ' jt' : a >= 1e3 ? Math.round(a / 1e3) + ' rb' : String(a); }
  function qOf(kode) { if (Q.t !== 'out' || !X.bu || !X.bu.model) return null; var it = qModel()[kode]; return it && it.bud > 0 ? it.bud - it.used : null; }
  function quotaLine() {
    try {
      if (Q.t !== 'out' || !Q.cat) return ''; var it = qModel()[Q.cat]; if (!it || !(it.bud > 0)) return '';
      var k = ymd(Q.dt).substr(0, 7), a = amt(), old = Q.edit && S.tx[Q.edit] && S.tx[Q.edit].KodeAkun === Q.cat && C2.monthKey(S.tx[Q.edit].Waktu) === k ? (+S.tx[Q.edit].Jumlah || 0) : 0;
      var left = it.bud - it.used + old, aft = left - a, over = aft < 0, tot = Math.max(it.bud, 1), pu = Math.min(100, Math.max(0, (tot - Math.max(left, 0)) / tot * 100)), pt = Math.min(100 - pu, Math.max(0, Math.min(a, Math.max(left, 0)) / tot * 100));
      return '<div class="qc' + (over ? ' neg' : '') + '"><div class="qh"><b>' + Lx('Kuota ', 'Budget ') + esc(catName(Q.cat)) + '</b><small>' + Lx('bulan ini', 'this month') + '</small></div><div class="qb"><i class="u" style="width:' + pu + '%"></i><i class="t" style="width:' + pt + '%"></i></div>' +
        '<div class="q3"><div><small>' + Lx('Sisa sekarang', 'Left now') + '</small><b>' + (left < 0 ? '−' : '') + esc(rp(Math.abs(left))) + '</b></div>' + (a ? '<span class="mn">−' + esc(fmtN(a)) + '</span>' : '') + '<div class="r"><small>' + Lx('Sisa setelah ini', 'Left after this') + '</small><b class="af">' + (aft < 0 ? '−' : '') + esc(rp(Math.abs(aft))) + '</b></div></div>' +
        (over ? '<div class="ov">' + Lx('Melebihi kuota ', 'Over budget by ') + esc(rp(-aft)) + Lx('. Tetap bisa disimpan.', '. You can still save.') + '</div>' : '') + '</div>';
    } catch (e) { return ''; }
  }
  function er() { return Q.err ? '<div class="er">' + esc(Q.err) + '</div>' : ''; }
  function renderList(keep) {
    if (Q.rv) return renderReview();
    var f = FL(), ls = $('#m5l'), st = ls.scrollTop, h = '';
    if (Q.i >= f.length) Q.i = f.length - 1;
    ls.style.scrollBehavior = 'auto';
    f.forEach(function (k, n) {
      var act = n === Q.i, cls = act ? 'c' : Q.conf[k] ? 'f' : 'p', val = VAL(k), done = Q.conf[k] && !act, ck = done ? Ic('check', 18).replace('<svg', '<svg class="ck"') : '';
      h += '<div class="fd ' + cls + '" data-k="' + k + '"><div class="cx">' + Ic(ICN[k], 15) + esc(LBL(k)) + (OPT[k] && !Q.conf[k] ? '<em>' + Lx('Opsional', 'Optional') + '</em>' : '') + '</div>';
      if (k === 'amt') {
        h += '<div class="bxx hero" data-a="go" data-v="' + n + '"><div class="v ' + (val ? '' : 'e') + '">' + (hasOp() && act ? '<span class="xp">' + esc(fmtX(Q.expr)) + ' =</span>' : '') + '<small>Rp</small>' + (amt() ? esc(fmtN(amt())) : '0') + '</div>' + ck + '</div>';
      } else if (act && isSQ(k) && !PK()[k]) {
        var ph = k === 'ag' ? Lx('Cari agenda atau ketik nama agenda baru', 'Search agenda or type a new one') : k === 'cat' ? (Q.browse ? Lx('Cari di ', 'Search in ') + (groups().filter(function (g) { return g.key === Q.browse; })[0] || {name: ''}).name : Lx('Ketik untuk cari kategori atau subkategori', 'Type to search category or subcategory')) : Lx('Ketik nama akun, pemilik, atau jenis', 'Type account name, owner or type');
        h += '<div class="bxx sb" data-a="catkb">' + Ic('srch', 18) + '<input class="ti" id="m5in" autocomplete="off"' + (oskOn() ? ' inputmode="none"' : '') + ' enterkeyhint="search" placeholder="' + esc(ph) + '" value="' + esc(Q.qs || '') + '">' + (Q.qs ? '<span class="qx" data-a="qx">×</span>' : '') + '</div>';
      } else if (act && k === 'fee') {
        h += '<div class="bxx"><div class="v amtf">' + (Q.fee ? esc(rp(Q.fee)) : '<span class="ph0">Rp 0</span>') + '</div></div>';
      } else if (act && isTxt(k)) {
        var tv = k === 'tag' ? (Q.tbuf || '') : k === 'fee' ? (Q.fee || '') : (Q[k] || '');
        h += '<div class="bxx"><input class="ti" id="m5in" autocomplete="off"' + (oskOn() ? ' inputmode="none"' : k === 'fee' ? ' inputmode="numeric"' : '') + ' enterkeyhint="next" placeholder="' + esc(PHD(k)) + '" value="' + esc(tv) + '"></div>';
      } else {
        var shown = val ? vi(k, val) + '<div class="v">' + esc(val) + '</div>' : '<div class="v e">' + (Q.conf[k] ? Lx('Kosong', 'Empty') : (k === 'arah' ? Lx('Pilih jenis', 'Choose type') : Lx('Pilih', 'Choose'))) + '</div>';
        h += '<div class="bxx" data-a="go" data-v="' + n + '">' + shown + (!Q.conf[k] && !PK()[k] && AUTO[k] && val ? '<span class="au">' + Lx('otomatis', 'auto') + '</span>' : '') + (done ? ck : act ? (PK()[k] && val ? Ic('check', 18).replace('<svg', '<svg class="ck"') : '') : Ic('chev', 16).replace('<svg', '<svg class="ch"')) + '</div>';
      }
      if (act) h += er() + '<div id="m5n">' + panel(k) + '</div>';
      h += '</div>';
    });
    /* v5.2.9: kartu kuota hanya di Tinjau */
    var bw0 = ls.querySelector('#m5bw'), bwSt = bw0 ? bw0.scrollTop : 0, bwKey = Q.browse || (Q.qs ? '?' : '');
    if (!Q._bk || Q._bk !== bwKey) { bwSt = 0; Q._bk = bwKey; }
    ls.innerHTML = h;
    var bw1 = ls.querySelector('#m5bw'); if (bw1) bw1.scrollTop = bwSt;
    var fdc = ls.querySelector('.fd.c'); if (fdc && !keep) { ls.scrollTop = st; ls.scrollTo({top: Math.max(0, fdc.offsetTop - 8), behavior: 'smooth'}); } else ls.scrollTop = st;
    bindInput(f[Q.i]); if ($('.wc')) setTimeout(wInit, 20);
    var bq = $('#m5bq'); if (bq) bq.oninput = function () { Q.b5q = bq.value; }; var nag = $('#m5nag'); if (nag) nag.oninput = function () { if (Q.e5) Q.e5.nn = nag.value; };
    dock();
  }
  function bindInput(k) {
    var i = $('#m5in'); if (!i) return;
    i.oninput = function () {
      var v = i.value;
      delete PK()[k]; if (isSQ(k)) Q.qs = v; else if (k === 'tag') Q.tbuf = v.replace(/^#/, '').replace(/\s+/g, '-'); else if (k === 'fee') Q.fee = Math.max(0, Math.round(+String(v).replace(/\D/g, '')) || 0); else Q[k] = v;
      Q.err = ''; refreshPanel(k);
      if (isSQ(k)) { var x = $('.bxx.sb .qx'); if (!v && x) x.remove(); else if (v && !x) i.insertAdjacentHTML('afterend', '<span class="qx" data-a="qx">×</span>'); }
    };
    i.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); i.blur(); if (!isSQ(k)) next(); } };
    if (!isSQ(k) || Q.focusCat) {
      Q.focusCat = 0;
      var fc = function () { try { i.focus({preventScroll: true}); var n = i.value.length; i.setSelectionRange(n, n); } catch (e) {} };
      fc(); setTimeout(function () { if (i.isConnected && SH.activeElement !== i) fc(); }, 60);   /* v5.2.9: langsung fokus (di dalam ketukan) agar keyboard HP muncul seketika */
    }
  }
  function refreshPanel(k) { var n = $('#m5n'); if (n) n.innerHTML = panel(k); }

  /* ---------- dok bawah ---------- */
  var KEYS = ['7', '8', '9', 'bk', '4', '5', '6', '+', '1', '2', '3', '-', '000', '0'];
  function remaining() { return FL().some(function (k, n) { return n !== Q.i && !Q.conf[k]; }); }
  function dock() {
    var d = $('#m5d'), k = FL()[Q.i], last = !remaining();
    var nxt = '<button class="nx" data-a="next">' + (last ? Lx('Tinjau', 'Review') : Lx('Lanjut', 'Next')) + (last ? Ic('check', 19) : Ic('arr', 19)) + '</button>';
    if (k === 'fee') {
      d.innerHTML = '<div class="kp">' + KEYS.map(function (x) { return x === 'bk' ? '<button data-a="fkey" data-v="bk" aria-label="' + Lx('Hapus', 'Delete') + '">' + Ic('bs', 22) + '</button>' : x === '+' || x === '-' ? '<span class="sp"></span>' : '<button data-a="fkey" data-v="' + x + '">' + x + '</button>'; }).join('') + nxt + '</div>'; return;
    }
    if (oskOn() && isSQ(k) && !PK()[k] && !Q.catKbOff && !Q.catKb) Q.catKb = 1;
    if (oskOn() && (isTxt(k) || (isSQ(k) && Q.catKb))) { d.innerHTML = oskHTML(k, nxt); return; }
    if (k === 'amt') {
      var fx = Q.adv ? '<div class="kp k5" style="margin-bottom:6px">' + ['(', ')', '×', '÷', ','].map(function (x) { return '<button class="o" data-a="adv2" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>' : '';
      d.innerHTML = '<div class="fx"><button class="fb ' + (Q.adv ? 'on' : '') + '" data-a="adv" aria-label="' + Lx('Kalkulator', 'Calculator') + '">ƒ</button><span>' + Lx('Kalkulator: ketuk + − × ÷ untuk menghitung', 'Calculator: tap + − × ÷ to calculate') + '</span></div>' + fx +
        '<div class="kp">' + KEYS.map(function (x) { return x === 'bk' ? '<button data-a="key" data-v="bk" aria-label="' + Lx('Hapus', 'Delete') + '">' + Ic('bs', 22) + '</button>' : '<button data-a="' + (x === '+' || x === '-' ? 'op' : 'key') + '" data-v="' + x + '" class="' + (x === '+' || x === '-' ? 'o' : '') + '">' + (x === '-' ? '−' : x) + '</button>'; }).join('') + nxt + '</div>';
    } else {
      d.innerHTML = '<div class="cp"><button class="ac" data-a="go" data-v="0"><span>' + (amt() ? rp(amt()) : 'Rp 0') + '</span><small>' + Lx('ubah jumlah', 'edit amount') + '</small></button>' + nxt + '</div>';
    }
  }
  function go(n) { Q.i = n; Q.pk = {}; Q.catKb = 0; Q.err = ''; Q.qs = ''; Q.browse = null; renderList(); }
  function next() {
    if (Q.rv) return save();
    var f = FL(), k = f[Q.i], inp = $('#m5in');
    if (k === 'amt' && !amt()) { Q.err = Lx('Isi jumlahnya dulu', 'Enter the amount first'); renderList(true); shake(); return; }
    if (isSQ(k) && inp && SH.activeElement === inp) { inp.blur(); return; }
    if (k === 'ag' && !(Q.e5 && Q.e5.a)) { Q.err = Lx('Pilih agenda dulu', 'Pick an agenda first'); renderList(true); shake(); return; }
    if (k === 'cat' && Q.browse && !Q.cat) { Q.err = Lx('Pilih subkategori dulu', 'Pick a subcategory first'); renderList(true); return; }
    if (k === 'pihak' && !isTxt('pihak') && !Q.pihak) { Q.err = Lx('Pilih pihak dari daftar', 'Pick a party from the list'); renderList(true); return; }
    if (!Q.edit && reqKeys().indexOf(k) >= 0 && !C.clean(Q[k])) { Q.err = Lx('Wajib diisi: ', 'Required: ') + LBL(k); renderList(true); shake(); return; }
    if (k === 'tag') addTag();
    Q.err = ''; Q.conf[k] = 1; try { if (SH.activeElement) SH.activeElement.blur(); } catch (e) {}
    var n = f.findIndex(function (x, i) { return i > Q.i && !Q.conf[x]; }); if (n < 0) n = f.findIndex(function (x) { return !Q.conf[x]; });
    if (n < 0) { Q.rv = 1; Q.err = ''; return renderReview(); }
    Q.i = n; Q.pk = {}; Q.qs = ''; Q.browse = null; renderList();
  }


  /* ---------- v5.2.9: layar Tinjau sebelum Simpan ---------- */
  function walBal() { var m = {}; try { C.walletBalances(X.getLines(), S.M, null).forEach(function (w) { m[w.nama] = w.saldo; }); } catch (e) {} return m; }
  function inSub(sj) { return sj === 'Pinjam' || sj === 'Terima pelunasan'; }
  function effNew() { var a = amt(), e = {}; if (Q.t === 'out') e[Q.acc] = -a; else if (Q.t === 'in') e[Q.acc] = a; else if (Q.t === 'trf') { e[Q.acc] = -(a + (+Q.fee || 0)); e[Q.acc2] = (e[Q.acc2] || 0) + a; } else e[Q.acc] = inSub(SUBJ[Q.arah]) ? a : -a; return e; }
  function effOld() {
    var o = Q.edit && S.tx[Q.edit], e = {}; if (!o) return e; var a = +o.Jumlah || 0;
    if (o.Jenis === 'Expense') e[o.Dompet] = -a; else if (o.Jenis === 'Income') e[o.Dompet] = a; else if (o.Jenis === 'Transfer') { e[o.Dompet] = -(a + (+o.BiayaAdmin || 0)); e[o.DompetTujuan] = (e[o.DompetTujuan] || 0) + a; } else e[o.Dompet] = inSub(o.SubJenis) ? a : -a;
    return e;
  }
  function impacts() {
    var out = [], a = amt(), ym = ymd(Q.dt).substr(0, 7), old = Q.edit && S.tx[Q.edit] || null, oldIn = old && C2.monthKey(old.Waktu) === ym ? (+old.Jumlah || 0) : 0, warn = 0.8;
    try { warn = (X.bu.cfg().warn || 80) / 100; } catch (e) {}
    try {
      var evt = Q.t === 'out' && X.ev490 ? X.ev490.any(Q.tags) : null, evEx = evt && X.ev490.ofTags(Q.tags);
      if (evt) {
        var ea = C2.eventActual(evt, S.tx).total - (old && X.ev490.any(String(old.Tag || '').split(/\s+/)) ? (+old.Jumlah || 0) : 0), eb = +evt.anggaran || 0;
        out.push({k: 'e', t: Lx('Event ', 'Event ') + evt.nama, ic: 'cal', u: ea, a: a, tot: eb, txt: evEx ? Lx('Memakai dana event, tidak memakai kuota Budget ', 'Uses event funds, not the Budget quota of ') + catName(Q.cat) : Lx('Ikut dihitung di kuota Budget ', 'Also counted in the Budget quota of ') + catName(Q.cat)});
      }
      if (Q.t === 'out' && Q.cat && !evEx) {
        var it = qModel()[Q.cat]; if (it && it.bud > 0) out.push({k: 'q', t: Lx('Kuota ', 'Budget ') + catName(Q.cat), ic: 'grid', u: Math.max(0, it.used - oldIn), a: a, tot: it.bud, txt: ''});
      }
      if (Q.t === 'in' && Q.cat) {
        var mi = X.bu.model('Income', ym).items.filter(function (i) { return i.kode === Q.cat; })[0];
        if (mi && mi.bud > 0) out.push({k: 'q', t: Lx('Target ', 'Target ') + catName(Q.cat), ic: 'grid', u: Math.max(0, mi.used - oldIn), a: a, tot: mi.bud, inc: 1, txt: ''});
      }
      if (Q.t === 'debt') {
        var lendB = Q.arah === 'lend' || Q.arah === 'borrow';
        if (lendB && Q.pihak) { var D = X.debtPeople(X.fObj(S.owner)), p = D.people.filter(function (q) { return q.nama === Q.pihak; })[0], arr = p ? (Q.arah === 'borrow' ? p.utang : p.piutang) : [], b0 = arr.reduce(function (s0, l) { return s0 + (+l.sisa || 0); }, 0); out.push({k: 'd', t: (Q.arah === 'borrow' ? Lx('Utang ke ', 'Debt to ') : Lx('Piutang ', 'Owed by ')) + Q.pihak, ic: 'hand', b: b0, af: b0 + a, txt: '', who: Q.pihak, ut: Q.arah === 'borrow', role: arahLbl()}); }
        else { var o = refO(); if (o) out.push({k: 'd', t: (Q.arah === 'pay' ? Lx('Utang ke ', 'Debt to ') : Lx('Piutang ', 'Owed by ')) + (Q.pihak || ''), ic: 'hand', b: o.sisa, af: Math.max(0, o.sisa - a), txt: o.sisa - a <= 0 ? Lx('Lunas', 'Settled') : '', who: Q.pihak || '', ut: Q.arah === 'pay', role: arahLbl()}); }
      }
      var bal = walBal(), en0 = effNew(), eo = effOld();
      Object.keys(en0).forEach(function (w) { if (!w || bal[w] == null) return; var b = bal[w], af = b - (eo[w] || 0) + en0[w]; out.push({k: 'b', t: Lx('Saldo ', 'Balance ') + w, w: w, role: Q.t === 'trf' ? (w === Q.acc ? Lx('Dari akun', 'From account') : Lx('Ke akun', 'To account')) : Q.t === 'in' ? Lx('Masuk ke', 'Paid into') : Q.t === 'out' ? Lx('Dibayar dari', 'Paid from') : Lx('Akun', 'Account'), ic: 'wallet', b: b, af: af, txt: af < 0 ? Lx('Saldo menjadi negatif', 'Balance goes negative') : (af < b && af < b * 0.1 ? Lx('Tersisa kurang dari 10%', 'Under 10% left') : '')}); });
    } catch (e) {}
    return out;
  }
  function rvState(x) {
    if (x.k === 'b') return x.af < 0 ? 'r' : (x.af < x.b && x.af < x.b * 0.1 ? 'w' : x.af > x.b ? 'g' : 'n');
    if (x.k === 'd') return 'n';
    var wn = 0.8; try { wn = (X.bu.cfg().warn || 80) / 100; } catch (e) {} var p = (x.u + x.a) / (x.tot || 1); return x.inc ? 'g' : p > 1 ? 'r' : p >= wn ? 'w' : 'n';
  }
  var RVC = {n: 'var(--ink)', w: '#c98a1c', r: 'var(--out)', g: 'var(--in)'};
  function rvBar(x) {
    var st = rvState(x), c = RVC[st], d, chip, h, txt = x.txt;
    if (x.k === 'q' || x.k === 'e') { d = x.a; chip = (x.inc ? '+' : '') + sRp(d); if (!txt) { var pp = Math.round((x.u + x.a) / (x.tot || 1) * 100); txt = (x.inc ? Lx('Setelah ini ', 'After this ') : Lx('Setelah ini ', 'After this ')) + sRp(x.u + x.a) + Lx(' dari ', ' of ') + sRp(x.tot) + ' (' + pp + '%)'; } }
    else { d = x.af - x.b; chip = (d >= 0 ? '+' : '−') + sRp(Math.abs(d)); }
    h = '<div class="ic2"><div class="icn" style="--c:' + c + '">' + Ic(x.ic === 'wallet' ? 'wallet' : x.ic === 'cal' ? 'cal' : x.ic === 'hand' ? 'swap' : 'grid', 17) + '</div><div class="tx"><b>' + esc(x.t) + '</b>' + (txt ? '<small>' + esc(txt) + '</small>' : '') + '</div><span class="dc" style="--c:' + c + '">' + esc(chip) + '</span></div>';
    if (x.k === 'q' || x.k === 'e') {
      var u = Math.min(100, x.u / (x.tot || 1) * 100), ad = Math.min(100 - u, x.a / (x.tot || 1) * 100);
      h += '<div class="tr"><i style="width:' + u + '%;background:' + c + '"></i><i class="s2" style="width:' + ad + '%;--c:' + c + '"></i></div><div class="lg"><span>' + Lx('Terpakai ', 'Used ') + sRp(x.u) + '</span><span>' + Lx('Ini ', 'This ') + sRp(x.a) + '</span><span class="r">' + Lx('Sisa ', 'Left ') + (x.tot - x.u - x.a < 0 ? '−' : '') + sRp(Math.abs(x.tot - x.u - x.a)) + '</span></div>';
    } else {
      var mx = (Math.max(x.b, x.af, 1)) * 1.12;
      h += '<div class="tr2"><i class="bf" style="width:' + Math.max(0, x.b) / mx * 100 + '%"></i><i class="af" style="width:' + Math.max(0, x.af) / mx * 100 + '%;background:' + c + '"></i></div><div class="lg"><span>' + Lx('Sebelum ', 'Before ') + rp(x.b) + '</span><span class="r"><b style="color:' + c + '">' + Lx('Sesudah ', 'After ') + rp(x.af) + '</b></span></div>';
    }
    return '<div class="ib">' + h + '</div>';
  }
  function hexRGB(h) { var m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return null; var n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function lum(h) { var c = hexRGB(h); return c ? (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255 : 0.3; }
  function shade(h, f) { var c = hexRGB(h); if (!c) return h; var t = f < 0 ? 0 : 255, p = Math.abs(f); return 'rgb(' + c.map(function (x) { return Math.round(x + (t - x) * p); }).join(',') + ')'; }
  function pctTxt(b, d) { if (!b) return ''; var p = Math.round(d / Math.abs(b) * 100); return (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%'; }
  function ini(n) { var p = String(n || '?').trim().split(/\s+/); return esc((p[0].charAt(0) + (p[1] ? p[1].charAt(0) : '')).toUpperCase()); }
  function rvAcc(x) {
    var pr = x.k === 'b' && X.accCol ? X.accCol(x.w) : null, col = pr ? pr[0] : x.k === 'b' ? colOf(x.w) : (x.ut ? '#b5452f' : '#2f7d5b'), c2 = pr ? pr[1] : shade(col, -0.3), light = lum(col) > 0.62, d = x.af - x.b, bad = x.k === 'b' && x.af < 0;
    var logoH = x.k === 'b' ? lgHTML(x.w) : '<span class="lg av">' + ini(x.who) + '</span>';
    var chip = (d >= 0 ? '+' : '−') + rp(Math.abs(d)) + (pctTxt(x.b, d) ? ' · ' + pctTxt(x.b, d) : '');
    return '<div class="itl ac' + (light ? ' lt' : '') + (bad ? ' neg' : '') + '" style="--c1:' + col + ';--c2:' + c2 + '">' + '<div class="ih1">' + logoH + '<span class="tx"><b>' + esc(x.k === 'b' ? x.w : (x.ut ? Lx('Utang ke ', 'Debt to ') : Lx('Piutang ', 'Owed by ')) + x.who) + '</b><small>' + esc(x.role || '') + '</small></span></div>' +
      '<div class="bt"><small class="bf">' + Lx('sebelum ', 'before ') + rp(x.b) + '</small><div class="af">' + esc(rp(x.af)) + '</div><span class="cp2">' + esc(chip) + '</span>' + (x.txt ? '<small class="wr">' + esc(x.txt) + '</small>' : '') + '</div></div>';
  }
  function rvGauge(x) {
    var st = rvState(x), c = RVC[st], tot = x.tot || 1, pb = Math.min(100, x.u / tot * 100), pn = Math.min(100 - pb, x.a / tot * 100), L = Math.PI * 52, dd = 'M14 62 A52 52 0 0 1 118 62';
    var left = tot - x.u - x.a, big, unit;
    if (x.inc) { big = Math.round((x.u + x.a) / tot * 100) + '%'; unit = Lx('tercapai', 'reached'); } else { big = (left < 0 ? '−' : '') + sRp(Math.abs(left)); unit = Lx('sisa dari ', 'left of ') + sRp(tot); }
    var svg = '<svg viewBox="0 0 132 74" class="gs"><path d="' + dd + '" fill="none" stroke="var(--gtr)" stroke-width="12" stroke-linecap="round"/><path d="' + dd + '" fill="none" stroke="' + c + '" stroke-opacity=".38" stroke-width="12" style="stroke-dasharray:' + (L * pb / 100).toFixed(1) + ' ' + L.toFixed(1) + '"/><path d="' + dd + '" fill="none" stroke="' + c + '" stroke-width="12" stroke-linecap="round" style="stroke-dasharray:' + (L * pn / 100).toFixed(1) + ' ' + L.toFixed(1) + ';stroke-dashoffset:-' + (L * pb / 100).toFixed(1) + '"/></svg>';
    return '<div class="itl gt"><div class="gh"><b>' + esc(x.t) + '</b><small>' + (x.k === 'e' ? Lx('dana event', 'event funds') : x.inc ? Lx('target bulan ini', 'this month') : Lx('bulan ini', 'this month')) + '</small></div><div class="gw">' + svg + '<div class="gc"><span class="bg" style="color:' + (st === 'r' ? c : 'var(--ink)') + '">' + esc(big) + '</span><small>' + esc(unit) + '</small></div></div>' +
      '<div class="gf"><i>0</i><span class="dc" style="--c:' + c + '">' + esc((x.inc ? '+' : '−') + sRp(x.a)) + '</span><i>' + esc(sRp(tot)) + '</i></div>' + (x.txt ? '<small class="wr">' + esc(x.txt) + '</small>' : '') + '</div>';
  }
  function rvGrid(imp) {
    var acc = imp.filter(function (x) { return x.k === 'b'; }), dbt = imp.filter(function (x) { return x.k === 'd'; }), gg = imp.filter(function (x) { return x.k === 'q' || x.k === 'e'; });
    return '<div class="igr">' + acc.concat(dbt).map(rvAcc).join('') + gg.map(rvGauge).join('') + '</div>';
  }
  function renderReview() {
    var ls = $('#m5l'), d = $('#m5d'), tk = tkey(), f = FL(), rows = f.filter(function (k) { return k !== 'amt' && k !== 'jam'; }).map(function (k) {
      var v = k === 'tgl' ? VAL('tgl') + ' · ' + VAL('jam') : VAL(k);
      return '<button class="rw' + (v ? '' : ' em') + '" data-a="rvedit" data-v="' + k + '"><span class="k">' + esc(k === 'tgl' ? Lx('Waktu', 'Time') : LBL(k)) + '</span><span class="v">' + (v ? esc(v) : (OPT[k] ? Lx('Tidak diisi', 'Not set') : Lx('Belum diisi', 'Empty'))) + '</span>' + Ic('edit', 15).replace('<svg', '<svg class="ed"') + '</button>';
    }).join('');
    var imp = impacts();
    ls.innerHTML = '<div class="rvt">' + Lx('Tinjau transaksi', 'Review transaction') + '<small>' + Lx('Ketuk baris untuk mengubah', 'Tap a row to change it') + '</small></div>' +
      '<button class="hero2" data-a="rvedit" data-v="amt" style="background:' + TCOL[tk] + '"><span class="t">' + esc(TLb(tk)) + (Q.t === 'debt' ? ' · ' + esc(arahLbl()) : '') + '</span><span class="a"><small>Rp</small>' + esc(fmtN(amt())) + '</span></button>' +
      '<div class="rl2">' + rows + '</div>' + (imp.length ? '<div class="ih">' + Lx('Dampak transaksi ini', 'Impact of this transaction') + '</div>' + rvGrid(imp) : '');
    ls.scrollTop = 0;
    d.innerHTML = '<div class="cp"><button class="ac" data-a="rvback"><span>' + Lx('Ubah', 'Edit') + '</span><small>' + Lx('kembali ke form', 'back to form') + '</small></button><button class="nx" data-a="rvsave">' + (Q.edit ? Lx('Simpan perubahan', 'Save changes') : Lx('Simpan', 'Save')) + Ic('check', 19) + '</button></div>';
  }

  /* ---------- keyboard sendiri (HP) ---------- */
  var OSK = {sh: 0, sym: 0};
  function oskOn() { var o = null; try { o = localStorage.getItem('doit_osk'); } catch (e) {} return o === '1'; }  /* v5.2.9: default keyboard bawaan HP; keyboard buatan hanya bila doit_osk=1 */
  function oskCap(k, val) { if (k === 'tag' || isSQ(k) || k === 'fee') return false; if (k === 'note') return !val || /[.!?]\s$/.test(val); return !val || /\s$/.test(val); }
  function oskHTML(k, nxt) {
    var inp = $('#m5in'), val = inp ? inp.value : (k === 'tag' ? Q.tbuf : k === 'fee' ? String(Q.fee || '') : Q[k] || ''), sh = !!OSK.sh || oskCap(k, val);
    var key = function (v, lbl, cls) { return '<button class="ok ' + (cls || '') + '" data-a="osk" data-v="' + esc(v) + '">' + (lbl || esc(v)) + '</button>'; };
    var row = function (arr) { return '<div class="or">' + arr.join('') + '</div>'; };
    var bk = key('bk', Ic('bs', 21), 'w'), h;
    if (k === 'fee') {
      h = row(['1', '2', '3'].map(function (x) { return key(x); })) + row(['4', '5', '6'].map(function (x) { return key(x); })) + row(['7', '8', '9'].map(function (x) { return key(x); })) + '<div class="or">' + key('000') + key('0') + bk + '</div><div class="or">' + nxt + '</div>';
    } else if (OSK.sym) {
      h = row('1234567890'.split('').map(function (x) { return key(x); })) + row('-/:;()&@"#'.split('').map(function (x) { return key(x); })) +
        '<div class="or">' + key('sy', 'abc', 'w') + '.,?!\''.split('').map(function (x) { return key(x); }).join('') + bk + '</div><div class="or">' + key('sy', 'abc', 'w') + key('sp', Lx('spasi', 'space'), 's') + nxt + '</div>';
    } else {
      var L = function (str) { return str.split('').map(function (x) { return key(x, sh ? x.toUpperCase() : x); }).join(''); };
      h = '<div class="or">' + L('qwertyuiop') + '</div><div class="or m">' + L('asdfghjkl') + '</div><div class="or">' + key('sh', '⇧', 'w' + (sh ? ' on' : '')) + L('zxcvbnm') + bk + '</div>' +
        '<div class="or">' + key('sy', '?123', 'w') + key('sp', Lx('spasi', 'space'), 's') + key('.', '.', '') + nxt + '</div>';
    }
    return '<div class="osk">' + h + '</div>';
  }
  function oskPress(v) {
    var i = $('#m5in'), k = FL()[Q.i]; if (!i) return; var val = i.value, sh = !!OSK.sh || oskCap(k, val);
    if (v === 'sh') { OSK.sh = OSK.sh ? 0 : 1; dock(); return; }
    if (v === 'sy') { OSK.sym = OSK.sym ? 0 : 1; dock(); return; }
    if (v === 'bk') val = val.slice(0, -1);
    else if (v === 'sp') { if (k === 'fee') return; val += ' '; }
    else { var ch = (sh && v.length === 1) ? v.toUpperCase() : v; if (k === 'fee' && !/^\d+$/.test(v)) return; val += ch; OSK.sh = 0; }
    i.value = val; i.dispatchEvent(new Event('input')); dock();
  }
  /* ---------- keyboard fisik (laptop/monitor) ---------- */
  function typingIn(e) { var t = (e.composedPath && e.composedPath()[0]) || e.target; if (!t || !t.tagName) return false; var n = t.tagName; return n === 'INPUT' || n === 'TEXTAREA' || n === 'SELECT' || !!t.isContentEditable; }
  function kKey(v) { if (Q.fill && v !== 'bk') Q.expr = ''; Q.fill = 0; if (v === 'bk') Q.expr = Q.expr.slice(0, -1); else Q.expr += v; if (Q.expr.length > 40) Q.expr = Q.expr.slice(0, 40); Q.err = ''; renderList(true); }
  function sheetOpen() { var t = document.getElementById('t5h'); return !!(t && t.shadowRoot && t.shadowRoot.querySelector('#t5s.on')) || !!document.querySelector('#overlay .sheet'); }
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    var typing = typingIn(e), key = e.key;
    if (!isOpen() || !Q) {
      if ((key === 'n' || key === 'N') && !typing && !sheetOpen() && S.cfg && S.cfg.user && !document.querySelector('.splash')) { e.preventDefault(); if (DRAFT) resume(); else open({jenis: 'Expense'}); }
      return;
    }
    if (key === 'Escape') { e.preventDefault(); if (Q.ov) ovClose(); else if (Q.browse) { Q.browse = null; Q.qs = ''; renderList(true); } else if (hasContent()) mini(); else closeForm(); return; }
    if (Q.ov) return;
    if ((key === 'n' || key === 'N') && !typing) { e.preventDefault(); if (hasContent()) mini(); else closeForm(); return; }
    var k = FL()[Q.i];
    if (key === 'Enter' && e.shiftKey) { e.preventDefault(); e.stopPropagation(); if (Q.i > 0) go(Q.i - 1); return; }
    if (key === 'Enter' && !typing) { e.preventDefault(); if (e.shiftKey) { if (Q.i > 0) go(Q.i - 1); } else next(); return; }
    if (k === 'fee' && !typing) {
      if (/^[0-9]$/.test(key) || key === 'Backspace') { e.preventDefault(); var fd = String(Q.fee || ''); if (key === 'Backspace') fd = fd.slice(0, -1); else fd += key; fd = fd.replace(/^0+/, '').slice(0, 12); Q.fee = +fd || 0; renderList(true); return; }
    }
    if (k === 'amt' && !typing) {
      if (/^[0-9]$/.test(key)) { e.preventDefault(); kKey(key); return; }
      if (key === 'Backspace') { e.preventDefault(); kKey('bk'); return; }
      if (key === '+') { e.preventDefault(); Q.fill = 0; opKey('+'); renderList(true); return; }
      if (key === '-') { e.preventDefault(); Q.fill = 0; opKey('−'); renderList(true); return; }
      if (key === '*' || key === 'x' || key === 'X') { e.preventDefault(); Q.fill = 0; opKey('×'); renderList(true); return; }
      if (key === '/') { e.preventDefault(); Q.fill = 0; opKey('÷'); renderList(true); return; }
      if (key === ',' || key === '.') { e.preventDefault(); Q.fill = 0; var last = Q.expr.split(/[+−×÷()]/).pop(); if (/\d$/.test(Q.expr) && last.indexOf('.') < 0) Q.expr += '.'; renderList(true); return; }
      if (key === '(' || key === ')') { e.preventDefault(); Q.fill = 0; Q.adv = true; if (key === '(') Q.expr += /[\d)]$/.test(Q.expr) ? '×(' : '('; else if ((Q.expr.match(/\(/g) || []).length > (Q.expr.match(/\)/g) || []).length && /[\d)]$/.test(Q.expr)) Q.expr += ')'; renderList(true); return; }
    }
  }, true);
  function addTag() { var x = (Q.tbuf || '').trim().replace(/^#/, ''); if (x && Q.tags.indexOf(x) < 0) Q.tags.push(x); Q.tbuf = ''; syncEv(); }
  function syncEv() { try { if (X.e5 && Q.t === 'out') X.e5.syncTag(Q); else if (Q.t !== 'out') Q.e5 = null; } catch (e) {} }
  function agPanel() {
    if (!Q.e5 || !X.e5) return ''; var R = X.e5.agList(Q, Q.qs), cur = Q.e5.a, q = (Q.qs || '').trim();
    var row = function (a) { var on = a.id === cur; return '<button class="ar ' + (on ? 's' : '') + '" data-a="setag" data-v="' + esc(a.id) + '"><span class="tx"><b>' + esc(a.n) + '</b><small>' + esc(a.sub) + '</small></span>' + (on ? Ic('check', 18) : '') + '</button>'; };
    var h = '';
    if (!q && R.sug.length) h += sgrp(Lx('Disarankan', 'Suggested'), R.sug.map(function (a) { return '<button data-a="setag" data-v="' + esc(a.id) + '" class="' + (a.id === cur ? 's' : '') + '">' + esc(a.n) + '<small>' + esc(a.why) + '</small></button>'; }).join(''));
    h += '<div class="sg"><span class="lb">' + Lx('Semua agenda', 'All agendas') + ' · ' + R.all.length + '</span></div><div class="aglist" style="max-height:290px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:6px">' + (R.all.length ? R.all.map(row).join('') : '<div class="nr">' + Lx('Tidak ada agenda yang cocok.', 'No matching agenda.') + '</div>') + '</div>';
    h += '<button class="ar" data-a="setag" data-v="+" style="margin-top:8px"><span class="tx"><b>+ ' + (q ? Lx('Agenda baru: ', 'New agenda: ') + esc(q) : Lx('Agenda baru di luar rencana', 'New off-plan agenda')) + '</b><small>' + Lx('rencana tidak berubah · tercatat di luar rencana', 'plan stays locked') + '</small></span></button>';
    return h + '<div class="nr">' + Lx('Tidak dihitung ke budget bulanan · tetap mengurangi arus kas.', 'Not counted in the monthly budget.') + '</div>';
  }
  function setPihak(v) {
    var op = Q.pihak; Q.pihak = v; var kd = kindOf(Q.arah);
    if (Q.mm && op !== v) { Q.mm = []; mmSync(); } if (kd && !Q.mm) { var L = openL(kd).filter(function (l) { return l.pihak === v; }); if (!refO() || refO().pihak !== v) { Q.ref = L.length === 1 ? L[0].id : null; if (L.length === 1 && !Q.expr) { Q.expr = String(L[0].sisa); Q.fill = 1; } } }
  }


  function ensure() {
    if (SH) return;
    var host = document.createElement('div'); host.id = 'm5h'; host.style.cssText = 'position:fixed;inset:0;z-index:70;pointer-events:none;font-family:inherit;color:var(--ink)';
    SH = host.attachShadow({mode: 'open'});
    SH.innerHTML = '<link rel="stylesheet" href="v422c.css?v=5.4.17"><div id="m5c"><div class="scrim" data-a="scrim"></div><div class="form" id="m5f"></div></div><div id="m5t"></div>';
    document.body.appendChild(host);
    SH.addEventListener('click', onClick);
    /* v5.2.9: getar tombol keypad + backspace bisa ditahan */
    var rep = null, bkLast = 0;
    var hap = function (ms) { try { if (localStorage.getItem('doit_hap') !== '0' && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
    var stopRep = function () { if (rep) { clearTimeout(rep.t); rep = null; bkLast = Date.now(); } };
    SH.addEventListener('pointerdown', function (e) {
      var el = e.target.closest && e.target.closest('.kp button, .osk button'); if (!el || !Q || el.disabled) return;
      var a = el.dataset.a; if (a !== 'key' && a !== 'fkey' && a !== 'op' && a !== 'adv2' && a !== 'osk') return;
      hap(8);
      if (el.dataset.v !== 'bk') return;
      stopRep();
      var fake = {_rep: 1, target: {closest: function () { return {dataset: {a: a, v: 'bk'}}; }}}, n = 0;
      bkLast = Date.now(); onClick(fake);
      var tick = function () { if (!rep || !Q) { stopRep(); return; } n++; bkLast = Date.now(); onClick(fake); hap(4); rep.t = setTimeout(tick, Math.max(35, 90 - n * 6)); };
      rep = {t: setTimeout(tick, 380)};
    });
    ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur'].forEach(function (ev) { window.addEventListener(ev, stopRep, true); });
    SH.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.kp, .osk')) e.preventDefault(); });
    SH._bkSkip = function (e, el) { var a = el.dataset.a; return !e._rep && el.dataset.v === 'bk' && (a === 'key' || a === 'fkey' || a === 'osk') && Date.now() - bkLast < 700; };
    if (window.visualViewport) { var fit = function () { var v = window.visualViewport, c = $('#m5c'); if (!c || !c.classList.contains('on')) return; var lh = document.documentElement.clientHeight || v.height, h = Math.min(v.height, lh - v.offsetTop); c.style.top = v.offsetTop + 'px'; c.style.height = h + 'px'; c.style.bottom = 'auto'; }; window.visualViewport.addEventListener('resize', fit); window.visualViewport.addEventListener('scroll', fit); SH._fit = fit; }
  }
  function isOpen() { var c = $('#m5c'); return !!(c && c.classList.contains('on')); }

  function showForm() {
    $('#m5c').classList.add('on'); SH.host.style.pointerEvents = 'auto'; if (X.m4w && X.m4w.lock) X.m4w.lock(1);
    SH.host.style.setProperty('--trf', document.documentElement.getAttribute('data-dark') === '1' ? '#8db8ff' : '#2a62b0'); try { X.pushSentinelOnce && X.pushSentinelOnce(); } catch (e) {}
    var b = $('#m-bar'); if (b) b.classList.add('away'); render(); if (SH._fit) SH._fit();
  }
  function open(init, ex) {
    init = init || {}; ex = ex || {}; ensure();
    var t = {Expense: 'out', Income: 'in', Transfer: 'trf', 'Utang/Piutang': 'debt'}[init.jenis] || 'out';
    fresh(t, init); var f0 = $('#m5f'); if (f0) f0.innerHTML = '';
    if (ex.edit || ex.copy) {   /* ubah/duplikat transaksi: semua kotak sudah terisi (tercentang), ketuk kotak mana pun untuk mengubah, lalu Tinjau/Simpan */
      Q.edit = ex.edit || null; if (!Q.edit && !ex.copy && !init.e5 && !init.agenda && X.e5 && Q.t === 'out') { try { X.e5.fAuto(Q); } catch (e) {} } Q.fill = 1; if (init.waktu && (ex.edit || ex.copy)) { Q.dt = parseW(init.waktu); Q.dtSet = true; }
      Q.fee = Math.round(+init.biayaAdmin) || 0; if (init.jatuhTempo) Q.due = parseW(init.jatuhTempo);
      Q.conf = {}; FL().forEach(function (k) { Q.conf[k] = 1; }); Q.i = 0;
    }
    showForm();
    if (DRAFT && !init.keepDraft && !ex.edit && !ex.copy) {
      Q.ov = 'dq';
      ovShow('<div class="cfo" id="m5o"><div class="cfb"><h3>' + Lx('Ada draf tersimpan', 'You have a saved draft') + '</h3><p>' + esc(DRAFT.s.n + (DRAFT.s.s ? ' · ' + DRAFT.s.s : '')) + '</p><button class="y" data-a="dresume">' + Lx('Lanjutkan draf', 'Continue draft') + '</button><button class="d" data-a="dnew">' + Lx('Buang draf, mulai baru', 'Discard draft, start new') + '</button></div></div>');
    }
  }

  function fresh(t, init) {
    var now = parseW(C.nowLocal());
    Q = {t: t, expr: init.jumlah > 0 ? String(init.jumlah) : '', fill: init.jumlah > 0 ? 1 : 0, adv: false, acc: '', acc2: '', cat: init.kodeAkun || '', dt: now, dtSet: false, barang: init.barang || '', toko: init.toko || '', lokasi: init.lokasi || '', note: init.catatan || '',
      tags: init.tag ? String(init.tag).split(/[\s,]+/).map(function (x) { return x.replace(/^#/, ''); }).filter(Boolean) : [], pihak: init.pihak || '', arah: 'lend', ref: init.referensi || null, due: null, fee: 0, open: null, field: null, auto: null, prev: null, skip: {}, vis: {}, ac: 0, ac2: 0, viaNext: null, i: 0, conf: {}, qs: '', tbuf: '', browse: null, ov: null, err: ''};
    Q.acc0 = ''; Q.acc20 = ''; Q.b5 = init.b5; Q.b5q = init.b5q || ''; if (init.g5 === 'none') { Q.g5 = 'none'; Q.b5 = 'none'; } Q.mm = init.mm && (Q.t === 'debt') ? [] : null; Q.mmAuto = 0; Q.mmFirst = !!Q.mm; if (init.e5) { Q.e5 = init.e5; if (init.e5.a && X.e5 && X.e5.agSuggest) X.e5.agSuggest(Q, init.e5.a); } else if (init.agenda && X.e5 && X.e5.fromTx) Q.e5 = X.e5.fromTx(init);
    var sj = init.subJenis; if (t === 'debt') Q.arah = sj === 'Pinjam' ? 'borrow' : sj === 'Terima pelunasan' ? 'recv' : sj === 'Bayar utang' ? 'pay' : 'lend';
    Q.side = t === 'debt' ? (init.side || (Q.arah === 'borrow' || Q.arah === 'pay' ? 'ut' : 'pi')) : null;
    Q.acc = init.dompet || X.defaultWallet(JEN[t]) || '';
    if (t === 'trf') {
      Q.acc2 = init.dompetTujuan || ''; if (!Q.acc2) { var tj = C.freq(C.recent(S.tx, function (x) { return x.Jenis === 'Transfer' && x.Dompet === Q.acc && x.DompetTujuan; }, 100).map(function (x) { return x.DompetTujuan; }), 1)[0]; if (tj && S.M.dompet[tj] && S.M.dompet[tj].Aktif) Q.acc2 = tj; }
    }
    Q.acc0 = Q.acc; Q.acc20 = Q.acc2;
  }

  function closeForm() { setTimeout(function () { if (X.m4w && X.m4w.lock) X.m4w.lock(); }, 460); var c = $('#m5c'); if (!c) return; SH.host.style.pointerEvents = 'none'; c.classList.remove('on'); ovClose(); c.style.top = ''; c.style.height = ''; c.style.bottom = ''; Q && (Q.open = null); var b = $('#m-bar'); if (b && X.m4 && X.m4.state && !X.m4.state.sheet) b.classList.remove('away'); }

  function toast(h, ms) { var t = $('#m5t'); if (!t) return; t.innerHTML = h; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); UNDO = null; }, ms || 5200); }
  function catMonth(kode, ym) { var s = 0; for (var k in S.tx) { var x = S.tx[k]; if (x.Status === 'Aktif' && x.Jenis === 'Expense' && x.KodeAkun === kode && x.Waktu.substr(0, 7) === ym) s += +x.Jumlah; } return s; }
  function save() {
    var v = amt(), b = $('#m5d .nx');
    function bad(msg) { b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); if (msg) toast('<div>' + esc(msg) + '</div>', 3200); }
    if (!v) return bad('Isi jumlah dulu');
    if (!Q.edit) { var miss = reqKeys().filter(function (rk) { return !C.clean(Q[rk]); })[0]; if (miss) { var fi = FL().indexOf(miss); if (fi >= 0) { Q.rv = 0; Q.conf[miss] = 0; Q.i = fi; Q.err = Lx('Wajib diisi: ', 'Required: ') + LBL(miss); renderList(); } return bad(Lx('Lengkapi ', 'Fill in ') + LBL(miss) + Lx(' dulu', ' first')); } }
    var F = X.newForm({jenis: JEN[Q.t]}); F.waktu = Q.dtSet ? fmtW(Q.dt) : C.nowLocal(); F.jumlah = v; F.catatan = Q.note; F.tag = Q.tags.join(' '); F.agenda = Q.e5 && Q.e5.a || '';
    if (Q.t === 'out' || Q.t === 'in') { F.kodeAkun = Q.cat; F.dompet = Q.acc; F.toko = Q.toko; F.lokasi = Q.lokasi; if (Q.t === 'out') F.barang = Q.barang; }
    else if (Q.t === 'trf') { F.dompet = Q.acc; F.dompetTujuan = Q.acc2; F.biayaAdmin = Q.fee || ''; }
    else { F.subJenis = SUBJ[Q.arah]; F.dompet = Q.acc; if (Q.arah === 'lend' || Q.arah === 'borrow') { F.pihak = Q.pihak; F.jatuhTempo = Q.due ? ymd(Q.due) : ''; } else F.referensi = Q.ref || ''; }
    if (Q.t === 'out' && Q.e5 && Q.e5.e && !Q.e5.a) return bad(Lx('Pilih agenda event dulu', 'Pick an event agenda first'));
    if (Q.mm && Q.t === 'debt' && (Q.arah === 'recv' || Q.arah === 'pay') && !Q.edit) {
      if (!Q.mm.length) return bad(Lx('Centang pinjaman yang dilunasi dulu', 'Tick the loans to settle first'));
      var sp = mmSplit(); if (sp.over) return bad(Lx('Jumlah melebihi sisa pinjaman terpilih', 'Amount exceeds the selected balance'));
      var made = [], lastX = null, nTot = Q.mm.filter(function (id) { return sp.m[id] > 0; }).length;
      try { Q.mm.forEach(function (id) { var q = sp.m[id]; if (!(q > 0)) return; var F2 = JSON.parse(JSON.stringify(F)); F2.jumlah = q; F2.referensi = id; F2.id = C.newId(); if (!F2.catatan) F2.catatan = Lx('Pelunasan gabungan ', 'Combined repayment ') + nTot + Lx(' pinjaman', ' loans'); var y = C.makeTx(F2, S.cfg.user, S.M, S.tx, {ignoreId: null}); y._pending = true; S.tx[y.ID] = y; X.enqueue({action: 'tambah', body: {tx: C.toPayload(F2)}}); made.push(y); lastX = y; }); }
      catch (e5) { made.forEach(function (y) { delete S.tx[y.ID]; }); return bad(X.L && X.L.tErr ? X.L.tErr(e5.message) : e5.message); }
      if (lastX && lastX.Dompet) { S.prefs.lastDompet = S.prefs.lastDompet || {}; S.prefs.lastDompet[lastX.Jenis] = lastX.Dompet; }
      var lbl2 = Q.arah === 'recv' ? Lx('Terima pelunasan', 'Get repaid') : Lx('Bayar pinjaman', 'Repay'), who = lastX ? esc(lastX.Pihak) : '', lun = Q.mm.filter(function (id) { return sp.m[id] > 0 && C.sisa(S.tx, id) <= 0; }).length;
      var ids2 = made.map(function (y) { return y.ID; }); dClear(); closeForm(); X.touch(); X.render(); UNDO = ids2;
      toast('<div><b>' + esc(lbl2) + ' · ' + esc(rp(v)) + '</b><small>' + who + ' · ' + made.length + Lx(' pinjaman', ' loans') + (lun ? ' · ' + lun + Lx(' lunas ✓', ' settled ✓') : '') + '</small></div><button data-a="undo-save">Urungkan</button>');
      X.syncNow(); try { if (X.hooks.afterSave && lastX) X.hooks.afterSave(lastX); } catch (e6) {} return;
    }
    var x;
    try {
      if ((Q.arah === 'lend' || Q.arah === 'borrow') && Q.t === 'debt') { if (!C.clean(Q.pihak)) throw new Error('Pilih pihak dari daftar atau tambahkan dulu'); F.pihak = X.addPihak(Q.pihak); }
      x = C.makeTx(F, S.cfg.user, S.M, S.tx, {ignoreId: Q.edit || null});
    } catch (e) { return bad(X.L && X.L.tErr ? X.L.tErr(e.message) : e.message); }
    if (Q.edit) {
      var old = S.tx[Q.edit]; if (!old || old.Status !== 'Aktif') return bad('Transaksi yang dikoreksi sudah dibatalkan');
      old.Status = 'Dibatalkan'; old._pendingBatal = true; var oldKid = S.tx[old.ID + '-F']; if (oldKid && oldKid.Status === 'Aktif') { oldKid.Status = 'Dibatalkan'; oldKid._pendingBatal = true; }
      x._pending = true; S.tx[x.ID] = x; X.enqueue({action: 'koreksi', body: {id: Q.edit, tx: C.toPayload(F)}}); try { if (X.b5) X.b5.fSaved(x, Q); } catch (e3) {}
      var kid0 = C.feeTx(x, S.M); if (kid0) { kid0._pending = true; S.tx[kid0.ID] = kid0; }
      closeForm(); X.touch(); X.render(); toast('<div>' + Lx('Perubahan disimpan', 'Changes saved') + '</div>', 2400); X.syncNow(); return;
    }
    x._pending = true; S.tx[x.ID] = x; X.enqueue({action: 'tambah', body: {tx: C.toPayload(F)}}); try { if (X.b5) X.b5.fSaved(x, Q); } catch (e3) {}
    var kid = C.feeTx(x, S.M); if (kid) { kid._pending = true; S.tx[kid.ID] = kid; }
    if (x.Dompet) { S.prefs.lastDompet = S.prefs.lastDompet || {}; S.prefs.lastDompet[x.Jenis] = x.Dompet; }
    var ins = '';
    if (x.Jenis === 'Expense' && x.KodeAkun) { var ym = x.Waktu.substr(0, 7), cur = catMonth(x.KodeAkun, ym), pa = [-1, -2].map(function (d) { var dt = new Date(+ym.substr(0, 4), +ym.substr(5, 2) - 1 + d, 1); return catMonth(x.KodeAkun, dt.getFullYear() + '-' + p2(dt.getMonth() + 1)); }), avg = (pa[0] + pa[1]) / 2;
      ins = esc(catName(x.KodeAkun)) + ' bulan ini ' + esc(rp(cur)) + (avg > 0 ? ' · ' + Math.abs(Math.round((cur / avg - 1) * 100)) + '% ' + (cur >= avg ? 'di atas' : 'di bawah') + ' rata-rata 2 bulan' : ''); }
    if (x.Jenis === 'Utang/Piutang' && x.Referensi) { var rest = C.sisa(S.tx, x.Referensi); ins = (x.SubJenis === 'Terima pelunasan' ? 'Piutang ' : 'Utang ') + esc(x.Pihak) + (rest > 0 ? ': sisa ' + esc(rp(rest)) : ' lunas ✓'); }
    var nm = x.Jenis === 'Transfer' ? esc(x.Dompet + ' → ' + x.DompetTujuan) : x.Jenis === 'Utang/Piutang' ? esc(x.Pihak) : esc(x.Barang || catName(x.KodeAkun) || TYPES[Q.t].n), lbl = Q.t === 'debt' ? ARAH[Q.arah].charAt(0).toUpperCase() + ARAH[Q.arah].slice(1) : TYPES[Q.t].n;
    var id = x.ID, wasEmpty = false; dClear(); closeForm(); X.touch(); X.render();
    UNDO = id; toast('<div><b>' + esc(lbl) + ' · ' + esc(rp(v)) + '</b><small>' + nm + (ins ? '<br>' + ins : '') + '</small></div><button data-a="undo-save">Urungkan</button>');
    X.syncNow(); try { if (X.hooks.afterSave) X.hooks.afterSave(x); } catch (e) {}
  }


  function opKey(v) { if (/[\d)]$/.test(Q.expr)) Q.expr += v; else if (Q.expr && !/\($/.test(Q.expr)) Q.expr = Q.expr.slice(0, -1) + v; }

  /* ---------- klik ---------- */
  function onClick(e) {
    var el = e.target.closest('[data-a]'), a = el && el.dataset.a, tm = $('#m5tm');
    if (tm && tm.classList.contains('on') && a !== 'type' && a !== 'tmenu') tm.classList.remove('on');
    if (!el || !Q) return;
    if (Q.aDd && a !== 'add' && a !== 'aown' && a !== 'agrp') Q.aDd = '';
    var v = el.dataset.v;
    if (SH._bkSkip && SH._bkSkip(e, el)) return;
    if (a === 'dmini') { ovClose(); mini(); return; }
    if (a === 'ddiscard') { ovClose(); closeForm(); dClear(); toast('<div>' + Lx('Dibuang', 'Discarded') + '</div>', 1800); return; }
    if (a === 'dkeep') { ovClose(); return; }
    if (a === 'dresume') { ovClose(); resume(); return; }
    if (a === 'dnew') { dClear(); ovClose(); render(); return; }
    if (Q.ov) return;
    if (a === 'scrim' || a === 'mini') { mini(); return; }
    if (a === 'close') { if (hasContent()) xConfirm(); else closeForm(); return; }
    if (a === 'tmenu') { if (!Q.edit && !Q.rv) tm.classList.toggle('on'); return; }
    if (a === 'rvedit') { var rix = FL().indexOf(v); if (rix < 0) return; Q.rv = 0; Q.conf[v] = 0; go(rix); return; }
    if (a === 'rvback') { var rl = FL().length - 1; Q.rv = 0; Q.conf[FL()[rl]] = 0; go(rl); return; }
    if (a === 'rvsave') { save(); return; }
    if (a === 'type') { var keep = Q.expr; if (v === 'pi' || v === 'ut') fresh('debt', {side: v, subJenis: v === 'ut' ? 'Pinjam' : 'Beri pinjaman'}); else fresh(v, {}); Q.expr = keep; render(); return; }
    if (a === 'osk') { oskPress(v); return; }
    if (a === 'catkb') { if (oskOn() && !Q.catKb) { Q.catKb = 1; dock(); } return; }
    if (a === 'b5') { try { X.b5.fPick(Q, v); } catch (e2) {} renderList(true); return; }
    if (a === 'next') { next(); return; }
    if (a === 'go') { if (+v !== Q.i) go(+v); else if (PK()[FL()[Q.i]]) { delete PK()[FL()[Q.i]]; renderList(true); } return; }
    if (a === 'fkey') { var fd = String(Q.fee || ''); if (v === 'bk') fd = fd.slice(0, -1); else if (v === '000') { if (fd) fd += '000'; } else fd += v; fd = fd.replace(/^0+/, '').slice(0, 12); Q.fee = +fd || 0; Q.err = ''; renderList(true); return; }
    if (a === 'key') { if (Q.fill && v !== 'bk') Q.expr = ''; Q.fill = 0; if (v === 'bk') Q.expr = Q.expr.slice(0, -1); else if (v === '000') { if (/\d$/.test(Q.expr)) Q.expr += '000'; } else Q.expr += v; if (Q.expr.length > 40) Q.expr = Q.expr.slice(0, 40); Q.err = ''; renderList(true); return; }
    if (a === 'op') { Q.fill = 0; opKey(v === '+' ? '+' : '\u2212'); renderList(true); return; }
    if (a === 'adv') { Q.adv = !Q.adv; dock(); return; }
    if (a === 'adv2') { Q.fill = 0; if (v === '\u00d7' || v === '\u00f7') opKey(v); else if (v === '(') Q.expr += /[\d)]$/.test(Q.expr) ? '\u00d7(' : '('; else if (v === ')') { if ((Q.expr.match(/\(/g) || []).length > (Q.expr.match(/\)/g) || []).length && /[\d)]$/.test(Q.expr)) Q.expr += ')'; } else if (v === ',') { var last = Q.expr.split(/[+\u2212\u00d7\u00f7()]/).pop(); if (/\d$/.test(Q.expr) && last.indexOf('.') < 0) Q.expr += '.'; } renderList(true); return; }
    if (a === 'sv') {
      var k = el.dataset.k, inp = $('#m5in');
      if (k === 'amt') { Q.expr = String(v); Q.fill = 0; renderList(true); return; }
      if (k === 'tag') { var ti = Q.tags.indexOf(v); if (ti >= 0) Q.tags.splice(ti, 1); else Q.tags.push(v); syncEv(); refreshPanel('tag'); return; }
      if (k === 'pihak') { PK().pihak = 1; setPihak(v); if (inp) inp.value = v; refreshPanel('pihak'); if (!isTxt('pihak')) renderList(true); return; }
      Q[k] = v; PK()[k] = 1; if (inp) { inp.value = v; try { inp.focus({preventScroll: true}); } catch (x) {} } refreshPanel(k); return;
    }
    if (a === 'add') { Q.aDd = Q.aDd === v ? '' : v; renderList(true); return; }
    if (a === 'aown') { Q.aOwn = v; Q.aDd = ''; renderList(true); return; }
    if (a === 'agrp') { Q.aGrp = v; Q.aDd = ''; renderList(true); return; }
    if (a === 'setacc') { var kk = el.dataset.k, oth = kk === 'acc' ? 'acc2' : 'acc'; Q[kk] = v; Q[kk === 'acc' ? 'ac' : 'ac2'] = 1; PK()[kk] = 1; Q.qs = ''; Q.aDd = ''; Q.catKb = 0; try { if (SH.activeElement) SH.activeElement.blur(); } catch (x) {} if (Q.t === 'trf' && Q[oth] === v) Q[oth] = ''; renderList(true); return; }
    if (a === 'setag') { if (!Q.e5) return; if (v === '+') { var nm = (Q.qs || '').trim() || Q.barang || ''; Q.e5.a = X.e5.agNew(Q, nm); } else { Q.e5.a = v; Q.e5.auto = 0; if (X.e5.agSuggest) X.e5.agSuggest(Q, v); } PK().ag = 1; Q.qs = ''; Q.catKb = 0; try { if (SH.activeElement) SH.activeElement.blur(); } catch (x) {} renderList(true); return; }
    if (a === 'setarah') { PK().arah = 1; Q.arah = v; Q.ref = null; Q.pihak = ''; Q.due = null; Q.conf.pihak = 0; Q.conf.ref = 0; Q.conf.due = 0; Q.acc = X.defaultWallet('Utang/Piutang') || Q.acc; renderList(true); return; }
    if (a === 'mmtog') { if (Q.mm) Q.mm = null; else { Q.mm = Q.ref ? [Q.ref] : []; Q.ref = null; } if (Q.mm) mmSync(); renderList(true); return; }
    if (a === 'mmchk') { var mi = Q.mm.indexOf(v); if (mi >= 0) Q.mm.splice(mi, 1); else { Q.mm.push(v); var ml = mmLoans().filter(function (l) { return l.id === v; })[0]; if (ml && !Q.pihak) Q.pihak = ml.pihak; } mmSync(); renderList(true); return; }
    if (a === 'setref') { PK().ref = 1; Q.ref = v; var o = refO(); if (o) { Q.pihak = o.pihak; if (!Q.expr) { Q.expr = String(o.sisa); Q.fill = 1; } } renderList(true); return; }
    if (a === 'cat') { var g = groups().filter(function (x) { return x.key === v; })[0]; if (!g) return; Q.qs = ''; if (g.single) { Q.cat = g.items[0].kode; Q.browse = null; PK().cat = 1; } else Q.browse = v; Q.err = ''; renderList(true); var fc = $('.fd.c'); if (fc) $('#m5l').scrollTop = Math.max(0, fc.offsetTop - 8); return; }
    if (a === 'cs') { Q.catKb = 0; PK().cat = 1; Q.cat = v; Q.browse = null; Q.qs = ''; Q.err = ''; try { if (SH.activeElement) SH.activeElement.blur(); } catch (x) {} renderList(true); return; }
    if (a === 'cb') { Q.browse = null; Q.qs = ''; renderList(true); return; }
    if (a === 'qx') { Q.qs = ''; Q.focusCat = 1; renderList(true); return; }
    if (a === 'calm') { var cm = Q._cm; Q._cm = new Date(cm.getFullYear(), cm.getMonth() + (+v), 1); renderList(true); return; }
    if (a === 'cald') { if (el.disabled) return; var cd = new Date(+v); if (el.dataset.k === 'due') Q.due = cd; else { var nd = new Date(Q.dt); nd.setFullYear(cd.getFullYear(), cd.getMonth(), cd.getDate()); Q.dt = nd; Q.dtSet = true; } Q._cm = new Date(cd.getFullYear(), cd.getMonth(), 1); PK()[el.dataset.k === 'due' ? 'due' : 'tgl'] = 1; renderList(true); return; }
    if (a === 'duec') { Q.due = null; renderList(true); return; }
    if (a === 'tc') { var c = wheelChips()[+v]; if (!c[1]) { Q.dt = parseW(C.nowLocal()); Q.dtSet = false; } else { var d2 = new Date(Q.dt); d2.setHours(c[1][0], c[1][1], 0, 0); Q.dt = d2; Q.dtSet = true; } renderList(true); return; }
    if (a === 'undo-save') { if (UNDO) { [].concat(UNDO).forEach(function (u) { X.cancelTx(u); }); UNDO = null; var t = $('#m5t'); if (t) t.classList.remove('on'); } return; }
  }

  /* ---------- tombol kembali (HP) ---------- */
  function hookBack() {
    if (!X.m4 || X.m4._m5c) return; var ob = X.m4.back; X.m4._m5c = 1;
    X.m4.back = function () {
      if (isOpen()) { if (Q && Q.ov) { ovClose(); return true; } if (Q && Q.browse) { Q.browse = null; Q.qs = ''; renderList(true); return true; } if (hasContent()) xConfirm(); else closeForm(); return true; }
      return ob ? ob.apply(this, arguments) : false;
    };
  }
  hookBack(); setTimeout(hookBack, 0);
  /* geser ke bawah dari bagian atas form untuk menyimpan sebagai draf */
  function swipeInit() {
    var f = $('#m5f'); if (!f || f._sw) return; f._sw = 1; var y0 = 0, dy = 0, drag = false, t0 = 0, sc = $('.scrim');
    f.addEventListener('pointerdown', function (e) { if (!e.target.closest('.fh,.gr') || e.target.closest('button,.tmenu') || (Q && Q.ov)) return; drag = true; y0 = e.clientY; dy = 0; t0 = performance.now(); f.style.transition = 'none'; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; dy = Math.max(0, e.clientY - y0); f.style.transform = 'translateY(' + dy + 'px)'; if (sc) sc.style.opacity = String(Math.max(0, 1 - dy / 500)); });
    function end() { if (!drag) return; drag = false; f.style.transition = ''; if (sc) sc.style.opacity = ''; var v = dy / Math.max(1, performance.now() - t0); f.style.transform = ''; if (dy > 110 || (dy > 50 && v > .5)) mini(); }
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  var ens0 = ensure; ensure = function () { var first = !SH; ens0(); if (first) swipeInit(); };
  DRAFT = dLoad(); setTimeout(dShow, 400); setTimeout(dShow, 1500);
  var of0 = X.openForm;
  X.openForm = function (init, ex) {
    if (ex && (ex.edit || ex.copy) && !ex.replaceOp && !ex.planCb && init && init.jenis && init.jenis !== 'Saldo awal') return open(init, ex.copy ? {copy: 1} : {edit: ex.edit});
    return of0.apply(this, arguments);
  };
  X.m5c = {open: open, close: closeForm, isOpen: isOpen, state: function () { return Q; }, resume: resume, discard: dClear, draft: function () { return DRAFT; }};
})();
