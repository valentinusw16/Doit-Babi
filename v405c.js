if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v405c'] = '4.0.5';
/* Do it v4.0.5 - Catat transaksi bentuk kalimat (HP): 4 jenis (Pengeluaran, Pendapatan, Transfer, Utang/Piutang), kalkulator mode lanjutan,
   roda tanggal/jam, saran dari kebiasaan 2 bulan terakhir, pelunasan utang/piutang. Memakai jalur simpan yang sama dengan formulir lama
   (C.makeTx + antrean sinkron), tanpa perubahan server. Mengedit transaksi tetap memakai formulir lama. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.S || !X.C) return;
  var S = X.S, C = X.C, esc = X.esc;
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
  function dOnly(d) { return d.toLocaleDateString('id-ID', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'}); }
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
  function allTags() {
    var fr = {}; C.recent(S.tx, function (x) { return x.Tag; }, 600).forEach(function (x) { String(x.Tag).split(/[\s,]+/).forEach(function (t) { t = t.replace(/^#/, '').trim(); if (t) fr[t] = (fr[t] || 0) + 1; }); });
    var l = Object.keys(fr).sort(function (a, b) { return fr[b] - fr[a]; }).slice(0, 24); Q.tags.forEach(function (t) { if (l.indexOf(t) < 0) l.unshift(t); }); return l;
  }
  function openL(kind) { var f = X.fObj(S.owner); return C.openLoans(S.tx).filter(function (l) { return l.kind === kind && (!f || !f.pemilik || l.pemilik === f.pemilik); }); }
  function kindOf(a) { return a === 'recv' ? 'Piutang' : a === 'pay' ? 'Utang' : null; }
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
    if (S.M.dompet[r.dompet] && S.M.dompet[r.dompet].Aktif) Q.acc = r.dompet; Q.tags = r.tags.slice();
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
  function accPanel(kind, cur) {
    var t = Q.t, list = accs(), rk = accRank(kind), top = rk.top, byId = {}; list.forEach(function (a) { byId[a.id] = a; });
    var r1 = function (a, sub) { return row(a.id === cur ? 'cur' : '', esc(a.n.charAt(0)), a.c, esc(a.n), sub, a.b == null ? '' : esc(rp(a.b)), 'data-a="setacc" data-k="' + kind + '" data-v="' + esc(a.id) + '"'); };
    var h = '<h4>' + (kind === 'acc' ? (t === 'trf' ? Lx('Dari akun', 'From account') : Lx('Pilih akun', 'Choose account')) : Lx('Ke akun', 'To account')) + ' <small>' + Lx('saldo ditampilkan', 'balance shown') + '</small></h4><div class="lst">';
    var tops = top.map(function (id) { return byId[id]; }).filter(Boolean);
    if (tops.length) h += '<div class="sech">' + Lx('Sering dipakai', 'Most used') + '</div>' + tops.map(function (a) { return r1(a, esc(a.s) + ' · ' + (rk.cnt[a.id] || 0) + '× ' + Lx('dipakai', 'used') + (rk.why[a.id] ? ' · <span class="why">' + Lx('biasa untuk ', 'usual for ') + esc(rk.why[a.id]) + '</span>' : '')); }).join('') + '<div class="sech">' + Lx('Akun lain', 'Other accounts') + '</div>';
    return h + list.filter(function (a) { return top.indexOf(a.id) < 0; }).map(function (a) { return r1(a, esc(a.s)); }).join('') + '</div>';
  }
  function d0(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function calHTML(kind) {
    var due = kind === 'due', sel = due ? (Q.due ? d0(Q.due) : null) : d0(Q.dt), today = d0(new Date()), max = due ? null : new Date(today.getTime() + 7 * 864e5), min = due ? today : null;
    var m = Q._cm || new Date((sel || today).getFullYear(), (sel || today).getMonth(), 1); Q._cm = m;
    var en = S.pref.lang === 'en', ML = en ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], DN = en ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    var busy = {}; if (!due) { var pre = m.getFullYear() + '-' + p2(m.getMonth() + 1); for (var id in S.tx) { var x = S.tx[id]; if (x.Status === 'Aktif' && x.Waktu.substr(0, 7) === pre) busy[+x.Waktu.substr(8, 2)] = 1; } }
    var first = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), cells = '';
    for (var i = 0; i < first; i++) cells += '<span></span>';
    for (var k = 1; k <= n; k++) { var d = new Date(m.getFullYear(), m.getMonth(), k), off = (max && d > max) || (min && d < min), cls = [sel && d.getTime() === sel.getTime() ? 'sel' : '', d.getTime() === today.getTime() ? 'tdy' : '', off ? 'off' : '', d.getDay() === 0 ? 'sun' : ''].join(' ');
      cells += '<button class="cd ' + cls + '" ' + (off ? 'disabled' : '') + ' data-a="cald" data-k="' + kind + '" data-v="' + d.getTime() + '">' + k + (busy[k] ? '<i></i>' : '') + '</button>'; }
    var prevOk = !min || new Date(m.getFullYear(), m.getMonth(), 0) >= min, nextOk = !max || new Date(m.getFullYear(), m.getMonth() + 1, 1) <= max;
    var CL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>', CR = CL.replace('M15 6l-6 6 6 6', 'M9 6l6 6-6 6');
    var qk = due ? [[Lx('1 minggu', '1 week'), 7], [Lx('2 minggu', '2 weeks'), 14], [Lx('1 bulan', '1 month'), 30]].map(function (q) { return '<button class="qc" data-a="cald" data-k="due" data-v="' + (today.getTime() + q[1] * 864e5) + '">' + q[0] + '</button>'; }).join('') + '<button class="qc g" data-a="duec">' + Lx('Tanpa jatuh tempo', 'No due date') + '</button>'
      : [[Lx('Hari ini', 'Today'), 0], [Lx('Kemarin', 'Yesterday'), 1], [Lx('2 hari lalu', '2 days ago'), 2]].map(function (q) { return '<button class="qc" data-a="cald" data-k="tgl" data-v="' + (today.getTime() - q[1] * 864e5) + '">' + q[0] + '</button>'; }).join('');
    return '<h4>' + (due ? Lx('Jatuh tempo', 'Due date') : Lx('Tanggal', 'Date')) + ' <small>' + (due ? Lx('opsional', 'optional') : Lx('titik = ada transaksi', 'dot = has transactions')) + '</small></h4><div class="qcs">' + qk + '</div>' +
      '<div class="cal"><div class="ch"><button class="cn" data-a="calm" data-k="' + kind + '" data-v="-1" ' + (prevOk ? '' : 'disabled') + ' aria-label="prev">' + CL + '</button><b>' + ML[m.getMonth()] + ' ' + m.getFullYear() + '</b><button class="cn" data-a="calm" data-k="' + kind + '" data-v="1" ' + (nextOk ? '' : 'disabled') + ' aria-label="next">' + CR + '</button></div>' +
      '<div class="cw">' + DN.map(function (x, i) { return '<span class="' + (i === 6 ? 'sun' : '') + '">' + x + '</span>'; }).join('') + '</div><div class="cg2">' + cells + '</div></div>';
  }
  /* ---------- bahasa, urutan isian, draf (Rev 13) ---------- */
  function en() { return S.pref && S.pref.lang === 'en'; }
  function Lx(a, b) { return en() ? b : a; }
  function tr(root) { if (en() && X.m5en) X.m5en.tr(root); }
  var FORD = {out: ['barang', 'toko', 'lokasi', 'cat', 'acc', 'tgl', 'jam', 'note', 'tag'], 'in': ['toko', 'cat', 'acc', 'tgl', 'jam', 'note', 'tag'], trf: ['acc', 'acc2', 'fee', 'tgl', 'jam', 'note', 'tag']};
  function ford() { if (Q.t !== 'debt') return FORD[Q.t] || []; var a = Q.arah; return ['arah', 'pihak', 'acc'].concat(a === 'recv' || a === 'pay' ? ['ref'] : [], ['tgl', 'jam'], a === 'lend' || a === 'borrow' ? ['due'] : [], ['note', 'tag']); }
  function rawFilled(k) {
    if (k === 'acc') return !!Q.ac || Q.acc !== Q.acc0; if (k === 'acc2') return !!Q.ac2 || Q.acc2 !== Q.acc20;
    if (k === 'ref') return !(Q.t === 'debt' && (Q.arah === 'recv' || Q.arah === 'pay')) || !!Q.ref;
    if (k === 'pihak') return !!Q.pihak; return !!Q[k];
  }
  function nextField() { if (!amt()) return 'amt'; var vs = Q.vis || {}; return ford().filter(function (k) { return !vs[k]; })[0] || null; }
  function fname(k) {
    var t = Q.t;
    if (k === 'cat') return t === 'in' ? Lx('Sumber', 'Source') : Lx('Kategori', 'Category');
    if (k === 'barang') return Lx('Nama barang', 'Item name');
    if (k === 'toko') return t === 'in' ? Lx('Pihak / toko', 'Party / store') : Lx('Toko', 'Store');
    if (k === 'acc') return t === 'trf' ? Lx('Akun asal', 'From account') : Lx('Akun', 'Account');
    if (k === 'acc2') return Lx('Akun tujuan', 'To account');
    if (k === 'pihak') return Lx('Pihak', 'Party');
    if (k === 'ref') return Q.arah === 'recv' ? Lx('Piutang', 'Receivable') : Lx('Utang', 'Debt');
    return {lokasi: Lx('Lokasi', 'Location'), tgl: Lx('Tanggal', 'Date'), jam: Lx('Jam', 'Time'), note: Lx('Catatan', 'Note'), tag: 'Tag', arah: Lx('Jenis', 'Type'), due: Lx('Jatuh tempo', 'Due date'), fee: Lx('Biaya admin', 'Admin fee')}[k] || '';
  }
  var DK = 'doit_draft';
  function hasContent() { return !!(Q && (Q.expr || Q.barang || Q.toko || Q.cat || Q.note || Q.pihak || Q.tags.length)); }
  function dsum() {
    var v = amt(); return {c: Q.t, n: rp(v), s: Q.t === 'trf' ? (Q.acc || '') + ' → ' + (Q.acc2 || '') : Q.t === 'debt' ? (Q.pihak || '') : [Q.cat ? catName(Q.cat) : '', Q.barang].filter(Boolean).join(' · ')};
  }
  var DRAFT = null;
  function dLoad() { try { var j = JSON.parse(localStorage.getItem(DK) || 'null'); if (j && j.q) { j.q.dt = new Date(j.q.dt); if (j.q.due) j.q.due = new Date(j.q.due); return j; } } catch (e) {} return null; }
  function dSave() { try { if (DRAFT) localStorage.setItem(DK, JSON.stringify(DRAFT)); else localStorage.removeItem(DK); } catch (e) {} }
  function dShow() { if (X.m4w && X.m4w.draft) X.m4w.draft.set(DRAFT ? DRAFT.s : null); }
  function mini() {
    var q = Object.assign({}, Q, {open: null, field: null, _days: null, prev: null, auto: null, viaNext: null, _tn: null});
    DRAFT = {q: q, s: dsum()}; dSave(); closeForm(); dShow();
  }
  function dClear() { DRAFT = null; dSave(); dShow(); }
  function resume() { if (!DRAFT) return; ensure(); Q = DRAFT.q; Q.open = null; Q.field = null; Q.skip = Q.skip || {}; Q.vis = Q.vis || {}; DRAFT = null; dSave(); dShow(); $('#m5c').classList.add('on'); SH.host.style.pointerEvents = 'auto'; if (X.m4w && X.m4w.lock) X.m4w.lock(1); var b = $('#m-bar'); if (b) b.classList.add('away'); render(); if (SH._fit) SH._fit(); }
  function xConfirm() {
    Q.open = 'xc'; var p = $('#m5p');
    p.innerHTML = '<div class="gr"></div><h4>' + Lx('Simpan isian ini?', 'Keep what you entered?') + ' <small>' + Lx('belum disimpan', 'not saved yet') + '</small></h4><div class="xcf"><button class="btn" data-a="dmini">' + Lx('Simpan sebagai draf', 'Save as draft') + '</button><button class="btn g" data-a="ddiscard">' + Lx('Buang', 'Discard') + '</button><button class="btn g" data-a="dkeep">' + Lx('Lanjut mengisi', 'Keep editing') + '</button></div>';
    p.classList.add('on'); tr(p);
  }
  function shake() { var b = $('#m5f .kp .sv'); if (!b) return; b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); }
  var GH = 0;

  /* ---------- kalimat ---------- */
  function tk(k, v, ph, cls) { return '<button class="tk ' + (v ? '' : 'ph') + ' ' + (cls || '') + '" data-a="pick" data-v="' + k + '">' + esc(v || ph) + '</button>'; }
  function sentence(v) {
    var t = Q.t, amtT = '<button class="tk amt" data-a="kp">' + esc(rp(v)) + '</button>', tg = tk('tag', Q.tags.map(function (x) { return '#' + x; }).join(' '), 'tag'), nt = tk('note', Q.note, 'catatan'),
      wk = 'pada tgl ' + tk('tgl', dOnly(Q.dt), 'tanggal') + ' jam ' + tk('jam', t12(Q.dt), 'jam'), tail = ', dengan catatan ' + nt + ' dan tag ' + tg + '.';
    if (t === 'out') return 'Aku mengeluarkan ' + amtT + ' untuk ' + tk('barang', Q.barang, 'nama barang') + ' di ' + tk('toko', Q.toko, 'toko') + ', ' + tk('lokasi', Q.lokasi, 'lokasi') + ', kategori ' + tk('cat', catName(Q.cat), 'kategori') + ', dibayar dari ' + tk('acc', accName(Q.acc), 'akun') + ' ' + wk + tail;
    if (t === 'in') return 'Aku menerima ' + amtT + ' dari ' + tk('toko', Q.toko, 'pihak / toko') + ' sebagai ' + tk('cat', catName(Q.cat), 'sumber') + ', masuk ke ' + tk('acc', accName(Q.acc), 'akun') + ' ' + wk + tail;
    if (t === 'trf') return 'Aku transfer ' + amtT + ' dari ' + tk('acc', accName(Q.acc), 'akun asal') + ' <button class="swp" data-a="swap" aria-label="Tukar">⇄</button> ke ' + tk('acc2', accName(Q.acc2), 'akun tujuan') + ', biaya admin ' + tk('fee', Q.fee ? rp(Q.fee) : '', 'opsional') + ' ' + wk + tail;
    var ar = tk('arah', ARAH[Q.arah], 'arah'), o = refO(), ref = tk('ref', o ? C.fmtTgl(o.tanggal) + ' · sisa ' + rp(o.sisa) : '', Q.arah === 'recv' ? 'pilih piutang' : 'pilih utang');
    var due = ', jatuh tempo ' + tk('due', Q.due ? dOnly(Q.due) : '', 'opsional');
    if (Q.arah === 'lend') return 'Aku ' + ar + ' ' + amtT + ' kepada ' + tk('pihak', Q.pihak, 'pihak') + ' dari ' + tk('acc', accName(Q.acc), 'akun') + ' ' + wk + due + tail;
    if (Q.arah === 'borrow') return 'Aku ' + ar + ' ' + amtT + ' dari ' + tk('pihak', Q.pihak, 'pihak') + ', masuk ke ' + tk('acc', accName(Q.acc), 'akun') + ' ' + wk + due + tail;
    if (Q.arah === 'recv') return 'Aku ' + ar + ' ' + amtT + ' dari ' + tk('pihak', Q.pihak, 'pihak') + ', masuk ke ' + tk('acc', accName(Q.acc), 'akun') + ', untuk piutang ' + ref + ' ' + wk + tail;
    return 'Aku ' + ar + ' ' + amtT + ' kepada ' + tk('pihak', Q.pihak, 'pihak') + ', dari ' + tk('acc', accName(Q.acc), 'akun') + ', untuk utang ' + ref + ' ' + wk + tail;
  }

  var sentence0 = sentence;
  sentence = function (v) {
    if (!en()) return sentence0(v);
    var t = Q.t, amtT = '<button class="tk amt" data-a="kp">' + esc(rp(v)) + '</button>', tg = tk('tag', Q.tags.map(function (x) { return '#' + x; }).join(' '), 'tag'), nt = tk('note', Q.note, 'note'),
      wk = 'on ' + tk('tgl', dOnly(Q.dt), 'date') + ' at ' + tk('jam', t12(Q.dt), 'time'), tail = ', with note ' + nt + ' and tag ' + tg + '.';
    if (t === 'out') return 'I spent ' + amtT + ' on ' + tk('barang', Q.barang, 'item name') + ' at ' + tk('toko', Q.toko, 'store') + ', ' + tk('lokasi', Q.lokasi, 'location') + ', category ' + tk('cat', catName(Q.cat), 'category') + ', paid from ' + tk('acc', accName(Q.acc), 'account') + ' ' + wk + tail;
    if (t === 'in') return 'I received ' + amtT + ' from ' + tk('toko', Q.toko, 'party / store') + ' as ' + tk('cat', catName(Q.cat), 'source') + ', into ' + tk('acc', accName(Q.acc), 'account') + ' ' + wk + tail;
    if (t === 'trf') return 'I transferred ' + amtT + ' from ' + tk('acc', accName(Q.acc), 'from account') + ' <button class="swp" data-a="swap" aria-label="Swap">⇄</button> to ' + tk('acc2', accName(Q.acc2), 'to account') + ', admin fee ' + tk('fee', Q.fee ? rp(Q.fee) : '', 'optional') + ' ' + wk + tail;
    var AE = {lend: 'lent', borrow: 'borrowed', recv: 'received repayment of', pay: 'repaid'}, ar = tk('arah', AE[Q.arah], 'type'), o = refO(), ref = tk('ref', o ? C.fmtTgl(o.tanggal) + ' · remaining ' + rp(o.sisa) : '', Q.arah === 'recv' ? 'pick a receivable' : 'pick a debt'), pi = tk('pihak', Q.pihak, 'party'), due = ', due ' + tk('due', Q.due ? dOnly(Q.due) : '', 'optional');
    if (Q.arah === 'lend') return 'I ' + ar + ' ' + amtT + ' to ' + pi + ' from ' + tk('acc', accName(Q.acc), 'account') + ' ' + wk + due + tail;
    if (Q.arah === 'borrow') return 'I ' + ar + ' ' + amtT + ' from ' + pi + ', into ' + tk('acc', accName(Q.acc), 'account') + ' ' + wk + due + tail;
    if (Q.arah === 'recv') return 'I ' + ar + ' ' + amtT + ' from ' + pi + ', into ' + tk('acc', accName(Q.acc), 'account') + ', for receivable ' + ref + ' ' + wk + tail;
    return 'I ' + ar + ' ' + amtT + ' to ' + pi + ', from ' + tk('acc', accName(Q.acc), 'account') + ', for debt ' + ref + ' ' + wk + tail;
  };

  function render() { render0(); postRender(); }
  function render0() {
    var t = Q.t, root = $('#m5c'), f = $('#m5f'), v = amt(); root.dataset.t = t;
    var o = refO(), hint = (t === 'debt' && o && (Q.arah === 'recv' || Q.arah === 'pay')) ? '<div class="sum ' + (v > o.sisa ? 'bad' : 'auto') + '">' + (v > o.sisa ? 'Melebihi sisa ' + rp(o.sisa) : (v && v === o.sisa ? 'Lunas ✓' : (v ? 'Sisa setelah ini ' + rp(o.sisa - v) : 'Sisa saat ini ' + rp(o.sisa)))) + ' · <u data-a="full">' + (Q.arah === 'recv' ? 'terima' : 'bayar') + ' penuh</u></div>' : '';
    var qs = ''; if (!Q.expr && !Q.barang && !Q.toko && (t === 'out' || t === 'in')) { var tn = topNow(); if (tn.length) qs = '<div class="qs"><span class="lab">Biasanya<br>jam ini</span>' + tn.map(function (r, i) { return '<button class="qb" data-a="quick" data-v="' + i + '"><b>' + esc(r.barang || r.toko) + '</b><em>' + esc(r.toko && r.barang ? r.toko + ' · ' : '') + '±' + esc(rp(r.jumlah).replace('Rp ', 'Rp')) + '</em></button>'; }).join('') + '</div>'; Q._tn = tn; }
    var keys = ['7', '8', '9', 'bk', '4', '5', '6', '+', '1', '2', '3', '-', '000', '0'], ln = fmtN(v).length;
    f.innerHTML = '<div class="fh"><button class="tsw" data-a="tmenu"><i></i>' + (t === 'debt' && Q.side ? (Q.side === 'pi' ? Lx('Piutang', 'Receivable') : Lx('Utang', 'Debt')) : TYPES[t].n) + I.dn + '</button><button class="xb" data-a="close" aria-label="Tutup">' + I.x + '</button>' +
      '<div class="tmenu" id="m5tm">' + ['out', 'in', 'trf', 'pi', 'ut'].map(function (k) { if (k === 'pi' || k === 'ut') return '<button class="' + (t === 'debt' && Q.side === k ? 'cur' : '') + '" data-a="type" data-v="' + k + '"><i style="background:' + (k === 'pi' ? '#2f8f6a' : '#b7791f') + '"></i>' + (k === 'pi' ? Lx('Piutang', 'Receivable') : Lx('Utang', 'Debt')) + '</button>'; return '<button class="' + (k === t ? 'cur' : '') + '" data-a="type" data-v="' + k + '"><i style="background:' + TYPES[k].c + '"></i>' + TYPES[k].n + '</button>'; }).join('') + '</div></div>' +
      '<div class="amt"><div class="ex">' + (hasOp() ? esc(fmtX(Q.expr)) : '') + '</div><div class="rp"><small>Rp</small><b class="' + (v ? '' : 'z') + '" style="font-size:' + (ln > 13 ? 30 : ln > 10 ? 36 : 42) + 'px">' + esc(fmtN(v)) + '</b></div></div>' +
      hint + (Q.auto ? '<div class="sum auto">Terisi dari kebiasaan · <u data-a="undo">urungkan</u></div>' : '') + qs +
      '<div class="sent" id="m5s">' + sentence(v) + '</div><div class="sp"></div>' +
      '<div class="adv"><button class="fxk ' + (Q.adv ? 'on' : '') + '" data-a="adv" aria-label="Kalkulator lanjutan">ƒ</button>' + (Q.adv ? ['(', ')', '×', '÷', ','].map(function (k) { return '<button data-a="adv2" data-v="' + k + '">' + k + '</button>'; }).join('') : '<span class="advh">Lanjutan: ( ) × ÷ ,</span>') + '</div>' +
      '<div class="kp">' + keys.map(function (k) { return k === 'bk' ? '<button class="bk" data-a="key" data-v="bk" aria-label="Hapus">' + I.bk + '</button>' : (k === '+' || k === '-') ? '<button class="op" data-a="op" data-v="' + k + '">' + (k === '+' ? '+' : '−') + '</button>' : '<button data-a="key" data-v="' + k + '">' + k + '</button>'; }).join('') + '<button class="sv" data-a="save">' + I.ok + 'Simpan</button></div>';
  }


  function postRender() {
    var f = $('#m5f'); if (!f) return;
    if (!f.querySelector('.gh')) { GH++; f.insertAdjacentHTML('afterbegin', '<div class="gh"><i></i>' + (GH <= 2 ? '<small>' + Lx('Geser ke bawah untuk menutup sementara', 'Swipe down to minimize') + '</small>' : '') + '</div>'); }
    var sv = $('.kp .sv', f);
    if (sv) {
      var nx = nextField(); sv.dataset.a = nx ? 'next' : 'save'; sv.classList.toggle('nx', !!nx);
      sv.innerHTML = nx ? '<span class="lj">' + Lx('Lanjut', 'Next') + I.nxt + '</span>' + (nx === 'amt' ? '' : '<small>' + fname(nx) + '</small>') : I.ok + Lx('Simpan', 'Save');
      $$('#m5s .tk', f).forEach(function (e) { e.classList.toggle('nxt', !!nx && nx !== 'amt' && e.dataset.v === nx); });
    }
    tr(f);
  }

  /* ---------- roda tanggal / jam ---------- */
  function wcol(id, items, sel) { return '<div class="wcol" id="' + id + '" data-sel="' + sel + '" style="flex:1"><div class="wsp"></div>' + items.map(function (x, i) { return '<div class="wi ' + (i === sel ? 'cur' : '') + '" data-i="' + i + '">' + x + '</div>'; }).join('') + '<div class="wsp"></div></div>'; }
  function wInit() {
    $$('.wcol').forEach(function (c) {
      c.scrollTop = +c.dataset.sel * 40;
      c.onscroll = function () { clearTimeout(c._t); c._t = setTimeout(function () { var n = c.querySelectorAll('.wi').length, i = Math.max(0, Math.min(n - 1, Math.round(c.scrollTop / 40))); c.dataset.sel = i; $$('.wi', c).forEach(function (e, k) { e.classList.toggle('cur', k === i); }); }, 70); };
      c.onclick = function (e) { var it = e.target.closest('.wi'); if (it && !c._mv) c.scrollTo({top: it.dataset.i * 40, behavior: 'smooth'}); };
      c.onpointerdown = function (e) { if (e.pointerType !== 'mouse') return; c._d = {y: e.clientY, s: c.scrollTop}; c._mv = false; c.style.scrollSnapType = 'none'; c.setPointerCapture(e.pointerId); };
      c.onpointermove = function (e) { if (!c._d) return; var dy = e.clientY - c._d.y; if (Math.abs(dy) > 3) c._mv = true; c.scrollTop = c._d.s - dy; };
      c.onpointerup = function () { if (!c._d) return; c._d = null; c.style.scrollSnapType = ''; c.scrollTo({top: Math.round(c.scrollTop / 40) * 40, behavior: 'smooth'}); setTimeout(function () { c._mv = false; }, 50); };
    });
  }
  function wsel(id) { var c = $('#' + id); if (!c) return 0; var i = Math.max(0, Math.min(c.querySelectorAll('.wi').length - 1, Math.round(c.scrollTop / 40))); return i; }
  function dateDays(back, fwd) { var o = [], b = new Date(); b.setHours(0, 0, 0, 0); for (var i = -back; i <= fwd; i++) { var d = new Date(b); d.setDate(b.getDate() + i); o.push(d); } return o; }

  /* ---------- panel ---------- */
  function row(cls, dot, bg, title, sub, rt, attrs) { return '<button class="row ' + cls + '" ' + attrs + '><span class="dt" style="background:' + bg + '">' + dot + '</span><span class="tx"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (rt ? '<span class="rt">' + rt + '</span>' : '') + '</button>'; }
  function openPanel(kind) {
    if (Q.open !== kind) Q._cm = null;
    Q.open = kind; Q.field = null; var p = $('#m5p'), h = '<div class="gr"></div>', t = Q.t;
    if (kind === 'acc' || kind === 'acc2') {
      var cur = kind === 'acc' ? Q.acc : Q.acc2;
      h += accPanel(kind, cur);
    } else if (kind === 'cat') {
      h += '<h4>' + (t === 'in' ? Lx('Sumber pendapatan', 'Income source') : Lx('Kategori', 'Category')) + ' <small>' + Lx('ketuk untuk memilih', 'tap to choose') + '</small></h4><div class="inrow" style="margin-bottom:8px"><input class="inp" id="m5cq" autocomplete="off" placeholder="' + Lx('Cari kategori…', 'Search categories…') + '"></div><div class="lst" id="m5cg">' + catGrid('') + '</div>';
    } else if (kind === 'tgl') {
      h += calHTML('tgl');
    } else if (kind === 'jam') {
      var h12 = Q.dt.getHours() % 12 || 12;
      h += '<h4>Jam <small>gulir untuk memilih</small></h4><div class="wh"><div class="wband"></div><div class="wcols">' + wcol('m5wh', Array.apply(null, {length: 12}).map(function (_, i) { return String(i + 1); }), h12 - 1) + wcol('m5wm', Array.apply(null, {length: 60}).map(function (_, i) { return p2(i); }), Q.dt.getMinutes()) + wcol('m5wp', ['AM', 'PM'], Q.dt.getHours() >= 12 ? 1 : 0) + '</div></div><div class="inrow" style="margin:10px 0 0"><button class="btn g" style="padding:14px 16px" data-a="now">Sekarang</button><button class="btn" style="padding:14px;flex:1" data-a="setjam">Pakai jam ini</button></div>';
    } else if (kind === 'due') {
      h += calHTML('due');
    } else if (kind === 'tag') {
      h += '<h4>Tag <small>pilih, atau buat baru</small></h4><div class="tags">' + allTags().map(function (x) { return '<button class="tag ' + (Q.tags.indexOf(x) >= 0 ? 'on' : '') + '" data-a="tagt" data-v="' + esc(x) + '">#' + esc(x) + '</button>'; }).join('') + '</div><div class="inrow"><input class="inp" id="m5nt" placeholder="Tag baru, mis. arisan"><button class="btn" data-a="tagnew">Tambah</button></div><button class="btn" style="padding:13px;width:100%" data-a="pclose">Selesai</button>';
    } else if (kind === 'arah') {
      h += '<h4>' + (Q.side === 'pi' ? Lx('Jenis catatan piutang', 'Receivable entry type') : Q.side === 'ut' ? Lx('Jenis catatan utang', 'Debt entry type') : 'Jenis catatan utang / piutang') + '</h4><div class="big2">' + [['lend', 'Meminjamkan', 'Piutang baru: orang berutang ke kamu'], ['borrow', 'Meminjam', 'Utang baru: kamu berutang'], ['recv', 'Menerima pelunasan', 'Orang membayar piutangnya'], ['pay', 'Membayar utang', 'Kamu mencicil / melunasi utang']].filter(function (x) { return !Q.side || (Q.side === 'pi' ? x[0] === 'lend' || x[0] === 'recv' : x[0] === 'borrow' || x[0] === 'pay'); }).map(function (x) { return '<button class="' + (Q.arah === x[0] ? 'cur' : '') + '" data-a="setarah" data-v="' + x[0] + '">' + x[1] + '<small>' + x[2] + '</small></button>'; }).join('') + '</div>';
    } else if (kind === 'pihak') {
      var kd = kindOf(Q.arah);
      if (kd) {
        var grp = {}; openL(kd).forEach(function (l) { var g = grp[l.pihak] || (grp[l.pihak] = {p: l.pihak, n: 0, s: 0}); g.n++; g.s += l.sisa; });
        h += '<h4>' + (kd === 'Piutang' ? 'Siapa yang membayar?' : 'Kepada siapa membayar?') + ' <small>yang masih ' + (kd === 'Piutang' ? 'berutang ke kamu' : 'kamu utangi') + '</small></h4><div class="lst">' + (Object.keys(grp).map(function (k) { var g = grp[k]; return row(g.p === Q.pihak ? 'cur' : '', esc(g.p.charAt(0)), 'var(--accent)', esc(g.p), g.n + ' catatan terbuka', esc(rp(g.s)), 'data-a="setpih" data-v="' + esc(g.p) + '"'); }).join('') || '<div class="ins">Tidak ada yang terbuka.</div>') + '</div>';
      } else {
        var names = (S.M.pihak || []).filter(function (x) { return x.Aktif; }).map(function (x) { return x.Nama; });
        h += '<h4>Pihak</h4><div class="inrow"><input class="inp" id="m5np" placeholder="Nama pihak baru"><button class="btn" data-a="pihnew">Tambah</button></div><div class="lst">' + names.map(function (x) { return row(x === Q.pihak ? 'cur' : '', esc(x.charAt(0)), 'var(--accent)', esc(x), C.openLoans(S.tx).some(function (l) { return l.pihak === x; }) ? 'Ada catatan terbuka' : 'Pernah dicatat', '', 'data-a="setpih" data-v="' + esc(x) + '"'); }).join('') + '</div>';
      }
    } else if (kind === 'ref') {
      var kd2 = kindOf(Q.arah), L = openL(kd2).filter(function (l) { return !Q.pihak || l.pihak === Q.pihak; });
      h += '<h4>' + (kd2 === 'Piutang' ? 'Piutang yang dibayar' : 'Utang yang dibayar') + ' <small>pilih salah satu</small></h4><div class="lst">' + (L.map(function (l) { return row(l.id === Q.ref ? 'cur' : '', esc(l.pihak.charAt(0)), 'var(--warn)', esc(l.pihak + (loanKet(l) ? ' · ' + loanKet(l) : '')), esc(C.fmtTgl(l.tanggal) + ' · awal ' + rp(l.jumlah)), 'sisa ' + esc(rp(l.sisa)), 'data-a="setref" data-v="' + esc(l.id) + '"'); }).join('') || '<div class="ins">Tidak ada catatan terbuka untuk pihak ini.</div>') + '</div>';
    } else {
      var lab = kind === 'barang' ? 'Nama barang' : kind === 'toko' ? (t === 'in' ? 'Pihak / toko' : 'Toko') : kind === 'lokasi' ? 'Lokasi / tempat' : kind === 'fee' ? 'Biaya admin (Rp)' : 'Catatan';
      h += '<h4>' + lab + ' <small>' + (kind === 'note' || kind === 'fee' ? 'bebas diisi' : 'saran dari kebiasaanmu') + '</small></h4><div class="inrow"><input class="inp" id="m5in" autocomplete="off"' + (kind === 'fee' ? ' inputmode="numeric"' : '') + ' placeholder="' + (kind === 'note' ? 'Tulis catatan…' : kind === 'fee' ? '0' : 'Ketik beberapa huruf…') + '" value="' + esc(kind === 'fee' ? (Q.fee || '') : (Q[kind] || '')) + '"><button class="btn" data-a="fdone">Selesai</button></div><div class="lst" id="m5sg"></div>'; Q.field = kind;
    }
    p.innerHTML = h; p.classList.add('on');
    if (Q.field) { var i = $('#m5in'); setTimeout(function () { i.focus(); i.select(); }, 320); i.oninput = sug; sug(); i.onkeydown = function (e) { if (e.key === 'Enter') { var r = $('#m5sg .row'); if (r) r.click(); else fieldDone(); } }; }
    if (kind === 'cat') { var cq = $('#m5cq'); cq.oninput = function () { $('#m5cg').innerHTML = catGrid(cq.value); tr($('#m5cg')); }; }
    tr(p);
    if ($('.wcol', p)) setTimeout(wInit, 30);
  }
  function catGrid(q) {
    q = q.toLowerCase().trim();
    var all = cats(), fr = {}; C.recent(S.tx, function (x) { return x.Jenis === JEN[Q.t]; }, 800).forEach(function (x) { fr[x.KodeAkun] = (fr[x.KodeAkun] || 0) + 1; });
    function row1(k) {
      var ic = X.catIcon ? X.catIcon(k.Kategori, k.SubKategori, k.KodeAkun) : '', n = fr[k.KodeAkun] || 0, cur = k.KodeAkun === Q.cat;
      return '<button class="row ' + (cur ? 'cur' : '') + '" data-a="setcat" data-v="' + esc(k.KodeAkun) + '"><span class="dt m5ci" style="background:' + colOf(k.Kategori) + '">' + ic + '</span><span class="tx"><b>' + hl(dn(k.SubKategori), q) + '</b><small>' + (Q.t !== 'in' && k.Kategori !== k.SubKategori ? esc(dn(k.Kategori)) + ' · ' : '') + (n ? n + '× ' + Lx('dicatat', 'recorded') : Lx('belum pernah dipakai', 'not used yet')) + '</small></span>' + (cur ? '<span class="rt">✓</span>' : '') + '</button>';
    }
    if (q) { var m = all.filter(function (k) { return (dn(k.SubKategori) + ' ' + dn(k.Kategori)).toLowerCase().indexOf(q) >= 0; }); return m.length ? m.map(row1).join('') : '<div class="ins">' + Lx('Tidak ada kategori yang cocok.', 'No matching category.') + '</div>'; }
    var top = all.filter(function (k) { return fr[k.KodeAkun]; }).slice(0, 4);
    return (top.length ? '<div class="sech">' + Lx('Sering dipakai', 'Most used') + '</div>' + top.map(row1).join('') : '') + '<div class="sech">' + Lx('Semua kategori', 'All categories') + '</div>' + all.map(row1).join('');
  }
  function hl(t, q) { if (!q) return esc(t); var i = t.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); }
  function sug() {
    var k = Q.field, q = $('#m5in').value.trim(), box = $('#m5sg'); if (!box) return;
    if (k === 'note' || k === 'fee' || Q.t === 'trf' || Q.t === 'debt') { box.innerHTML = k === 'note' || k === 'fee' ? '' : '<div class="ins">Ketik keterangan singkat.</div>'; return; }
    var ctx = null;
    if (k === 'toko' && Q.barang) ctx = function (m) { return m.rows.some(function (r) { return r.barang === Q.barang; }); };
    if (k === 'lokasi' && Q.toko) ctx = function (m) { return m.rows.some(function (r) { return r.toko === Q.toko; }); };
    if (k === 'barang' && Q.toko) ctx = function (m) { return m.rows.some(function (r) { return r.toko === Q.toko; }); };
    var L = agg(k, q, ctx), out = '';
    if (!q && L.length) out += '<div class="ins">Disusun dari seringnya kamu mencatat dan <b>jam sekarang</b>, dari 2 bulan terakhir.</div>';
    out += L.map(function (m, i) { return '<button class="row" data-a="pickrow" data-k="' + k + '" data-v="' + esc(m.k) + '"><span class="dt" style="background:' + colOf(m.top.kode || m.k) + '">' + esc(m.k.charAt(0).toUpperCase()) + '</span><span class="tx"><b>' + hl(m.k, q) + '</b><small>' + m.f + '× dicatat · rata-rata ' + esc(rp(m.avg)) + (k === 'barang' && m.top.toko ? ' · ' + esc(m.top.toko) : k === 'toko' && m.top.kode ? ' · ' + esc(catName(m.top.kode)) : '') + '</small></span><span class="rt">' + (i === 0 && q ? '↵' : '') + '</span></button>'; }).join('');
    if (q && !L.some(function (m) { return m.k.toLowerCase() === q.toLowerCase(); })) out += '<button class="row" data-a="pickrow" data-k="' + k + '" data-v="' + esc(q) + '"><span class="dt" style="background:var(--tc)">＋</span><span class="tx"><b>Gunakan “' + esc(q) + '”</b><small>Baru, akan dipelajari setelah disimpan</small></span></button>';
    box.innerHTML = out || '<div class="ins">Belum ada riwayat. Ketik untuk mulai.</div>';
  }
  function fieldDone() { var v = $('#m5in') ? $('#m5in').value.trim() : ''; if (Q.field && !v && Q.skip) Q.skip[Q.field] = 1; if (Q.field === 'fee') Q.fee = Math.max(0, Math.round(+String(v).replace(/\D/g, '')) || 0); else if (Q.field) Q[Q.field] = v; closePanel(); }
  function closePanel() { if (Q) { Q.viaNext = null; if (Q.open && Q.open !== 'xc' && Q.open !== 'dq') { Q.vis = Q.vis || {}; Q.vis[Q.open] = 1; } } $('#m5p').classList.remove('on'); Q.open = null; Q.field = null; try { if (SH.activeElement) SH.activeElement.blur(); } catch (e) {} render(); }

  /* ---------- buka / tutup / simpan ---------- */
  function ensure() {
    if (SH) return;
    var host = document.createElement('div'); host.id = 'm5h'; host.style.cssText = 'position:fixed;inset:0;z-index:70;pointer-events:none;font-family:inherit;color:var(--ink)';
    SH = host.attachShadow({mode: 'open'});
    SH.innerHTML = '<link rel="stylesheet" href="v405.css?v=4.0.5"><div id="m5c"><div class="scrim" data-a="scrim"></div><div class="form" id="m5f"></div><div class="pn" id="m5p"></div></div><div id="m5t"></div>';
    document.body.appendChild(host);
    SH.addEventListener('click', onClick);
    if (window.visualViewport) { var fit = function () { var v = window.visualViewport, c = $('#m5c'); if (!c || !c.classList.contains('on')) return; var lh = document.documentElement.clientHeight || v.height, h = Math.min(v.height, lh - v.offsetTop); c.style.top = v.offsetTop + 'px'; c.style.height = h + 'px'; c.style.bottom = 'auto'; }; window.visualViewport.addEventListener('resize', fit); window.visualViewport.addEventListener('scroll', fit); SH._fit = fit; }
  }
  function isOpen() { var c = $('#m5c'); return !!(c && c.classList.contains('on')); }
  function open(init) {
    init = init || {}; ensure();
    if (DRAFT && !init.keepDraft) {
      var t0 = {Expense: 'out', Income: 'in', Transfer: 'trf', 'Utang/Piutang': 'debt'}[init.jenis] || 'out', pend = Object.assign({}, init, {keepDraft: 1});
      fresh(t0, init); var pq = Q; pq.open = 'dq'; Q = pq; $('#m5c').classList.add('on'); SH.host.style.pointerEvents = 'auto'; if (X.m4w && X.m4w.lock) X.m4w.lock(1); var bb = $('#m-bar'); if (bb) bb.classList.add('away'); render();
      var p0 = $('#m5p'); p0.innerHTML = '<div class="gr"></div><h4>' + Lx('Ada draf tersimpan', 'You have a saved draft') + ' <small>' + esc(DRAFT.s.n + (DRAFT.s.s ? ' · ' + DRAFT.s.s : '')) + '</small></h4><div class="xcf"><button class="btn" data-a="dresume">' + Lx('Lanjutkan draf', 'Continue draft') + '</button><button class="btn g" data-a="dnew">' + Lx('Mulai yang baru', 'Start new') + '</button></div>';
      Q.pending = pq; p0.classList.add('on'); tr(p0); if (SH._fit) SH._fit(); return;
    }
    var t = {Expense: 'out', Income: 'in', Transfer: 'trf', 'Utang/Piutang': 'debt'}[init.jenis] || 'out';
    fresh(t, init); $('#m5c').classList.add('on'); SH.host.style.pointerEvents = 'auto'; if (X.m4w && X.m4w.lock) X.m4w.lock(1); SH.host.style.setProperty('--trf', document.documentElement.getAttribute('data-dark') === '1' ? '#8db8ff' : '#2a62b0'); try { X.pushSentinelOnce && X.pushSentinelOnce(); } catch (e) {}
    var b = $('#m-bar'); if (b) b.classList.add('away'); render();
    if (SH._fit) SH._fit();
  }
  function fresh(t, init) {
    var now = parseW(C.nowLocal());
    Q = {t: t, expr: init.jumlah > 0 ? String(init.jumlah) : '', fill: init.jumlah > 0 ? 1 : 0, adv: false, acc: '', acc2: '', cat: init.kodeAkun || '', dt: now, dtSet: false, barang: init.barang || '', toko: init.toko || '', lokasi: init.lokasi || '', note: init.catatan || '',
      tags: init.tag ? String(init.tag).split(/[\s,]+/).map(function (x) { return x.replace(/^#/, ''); }).filter(Boolean) : [], pihak: init.pihak || '', arah: 'lend', ref: init.referensi || null, due: null, fee: 0, open: null, field: null, auto: null, prev: null, skip: {}, vis: {}, ac: 0, ac2: 0, viaNext: null};
    Q.acc0 = ''; Q.acc20 = '';
    var sj = init.subJenis; if (t === 'debt') Q.arah = sj === 'Pinjam' ? 'borrow' : sj === 'Terima pelunasan' ? 'recv' : sj === 'Bayar utang' ? 'pay' : 'lend';
    Q.side = t === 'debt' ? (init.side || (Q.arah === 'borrow' || Q.arah === 'pay' ? 'ut' : 'pi')) : null;
    Q.acc = init.dompet || X.defaultWallet(JEN[t]) || '';
    if (t === 'trf') {
      Q.acc2 = init.dompetTujuan || ''; if (!Q.acc2) { var tj = C.freq(C.recent(S.tx, function (x) { return x.Jenis === 'Transfer' && x.Dompet === Q.acc && x.DompetTujuan; }, 100).map(function (x) { return x.DompetTujuan; }), 1)[0]; if (tj && S.M.dompet[tj] && S.M.dompet[tj].Aktif) Q.acc2 = tj; }
    }
    Q.acc0 = Q.acc; Q.acc20 = Q.acc2;
  }
  function closeForm() { setTimeout(function () { if (X.m4w && X.m4w.lock) X.m4w.lock(); }, 460); var c = $('#m5c'); if (!c) return; SH.host.style.pointerEvents = 'none'; c.classList.remove('on'); $('#m5p').classList.remove('on'); c.style.top = ''; c.style.height = ''; c.style.bottom = ''; Q && (Q.open = null); var b = $('#m-bar'); if (b && X.m4 && X.m4.state && !X.m4.state.sheet) b.classList.remove('away'); }
  function toast(h, ms) { var t = $('#m5t'); if (!t) return; t.innerHTML = h; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); UNDO = null; }, ms || 5200); }
  function catMonth(kode, ym) { var s = 0; for (var k in S.tx) { var x = S.tx[k]; if (x.Status === 'Aktif' && x.Jenis === 'Expense' && x.KodeAkun === kode && x.Waktu.substr(0, 7) === ym) s += +x.Jumlah; } return s; }
  function save() {
    var v = amt(), b = $('#m5f .kp .sv');
    function bad(msg) { b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); if (msg) toast('<div>' + esc(msg) + '</div>', 3200); }
    if (!v) return bad('Isi jumlah dulu');
    var F = X.newForm({jenis: JEN[Q.t]}); F.waktu = Q.dtSet ? fmtW(Q.dt) : C.nowLocal(); F.jumlah = v; F.catatan = Q.note; F.tag = Q.tags.join(' ');
    if (Q.t === 'out' || Q.t === 'in') { F.kodeAkun = Q.cat; F.dompet = Q.acc; F.toko = Q.toko; F.lokasi = Q.lokasi; if (Q.t === 'out') F.barang = Q.barang; }
    else if (Q.t === 'trf') { F.dompet = Q.acc; F.dompetTujuan = Q.acc2; F.biayaAdmin = Q.fee || ''; }
    else { F.subJenis = SUBJ[Q.arah]; F.dompet = Q.acc; if (Q.arah === 'lend' || Q.arah === 'borrow') { F.pihak = Q.pihak; F.jatuhTempo = Q.due ? ymd(Q.due) : ''; } else F.referensi = Q.ref || ''; }
    var x;
    try {
      if ((Q.arah === 'lend' || Q.arah === 'borrow') && Q.t === 'debt') { if (!C.clean(Q.pihak)) throw new Error('Pilih pihak dari daftar atau tambahkan dulu'); F.pihak = X.addPihak(Q.pihak); }
      x = C.makeTx(F, S.cfg.user, S.M, S.tx, {});
    } catch (e) { return bad(X.L && X.L.tErr ? X.L.tErr(e.message) : e.message); }
    x._pending = true; S.tx[x.ID] = x; X.enqueue({action: 'tambah', body: {tx: C.toPayload(F)}});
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
    if (!el) { if (Q && Q.open && !e.target.closest('#m5p')) closePanel(); return; }
    var v = el.dataset.v;
    if (a === 'next') { var nx = nextField(); if (nx === 'amt') { shake(); return; } Q.viaNext = nx; openPanel(nx); return; }
    if (a === 'setacc') Q[el.dataset.k === 'acc' ? 'ac' : 'ac2'] = 1;
    if (a === 'dmini') { closePanel(); mini(); return; }
    if (a === 'ddiscard') { closePanel(); closeForm(); dClear(); return; }
    if (a === 'dkeep') { closePanel(); return; }
    if (a === 'dresume') { closePanel(); resume(); return; }
    if (a === 'dnew') { dClear(); Q.open = null; $('#m5p').classList.remove('on'); render(); return; }
    if (a === 'scrim' || a === 'close') { if (Q.open === 'xc' || Q.open === 'dq') { return; } if (Q.open) closePanel(); else if (hasContent()) xConfirm(); else closeForm(); return; }
    if (a === 'close-never') { if (Q.open) closePanel(); else closeForm(); }
    else if (a === 'tmenu') tm.classList.toggle('on');
    else if (a === 'type') { var keep = Q.expr; if (v === 'pi' || v === 'ut') fresh('debt', {side: v, subJenis: v === 'ut' ? 'Pinjam' : 'Beri pinjaman'}); else fresh(v, {}); Q.expr = keep; render(); }
    else if (a === 'key') { if (Q.fill && v !== 'bk') Q.expr = ''; Q.fill = 0; if (v === 'bk') Q.expr = Q.expr.slice(0, -1); else if (v === '000') { if (/\d$/.test(Q.expr)) Q.expr += '000'; } else Q.expr += v; if (Q.expr.length > 40) Q.expr = Q.expr.slice(0, 40); Q.auto = null; render(); }
    else if (a === 'op') { Q.fill = 0; opKey(v === '+' ? '+' : '−'); render(); }
    else if (a === 'adv') { Q.adv = !Q.adv; render(); }
    else if (a === 'adv2') { Q.fill = 0; if (v === '×' || v === '÷') opKey(v); else if (v === '(') Q.expr += /[\d)]$/.test(Q.expr) ? '×(' : '('; else if (v === ')') { if ((Q.expr.match(/\(/g) || []).length > (Q.expr.match(/\)/g) || []).length && /[\d)]$/.test(Q.expr)) Q.expr += ')'; } else if (v === ',') { var last = Q.expr.split(/[+−×÷()]/).pop(); if (/\d$/.test(Q.expr) && last.indexOf('.') < 0) Q.expr += '.'; } render(); }
    else if (a === 'kp') { if (Q.open) closePanel(); }
    else if (a === 'pick') openPanel(v);
    else if (a === 'swap') { var s = Q.acc; Q.acc = Q.acc2; Q.acc2 = s; render(); }
    else if (a === 'setacc') { Q[el.dataset.k] = v; closePanel(); }
    else if (a === 'setcat') { Q.cat = v; closePanel(); }
    else if (a === 'now') { Q.dt = parseW(C.nowLocal()); Q.dtSet = false; closePanel(); }
    else if (a === 'settgl') { var d = new Date(Q._days[wsel('m5wd')]); d.setHours(Q.dt.getHours(), Q.dt.getMinutes(), 0, 0); Q.dt = d; Q.dtSet = true; closePanel(); }
    else if (a === 'today') { var d2 = new Date(); d2.setHours(Q.dt.getHours(), Q.dt.getMinutes(), 0, 0); Q.dt = d2; closePanel(); }
    else if (a === 'setjam') { var d3 = new Date(Q.dt); d3.setHours((wsel('m5wh') + 1) % 12 + (wsel('m5wp') ? 12 : 0), wsel('m5wm'), 0, 0); Q.dt = d3; Q.dtSet = true; closePanel(); }
    else if (a === 'dues') { Q.due = new Date(Q._days[wsel('m5wd')]); closePanel(); }
    else if (a === 'duec') { Q.due = null; closePanel(); }
    else if (a === 'calm') { var cm = Q._cm; Q._cm = new Date(cm.getFullYear(), cm.getMonth() + (+v), 1); openPanel(el.dataset.k); }
    else if (a === 'cald') { if (el.disabled) return; var cd = new Date(+v); if (el.dataset.k === 'due') Q.due = cd; else { var nd = new Date(Q.dt); nd.setFullYear(cd.getFullYear(), cd.getMonth(), cd.getDate()); Q.dt = nd; Q.dtSet = true; } el.classList.add('sel'); setTimeout(function () { Q._cm = null; closePanel(); }, 140); }
    else if (a === 'tagt') { var i = Q.tags.indexOf(v); if (i >= 0) Q.tags.splice(i, 1); else Q.tags.push(v); el.classList.toggle('on'); }
    else if (a === 'tagnew') { var x = $('#m5nt').value.trim().replace(/^#/, '').replace(/\s+/g, '-'); if (x) { if (Q.tags.indexOf(x) < 0) Q.tags.push(x); openPanel('tag'); } }
    else if (a === 'pclose') closePanel();
    else if (a === 'setarah') { Q.arah = v; Q.ref = null; Q.pihak = ''; Q.due = null; Q.acc = X.defaultWallet('Utang/Piutang') || Q.acc; closePanel(); }
    else if (a === 'setpih') { Q.pihak = v; var kd = kindOf(Q.arah); if (kd) { var L = openL(kd).filter(function (l) { return l.pihak === v; }); if (!refO() || refO().pihak !== v) { Q.ref = L.length === 1 ? L[0].id : null; if (L.length === 1 && !Q.expr) { Q.expr = String(L[0].sisa); Q.fill = 1; } } } closePanel(); }
    else if (a === 'setref') { Q.ref = v; var o = refO(); if (o) { Q.pihak = o.pihak; if (!Q.expr) { Q.expr = String(o.sisa); Q.fill = 1; } } closePanel(); }
    else if (a === 'full') { var o2 = refO(); if (o2) { Q.expr = String(o2.sisa); Q.fill = 1; render(); } else openPanel('ref'); }
    else if (a === 'pihnew') { var n = $('#m5np').value.trim(); if (n) { Q.pihak = C.clean(n); closePanel(); } }
    else if (a === 'pickrow') { var k = el.dataset.k; Q[k] = v; var r = habits().filter(function (r) { return (r[k] || '').toLowerCase() === v.toLowerCase(); })[0];
      closePanel(); }
    else if (a === 'fdone') fieldDone();
    else if (a === 'quick') { var qr = Q._tn[+v]; Q.barang = qr.barang; Q.toko = qr.toko; if (!Q.expr) { Q.expr = String(qr.jumlah); Q.fill = 1; } render(); }
    else if (a === 'undo') { if (Q.prev) { Object.assign(Q, Q.prev); Q.auto = null; Q.prev = null; render(); } }
    else if (a === 'save') { save(); }
    else if (a === 'undo-save') { if (UNDO) { X.cancelTx(UNDO); UNDO = null; var t = $('#m5t'); if (t) t.classList.remove('on'); } }
  }

  /* ---------- tombol kembali (HP) ---------- */
  function hookBack() {
    if (!X.m4 || X.m4._m5c) return; var ob = X.m4.back; X.m4._m5c = 1;
    X.m4.back = function () { if (isOpen()) { if (Q && Q.open) closePanel(); else closeForm(); return true; } return ob ? ob.apply(this, arguments) : false; };
  }
  hookBack(); setTimeout(hookBack, 0);
  /* geser ke bawah untuk menutup sementara */
  function swipeInit() {
    var f = $('#m5f'); if (!f || f._sw) return; f._sw = 1; var y0 = 0, dy = 0, drag = false, t0 = 0, sc = $('.scrim');
    f.addEventListener('pointerdown', function (e) { if (!e.target.closest('.fh,.amt,.gh') || e.target.closest('button,.tmenu')) return; drag = true; y0 = e.clientY; dy = 0; t0 = performance.now(); f.style.transition = 'none'; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; dy = Math.max(0, e.clientY - y0); f.style.transform = 'translateY(' + dy + 'px)'; if (sc) sc.style.opacity = String(Math.max(0, 1 - dy / 500)); });
    function end() { if (!drag) return; drag = false; f.style.transition = ''; if (sc) sc.style.opacity = ''; var v = dy / Math.max(1, performance.now() - t0); f.style.transform = ''; if (dy > 110 || (dy > 50 && v > .5)) { if (hasContent()) mini(); else closeForm(); } }
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  var ens0 = ensure; ensure = function () { var first = !SH; ens0(); if (first) swipeInit(); };
  DRAFT = dLoad(); setTimeout(dShow, 400); setTimeout(dShow, 1500);
  X.m5c = {open: open, close: closeForm, isOpen: isOpen, state: function () { return Q; }, resume: resume, discard: dClear, draft: function () { return DRAFT; }};
})();
