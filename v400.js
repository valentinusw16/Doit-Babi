if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v400'] = '4.0.5';
/* Do it v4.0.4 - tampilan HP baru (mobile saja; desktop tetap v3.7.2): Beranda ringkas dengan dompet Net Worth, Dompet (neraca & tumpukan kartu),
   bottom bar baru (Beranda, Transaksi, Catat, Dompet, Laporan), tema otomatis per pengguna, animasi menyeluruh. Tanpa perubahan server. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.S || !X.A) return;
  var S = X.S, C = X.C, esc = X.esc;
  var P = function (d) { return '<svg class="m-ic" viewBox="0 0 24 24">' + d + '</svg>'; };
var IC={
 menu:P('<path d="M4 6h16M4 12h16M4 18h10"/>'),
 bell:P('<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
 gear:P('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 home:P('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
 rec:P('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
 catat:P('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path class="pl" d="M12 8v8M8 12h8"/>'),
 plus:P('<path d="M12 5v14M5 12h14"/>'),
 wal:P('<path d="M3 7a2 2 0 0 1 2-2h12v3"/><path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-1z"/><circle cx="16.5" cy="14" r="1.2"/>'),
 chart:P('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),
 eye:P('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 eyeoff:P('<path d="M3 3l18 18"/><path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6A16.6 16.6 0 0 0 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
 search:P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
 back:P('<path d="M15 5l-7 7 7 7"/>'),
 chev:P('<path d="M9 5l7 7-7 7"/>'),
 cu:P('<path d="M5 15l7-7 7 7"/>'),cd:P('<path d="M5 9l7 7 7-7"/>'),
 down:P('<path d="M17 7L7 17M7 9v8h8"/>'),
 up:P('<path d="M7 17L17 7M9 7h8v8"/>'),
 build:P('<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 12h2M13 12h2M9 16h2M13 16h2"/>'),
 swap:P('<path d="M4 8h14l-3-3M20 16H6l3 3"/>'),
 grid:P('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>'),
 clock:P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 alert:P('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'),
 edit:P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
 hist:P('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/>'),
 trf:P('<path d="M7 7h13l-3-3M17 17H4l3 3"/>'),
 check:P('<path d="M5 12l5 5L20 7"/>'),
 target:P('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
 cal:P('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
 flow:P('<path d="M3 6h6c4 0 4 12 8 12h4M3 18h6M17 6h4"/>'),
 tag:P('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>'),
 users:P('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>'),
 repeat:P('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>'),
 file:P('<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 14h6M9 17h4"/>'),
 pie:P('<path d="M12 3v9h9"/><path d="M20.5 15A9 9 0 1 1 9 3.5"/>'),
 cup:P('<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2"/>'),
 fuel:P('<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M5 9h10M15 8h2.5A1.5 1.5 0 0 1 19 9.5V16a1.5 1.5 0 0 0 3 0V9l-3-3"/>'),
 basket:P('<path d="M3 9h18l-2 10.5H5zM8 9l3-5M16 9l-3-5"/>'),
 plate:P('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>'),
 bolt:P('<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'),
 wifi:P('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.7 16a5 5 0 0 1 6.6 0M12 19.5h.01"/>'),
 brief:P('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>'),
 bank:P('<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'),
 phone:P('<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>'),
 card:P('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'),
 coin:P('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>'),
 trend:P('<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>'),
 moto:P('<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M8.5 17H13l3-7h-4M16 10l2.5 7M12 10L10 7H7"/>'),
 house:P('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
 hand:P('<path d="M3 12l4-4 4 3 3-3 7 6-4 5-4-1-3 2-6-5z"/>')
};
IC.laptop=P('<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 19h19"/>');
IC.loan=P('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1-1.7 2.5-1.7s2.5.7 2.5 1.7-1 1.5-2.5 1.9-2.5.9-2.5 1.9 1 1.7 2.5 1.7 2.5-.7 2.5-1.7"/>');
IC.land=P('<path d="M3 20h18M5 20V9l7-5 7 5v11"/><path d="M10 20v-6h4v6"/>');

/* ---- teks ---- */
var L4 = {id: {
  pagi: 'Selamat Pagi', siang: 'Selamat Siang', sore: 'Selamat Sore', malam: 'Selamat Malam',
  sp: 'Jangan lupa catat pengeluaran sarapanmu hari ini.', ss: 'Sudah catat makan siang? Cek saldo terkini juga ya.', so: 'Cek saldo terkini dan rapikan catatan hari ini.', sm: 'Sebelum tidur, pastikan semua transaksi hari ini sudah tercatat.',
  nw: 'Net Worth', aset: 'Aset', utang: 'Utang', add: 'Dompet / kartu', qin: 'Pendapatan', qout: 'Pengeluaran', qas: 'Portofolio', qdb: 'Utang & Piutang', qmore: 'Lainnya',
  jt: function (n) { return n + ' JT jatuh tempo'; }, bg: function (n) { return n + ' anggaran perlu perhatian'; },
  rec: 'Transaksi terbaru', all: 'Lihat semua', min: 'Masuk bulan ini', mout: 'Keluar bulan ini',
  tabs: ['Beranda', 'Transaksi', 'Catat', 'Portofolio', 'Report'],
  wal: 'Dompet', walsub: function (a, b) { return a + ' dompet · ' + b + ' item'; }, srch: 'Cari dompet atau kartu…', srchc: 'Cari…', srchp: 'Cari nama…',
  tot: 'Total saldo', totu: 'Total utang', ncard: function (n) { return n + ' kartu'; }, npl: function (n) { return n + ' orang'; }, hist: 'Riwayat', trf: 'Transfer', edit: 'Edit',
  sec: {lancar: 'Aset Lancar', tl: 'Aset Tidak Lancar', tetap: 'Aset Tetap', liab: 'Liabilitas'},
  wn: {cash: 'Cash', bank: 'Bank', ew: 'E-wallet', pi: 'Piutang', inv: 'Investasi', prop: 'Properti', veh: 'Kendaraan', ele: 'Elektronik', oth: 'Lainnya', ups: 'Utang Jangka Pendek', upj: 'Utang Jangka Panjang'},
  usr: 'Tampilkan data', usrs: 'Pilih data siapa yang ditampilkan. Kamu masuk sebagai ', usrall: 'Semua (bersama)', photo: 'Ubah foto profil', photos: 'Atur foto profil',
  addt: 'Tambah', addw: 'Tambah dompet / rekening', addws: 'Rekening, e-wallet, atau investasi baru', addp: 'Catat piutang', addps: 'Orang berutang kepadamu', addu: 'Catat utang', addus: 'Kamu berutang kepada orang',
  ct: 'Catat transaksi', cout: 'Pengeluaran', cin: 'Pendapatan', ctr: 'Transfer', cdb: 'Utang / Piutang',
  open: 'Buka Dompet', eqa: 'Aset', equ: 'Utang', eqn: 'Net Worth', lunas: 'Lunas', pay: 'Catat pelunasan', phist: 'Riwayat', empty: 'Belum ada data.', noloan: 'Tidak ada pinjaman terbuka.',
  pal: 'Otomatis (ikut pengguna)', catA: 'Aset', catL: 'Liabilitas', nsub: function (n) { return n + ' SubKategori'; }, nitem: function (n) { return n + ' akun'; }, soon: 'Segera hadir: ', addsub: 'Tambah SubKategori', eren: 'Nama & grup',
  ctitle: 'Tampilan kartu', sty: 'Gaya kartu', sty0: 'Otomatis', sty1: 'Kartu kredit', sty2: 'Minimal', sty3: 'Logo', colr: 'Warna', numf: '4 digit terakhir nomor', edata: 'Ubah data akun', save: 'Simpan', since: function (y) { return 'sejak 1 Jan ' + y; }, lsync: 'Terakhir sinkron ', back: 'Kembali', fotoa: 'Foto aset', both: 'Piutang & utang', hint: 'Geser untuk memutar kartu', today: 'Hari ini', yday: 'Kemarin'
}, en: {
  pagi: 'Good Morning', siang: 'Good Afternoon', sore: 'Good Evening', malam: 'Good Night',
  sp: "Don't forget to log your breakfast spending today.", ss: 'Logged your lunch yet? Check your latest balance too.', so: "Check your latest balance and tidy up today's records.", sm: 'Before bed, make sure all of today’s transactions are logged.',
  nw: 'Net Worth', aset: 'Assets', utang: 'Debts', add: 'Wallet / card', qin: 'Income', qout: 'Expenses', qas: 'Portfolio', qdb: 'Debts & Loans', qmore: 'More',
  jt: function (n) { return n + ' recurring due'; }, bg: function (n) { return n + ' budgets need attention'; },
  rec: 'Recent transactions', all: 'See all', min: 'Income this month', mout: 'Spent this month',
  tabs: ['Home', 'Transactions', 'Log', 'Portfolio', 'Report'],
  wal: 'Wallet', walsub: function (a, b) { return a + ' wallets · ' + b + ' items'; }, srch: 'Search wallets or cards…', srchc: 'Search…', srchp: 'Search name…',
  tot: 'Total balance', totu: 'Total debt', ncard: function (n) { return n + ' cards'; }, npl: function (n) { return n + ' people'; }, hist: 'History', trf: 'Transfer', edit: 'Edit',
  sec: {lancar: 'Current Assets', tl: 'Non-current Assets', tetap: 'Fixed Assets', liab: 'Liabilities'},
  wn: {cash: 'Cash', bank: 'Bank', ew: 'E-wallet', pi: 'Receivables', inv: 'Investments', prop: 'Property', veh: 'Vehicles', ele: 'Electronics', oth: 'Other', ups: 'Short-term Debt', upj: 'Long-term Debt'},
  usr: 'Show data for', usrs: 'Choose whose data to show. You are signed in as ', usrall: 'Everyone (shared)', photo: 'Change profile photo', photos: 'Manage profile photos',
  addt: 'Add', addw: 'Add wallet / account', addws: 'New account, e-wallet or investment', addp: 'Log a receivable', addps: 'Someone owes you', addu: 'Log a debt', addus: 'You owe someone',
  ct: 'Log a transaction', cout: 'Expense', cin: 'Income', ctr: 'Transfer', cdb: 'Debt / Loan',
  open: 'Open Wallet', eqa: 'Assets', equ: 'Debts', eqn: 'Net Worth', lunas: 'Settled', pay: 'Log settlement', phist: 'History', empty: 'No data yet.', noloan: 'No open loans.',
  pal: 'Auto (follows user)', catA: 'Assets', catL: 'Liabilities', nsub: function (n) { return n + ' sub-categories'; }, nitem: function (n) { return n + ' accounts'; }, soon: 'Coming soon: ', addsub: 'Add sub-category', eren: 'Name & group',
  ctitle: 'Card appearance', sty: 'Card style', sty0: 'Auto', sty1: 'Credit card', sty2: 'Minimal', sty3: 'Logo', colr: 'Color', numf: 'Last 4 digits', edata: 'Edit account data', save: 'Save', since: function (y) { return 'since Jan 1, ' + y; }, lsync: 'Last synced ', back: 'Back', fotoa: 'Asset photo', both: 'Receivable & debt', hint: 'Swipe to rotate the cards', today: 'Today', yday: 'Yesterday'
}};
function T(k, a, b) { var d = L4[S.pref.lang] || L4.id, v = d[k]; return typeof v === 'function' ? v(a, b) : v; }
function esc2(s) { return esc(s); }

/* ---- keadaan ---- */
var M = {hide: false, cl: {}, wal: null, wk: null, c1: 0, c2: 0, pdi: 0, di: 0, od: 0, nw: false, cu: true, q: '', sheet: null, sd: null, bell: true};
try { M.hide = localStorage.getItem('doit_hide') === '1'; } catch (e) {}
var DATA = null;
/* 'doit.legacy' hanya untuk uji regresi tampilan lama; pengguna tidak punya pengaturan ini */
var LEGACY = false; try { LEGACY = localStorage.getItem('doit.legacy') === '1'; } catch (e) {}
function on() { return !LEGACY; }
function rp(n) { return M.hide ? 'Rp ••••••' : C.fmtRp(n); }
function nm(n) { return M.hide ? '••••' : C.fmtNum(Math.round(n)); }
function sn(n) { return M.hide ? '••••' : X.shortRp(n); }
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

/* ---- tema otomatis per pengguna ---- */
X.autoTheme = function (th) {
  if (th !== 'auto') return th;
  var us = (S.M && S.M.users) || [], who = S.owner && S.owner !== 'Semua' ? S.owner : (S.cfg && S.cfg.user) || '';
  if (/manjiro/i.test(who)) return 'rose'; if (/mukijo/i.test(who)) return 'navy';
  var i = us.indexOf(who); return i === 0 ? 'navy' : 'rose';
};

/* ---- data: dompet dari neraca ---- */
var WT = {cash: ['lancar', 'wal', '#6a6355'], bank: ['lancar', 'bank', '#3f6aa8'], ew: ['lancar', 'phone', '#2f7f6d'], pi: ['lancar', 'users', '#3d6f58'],
  inv: ['tl', 'trend', '#2d6e52'], prop: ['tetap', 'land', '#6d5a3a'], veh: ['tetap', 'moto', '#5c5f6b'], ele: ['tetap', 'laptop', '#59547f'], oth: ['tetap', 'coin', '#5a5a5a'],
  ups: ['liab', 'loan', '#8c3b4c'], upj: ['liab', 'loan', '#6d2d3c']};
var ORDER = ['cash', 'bank', 'ew', 'pi', 'inv', 'prop', 'veh', 'ele', 'oth', 'ups', 'upj'], SECS = ['lancar', 'tl', 'tetap', 'liab'];
/* v4.4.0: grup akun buatan sendiri + pemindahan akun antar grup (disimpan di Rencana tipe "tampilan", tersinkron) */
var GID = 'GRUP-AKUN', GCOL = {Kas: '#4f6b7a', Investasi: '#3a7a5a'};
function gcfg() { var r = ((X.S && X.S.rencana) || []).filter(function (x) { return x.Tipe === 'tampilan' && x.ID === GID; })[0], d = (r && r.Data) || {}; return {g: (d.g || []).slice(), m: Object.assign({}, d.m || {})}; }
function gsave(c) { return X.rc.save('tampilan', {g: c.g, m: c.m}, GID).then(function () { X.render(); }); }
function gname(id) { var n = T('wn')[id]; if (n) return n; var g = gcfg().g.filter(function (x) { return 'c:' + x.id === id; })[0]; return g ? g.n : id; }
function gdyn() { var c = gcfg(); c.g.forEach(function (g) { WT['c:' + g.id] = [g.kel === 'Investasi' ? 'tl' : 'lancar', g.kel === 'Investasi' ? 'trend' : 'wal', GCOL[g.kel] || GCOL.Kas]; }); return c; }
function katNm(id) { var k = 'kat:' + id, d = X.dn ? X.dn(k) : k; return d && d !== k ? d : ''; }
function pihakRows(end, f, kind, tot) {
  try {
    var tx = {}, by = {}, ls; Object.keys(S.tx || {}).forEach(function (k) { if (String(S.tx[k].Waktu).substr(0, 10) <= end) tx[k] = S.tx[k]; });
    ls = X.C.openLoans(tx).filter(function (l) { return l.kind === kind && (!f || !f.pemilik || l.pemilik === f.pemilik); });
    ls.forEach(function (l) { by[l.pihak] = (by[l.pihak] || 0) + l.sisa; });
    var rows = Object.keys(by).map(function (n) { return {kode: '', nama: n, jumlah: by[n]}; }).sort(function (a, b) { return b.jumlah - a.jumlah; });
    if (!rows.length) return null; var rs = rows.reduce(function (a, r) { return a + r.jumlah; }, 0); if (Math.abs(tot - rs) >= 1) rows.push({kode: '', nama: 'Lainnya', jumlah: tot - rs});
    return rows;
  } catch (e) { return null; }
}
function bsRe(bs, end, f) {
  try {
    var G = gdyn(), ks = {}, ko = {}, src = {}, ord = [];
    bs.aset.groups.forEach(function (g) { g.rows.forEach(function (r) { var o = G.m[String(r.kode)], k = o && WT[o] ? o : wkey(g.nama, r.nama); (ks[k] = ks[k] || {})[g.nama] = 1; (ko[g.nama] = ko[g.nama] || {})[k] = 1; }); });
    var M = {};
    bs.aset.groups.forEach(function (g) { g.rows.forEach(function (r) {
      var o = G.m[String(r.kode)], k = o && WT[o] ? o : wkey(g.nama, r.nama);
      if (!M[k]) { var kl = Object.keys(ks[k]), one = kl.length === 1 && Object.keys(ko[kl[0]]).length === 1; M[k] = {nama: katNm(k) || (one ? kl[0] : gname(k)), total: 0, rows: []}; ord.push(k); }
      M[k].total += r.jumlah; M[k].rows.push(r); }); });
    if (end && M.pi) { var pr = pihakRows(end, f, 'Piutang', M.pi.total); if (pr) M.pi.rows = pr; }
    var out = Object.assign({}, bs); out.aset = Object.assign({}, bs.aset); out.aset.groups = ord.map(function (k) { return M[k]; });
    if (end && bs.liabilitas && bs.liabilitas.groups.length) { var lg = bs.liabilitas.groups.map(function (g) { var kn = katNm(/panjang/i.test(g.nama) ? 'upj' : 'ups'); return kn ? Object.assign({}, g, {nama: kn}) : g; }), ix = -1; lg.forEach(function (g, i) { if (ix < 0 && /pendek/i.test(g.nama)) ix = i; }); lg.forEach(function (g, i) { if (ix < 0 && !/panjang/i.test(g.nama)) ix = i; });
      if (ix >= 0) { var ur = pihakRows(end, f, 'Utang', lg[ix].total); if (ur) { lg[ix] = Object.assign({}, lg[ix], {rows: ur}); out.liabilitas = Object.assign({}, bs.liabilitas, {groups: lg}); } } }
    return out;
  } catch (e) { return bs; }
}
X.grp = {
  bsRe: bsRe, katNm: katNm,
  list: function () { var c = gdyn(); return [['cash', 'Kas'], ['bank', 'Kas'], ['ew', 'Kas'], ['inv', 'Investasi']].map(function (a) { return {id: a[0], n: gname(a[0]), kel: a[1]}; }).concat(c.g.map(function (g) { return {id: 'c:' + g.id, n: g.n, kel: g.kel}; })); },
  of: function (kode, kel, nama) { var c = gdyn(), o = c.m[String(kode)]; return o && WT[o] ? o : wkey(kel, nama); },
  assign: function (kode, id) { var c = gcfg(); if (id === 'inv') delete c.m[String(kode)]; else c.m[String(kode)] = id; return gsave(c); },
  add: function (n, kel) { var c = gcfg(), id = 'g' + Date.now().toString(36); c.g.push({id: id, n: n, kel: kel === 'Investasi' ? 'Investasi' : 'Kas'}); return gsave(c).then(function () { return 'c:' + id; }); }
};
function kasKey(n) {
  var s = String(n).toLowerCase();
  if (/gopay|ovo|dana|shopee|linkaja|emoney|e-money|flazz|brizzi|tapcash|wondr|jenius|isaku|e-?wallet|kartu|kredit/.test(s)) return 'ew';
  if (/tunai|cash|dompet|kantong/.test(s)) return 'cash';
  return 'bank';
}
function wkey(kel, nama) {
  var k = String(kel).toLowerCase();
  if (/piutang/.test(k)) return 'pi'; if (/investasi/.test(k)) return 'inv'; if (/bangun|properti|tanah|rumah/.test(k)) return 'prop';
  if (/kendaraan|mobil|motor/.test(k)) return 'veh'; if (/elektronik/.test(k)) return 'ele'; if (/^kas|tunai|bank|dompet/.test(k)) return kasKey(nama);
  return /rumah|tanah|properti/i.test(nama) ? 'prop' : /mobil|motor/i.test(nama) ? 'veh' : kasKey(nama);
}
function shade(col, i) { return i ? 'color-mix(in srgb, ' + col + ' ' + (100 - Math.min(i, 5) * 7) + '%, #000)' : col; }
function build() {
  var f = X.fObj(S.owner), A = X.assetGroups(f), bs = A.bs, dm = X.kodeToDompet(), W = {}, D = X.debtPeople(f);
  var G = gdyn(), ord = ORDER.slice(); G.g.forEach(function (g) { var ix = ord.indexOf(g.kel === 'Investasi' ? 'inv' : 'ew'); ord.splice(ix + 1, 0, 'c:' + g.id); });
  function pick(kel, r) { var o = G.m[String(r.kode)]; return o && WT[o] ? o : wkey(kel, r.nama); }
  function wk(k) { if (!W[k]) { var d = WT[k]; W[k] = {id: k, sec: d[0], ic: d[1], col: d[2], type: 'cards', total: 0, cards: []}; } return W[k]; }
  function card(r, kel, w) { var dd = dm[r.kode] || {}; return {id: String(r.kode), kode: r.kode, n: r.nama, b: r.jumlah, o: dd.Pemilik || '', num: r.kode, kel: kel, col: w.col}; }
  bs.aset.groups.forEach(function (g) { g.rows.forEach(function (r) { var w = wk(pick(g.nama, r)); w.total += r.jumlah; w.cards.push(card(r, g.nama, w)); }); });
  /* v4.4.0: akun baru/saldo 0 tetap tampil (neraca hanya memuat akun bersaldo) */
  var seenK = {}; bs.aset.groups.forEach(function (g) { g.rows.forEach(function (r) { seenK[String(r.kode)] = 1; }); }); bs.liabilitas.groups.forEach(function (g) { g.rows.forEach(function (r) { seenK[String(r.kode)] = 1; }); });
  Object.keys((S.M && S.M.dompet) || {}).forEach(function (nm) {
    var d = S.M.dompet[nm], kd = String(d.KodeAkun), a = S.M.akun[kd]; if (!d || !d.Aktif || seenK[kd] || !a || a.Tipe !== 'Aset') return;
    if (S.owner && S.owner !== 'Semua' && d.Pemilik !== S.owner) return;
    var rr = {kode: kd, nama: nm, jumlah: 0}, w = wk(pick(a.Kelompok, rr)); w.cards.push(card(rr, a.Kelompok, w)); seenK[kd] = 1;
  });
  bs.liabilitas.groups.forEach(function (g) { g.rows.forEach(function (r) { var w = wk(/panjang/i.test(g.nama) ? 'upj' : 'ups'); w.total += r.jumlah; w.cards.push(card(r, g.nama, w)); }); });
  ['pi', 'ups'].forEach(function (k) {
    var w = W[k]; if (!w) return;
    var ppl = D.people.filter(function (p) { return k === 'pi' ? p.tp > 0 : p.tu > 0; });
    if (ppl.length) { w.type = 'people'; w.cards = ppl.map(function (p) { return {id: 'p:' + p.nama, n: p.nama, b: k === 'pi' ? p.tp : p.tu, kind: k, both: p.tp > 0 && p.tu > 0, p: p}; }); }
  });
  var ws = ord.filter(function (k) { return W[k]; }).map(function (k) { var w = W[k]; w.c0 = w.cards.slice(); w.cards.sort(function (a, b) { return b.b - a.b; }); w.cards.forEach(function (c, i) { c.col = shade(w.col, i); }); return w; });
  var pk2 = []; ws.forEach(function (w) { if (pk2.length < 2 && w.type !== 'people' && (w.c0 || [])[0]) pk2.push({c: w.c0[0], w: w}); });
  return {ws: ws, peek: pk2, aset: bs.aset.total, utang: bs.liabilitas.total, f: f, D: D};
}
function wname(w) { return gname(w.id); }
function items(ws) { return ws.reduce(function (a, w) { return a + w.cards.length; }, 0); }
function initial(n) { return String(n || '?').trim().charAt(0).toUpperCase() || '?'; }

/* ---- header (atas) ---- */
function curUser() { return S.owner && S.owner !== 'Semua' ? S.owner : S.cfg.user; }
function avp(u, big) {
  var img = X.foto && X.foto.avImg ? X.foto.avImg(u) : '';
  return '<span class="m-avp' + (big ? ' big' : '') + '">' + (img ? '<img src="' + esc(img) + '" alt="">' : esc(initial(u))) + '</span>';
}
function header(title) {
  var us = (S.M && S.M.users) || [S.cfg.user], all = (!S.owner || S.owner === 'Semua') && us.length > 1, who = all ? us.slice(0, 2).reverse() : [curUser()], un = X.unreadCount(), bad = 0; try { bad = X.analisis && X.analisis.newBadCount ? X.analisis.newBadCount() : 0; } catch (e) {}
  if (S.tab === 'dompet') return '';
  var h = '<div class="m-top"><div class="m-tl"><button class="m-avs" data-m="user" aria-label="' + esc(T('usr')) + '">' + who.map(function (u) { return avp(u); }).join('') + '</button>' +
    '<button id="sync" class="m-sync" data-act="sync"><i></i></button></div><div class="m-tr">' +
    '<button class="m-ib' + (un ? ' has ' + (bad ? 'rd' : 'yl') : '') + '" id="m-bell" data-act="page" data-v="notif" aria-label="' + esc(X.t('pg.notif')) + '">' + IC.bell + (un ? '<b class="m-bd">' + (un > 9 ? '9+' : un) + '</b>' : '') + '</button>' +
    '<button class="m-ib" data-act="page" data-v="settings" aria-label="' + esc(X.t('pg.settings')) + '">' + IC.gear + '</button></div></div>';
  if (S.tab === 'transaksi' && X.m5t) h += X.m5t.title();
  else if (S.tab === 'transaksi' || S.tab === 'laporan') h += '<h1 class="m-pt">' + esc(S.tab === 'transaksi' ? X.t('nav.tx') : X.t('nav.report')) + '</h1>';
  return h;
}

/* ---- beranda ---- */
function tod() { var h = new Date().getHours(); return h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam'; }
var PT = 64, BH = 216, bellT = 0;
var CATC = {aset: '#3f7568', liab: '#8a4658'};
function inCat(w, c) { return c === 'liab' ? w.sec === 'liab' : w.sec !== 'liab'; }
function peekHTML() {
  var L = [['liab', IC.loan, T('catL'), DATA.utang], ['aset', IC.trend, T('catA'), DATA.aset]];
  return L.map(function (x, i) { return '<div class="m-wcd ' + (i ? 'c3' : 'c2') + '" style="background-color:' + CATC[x[0]] + '" data-m="walcat" data-v="' + x[0] + '"><span class="l">' + x[1] + x[2] + '</span><i class="fz">' + rp(x[3]) + '</i></div>'; }).join('');
}
/* Net Worth sejak 1 Januari (awal tahun) */
function ytd() {
  try {
    var yr = +C.todayLocal().substr(0, 4), pv = C.balanceSheet(X.getLines(), S.M, (yr - 1) + '-12-31', DATA.f);
    if (!pv.aset.total && !pv.liabilitas.total) return null;
    var nw0 = pv.aset.total - pv.liabilitas.total, nw = DATA.aset - DATA.utang;
    return {d: nw - nw0, p: nw0 > 0 ? (nw - nw0) / nw0 * 100 : null, yr: yr};
  } catch (e) { return null; }
}
function ytdPill() {
  var y = ytd(); if (!y) return '';
  var up = y.d >= 0, amt = M.hide ? 'Rp ••••••' : (up ? '+' : '−') + C.fmtRp(Math.abs(y.d)), pct = y.p == null ? '' : '<b>' + (up ? '+' : '−') + Math.abs(y.p).toFixed(1).replace('.', ',') + '%</b>';
  return '<div class="m-gp ' + (up ? 'up' : 'dn') + '"><b>' + (up ? '↑' : '↓') + ' ' + amt + '</b><small>' + esc(T('since', y.yr)) + '</small>' + pct + '</div>';
}
var DN = {id: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']}, MN = {id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']};
function p2(n) { return (n < 10 ? '0' : '') + n; }
function syncSt() { var b = document.getElementById('sync'); return (b && b.getAttribute('data-state')) || 'ok'; }
function clkInfo() {
  var lg = S.pref.lang === 'en' ? 'en' : 'id', st = syncSt();
  if (st === 'ok') { var d = new Date(); return {c: 'ok', t: DN[lg][d.getDay()] + ', ' + d.getDate() + ' ' + MN[lg][d.getMonth()] + ' ' + d.getFullYear() + ' · ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds())}; }
  var l = S.lastSync ? new Date(S.lastSync) : null;
  return {c: st === 'bad' ? 'bad' : 'run', t: T('lsync') + (l ? p2(l.getHours()) + ':' + p2(l.getMinutes()) : '–')};
}
function clkRow() { var i = clkInfo(); return '<div class="m-clk"><span class="m-cd ' + i.c + '"></span><span class="clkt">' + esc(i.t) + '</span></div>'; }
setInterval(function () { var i = clkInfo(); $$('#m-nwal .m-clk').forEach(function (e) { var t = e.querySelector('.clkt'); if (t && t.textContent !== i.t) t.textContent = i.t; var d = e.querySelector('.m-cd'); if (d) d.className = 'm-cd ' + i.c; }); }, 1000);
function pocketHTML(eye) {
  return '<div class="m-pk" data-m="nw"><div class="lb">' + T('nw') + '</div><div class="m-big">' + rp(DATA.aset - DATA.utang) + '</div>' + ytdPill() + clkRow() +
    (eye ? '<button class="m-eye" data-m="eye" aria-label="Sembunyikan saldo">' + (M.hide ? IC.eyeoff : IC.eye) + '</button>' : '') + '</div>';
}
function dayLabel(d) {
  var today = C.todayLocal(), yd = X.C2.addDays(today, -1);
  if (d === today) return T('today'); if (d === yd) return T('yday');
  return String(X.t('an.days.full')).split(',')[(new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7] + ', ' + (+d.substr(8, 2)) + ' ' + C.namaBulan(+d.substr(5, 2), true);
}
function recent() {
  var f = DATA.f, rows = C.recent(S.tx, function (x) { return !f || !x.PemilikDompet || x.PemilikDompet === f.pemilik; }, 300).slice(0, 40), top = [], days = [], tot = {};
  rows.forEach(function (x) { var d = x.Waktu.substr(0, 10); if (days.indexOf(d) < 0) days.push(d); });
  days = days.slice(0, 4); days.forEach(function (d) { tot[d] = {i: 0, o: 0}; });
  Object.keys(S.tx).forEach(function (id) {
    var x = S.tx[id]; if (x.Status !== 'Aktif') return; var o = tot[x.Waktu.substr(0, 10)]; if (!o || X.isNonOp(x.KodeAkun)) return;
    if (x.Jenis === 'Income') o.i += +x.Jumlah; else if (x.Jenis === 'Expense') o.o += +x.Jumlah; else if (x.Jenis === 'Transfer' && +x.BiayaAdmin) o.o += +x.BiayaAdmin;
  });
  var h = '', n = 0, dn = X.L && X.L.dn ? X.L.dn : function (q) { return q; }, groups = [], gi = {};
  rows.slice(0, 6).forEach(function (x) { var d = x.Waktu.substr(0, 10); if (gi[d] == null) { gi[d] = groups.length; groups.push({d: d, r: []}); } groups[gi[d]].r.push(x); });
  groups.forEach(function (g) {
    var o = tot[g.d] || {i: 0, o: 0};
    h += '<div class="m-dg"><span>' + esc(dayLabel(g.d)) + '</span><span>' + (o.i ? '<span class="gi2">+' + nm(o.i) + '</span>' : '') + (o.o ? '<span class="go">−' + nm(o.o) + '</span>' : '') + '</span></div>';
    g.r.forEach(function (x, i) {
      var v = X.txView(x), cat = (x.Jenis === 'Income' || x.Jenis === 'Expense') && x.Kategori && x.Kategori !== x.SubKategori ? esc(dn(x.Kategori)) + ' › ' : '';
      var item = (x.Jenis === 'Income' || x.Jenis === 'Expense') ? [x.Barang || x.Catatan, x.Toko].filter(Boolean).join(' · ') : '';
      var meta = [x.Dompet, x.DicatatOleh && S.cfg && x.DicatatOleh !== S.cfg.user ? x.DicatatOleh : ''].filter(Boolean).join(' · ');
      if (!item) meta = v.sub;
      h += '<div class="m-tx' + (i === 0 ? ' fi' : '') + (i === g.r.length - 1 ? ' la' : '') + '" data-act="tx-open" data-id="' + esc(x.ID) + '"><span class="m-tt">' + esc(x.Waktu.substr(11, 5)) + '</span><span class="m-tl2"></span><div class="m-ti">' + v.ico + '</div>' +
        '<div class="m-tm"><div class="m-tn">' + cat + esc(v.title) + '</div>' + (item ? '<div class="m-tk">' + esc(item) + '</div>' : '') + (meta ? '<div class="m-tc">' + esc(meta) + '</div>' : '') + '</div>' +
        '<div class="m-ta ' + (v.sign > 0 ? 'in' : (v.sign < 0 ? 'out' : '')) + '">' + (M.hide ? '••••' : esc(X.signAmt(v, x.Jumlah))) + '</div></div>'; n++;
    });
  });
  return n ? h : '<div class="m-empty">' + T('empty') + '</div>';
}
function home() {
  DATA = build();
  var us = (S.M && S.M.users) || [S.cfg.user], all = (!S.owner || S.owner === 'Semua') && us.length > 1, who = all ? us.slice(0, 2).reverse().join(' & ') : curUser(), k = tod();
  var r = X.rangeOf('bulan'), is = C.incomeStatement(X.getOpLines(), S.M, r.start, r.end, DATA.f);
  var jt = 0, bg = 0; try { jt = X.plan.dueCount() || 0; } catch (e) {} try { bg = X.plan.planAlerts().filter(function (a) { return /pl\.bud/.test(a.kode); }).length; } catch (e) {}
  var h = '<div class="m-gr"><h1>' + esc(T(k) + ', ' + who + '!') + '</h1><p>' + esc(T({pagi: 'sp', siang: 'ss', sore: 'so', malam: 'sm'}[k])) + '</p></div>';
  h += '<div class="m-wal m-hm" id="m-nwal">' + peekHTML() + pocketHTML(true) + '</div>';
  h += '<div class="m-qk m-panel"><button class="gin" data-act="page" data-v="income">' + IC.down + T('qin') + '</button><button class="gout" data-act="page" data-v="expense">' + IC.up + T('qout') + '</button>' +
    '<button data-act="page" data-v="portfolio">' + IC.pie + T('qas') + '</button><button data-act="page" data-v="debts">' + IC.loan + T('qdb') + '</button><button data-act="menu">' + IC.grid + T('qmore') + '</button></div>';
  if (jt || bg) h += '<div class="m-mk">' + (jt ? '<button class="m-panel w" data-act="page" data-v="notif">' + IC.clock + T('jt', jt) + '</button>' : '') + (bg ? '<button class="m-panel b" data-act="page" data-v="anggaran">' + IC.alert + T('bg', bg) + '</button>' : '') + '</div>';
  h += '<div class="m-sh"><h2>' + T('rec') + '</h2><button data-act="tab" data-v="transaksi">' + T('all') + IC.chev + '</button></div>';
  h += '<div class="m-io"><div class="m-panel i1">' + IC.down + '<div><small>' + T('min') + '</small><b>' + rp(is.pendapatan.total) + '</b></div></div><div class="m-panel i2">' + IC.up + '<div><small>' + T('mout') + '</small><b>' + rp(is.beban.total) + '</b></div></div></div>';
  h += '<div class="m-panel m-txp">' + recent() + '</div>';
  return h;
}

/* ---- dompet: Kategori > SubKategori > Akun ---- */
function cardIco(c, sz) {
  var h = X.assetIco ? X.assetIco('akun', c.n, c.n, c.kel) : ''; return h || IC.wal;
}
function catWs(cat) { return DATA.ws.filter(function (w) { return inCat(w, cat); }); }
var CSTY = {}; try { CSTY = JSON.parse(localStorage.getItem('doit_cstyle') || '{}'); } catch (e) {}
function cstSave() { try { localStorage.setItem('doit_cstyle', JSON.stringify(CSTY)); } catch (e) {} }
var SWATCH = ['#35609a', '#3f7568', '#8a4658', '#5b4a86', '#a1583f', '#4a5568', '#a08545', '#2f4a73'];
function faceOf(c, w, st) { st = st || CSTY[c.id] || {}; if (st.face && st.face !== 'auto') return st.face; return {cash: 'tunai', bank: 'kredit', ew: 'min', inv: 'port', prop: 'aset', veh: 'aset', ele: 'aset'}[w.id] || 'min'; }
function inis(n) { var p = String(n || '?').trim().split(/\s+/); return (p.length > 1 ? p[0].charAt(0) + p[1].charAt(0) : p[0].substr(0, 2)).toUpperCase(); }
function cardHTML(c, w, extra, st) {
  st = st || CSTY[c.id] || {};
  var f = faceOf(c, w, st), col = st.col || c.col, ico = cardIco(c), nme = esc(c.n), sub = esc(wname(w)), own = esc(c.o || ''), bal = rp(c.b), num = st.num ? String(st.num) : '';
  var top = function (b) { return '<div class="t1"><span class="ai">' + ico + '</span><span class="cn">' + nme + '</span>' + (b ? '<span class="cb">' + bal + '</span>' : '') + '</div>'; }, h = '';
  if (f === 'kredit') h = top(1) + '<span class="cs">' + sub + '</span><span class="dchip"></span><span class="nfc">' + IC.wifi + '</span><span class="bigb">' + bal + '</span><span class="num">•••• •••• •••• ' + (M.hide || !num ? '••••' : esc(num)) + '</span><span class="ow">' + own + '</span>';
  else if (f === 'min') h = top(0) + '<span class="cs">' + sub + '</span><span class="bigb">' + bal + '</span><span class="ow">' + own + '</span>';
  else if (f === 'logo') h = '<div class="t1 lgt"><span class="cn">' + nme + '</span><span class="cb">' + bal + '</span></div><span class="cs" style="left:18px">' + sub + '</span><span class="dlg"><b>' + esc(inis(c.n)) + '</b></span><span class="bigb">' + bal + '</span><span class="ow">' + own + '</span>';
  else if (f === 'tunai') h = top(0) + '<span class="cs">' + sub + '</span><span class="bn">' + IC.wal + '</span><span class="bigb">' + bal + '</span><span class="ow">' + own + '</span>';
  else if (f === 'aset') h = top(0) + '<span class="ph3">' + IC[w.ic] + '<small>' + esc(T('fotoa')) + '</small></span><span class="bigb sm">' + bal + '</span><span class="am">' + esc(c.kel || sub) + '</span>';
  else if (f === 'port') h = top(0) + '<span class="cs">' + sub + '</span><svg class="spk" viewBox="0 0 120 34" preserveAspectRatio="none"><path d="M0 28 L14 22 L26 25 L40 14 L54 18 L68 9 L82 15 L96 6 L120 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg><span class="bigb">' + bal + '</span><span class="ow">' + own + '</span>';
  return '<div class="m-dc f-' + f + ' ' + (extra || '') + '" data-id="' + esc(c.id) + '" style="background:linear-gradient(140deg,' + col + ',color-mix(in srgb,' + col + ' 55%,#000))">' + h + '<i class="dm"></i></div>';
}
function peek2(w) {
  var cs = w.cards, f = function (c, cls) { return c ? '<div class="m-wcd ' + cls + '" style="background-color:' + (c.col || w.col) + '"><span class="l">' + (w.type === 'people' ? IC.users : cardIco(c, 14)) + esc(c.n) + '</span></div>' : ''; };
  return f(cs[1], 'c2') + f(cs[0], 'c3');
}
function walBlock(w) {
  var n = w.cards.length;
  return '<div class="m-wal m-wb" data-m="wal" data-v="' + w.id + '" style="--w1:' + w.col + ';--w2:color-mix(in srgb,' + w.col + ' 55%,#000);cursor:pointer">' + peek2(w) +
    '<div class="m-pk"><span class="m-sif">' + esc(T('sec')[w.sec]) + '</span><div class="gh">' + IC[w.ic] + '<div><div class="pn">' + esc(wname(w)) + '</div><div class="ps">' + (w.type === 'people' ? T('npl', n) : T('ncard', n)) + '</div></div></div>' +
    '<div class="pb"><small>' + (w.sec === 'liab' ? T('totu') : T('tot')) + '</small><b>' + rp(w.total) + '</b></div><span class="pe">' + IC.chev + '</span></div></div>';
}
function catWallet(cat) {
  var ws = catWs(cat), n = items(ws), tot = ws.reduce(function (a, w) { return a + w.total; }, 0), liab = cat === 'liab';
  var pc = function (w, cls) { return w ? '<div class="m-wcd ' + cls + '" style="background-color:' + w.col + '"><span class="l">' + IC[w.ic] + esc(wname(w)) + '</span></div>' : ''; };
  return '<div class="m-wal m-wk" data-m="walk" data-v="' + cat + '" style="--w1:' + (liab ? '#6a3043' : 'var(--wal1)') + ';--w2:' + (liab ? '#3d1a27' : 'var(--wal2)') + '">' + pc(ws[1], 'c2') + pc(ws[0], 'c3') +
    '<div class="m-pk"><div class="gh">' + (liab ? IC.loan : IC.trend) + '<div><div class="pn">' + (liab ? T('catL') : T('catA')) + '</div><div class="ps">' + T('nsub', ws.length) + ' · ' + T('nitem', n) + '</div></div></div>' +
    '<div class="pb"><small>' + (liab ? T('totu') : T('tot')) + '</small><b>' + rp(tot) + '</b></div><span class="pe">' + IC.chev + '</span></div></div>';
}
function carHTML(key, slides) {
  return '<div class="m-car" id="m-car" data-k="' + key + '">' + slides.map(function (s) { return '<div class="m-slide">' + s + '</div>'; }).join('') + '</div><div class="m-dots" id="m-dots">' + slides.map(function (_, i) { return '<button data-m="cgo" data-v="' + i + '" aria-label="' + (i + 1) + '" class="' + (i === M[key] ? 'on' : '') + '"></button>'; }).join('') + '</div>';
}
function walL1() { return '<div class="m-carwrap">' + carHTML('c1', ['aset', 'liab'].map(catWallet)) + '</div><div class="m-brow"><span></span><button class="m-rb m-panel" data-m="add" style="color:var(--accent)" aria-label="+">' + IC.plus + '</button></div>'; }
function walL2() {
  var cat = M.wk, ws = catWs(cat);
  return '<div class="m-crumb"><div><b>' + (cat === 'liab' ? T('catL') : T('catA')) + '</b><small>' + T('nsub', ws.length) + '</small></div></div><div class="m-carwrap">' + carHTML('c2', ws.map(walBlock)) + '</div>' +
    '<div class="m-brow"><button class="m-rb m-panel" data-m="crumb" aria-label="' + esc(T('back')) + '">' + IC.back + '</button><button class="m-rb m-panel" data-m="soon" data-v="' + esc(T('addsub')) + '" style="color:var(--accent)" aria-label="+">' + IC.plus + '</button></div>';
}
function dompet() {
  DATA = build();
  if (M.wal && !DATA.ws.some(function (w) { return w.id === M.wal; })) M.wal = null;
  if (M.wal) return detail(DATA.ws.filter(function (w) { return w.id === M.wal; })[0]);
  if (M.wk && !catWs(M.wk).length) M.wk = null;
  return '<div class="m-ph"><div style="display:flex;align-items:center;gap:11px"><span class="m-hico">' + IC.wal + '</span><div><h1>' + T('wal') + '</h1><small>' + T('walsub', DATA.ws.length, items(DATA.ws)) + '</small></div></div><div style="display:flex;gap:8px"><button class="m-rb m-panel" data-m="eye" style="color:var(--muted)">' + (M.hide ? IC.eyeoff : IC.eye) + '</button></div></div>' +
    '<div class="m-vmid">' + (M.wk ? walL2() : walL1()) + '</div>';
}

/* ---- detail dompet ---- */
function deckCards(w) {
  var q = M.q.trim().toLowerCase(); return w.cards.filter(function (c) { return !q || c.n.toLowerCase().indexOf(q) >= 0; });
}
function deckHTML(w, cs) {
  var y0 = 32 * Math.min(Math.max(cs.length - 1, 0), 4) + 2;
  return '<div class="m-deck" id="m-deck" data-y0="' + y0 + '" data-mx="4" data-sp="32" style="height:' + (y0 + 206) + 'px">' + cs.map(function (c) { return cardHTML(c, w); }).join('') + '</div>';
}
function peopleHTML(w, cs) {
  return '<div class="m-panel m-plist">' + cs.map(function (c) {
    var z = !(c.b > 0), sub = c.both ? T('both') : (w.id === 'pi' ? T('wn').pi : T('wn').ups);
    return '<button class="m-prow' + (z ? ' z' : '') + '" data-m="person" data-v="' + esc(c.n) + '"><span class="m-pav">' + esc(initial(c.n)) + '</span><span class="pm"><div class="pn2">' + esc(c.n) + (z ? '<span class="m-chip">' + T('lunas') + '</span>' : '') + '</div><div class="ps2">' + esc(sub) + '</div></span><span class="pa">' + rp(c.b) + '</span></button>';
  }).join('') + (cs.length ? '' : '<div class="m-empty">' + T('empty') + '</div>') + '</div>';
}
function detail(w) {
  var cs = deckCards(w), people = w.type === 'people';
  var brow = '<div class="m-brow"><button class="m-rb m-panel" data-m="back" aria-label="' + esc(T('back')) + '">' + IC.back + '</button><button class="m-rb m-panel" data-m="add" style="color:var(--accent)" aria-label="+">' + IC.plus + '</button></div>';
  return '<div class="m-dpage"><div class="m-cbk"><div style="flex:1;min-width:0"><div class="m-dt">' + esc(wname(w)) + '</div><small class="m-mut">' + (people ? T('npl', w.cards.length) : T('ncard', w.cards.length)) + ' · ' + rp(w.total) + '</small></div></div>' +
    '<div class="m-panel m-srch">' + IC.search + '<input id="m-q2" placeholder="' + esc(people ? T('srchp') : T('srchc')) + '" value="' + esc(M.q) + '"></div>' +
    '<div id="m-dwrap" class="' + (people ? 'm-pp' : '') + '">' + (people ? peopleHTML(w, cs) : (cs.length ? deckHTML(w, cs) + '<div class="m-dnav"><button data-m="dprev">' + IC.cu + '</button><span id="m-dcnt"></span><button data-m="dnext">' + IC.cd + '</button></div>' +
      '<div class="m-cact"><button class="m-panel" data-m="hist">' + IC.hist + T('hist') + '</button><button class="m-panel" data-m="trf">' + IC.trf + T('trf') + '</button><button class="m-panel" id="m-dedit" data-m="edit">' + IC.edit + T('edit') + '</button></div>' + brow : '<div class="m-empty">' + T('empty') + '</div>' + brow)) + '</div>' +
    (people ? brow : '') + '</div>';
}
function curCard() {
  var w = DATA && DATA.ws.filter(function (x) { return x.id === M.wal; })[0]; if (!w) return null;
  var cs = deckCards(w); if (!cs.length) return null; var n = cs.length; return cs[((M.di % n) + n) % n];
}

/* ---- deck (tumpukan kartu) ---- */
function layoutDeckEl(d, key, stag) {
  if (!d) return; var els = $$('.m-dc', d), n = els.length, y0 = +d.dataset.y0, mx = +d.dataset.mx || 2, sp = +d.dataset.sp || 40; if (!n) return; M[key] = ((M[key] % n) + n) % n;
  els.forEach(function (e, i) {
    var off = (i - M[key] + n) % n, k = Math.min(off, mx), v = off <= mx;
    e.style.transition = ''; e.style.transitionDelay = stag ? (off * 38) + 'ms' : '';
    e.style.transform = 'translateY(' + (y0 - sp * k) + 'px) scale(' + (1 - .045 * k) + ')'; e.style.opacity = v ? 1 : 0; e.style.zIndex = n - off;
    e.style.setProperty('--dim', (.06 * k).toFixed(3)); e.style.pointerEvents = v ? 'auto' : 'none'; e.dataset.off = off;
  });
}
function layoutDeck() {
  var d = $('#m-deck'); if (!d) return; layoutDeckEl(d, 'di'); var els = $$('.m-dc', d), cnt = $('#m-dcnt'); if (cnt) cnt.textContent = (M.di + 1) + ' / ' + els.length;
  var f = els.filter(function (e) { return e.dataset.off === '0'; })[0], eb = $('#m-dedit'); if (eb && f) eb.dataset.v = f.dataset.id;
}
var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
function step(d, key, dir) {
  var els = $$('.m-dc', d), n = els.length; if (n < 2) return;
  if (key === 'di' && Date.now() < (step.bz || 0)) return;
  var y0 = +d.dataset.y0, mv = null, t0 = '';
  if (key === 'di' && !RM) { mv = dir > 0 ? els.filter(function (e) { return e.dataset.off === '0'; })[0] : els.filter(function (e) { return +e.dataset.off === n - 1; })[0]; if (mv) t0 = getComputedStyle(mv).transform; }
  M[key] += dir; layoutDeckEl(d, key); if (key === 'di') layoutDeck();
  if (!mv) return;
  var D = 720, mx = +d.dataset.mx || 2, sp = +d.dataset.sp || 40, K = Math.min(n - 1, mx), hid = n > mx + 1,
    slot = 'translateY(' + (y0 - sp * K) + 'px) scale(' + (1 - .045 * K) + ')', front = 'translateY(' + y0 + 'px) scale(1)',
    mid = 'translateY(' + (y0 + 120) + 'px) rotateX(-22deg) scale(1.02)', out = 'translateY(' + (y0 + 250) + 'px) rotateX(-38deg) scale(1.02)', kf;
  step.bz = Date.now() + D * .75; mv.style.transition = 'none'; mv.style.transitionDelay = '';
  if (dir > 0) { kf = [{transform: t0 && t0 !== 'none' ? t0 : front, opacity: 1, offset: 0}, {transform: mid, opacity: 1, offset: .22}, {transform: out, opacity: 1, offset: .45}, {transform: slot, opacity: hid ? 0 : 1, offset: 1}]; mv.style.zIndex = n + 2; setTimeout(function () { mv.style.zIndex = 1; }, D * .45); }
  else { kf = [{transform: slot, opacity: hid ? 0 : 1, offset: 0}, {transform: out, opacity: 1, offset: .55}, {transform: mid, opacity: 1, offset: .78}, {transform: front, opacity: 1, offset: 1}]; mv.style.zIndex = 1; setTimeout(function () { mv.style.zIndex = n + 2; }, D * .55); }
  var an = mv.animate(kf, {duration: D, easing: 'cubic-bezier(.45,.05,.3,1)'});
  an.onfinish = function () { mv.style.transition = ''; layoutDeckEl(d, key); };
}

/* ---- overlay dompet (kartu keluar dari dompet yang diketuk) ---- */
var nwSrc = null, nwGo = null;
function wOpen(src, its, onGo) {
  if (!src || $('#m-nwo')) return; if (!its.length) { if (onGo) onGo(null); return; }
  var r = src.getBoundingClientRect(), y0 = 40 * Math.min(its.length - 1, 2) + 2;
  var cards = its.map(function (x) {
    return '<div class="m-dc" data-id="' + esc(x.id) + '" style="background:linear-gradient(140deg,' + x.col + ',color-mix(in srgb,' + x.col + ' 55%,#000));transform:translateY(' + (y0 + 110) + 'px) scale(.85);opacity:0"><div class="t1"><span class="ai">' + x.ic + '</span><span class="cn">' + esc(x.n) + '</span><span class="cb">' + x.v + '</span></div><span class="cs">' + esc(x.s) + '</span></div>';
  }).join('');
  var cl = src.cloneNode(true); $$('[data-m]', cl).forEach(function (e) { e.removeAttribute('data-m'); }); $$('.m-eye', cl).forEach(function (e) { e.remove(); });
  var pk = $('.m-pk', cl); if (pk) pk.setAttribute('data-m', 'nwrev'); var bg = $('.m-big', cl); if (bg) bg.textContent = rp(DATA.aset - DATA.utang);
  $('#m-ovl2').innerHTML = '<div class="m-nwo" id="m-nwo" data-m="nwclose"><div class="m-owl ' + src.className + '" id="m-owl" style="' + (src.getAttribute('style') || '') + ';left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px"><div class="m-deck m-odeck" id="m-odeck" data-y0="' + y0 + '" style="height:' + (y0 + 142) + 'px;top:' + (PT + 38 - (y0 + 142)) + 'px">' + cards + '</div>' + cl.innerHTML +
    '<button class="m-ogo" data-m="nwgo">' + T('open') + IC.chev + '</button></div></div>';
  nwSrc = src; nwGo = onGo; src.style.visibility = 'hidden'; var mn = $('#m-scr'); if (mn) mn.classList.add('m-push'); M.od = 0; M.nw = true;
  var o = $('#m-owl'), H = window.innerHeight, dy = H * .66 - (PT + BH / 2) - r.top;
  requestAnimationFrame(function () { requestAnimationFrame(function () {
    var n = $('#m-nwo'); if (!n) return; n.classList.add('go'); o.classList.add('go'); o.style.transform = 'translateY(' + dy + 'px) scale(1.04)'; layoutDeckEl($('#m-odeck'), 'od', true);
    setTimeout(function () { var d = $('#m-odeck'); if (d) $$('.m-dc', d).forEach(function (e) { e.style.transitionDelay = ''; }); }, 900);
  }); });
}
function nwOpen() {
  var w = $('#m-nwal'); if (!w || !DATA) return;
  var its = ['aset', 'liab'].map(function (c) { var ws = catWs(c), tot = ws.reduce(function (a, x) { return a + x.total; }, 0);
    return {id: c, col: CATC[c], ic: c === 'liab' ? IC.loan : IC.trend, n: c === 'liab' ? T('catL') : T('catA'), v: rp(tot), s: T('nsub', ws.length) + ' · ' + T('nitem', items(ws))}; });
  wOpen(w, its, function (id) { M.c1 = id === 'liab' ? 1 : 0; M.wk = null; M.wal = null; S.anim = 'fwd'; X.setTab('dompet'); });
}
function walkOpen(cat, el) {
  var ws = catWs(cat);
  wOpen(el, ws.map(function (w) { return {id: w.id, col: w.col, ic: IC[w.ic], n: wname(w), v: rp(w.total), s: T('sec')[w.sec] + ' · ' + (w.type === 'people' ? T('npl', w.cards.length) : T('ncard', w.cards.length))}; }),
    function (id) { M.wk = cat; M.c2 = Math.max(0, ws.map(function (w) { return w.id; }).indexOf(id)); S.anim = 'fwd'; X.render(); window.scrollTo(0, 0); });
}
function wallOpen(wid, el) {
  var w = DATA.ws.filter(function (x) { return x.id === wid; })[0]; if (!w) return;
  wOpen(el, w.cards.map(function (c) { return {id: c.id, col: c.col || w.col, ic: w.type === 'people' ? IC.users : cardIco(c), n: c.n, v: rp(c.b), s: w.type === 'people' ? '' : (CSTY[c.id] && CSTY[c.id].num ? '•••• ' + CSTY[c.id].num : (c.kel || wname(w)))}; }),
    function (id) { M.wal = wid; M.q = ''; var i = w.cards.map(function (c) { return c.id; }).indexOf(id); M.di = i < 0 ? 0 : i; S.anim = 'fwd'; X.render(); window.scrollTo(0, 0); });
}
function nwClose(cb) {
  var o = $('#m-owl'), n = $('#m-nwo'); if (!n) { if (cb) cb(); return; }
  n.classList.remove('go'); o.classList.remove('go'); o.style.transform = 'none'; var mn = $('#m-scr'); if (mn) mn.classList.remove('m-push');
  var d = $('#m-odeck'); if (d) { var y0 = +d.dataset.y0; $$('.m-dc', d).forEach(function (e) { e.style.transitionDelay = ''; e.style.transform = 'translateY(' + (y0 + 110) + 'px) scale(.85)'; e.style.opacity = 0; }); }
  setTimeout(function () { var h = $('#m-ovl2'); if (h) h.innerHTML = ''; if (nwSrc) nwSrc.style.visibility = ''; nwSrc = null; M.nw = false; if (cb) cb(); }, 430);
}

/* ---- carousel (geser kiri-kanan) ---- */
var carDn = null;
function initCar() {
  var c = $('#m-car'); if (!c) return; var key = c.dataset.k, sl = $$('.m-slide', c);
  function fx() {
    var cr = c.getBoundingClientRect(), mid = cr.left + cr.width / 2, best = 0, bd = 1e9;
    sl.forEach(function (s, i) { var r = s.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid), k = Math.min(d / r.width, 1); s.style.transform = 'scale(' + (1 - .09 * k) + ')'; s.style.opacity = 1 - .5 * k; if (d < bd) { bd = d; best = i; } });
    if (M[key] !== best) { M[key] = best; $$('#m-dots button').forEach(function (b, i) { b.classList.toggle('on', i === best); }); }
  }
  c._to = function (i, beh) { var s = sl[i]; if (!s) return; c.scrollTo({left: s.offsetLeft - (c.clientWidth - s.offsetWidth) / 2, behavior: beh || 'smooth'}); };
  c.addEventListener('scroll', fx, {passive: true}); c._to(M[key], 'auto'); fx();
}
document.addEventListener('pointerdown', function (e) { var c = e.target.closest && e.target.closest('.m-car'); if (!c || e.pointerType !== 'mouse') return; carDn = {x: e.clientX, l: c.scrollLeft, m: false, c: c}; c.style.scrollSnapType = 'none'; });
window.addEventListener('pointermove', function (e) { if (!carDn) return; var dx = e.clientX - carDn.x; if (Math.abs(dx) > 5) carDn.m = true; carDn.c.scrollLeft = carDn.l - dx; });
window.addEventListener('pointerup', function () { if (!carDn) return; var d = carDn; carDn = null; d.c.style.scrollSnapType = ''; if (d.m) { window._mcd = Date.now(); if (d.c._to) d.c._to(M[d.c.dataset.k]); } });

/* geser kiri di area kosong = kembali satu tingkat */
var bsw = null;
document.addEventListener('pointerdown', function (e) {
  bsw = null; if (!on() || S.tab !== 'dompet' || S.page || M.sheet || M.nw || !(e.target.closest && e.target.closest('#m-scr'))) return;
  if (e.target.closest('.m-car,.m-deck,.m-dnav,.m-cact,button,input,select,.m-sheet,.m-plist')) return; bsw = {x: e.clientX, y: e.clientY, t: Date.now()};
});
document.addEventListener('pointerup', function (e) {
  if (!bsw) return; var b = bsw, dx = e.clientX - b.x, dy = e.clientY - b.y; bsw = null;
  if (dx < -60 && Math.abs(dx) > Math.abs(dy) * 1.8 && Date.now() - b.t < 800) { if (M.wal || M.wk) back(); else X.setTab('beranda'); }
});
/* pill bawah sembunyi saat menggulir */
(function () {
  var t = 0, away = function () { var b = document.getElementById('m-bar'); if (b) b.classList.toggle('away', !!M.scrolling || (!!M.sheet && M.sheet !== 'catat') || !!(X.m5t && X.m5t.hold()) || !!(X.m5c && X.m5c.isOpen())); };
  window.addEventListener('scroll', function () { M.scrolling = true; away(); clearTimeout(t); t = setTimeout(function () { M.scrolling = false; away(); }, 260); }, {passive: true});
  X.m4away = away;
})();

/* ---- sheet ---- */
function sheetHTML(n) {
  var g = '<div class="m-grip"></div>', f = M.sd || {};
  if (n === 'catat') return g + '<h3>' + T('ct') + '</h3><div class="m-tg" style="margin-top:12px"><button class="m-panel gout" data-m="log" data-v="Expense">' + IC.up + T('cout') + '</button><button class="m-panel gin" data-m="log" data-v="Income">' + IC.down + T('cin') + '</button><button class="m-panel" data-m="log" data-v="Transfer">' + IC.swap + T('ctr') + '</button><button class="m-panel" data-m="log" data-v="Utang/Piutang">' + IC.loan + T('cdb') + '</button></div>';
  if (n === 'user') {
    var us = (S.M && S.M.users) || [S.cfg.user], all = us.length > 1;
    return g + '<h3>' + T('usr') + '</h3><div class="m-sub">' + T('usrs') + esc(S.cfg.user) + '</div>' +
      (all ? '<button class="m-opt m-panel' + ((!S.owner || S.owner === 'Semua') ? ' on' : '') + '" data-m="owner" data-v="Semua"><span class="oi">' + IC.users + '</span><span class="om"><b>' + T('usrall') + '</b><small>' + esc(us.join(' & ')) + '</small></span><span class="ck">' + IC.check + '</span></button>' : '') +
      us.map(function (u) { return '<button class="m-opt m-panel' + (S.owner === u || (!all && u === S.cfg.user) ? ' on' : '') + '" data-m="owner" data-v="' + esc(u) + '"><span class="oi">' + avp(u) + '</span><span class="om"><b>' + esc(u) + '</b><small>' + (u === S.cfg.user ? '✓' : '') + '</small></span><span class="ck">' + IC.check + '</span></button>'; }).join('') +
      '<button class="m-opt m-panel" data-m="photo"><span class="oi">' + IC.edit + '</span><span class="om"><b>' + T('photo') + '</b></span></button>';
  }
  if (n === 'add') return g + '<h3>' + T('addt') + '</h3><div style="margin-top:12px">' +
    [['w', 'wal', T('addw'), T('addws')], ['Piutang', 'down', T('addp'), T('addps')], ['Utang', 'up', T('addu'), T('addus')]].map(function (o) { return '<button class="m-opt m-panel" data-m="addgo" data-v="' + o[0] + '"><span class="oi">' + IC[o[1]] + '</span><span class="om"><b>' + o[2] + '</b><small>' + o[3] + '</small></span></button>'; }).join('') + '</div>';
  if (n === 'cstyle') {
    var st = f.st, sw = SWATCH.map(function (c) { return '<button data-m="cst-col" data-v="' + c + '" class="' + (st.col === c ? 'on' : '') + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join(''),
      sg = [['auto', T('sty0')], ['kredit', T('sty1')], ['min', T('sty2')], ['logo', T('sty3')]].map(function (o) { return '<button data-m="cst-face" data-v="' + o[0] + '" class="' + ((st.face || 'auto') === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('');
    return g + '<h3>' + T('ctitle') + '</h3><div class="m-sub">' + esc(f.c.n) + '</div><div class="m-pvw" id="m-pvw">' + cardHTML(f.c, f.w, 'pv', st) + '</div>' +
      '<div class="m-fld"><label>' + T('numf') + '</label><input id="m-f-num" inputmode="numeric" maxlength="4" value="' + esc(st.num || '') + '" placeholder="2695"></div>' +
      '<div class="m-fld"><label>' + T('sty') + '</label><span class="m-fseg" id="m-fsty">' + sg + '</span></div>' +
      '<div class="m-fld"><label>' + T('colr') + '</label><div class="m-sw" id="m-fcol">' + sw + '</div></div>' +
      '<div class="m-pbtn"><button class="m-panel" data-m="cst-ren">' + IC.edit + T('eren') + '</button><button class="m-panel" data-m="cst-data">' + IC.edit + T('edata') + '</button><button class="m-panel" data-m="cst-save" style="color:var(--accent)">' + IC.check + T('save') + '</button></div>';
  }
  if (n === 'person') {
    var p = f.p, tp = p ? p.tp : 0, tu = p ? p.tu : 0;
    return g + '<div class="m-pav m-pbig">' + esc(initial(f.nama)) + '</div><h3 style="text-align:center">' + esc(f.nama) + '</h3><div class="m-sub" style="text-align:center">' + (tp ? T('wn').pi + ' ' + rp(tp) : '') + (tp && tu ? ' · ' : '') + (tu ? T('wn').ups + ' ' + rp(tu) : '') + (!tp && !tu ? T('lunas') : '') + '</div>' +
      '<div class="m-pbtn"><button class="m-panel" data-m="phist">' + IC.hist + T('phist') + '</button><button class="m-panel" data-m="ppay">' + IC.coin + T('pay') + '</button></div>';
  }
  return g;
}
function openSheet(n, d) { M.sheet = n; M.sd = d || null; $('#m-ovl').innerHTML = '<div class="m-ov" data-m="sclose"><div class="m-sheet">' + sheetHTML(n) + '</div></div>'; barUpdate(); if (X.m4away) X.m4away(); }
function closeSheet(after) {
  var ov = $('.m-ov'); if (!ov) { M.sheet = null; if (X.m4away) X.m4away(); if (after) after(); return; } ov.classList.add('out');
  setTimeout(function () { M.sheet = null; $('#m-ovl').innerHTML = ''; barUpdate(); if (X.m4away) X.m4away(); if (after) after(); }, 240);
}

/* ---- bar bawah (tetap, di luar #app) ---- */
var CUR = '';
function barInit() {
  var b = document.getElementById('m-bar'); if (b) return;
  b = document.createElement('nav'); b.id = 'm-bar'; b.className = 'm-bar';
  var keys = [['beranda', 'home'], ['transaksi', 'rec'], ['catat', 'catat'], ['dompet', 'pie'], ['laporan', 'chart']];
  b.innerHTML = keys.map(function (k) { return '<button class="m-tab" ' + (k[0] === 'catat' ? 'data-m="catat"' : 'data-act="tab" data-v="' + k[0] + '"') + '>' + IC[k[1]] + '<span></span></button>'; }).join('');
  document.body.appendChild(b);
  ['m-ovl2', 'm-ovl'].forEach(function (id) { if (!document.getElementById(id)) { var d = document.createElement('div'); d.id = id; document.body.appendChild(d); } });
}
function barUpdate() {
  var b = document.getElementById('m-bar'); if (!b) return; b.style.display = on() ? '' : 'none';
  var tb = T('tabs'), c = M.sheet === 'catat', keys = ['beranda', 'transaksi', 'catat', 'dompet', 'laporan'];
  $$('.m-tab', b).forEach(function (e, i) { e.querySelector('span').textContent = tb[i]; e.classList.toggle('on', i === 2 ? c : (!c && keys[i] === CUR)); });
}
function nav(cur) { barInit(); CUR = cur; barUpdate(); }

/* ---- setelah render ---- */
function countUp(el, to, dur) {
  if (!el || M.hide || !to || matchMedia('(prefers-reduced-motion:reduce)').matches) return; var t0 = performance.now();
  (function f(now) { var p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = C.fmtRp(Math.round(to * e)); if (p < 1) requestAnimationFrame(f); else el.textContent = C.fmtRp(to); })(t0);
}
function after() {
  var mn = $('#app main'); if (mn) mn.id = 'm-scr';
  var q2 = $('#m-q2'); if (q2) q2.oninput = function (e) {
    M.q = e.target.value; M.di = 0; var w = DATA.ws.filter(function (x) { return x.id === M.wal; })[0], cs = deckCards(w);
    $('#m-dwrap').innerHTML = w.type === 'people' ? peopleHTML(w, cs) : (cs.length ? deckHTML(w, cs) + '<div class="m-dnav"><button data-m="dprev">' + IC.cu + '</button><span id="m-dcnt"></span><button data-m="dnext">' + IC.cd + '</button></div><div class="m-cact"><button class="m-panel" data-m="hist">' + IC.hist + T('hist') + '</button><button class="m-panel" data-m="trf">' + IC.trf + T('trf') + '</button><button class="m-panel" id="m-dedit" data-m="edit">' + IC.edit + T('edit') + '</button></div>' : '<div class="m-empty">' + T('empty') + '</div>'); layoutDeck();
  };
  $$('#app .m-tx, #app .m-dg').forEach(function (e, i) { e.style.setProperty('--i', i); });
  layoutDeck(); initCar();
  if (M.cu && S.tab === 'beranda' && !S.page && DATA && $('#m-nwal')) { M.cu = false; countUp($('#m-nwal .m-big'), DATA.aset - DATA.utang, 750); }
  clearInterval(bellT); bellT = 0;
  if (S.tab === 'beranda' && !S.page && $('#m-bell.has')) {
    var shk = function () { var b = $('#m-bell.has svg'); if (!b) { clearInterval(bellT); bellT = 0; return; } b.classList.remove('m-shake'); void b.getBoundingClientRect(); b.classList.add('m-shake'); };
    setTimeout(shk, 700); bellT = setInterval(shk, 5200);
  }
}
function back() {
  if (M.nw) { nwClose(); return true; } if (M.sheet) { closeSheet(); return true; }
  if (X.m4w && X.m4w.back()) return true;
  if (on() && S.tab === 'dompet' && !S.page && M.wal) { M.wal = null; M.q = ''; M.di = 0; S.anim = 'back'; X.render(); return true; }
  if (on() && S.tab === 'dompet' && !S.page && M.wk) { M.wk = null; S.anim = 'back'; X.render(); return true; }
  return false;
}

/* ---- interaksi ---- */
var st = null, lw = 0, sd = null;
document.addEventListener('pointerdown', function (e) {
  var d = e.target.closest && e.target.closest('.m-deck');
  if (d) { st = {y: e.clientY, d: d, key: d.id === 'm-odeck' ? 'od' : 'di', c: e.target.closest('.m-dc'), drag: false, dy: 0}; return; }
  var g = e.target.closest && e.target.closest('.m-sheet'); if (g) { var r = g.getBoundingClientRect(); if (e.clientY - r.top < 56) sd = {y: e.clientY, g: g, dy: 0}; }
});
document.addEventListener('pointermove', function (e) {
  if (st) {
    var dy = e.clientY - st.y; st.dy = dy; if (Math.abs(dy) > 6) st.drag = true; if (!st.drag) return;
    var els = $$('.m-dc', st.d), y0 = +st.d.dataset.y0, f = els.filter(function (x) { return x.dataset.off === '0'; })[0], nx = els.filter(function (x) { return x.dataset.off === '1'; })[0];
    if (f) { f.style.transition = 'none'; f.style.transitionDelay = ''; f.style.transform = 'translateY(' + (y0 + Math.max(-60, Math.min(150, dy))) + 'px) rotateX(' + (Math.max(0, dy) / 9) + 'deg)'; }
    if (nx && dy > 0) { var p = Math.min(dy / 110, 1); nx.style.transition = 'none'; nx.style.transitionDelay = ''; nx.style.transform = 'translateY(' + (y0 - (+st.d.dataset.sp || 40) * (1 - p)) + 'px) scale(' + (1 - .045 * (1 - p)) + ')'; }
    return;
  }
  if (sd) { var d2 = Math.max(0, e.clientY - sd.y); sd.dy = d2; sd.g.style.animation = 'none'; sd.g.style.transition = 'none'; sd.g.style.transform = 'translateY(' + d2 + 'px)'; }
});
document.addEventListener('pointerup', function () {
  if (st) {
    var s = st; st = null;
    if (s.drag) { if (s.dy > 55) step(s.d, s.key, 1); else if (s.dy < -55) step(s.d, s.key, -1); else { layoutDeckEl(s.d, s.key); if (s.key === 'di') layoutDeck(); } }
    else if (s.c) {
      var off = +s.c.dataset.off;
      if (off === 0 && s.key === 'od') { var id = s.c.dataset.id, g = nwGo; nwClose(function () { if (g) g(id); }); }
      else if (off > 0 && off <= (+s.d.dataset.mx || 2)) { M[s.key] += off; layoutDeckEl(s.d, s.key); if (s.key === 'di') layoutDeck(); }
    }
    return;
  }
  if (sd) { var z = sd; sd = null; if (z.dy > 90) closeSheet(); else { z.g.style.transition = 'transform .28s cubic-bezier(.22,.8,.24,1)'; z.g.style.transform = ''; } }
});
document.addEventListener('wheel', function (e) { var d = e.target.closest && e.target.closest('.m-deck'); if (!d) return; e.preventDefault(); if (Date.now() - lw < 330) return; lw = Date.now(); step(d, d.id === 'm-odeck' ? 'od' : 'di', e.deltaY > 0 ? 1 : -1); }, {passive: false});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') back(); });

function cstSync() { var e = $('#m-f-num'); if (e && M.sd && M.sd.st) M.sd.st.num = String(e.value).replace(/\D/g, '').slice(-4); }
function cstUpd() {
  var d = M.sd, pv = $('#m-pvw'); if (!d || !pv) return; pv.innerHTML = cardHTML(d.c, d.w, 'pv', d.st);
  $$('#m-fsty button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === (d.st.face || 'auto')); });
  $$('#m-fcol button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === d.st.col); });
}
document.addEventListener('input', function (e) { if (M.sheet === 'cstyle' && e.target && e.target.id === 'm-f-num') { cstSync(); cstUpd(); } });
function openWallet(id) { M.wal = id; M.q = ''; M.di = 0; S.anim = 'fwd'; if (S.tab !== 'dompet') { S.tab = 'dompet'; S.page = null; S.stack = []; } X.render(); window.scrollTo(0, 0); }
function toggleHide() { M.hide = !M.hide; try { localStorage.setItem('doit_hide', M.hide ? '1' : '0'); } catch (e) {} X.render(); var mn = $('#m-scr'); if (mn) { mn.classList.add('m-bl'); setTimeout(function () { mn.classList.remove('m-bl'); }, 520); } }
document.addEventListener('click', function (e) {
  var el = e.target.closest && e.target.closest('[data-m]'); if (!el || !on()) return;
  var a = el.dataset.m, v = el.dataset.v;
  if (el.closest('.m-car') && Date.now() - (window._mcd || 0) < 320) return;
  if (a === 'sclose' && e.target !== el) return;
  if (a === 'nwclose' && e.target.closest('.m-owl')) return;
  var slOf = function () { var sl = el.closest('.m-slide'), c = $('#m-car'); return sl && c ? [].indexOf.call(c.children, sl) : -1; };
  if (a === 'nw') nwOpen();
  else if (a === 'nwclose') nwClose();
  else if (a === 'nwrev') nwClose();
  else if (a === 'nwgo') { var fo = $('#m-odeck .m-dc[data-off="0"]'), g2 = nwGo, id2 = fo && fo.dataset.id; nwClose(function () { if (g2) g2(id2); }); }
  else if (a === 'walcat') { M.c1 = v === 'liab' ? 1 : 0; M.wk = null; M.wal = null; S.anim = 'fwd'; X.setTab('dompet'); }
  else if (a === 'walk') { var i1 = slOf(); if (i1 >= 0 && i1 !== M.c1) $('#m-car')._to(i1); else walkOpen(v, el); }
  else if (a === 'wal') { var i2 = slOf(); if (i2 >= 0 && i2 !== M.c2) $('#m-car')._to(i2); else wallOpen(v, el); }
  else if (a === 'cgo') { var cc = $('#m-car'); if (cc && cc._to) cc._to(+v); }
  else if (a === 'crumb') { M.wk = null; S.anim = 'back'; X.render(); }
  else if (a === 'soon') X.toast(T('soon') + v);
  else if (a === 'cst-face' || a === 'cst-col') { cstSync(); if (a === 'cst-face') M.sd.st.face = v; else M.sd.st.col = v; cstUpd(); }
  else if (a === 'cst-save') { cstSync(); var s0 = M.sd.st; CSTY[M.sd.c.id] = {face: s0.face || 'auto', col: s0.col || '', num: s0.num || ''}; cstSave(); closeSheet(function () { X.render(); }); }
  else if (a === 'cst-ren') { var cc = M.sd && M.sd.c; closeSheet(function () { if (cc && X.openUbahAkun) X.openUbahAkun(cc.n); }); }
  else if (a === 'cst-data') { var kd = M.sd && M.sd.c && M.sd.c.kode; closeSheet(function () { if (kd) X.openPage('asset', kd); }); }
  else if (a === 'back') back();
  else if (a === 'sec') { M.cl[v] = !M.cl[v]; el.classList.toggle('cl'); }
  else if (a === 'eye') { e.stopPropagation(); toggleHide(); }
  else if (a === 'add') { e.stopPropagation(); openSheet('add'); }
  else if (a === 'user') openSheet('user');
  else if (a === 'catat') { if (M.sheet === 'catat') closeSheet(); else openSheet('catat'); }
  else if (a === 'sclose') closeSheet();
  else if (a === 'dprev') step($('#m-deck'), 'di', -1);
  else if (a === 'dnext') step($('#m-deck'), 'di', 1);
  else if (a === 'owner') closeSheet(function () { M.cu = true; X.A.owner({dataset: {v: v}}); });
  else if (a === 'photo') closeSheet(function () { X.A['av-open'](); });
  else if (a === 'log') closeSheet(function () { var ini = v === 'Utang/Piutang' ? {jenis: v, subJenis: 'Beri pinjaman'} : {jenis: v}; if (X.m5c) X.m5c.open(ini); else X.openForm(ini); });
  else if (a === 'addgo') closeSheet(function () { if (v === 'w') X.A['w-open'](); else X.A['loan-new']({dataset: {v: v}}); });
  else if (a === 'person') { var w = DATA.ws.filter(function (x) { return x.id === (M.wl2 || M.wal); })[0], c = w && w.cards.filter(function (x) { return x.n === v; })[0]; openSheet('person', {nama: v, p: c && c.p || (DATA.D.people.filter(function (p) { return p.nama === v; })[0])}); }
  else if (a === 'phist') closeSheet(function () { X.openPage('debts'); });
  else if (a === 'ppay') { var p = M.sd && M.sd.p, l = p && (p.piutang[0] || p.utang[0]); closeSheet(function () { if (l) X.A['loan-pay']({dataset: {id: l.id}}); else X.toast(T('noloan')); }); }
  else if (a === 'hist') { var c2 = curCard(); if (c2 && c2.kode) X.openPage('asset', c2.kode); }
  else if (a === 'edit') { var c4 = curCard(), w4 = DATA.ws.filter(function (x) { return x.id === M.wal; })[0]; if (c4 && w4) { var s4 = CSTY[c4.id] || {}; openSheet('cstyle', {c: c4, w: w4, st: {face: s4.face || 'auto', col: s4.col || c4.col, num: s4.num || ''}}); } }
  else if (a === 'trf') { var c3 = curCard(), i3 = {jenis: 'Transfer', dompet: c3 && c3.n}; if (X.m5c) X.m5c.open(i3); else X.openForm(i3); }
});

/* ---- ekspor ---- */
X.m4 = {data: function () { return build(); }, on: on, header: header, home: home, dompet: dompet, nav: nav, after: after, back: back, state: M,
  int: {build: build, data: function () { return DATA; }, setData: function (d) { DATA = d; }, T: T, IC: IC, rp: rp, nm: nm, wname: wname, inCat: inCat, items: items, avp: avp, curUser: curUser, ytdPill: ytdPill, clkRow: clkRow, initial: initial, openSheet: openSheet, closeSheet: closeSheet, barUpdate: barUpdate, CSTY: CSTY, cardIco: cardIco, toggleHide: toggleHide, dayLabel: dayLabel, recent: recent, tod: tod, sheetHTML: sheetHTML}};
window.addEventListener('resize', (function () { var was = on(); return function () { var n = on(); if (n !== was) { was = n; if (S.cfg) X.render(); barUpdate(); } }; })());

})();
