if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['a525'] = '5.2.5';
/* Do it v5.2.5 - modul Aset (HP): ringkasan (total + grafik, wawasan digeser, komposisi, kelompok),
   halaman kategori (kartu akun carousel, komposisi, daftar), detail akun (kartu, aksi, lembar nota bisa ditarik:
   rincian + semua transaksi akun dengan filter jenis & tanggal). Hanya tampilan; data dari I.data() dan S.tx. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.m4.int || !X.x42) return;
  var S = X.S, C = X.C, esc = X.esc, I = X.m4.int, M = X.m4.state, Z = X.x42;
  function L(a, b) { return S.pref && S.pref.lang === 'en' ? b : a; }
  function mob() { return !!(X.m4.on && X.m4.on()); }
  function $(s, r) { return (r || document).querySelector(s); }
  var P = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var IC = {
    back: P('<path d="M15 5l-7 7 7 7"/>'), eye: P('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), eyeoff: P('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    gear: P('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'), dn: P('<path d="M6 9l6 6 6-6"/>'), ch: P('<path d="M9 6l6 6-6 6"/>'), plus: P('<path d="M12 5v14M5 12h14"/>'),
    edit: P('<path d="M4 20h4L19 9l-4-4L4 16z"/>'), out: P('<path d="M7 17 17 7M9 7h8v8"/>'), 'in': P('<path d="M17 7 7 17M15 17H7V9"/>'), trf: P('<path d="M4 8h14l-3-3M20 16H6l3 3"/>'),
    scale: P('<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>'), clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), drop: P('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
    down: P('<path d="M3 7l6 6 4-4 8 8M21 11v6h-6"/>'), shield: P('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'), inv: P('<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>'), share: P('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
    sort: P('<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>'), pal: P('<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="16" cy="10" r="1.3"/>'), arch: P('<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>'), up: P('<path d="M6 15l6-6 6 6"/>'), bell: P('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>')
  };
  var KL = {lancar: L('Aset Lancar', 'Current assets'), tl: L('Aset Tidak Lancar', 'Non-current assets'), tetap: L('Aset Tetap', 'Fixed assets')};
  var INS = {liq: L('Siap pakai', 'Ready to use'), dar: L('Dana darurat', 'Emergency fund'), dep: L('Penyusutan', 'Depreciation'), inv: L('Untung investasi', 'Investment gain'), pi: L('Piutang lewat tempo', 'Overdue receivables')};
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], DY = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
  var SW = ['#3f6aa8', '#2a62b0', '#2f8f8a', '#6d8a4f', '#9a7426', '#5b4a86', '#7a6a5a', '#b5452f', '#7a2438', '#34495f'];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function today() { return C.todayLocal(); }

  /* ---------- preferensi per perangkat ---------- */
  function pk() { return 'doit_a5_' + ((S.cfg && S.cfg.user) || ''); }
  function prefs() { var d = {hide: [], ord: [], col: {}, nm: {}, ins: {liq: 1, dar: 1, dep: 1, inv: 1, pi: 1}, tg: 0}; try { var o = JSON.parse(localStorage.getItem(pk()) || 'null'); if (o) { for (var k in d) if (o[k] == null) o[k] = d[k]; return o; } } catch (e) {} return d; }
  function savePrefs(o) { try { localStorage.setItem(pk(), JSON.stringify(o)); } catch (e) {} }

  /* ---------- angka ---------- */
  function hid() { return !!M.hide; }
  function rp(n) { return hid() ? 'Rp ••••••' : 'Rp ' + C.fmtNum(Math.round(Math.abs(n))); }
  function rps(n) { return (n < 0 ? '−' : n > 0 ? '+' : '') + rp(n); }
  function jt(n) { if (hid()) return '•••'; n = Math.abs(n); return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + 'jt' : Math.round(n / 1e3) + 'rb'; }
  function pct(v, t) { var p = t ? v / t * 100 : 0; if (p > 0 && p < 0.1) return '<0,1%'; return (p > 0 && p < 1 ? p.toFixed(1).replace('.', ',') : Math.round(p)) + '%'; }

  /* ---------- data ---------- */
  function cardVal(w, c) { var lb = w.sec === 'liab'; return w.type === 'people' ? (c.p ? +(lb ? c.p.tu : c.p.tp) || 0 : Math.abs(+c.b || 0)) : (lb ? Math.abs(+c.b || 0) : (+c.b || 0)); }
  var MODE = 'aset';
  function groups(mode) {
    var lbm = (mode || 'aset') === 'liab';
    var d = I.data(), pf = prefs(), ws = d.ws.filter(function (w) { return lbm ? w.sec === 'liab' : w.sec !== 'liab'; }).map(function (w) {
      var cs = w.cards.filter(function (c) { return pf.hide.indexOf(c.n) < 0 && !(w.type === 'people' && !(cardVal(w, c) > 0)); }).map(function (c) { return {n: c.n, o: c.o || (c.p && ((lbm ? c.p.utang : c.p.piutang)[0] || c.p.piutang[0] || c.p.utang[0] || {}).pemilik) || '', v: cardVal(w, c), c: c, people: w.type === 'people'}; });
      cs.sort(function (a, b) { return b.v - a.v; });
      return {id: w.id, n: (X.grp && X.grp.katNm && X.grp.katNm(w.id)) || I.wname(w), sec: w.sec, ic: w.ic, col: pf.col[w.id] || w.col, people: w.type === 'people', cards: cs, total: cs.reduce(function (a, c) { return a + c.v; }, 0), w: w};
    }).filter(function (g) { return g.cards.length; });
    if (pf.ord.length) ws.sort(function (a, b) { var i = pf.ord.indexOf(a.id), j = pf.ord.indexOf(b.id); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
    return ws;
  }
  function gById(id) { return groups('aset').concat(groups('liab')).filter(function (g) { return g.id === id; })[0]; }
  function isLiab(g) { return g.sec === 'liab'; }
  function isInv(g) { return g.id === 'inv' || g.sec === 'tl'; }
  function isFix(g) { return g.sec === 'tetap'; }
  function kindOf(g) { if (isLiab(g)) return g.people ? 'ut' : 'lb'; return g.people ? 'pi' : isInv(g) ? 'inv' : isFix(g) ? 'ele' : 'kas'; }
  function locked(n) { return /deposito|terkunci|locked|berjangka/i.test(n); }
  function owned(x) { return !S.owner || S.owner === 'Semua' || x.PemilikDompet === S.owner; }
  function isDep(x) { return x.Jenis === 'Expense' && /penyusutan|depresiasi/i.test((x.SubKategori || '') + ' ' + (x.Kategori || '')); }
  /* transaksi per akun (aktif saja) */
  function accTx(n) {
    var L0 = []; Object.keys(S.tx).forEach(function (k) { var x = S.tx[k]; if (x.Status !== 'Aktif') return; if (x.Dompet === n || x.DompetTujuan === n) L0.push(x); });
    return L0.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
  }
  var TYS = {
    kas: [['in', L('Masuk', 'In'), 'var(--rc-in)', 1], ['out', L('Keluar', 'Out'), 'var(--rc-out)', -1], ['ti', L('Transfer masuk', 'Transfer in'), 'var(--rc-trf)', 1], ['to', L('Transfer keluar', 'Transfer out'), 'var(--rc-trf)', -1]],
    pi: [['lend', L('Pinjamkan', 'Lend'), 'var(--rc-out)', -1], ['pay', L('Pelunasan', 'Repayment'), 'var(--rc-in)', 1]],
    inv: [['dep', L('Setor', 'Deposit'), 'var(--rc-in)', 1], ['wd', L('Tarik', 'Withdraw'), 'var(--rc-out)', -1], ['adj', L('Penyesuaian nilai', 'Value adjustment'), 'var(--rc-ut)', 0]],
    ut: [['bor', L('Pinjam', 'Borrow'), 'var(--rc-out)', 1], ['rep', L('Bayar utang', 'Repay'), 'var(--rc-in)', -1]],
    lb: [['use', L('Tambah utang', 'New debt'), 'var(--rc-out)', 1], ['lpay', L('Bayar', 'Pay'), 'var(--rc-in)', -1]],
    ele: [['buy', L('Pembelian', 'Purchase'), 'var(--rc-in)', 1], ['depr', L('Penyusutan', 'Depreciation'), 'var(--rc-piu)', -1], ['adj', L('Penyesuaian nilai', 'Value adjustment'), 'var(--rc-ut)', 0]]
  };
  var TIC = {bor: 'in', rep: 'out', use: 'out', lpay: 'in', 'in': 'in', out: 'out', ti: 'trf', to: 'trf', lend: 'out', pay: 'in', dep: 'in', wd: 'out', adj: 'scale', buy: 'in', depr: 'out'};
  /* tanda arus untuk akun n: +1 masuk ke akun, -1 keluar dari akun */
  function flow(x, n) {
    if (x.Jenis === 'Transfer') return x.DompetTujuan === n ? 1 : -1;
    if (x.Jenis === 'Income') return 1; if (x.Jenis === 'Expense') return -1;
    if (x.Jenis === 'Utang/Piutang') return (x.SubJenis === 'Pinjam' || x.SubJenis === 'Terima pelunasan') ? 1 : -1;
    return x.SubJenis === 'Dompet' || !x.SubJenis ? 1 : 0;
  }
  function typeOf(k, x, n) {
    var f = flow(x, n);
    if (k === 'kas') return x.Jenis === 'Transfer' ? (f > 0 ? 'ti' : 'to') : (f >= 0 ? 'in' : 'out');
    if (k === 'inv') return x.Jenis === 'Transfer' || x.Jenis === 'Saldo awal' ? (f > 0 ? 'dep' : 'wd') : 'adj';
    if (k === 'ele') return isDep(x) ? 'depr' : (f > 0 && (x.Jenis === 'Saldo awal' || x.Jenis === 'Transfer' || x.Jenis === 'Expense')) ? 'buy' : (f > 0 ? 'buy' : 'adj');
    return 'out';
  }
  function invStats(n, bal) { var md = 0; accTx(n).forEach(function (x) { if (x.Jenis === 'Transfer' || x.Jenis === 'Saldo awal') md += flow(x, n) * (+x.Jumlah || 0); }); return {modal: md, pl: md ? bal - md : 0}; }
  function eleStats(n, bal) {
    var tx = accTx(n), buy = 0, acc = 0, pm = 0, first = null;
    tx.forEach(function (x) { if (isDep(x)) { acc += +x.Jumlah || 0; if (!pm) pm = +x.Jumlah || 0; } else if (flow(x, n) > 0) buy += +x.Jumlah || 0; first = x.Waktu; });
    if (!buy) buy = bal + acc;
    return {buy: buy, acc: acc, pm: pm, left: pm ? Math.round(bal / pm) : null, since: first};
  }
  /* pinjaman piutang ke satu pihak */
  function piTx(nama) {
    var L0 = [], rep = {};
    Object.keys(S.tx).forEach(function (k) { var x = S.tx[k]; if (x.Status !== 'Aktif' || x.Jenis !== 'Utang/Piutang' || x.Pihak !== nama) return; if (x.SubJenis === 'Beri pinjaman' || x.SubJenis === 'Terima pelunasan') L0.push(x); if (x.SubJenis === 'Terima pelunasan' && x.Referensi) rep[x.Referensi] = (rep[x.Referensi] || 0) + (+x.Jumlah || 0); });
    return L0.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; }).map(function (x) {
      var o = {x: x, t: x.SubJenis === 'Beri pinjaman' ? 'lend' : 'pay', paid: false, due: ''};
      if (o.t === 'lend') { o.paid = (rep[x.ID] || 0) >= (+x.Jumlah || 0) - 0.5; if (!o.paid && x.JatuhTempo) o.due = (x.JatuhTempo < today() ? L('LEWAT ', 'OVERDUE ') : L('TEMPO ', 'DUE ')) + fd(x.JatuhTempo); }
      else { var r = x.Referensi && S.tx[x.Referensi]; o.paid = !!(r && (rep[r.ID] || 0) >= (+r.Jumlah || 0) - 0.5); }
      return o;
    });
  }
  function utTx(nama) {
    var L0 = [], rep = {};
    Object.keys(S.tx).forEach(function (k) { var x = S.tx[k]; if (x.Status !== 'Aktif' || x.Jenis !== 'Utang/Piutang' || x.Pihak !== nama) return; if (x.SubJenis === 'Pinjam' || x.SubJenis === 'Bayar utang') L0.push(x); if (x.SubJenis === 'Bayar utang' && x.Referensi) rep[x.Referensi] = (rep[x.Referensi] || 0) + (+x.Jumlah || 0); });
    return L0.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; }).map(function (x) {
      var o = {x: x, t: x.SubJenis === 'Pinjam' ? 'bor' : 'rep', paid: false, due: ''};
      if (o.t === 'bor') { o.paid = (rep[x.ID] || 0) >= (+x.Jumlah || 0) - 0.5; if (!o.paid && x.JatuhTempo) o.due = (x.JatuhTempo < today() ? L('LEWAT ', 'OVERDUE ') : L('TEMPO ', 'DUE ')) + fd(x.JatuhTempo); }
      else { var r = x.Referensi && S.tx[x.Referensi]; o.paid = !!(r && (rep[r.ID] || 0) >= (+r.Jumlah || 0) - 0.5); }
      return o;
    });
  }
  function fd(d) { var D = new Date(d.substr(0, 10) + 'T00:00'); return D.getDate() + ' ' + MS[D.getMonth()].toUpperCase(); }
  function avgOut() {
    var t = today(), y = +t.substr(0, 4), m = +t.substr(5, 2) - 1, a = new Date(y, m - 3, 1), b = new Date(y, m, 1), f = function (D) { return D.getFullYear() + '-' + p2(D.getMonth() + 1) + '-01'; }, A = f(a), B = f(b), s = 0;
    Object.keys(S.tx).forEach(function (k) { var x = S.tx[k]; if (x.Status !== 'Aktif' || x.Jenis !== 'Expense' || isDep(x) || !owned(x)) return; if (x.Waktu >= A && x.Waktu < B) s += +x.Jumlah || 0; });
    return s / 3;
  }
  var SPK = {};
  function series(kind) {
    kind = kind || 'aset'; var d = I.data(), key = kind + '|' + Object.keys(S.tx).length + '|' + S.owner + '|' + today(); if (SPK[kind] && SPK[kind].k === key) return SPK[kind].v;
    var t = today(), y = +t.substr(0, 4), m = +t.substr(5, 2), out = [], base = null, lines = X.getLines();
    try { base = C.balanceSheet(lines, S.M, (y - 1) + '-12-31', d.f)[kind].total; for (var i = 1; i <= m; i++) { var e = i === m ? t : y + '-' + p2(i + 1) + '-01'; if (i < m) { var D = new Date(y, i, 0); e = y + '-' + p2(i) + '-' + p2(D.getDate()); } out.push(C.balanceSheet(lines, S.M, e, d.f)[kind].total); } } catch (er) { out = []; }
    SPK[kind] = {k: key, v: {base: base, pts: out}}; return SPK[kind].v;
  }

  /* ---------- potongan tampilan ---------- */
  function ctl() { var own = (!S.owner || S.owner === 'Semua') ? L('Semua', 'All') : S.owner; return '<button class="a5mi a5eye" data-m="eye" aria-label="' + L('Sembunyikan nominal', 'Hide amounts') + '">' + (hid() ? IC.eyeoff : IC.eye) + '</button><button class="a5mi" data-a5="own">' + esc(own) + IC.dn + '</button>'; }
  function spark(pts) {
    if (!pts || pts.length < 2) return '';
    var mx = Math.max.apply(null, pts), mn = Math.min.apply(null, pts), n = pts.length, xy = pts.map(function (p, i) { return [i * (300 / (n - 1)), 48 - ((p - mn) / ((mx - mn) || 1)) * 40]; });
    var d = xy.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    return '<svg class="a5sp" viewBox="0 0 300 54" preserveAspectRatio="none"><path d="' + d + ' L300 54 L0 54Z" fill="rgba(255,255,255,.16)"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="a5spl"><span>Jan</span><span>' + MS[n - 1] + '</span></div>';
  }
  function ring(p, k) { var r = 22, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p)); return '<div class="a5ring"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="' + r + '" fill="none" stroke="color-mix(in srgb,' + k + ' 20%,transparent)" stroke-width="6"/><circle cx="27" cy="27" r="' + r + '" fill="none" stroke="' + k + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (c * v / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 27 27)"/></svg><b>' + Math.round(p) + '%</b></div>'; }
  function comp(items, T) {
    items = items.filter(function (i) { return i.v > 0; }).sort(function (a, b) { return b.v - a.v; }); if (!items.length) return '';
    return '<div class="a5c a5comp"><h3>' + L('Alokasi', 'Allocation') + '<small>' + L('urut terbesar', 'largest first') + '</small></h3><div class="a5bar">' + items.map(function (i) { return '<i style="flex:' + i.v + ';background:' + i.c + '"></i>'; }).join('') + '</div>' +
      items.map(function (i) { return '<div class="a5cr"><i style="background:' + i.c + '"></i><span>' + esc(i.n) + '</span><em>' + pct(i.v, T) + '</em><b>' + rp(i.v) + '</b></div>'; }).join('') + '</div>';
  }
  function isAcc(g, a) { return !g.people && !isInv(g) && !isFix(g) && S.M && S.M.dompet && !!S.M.dompet[a.n]; }
  function gIcon(g) { return (I.IC && I.IC[g.ic]) || IC.inv; }
  function shade(c, i) { return 'color-mix(in srgb,' + c + ' ' + Math.max(28, 100 - i * 9) + '%,#fff)'; }
  function ini(o) { return esc(String(o || '?').trim().slice(0, 2).toUpperCase()); }

  /* ---------- bentuk realistis (bukan kartu) ---------- */
  function sty2(g, a) { try { return X.m4w.styleOf && g.w && a.c ? X.m4w.styleOf(a.c, g.w) : null; } catch (e) { return null; } }
  function hs(s) { return String(s).split('').reduce(function (h, ch) { return (h * 31 + ch.charCodeAt(0)) >>> 0; }, 7); }
  function shH() { return Math.round(Math.min(window.innerWidth || 390, 520) * .78 / 1.586); }
  var SHW = {uang: 1.62, dolar: 1.62, amplop: 1.5, dompet: 1.3, tiker: .92, sertifikat: 1.55, sertp: .76, obj: .95};
  function kodeOf(st, a) { if (st && st.kode) return esc(String(st.kode).toUpperCase().slice(0, 4)); var n = String(a.n).replace(/[^A-Za-z0-9 ]/g, '').trim(); return esc((n.length <= 5 ? n : n.split(/\s+/).map(function (w) { return w.charAt(0); }).join('') + n.replace(/\s+/g, '').slice(1)).toUpperCase().slice(0, 4)); }
  function shapeKind(g, a, st) {
    if (!st || g.people) return null;
    if (st.obj && st.om && window.OBJ4 && OBJ4.M[st.om]) return {t: 'obj', om: st.om};
    if (st.obj && X.m4w && X.m4w.int && X.m4w.int.accItem) { var it = X.m4w.int.accItem(a.c, g.w); if (it && it.om && window.OBJ4 && OBJ4.M[it.om]) return {t: 'obj', om: it.om, it: it}; }
    if (st.k === 'tunai' && (st.g === 'uang' || st.g === 'dolar' || st.g === 'amplop' || st.g === 'dompet')) return {t: st.g === 'dolar' ? 'uang' : st.g};
    if (st.k === 'saham' && st.g === 'tiker') return {t: 'tiker'};
    if (st.k === 'sbn' && st.g === 'sertifikat') return {t: 'sertifikat'};
    if (st.k === 'sbn' && st.g === 'sertifikatp') return {t: 'sertp'};
    return null;
  }
  function noteArt(usd, dn, ser) {
    var u = 'n' + (++SID), wv = '', k, W = 320, H = 146;
    for (k = 0; k < 7; k++) { var p = 'M0 ' + (22 + k * 16); for (var x = 0; x <= W; x += 16) p += ' Q' + (x + 4) + ' ' + (22 + k * 16 + (k % 2 ? -7 : 7)) + ' ' + (x + 8) + ' ' + (22 + k * 16) + ' T' + (x + 16) + ' ' + (22 + k * 16); wv += '<path d="' + p + '" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width=".9"/>'; }
    var ros = ''; for (k = 0; k < 14; k++) ros += '<ellipse cx="0" cy="-17" rx="5" ry="13" transform="rotate(' + (k * 360 / 14) + ')" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".9"/>';
    var bust = '<ellipse cx="0" cy="-8" rx="13" ry="16" fill="#000" fill-opacity=".3"/><path d="M-30 40C-28 18-14 10 0 10S28 18 30 40z" fill="#000" fill-opacity=".3"/><path d="M-6 12l6 14 6-14" fill="#fff" fill-opacity=".35"/>';
    var svg = '<svg class="na" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + u + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + u + 'g)"/>' + wv +
      '<rect x="5" y="5" width="' + (W - 10) + '" height="' + (H - 10) + '" rx="5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><rect x="10" y="10" width="' + (W - 20) + '" height="' + (H - 20) + '" rx="3" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8" stroke-dasharray="' + (usd ? '1.5 2.5' : '6 3') + '"/>';
    if (usd) {
      svg += '<g transform="translate(160 76)"><ellipse rx="38" ry="52" fill="#f1f6e6" fill-opacity=".34" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/><ellipse rx="33" ry="47" fill="none" stroke="#000" stroke-opacity=".25" stroke-width=".8"/><g transform="translate(0 6) scale(.86)">' + bust + '</g></g>' +
        '<g transform="translate(54 96)"><circle r="21" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-dasharray="2 2.2"/><circle r="15" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".5"/><path d="M-7 4l7-11 7 11z" fill="none" stroke="#fff" stroke-opacity=".6"/></g>' +
        '<g transform="translate(266 96)"><circle r="19" fill="#0e3b2c" fill-opacity=".55"/><circle r="19" fill="none" stroke="#fff" stroke-opacity=".5" stroke-dasharray="1.5 2"/><text y="5" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="#fff" fill-opacity=".85">L</text></g>' +
        '<text x="160" y="22" text-anchor="middle" font-family="Georgia,serif" font-size="8.6" letter-spacing="1.6" fill="#fff" fill-opacity=".92" font-weight="700">THE UNITED STATES OF AMERICA</text>' +
        '<text x="160" y="136" text-anchor="middle" font-family="Georgia,serif" font-size="7.6" letter-spacing="1.8" fill="#fff" fill-opacity=".85" font-weight="700">FEDERAL RESERVE NOTE</text>' +
        '<g font-family="Georgia,serif" font-weight="700" fill="#fff" fill-opacity=".92"><circle cx="26" cy="28" r="12" fill="#000" fill-opacity=".22"/><text x="26" y="32.5" text-anchor="middle" font-size="12">' + dn + '</text><circle cx="294" cy="118" r="12" fill="#000" fill-opacity=".22"/><text x="294" y="122.5" text-anchor="middle" font-size="12">' + dn + '</text></g>' +
        '<text x="22" y="124" font-family="ui-monospace,Menlo,monospace" font-size="7.2" fill="#fff" fill-opacity=".85">' + ser + '</text><text x="298" y="34" text-anchor="end" font-family="ui-monospace,Menlo,monospace" font-size="7.2" fill="#fff" fill-opacity=".85">' + ser + '</text>';
    } else {
      svg += '<g transform="translate(62 76)">' + ros + '<circle r="9" fill="#fff" fill-opacity=".22"/></g>' +
        '<g transform="translate(258 70)"><ellipse rx="34" ry="44" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-opacity=".65" stroke-width="1.6"/><ellipse rx="31" ry="43" fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".8"/><g transform="translate(0 6) scale(.8)">' + bust + '</g></g>' +
        '<text x="160" y="22" text-anchor="middle" font-family="Georgia,serif" font-size="8.6" letter-spacing="2" fill="#fff" fill-opacity=".92" font-weight="700">BANK INDONESIA</text>' +
        '<text x="160" y="136" text-anchor="middle" font-family="Georgia,serif" font-size="7.6" letter-spacing="2.4" fill="#fff" fill-opacity=".85" font-weight="700">RUPIAH</text>' +
        '<text x="20" y="40" font-family="Poppins,Arial,sans-serif" font-weight="800" font-size="' + (String(dn).length > 11 ? 13 : String(dn).length > 8 ? 16 : 20) + '" fill="#fff" fill-opacity=".95" style="paint-order:stroke" stroke="#000" stroke-opacity=".15" stroke-width="2">' + dn + '</text>' +
        '<text x="300" y="138" text-anchor="end" font-family="Poppins,Arial,sans-serif" font-weight="800" font-size="' + (String(dn).length > 11 ? 8 : String(dn).length > 8 ? 10 : 12) + '" fill="#fff" fill-opacity=".9">' + dn + '</text>' +
        '<text x="20" y="124" font-family="ui-monospace,Menlo,monospace" font-size="7.2" fill="#fff" fill-opacity=".85" letter-spacing="1">' + ser + '</text><path d="M214 120l32-3" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>';
    }
    return svg + '</svg>';
  }
  function shapeHTML(g, a, st, sk, big) {
    var H = shH(), W = Math.round(H * SHW[sk.t]), c = st.col || g.col, hide = '', nm = esc(a.n), amt = rp(a.v), ow = esc(a.o || ''), id = esc(a.c && a.c.id || a.n), body = '', lab = L('Saldo', 'Balance');
    if (sk.t === 'uang' || sk.t === 'dolar') {
      var usd = sk.t === 'dolar', ex = (I.CSTY[a.c && a.c.id] || {}).col, hh = hs(a.n), ser, dn;
      if (usd) { var DD = ['1', '5', '10', '20', '50', '100']; dn = DD[hh % DD.length]; ser = 'L ' + (hh % 90000000 + 10000000) + ' A'; if (!ex) c = '#6f9467'; }
      else { var NP = [['#c8334a', '100.000'], ['#2f6fb0', '50.000'], ['#2e9e6b', '20.000'], ['#7b4fb0', '10.000'], ['#9a6a3a', '5.000'], ['#7d8590', '2.000'], ['#c9a227', '1.000']], np = NP[hh % NP.length]; if (!ex) c = np[0]; dn = np[1]; ser = 'DT ' + (hh % 900000 + 100000); }
      if (!usd) dn = hid() ? '••••••' : C.fmtNum(Math.round(Math.abs(a.v))); body = '<div class="s-note' + (usd ? ' usd' : '') + '" style="--c:' + c + '">' + noteArt(usd, dn, ser) + '<div class="ctr"><b>' + nm + '</b></div></div>';
    } else if (sk.t === 'amplop') {
      body = '<div class="s-env" style="--c:' + c + '"><div class="eb"><div class="lb"><small>' + nm + (ow ? ' · ' + ow : '') + '</small></div><div class="pp"><b>' + amt + '</b></div></div><i class="fl"></i><i class="sl">Rp</i></div>';
    } else if (sk.t === 'dompet') {
      body = '<div class="s-wal" style="--c:' + c + '"><i class="st"></i><i class="cl"></i><div class="in"><small>' + nm + '</small><b>' + amt + '</b><em>' + ow + '</em></div></div>';
    } else if (sk.t === 'tiker') {
      var s = invStats(a.n, a.v), pc = s.modal ? s.pl / s.modal * 100 : 0, up = pc >= 0, sd = hs(a.n) % 7, pts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return (i * 12) + ',' + (30 - (up ? i : -i) * 1.8 - 5 * Math.sin(i * 1.3 + sd)).toFixed(1); }).join(' ');
      body = '<div class="s-tk' + (up ? '' : ' dn') + '"><div class="tp"><span>IDX</span><span class="lv"><i></i>LIVE</span></div><b class="kd">' + kodeOf(st, a) + '</b><small class="nm">' + nm + '</small><svg viewBox="0 0 108 40" preserveAspectRatio="none"><polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="2"/></svg><div class="bt"><b>' + amt + '</b><em>' + (s.modal && Math.abs(pc) >= .05 ? (up ? '▲ +' : '▼ ') + pc.toFixed(1).replace('.', ',') + '%' : '') + '</em></div></div>';
    } else if (sk.t === 'sertifikat') {
      body = '<div class="s-cert" style="--c:' + c + '"><div class="bd"><div class="ttl">' + L('SURAT BERHARGA', 'SECURITY CERTIFICATE') + '</div><b class="nm">' + nm + '</b><div class="nom"><small>' + L('Nilai nominal', 'Nominal value') + '</small><b>' + amt + '</b></div><div class="ft"><small>No. ' + (hs(a.n) % 90000 + 10000) + '</small><i class="seal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></i></div></div></div>';
    } else if (sk.t === 'sertp') {
      body = '<div class="s-cert p" style="--c:' + c + '"><div class="bd"><div class="ttl">' + L('SURAT<br>BERHARGA', 'SECURITY<br>CERTIFICATE') + '</div><i class="crest"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg></i><b class="nm">' + nm + '</b><div class="nom"><small>' + L('Nominal', 'Nominal') + '</small><b>' + amt + '</b></div><div class="ft"><small>No. ' + (hs(a.n) % 90000 + 10000) + '</small></div></div></div>';
    } else if (sk.t === 'obj') {
      var P2 = st.pal != null && OBJ4.PALS[st.pal] ? {a: OBJ4.PALS[st.pal].a, b: OBJ4.PALS[st.pal].b, c: OBJ4.PALS[st.pal].c, d: OBJ4.PALS[st.pal].d} : undefined, base = OBJ4.M[sk.om].d.a;
      body = '<div class="s-obj" style="--c:' + (OBJ4.M[sk.om].g === 'Emas' ? OBJ4.M[sk.om].d.b : base) + '"><div class="art">' + OBJ4.svg(sk.om, P2) + '</div><b>' + nm + '</b><span>' + amt + '</span></div>';
    }
    return '<div class="a5card a5fw a5shp' + (big ? ' big' : '') + '" ' + (big ? '' : 'data-a5="acc" data-g="' + esc(g.id) + '" data-v="' + nm + '"') + ' style="--sh:' + H + 'px;' + 'width:' + W + 'px' + '">' + body + '</div>';
  }
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.dataset || el.dataset.a5nm == null) return; var p = prefs(), v = String(el.value || '').trim();
    delete p.nm[el.dataset.a5nm]; savePrefs(p);
    if (X.v361 && X.v361.setNM) X.v361.setNM('kat:' + el.dataset.a5nm, v, v); X.toast && X.toast(L('Nama kategori disimpan', 'Category renamed')); X.render();
  });
  X.a5hide = function (n) { var p = prefs(); if (p.hide.indexOf(n) < 0) p.hide.push(n); savePrefs(p); };
  X.a5shp = function (F, c, w) {
    var st = {k: F.k, g: F.g, obj: !!(window.OBJ4 && OBJ4.M[F.g] && F.k === 'ele'), om: F.g, col: F.col, pal: F.pal, kode: F.kode}, a = {n: F.n || c.n, v: c.b, o: c.o, c: {id: c.id}}, g = {id: w.id, col: w.col, people: false, w: w}, sk = shapeKind(g, a, st);
    return sk ? shapeHTML(g, a, st, sk, true) : '';
  };
  function acard(g, a, big, fr) {
    try {
      if (g.people && X.u5 && X.u5.has(a.n)) return '';
      var st0 = sty2(g, a), sk0 = shapeKind(g, a, st0); if (sk0) return shapeHTML(g, a, st0, sk0, big);
      if (!g.people && g.w && a.c && X.m4w && X.m4w.int && X.m4w.int.accItem) { var it = X.m4w.int.accItem(a.c, g.w), fc = X.m4w.int.face(it); if (fc) var ch = Math.round(Math.min(window.innerWidth || 390, 520) * (big ? .88 : (fr || .78)) / 1.586); return '<div class="a5card a5fw' + (big ? ' big' : '') + '" ' + (big ? '' : 'data-a5="acc" data-g="' + esc(g.id) + '" data-v="' + esc(a.n) + '"') + '><div class="hcd st w4f' + (it.om ? ' ob' : '') + '" style="--w1:' + it.w[0] + ';--w2:' + it.w[1] + ';--ch:' + ch + 'px">' + fc + '</div></div>'; }
    } catch (e) {}
    var lab = isLiab(g) ? (g.people ? L('Sisa utang', 'Owed') : L('Saldo utang', 'Balance owed')) : g.people ? L('Sisa piutang', 'Outstanding') : isFix(g) ? L('Nilai buku', 'Book value') : isInv(g) ? L('Nilai sekarang', 'Current value') : L('Saldo', 'Balance');
    return '<div class="a5card' + (big ? ' big' : '') + '" ' + (big ? '' : 'data-a5="acc" data-g="' + esc(g.id) + '" data-v="' + esc(a.n) + '"') + ' style="--c:' + g.col + '"><div class="t"><b>' + esc(a.n) + '</b><span>' + esc(g.n) + '</span></div>' +
      '<div class="o"><i>' + ini(a.o) + '</i>' + esc(a.o || '') + (locked(a.n) ? ' · ' + L('terkunci', 'locked') : '') + '</div>' + (kindOf(g) === 'kas' && g.id !== 'cash' ? '<div class="chip"></div>' : '') + '<small>' + lab + '</small><div class="m">' + rp(a.v) + '</div></div>';
  }
  function dots(n) { return n > 1 ? '<div class="a5dots">' + Array.apply(null, Array(n)).map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : ''; }

  /* ---------- layar 1: Aset ---------- */
  function gcard(g) {
    return '<div class="a5card a5gc' + (g.people ? ' a5gk' : '') + '" data-a5="cat" data-v="' + esc(g.id) + '" style="--c:' + g.col + '"><div class="t"><b>' + esc(g.n) + '</b><span>' + g.cards.length + (g.people ? L(' pihak', ' people') : L(' akun', ' accounts')) + '</span></div><div class="o"><i>' + gIcon(g) + '</i>' + L('Ketuk untuk melihat daftar', 'Tap to see the list') + '</div><small>' + (isLiab(g) ? L('Total utang', 'Total owed') : g.people ? L('Sisa piutang', 'Outstanding') : L('Total', 'Total')) + '</small><div class="m">' + rp(g.total) + '</div></div>';
  }
  var SID = 0, VOPEN = false;
  var SVG_ = {lancar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2"/><circle cx="16.5" cy="14.5" r="1"/></svg>', tl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', tetap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6"/></svg>'};
  function main() {
    I.setData(I.build()); MODE = 'aset';
    var G = groups('aset'), T = G.reduce(function (a, g) { return a + g.total; }, 0), sr = series('aset');
    var tgv = +prefs().tg || 0, y = sr.base ? (T - sr.base) / sr.base * 100 : null, items = G.map(function (g) { return {n: g.n, c: g.col, v: g.total}; }).filter(function (i) { return i.v > 0; }).sort(function (a, b) { return b.v - a.v; });
    var h = '<div class="a5 a5m"><div class="a5hero a5tc a5vault' + (hid() ? ' lk' : '') + '"><div class="vpan"><div class="vhd"><div class="vt"><small class="vl">' + L('Total aset', 'Total assets') + '</small><button class="a5mi vown" data-a5="own">' + esc((!S.owner || S.owner === 'Semua') ? L('Semua', 'All') : S.owner) + IC.dn + '</button></div><div class="vdw"><button class="vdial" data-m="eye" aria-label="' + L('Kunci / buka saldo', 'Lock / unlock balance') + '"><i></i></button><span class="vled"><i></i>' + (hid() ? L('TERKUNCI', 'LOCKED') : L('TERBUKA', 'OPEN')) + '</span></div></div><div class="a5big">' + rp(T) + '</div>' +
      (y != null ? '<span class="a5chg' + (y < 0 ? ' dn' : '') + '"><b>' + (y >= 0 ? '▲ +' : '▼ ') + y.toFixed(1).replace('.', ',') + '%</b> ' + (y >= 0 ? '+' : '−') + jt(T - sr.base) + ' ' + L('sejak 1 Jan', 'since 1 Jan') + '</span>' : '') +
      (tgv ? '<button class="vtg" data-a5="tg"><span class="vtgh"><small>' + L('ISI BRANKAS', 'VAULT FILL') + '</small><span class="vtb"><i style="width:' + Math.min(100, T / tgv * 100).toFixed(1) + '%"></i></span><b>' + Math.round(Math.min(100, T / tgv * 100)) + '%</b></span><small>' + (T < tgv ? L('Sisa ', 'Left ') + rp(tgv - T) + L(' dari target ', ' of target ') + rp(tgv) : L('Target tercapai! ', 'Target reached! ') + rp(tgv)) + '</small></button>' : '<button class="vtg0" data-a5="tg">+ ' + L('Atur target isi brankas', 'Set a vault target') + '</button>') +
      (items.length ? '<div class="a5bar vbar">' + items.map(function (i) { return '<i style="flex:' + i.v + ';background:' + i.c + '"></i>'; }).join('') + '</div><button class="vlg" data-a5="vopen">' + items.slice(0, VOPEN ? 0 : 5).map(function (i) { return '<span><i style="background:' + i.c + '"></i>' + esc(i.n) + ' ' + pct(i.v, T) + '</span>'; }).join('') + '<em>' + (VOPEN ? L('Tutup rincian ▴', 'Hide details ▴') : L('Rincian ▾', 'Details ▾')) + '</em></button>' +
        (VOPEN ? items.map(function (i) { return '<div class="a5cr"><i style="background:' + i.c + '"></i><span>' + esc(i.n) + '</span><em>' + pct(i.v, T) + '</em><b>' + rp(i.v) + '</b></div>'; }).join('') : '') : '') + '</div></div>';
    G.forEach(function (g) {
      var cs = [], id = 'a5s' + (++SID);
      if (g.people) cs.push(gcard(g)); else g.cards.forEach(function (a) { var c = acard(g, a, false); if (c) cs.push(c); });
      if (!cs.length) return;
      h += '<div class="a5sx"><div class="a5sh a5rb" style="--rc:' + g.col + '"><span class="a5ri">' + gIcon(g) + '</span><h3>' + esc(g.n) + '</h3><small>' + g.cards.length + (g.people ? L(' pihak', ' people') : L(' akun', ' accounts')) + '</small><b>' + rp(g.total) + '</b></div>' +
        '<div class="a5car a5sw" data-a5d="' + id + '">' + cs.join('') + '</div><div id="' + id + '">' + dots(cs.length) + '</div></div>';
    });
    if (!G.length) h += '<div class="m-empty">' + L('Belum ada aset.', 'No assets yet.') + '</div>';
    return h + '</div>';
  }

  /* ---------- Liabilitas ---------- */
  function liabMain() {
    I.setData(I.build()); MODE = 'liab';
    var G = groups('liab'), T = G.reduce(function (a, g) { return a + g.total; }, 0), sr = series('liabilitas');
    var y = sr.base ? (T - sr.base) / sr.base * 100 : null, items = G.map(function (g) { return {n: g.n, c: g.col, v: g.total}; }).filter(function (i) { return i.v > 0; }).sort(function (a, b) { return b.v - a.v; });
    var h = '<div class="a5 a5m a5l"><div class="a5hero a5tc a5inv' + (T > 0 ? '' : ' lns') + '"><div class="a5top"><small>' + L('Total liabilitas', 'Total liabilities') + '</small>' + ctl() + '</div><div class="a5big">' + rp(T) + '</div>' +
      (y != null && isFinite(y) ? '<span class="a5chg' + (y > 0 ? ' dn' : '') + '"><b>' + (y > 0 ? '▲ +' : '▼ ') + y.toFixed(1).replace('.', ',') + '%</b> ' + (y > 0 ? '+' : '−') + jt(T - sr.base) + ' ' + L('sejak 1 Jan', 'since 1 Jan') + '</span>' : '') +
      (items.length ? '<div class="a5tcl"><small>' + L('Alokasi', 'Allocation') + '</small></div><div class="a5bar">' + items.map(function (i) { return '<i style="flex:' + i.v + ';background:' + i.c + '"></i>'; }).join('') + '</div>' +
        items.map(function (i) { return '<div class="a5cr"><i style="background:' + i.c + '"></i><span>' + esc(i.n) + '</span><em>' + pct(i.v, T) + '</em><b>' + rp(i.v) + '</b></div>'; }).join('') : '') + '</div>';
    G.forEach(function (g) {
      var cs = [], id = 'a5s' + (++SID);
      if (g.people) cs.push(gcard(g)); else g.cards.forEach(function (a) { var c = acard(g, a, false); if (c) cs.push(c); });
      if (!cs.length) return;
      var od = g.people ? g.cards.filter(function (a) { return (a.c.p && a.c.p.utang || []).some(function (l) { return l.sisa > 0 && l.jatuhTempo && l.jatuhTempo < today(); }); }).length : 0;
      h += '<div class="a5sx"><div class="a5sh a5rb" style="--rc:' + g.col + '"><span class="a5ri">' + gIcon(g) + '</span><h3>' + esc(g.n) + '</h3><small>' + g.cards.length + (g.people ? L(' pihak', ' people') : L(' akun', ' accounts')) + (od ? ' · <span class="a5tag l">' + od + L(' LEWAT', ' OVERDUE') + '</span>' : '') + '</small><b>' + rp(g.total) + '</b></div>' +
        '<div class="a5car a5sw" data-a5d="' + id + '">' + cs.join('') + '</div><div id="' + id + '">' + dots(cs.length) + '</div></div>';
    });
    if (!G.length) h += '<div class="m-empty">' + L('Tidak ada utang. Mantap!', 'No debts.') + '</div>';
    return h + '</div>';
  }

  /* ---------- layar 2: kategori ---------- */
  function catHTML(id) {
    I.setData(I.build()); var g = gById(id); if (g) MODE = isLiab(g) ? 'liab' : 'aset'; if (!g) return '<div class="m-empty">' + L('Kategori tidak ditemukan.', 'Not found.') + '</div>';
    var A = g.cards, T = g.total, chg = '';
    if (isInv(g)) { var md = 0; A.forEach(function (a) { md += invStats(a.n, a.v).modal; }); if (md) chg = '<span class="a5chg' + (T < md ? ' dn' : '') + '"><b>' + (T >= md ? '▲ +' : '▼ −') + rp(T - md).replace('Rp ', 'Rp ') + '</b> ' + L('dari modal ', 'vs capital ') + jt(md) + '</span>'; }
    else if (isFix(g)) { var b = 0; A.forEach(function (a) { b += eleStats(a.n, a.v).buy; }); if (b) chg = '<span class="a5chg dn"><b>▼ ' + pct(b - T, b) + '</b> ' + L('menyusut dari nilai beli ', 'depreciated from ') + jt(b) + '</span>'; }
    var h = '<div class="a5 a5k"><div class="a5hero"><div class="a5top"><small>' + L('Total ', 'Total ') + esc(g.n.toLowerCase()) + ' · ' + A.length + (g.people ? L(' pihak', ' people') : L(' akun', ' accounts')) + '</small>' + ctl() + '</div><div class="a5big">' + rp(T) + '</div>' + chg + '</div>';
    h += '<div class="a5car a5sw" data-a5d="a5cd">' + A.map(function (a) { return acard(g, a); }).join('') + '</div><div id="a5cd">' + dots(A.length) + '</div>';
    h += comp(A.map(function (a, i) { return {n: a.n, c: (isAcc(g, a) && X.lgCol ? X.lgCol(a.n, '') : '') || shade(g.col, i), v: a.v}; }), T);
    h += '<div class="a5c a5sec"><h3>' + (g.people ? L('Semua pihak', 'All people') : L('Semua akun', 'All accounts')) + '<b>' + A.length + '</b></h3>' + A.map(function (a) {
      var sub = esc(a.o || '');
      if (isFix(g)) { var e = eleStats(a.n, a.v); sub += e.pm ? ' · −' + jt(e.pm) + L('/bln', '/mo') : ''; }
      else if (isInv(g)) { var s = invStats(a.n, a.v); if (s.modal) sub += ' · ' + (s.pl >= 0 ? '+' : '−') + jt(s.pl) + L(' dari modal', ' vs capital'); }
      else if (g.people) { var ov = (a.c.p && (isLiab(g) ? a.c.p.utang : a.c.p.piutang) || []).filter(function (l) { return l.jatuhTempo && l.jatuhTempo < today() && l.sisa > 0; }); if (ov.length) sub += ' · <span class="a5tag l">' + L('LEWAT TEMPO', 'OVERDUE') + '</span>'; }
      else if (locked(a.n)) sub += ' · ' + L('terkunci', 'locked');
      var lg5 = isAcc(g, a) && X.accLogo ? X.accLogo(a.n) : '', ac5 = isAcc(g, a) && X.lgCol ? X.lgCol(a.n, '') : ''; return '<button class="a5row" data-a5="acc" data-g="' + esc(g.id) + '" data-v="' + esc(a.n) + '" style="--c:' + (ac5 || g.col) + '"><span class="ic ' + (lg5 ? 'im' : 'dk') + '">' + (lg5 ? '<img src="' + esc(lg5) + '" alt="">' : gIcon(g)) + '</span><span class="tx"><b>' + esc(a.n) + '</b><small>' + sub + '</small></span><span class="am">' + rp(a.v) + '</span><span class="cv">' + IC.ch + '</span></button>';
    }).join('') + '</div>';
    return h + '</div>';
  }

  /* ---------- layar 3: akun (lembar nota bisa ditarik) ---------- */
  var A5 = {exp: false, ft: [], dr: {m: 'm3', f: '', t: ''}, key: ''};
  var DQ = [['m0', L('Bulan ini', 'This month')], ['m1', L('Bulan lalu', 'Last month')], ['m3', L('3 bulan terakhir', 'Last 3 months')], ['y0', L('Tahun ini', 'This year')], ['all', L('Semua', 'All')], ['rg', L('Pilih rentang', 'Custom range')]];
  function drRange() {
    var d = A5.dr, t = today(), y = +t.substr(0, 4), m = +t.substr(5, 2) - 1, f = function (yy, mm) { var D = new Date(yy, mm, 1); return D.getFullYear() + '-' + p2(D.getMonth() + 1) + '-01'; };
    if (d.m === 'm0') return [f(y, m), f(y, m + 1)]; if (d.m === 'm1') return [f(y, m - 1), f(y, m)]; if (d.m === 'm3') return [f(y, m - 2), f(y, m + 1)]; if (d.m === 'y0') return [y + '-01-01', (y + 1) + '-01-01'];
    if (d.m === 'rg' && d.f && d.t) { var e = new Date(d.t + 'T00:00'); e.setDate(e.getDate() + 1); return [d.f, e.getFullYear() + '-' + p2(e.getMonth() + 1) + '-' + p2(e.getDate())]; }
    return ['0000', '9999'];
  }
  function drLabel() { var d = A5.dr; if (d.m !== 'rg') return DQ.filter(function (q) { return q[0] === d.m; })[0][1]; var a = function (x) { var D = new Date(x + 'T00:00'); return D.getDate() + ' ' + MS[D.getMonth()]; }; return a(d.f) + ' – ' + a(d.t); }
  function findAcc(gid, n) { var g = gById(gid); if (!g) return null; var a = g.cards.filter(function (c) { return c.n === n; })[0]; return a ? {g: g, a: a} : null; }
  function entries(g, a) {
    var k = kindOf(g), out = [];
    if (k === 'pi' || k === 'ut') (k === 'pi' ? piTx : utTx)(a.n).forEach(function (o) { out.push({x: o.x, t: o.t, amt: +o.x.Jumlah || 0, paid: o.paid, due: o.due}); });
    else if (k === 'lb') accTx(a.n).forEach(function (x) { var amt = +x.Jumlah || 0; out.push({x: x, t: flow(x, a.n) < 0 ? 'use' : 'lpay', amt: amt}); });
    else accTx(a.n).forEach(function (x) { var amt = +x.Jumlah || 0; if (x.Jenis === 'Transfer' && x.Dompet === a.n && +x.BiayaAdmin) amt += +x.BiayaAdmin; out.push({x: x, t: typeOf(k, x, a.n), amt: amt, sg: flow(x, a.n)}); });
    return out;
  }
  function title(x) { var v = x.Barang || x.Catatan || x.Toko || x.SubKategori || x.Jenis; if (x.Jenis === 'Transfer') v = (x.Dompet || '') + ' → ' + (x.DompetTujuan || ''); if (x.Jenis === 'Utang/Piutang') v = (x.SubJenis || '') + (x.Catatan ? ' · ' + x.Catatan : ''); return v; }
  function infoHTML(g, a) {
    var k = kindOf(g), h = '', kv = function (l, v, st) { return '<div class="kv"><span>' + l + '</span><b' + (st ? ' style="' + st + '"' : '') + '>' + v + '</b></div>'; };
    if (k === 'ele') { var e = eleStats(a.n, a.v); h = '<div class="rk">' + L('RINCIAN BARANG', 'ITEM DETAILS') + '</div>' + kv(L('Nilai beli', 'Purchase value'), rp(e.buy)) + kv(L('Sudah menyusut', 'Depreciated'), rp(e.acc) + ' · ' + pct(e.acc, e.buy)) + (e.pm ? kv(L('Penyusutan / bulan', 'Per month'), '−' + rp(e.pm), 'color:var(--rc-piu)') : '') + (e.left != null ? kv(L('Perkiraan sisa umur', 'Remaining life'), e.left + L(' bulan', ' months')) : '') + (e.since ? kv(L('Tercatat sejak', 'Recorded since'), C.fmtTgl(e.since.substr(0, 10))) : ''); }
    else if (k === 'inv') { var s = invStats(a.n, a.v); h = '<div class="rk">' + L('RINCIAN INVESTASI', 'INVESTMENT') + '</div>' + kv(L('Modal (setor − tarik)', 'Capital (in − out)'), rp(s.modal)) + kv(L('Untung / rugi', 'Gain / loss'), rps(s.pl), 'color:' + (s.pl >= 0 ? 'var(--rc-in)' : 'var(--rc-out)')); }
    else if (k === 'ut') { var ou = (a.c.p && a.c.p.utang || []).filter(function (l) { return l.sisa > 0; }); h = '<div class="rk">' + L('STATUS UTANG', 'DEBT') + '</div>' + kv(L('Sisa', 'Owed'), rp(a.v)) + ou.map(function (l) { return kv(L('Jatuh tempo', 'Due'), l.jatuhTempo ? '<span class="a5tag ' + (l.jatuhTempo < today() ? 'l' : 'a') + '">' + fd(l.jatuhTempo) + '</span> ' + rp(l.sisa) : rp(l.sisa)); }).join(''); }
    else if (k === 'pi') { var ov = (a.c.p && a.c.p.piutang || []).filter(function (l) { return l.sisa > 0; }); h = '<div class="rk">' + L('STATUS PIUTANG', 'RECEIVABLE') + '</div>' + kv(L('Sisa', 'Outstanding'), rp(a.v)) + ov.map(function (l) { return kv(L('Jatuh tempo', 'Due'), l.jatuhTempo ? '<span class="a5tag ' + (l.jatuhTempo < today() ? 'l' : 'a') + '">' + fd(l.jatuhTempo) + '</span> ' + rp(l.sisa) : rp(l.sisa)); }).join(''); }
    else { var lst = Z.lastAdjust ? Z.lastAdjust()[a.n] : null; h = '<div class="rk">' + L('RINCIAN AKUN', 'ACCOUNT') + '</div>' + kv(L('Pemilik · kelompok', 'Owner · group'), esc((a.o || '-') + ' · ' + g.n)) + kv(L('Terakhir dicocokkan', 'Last checked'), lst ? C.fmtTgl(lst) : L('belum pernah', 'never')); }
    return h;
  }
  function listHTML(g, a) {
    var k = kindOf(g), TY = TYS[k], R = drRange(), E = entries(g, a).filter(function (e) { return e.x.Waktu >= R[0] && e.x.Waktu < R[1] && (!A5.ft.length || A5.ft.indexOf(e.t) >= 0); });
    var h = infoHTML(g, a) + '<div class="rk sp">' + L('TRANSAKSI · ', 'TRANSACTIONS · ') + esc(drLabel()).toUpperCase() + '</div>';
    if (!E.length) return h + '<div class="em">' + L('Tidak ada transaksi untuk pilihan ini.', 'No transactions for this selection.') + '</div>';
    var last = '', net = 0;
    E.forEach(function (e) {
      var ty = TY.filter(function (z) { return z[0] === e.t; })[0] || TY[0], d = e.x.Waktu.substr(0, 10), D = new Date(d + 'T00:00');
      if (d !== last) { last = d; var n = E.filter(function (z) { return z.x.Waktu.substr(0, 10) === d; }).length; h += '<div class="dh"><span>' + DY[D.getDay()] + ', ' + p2(D.getDate()) + ' ' + MS[D.getMonth()].toUpperCase() + (D.getFullYear() !== +today().substr(0, 4) ? ' ' + D.getFullYear() : '') + '</span><span>' + n + ' trx</span></div>'; }
      var sg = (k === 'pi' || k === 'ut' || k === 'lb') ? ty[3] : (e.sg || ty[3]); if (!e.paid) net += sg * e.amt;
      var tg = e.due ? '<span class="a5tag ' + (/LEWAT|OVERDUE/.test(e.due) ? 'l' : 'a') + '">' + e.due + '</span>' : e.paid ? '<span class="a5tag a">LUNAS</span>' : '';
      h += '<div class="r' + (e.paid ? ' paid' : '') + '" data-act="tx-open" data-id="' + esc(e.x.ID) + '" style="--c:' + ty[2] + '"><i>' + IC[TIC[e.t]] + '</i><div><span class="nm">' + esc(title(e.x)) + '</span>' + tg + '<small>' + e.x.Waktu.substr(11, 5) + ' · ' + ty[1] + '</small></div><b>' + (sg > 0 ? '+' : sg < 0 ? '−' : '') + rp(e.amt) + '</b></div>';
    });
    return h + '<div class="tt"><span>NET ' + E.length + ' TRX</span><b>' + rps(net) + '</b></div><div class="bc"></div>';
  }
  function nfl() { return A5.ft.length + (A5.dr.m !== 'm3' ? 1 : 0); }
  function flHTML(g) { return '<button class="dt" data-a5="dq">' + IC.clock + esc(drLabel()) + IC.dn + '</button><i class="sep"></i>' + TYS[kindOf(g)].map(function (t) { return '<button data-a5="ft" data-v="' + t[0] + '" class="' + (A5.ft.indexOf(t[0]) >= 0 ? 'on' : '') + '" style="--c:' + t[2] + '">' + t[1] + '</button>'; }).join(''); }
  function accHTML(arg) {
    I.setData(I.build()); var p = String(arg || '').split('|'), f = findAcc(p[0], p.slice(1).join('|')); if (!f) return '<div class="m-empty">' + L('Akun tidak ditemukan.', 'Account not found.') + '</div>';
    if (A5.key !== arg) { A5 = {exp: false, ft: [], dr: {m: 'm3', f: '', t: ''}, key: arg}; }
    var g = f.g, a = f.a, k = kindOf(g);
    var acts = k === 'ut' ? [['out', L('Bayar utang', 'Repay'), 'bayarut'], ['in', L('Pinjam lagi', 'Borrow'), 'pinjam'], ['share', L('Nota PNG', 'Receipt PNG'), 'dpnota'], ['clock', L('Riwayat', 'History'), 'dpp']]
      : k === 'lb' ? [['out', L('Bayar', 'Pay'), 'lbpay'], ['in', L('Tambah utang', 'New debt'), 'out'], ['edit', L('Ubah akun', 'Edit'), 'style'], ['share', L('Bagikan', 'Share'), 'share']]
      : k === 'pi' ? [['in', L('Catat bayar', 'Record payment'), 'pay'], ['share', L('Nota PNG', 'Receipt PNG'), 'dpnota'], ['out', L('Pinjamkan', 'Lend'), 'lend'], ['clock', L('Riwayat', 'History'), 'dpp']]
      : k === 'ele' ? [['scale', L('Ubah nilai', 'Adjust value'), 'eb'], ['out', L('Catat keluar', 'Record out'), 'out'], ['edit', L('Ubah akun', 'Edit'), 'style'], ['share', L('Bagikan', 'Share'), 'share']]
      : [['out', L('Keluar', 'Out'), 'out'], ['in', L('Masuk', 'In'), 'in'], ['trf', 'Transfer', 'trf'], ['scale', L('Cocokkan', 'Check'), 'eb']];
    var ac6 = !g.people && isAcc(g, a) && X.lgCol ? X.lgCol(a.n, '') : '', lg6 = ac6 || (X.accLogo && isAcc(g, a) && X.accLogo(a.n)) ? X.accLogo(a.n) : '';
    return '<div class="a5 a5a"' + (ac6 ? ' style="--ac:' + ac6 + '"' : '') + '><div class="a5hero a5ah">' + acard(g, a, 1) + '</div><div class="a5acts" id="a5acts">' + acts.map(function (x) { return '<button data-a5="act" data-v="' + x[2] + '"><i>' + IC[x[0]] + '</i>' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="a5sheet' + (A5.exp ? ' exp' : '') + '" id="a5sheet"><div class="pp"><div class="grab" id="a5grab"><div class="gp"></div><div class="rh">' + (lg6 ? '<img class="a5lgt" src="' + esc(lg6) + '" alt="">' : '') + '<span class="rl">' + L('NOTA AKUN', 'ACCOUNT RECEIPT') + '</span><b>' + esc(a.n) + '</b><span class="rs">' + esc((a.o ? a.o + ' · ' : '') + g.n) + '</span></div><button class="flb' + (nfl() ? ' on' : '') + '" id="a5flb" data-a5="dq" aria-label="Filter">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>' + (nfl() ? '<i>' + nfl() + '</i>' : '') + '</button><button class="shs" data-a5="shacc" aria-label="' + L('Bagikan PNG', 'Share PNG') + '">' + IC.share + '</button></div>' +
      '<div class="ls" id="a5ls">' + listHTML(g, a) + '</div></div></div></div>';
  }
  function cur() { var p = S.page; if (!p || p.name !== 'x42' || p.arg !== 'a5a') return null; var q = String(p.extra || '').split('|'); return findAcc(q[0], q.slice(1).join('|')); }
  function upd3() { var f = cur(); if (!f) return; var l = $('#a5ls'), fl = $('#a5fl'); if (l) { l.innerHTML = listHTML(f.g, f.a); l.scrollTop = 0; } var fb = $('#a5flb'); if (fb) { fb.classList.toggle('on', !!nfl()); var bi = fb.querySelector('i'); if (nfl()) { if (!bi) { bi = document.createElement('i'); fb.appendChild(bi); } bi.textContent = nfl(); } else if (bi) bi.remove(); } }
  /* tarik lembar */
  var TC = 0, TE = 0, DG = null, GM = false;
  function lay() {
    var sh = $('#a5sheet'), ac = $('#a5acts'), cd = $('.a5a .a5card') || $('.a5a .a5fw'); if (!sh || !ac || !cd) return; A5.exp = false;
    var cr = ($('.a5a') || ac).getBoundingClientRect(), sp = function (k, v) { sh.style.setProperty(k, v, 'important'); }; sp('left', Math.round(cr.left + 20) + 'px'); sp('right', 'auto'); sp('width', Math.round(cr.width - 40) + 'px'); sp('transform', 'none'); TC = Math.round(ac.getBoundingClientRect().bottom + 14); TE = Math.round(cd.getBoundingClientRect().bottom + 10);
    if (!DG) sh.style.top = (A5.exp ? TE : TC) + 'px'; sh.classList.toggle('exp', A5.exp); bind(sh);
  }
  window.addEventListener('resize', function () { if ($('#a5sheet')) lay(); });
  function setExp(v) { A5.exp = !!v; DG = null; var sh = $('#a5sheet'); if (sh) { sh.classList.remove('drg'); sh.style.top = (A5.exp ? TE : TC) + 'px'; } }
  function dS(y) { var sh = $('#a5sheet'); DG = {y0: y, t0: parseFloat(sh.style.top) || TC, last: y, v: 0, tm: Date.now(), mv: false}; sh.classList.add('drg'); }
  function dM(y) { var sh = $('#a5sheet'); if (!DG || !sh) return; var dy = y - DG.y0, now = Date.now(); if (Math.abs(dy) > 3) DG.mv = true; DG.v = (y - DG.last) / Math.max(1, now - DG.tm); DG.last = y; DG.tm = now; sh.style.top = Math.min(TC + 30, Math.max(TE, DG.t0 + dy)) + 'px'; }
  function dE() { var sh = $('#a5sheet'); if (!DG || !sh) return; var t = parseFloat(sh.style.top); GM = DG.mv; setExp(DG.v < -0.3 ? true : DG.v > 0.3 ? false : t < (TE + TC) / 2); }
  function bind(sh) {
    return; if (sh._b) return; sh._b = 1; var g = sh.querySelector('#a5grab'), l = sh.querySelector('#a5ls'); if (!g || !l) return;
    g.addEventListener('pointerdown', function (e) { if (e.target.closest('.shs')) return; try { g.setPointerCapture(e.pointerId); } catch (x) {} dS(e.clientY); });
    g.addEventListener('pointermove', function (e) { if (DG) dM(e.clientY); }); g.addEventListener('pointerup', dE); g.addEventListener('pointercancel', dE);
    g.addEventListener('click', function (e) { if (e.target.closest('.shs')) return; if (GM) { GM = false; return; } setExp(!A5.exp); });
    var ty = null, md = null;
    l.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; md = null; }, {passive: true});
    l.addEventListener('touchmove', function (e) { if (ty == null) return; var y = e.touches[0].clientY, d = y - ty; if (md === null) { if (!A5.exp && d < -6) md = 's'; else if (A5.exp && l.scrollTop <= 0 && d > 6) md = 's'; else if (Math.abs(d) > 6) md = 'l'; if (md === 's') dS(ty); } if (md === 's') { e.preventDefault(); dM(y); } }, {passive: false});
    l.addEventListener('touchend', function () { if (md === 's') dE(); ty = null; md = null; });
    l.addEventListener('wheel', function (e) { if (!A5.exp && e.deltaY > 0) { e.preventDefault(); setExp(true); } else if (A5.exp && l.scrollTop <= 0 && e.deltaY < 0) { e.preventDefault(); setExp(false); } }, {passive: false});
  }
  window.addEventListener('resize', function () { if (cur()) lay(); });

  /* ---------- PNG nota akun ---------- */
  function shareAcc() {
    var f = cur(); if (!f || !X.nota || !X.nota.render) return; var N = X.nota, W = N.W, PAD = N.PAD, g = f.g, a = f.a, k = kindOf(g), TY = TYS[k], R = drRange();
    var E = entries(g, a).filter(function (e) { return e.x.Waktu >= R[0] && e.x.Waktu < R[1] && (!A5.ft.length || A5.ft.indexOf(e.t) >= 0); });
    var th = document.documentElement.getAttribute('data-theme') || 'navy', cols = {navy: ['#34495f', '#1c2937'], rose: ['#8c1d40', '#5c1229'], mono: ['#2b2b2b', '#0e0e0e']}[th] || ['#34495f', '#1c2937'];
    var CC = {'in': '#2f7a58', out: '#b5452f', ti: '#2a62b0', to: '#2a62b0', lend: '#b5452f', pay: '#2f7a58', dep: '#2f7a58', wd: '#b5452f', adj: '#7c4d96', buy: '#2f7a58', depr: '#8a6a2f'};
    var spec = {band: {title: L('NOTA AKUN · ', 'ACCOUNT · ') + a.n, sub: (a.o ? a.o + ' · ' : '') + g.n + ' · ' + drLabel(), c1: cols[0], c2: cols[1]}, footer: L('Dibuat dengan Do it · ', 'Made with Do it · ') + C.fmtTgl(today()), ops: function (p) {
      p.kv(L('Saldo / nilai', 'Balance'), 'Rp ' + C.fmtNum(Math.round(a.v)), {bold: true});
      var last = '', net = 0;
      E.forEach(function (e) {
        var ty = TY.filter(function (z) { return z[0] === e.t; })[0] || TY[0], d = e.x.Waktu.substr(0, 10), sg = (k === 'pi' || k === 'ut' || k === 'lb') ? ty[3] : (e.sg || ty[3]);
        if (d !== last) { last = d; p.y += 22; p.font(700, 10); p.text(C.fmtTgl(d).toUpperCase(), PAD, p.y, {color: '#7a7f87'}); p.y += 6; }
        p.font(600, 12); var t = title(e.x); while (t.length > 3 && p.c.measureText(t).width > W - 2 * PAD - 110) t = t.slice(0, -2);
        p.y += 20; p.text(t + (e.paid ? ' (lunas)' : ''), PAD, p.y); p.font(700, 12); p.text((sg > 0 ? '+' : sg < 0 ? '−' : '') + 'Rp ' + C.fmtNum(Math.round(e.amt)), W - PAD, p.y, {align: 'right', color: CC[e.t] || '#333'});
        p.font(400, 10); p.y += 14; p.text(e.x.Waktu.substr(11, 5) + ' · ' + ty[1], PAD, p.y, {color: '#7a7f87'}); if (!e.paid) net += sg * e.amt;
      });
      p.dash(); p.kv('Net ' + E.length + ' trx', (net >= 0 ? '+' : '−') + 'Rp ' + C.fmtNum(Math.round(Math.abs(net))), {size: 13, bold: true, color: cols[0]}); if (N.bars) N.bars(p, 'AKUN-' + a.n.replace(/\s+/g, '').toUpperCase().slice(0, 12));
    }};
    (N.fonts ? N.fonts() : Promise.resolve()).then(function () { N.share(N.render(spec), 'Nota akun ' + a.n, L('Nota akun', 'Account receipt')); });
  }

  /* ---------- dropdown pemilik ---------- */
  function ddClose() { var d = $('#a5dd'); if (d) d.remove(); }
  function ddOpen(btn) {
    if ($('#a5dd')) { ddClose(); return; }
    var us = (S.M && S.M.users) || [S.cfg.user], cur0 = S.owner || 'Semua', o = ['Semua'].concat(us);
    var cnt = function (u) { return (S.M.dompetAktif || []).filter(function (d) { return u === 'Semua' || d.Pemilik === u; }).length; };
    var r = btn.getBoundingClientRect(), el = document.createElement('div'); el.id = 'a5dd'; el.className = 'a5dd m-panel';
    el.innerHTML = o.map(function (u) { return '<button data-a5="ownset" data-v="' + esc(u) + '" class="' + (cur0 === u ? 'on' : '') + '"><i>' + (u === 'Semua' ? '∑' : ini(u)) + '</i>' + esc(u === 'Semua' ? L('Semua', 'All') : u) + '<em>' + cnt(u) + L(' akun', ' acc') + '</em></button>'; }).join('');
    document.body.appendChild(el); var ew = el.offsetWidth || 200, lf = Math.min(Math.max(10, r.left), window.innerWidth - ew - 10); el.style.top = (r.bottom + 6) + 'px'; el.style.left = lf + 'px'; el.style.right = 'auto';
  }

  /* ---------- pengaturan aset ---------- */
  function kelOf(id) { var w = (I.data().ws || []).filter(function (x) { return x.id === id; })[0]; return w && w.cards && w.cards[0] && w.cards[0].kel || ''; }
  function sharedNm(w) { var k = w.cards && w.cards[0] && w.cards[0].kel; if (!k || !X.dn) return ''; var d = X.dn(k); return d && d !== k ? d : ''; }
  function setHTML(v) {
    var pf = prefs(), G0 = (I.data().ws || []).filter(function (w) { return MODE === 'liab' ? w.sec === 'liab' : w.sec !== 'liab'; });
    if (v === 'hide' || v === 'style') {
      return '<h3>' + (v === 'hide' ? L('Sembunyikan akun', 'Hide accounts') : L('Ubah akun', 'Edit account')) + '</h3><div class="m-sub">' + (v === 'hide' ? L('Akun tersembunyi tidak tampil di modul Aset. Data tetap utuh.', 'Hidden accounts are not shown here. Data stays intact.') : L('Pilih akun untuk mengubah nama, grup, gaya kartu, nomor, dan warnanya.', 'Pick an account to edit its name, group and card style.')) + '</div><div class="a5set">' +
        G0.filter(function (w) { return w.type !== 'people'; }).map(function (w) { return '<div class="a5sh">' + esc(I.wname(w)) + '</div>' + w.cards.map(function (c) { var hd = pf.hide.indexOf(c.n) >= 0; return '<button class="a5st" data-a5="' + (v === 'hide' ? 'hidetg' : 'styleacc') + '" data-g="' + esc(w.id) + '" data-v="' + esc(c.n) + '"><span><b>' + esc(c.n) + '</b><small>' + esc(c.o || '') + '</small></span>' + (v === 'hide' ? '<span class="a5swi' + (hd ? '' : ' on') + '"></span>' : IC.ch) + '</button>'; }).join(''); }).join('') + '</div>' + Z.foot('<button class="x-b2" data-a5="setback">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1" data-a5="setdone">' + L('Selesai', 'Done') + '</button>');
    }
    if (v === 'newcat') {
      return '<h3>' + L('Tambah kategori', 'Add category') + '</h3><div class="m-sub">' + L('Beri nama kategori baru. Kategori tampil di halaman Aset setelah ada akun di dalamnya: pindahkan akun lewat Edit akun → Pindah kategori.', 'Name the new category, then move accounts into it.') + '</div>' +
        '<div class="a5nmw" style="margin:14px 0"><input class="a5nm" id="a5nc" maxlength="24" placeholder="' + L('Nama kategori', 'Category name') + '"></div>' +
        '<div class="a5sh">' + L('Jenis', 'Type') + '</div><div class="a5kel"><button class="on" data-a5="kel" data-v="Kas">' + L('Kas & bank', 'Cash & bank') + '</button><button data-a5="kel" data-v="Investasi">' + L('Investasi', 'Investment') + '</button></div>' +
        Z.foot('<button class="x-b2" data-a5="setback">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-a5="newcatok">' + L('Simpan', 'Save') + '</button>');
    }
    if (v === 'ord') {
      var G = groups(MODE);
      return '<h3>' + L('Kategori', 'Categories') + '</h3><div class="m-sub">' + L('Ketuk nama untuk mengubahnya. Atur juga urutan dan warna. Kategori baru: Pengaturan → Tambah kategori.', 'Tap a name to rename. Reorder and recolour too.') + '</div><div class="a5set">' + G.map(function (g, i) {
        return '<div class="a5og"><div class="a5or"><span class="dot" style="background:' + g.col + '"></span><label class="a5nmw"><input class="a5nm" data-a5nm="' + esc(g.id) + '" value="' + esc(g.n) + '" maxlength="24" aria-label="' + L('Nama kategori', 'Category name') + '">' + IC.edit + '</label><button data-a5="ordmv" data-v="' + esc(g.id) + '" data-d="-1"' + (i ? '' : ' disabled') + '>' + IC.up + '</button><button data-a5="ordmv" data-v="' + esc(g.id) + '" data-d="1"' + (i < G.length - 1 ? '' : ' disabled') + '>' + IC.dn + '</button></div><div class="a5pal">' + SW.map(function (c) { return '<button data-a5="colset" data-v="' + esc(g.id) + '" data-c="' + c + '" class="' + (g.col === c ? 'on' : '') + '" style="background:' + c + '"></button>'; }).join('') + '</div></div>';
      }).join('') + '</div>' + Z.foot('<button class="x-b2" data-a5="colreset">' + L('Warna bawaan', 'Default colours') + '</button>', '<button class="x-b1" data-a5="setback">' + L('Selesai', 'Done') + '</button>');
    }
    return '<h3>' + (MODE === 'liab' ? L('Pengaturan liabilitas', 'Liabilities settings') : L('Pengaturan aset', 'Asset settings')) + '</h3><div class="m-sub">' + L('Berlaku untuk modul Aset di perangkat ini.', 'Applies to the Assets module on this device.') + '</div><div class="a5set">' +
      '<div class="a5sh">' + L('Akun', 'Accounts') + '</div>' +
      '<button class="a5st" data-a5="add"><i>' + IC.plus + '</i><span><b>' + L('Tambah akun', 'Add account') + '</b><small>' + L('Bank, tunai, saham, barang, dll', 'Bank, cash, stocks, items, etc.') + '</small></span></button>' +
      '<button class="a5st" data-a5="setv" data-v="style"><i>' + IC.edit + '</i><span><b>' + L('Edit akun', 'Edit account') + '</b><small>' + L('Nama, kategori, gaya kartu, sembunyikan', 'Name, category, card style, hide') + '</small></span></button>' +
      (pf.hide.length ? '<button class="a5st" data-a5="setv" data-v="hide"><i>' + IC.arch + '</i><span><b>' + L('Akun disembunyikan', 'Hidden accounts') + '</b><small>' + pf.hide.length + L(' akun · ketuk untuk menampilkan', ' hidden · tap to show') + '</small></span></button>' : '') +
      '<div class="a5sh">' + L('Kategori', 'Categories') + '</div>' +
      '<button class="a5st" data-a5="setv" data-v="newcat"><i>' + IC.plus + '</i><span><b>' + L('Tambah kategori', 'Add category') + '</b><small>' + L('Buat kelompok baru, mis. Reksa dana', 'New group') + '</small></span></button>' +
      '<button class="a5st" data-a5="setv" data-v="ord"><i>' + IC.edit + '</i><span><b>' + L('Edit kategori', 'Edit categories') + '</b><small>' + L('Ubah nama, urutan, dan warna', 'Rename, reorder, recolour') + '</small></span></button>' +
      '</div>' + Z.foot('<span></span>', '<button class="x-b1" data-a5="setdone">' + L('Selesai', 'Done') + '</button>');
  }
  function dqHTML() {
    var d = A5.dr, t = today();
    return '<h3>' + L('Filter transaksi', 'Filter') + '</h3><div class="m-sub">' + L('Periode dan jenis transaksi.', 'Period and type.') + '</div><div class="a5dq">' + DQ.map(function (q) { return '<button data-a5="dqs" data-v="' + q[0] + '" class="' + (d.m === q[0] ? 'on' : '') + '">' + q[1] + '</button>'; }).join('') + '</div>' +
      '<div class="m-sub" style="margin-top:12px">' + L('Jenis transaksi (kosong = semua)', 'Type (empty = all)') + '</div><div class="a5dq">' + (cur() ? TYS[kindOf(cur().g)] : []).map(function (t) { return '<button data-a5="ftq" data-v="' + t[0] + '" class="' + (A5.ft.indexOf(t[0]) >= 0 ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' + '<div class="a5dr"><label>' + L('Dari', 'From') + '<input type="date" id="a5df" value="' + esc(d.f || t.substr(0, 8) + '01') + '"></label><label>' + L('Sampai', 'To') + '<input type="date" id="a5dt" value="' + esc(d.t || t) + '"></label></div>' + Z.foot('<button class="x-b2" data-a5="dqx">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-a5="dqok">' + L('Terapkan', 'Apply') + '</button>');
  }

  /* ---------- aksi ---------- */
  function openCat(id) { var g = gById(id); if (g && g.people && X.u5) { X.u5.go(isLiab(g) ? 'ut' : 'pi'); return; } Z.go('a5c', id); }
  function openAcc(gid, n) { var g = gById(gid); if (g && g.people && X.u5 && X.u5.has(n)) { X.u5.party(n); return; } Z.go('a5a', gid + '|' + n); }
  function act(v) {
    var f = cur(); if (!f) return; var a = f.a, g = f.g;
    if (v === 'out' || v === 'in' || v === 'trf') { var j = v === 'out' ? 'Expense' : v === 'in' ? 'Income' : 'Transfer'; if (X.m5c) X.m5c.open({jenis: j, dompet: a.n}); else X.openForm({jenis: j, dompet: a.n}); return; }
    if (v === 'eb') { var b = document.createElement('button'); b.setAttribute('data-x', 'eb1'); b.setAttribute('data-v', a.n); b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); return; }
    if (v === 'bayarut' || v === 'pinjam') { var iu = {jenis: 'Utang/Piutang', subJenis: v === 'bayarut' ? 'Bayar utang' : 'Pinjam', pihak: a.n}; if (X.m5c) X.m5c.open(iu); else X.openForm(iu); return; }
    if (v === 'lbpay') { var it = {jenis: 'Transfer', dompetTujuan: a.n}; if (X.m5c) X.m5c.open(it); else X.openForm(it); return; }
    if (v === 'pay' || v === 'lend') { var ini0 = {jenis: 'Utang/Piutang', subJenis: v === 'pay' ? 'Terima pelunasan' : 'Beri pinjaman', pihak: a.n}; if (X.m5c) X.m5c.open(ini0); else X.openForm(ini0); return; }
    if (v === 'dpnota') { if (X.nota) X.nota.shareDP(a.n); return; }
    if (v === 'dpp') { if (X.x42 && X.x42.person) X.x42.person(a.n); else Z.go('dp'); return; }
    if (v === 'style') return styleAcc(g.w, a.n);
    if (v === 'share') return shareAcc();
  }
  /* Ubah akun = sheet "Tampilan kartu" lama (gaya, warna, nomor, + Ubah nama & pindah grup / sembunyikan) */
  function styleAcc(w, n) {
    var i = (w.cards || []).map(function (x) { return x.n; }).indexOf(n); if (i < 0) return;
    var go0 = function () { var o = {wal: M.wal, wl2: M.wl2, di: M.di, wk: M.wk}; M.wk = 'aset'; M.wl2 = w.id; M.wal = w.id; M.di = i; var b = document.createElement('button'); b.setAttribute('data-m', 'edit'); b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); M.wal = o.wal; M.wl2 = o.wl2; M.di = o.di; M.wk = o.wk; };
    if ($('#m-ovl .m-sheet.x-sh')) Z.close(go0); else go0();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-a5]');
    if (!b) { if ($('#a5dd') && !(e.target.closest && e.target.closest('#a5dd'))) ddClose(); return; }
    var a = b.getAttribute('data-a5'), v = b.getAttribute('data-v'); e.stopPropagation();
    if (a !== 'own' && a !== 'ownset') ddClose();
    if (a === 'cat') openCat(v);
    else if (a === 'acc') openAcc(b.getAttribute('data-g'), v);
    else if (a === 'own') ddOpen(b);
    else if (a === 'ownset') { ddClose(); S.owner = v; X.render(); }
    else if (a === 'vopen') { VOPEN = !VOPEN; X.render(); }
    else if (a === 'tg') { var tg0 = +prefs().tg || 0; Z.sheet('a5s', '<h3>' + L('Target isi brankas', 'Vault target') + '</h3><div class="m-sub">' + L('Total aset yang ingin kamu capai. Brankas akan menampilkan persen terisinya.', 'The total assets you want to reach.') + '</div><div class="x-fld"><label>' + L('Target (Rp)', 'Target (Rp)') + '</label><input id="a5tgv" class="x-in" inputmode="numeric" value="' + (tg0 || '') + '" placeholder="500000000"></div><button class="x-b1" data-a5="tgok" style="width:100%">' + L('Simpan', 'Save') + '</button>' + (tg0 ? '<button class="x-b2" data-a5="tgx" style="width:100%;margin-top:8px">' + L('Hapus target', 'Remove target') + '</button>' : '')); }
    else if (a === 'tgok' || a === 'tgx') { var pt = prefs(), tv = a === 'tgx' ? 0 : parseInt(String(($('#a5tgv') || {}).value || '').replace(/\D/g, ''), 10) || 0; pt.tg = tv; savePrefs(pt); Z.close(); X.render(); }
    else if (a === 'set') Z.sheet('a5s', setHTML());
    else if (a === 'setv') Z.resheet(setHTML(v));
    else if (a === 'setback') Z.resheet(setHTML());
    else if (a === 'setdone') { Z.close(); X.render(); }
    else if (a === 'add') Z.close(function () { if (X.A && X.A['w-open']) X.A['w-open'](); else I.openSheet('add'); });
    else if (a === 'kel') { [].forEach.call(document.querySelectorAll('.a5kel button'), function (x) { x.classList.toggle('on', x === b); }); }
    else if (a === 'newcatok') { var ni = $('#a5nc'), nn = ni && ni.value.trim(), kb = document.querySelector('.a5kel .on'); if (!nn) { X.toast(L('Isi nama kategori dulu', 'Enter a name')); return; } var pr = X.grp && X.grp.add ? X.grp.add(nn, kb ? kb.getAttribute('data-v') : 'Kas') : Promise.resolve(); Promise.resolve(pr).then(function () { X.toast(L('Kategori dibuat. Pindahkan akun ke dalamnya lewat Edit akun.', 'Category created.')); Z.resheet(setHTML('ord')); X.render(); }); }
    else if (a === 'instg') { var pf = prefs(); pf.ins[v] = pf.ins[v] ? 0 : 1; savePrefs(pf); Z.resheet(setHTML()); }
    else if (a === 'hideacc') { var p3_ = prefs(); if (p3_.hide.indexOf(v) < 0) p3_.hide.push(v); savePrefs(p3_); X.toast(L('Akun disembunyikan. Tampilkan lagi lewat Pengaturan.', 'Account hidden.')); X.goBack ? X.goBack() : X.render(); }
    else if (a === 'hidetg') { var p2_ = prefs(), i = p2_.hide.indexOf(v); if (i >= 0) p2_.hide.splice(i, 1); else p2_.hide.push(v); savePrefs(p2_); Z.resheet(setHTML('hide')); }
    else if (a === 'styleacc') { var w = (I.data().ws || []).filter(function (x) { return x.id === b.getAttribute('data-g'); })[0]; if (w) styleAcc(w, v); }
    else if (a === 'ordmv') { var p3 = prefs(), G = groups(MODE).map(function (g) { return g.id; }), k = G.indexOf(v), d = +b.getAttribute('data-d'); if (k < 0 || k + d < 0 || k + d >= G.length) return; G.splice(k, 1); G.splice(k + d, 0, v); p3.ord = G; savePrefs(p3); Z.resheet(setHTML('ord')); }
    else if (a === 'colset') { var p4 = prefs(); p4.col[v] = b.getAttribute('data-c'); savePrefs(p4); Z.resheet(setHTML('ord')); }
    else if (a === 'colreset') { var p5 = prefs(); p5.col = {}; savePrefs(p5); Z.resheet(setHTML('ord')); }
    else if (a === 'ft') { var j = A5.ft.indexOf(v); if (j >= 0) A5.ft.splice(j, 1); else A5.ft.push(v); upd3(); }
    else if (a === 'ftq') { var j2 = A5.ft.indexOf(v); if (j2 >= 0) A5.ft.splice(j2, 1); else A5.ft.push(v); Z.resheet(dqHTML()); upd3(); }
    else if (a === 'dq') Z.sheet('a5q', dqHTML());
    else if (a === 'dqs') { A5.dr.m = v; Z.resheet(dqHTML()); }
    else if (a === 'dqx') Z.close();
    else if (a === 'dqok') { var df = $('#a5df'), dt = $('#a5dt'); if (A5.dr.m === 'rg' && df && dt) { var f0 = df.value, t0 = dt.value; if (f0 && t0 && f0 > t0) { var z = f0; f0 = t0; t0 = z; } A5.dr.f = f0; A5.dr.t = t0; } Z.close(); upd3(); }
    else if (a === 'act') act(v);
    else if (a === 'ubah') { var f2 = cur(); if (f2) styleAcc(f2.g.w, f2.a.n); }
    else if (a === 'shacc') shareAcc();
  }, true);
  document.addEventListener('change', function (e) { var t = e.target; if (t && (t.id === 'a5df' || t.id === 'a5dt')) { A5.dr.m = 'rg'; $$sel(); } });
  function $$sel() { [].forEach.call(document.querySelectorAll('.a5dq button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === 'rg'); }); }
  /* titik indikator untuk baris yang digeser */
  document.addEventListener('scroll', function (e) {
    var sc = e.target; if (!sc || !sc.classList || !sc.classList.contains('a5sw')) return; var d = document.getElementById(sc.getAttribute('data-a5d')); if (!d || !d.firstChild) return;
    var c = sc.children, st = c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : sc.clientWidth, n = Math.round(sc.scrollLeft / (st || 1));
    [].forEach.call(d.firstChild.children, function (x, i) { x.classList.toggle('on', i === n); });
  }, true);

  /* ---------- sambungan ---------- */
  Z.page('l5', {title: function () { return L('Liabilitas', 'Liabilities'); }, right: function () { return '<button class="m-ib" data-a5="set" aria-label="' + L('Pengaturan', 'Settings') + '">' + IC.gear + '</button>'; }, render: function () { return liabMain(); }});
  Z.page('a5c', {title: function (p) { var g = gById(p.extra); return g ? g.n : L('Aset', 'Assets'); }, right: function () { return '<button class="m-ib" data-a5="set" aria-label="' + L('Pengaturan aset', 'Asset settings') + '">' + IC.gear + '</button>'; }, render: function (p) { return catHTML(p.extra); }});
  Z.page('a5a', {title: function (p) { var q = String(p.extra || '').split('|'); return q.slice(1).join('|') || L('Akun', 'Account'); }, right: function () { return '<button class="m-ib" data-m="eye" aria-label="' + L('Sembunyikan nominal', 'Hide amounts') + '">' + (hid() ? IC.eyeoff : IC.eye) + '</button><button class="m-ib" data-a5="ubah" aria-label="' + L('Ubah akun', 'Edit account') + '">' + IC.edit + '</button>'; }, render: function (p) { return accHTML(p.extra); }});
  function openByKode(kode) { var gs = groups('aset').concat(groups('liab')), i, j; for (i = 0; i < gs.length; i++) for (j = 0; j < gs[i].cards.length; j++) { var c = gs[i].cards[j].c; if (c && c.kode === kode) { openAcc(gs[i].id, gs[i].cards[j].n); return true; } } return false; }
  var op0 = X.openPage; X.openPage = function (name, arg) { if (mob()) { if (name === 'portfolio' || name === 'assets') return X.setTab('dompet'); if (name === 'asset') { try { I.setData(I.build()); if (openByKode(arg)) return; } catch (e) {} return X.setTab('dompet'); } } return op0.apply(this, arguments); };
  var dp0 = X.m4.dompet;
  X.m4.dompet = function () { if (!mob()) return dp0.apply(this, arguments); return main(); };
  var hd0 = X.m4.header;
  X.m4.header = function () {
    if (S.tab !== 'dompet' || S.page || !mob()) return hd0.apply(this, arguments);
    return '<div class="m-top w4top"><div class="m-tl"><button class="m-bk" data-v52="home" aria-label="' + L('Kembali', 'Back') + '">' + IC.back + '</button><div class="w4t"><b>' + L('Aset', 'Assets') + '</b></div></div><div class="m-tr"><button class="m-ib" data-a5="set" aria-label="' + L('Pengaturan aset', 'Asset settings') + '">' + IC.gear + '</button></div></div>';
  };
  var oa = X.m4.after; X.m4.after = function () { var r = oa.apply(this, arguments); try { if (cur()) { lay(); requestAnimationFrame(lay); setTimeout(lay, 150); } } catch (e) {} return r; };
  X.a5 = {liab: liabMain, IC: IC, rp: rp, rps: rps, jt: jt, pct: pct, ctl: ctl, ring: ring, comp: comp, dots: dots, hid: hid, fd: fd, owned: owned, isDep: isDep, today: today, main: main, groups: groups, state: function () { return A5; }, lay: lay, setExp: setExp, shareAcc: shareAcc, entries: entries};
})();
