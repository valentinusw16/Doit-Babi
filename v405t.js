if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v405t'] = '4.0.5';
/* Do it v4.0.5 - tab Transaksi (HP): linimasa jam + ikon kategori (warna = pencatat), navigasi bulan (geser/pilih), chip jenis berikon,
   ringkasan satu baris, rincian bentuk kalimat, pilih banyak (tahan), cari + filter di bawah (ikut hilang saat menggulir), kalender, pratinjau Rutin.
   Hanya tampilan: ubah/duplikat/batalkan memakai jalur lama (openForm, copyTx, cancelTx). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.S || !X.C || !X.m4) return;
  var S = X.S, C = X.C, esc = X.esc, SH = null, sx = null, scT = 0;
  var MON = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], DAY = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var P = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var IC = {
    cl: P('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'), all: P('<path d="M5 7h14M5 12h14M5 17h14"/>', 2.2), out: P('<path d="M7 17L17 7M9 7h8v8"/>', 2.2), 'in': P('<path d="M17 7L7 17M15 17H7V9"/>', 2.2),
    trf: P('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>', 2.2), debt: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1-1.6 2.5-1.6s2.5.6 2.5 1.6-1 1.5-2.5 2-2.5 1-2.5 2 1 1.6 2.5 1.6 2.5-.6 2.5-1.6"/>'),
    sr: P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'), fl: P('<path d="M4 6h16M7 12h10M10 18h4"/>'), x: P('<path d="M6 6l12 12M18 6L6 18"/>', 2.2), ch: P('<path d="M15 6l-6 6 6 6"/>', 2.2), cr: P('<path d="M9 6l6 6-6 6"/>', 2.2),
    ok: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 3), rp: P('<path d="M20 12a8 8 0 10-3 6.2M20 5v5h-5"/>'), flag: P('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>')
  };
  var now0 = C.todayLocal(), T = {y: +now0.substr(0, 4), m: +now0.substr(5, 2) - 1, type: 'all', types: [], subs: [], dr: null, exp: false, q: '', own: 'all', cats: [], accs: [], tags: [], pihak: [], vd: false, sheet: null, dir: '', fq: '', fv: 'main', fpq: ''};
  function nf(n) { return C.fmtNum(Math.round(+n)); }
  function dn(s) { return X.dn ? X.dn(s) : s; }
  function p2(n) { return String(n).padStart(2, '0'); }
  function isMob() { return !!(X.m4 && X.m4.on()); }
  function users() { return (S.M && S.M.users) || [S.cfg.user]; }
  var UCOL = ['#22344f', '#7a2438', '#3f7568', '#5b4a86'];
  function ucol(u) { var i = users().indexOf(u); return UCOL[i < 0 ? 0 : i % UCOL.length]; }
  function cur() { return T.y === +now0.substr(0, 4) && T.m === +now0.substr(5, 2) - 1; }
  function ymKey() { return T.y + '-' + p2(T.m + 1); }

  /* ---------- data ---------- */
  function vw(x) {
    var sub = dn(x.SubKategori || ''), v = {title: '', cat: '', sign: 0, ico: IC.trf, tf: false, who: x.DicatatOleh || S.cfg.user};
    if (x.Jenis === 'Expense' || x.Jenis === 'Income') { v.title = x.Barang || (x.Jenis === 'Income' && x.Toko) || sub || x.Jenis; v.cat = sub; v.sign = x.Jenis === 'Income' ? 1 : -1; v.ico = X.catIcon ? X.catIcon(x.Kategori, x.SubKategori, x.KodeAkun) : IC.out; }
    else if (x.Jenis === 'Transfer') { v.title = (x.Dompet || '') + ' → ' + (x.DompetTujuan || ''); v.cat = 'Transfer'; v.tf = true; }
    else if (x.Jenis === 'Utang/Piutang') { v.title = (x.SubJenis || 'Utang') + (x.Pihak ? ' · ' + x.Pihak : ''); v.cat = 'Utang / Piutang'; v.ico = IC.debt; v.sign = (x.SubJenis === 'Pinjam' || x.SubJenis === 'Terima pelunasan') ? 1 : -1; }
    else { v.title = 'Saldo awal ' + (x.Dompet || x.Pihak || ''); v.cat = 'Saldo awal'; v.ico = IC.flag; v.sign = x.SubJenis === 'Dompet' ? 1 : 0; v.tf = !v.sign; }
    return v;
  }
  var TYPEJ = {out: 'Expense', 'in': 'Income', trf: 'Transfer', debt: 'Utang/Piutang'};
  /* v5.2.9: lima jenis untuk toggle cepat */
  var KN = [['out', 'Keluar'], ['in', 'Masuk'], ['trf', 'Transfer'], ['piu', 'Piutang'], ['ut', 'Utang']];
  function kindOf(x) {
    var j = x.Jenis, sj = x.SubJenis || '';
    if (j === 'Expense') return 'out'; if (j === 'Income') return 'in'; if (j === 'Transfer') return 'trf';
    if (j === 'Utang/Piutang') return (sj === 'Pinjam' || sj === 'Bayar utang') ? 'ut' : 'piu';
    return 'other';
  }
  function matchQ(x, q) {
    if (!q) return true; q = q.toLowerCase(); var v = vw(x);
    return [v.title, v.cat, x.Toko, x.Barang, x.Lokasi, x.Catatan, x.Tag, x.Pihak, x.Dompet, x.DompetTujuan, x.Kategori].join(' ').toLowerCase().indexOf(q) >= 0;
  }
  /* v5.2.9: filter tanggal (pilihan cepat + rentang); null = per bulan dari navigasi */
  var DQ = [['m0', 'Bulan ini'], ['m1', 'Bulan lalu'], ['m3', '3 bulan terakhir'], ['y0', 'Tahun ini'], ['all', 'Semua'], ['rg', 'Pilih rentang']];
  function drRange(d) {
    var t = now0, y = +t.substr(0, 4), m = +t.substr(5, 2) - 1, f = function (yy, mm) { var D = new Date(yy, mm, 1); return D.getFullYear() + '-' + p2(D.getMonth() + 1) + '-01'; };
    if (d.m === 'm0') return [f(y, m), f(y, m + 1)]; if (d.m === 'm1') return [f(y, m - 1), f(y, m)]; if (d.m === 'm3') return [f(y, m - 2), f(y, m + 1)]; if (d.m === 'y0') return [y + '-01-01', (y + 1) + '-01-01'];
    if (d.m === 'rg') { var e = new Date(d.t + 'T00:00'); e.setDate(e.getDate() + 1); return [d.f, e.getFullYear() + '-' + p2(e.getMonth() + 1) + '-' + p2(e.getDate())]; }
    return ['0000', '9999'];
  }
  function drLabel(d) { if (!d) return MON[T.m] + ' ' + T.y; if (d.m !== 'rg') return DQ.filter(function (q) { return q[0] === d.m; })[0][1]; var a = function (x) { var D = new Date(x + 'T00:00'); return D.getDate() + ' ' + MS[D.getMonth()] + ' ' + D.getFullYear(); }; return a(d.f) + ' – ' + a(d.t); }
  function rows(noType) {
    var k = ymKey(), L = [], R0 = T.dr ? drRange(T.dr) : null;
    Object.keys(S.tx).forEach(function (id) {
      var x = S.tx[id]; if (R0 ? (x.Waktu < R0[0] || x.Waktu >= R0[1]) : x.Waktu.substr(0, 7) !== k) return;
      if (x.Status !== 'Aktif' && !T.vd) return;
      if (S.owner !== 'Semua' && x.PemilikDompet !== S.owner) return;
      if (!noType && T.types.length && T.types.indexOf(kindOf(x)) < 0) return;
      if (T.own !== 'all' && (x.DicatatOleh || '') !== T.own) return;
      if (T.cats.length && T.cats.indexOf(x.Kategori) < 0) return;
      if (T.subs.length && T.subs.indexOf(x.SubKategori) < 0) return;
      if (T.accs.length && T.accs.indexOf(x.Dompet) < 0 && T.accs.indexOf(x.DompetTujuan) < 0) return;
      if (T.pihak.length && T.pihak.indexOf(x.Pihak) < 0) return;
      if (T.tags.length) { var tg = String(x.Tag || '').split(/[\s,]+/).map(function (t) { return t.replace(/^#/, ''); }); if (!T.tags.some(function (t) { return tg.indexOf(t) >= 0; })) return; }
      if (!matchQ(x, T.q)) return; L.push(x);
    });
    return L.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : a.Waktu > b.Waktu ? -1 : 0; });
  }
  function nflt() { return (T.dr ? 1 : 0) + (T.own !== 'all' ? 1 : 0) + T.cats.length + T.subs.length + T.accs.length + T.tags.length + T.pihak.length + T.types.length + (T.vd ? 1 : 0); }
  function fclear() { T.dr = null; T.own = 'all'; T.cats = []; T.subs = []; T.accs = []; T.tags = []; T.pihak = []; T.vd = false; }
  function fdate(d) { var D = new Date(d + 'T00:00'), t = C.todayLocal(), y = X.C2.addDays(t, -1); return d === t ? 'Hari ini' : d === y ? 'Kemarin' : DAY[D.getDay()] + ', ' + D.getDate() + ' ' + MS[D.getMonth()]; }
  function t12(tm) { var h = +tm.substr(0, 2); return (h % 12 || 12) + ':' + tm.substr(3, 2) + ' ' + (h >= 12 ? 'PM' : 'AM'); }

  /* ---------- tampilan daftar ---------- */
  function sums(L) {
    var i = 0, o = 0; L.forEach(function (x) { if (x.Status !== 'Aktif') return; var s = vw(x).sign; if (x.Jenis === 'Income') i += +x.Jumlah; else if (x.Jenis === 'Expense') o += +x.Jumlah; else if (x.Jenis === 'Transfer' && +x.BiayaAdmin) o += +x.BiayaAdmin; else if (s > 0 && x.Jenis === 'Utang/Piutang') i += +x.Jumlah; else if (s < 0 && x.Jenis === 'Utang/Piutang') o += +x.Jumlah; });
    return {i: i, o: o};
  }
  function row(x, f, l) {
    var v = vw(x), sg = v.sign > 0 ? 'in' : v.sign < 0 ? 'out' : 'tf', sub = x.Toko || '';
    return '<div class="t5r' + (x.Status !== 'Aktif' ? ' void' : '') + '" data-act="tx-open" data-t5="row" data-id="' + esc(x.ID) + '"><span class="tm"><b>' + esc(x.Waktu.substr(11, 5)) + '</b></span><span class="rl' + (f ? ' f' : '') + (l ? ' l' : '') + '"><span class="t5ti" style="background:' + ucol(v.who) + '">' + v.ico + '</span></span>' +
      '<div class="t5tc"><div class="t5tt"><b>' + esc(v.title) + '</b><small>' + [esc(x.Waktu.substr(11, 5)), v.cat && v.cat !== v.title ? '<i>' + esc(v.cat) + '</i>' : '', sub ? esc(sub) : ''].filter(Boolean).join(' · ') + (x.Status !== 'Aktif' ? ' · dibatalkan' : '') + (x._pending ? ' · menunggu' : '') + '</small></div>' +
      '<div class="t5ta ' + sg + '">' + (v.sign > 0 ? '+' : v.sign < 0 ? '−' : '') + nf(x.Jumlah) + '<small>' + esc(x.Dompet || '') + '</small></div></div></div>';
  }
  function listHTML(L) {
    if (!L.length) { var f = T.q || nflt() || T.types.length; return '<div class="t5em">' + IC.rp.replace('<svg', '<svg width="34" height="34"') + '<b>Belum ada transaksi di ' + MON[T.m] + '</b><small>' + (f ? 'Coba ubah atau hapus filter.' : 'Mulai catat, atau lihat bulan sebelumnya.') + '</small><div class="eb"><button class="t5bt" data-t5="prev">Lihat ' + MON[(T.m + 11) % 12] + '</button><button class="t5bt p" data-t5="catat">Catat sekarang</button></div></div>'; }
    var h = '', last = '';
    L.forEach(function (x, i) {
      var d = x.Waktu.substr(0, 10);
      if (d !== last) { last = d; var s = sums(L.filter(function (y) { return y.Waktu.substr(0, 10) === d; })); h += '<div class="t5dh" data-d="' + d + '"><span>' + esc(fdate(d)) + '</span><span>' + (s.i ? '<b class="in">+' + nf(s.i) + '</b>' : '') + (s.o ? '<b class="out">−' + nf(s.o) + '</b>' : '') + '</span></div>'; }
      h += row(x, !L[i - 1] || L[i - 1].Waktu.substr(0, 10) !== d, !L[i + 1] || L[i + 1].Waktu.substr(0, 10) !== d);
    });
    return h;
  }
  function pihakBan() {
    if (T.pihak.length !== 1 || !X.x42 || !X.x42.person) return '';
    var n = T.pihak[0], sub = '';
    try { var D = X.debtPeople(X.fObj(S.owner)), p = D.people.filter(function (q) { return q.nama === n; })[0]; if (p) sub = p.tu > 0 ? 'Utang ke ' + n + ' · sisa <b>' + esc(C.fmtRp(p.tu)) + '</b>' : p.tp > 0 ? 'Piutang ' + n + ' · sisa <b>' + esc(C.fmtRp(p.tp)) + '</b>' : ''; } catch (e) {}
    return '<button class="t5pb" data-t5="pihakgo" data-v="' + esc(n) + '"><span>' + (sub || 'Riwayat ' + esc(n)) + '</span><b>Buka riwayat ›</b></button>';
  }
  function mshort() { return T.dr ? drLabel(T.dr) : MS[T.m] + ' ' + T.y; }
  function sumA() { var s = sums(rows(true)), net = s.i - s.o; return '<div class="t5big">' + (net >= 0 ? '+' : '−') + 'Rp ' + nf(Math.abs(net)) + '</div>'; }
  function sumB() { var s = sums(rows(true)); return '<div class="t5sub"><div><small><i class="gi"></i>Total masuk</small><b>Rp ' + nf(s.i) + '</b></div><div><small><i class="go"></i>Total keluar</small><b>Rp ' + nf(s.o) + '</b></div></div>'; }
  function sumHTML() { return sumA(); }
  function coverRec() { try { return (X.rc.list('tampilan') || []).filter(function (r) { return r.jenis === 'txcover' && r.img; })[0] || null; } catch (e) { return null; } }
  var CAMI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  var TI = {
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
    'in': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7 7 17M15 17H7V9"/></svg>',
    trf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-3-3M20 16H6l3 3"/></svg>',
    piu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 13V3M8 7l4-4 4 4"/><path d="M4 15h3l2 3h6l2-3h3v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/></svg>',
    ut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v10M8 9l4 4 4-4"/><path d="M4 15h3l2 3h6l2-3h3v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/></svg>',
    other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>'
  };
  /* v5.2.9: baris gaya nota */
  function rowR(x) {
    var v = vw(x), k = kindOf(x), sg = v.sign > 0 ? '+' : v.sign < 0 ? '−' : '', ac = x.Dompet || '';
    var meta = [x.Waktu.substr(11, 5), v.cat && v.cat !== v.title ? v.cat : '', x.Jenis === 'Transfer' ? '' : ac, x.Pihak && x.Jenis === 'Utang/Piutang' ? '' : ''].filter(Boolean);
    return '<div class="t5r t5rr k-' + k + (x.Status !== 'Aktif' ? ' void' : '') + '" data-act="tx-open" data-t5="row" data-id="' + esc(x.ID) + '"><span class="t5ri">' + (TI[k] || TI.other) + '</span><span class="t5rt"><b>' + esc(v.title) + '</b><small>' + esc(meta.join(' · ')) + (x.Status !== 'Aktif' ? ' · dibatalkan' : '') + (x._pending ? ' · menunggu' : '') + '</small></span><span class="t5ra">' + sg + 'Rp ' + nf(x.Jumlah) + '</span></div>';
  }
  function listR(L) {
    if (!L.length) { var f = nflt() || T.types.length; return '<div class="t5em">' + IC.rp.replace('<svg', '<svg width="34" height="34"') + '<b>' + (f ? 'Tidak ada transaksi untuk pilihan ini' : 'Belum ada transaksi di ' + MON[T.m]) + '</b><small>' + (f ? 'Coba ubah toggle atau filter.' : 'Mulai catat, atau lihat bulan sebelumnya.') + '</small><div class="eb">' + (f ? '<button class="t5bt" data-t5="clr">Hapus semua pilihan</button>' : '<button class="t5bt" data-t5="prev">Lihat ' + MON[(T.m + 11) % 12] + '</button><button class="t5bt p" data-t5="catat">Catat sekarang</button>') + '</div></div>'; }
    var h = '', last = '', tot = 0;
    L.forEach(function (x) {
      var d = x.Waktu.substr(0, 10);
      if (d !== last) { last = d; var s = sums(L.filter(function (y) { return y.Waktu.substr(0, 10) === d; })), n = s.i - s.o; h += '<div class="t5dh" data-d="' + d + '"><span>' + esc(fdate(d)).toUpperCase() + '</span><span>' + (n > 0 ? '+' : n < 0 ? '−' : '') + 'Rp ' + nf(Math.abs(n)) + '</span></div>'; }
      h += rowR(x);
    });
    var s2 = sums(L), nt = s2.i - s2.o;
    h += '<div class="t5tot"><span>TOTAL ' + L.length + ' TRX</span><b>' + (nt > 0 ? '+' : nt < 0 ? '−' : '') + 'Rp ' + nf(Math.abs(nt)) + '</b></div><div class="t5bc"></div><div class="t5ty2">TERIMA KASIH SUDAH MENCATAT</div>';
    return h;
  }
  function flabel0(k, v) { if (k === 'types') return KN.filter(function (t) { return t[0] === v; })[0][1]; return k === 'cats' || k === 'subs' ? dn(v) : k === 'tags' ? '#' + v : v; }
  function afc() {
    var h = T.dr ? '<button class="t5fc" data-t5="frm2" data-k="dr">' + esc(drLabel(T.dr)) + ' ✕</button>' : '';
    if (T.own !== 'all') h += '<button class="t5fc" data-t5="frm2" data-k="own" data-v="' + esc(T.own) + '">' + esc(T.own) + ' ✕</button>';
    ['types', 'cats', 'subs', 'accs', 'pihak', 'tags'].forEach(function (k) { T[k].forEach(function (v) { h += '<button class="t5fc" data-t5="frm2" data-k="' + k + '" data-v="' + esc(v) + '">' + esc(flabel0(k, v)) + ' ✕</button>'; }); });
    if (T.vd) h += '<button class="t5fc" data-t5="frm2" data-k="vd">Termasuk dibatalkan ✕</button>';
    return h;
  }
  function mini() { var s = sums(rows(true)), net = s.i - s.o; return (net >= 0 ? '+' : '−') + 'Rp ' + nf(Math.abs(net)); }
  function rsub(L) { return L.length + ' transaksi' + (T.types.length ? ' · ' + KN.filter(function (k) { return T.types.indexOf(k[0]) >= 0; }).map(function (k) { return k[1]; }).join(', ') : ''); }
  function body() { return pihakBan() + listR(rows()); }
  var SHI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  var FXI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>';
  function fxHTML() { var c = coverRec() || {}; var d = c.dim == null ? 40 : c.dim, b = c.blur || 0; return '<h3>Atur foto kartu</h3><div class="m-sub">Biar angka tetap terbaca di atas foto.</div><div class="x-fld"><label>Gelap · <span id="t5fxd">' + d + '</span>%</label><input type="range" min="0" max="80" value="' + d + '" data-t5fx="dim" class="x-rng"></div><div class="x-fld"><label>Blur · <span id="t5fxb">' + b + '</span></label><input type="range" min="0" max="12" value="' + b + '" data-t5fx="blur" class="x-rng"></div><button class="x-b1" data-t5fxok="1" style="width:100%;margin-top:6px">Selesai</button>'; }
  function tyHTML() { return KN.map(function (t) { return '<button class="t5c k-' + t[0] + (T.types.indexOf(t[0]) >= 0 ? ' on' : '') + '" data-t5="type" data-v="' + t[0] + '" aria-pressed="' + (T.types.indexOf(t[0]) >= 0) + '"><i>' + TI[t[0]] + '</i><span>' + t[1] + '</span></button>'; }).join(''); }
  function view() {
    var L = rows();
    T.exp = false; var cv = null, nf2 = nflt();
    return '<div class="t5 v52 v58' + (T.dir ? ' ' + T.dir : '') + '" id="t5"><div class="t5top"><div class="t5tkt' + (cv ? ' hasbg' : '') + '" id="t5tkt"' + (cv ? ' style="--dim:' + ((cv.dim == null ? 40 : cv.dim) / 100) + ';--bl:' + (cv.blur || 0) + 'px"' : '') + '>' + (cv ? '<div class="t5bg"><i style="background-image:url(' + esc(cv.img) + ')"></i></div>' : '') + '<div class="t5pa"><div class="t5cv' + (cv ? ' hb' : '') + '">' +
      '<div class="t5ct"><span class="t5nl">NET TRANSAKSI</span><span class="t5cbs"><button class="t5flb' + (nf2 ? ' on' : '') + '" data-t5="flt" aria-label="Filter">' + IC.fl + (nf2 ? '<i>' + nf2 + '</i>' : '') + '</button><button class="t5shs" data-t5="shl" aria-label="Bagikan lembar sebagai PNG">' + SHI + '</button></span></div>' +
      '<div class="t5cb"><div class="t5sm" id="t5sm">' + sumA() + '</div><div class="t5mn"><button class="t5ib" data-t5="prev" aria-label="Bulan sebelumnya">' + IC.ch + '</button><button class="t5ml" data-t5="' + (T.dr ? 'flt' : 'mpick') + '">' + esc(mshort()) + '</button><button class="t5ib" data-t5="next" aria-label="Bulan berikutnya"' + (cur() && !T.dr ? ' disabled' : '') + '>' + IC.cr + '</button></div></div><input type="file" accept="image/*" id="t5cvf" hidden></div></div>' +
      '<div class="t5pb2" id="t5sb">' + sumB() + '</div></div></div>' +
      '<div class="t5sheet" id="t5sheet"><div class="t5pp"><div class="t5grab" id="t5grab"><div class="t5rh">NOTA TRANSAKSI<b id="t5rt">' + esc(drLabel(T.dr)) + '</b><span id="t5rs">' + esc(rsub(L)) + '</span><em id="t5mn">' + mini() + '</em></div><button class="t5rl" data-t5="roll" aria-label="Tampilkan ringkasan">↑</button><div class="t5dsh"></div></div>' +
      '<div class="t5afc" id="t5afc">' + afc() + '</div><div class="t5lst" id="t5l">' + pihakBan() + listR(L) + '</div></div></div></div>';
  }
  function title() {
    return '<div class="t5h"><h1 class="m-pt">' + esc(X.t('nav.tx')) + '</h1><div class="t5i"><button class="t5ib" data-t5="cal" aria-label="Kalender">' + IC.cl + '</button></div></div>';
  }
  function upd() {
    var L = rows(), l = document.getElementById('t5l'); if (l) l.innerHTML = pihakBan() + listR(L);
    var m = document.getElementById('t5sm'); if (m) m.innerHTML = sumA(); var sb0 = document.getElementById('t5sb'); if (sb0) sb0.innerHTML = sumB(); var fb = document.querySelector('.t5flb'); if (fb) { var nn = nflt(); fb.classList.toggle('on', !!nn); fb.innerHTML = IC.fl + (nn ? '<i>' + nn + '</i>' : ''); }
    var mn = document.getElementById('t5mn'); if (mn) mn.textContent = mini(); var rs = document.getElementById('t5rs'); if (rs) rs.textContent = rsub(L); var rt = document.getElementById('t5rt'); if (rt) rt.textContent = drLabel(T.dr); var ml = document.querySelector('.t5.v52 .t5ml'); if (ml) { ml.textContent = mshort(); ml.dataset.t5 = T.dr ? 'flt' : 'mpick'; } var nx = document.querySelector('.t5.v52 [data-t5="next"]'); if (nx) nx.disabled = cur() && !T.dr; var a = document.getElementById('t5afc'); if (a) a.innerHTML = afc();
    sync(); lay();
  }
  /* ---------- v5.2.9: lembar nota bisa ditarik (menutup toggle saja); hanya daftar yang menggulir ---------- */
  function lay() {
    var sh = document.getElementById('t5sheet'), tk = document.getElementById('t5tkt'); if (!sh || !tk) return;
    var r = tk.getBoundingClientRect(), th = document.querySelector('.t5h'); T.tc = T.te = Math.round(r.bottom - 6); var sp = function (k, v) { sh.style.setProperty(k, v, 'important'); }; sp('left', Math.round(r.left + 14) + 'px'); sp('right', 'auto'); sp('width', Math.round(r.width - 28) + 'px'); sp('transform', 'none'); T.exp = false; sh.style.top = T.tc + 'px'; sh.classList.remove('exp');
  }
  function setGone(g) { var t = document.getElementById('t5'); if (!t || t.classList.contains('gone') === g) return; t.classList.toggle('gone', g); lay(); }
  document.addEventListener('scroll', function (e) { var l = e.target; return; if (!l || l.id !== 't5l') return; var t = document.getElementById('t5'); if (!t) return; var g = t.classList.contains('gone'); if (!g && l.scrollTop > 36) setGone(true); else if (g && l.scrollTop <= 0) setGone(false); }, true);
  function setExp() { T.exp = false; lay(); }
  window.addEventListener('resize', function () { if (S.tab === 'transaksi' && !S.page) lay(); });
  /* ---------- v5.2.9: bagikan lembar (sesuai toggle + filter) sebagai PNG ---------- */
  function shareList() {
    if (!X.nota || !X.nota.render) return; var L = rows(), N = X.nota, W = N.W, PAD = N.PAD;
    var theme = document.documentElement.getAttribute('data-theme') || 'navy', cols = {navy: ['#34495f', '#1c2937'], rose: ['#8c1d40', '#5c1229'], mono: ['#2b2b2b', '#0e0e0e']}[theme] || ['#34495f', '#1c2937'];
    var CC = {out: '#b5452f', 'in': '#2f7a58', trf: '#2a62b0', piu: '#8a6a2f', ut: '#7c4d96', other: '#555'};
    var fl = KN.filter(function (k) { return T.types.indexOf(k[0]) >= 0; }).map(function (k) { return k[1]; });
    if (T.own !== 'all') fl.push(T.own); ['cats', 'subs', 'accs', 'pihak', 'tags'].forEach(function (k) { T[k].forEach(function (v) { fl.push(flabel0(k, v)); }); });
    var spec = {band: {title: 'NOTA TRANSAKSI', sub: drLabel(T.dr) + ' · ' + L.length + ' transaksi', c1: cols[0], c2: cols[1]}, footer: 'Dibuat dengan Do it · ' + C.fmtTgl(C.todayLocal()), ops: function (p) {
      if (fl.length) { p.font(400, 10.5); var ln = p.wrap('Filter: ' + fl.join(', '), W - 2 * PAD); ln.forEach(function (t) { p.y += 15; p.text(t, PAD, p.y, {color: '#7a7f87'}); }); p.y += 4; }
      var last = '';
      L.forEach(function (x) {
        var d = x.Waktu.substr(0, 10), v = vw(x), k = kindOf(x);
        if (d !== last) { last = d; var s = sums(L.filter(function (y) { return y.Waktu.substr(0, 10) === d; })), n = s.i - s.o; p.y += 22; p.font(700, 10); p.text(fdate(d).toUpperCase(), PAD, p.y, {color: '#7a7f87'}); p.text((n > 0 ? '+' : n < 0 ? '−' : '') + 'Rp ' + nf(Math.abs(n)), W - PAD, p.y, {align: 'right', color: '#7a7f87'}); p.y += 6; if (!p.dry) { p.c.save(); p.c.strokeStyle = '#ddd6ce'; p.c.setLineDash([4, 3]); p.c.beginPath(); p.c.moveTo(PAD, p.y); p.c.lineTo(W - PAD, p.y); p.c.stroke(); p.c.restore(); } }
        p.font(600, 12); var t = v.title; while (t.length > 3 && p.c.measureText(t).width > W - 2 * PAD - 110) t = t.slice(0, -2); if (t !== v.title) t += '…';
        p.y += 20; p.text(t, PAD, p.y); p.font(700, 12); p.text((v.sign > 0 ? '+' : v.sign < 0 ? '−' : '') + 'Rp ' + nf(x.Jumlah), W - PAD, p.y, {align: 'right', color: CC[k]});
        p.font(400, 10); p.y += 14; p.text([x.Waktu.substr(11, 5), v.cat && v.cat !== v.title ? v.cat : '', x.Jenis === 'Transfer' ? '' : (x.Dompet || '')].filter(Boolean).join(' · '), PAD, p.y, {color: '#7a7f87'});
      });
      p.dash(); var s2 = sums(L), nt = s2.i - s2.o; p.kv('Total masuk', 'Rp ' + nf(s2.i)); p.kv('Total keluar', 'Rp ' + nf(s2.o)); p.kv('Net', (nt >= 0 ? '+' : '−') + 'Rp ' + nf(Math.abs(nt)), {size: 13, bold: true, color: cols[0]});
      if (N.bars) N.bars(p, 'TRX-' + T.y + p2(T.m + 1) + '-' + L.length);
    }};
    (N.fonts ? N.fonts() : Promise.resolve()).then(function () { N.share(N.render(spec), 'Nota transaksi ' + MON[T.m] + ' ' + T.y, 'Nota transaksi'); });
  }
  function rerender() { X.render(); }

  /* ---------- shadow: bar bawah, sheet, toast ---------- */
  function ensure() {
    if (SH) return;
    var h = document.createElement('div'); h.id = 't5h'; h.style.cssText = 'position:fixed;inset:0;z-index:55;pointer-events:none;color:var(--ink)'; SH = h.attachShadow({mode: 'open'});
    SH.innerHTML = '<link rel="stylesheet" href="v405t.css?v=5.8.12"><div id="t5f"><div class="sbx">' + IC.sr + '<input id="t5q" placeholder="Cari transaksi…" autocomplete="off"><button class="xq" id="t5x" aria-label="Hapus">' + IC.x + '</button></div><button class="fb" id="t5fb" data-t5="flt" aria-label="Filter">' + IC.fl + '<i></i></button></div><div id="t5sc" data-t5="shx"></div><div id="t5s"></div><div id="t5t"></div>';
    document.body.appendChild(h);
    SH.addEventListener('click', onClick);
    SH.addEventListener('change', function (e) { var t = e.target; if (!t || (t.id !== 't5df' && t.id !== 't5dt') || !T.fdr) return; if (t.id === 't5df') T.fdr.f = t.value; else T.fdr.t = t.value; if (T.fdr.f && T.fdr.t && T.fdr.f > T.fdr.t) { var z = T.fdr.f; T.fdr.f = T.fdr.t; T.fdr.t = z; } T.dr = {m: 'rg', f: T.fdr.f, t: T.fdr.t}; var b = $s('t5fap'); if (b) b.textContent = fapply(); var sm = SH.querySelector('.t5fx .t5fl small'); if (sm) sm.textContent = drLabel(T.dr); });
    SH.addEventListener('input', function (e) { var t = e.target; if (t && t.dataset && t.dataset.fk) { FQ[t.dataset.fk] = t.value; var g0 = $s('t5sg-' + t.dataset.fk); if (g0) g0.innerHTML = fchk(t.dataset.fk); return; } if (!t || !t.id) return; if (t.id === 't5fqm') { T.q = t.value; T.fq = t.value; var g1 = $s('t5fs'); if (g1) g1.innerHTML = fsug(); var b1 = $s('t5fap'); if (b1) b1.textContent = fapply(); var x1 = SH.querySelector('[data-t5=fqx]'); if (x1) x1.style.display = T.q ? 'grid' : 'none'; var q1 = $s('t5q'); if (q1) q1.value = T.q; upd(); return; } if (t.id === 't5fq') { T.fq = t.value; var g = $s('t5fs'); if (g) g.innerHTML = fsug(); } else if (t.id === 't5fq2') { T.fpq = t.value; var l = $s('t5pl'); if (l) l.innerHTML = fpick(T.fv); } });
    var q = SH.getElementById('t5q'); q.addEventListener('blur', function () { setTimeout(function () { if (!T.q && T.so && SH.activeElement !== q) { T.so = false; sync(); } }, 200); });
    q.addEventListener('input', function () { T.q = q.value; SH.getElementById('t5x').style.display = T.q ? 'grid' : 'none'; upd(); });
  }
  function $s(id) { return SH && SH.getElementById(id); }
  function sheet(h) { ensure(); $s('t5s').innerHTML = '<div class="gr"></div>' + h; $s('t5s').classList.add('on'); $s('t5sc').classList.add('on'); T.sheet = 1; sync(); }
  function shx() { if (!SH) return; $s('t5s').classList.remove('on'); $s('t5sc').classList.remove('on'); T.sheet = null; sync(); }
  function toast(t) { ensure(); var e = $s('t5t'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 2600); }
  function sync() {
    ensure(); var on = S.tab === 'transaksi' && !S.page && isMob(), f = $s('t5f');
    f.classList.toggle('on', on && !!(T.so || T.q)); f.classList.toggle('fd', !!(psOn() || T.sheet || T.ext));
    var n = nflt(), fb = $s('t5fb'); fb.classList.toggle('on', !!n); var i = fb.querySelector('i'); i.textContent = n || ''; i.style.display = n ? 'block' : 'none';
    var hb = document.querySelector('.m-tr [data-t5="flt"], .t5i [data-t5="flt"]'); if (hb) { hb.classList.toggle('on', !!n); var hi = hb.querySelector('i'); if (n && !hi) { hi = document.createElement('i'); hb.appendChild(hi); } if (hi) { if (n) hi.textContent = n; else hi.remove(); } }
    var q = $s('t5q'); if (q.value !== T.q) q.value = T.q; $s('t5x').style.display = T.q ? 'grid' : 'none';
    if (X.m4away) X.m4away();
  }
  function psOn() { return !!(X.pilih && X.pilih.isOn()); }
  function hold() { return !!(S.tab === 'transaksi' && !S.page && (psOn() || T.sheet)); }

  /* ---------- sheet isi ---------- */
  function tk(t, c) { return '<span class="t5tkt' + (c ? ' ' + c : '') + '">' + esc(t) + '</span>'; }
  /* rincian: kotak-kotak baca-saja dengan urutan & label yang sama dengan form Catat (v4.2.2+) */
  function hasRepay(id) { return Object.keys(S.tx).some(function (k) { var r = S.tx[k]; return r.Referensi === id && r.Status === 'Aktif' && C.isRepay(r); }); }
  function notaSpec(x) {
    var v = vw(x), D = new Date(x.Waktu.substr(0, 10) + 'T00:00'), j = x.Jenis, sj = x.SubJenis, inc = j === 'Income' || sj === 'Pinjam' || sj === 'Terima pelunasan';
    var color = j === 'Expense' ? '#b5452f' : j === 'Income' ? '#2f7a58' : j === 'Transfer' ? '#2a62b0' : '#8a6a2f';
    var cat = x.Kategori ? dn(x.Kategori) + (x.SubKategori && dn(x.SubKategori) !== dn(x.Kategori) ? ' › ' + dn(x.SubKategori) : '') : '';
    var tg = String(x.Tag || '').split(/[\s,]+/).filter(Boolean).map(function (t) { return '#' + t.replace(/^#/, ''); }).join(' ');
    var rows = [['Kode', x.ID], ['Tanggal & waktu', DAY[D.getDay()] + ', ' + D.getDate() + ' ' + MS[D.getMonth()] + ' ' + D.getFullYear() + ' · ' + x.Waktu.substr(11, 5)]], tl = 'Total', tv = C.fmtRp(+x.Jumlah);
    function add(l, val) { if (val) rows.push([l, String(val)]); }
    if (j === 'Expense') { add('Kategori', cat); add('Dibayar dari', x.Dompet); add('Toko', x.Toko); add('Lokasi', x.Lokasi); tl = 'Total transaksi'; }
    else if (j === 'Income') { add('Kategori', cat); add('Masuk ke', x.Dompet); add('Dari', x.Toko); tl = 'Total diterima'; }
    else if (j === 'Transfer') { add('Dari akun', x.Dompet); add('Ke akun', x.DompetTujuan); if (+x.BiayaAdmin) add('Biaya admin', C.fmtRp(+x.BiayaAdmin)); tl = 'Total keluar dari ' + (x.Dompet || ''); tv = C.fmtRp((+x.Jumlah) + (+x.BiayaAdmin || 0)); }
    else if (j === 'Utang/Piutang') {
      var ref = x.Referensi && S.tx[x.Referensi] ? S.tx[x.Referensi] : null;
      add('Jenis', sj); add('Pihak', x.Pihak); add(inc ? 'Masuk ke' : 'Dari akun', x.Dompet); if (ref) add('Pelunasan untuk', C.fmtTgl(ref.Waktu.substr(0, 10)) + ' · ' + C.fmtRp(+ref.Jumlah)); if (x.JatuhTempo) add('Jatuh tempo', C.fmtTgl(x.JatuhTempo));
      tl = sj === 'Beri pinjaman' ? 'Total dipinjamkan' : sj === 'Pinjam' ? 'Total dipinjam' : sj === 'Terima pelunasan' ? 'Total pelunasan diterima' : sj === 'Bayar utang' ? 'Total dibayar' : 'Total';
    } else add('Akun', x.Dompet || x.Pihak);
    add('Catatan', x.Catatan); add('Tag', tg);
    var jl = {Expense: 'Pengeluaran', Income: 'Pemasukan', Transfer: 'Transfer', 'Utang/Piutang': sj || 'Utang / Piutang'}[j] || j;
    return {ty: jl + (x.Status !== 'Aktif' ? ' · dibatalkan' : ''), title: v.title, amount: (v.sign > 0 ? '+' : v.sign < 0 ? '−' : '') + C.fmtRp(+x.Jumlah), color: color, idline: 'Dicatat oleh ' + v.who, code: x.ID, who: v.who, rows: rows, tl: tl, tv: tv};
  }
  X.notaSpec = notaSpec;
  function openDetail(id) {
    var x = S.tx[id]; if (!x) return;
    if (x._error && X.A && X.A._tx0) { X.A._tx0({dataset: {id: id}}); return; }
    var v = vw(x), D = new Date(x.Waktu.substr(0, 10) + 'T00:00'), j = x.Jenis, sj = x.SubJenis, inc = j === 'Income' || sj === 'Pinjam' || sj === 'Terima pelunasan';
    function bx(l, val, cls) { return val ? '<div class="t5fd"><div class="cx">' + esc(l) + '</div><div class="t5bx' + (cls ? ' ' + cls : '') + '"><div class="v">' + esc(val) + '</div></div></div>' : ''; }
    var amtL = j === 'Expense' ? 'Jumlah keluar' : j === 'Income' ? 'Jumlah masuk' : j === 'Transfer' ? 'Jumlah dipindah' : 'Jumlah';
    var cat = x.Kategori ? dn(x.Kategori) + (x.SubKategori && dn(x.SubKategori) !== dn(x.Kategori) ? ' › ' + dn(x.SubKategori) : '') : '';
    var tg = String(x.Tag || '').split(/[\s,]+/).filter(Boolean).map(function (t) { return '#' + t.replace(/^#/, ''); }).join(' ');
    var tgl = bx('Tanggal', DAY[D.getDay()] + ', ' + D.getDate() + ' ' + MS[D.getMonth()] + ' ' + D.getFullYear()) + bx('Jam', t12(x.Waktu.substr(11, 5)));
    var ac = bx(inc ? 'Masuk ke' : 'Dibayar dari', x.Dompet), h = bx(amtL, (v.sign > 0 ? '+' : v.sign < 0 ? '−' : '') + C.fmtRp(+x.Jumlah), 'hero ' + (v.sign > 0 ? 'hi' : v.sign < 0 ? 'ho' : ''));
    if (j === 'Expense') h += bx('Beli apa', x.Barang) + bx('Di toko mana', x.Toko) + bx('Lokasi', x.Lokasi) + bx('Kategori', cat) + ac + tgl;
    else if (j === 'Income') h += bx('Dari mana', x.Toko) + bx('Kategori pendapatan', cat) + ac + tgl;
    else if (j === 'Transfer') h += bx('Dari akun', x.Dompet) + bx('Ke akun', x.DompetTujuan) + bx('Biaya admin', +x.BiayaAdmin ? C.fmtRp(+x.BiayaAdmin) : '') + tgl;
    else if (j === 'Utang/Piutang') {
      var ref = x.Referensi && S.tx[x.Referensi] ? S.tx[x.Referensi] : null;
      h += bx('Jenis catatan', sj) + bx('Dengan siapa', x.Pihak) + ac + (ref ? bx('Pelunasan untuk', C.fmtTgl(ref.Waktu.substr(0, 10)) + ' · ' + C.fmtRp(+ref.Jumlah)) : '') + tgl + bx('Jatuh tempo', x.JatuhTempo ? C.fmtTgl(x.JatuhTempo) : '');
    } else h += bx('Akun', x.Dompet || x.Pihak) + tgl;
    h += bx('Catatan', x.Catatan) + bx('Tag', tg);
    var loan = '', blocked = false;
    if (C.loanKind && C.loanKind(x)) {
      var reps = Object.keys(S.tx).map(function (k) { return S.tx[k]; }).filter(function (r) { return r.Referensi === x.ID && r.Status === 'Aktif' && C.isRepay(r); }).sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
      blocked = reps.length > 0; var left = +x.Jumlah - reps.reduce(function (a, r) { return a + (+r.Jumlah); }, 0);
      loan = '<div class="t5fd"><div class="cx">Pelunasan</div><div class="t5bx col"><div class="rw"><span>Sisa</span><b>' + esc(C.fmtRp(left)) + '</b></div>' + (reps.length ? reps.map(function (r) { return '<div class="rw"><span>' + esc(C.fmtTgl(r.Waktu.substr(0, 10))) + '</span><b>' + esc(C.fmtRp(+r.Jumlah)) + '</b></div>'; }).join('') : '<div class="rw"><span>Belum ada pelunasan</span></div>') + '</div></div>';
    }
    var jl = {Expense: 'Pengeluaran', Income: 'Pendapatan', Transfer: 'Transfer', 'Utang/Piutang': sj || 'Utang / Piutang'}[j] || j, act = x.Status === 'Aktif' && !x._pendingBatal;
    var st = (x.Status !== 'Aktif' ? ' · dibatalkan' : '') + (x._pending ? ' · menunggu sinkron' : '');
    var jr = '', lines = []; try { lines = C.deriveLines(x, S.M, j === 'Transfer' && !S.tx[x.ID + '-F']); } catch (e) {}
    jr = '<details class="t5jr"><summary>Detail akuntansi</summary>' + (lines.length ? '<div class="t5bx col">' + lines.map(function (l) { var nm = dn(S.M.akun[l.kode] ? S.M.akun[l.kode].Nama : l.kode); return '<div class="rw' + (l.debit ? '' : ' k') + '"><span>' + esc(nm) + '</span><b>' + esc(C.fmtNum(l.debit || l.kredit)) + '</b></div>'; }).join('') + '</div>' : '') +
      '<div class="t5bx col">' + [['Pemilik akun', x.PemilikDompet], ['Mengoreksi', x.Mengoreksi], ['ID', x.ID]].filter(function (r) { return r[1]; }).map(function (r) { return '<div class="rw"><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div></details>';
    var can = j !== 'Saldo awal' && act && !blocked;
    var ns = notaSpec(x), shIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>';
    var DK = document.documentElement.getAttribute('data-dark') === '1', ncD = {'#b5452f': '#f19b86', '#2f7a58': '#7fd3a8', '#2a62b0': '#8db6f0', '#8a6a2f': '#e2c27a'};
    var tkt = '<div class="t5rc" style="--nc:' + (DK ? ncD[ns.color] || ns.color : ns.color) + '"><button class="t5shi" data-t5="share" data-id="' + esc(id) + '" aria-label="Bagikan nota">' + shIc + '</button><div class="ok">● ' + esc(ns.ty) + '</div><h5>' + esc(ns.title) + '</h5><div class="amt">' + esc(ns.amount) + '</div><div class="idl">' + esc(ns.idline) + '</div><div class="dsh"></div>' +
      ns.rows.map(function (r) { return '<div class="kv"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '<div class="dsh"></div><div class="kv tt"><span>' + esc(ns.tl) + '</span><b>' + esc(ns.tv) + '</b></div><div class="t5bcx"></div><div class="t5code">' + esc(x.ID) + '</div></div>';
    sheet(tkt + loan + (blocked && act ? '<div class="t5nt">' + esc(X.t ? X.t('d.blocked') : 'Pinjaman ini sudah punya pelunasan. Batalkan pelunasannya dulu.') + '</div>' : '') +
      jr +
      '<div class="t5ac">' + (can ? '<button class="t5bt p" data-t5="edit" data-id="' + esc(id) + '">Ubah</button>' : '') + (j !== 'Saldo awal' ? '<button class="t5bt" data-t5="dup" data-id="' + esc(id) + '">Duplikat</button>' : '') + (can ? '<button class="t5bt d" data-t5="void" data-id="' + esc(id) + '">Batalkan</button>' : '') + '</div>');
  }
  function openCal() {
    var first = new Date(T.y, T.m, 1), nd = new Date(T.y, T.m + 1, 0).getDate(), off = (first.getDay() + 6) % 7, by = {}, td = C.todayLocal();
    rows().filter(function (x) { return x.Status === 'Aktif'; }).forEach(function (x) { var k = +x.Waktu.substr(8, 2), s = vw(x).sign, e = by[k] || (by[k] = {i: 0, o: 0, n: 0}); e.n++; if (s > 0) e.i++; else if (s < 0) e.o++; });
    var c = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (d) { return '<b class="cwd">' + d + '</b>'; }).join(''), i;
    for (i = 0; i < off; i++) c += '<span></span>';
    for (i = 1; i <= nd; i++) { var e = by[i], ds = ymKey() + '-' + p2(i); c += '<button class="cd' + (e ? ' has' : '') + (ds === td ? ' now' : '') + '" ' + (e ? 'data-t5="calgo" data-v="' + ds + '"' : 'disabled') + '>' + i + (e && e.n > 1 ? '<em class="cn">' + e.n + '</em>' : '') + '<span class="dots">' + (e && e.o ? '<i class="o"></i>' : '') + (e && e.i ? '<i class="n"></i>' : '') + '</span></button>'; }
    sheet('<h4>' + MON[T.m] + ' ' + T.y + '<span class="cleg"><i class="o"></i>Keluar <i class="n"></i>Masuk</span></h4><div class="cg7">' + c + '</div><small class="chint">Angka di pojok = jumlah transaksi (muncul bila lebih dari 1). Ketuk tanggal untuk lompat.</small>');
  }
  function openMonths() {
    var cm = +now0.substr(5, 2) - 1, cy = +now0.substr(0, 4);
    sheet('<h4><button class="tx2" data-t5="yp">‹</button>' + T.y + '<button class="tx2" data-t5="yn"' + (T.y >= cy ? ' disabled style="opacity:.3"' : '') + '>›</button></h4><div class="mg">' + MON.map(function (m, i) { var dis = T.y > cy || (T.y === cy && i > cm); return '<button class="ch' + (i === T.m ? ' on' : '') + '" ' + (dis ? 'disabled style="opacity:.35"' : '') + ' data-t5="mset" data-v="' + i + '">' + m.slice(0, 3) + '</button>'; }).join('') + '</div>');
  }
  /* ---------- filter v4.9.1: kolom cari + chip, baris ringkas, pemilih per grup ---------- */
  var FK = {own: 'Pencatat', types: 'Jenis transaksi', cats: 'Kategori', subs: 'Subkategori', accs: 'Akun', pihak: 'Pihak', tags: 'Tag'}, FQ = {};
  function prune() { var ok = fdata().subs.map(function (o) { return o.v; }); T.subs = T.subs.filter(function (v) { return ok.indexOf(v) >= 0; }); }
  function fdata() {
    var cs = {}, ac = {}, tg = {}, ph = {}, sb = {}, sbc = {};
    Object.keys(S.tx).forEach(function (k) {
      var x = S.tx[k]; if (x.Status !== 'Aktif') return;
      if (x.Kategori && (x.Jenis === 'Expense' || x.Jenis === 'Income')) { cs[x.Kategori] = (cs[x.Kategori] || 0) + 1; if (x.SubKategori) { sb[x.SubKategori] = (sb[x.SubKategori] || 0) + 1; (sbc[x.SubKategori] = sbc[x.SubKategori] || {})[x.Kategori] = 1; } }
      if (x.Dompet) ac[x.Dompet] = (ac[x.Dompet] || 0) + 1; if (x.DompetTujuan) ac[x.DompetTujuan] = (ac[x.DompetTujuan] || 0) + 1;
      if (x.Pihak && x.Jenis === 'Utang/Piutang') ph[x.Pihak] = (ph[x.Pihak] || 0) + 1;
      String(x.Tag || '').split(/[\s,]+/).forEach(function (t) { t = t.replace(/^#/, ''); if (t) tg[t] = (tg[t] || 0) + 1; });
    });
    S.M.dompetAktif.forEach(function (d) { if (ac[d.Nama] == null) ac[d.Nama] = 0; });
    function top(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a] || (a < b ? -1 : 1); }).map(function (n) { return {v: n, n: o[n]}; }); }
    var subs = top(sb).filter(function (o) { return !T.cats.length || T.cats.some(function (c) { return sbc[o.v][c]; }); });
    return {types: KN.map(function (t) { return {v: t[0], n: 0}; }), subs: subs, cats: top(cs), accs: top(ac), tags: top(tg), pihak: top(ph), own: users().map(function (u) { return {v: u, n: 0}; })};
  }
  function flabel(k, v) { if (k === 'types') return KN.filter(function (t) { return t[0] === v; })[0][1]; return k === 'cats' || k === 'subs' ? dn(v) : k === 'tags' ? '#' + v : v; }
  function fsel(k, v) { return k === 'own' ? T.own === v : T[k].indexOf(v) >= 0; }
  function ftoggle(k, v) { if (k === 'own') { T.own = T.own === v ? 'all' : v; return; } var i = T[k].indexOf(v); if (i >= 0) T[k].splice(i, 1); else T[k].push(v); }
  function fchips() {
    var h = '';
    if (T.own !== 'all') h += '<button class="ch on" data-t5="frm" data-k="own" data-v="' + esc(T.own) + '">' + esc(T.own) + ' ✕</button>';
    ['types', 'cats', 'accs', 'tags', 'pihak'].forEach(function (k) { T[k].forEach(function (v) { h += '<button class="ch on" data-t5="frm" data-k="' + k + '" data-v="' + esc(v) + '">' + esc(flabel(k, v)) + ' ✕</button>'; }); });
    return h ? '<div class="chs fac">' + h + '</div>' : '';
  }
  function fsug() {
    var D = fdata(), q = T.fq.trim().toLowerCase(), h = '';
    function chip(k, o) { return '<button class="ch" data-t5="fadd" data-k="' + k + '" data-v="' + esc(o.v) + '">' + esc(flabel(k, o.v)) + '</button>'; }
    if (q) {
      [['accs', 'Akun'], ['cats', 'Kategori'], ['tags', 'Tag'], ['pihak', 'Pihak'], ['own', 'Pencatat']].forEach(function (g) {
        var L = D[g[0]].filter(function (o) { return !fsel(g[0], o.v) && (flabel(g[0], o.v) + ' ' + o.v).toLowerCase().indexOf(q) >= 0; }).slice(0, 6);
        if (L.length) h += '<small class="l">' + g[1] + '</small><div class="chs">' + L.map(function (o) { return chip(g[0], o); }).join('') + '</div>';
      });
      return (h ? '<small class="l">Cocok dengan</small>' + h : '') + '<div class="t5stn" style="padding:0 2px 6px;font-size:12px;line-height:1.4">Mencari “' + esc(T.fq) + '” di barang, toko, dan catatan.</div>';
    }
    var sg = [];
    D.accs.slice(0, 2).forEach(function (o) { sg.push(['accs', o]); }); D.cats.slice(0, 2).forEach(function (o) { sg.push(['cats', o]); }); D.tags.slice(0, 1).forEach(function (o) { sg.push(['tags', o]); }); D.pihak.slice(0, 1).forEach(function (o) { sg.push(['pihak', o]); });
    sg = sg.filter(function (z) { return !fsel(z[0], z[1].v); });
    return sg.length ? '<div class="chs t5one">' + sg.map(function (z) { return chip(z[0], z[1]); }).join('') + '</div>' : '';
  }
  function fsum(k) { if (k === 'own') return T.own === 'all' ? 'Semua' : T.own; var a = T[k]; return !a.length ? 'Semua' : a.length === 1 ? flabel(k, a[0]) : flabel(k, a[0]) + ' +' + (a.length - 1); }
  function fapply() { return 'Tampilkan ' + rows().length + ' transaksi'; }
  function fpick(k) {
    var D = fdata(), q = T.fpq.trim().toLowerCase();
    return D[k].filter(function (o) { return !q || (flabel(k, o.v) + ' ' + o.v).toLowerCase().indexOf(q) >= 0; }).map(function (o) { var on = fsel(k, o.v); return '<button class="t5pr' + (on ? ' on' : '') + '" data-t5="fpick" data-k="' + k + '" data-v="' + esc(o.v) + '"><span>' + esc(flabel(k, o.v)) + '</span>' + (o.n ? '<small>' + o.n + '</small>' : '') + '<i>' + (on ? IC.ok : '') + '</i></button>'; }).join('') || '<div class="t5stn" style="padding:10px 2px">Tidak ada.</div>';
  }
  function openFilter() {
    if (T.fv !== 'main' && FK[T.fv]) {
      var k = T.fv;
      sheet('<h4><button class="tx2" data-t5="fback">‹ ' + FK[k] + '</button><button class="tx2" data-t5="fback">Selesai</button></h4><div class="sbx f2">' + IC.sr + '<input id="t5fq2" placeholder="Cari ' + FK[k].toLowerCase() + '…" autocomplete="off" value="' + esc(T.fpq) + '"></div><div class="t5pl" id="t5pl">' + fpick(k) + '</div><button class="t5bt p" style="width:100%" id="t5fap" data-t5="fapply">' + fapply() + '</button>');
      return;
    }
    if (true) {
      var FD = T.fdr || {m: T.dr ? T.dr.m : '', f: T.dr && T.dr.f ? T.dr.f : ymKey() + '-01', t: T.dr && T.dr.t ? T.dr.t : now0}, D0 = fdata();
      T.fq = T.q || '';
      var dq = '<div class="t5fx"><div class="t5fl"><b>Tanggal</b><small>' + (FD.m ? esc(drLabel(FD.m === 'rg' ? FD : {m: FD.m})) : 'Per bulan (' + MON[T.m] + ')') + '</small></div><div class="chs t5dq t5one">' + DQ.map(function (q) { return '<button class="ch' + (FD.m === q[0] ? ' on' : '') + '" data-t5="fdq" data-v="' + q[0] + '">' + q[1] + '</button>'; }).join('') + '</div>' +
        (FD.m === 'rg' ? '<div class="t5dr"><label>Dari<input type="date" id="t5df" value="' + esc(FD.f) + '"></label><label>Sampai<input type="date" id="t5dt" value="' + esc(FD.t) + '"></label></div>' : '') + '</div>';
      var own = D0.own.length > 1 ? '<div class="t5fx"><div class="t5fl"><b>' + FK.own + '</b></div><div class="chs"><button class="ch' + (T.own === 'all' ? ' on' : '') + '" data-t5="fo" data-v="all">Semua</button>' + D0.own.map(function (o) { return '<button class="ch' + (T.own === o.v ? ' on' : '') + '" data-t5="fo" data-v="' + esc(o.v) + '">' + esc(flabel('own', o.v)) + '</button>'; }).join('') + '</div></div>' : '';
      var tiles = (D0.own.length > 1 ? ['own'] : []).concat(['types', 'cats', 'subs', 'accs', 'pihak', 'tags']).map(function (k) { var n = k === 'own' ? (T.own !== 'all' ? 1 : 0) : T[k].length; return '<button class="t5fr' + (n ? ' on' : '') + '" data-t5="fpk" data-v="' + k + '"><span><small>' + FK[k] + '</small><b>' + esc(fsum(k)) + '</b></span><em>›</em></button>'; }).join('') + '<button class="t5fr' + (T.vd ? ' on' : '') + '" data-t5="fvd"><span><small>Dibatalkan</small><b>' + (T.vd ? 'Ditampilkan' : 'Disembunyikan') + '</b></span><em>' + (T.vd ? '✓' : '') + '</em></button>';
      sheet('<h4>Filter <button class="tx2" data-t5="freset">Atur ulang</button></h4><div class="sbx f2 t5fsb">' + IC.sr + '<input id="t5fqm" placeholder="Cari barang, toko, catatan, akun…" autocomplete="off" value="' + esc(T.q) + '"><button class="xq" data-t5="fqx" aria-label="Hapus" style="' + (T.q ? '' : 'display:none') + '">' + IC.x + '</button></div><div id="t5fa">' + fchips() + '</div><div id="t5fs">' + fsug() + '</div>' + dq +
        '<div class="t5fx"><div class="t5fl"><b>Saring menurut</b></div><div class="t5grid">' + tiles + '</div></div>' +
        '<button class="t5bt p" style="width:100%;margin-top:12px" id="t5fap" data-t5="fapply">' + fapply() + '</button>');
      return;
    }
    var rowsH = ['own', 'cats', 'accs', 'tags', 'pihak'].map(function (k) { return '<button class="t5fr" data-t5="fpk" data-v="' + k + '"><span><small>' + FK[k] + '</small><b>' + esc(fsum(k)) + '</b></span><em>›</em></button>'; }).join('');
    sheet('<h4>Filter <button class="tx2" data-t5="freset">Atur ulang</button></h4><div class="sbx f2">' + IC.sr + '<input id="t5fq" placeholder="Cari akun, kategori, tag, atau pihak…" autocomplete="off" value="' + esc(T.fq) + '"></div><div id="t5fa">' + fchips() + '</div><div id="t5fs">' + fsug() + '</div>' +
      '<small class="l">Filter lengkap</small><div class="t5frs">' + rowsH + '</div><div class="chs"><button class="ch' + (T.vd ? ' on' : '') + '" data-t5="fvd">Tampilkan yang dibatalkan</button></div><button class="t5bt p" style="width:100%" id="t5fap" data-t5="fapply">' + fapply() + '</button>');
  }
  function fchk(k, D) {
    var q = String(FQ[k] || '').trim().toLowerCase(), L = (D || fdata())[k] || [];
    L = L.filter(function (o) { return !q || (flabel(k, o.v) + ' ' + o.v).toLowerCase().indexOf(q) >= 0; });
    L = L.filter(function (o) { return fsel(k, o.v); }).concat(L.filter(function (o) { return !fsel(k, o.v); }));
    return L.length ? L.map(function (o) { return '<button class="ch' + (fsel(k, o.v) ? ' on' : '') + '" data-t5="ftg" data-k="' + k + '" data-v="' + esc(o.v) + '">' + esc(flabel(k, o.v)) + '</button>'; }).join('') : '<span class="t5stn" style="padding:4px 2px">' + (q ? 'Tidak ditemukan' : k === 'subs' && T.cats.length ? 'Tidak ada subkategori' : 'Belum ada') + '</span>';
  }
  function fupd() { var a = $s('t5fa'), g = $s('t5fs'), b = $s('t5fap'); if (a) a.innerHTML = fchips(); if (g) g.innerHTML = fsug(); if (b) b.textContent = fapply(); }
  function openRut() { sheet('<h4>Rutin <button class="tx2" data-t5="shx">Tutup</button></h4><div class="t5stn" style="font-size:14px;line-height:1.6">Transaksi rutin (gaji, tagihan, iuran) dan saran dari kebiasaanmu akan hadir sebagai modul sendiri. Ikon ini sudah disiapkan di sini.</div>'); }

  /* ---------- aksi ---------- */
  function go(d) { if (T.dr) { T.dr = null; } var m = T.m + d, y = T.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } if (y > +now0.substr(0, 4) || (y === +now0.substr(0, 4) && m > +now0.substr(5, 2) - 1)) return; T.m = m; T.y = y; T.dir = d > 0 ? 't5sl' : 't5sr'; rerender(); T.dir = ''; }
  function onClick(e) {
    var el = e.target.closest('[data-t5]'); if (!el) return; var a = el.dataset.t5, v = el.dataset.v, id = el.dataset.id;
    if (e.currentTarget === document && !el.closest('#app')) return;
    if (a === 'roll') { var l9 = document.getElementById('t5l'); if (l9) l9.scrollTop = 0; setGone(false); return; }
    if (a === 'prev') go(-1); else if (a === 'next') go(1);
    else if (a === 'type') { var ti = T.types.indexOf(v); if (ti >= 0) T.types.splice(ti, 1); else T.types.push(v); upd(); var l0 = document.getElementById('t5l'); if (l0) l0.scrollTop = 0; }
    else if (a === 'frm2') { if (el.dataset.k === 'vd') T.vd = false; else if (el.dataset.k === 'dr') T.dr = null; else ftoggle(el.dataset.k, v); upd(); }
    else if (a === 'shl') shareList();
    else if (a === 'ftg') { var fs = $s('t5s'), st = fs ? fs.scrollTop : 0; ftoggle(el.dataset.k, v); if (el.dataset.k === 'cats') prune(); openFilter(); if (fs) fs.scrollTop = st; }
    else if (a === 'cal') openCal(); else if (a === 'rut') openRut(); else if (a === 'mpick') openMonths(); else if (a === 'flt') { FQ = {}; T.fv = 'main'; T.fdr = null; openFilter(); }
    else if (a === 'fdq') { var fs3 = $s('t5s'), st3 = fs3 ? fs3.scrollTop : 0, o = T.fdr || {m: T.dr ? T.dr.m : '', f: T.dr && T.dr.f ? T.dr.f : ymKey() + '-01', t: T.dr && T.dr.t ? T.dr.t : now0}; o.m = o.m === v ? '' : v; T.fdr = o; T.dr = o.m ? {m: o.m, f: o.f, t: o.t} : null; openFilter(); if (fs3) fs3.scrollTop = st3; }
    else if (a === 'sr') { if (T.so || T.q) { T.so = false; T.q = ''; upd(); sync(); } else { T.so = true; sync(); var q0 = $s('t5q'); if (q0) try { q0.focus(); } catch (x) {} } }
    else if (a === 'shx') shx();
    else if (a === 'yp') { T.y--; openMonths(); } else if (a === 'yn') { if (T.y < +now0.substr(0, 4)) { T.y++; openMonths(); } }
    else if (a === 'mset') { T.m = +v; shx(); rerender(); }
    else if (a === 'calgo') { shx(); setExp(true); setTimeout(function () { var l1 = document.getElementById('t5l'), h = l1 && l1.querySelector('.t5dh[data-d="' + v + '"]'); if (h) { l1.scrollTo({top: h.getBoundingClientRect().top - l1.getBoundingClientRect().top + l1.scrollTop - 4}); h.classList.add('hl'); setTimeout(function () { h.classList.remove('hl'); }, 1500); } }, 360); }
    else if (a === 'fpk') { T.fv = v; T.fpq = ''; openFilter(); }
    else if (a === 'fback') { T.fv = 'main'; T.fpq = ''; openFilter(); }
    else if (a === 'fadd') { ftoggle(el.dataset.k, v); T.fq = ''; openFilter(); }
    else if (a === 'frm') { ftoggle(el.dataset.k, v); openFilter(); }
    else if (a === 'fpick') { ftoggle(el.dataset.k, v); var on = fsel(el.dataset.k, v); if (el.dataset.k === 'own') { openFilter(); } else { el.classList.toggle('on', on); el.querySelector('i').innerHTML = on ? IC.ok : ''; var b2 = $s('t5fap'); if (b2) b2.textContent = fapply(); } }
    else if (a === 'fo') { T.own = v; openFilter(); }
    else if (a === 'ftype') { var fs4 = $s('t5s'), st4 = fs4 ? fs4.scrollTop : 0, ti2 = T.types.indexOf(v); if (ti2 >= 0) T.types.splice(ti2, 1); else T.types.push(v); upd(); openFilter(); if (fs4) fs4.scrollTop = st4; }
    else if (a === 'cover') { var fi = document.getElementById('t5cvf'); if (fi) fi.click(); }
    else if (a === 'covfx') { X.x42.sheet('t5fx', fxHTML()); }
    else if (a === 'covx') { var cr = coverRec(); if (cr) X.rc.remove(cr.id).then(function () { X.render(); }); }
    else if (a === 'fc' || a === 'fa' || a === 'ft') { var k = a === 'fc' ? 'cats' : a === 'fa' ? 'accs' : 'tags'; var i = T[k].indexOf(v); if (i >= 0) T[k].splice(i, 1); else T[k].push(v); openFilter(); }
    else if (a === 'pihakgo') { X.x42.person(v); }
    else if (a === 'fqx') { T.q = ''; T.fq = ''; openFilter(); upd(); var qi = $s('t5fqm'); if (qi) try { qi.focus(); } catch (x) {} }
    else if (a === 'fvd') { var fs2 = $s('t5s'), st2 = fs2 ? fs2.scrollTop : 0; T.vd = !T.vd; openFilter(); if (fs2) fs2.scrollTop = st2; }
    else if (a === 'freset') { fclear(); T.types = []; FQ = {}; T.fdr = null; T.fq = ''; T.fv = 'main'; openFilter(); upd(); sync(); }
    else if (a === 'fapply') { T.fdr = null; T.fv = 'main'; T.fq = ''; T.fpq = ''; FQ = {}; shx(); upd(); var l2 = document.getElementById('t5l'); if (l2) l2.scrollTop = 0; }
    else if (a === 'clr') { fclear(); T.q = ''; T.types = []; upd(); }
    else if (a === 'edit') { var x = S.tx[id]; shx(); if (x) X.openForm(X.txRowToForm(x), {edit: x.ID}); }
    else if (a === 'recur') { var x3 = S.tx[id]; shx(); if (x3 && X.plan) X.plan.rutinFromTx(x3); }
    else if (a === 'share') { if (X.nota) X.nota.shareTx(id); }
    else if (a === 'dup') { var x2 = S.tx[id]; shx(); if (x2) X.copyTx(x2); }
    else if (a === 'void') { shx(); X.cancelTx(id); }
    else if (a === 'catat') { if (X.m5c) X.m5c.open({jenis: 'Expense'}); }
  }
  document.addEventListener('click', function (e) { if (e.target.closest('#app [data-t5]')) onClick(e); });

  /* ---------- geser = ganti bulan; tahan = pilih (ditangani pilih.js) ---------- */
  document.addEventListener('click', function (e) { var r = e.target.closest && e.target.closest('#app .t5r'); if (!r || psOn()) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); openDetail(r.dataset.id); }, true);
  function hsc(el) { while (el && el !== document.body && el.nodeType === 1) { if (el.scrollWidth > el.clientWidth + 2 && /^(auto|scroll)$/.test(getComputedStyle(el).overflowX)) return true; el = el.parentNode; } return false; }
  document.addEventListener('pointerdown', function (e) { sx = S.tab === 'transaksi' && !S.page && isMob() && !psOn() && !T.sheet && !(e.composedPath && e.composedPath().some(function (n) { return n && n.nodeType === 11 && n.host; })) && e.target.closest('#app .t5') && !e.target.closest('.t5ty') && !hsc(e.target) ? {x: e.clientX, y: e.clientY, t: Date.now()} : null; });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (sx && n === 'pointerup') { var dx = e.clientX - sx.x, dy = e.clientY - sx.y; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2 && Date.now() - sx.t < 700) go(dx > 0 ? -1 : 1); }
      sx = null; setTimeout(function () { if (SH) sync(); }, 80);
    });
  });
  window.addEventListener('scroll', function () {
    if (S.tab !== 'transaksi' || !SH || psOn() || T.sheet) return; var f = $s('t5f'); if (!f) return;
    if (SH.activeElement !== $s('t5q')) f.classList.add('sc'); clearTimeout(scT); scT = setTimeout(function () { f.classList.remove('sc'); }, 260);
  }, {passive: true});

  /* ---------- sambungan ke aplikasi ---------- */
  new MutationObserver(function () { var on = psOn(); if (on !== T._ps) { T._ps = on; if (SH) sync(); } }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  var oa = X.m4.after; X.m4.after = function () { var r = oa.apply(this, arguments); try { sync(); if (S.tab === 'transaksi' && !S.page) { lay(); requestAnimationFrame(lay); setTimeout(lay, 120); } } catch (e) { } return r; };
  var ob = X.m4.back; X.m4.back = function () { if (T.sheet) { shx(); return true; } if (psOn() && S.tab === 'transaksi') { X.pilih.exit(); sync(); return true; } return ob ? ob.apply(this, arguments) : false; };
  X.t5k = {vw: vw, kind: kindOf, TI: TI, nf: nf};
  document.addEventListener('change', function (e) {
    var f = e.target; if (!f || f.id !== 't5cvf' || !f.files || !f.files[0]) return; var fr = new FileReader();
    fr.onload = function () { var im = new Image(); im.onload = function () {
      var W = 520, q = 0.7, img, H, c, g, sc, n = 0;
      do { H = Math.round(W * .625); c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); sc = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * sc) / 2, (H - im.height * sc) / 2, im.width * sc, im.height * sc); img = c.toDataURL('image/jpeg', q); q = Math.max(.35, q - .08); W -= 40; n++; } while (img.length > 36000 && W >= 200);
      var old = coverRec(); if (img.length > 38000) { X.toast('Foto terlalu rumit untuk disimpan, coba foto lain'); return; }
      X.rc.save('tampilan', {jenis: 'txcover', img: img, dim: old ? old.dim : undefined, blur: old ? old.blur : undefined}, old ? old.id : undefined).then(function () { X.toast('Foto tiket disimpan'); X.render(); }).catch(function (er) { X.toast(X.srvErr ? X.srvErr(er) : String(er)); }); };
      im.src = fr.result; }; fr.readAsDataURL(f.files[0]); f.value = '';
  });
  X.m5t = {listHTML: listHTML, view: view, title: title, hold: hold, state: T, filterPihak: function (n) { fclear(); T.q = ''; T.types = []; T.pihak = [n]; X.setTab('transaksi'); }, ext: function (on) { T.ext = !!on; if (SH) sync(); }};

  /* semua jalan masuk ke rincian transaksi (Portofolio, Beranda, cari, notifikasi) memakai rincian ini */
  if (X.A && X.A['tx-open']) { X.A._tx0 = X.A['tx-open']; X.A['tx-open'] = function (el) { var x = S.tx[el.dataset.id]; if (!x) return; openDetail(el.dataset.id); }; }
  X.openDetail = openDetail;
})();

(function () {
  var X = window.DoIt, tm = null;
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.dataset || !el.dataset.t5fx) return; var k = el.dataset.t5fx, v = +el.value, tk = document.getElementById('t5tkt');
    var lb = document.getElementById(k === 'dim' ? 't5fxd' : 't5fxb'); if (lb) lb.textContent = v;
    if (tk) tk.style.setProperty(k === 'dim' ? '--dim' : '--bl', k === 'dim' ? v / 100 : v + 'px');
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-t5fxok]'); if (!b) return;
    var sh = b.closest('.m-sheet') || document, rd = sh.querySelector('[data-t5fx="dim"]'), rb = sh.querySelector('[data-t5fx="blur"]');
    var cr = (X.rc.list('tampilan') || []).filter(function (r) { return r.jenis === 'txcover' && r.img; })[0];
    if (cr && rd && rb) X.rc.save('tampilan', {jenis: 'txcover', img: cr.img, dim: +rd.value, blur: +rb.value}, cr.id).then(function () { try { X.m4.int.closeSheet(); } catch (er) {} X.render(); });
  });
})();
