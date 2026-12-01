if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v400'] = '4.0.4';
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
  tabs: ['Beranda', 'Transaksi', 'Catat', 'Dompet', 'Laporan'],
  wal: 'Dompet', walsub: function (a, b) { return a + ' dompet · ' + b + ' item'; }, srch: 'Cari dompet atau kartu…', srchc: 'Cari…', srchp: 'Cari nama…',
  tot: 'Total saldo', totu: 'Total utang', ncard: function (n) { return n + ' kartu'; }, npl: function (n) { return n + ' orang'; }, hist: 'Riwayat', trf: 'Transfer', edit: 'Edit',
  sec: {lancar: 'Aset Lancar', tl: 'Aset Tidak Lancar', tetap: 'Aset Tetap', liab: 'Liabilitas'},
  wn: {cash: 'Cash', bank: 'Bank', ew: 'E-wallet', pi: 'Piutang', inv: 'Investasi', prop: 'Properti', veh: 'Kendaraan', ele: 'Elektronik', oth: 'Lainnya', ups: 'Utang Jangka Pendek', upj: 'Utang Jangka Panjang'},
  usr: 'Tampilkan data', usrs: 'Pilih data siapa yang ditampilkan. Kamu masuk sebagai ', usrall: 'Semua (bersama)', photo: 'Ubah foto profil', photos: 'Atur foto profil',
  addt: 'Tambah', addw: 'Tambah dompet / rekening', addws: 'Rekening, e-wallet, atau investasi baru', addp: 'Catat piutang', addps: 'Orang berutang kepadamu', addu: 'Catat utang', addus: 'Kamu berutang kepada orang',
  ct: 'Catat transaksi', cout: 'Pengeluaran', cin: 'Pendapatan', ctr: 'Transfer', cdb: 'Utang / Piutang',
  open: 'Buka Dompet', eqa: 'Aset', equ: 'Utang', eqn: 'Net Worth', lunas: 'Lunas', pay: 'Catat pelunasan', phist: 'Riwayat', empty: 'Belum ada data.', noloan: 'Tidak ada pinjaman terbuka.',
  pal: 'Otomatis (ikut pengguna)', both: 'Piutang & utang', hint: 'Geser untuk memutar kartu', today: 'Hari ini', yday: 'Kemarin'
}, en: {
  pagi: 'Good Morning', siang: 'Good Afternoon', sore: 'Good Evening', malam: 'Good Night',
  sp: "Don't forget to log your breakfast spending today.", ss: 'Logged your lunch yet? Check your latest balance too.', so: "Check your latest balance and tidy up today's records.", sm: 'Before bed, make sure all of today’s transactions are logged.',
  nw: 'Net Worth', aset: 'Assets', utang: 'Debts', add: 'Wallet / card', qin: 'Income', qout: 'Expenses', qas: 'Portfolio', qdb: 'Debts & Loans', qmore: 'More',
  jt: function (n) { return n + ' recurring due'; }, bg: function (n) { return n + ' budgets need attention'; },
  rec: 'Recent transactions', all: 'See all', min: 'Income this month', mout: 'Spent this month',
  tabs: ['Home', 'Transactions', 'Log', 'Wallet', 'Reports'],
  wal: 'Wallet', walsub: function (a, b) { return a + ' wallets · ' + b + ' items'; }, srch: 'Search wallets or cards…', srchc: 'Search…', srchp: 'Search name…',
  tot: 'Total balance', totu: 'Total debt', ncard: function (n) { return n + ' cards'; }, npl: function (n) { return n + ' people'; }, hist: 'History', trf: 'Transfer', edit: 'Edit',
  sec: {lancar: 'Current Assets', tl: 'Non-current Assets', tetap: 'Fixed Assets', liab: 'Liabilities'},
  wn: {cash: 'Cash', bank: 'Bank', ew: 'E-wallet', pi: 'Receivables', inv: 'Investments', prop: 'Property', veh: 'Vehicles', ele: 'Electronics', oth: 'Other', ups: 'Short-term Debt', upj: 'Long-term Debt'},
  usr: 'Show data for', usrs: 'Choose whose data to show. You are signed in as ', usrall: 'Everyone (shared)', photo: 'Change profile photo', photos: 'Manage profile photos',
  addt: 'Add', addw: 'Add wallet / account', addws: 'New account, e-wallet or investment', addp: 'Log a receivable', addps: 'Someone owes you', addu: 'Log a debt', addus: 'You owe someone',
  ct: 'Log a transaction', cout: 'Expense', cin: 'Income', ctr: 'Transfer', cdb: 'Debt / Loan',
  open: 'Open Wallet', eqa: 'Assets', equ: 'Debts', eqn: 'Net Worth', lunas: 'Settled', pay: 'Log settlement', phist: 'History', empty: 'No data yet.', noloan: 'No open loans.',
  pal: 'Auto (follows user)', both: 'Receivable & debt', hint: 'Swipe to rotate the cards', today: 'Today', yday: 'Yesterday'
}};
function T(k, a, b) { var d = L4[S.pref.lang] || L4.id, v = d[k]; return typeof v === 'function' ? v(a, b) : v; }
function esc2(s) { return esc(s); }

/* ---- keadaan ---- */
var M = {hide: false, cl: {}, wal: null, di: 0, od: 0, nw: false, cu: true, q: '', sheet: null, sd: null, bell: true};
try { M.hide = localStorage.getItem('doit_hide') === '1'; } catch (e) {}
var DATA = null;
/* 'doit.legacy' hanya untuk uji regresi tampilan lama; pengguna tidak punya pengaturan ini */
var LEGACY = false; try { LEGACY = localStorage.getItem('doit.legacy') === '1'; } catch (e) {}
function on() { return window.innerWidth < 820 && !LEGACY; }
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
  function wk(k) { if (!W[k]) { var d = WT[k]; W[k] = {id: k, sec: d[0], ic: d[1], col: d[2], type: 'cards', total: 0, cards: []}; } return W[k]; }
  function card(r, kel, w) { var dd = dm[r.kode] || {}; return {id: String(r.kode), kode: r.kode, n: r.nama, b: r.jumlah, o: dd.Pemilik || '', num: r.kode, kel: kel, col: w.col}; }
  bs.aset.groups.forEach(function (g) { g.rows.forEach(function (r) { var w = wk(wkey(g.nama, r.nama)); w.total += r.jumlah; w.cards.push(card(r, g.nama, w)); }); });
  bs.liabilitas.groups.forEach(function (g) { g.rows.forEach(function (r) { var w = wk(/panjang/i.test(g.nama) ? 'upj' : 'ups'); w.total += r.jumlah; w.cards.push(card(r, g.nama, w)); }); });
  ['pi', 'ups'].forEach(function (k) {
    var w = W[k]; if (!w) return;
    var ppl = D.people.filter(function (p) { return k === 'pi' ? p.tp > 0 : p.tu > 0; });
    if (ppl.length) { w.type = 'people'; w.cards = ppl.map(function (p) { return {id: 'p:' + p.nama, n: p.nama, b: k === 'pi' ? p.tp : p.tu, kind: k, both: p.tp > 0 && p.tu > 0, p: p}; }); }
  });
  var ws = ORDER.filter(function (k) { return W[k]; }).map(function (k) { var w = W[k]; w.c0 = w.cards.slice(); w.cards.sort(function (a, b) { return b.b - a.b; }); w.cards.forEach(function (c, i) { c.col = shade(w.col, i); }); return w; });
  var pk2 = []; ws.forEach(function (w) { if (pk2.length < 2 && w.type !== 'people' && (w.c0 || [])[0]) pk2.push({c: w.c0[0], w: w}); });
  return {ws: ws, peek: pk2, aset: bs.aset.total, utang: bs.liabilitas.total, f: f, D: D};
}
function wname(w) { return T('wn')[w.id]; }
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
  if (S.tab === 'transaksi' || S.tab === 'laporan') h += '<h1 class="m-pt">' + esc(S.tab === 'transaksi' ? X.t('nav.tx') : X.t('nav.report')) + '</h1>';
  return h;
}

/* ---- beranda ---- */
function tod() { var h = new Date().getHours(); return h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam'; }
var PT = 64, BH = 172, bellT = 0;
function peekHTML() {
  var pk = (DATA.peek || []).slice(), cls = ['c2', 'c3'], off = 2 - pk.length;
  return pk.slice().reverse().map(function (o, i) { var c = o.c; return '<div class="m-wcd ' + cls[i + off] + '" style="background:' + (c.col || o.w.col) + '" data-m="nw"><span class="l">' + cardIco(c, 14) + esc(c.n) + '</span><i>' + nm(c.b) + '</i></div>'; }).join('');
}
function pocketHTML(eye) {
  return '<div class="m-pk" data-m="nw"><div class="lb">' + T('nw') + '</div><div class="m-big">' + rp(DATA.aset - DATA.utang) + '</div>' +
    '<div class="m-al"><span class="a">' + IC.trend + T('aset') + ' <b>' + sn(DATA.aset) + '</b></span><span class="u">' + IC.loan + T('utang') + ' <b>' + sn(DATA.utang) + '</b></span></div>' +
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

/* ---- dompet ---- */
function walBlock(w) {
  var cs = w.cards, n = cs.length, pk = cs.slice(0, 3).reverse(), cls = ['c1', 'c2', 'c3'], off = 3 - pk.length;
  return '<div class="m-wal" data-m="wal" data-v="' + w.id + '" style="--w1:' + w.col + ';--w2:color-mix(in srgb,' + w.col + ' 55%,#000)">' +
    pk.map(function (c, i) { return '<div class="m-wcd ' + cls[i + off] + '" style="background:' + c.col + '"><span class="l">' + (w.type === 'people' ? IC.users : cardIco(c, 14)) + esc(c.n) + '</span><i>' + nm(c.b) + '</i></div>'; }).join('') +
    '<div class="m-pk"><div class="gh">' + IC[w.ic] + '<div><div class="pn">' + esc(wname(w)) + '</div><div class="ps">' + (w.type === 'people' ? T('npl', n) : T('ncard', n)) + '</div></div></div>' +
    '<div class="pb"><small>' + (w.sec === 'liab' ? T('totu') : T('tot')) + '</small><b>' + rp(w.total) + '</b></div><span class="pe">' + IC.chev + '</span></div></div>';
}
function cardIco(c, sz) {
  var h = X.assetIco ? X.assetIco('akun', c.n, c.n, c.kel) : ''; return h || IC.wal;
}
function secList(ws, q) {
  var h = '';
  SECS.forEach(function (s) {
    var l = ws.filter(function (w) { return w.sec === s; }).filter(function (w) { return !q || wname(w).toLowerCase().indexOf(q) >= 0 || w.cards.some(function (c) { return c.n.toLowerCase().indexOf(q) >= 0; }); });
    if (!l.length) return;
    var sub = l.reduce(function (a, w) { return a + w.total; }, 0), cl = M.cl[s] && !q;
    h += '<div class="m-sec' + (cl ? ' cl' : '') + '" data-m="sec" data-v="' + s + '"><span>' + T('sec')[s] + '</span><span>' + rp(sub) + IC.cd + '</span></div><div class="m-sc"><div>' + l.map(walBlock).join('') + '</div></div>';
  });
  return h || '<div class="m-empty">' + T('empty') + '</div>';
}
function dompet() {
  DATA = build();
  if (M.wal && !DATA.ws.some(function (w) { return w.id === M.wal; })) M.wal = null;
  if (M.wal) return detail(DATA.ws.filter(function (w) { return w.id === M.wal; })[0]);
  var a = DATA.aset, u = DATA.utang;
  return '<div class="m-ph"><div><h1>' + T('wal') + '</h1><small>' + T('walsub', DATA.ws.length, items(DATA.ws)) + '</small></div><div style="display:flex;gap:8px"><button class="m-rb m-panel" data-m="eye" style="color:var(--muted)">' + (M.hide ? IC.eyeoff : IC.eye) + '</button><button class="m-rb m-panel" data-m="add" style="color:var(--accent)">' + IC.plus + '</button></div></div>' +
    '<div class="m-panel m-neraca"><div class="m-nr"><span>' + T('eqa') + '</span><b>' + rp(a) + '</b></div><div class="m-nr"><span>' + T('equ') + '</span><b>' + (M.hide ? 'Rp ••••••' : '− ' + C.fmtRp(u)) + '</b></div><div class="m-nl"></div><div class="m-nr tot"><span>' + T('eqn') + '</span><b>' + rp(a - u) + '</b></div></div>' +
    '<div class="m-panel m-srch">' + IC.search + '<input id="m-q" placeholder="' + esc(T('srch')) + '" value="' + esc(M.q) + '"></div><div id="m-wl">' + secList(DATA.ws, M.q.trim().toLowerCase()) + '</div>';
}

/* ---- detail dompet ---- */
function deckCards(w) {
  var q = M.q.trim().toLowerCase(); return w.cards.filter(function (c) { return !q || c.n.toLowerCase().indexOf(q) >= 0; });
}
function deckHTML(w, cs) {
  var y0 = 40 * Math.min(Math.max(cs.length - 1, 0), 4) + 2;
  return '<div class="m-deck" id="m-deck" data-y0="' + y0 + '" style="height:' + (y0 + 222) + 'px">' + cs.map(function (c) {
    return '<div class="m-dc" data-id="' + esc(c.id) + '" style="background:linear-gradient(140deg,' + c.col + ',color-mix(in srgb,' + c.col + ' 55%,#000))"><div class="t1"><span class="ai">' + cardIco(c) + '</span><span class="cn">' + esc(c.n) + '</span><span class="cb">' + sn(c.b) + '</span></div>' +
      '<span class="cs">' + esc(wname(w)) + '</span><span class="num">' + (M.hide ? '••••' : esc(c.num)) + '</span><span class="ow">' + esc(c.o) + '</span></div>';
  }).join('') + '</div>';
}
function peopleHTML(w, cs) {
  return '<div class="m-panel m-plist">' + cs.map(function (c) {
    var z = !(c.b > 0), sub = c.both ? T('both') : (w.id === 'pi' ? T('wn').pi : T('wn').ups);
    return '<button class="m-prow' + (z ? ' z' : '') + '" data-m="person" data-v="' + esc(c.n) + '"><span class="m-pav">' + esc(initial(c.n)) + '</span><span class="pm"><div class="pn2">' + esc(c.n) + (z ? '<span class="m-chip">' + T('lunas') + '</span>' : '') + '</div><div class="ps2">' + esc(sub) + '</div></span><span class="pa">' + rp(c.b) + '</span></button>';
  }).join('') + (cs.length ? '' : '<div class="m-empty">' + T('empty') + '</div>') + '</div>';
}
function detail(w) {
  var cs = deckCards(w), people = w.type === 'people';
  return '<div class="m-dpage"><div class="m-cbk"><button class="m-rb m-panel" data-m="back">' + IC.back + '</button><div style="flex:1;min-width:0"><div class="m-dt">' + esc(wname(w)) + '</div><small class="m-mut">' + (people ? T('npl', w.cards.length) : T('ncard', w.cards.length)) + ' · ' + rp(w.total) + '</small></div><button class="m-rb m-panel" data-m="add" style="color:var(--accent)">' + IC.plus + '</button></div>' +
    '<div class="m-panel m-srch">' + IC.search + '<input id="m-q2" placeholder="' + esc(people ? T('srchp') : T('srchc')) + '" value="' + esc(M.q) + '"></div>' +
    '<div id="m-dwrap" class="' + (people ? 'm-pp' : '') + '">' + (people ? peopleHTML(w, cs) : (cs.length ? deckHTML(w, cs) + '<div class="m-dnav"><button data-m="dprev">' + IC.cu + '</button><span id="m-dcnt"></span><button data-m="dnext">' + IC.cd + '</button></div><div class="m-hint">' + T('hint') + '</div>' +
      '<div class="m-cact"><button class="m-panel" data-m="hist">' + IC.hist + T('hist') + '</button><button class="m-panel" data-m="trf">' + IC.trf + T('trf') + '</button><button class="m-panel" data-m="edit">' + IC.edit + T('edit') + '</button></div>' : '<div class="m-empty">' + T('empty') + '</div>')) + '</div></div>';
}
function curCard() {
  var w = DATA && DATA.ws.filter(function (x) { return x.id === M.wal; })[0]; if (!w) return null;
  var cs = deckCards(w); if (!cs.length) return null; var n = cs.length; return cs[((M.di % n) + n) % n];
}

/* ---- deck (tumpukan kartu) ---- */
function layoutDeckEl(d, key, stag) {
  if (!d) return; var els = $$('.m-dc', d), n = els.length, y0 = +d.dataset.y0; if (!n) return; M[key] = ((M[key] % n) + n) % n;
  els.forEach(function (e, i) {
    var off = (i - M[key] + n) % n, k = Math.min(off, 5), v = off <= 4;
    e.style.transition = ''; e.style.transitionDelay = stag ? (off * 38) + 'ms' : '';
    e.style.transform = 'translateY(' + (y0 - 40 * k) + 'px) scale(' + (1 - .05 * k) + ')'; e.style.opacity = v ? 1 : 0; e.style.zIndex = n - off;
    e.style.filter = 'brightness(' + (1 - .07 * k) + ')'; e.style.pointerEvents = v ? 'auto' : 'none'; e.dataset.off = off;
  });
}
function layoutDeck() {
  var d = $('#m-deck'); if (!d) return; layoutDeckEl(d, 'di'); var cnt = $('#m-dcnt'); if (cnt) cnt.textContent = (M.di + 1) + ' / ' + $$('.m-dc', d).length;
}
function step(d, key, dir) { var n = $$('.m-dc', d).length; if (n < 2) return; M[key] += dir; layoutDeckEl(d, key); if (key === 'di') layoutDeck(); }

/* ---- overlay dompet (tumpukan dari Net Worth) ---- */
function nwOpen() {
  var w = $('#m-nwal'); if (!w || $('#m-nwo') || !DATA) return;
  var r = w.getBoundingClientRect(), ws = DATA.ws, y0 = 40 * Math.min(ws.length - 1, 4) + 2;
  var cards = ws.map(function (x) {
    return '<div class="m-dc" data-id="' + x.id + '" style="background:linear-gradient(140deg,' + x.col + ',color-mix(in srgb,' + x.col + ' 55%,#000));transform:translateY(' + (y0 + 110) + 'px) scale(.85);opacity:0"><div class="t1"><span class="ai">' + IC[x.ic] + '</span><span class="cn">' + esc(wname(x)) + '</span><span class="cb">' + sn(x.total) + '</span></div><span class="cs">' + T('sec')[x.sec] + ' · ' + (x.type === 'people' ? T('npl', x.cards.length) : T('ncard', x.cards.length)) + '</span></div>';
  }).join('');
  $('#m-ovl2').innerHTML = '<div class="m-nwo" id="m-nwo" data-m="nwclose"><div class="m-owl m-wal m-hm" id="m-owl" style="left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px"><div class="m-deck m-odeck" id="m-odeck" data-y0="' + y0 + '" style="height:' + (y0 + 142) + 'px;top:' + (PT + 38 - (y0 + 142)) + 'px">' + cards + '</div>' + peekHTML() + pocketHTML(false) +
    '<button class="m-ogo" data-m="nwgo">' + T('open') + IC.chev + '</button></div></div>';
  w.style.visibility = 'hidden'; var mn = $('#m-scr'); if (mn) mn.classList.add('m-push'); M.od = 0; M.nw = true;
  var o = $('#m-owl'), H = window.innerHeight, dy = H * .66 - (PT + BH / 2) - r.top;
  requestAnimationFrame(function () { requestAnimationFrame(function () {
    var n = $('#m-nwo'); if (!n) return; n.classList.add('go'); o.classList.add('go'); o.style.transform = 'translateY(' + dy + 'px) scale(1.04)'; layoutDeckEl($('#m-odeck'), 'od', true);
    setTimeout(function () { var d = $('#m-odeck'); if (d) $$('.m-dc', d).forEach(function (e) { e.style.transitionDelay = ''; }); }, 900);
  }); });
}
function nwClose(cb) {
  var o = $('#m-owl'), n = $('#m-nwo'); if (!n) { if (cb) cb(); return; }
  n.classList.remove('go'); o.classList.remove('go'); o.style.transform = 'none'; var mn = $('#m-scr'); if (mn) mn.classList.remove('m-push');
  var d = $('#m-odeck'); if (d) { var y0 = +d.dataset.y0; $$('.m-dc', d).forEach(function (e) { e.style.transitionDelay = ''; e.style.transform = 'translateY(' + (y0 + 110) + 'px) scale(.85)'; e.style.opacity = 0; }); }
  setTimeout(function () { var h = $('#m-ovl2'); if (h) h.innerHTML = ''; var w = $('#m-nwal'); if (w) w.style.visibility = ''; M.nw = false; if (cb) cb(); }, 430);
}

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
  if (n === 'person') {
    var p = f.p, tp = p ? p.tp : 0, tu = p ? p.tu : 0;
    return g + '<div class="m-pav m-pbig">' + esc(initial(f.nama)) + '</div><h3 style="text-align:center">' + esc(f.nama) + '</h3><div class="m-sub" style="text-align:center">' + (tp ? T('wn').pi + ' ' + rp(tp) : '') + (tp && tu ? ' · ' : '') + (tu ? T('wn').ups + ' ' + rp(tu) : '') + (!tp && !tu ? T('lunas') : '') + '</div>' +
      '<div class="m-pbtn"><button class="m-panel" data-m="phist">' + IC.hist + T('phist') + '</button><button class="m-panel" data-m="ppay">' + IC.coin + T('pay') + '</button></div>';
  }
  return g;
}
function openSheet(n, d) { M.sheet = n; M.sd = d || null; $('#m-ovl').innerHTML = '<div class="m-ov" data-m="sclose"><div class="m-sheet">' + sheetHTML(n) + '</div></div>'; barUpdate(); }
function closeSheet(after) {
  var ov = $('.m-ov'); if (!ov) { M.sheet = null; if (after) after(); return; } ov.classList.add('out');
  setTimeout(function () { M.sheet = null; $('#m-ovl').innerHTML = ''; barUpdate(); if (after) after(); }, 240);
}

/* ---- bar bawah (tetap, di luar #app) ---- */
var CUR = '';
function barInit() {
  var b = document.getElementById('m-bar'); if (b) return;
  b = document.createElement('nav'); b.id = 'm-bar'; b.className = 'm-bar';
  var keys = [['beranda', 'home'], ['transaksi', 'rec'], ['catat', 'catat'], ['dompet', 'wal'], ['laporan', 'chart']];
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
  var q = $('#m-q'); if (q) q.oninput = function (e) { M.q = e.target.value; $('#m-wl').innerHTML = secList(DATA.ws, M.q.trim().toLowerCase()); };
  var q2 = $('#m-q2'); if (q2) q2.oninput = function (e) {
    M.q = e.target.value; M.di = 0; var w = DATA.ws.filter(function (x) { return x.id === M.wal; })[0], cs = deckCards(w);
    $('#m-dwrap').innerHTML = w.type === 'people' ? peopleHTML(w, cs) : (cs.length ? deckHTML(w, cs) + '<div class="m-dnav"><button data-m="dprev">' + IC.cu + '</button><span id="m-dcnt"></span><button data-m="dnext">' + IC.cd + '</button></div>' : '<div class="m-empty">' + T('empty') + '</div>'); layoutDeck();
  };
  $$('#app .m-tx, #app .m-dg').forEach(function (e, i) { e.style.setProperty('--i', i); });
  layoutDeck();
  if (M.cu && S.tab === 'beranda' && !S.page && DATA && $('#m-nwal')) { M.cu = false; countUp($('#m-nwal .m-big'), DATA.aset - DATA.utang, 750); }
  clearInterval(bellT); bellT = 0;
  if (S.tab === 'beranda' && !S.page && $('#m-bell.has')) {
    var shk = function () { var b = $('#m-bell.has svg'); if (!b) { clearInterval(bellT); bellT = 0; return; } b.classList.remove('m-shake'); void b.getBoundingClientRect(); b.classList.add('m-shake'); };
    setTimeout(shk, 700); bellT = setInterval(shk, 5200);
  }
}
function back() {
  if (M.nw) { nwClose(); return true; } if (M.sheet) { closeSheet(); return true; }
  if (on() && S.tab === 'dompet' && M.wal) { M.wal = null; M.q = ''; M.di = 0; S.anim = 'back'; X.render(); return true; }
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
    if (nx && dy > 0) { var p = Math.min(dy / 110, 1); nx.style.transition = 'none'; nx.style.transitionDelay = ''; nx.style.transform = 'translateY(' + (y0 - 40 * (1 - p)) + 'px) scale(' + (1 - .05 * (1 - p)) + ')'; }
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
      if (off === 0 && s.key === 'od') { var id = s.c.dataset.id; nwClose(function () { openWallet(id); }); }
      else if (off > 0 && off <= 4) { M[s.key] += off; layoutDeckEl(s.d, s.key); if (s.key === 'di') layoutDeck(); }
    }
    return;
  }
  if (sd) { var z = sd; sd = null; if (z.dy > 90) closeSheet(); else { z.g.style.transition = 'transform .28s cubic-bezier(.22,.8,.24,1)'; z.g.style.transform = ''; } }
});
document.addEventListener('wheel', function (e) { var d = e.target.closest && e.target.closest('.m-deck'); if (!d) return; e.preventDefault(); if (Date.now() - lw < 330) return; lw = Date.now(); step(d, d.id === 'm-odeck' ? 'od' : 'di', e.deltaY > 0 ? 1 : -1); }, {passive: false});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') back(); });

function openWallet(id) { M.wal = id; M.q = ''; M.di = 0; S.anim = 'fwd'; if (S.tab !== 'dompet') { S.tab = 'dompet'; S.page = null; S.stack = []; } X.render(); window.scrollTo(0, 0); }
function toggleHide() { M.hide = !M.hide; try { localStorage.setItem('doit_hide', M.hide ? '1' : '0'); } catch (e) {} X.render(); var mn = $('#m-scr'); if (mn) { mn.classList.add('m-bl'); setTimeout(function () { mn.classList.remove('m-bl'); }, 520); } }
document.addEventListener('click', function (e) {
  var el = e.target.closest && e.target.closest('[data-m]'); if (!el || !on()) return;
  var a = el.dataset.m, v = el.dataset.v;
  if ((a === 'sclose' || a === 'nwclose') && e.target !== el) return;
  if (a === 'nw') nwOpen();
  else if (a === 'nwclose') nwClose();
  else if (a === 'nwgo') nwClose(function () { M.wal = null; S.anim = 'fwd'; X.setTab('dompet'); });
  else if (a === 'wal') openWallet(v);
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
  else if (a === 'log') closeSheet(function () { X.openForm(v === 'Utang/Piutang' ? {jenis: v, subJenis: 'Beri pinjaman'} : {jenis: v}); });
  else if (a === 'addgo') closeSheet(function () { if (v === 'w') X.A['w-open'](); else X.A['loan-new']({dataset: {v: v}}); });
  else if (a === 'person') { var w = DATA.ws.filter(function (x) { return x.id === M.wal; })[0], c = w && w.cards.filter(function (x) { return x.n === v; })[0]; openSheet('person', {nama: v, p: c && c.p || (DATA.D.people.filter(function (p) { return p.nama === v; })[0])}); }
  else if (a === 'phist') closeSheet(function () { X.openPage('debts'); });
  else if (a === 'ppay') { var p = M.sd && M.sd.p, l = p && (p.piutang[0] || p.utang[0]); closeSheet(function () { if (l) X.A['loan-pay']({dataset: {id: l.id}}); else X.toast(T('noloan')); }); }
  else if (a === 'hist' || a === 'edit') { var c2 = curCard(); if (c2 && c2.kode) X.openPage('asset', c2.kode); }
  else if (a === 'trf') { var c3 = curCard(); X.openForm({jenis: 'Transfer', dompet: c3 && c3.n}); }
});

/* ---- ekspor ---- */
X.m4 = {on: on, header: header, home: home, dompet: dompet, nav: nav, after: after, back: back, state: M};
window.addEventListener('resize', (function () { var was = on(); return function () { var n = on(); if (n !== was) { was = n; if (S.cfg) X.render(); barUpdate(); } }; })());

})();
