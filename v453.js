if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v453'] = '4.9.4';
/* Do it v4.5.3 - Budget baru: beranda sederhana, detail kategori, Penyusunan 3 langkah, Pengaturan dasar.
   Memakai data 'anggaran' yang sudah ada (+ kind, hari, rincian). Rutin dihapus dari tampilan; tombol + membuka formulir Catat asli. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.S || !X.plan || !X.pages || !X.pages.rencana) return;
  var S = X.S, C = X.C, C2 = X.C2, A = X.A, rc = X.rc, B = X.plan.bud, esc = X.esc, $ = X.$, ICON = X.ICON, dn = X.dn;
  var oldRender = X.pages.rencana.render;
  function en() { return S.pref && S.pref.lang === 'en'; }
  function L(id, e) { return en() ? e : id; }
  function rp(n) { return C.fmtRp(n); }
  function num(n) { return C.fmtNum(Math.round(n)); }
  function sh(n) { var a = Math.abs(n), s; if (a >= 1e6) s = (Math.round(a / 1e4) / 100).toString().replace('.', ',') + ' jt'; else s = Math.round(a / 1e3) + ' rb'; return (n < 0 ? '-' : '') + s; }
  function Ic(p, s) { return '<svg class="bi" viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg>'; }
  var P = {plan: 'M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M20 6L9 17l-5-5', back: 'M15 18l-6-6 6-6', next: 'M9 18l6-6-6-6', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4', repeat: 'M17 2l4 4-4 4M3 11V9a4 4 0 014-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 01-4 4H3', down: 'M6 9l6 6 6-6', up: 'M18 15l-6-6-6 6', swap: 'M7 16V4M7 4L3 8M7 4l4 4M17 8v12M17 20l4-4M17 20l-4-4', edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z', x: 'M18 6L6 18M6 6l12 12', alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z', del: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6'};

  // ------------------------------------------------------------ pengaturan (disimpan di Rencana → ikut semua perangkat)
  var CID = 'BUDGET-SET';
  function cfg() { var r = (S.rencana || []).filter(function (x) { return x.Tipe === 'tampilan' && x.ID === CID; })[0], d = (r && r.Data) || {}; return {warn: d.warn || 80, roll: d.roll !== false, sp: d.sp && d.sp.k != null ? {k: +d.sp.k, i: +d.sp.i} : {k: 50, i: 30}}; }
  function csave(c) { return rc.save('tampilan', c, CID).then(function () { X.render(); }); }
  function spl() { var s = cfg().sp; return {k: s.k, i: s.i, t: Math.max(0, 100 - s.k - s.i)}; }
  function spt() { var s = spl(); return s.k + '/' + s.i + '/' + s.t; }

  // ------------------------------------------------------------ keadaan layar
  function U() { return S.bu || (S.bu = {scr: 'home', cat: '', paid: {}, sh: null}); }
  var SHV = null;   // sheet aktif
  var K = null;     // kalkulator

  // ------------------------------------------------------------ model data
  function today() { return C.todayLocal(); }
  function isNow(k) { return k === today().substr(0, 7); }
  function allLines() { return X.plan.allBudgetLines(); }
  function katOf(kode) { return S.M.katByKode[kode]; }
  /* v4.9.4: jadwal tagihan: bulanan (tanggal) atau mingguan (hari), per baris rincian */
  var WDS = [['', ''], ['Sen', 'Senin'], ['Sel', 'Selasa'], ['Rab', 'Rabu'], ['Kam', 'Kamis'], ['Jum', 'Jumat'], ['Sab', 'Sabtu'], ['Min', 'Minggu']];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function dim(k) { return new Date(+k.substr(0, 4), +k.substr(5, 2), 0).getDate(); }
  function wdOf(k, d) { var g = new Date(+k.substr(0, 4), +k.substr(5, 2) - 1, d).getDay(); return g === 0 ? 7 : g; }
  function wDays(k, hw) { var o = [], n = dim(k), d; for (d = 1; d <= n; d++) if (wdOf(k, d) === +hw) o.push(d); return o; }
  function hasSch(r) { return !!r && (r.fr === 'w' ? +r.hw > 0 : +r.hr > 0); }
  function rowMonth(r, k) { var j = +r.j || 0; return r.fr === 'w' && +r.hw > 0 ? j * wDays(k, r.hw).length : j; }
  function rowsTotal(rows, k) { return (rows || []).reduce(function (a, r) { return a + rowMonth(r, k); }, 0); }
  function isEnd(hr) { return +hr >= 99; }
  function schShort(r) { return r.fr === 'w' ? L('Tiap ', 'Every ') + WDS[+r.hw][1] : isEnd(r.hr) ? L('Akhir bulan', 'Month end') : L('Tgl ', 'Day ') + r.hr + L(' tiap bulan', ' monthly'); }
  function schBrief(rows, hr) {
    var u = [], l = (rows || []).filter(hasSch).map(function (r) { return r.fr === 'w' ? WDS[+r.hw][0] : isEnd(r.hr) ? L('Akhir bulan', 'Month end') : L('Tgl ', 'Day ') + r.hr; });
    if (!l.length && hr > 0) l = [isEnd(hr) ? L('Akhir bulan', 'Month end') : L('Tgl ', 'Day ') + hr]; l.forEach(function (x) { if (u.indexOf(x) < 0) u.push(x); });
    return u.length > 2 ? u.length + L(' jadwal', ' schedules') : u.join(', ');
  }
  function occs(items, J, k) {
    var txs = [], id, x, own = S.owner, out = [];
    for (id in S.tx) { x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== J || C2.monthKey(x.Waktu) !== k) continue; if (own && own !== 'Semua' && x.PemilikDompet !== own) continue; txs.push({x: x, u: false}); }
    txs.sort(function (a, b) { return a.x.Waktu < b.x.Waktu ? -1 : 1; });
    var nz = function (v) { return String(v || '').trim().toLowerCase(); };
    items.forEach(function (i) {
      if (!i.fix) return;
      var rows = (i.l.rincian || []).map(function (r, ri) { return {r: r, ri: ri}; }).filter(function (q) { return hasSch(q.r); }), ents = [], mine = txs.filter(function (t) { return t.x.KodeAkun === i.kode; });
      rows.forEach(function (q) { var r = q.r, days = r.fr === 'w' ? wDays(k, r.hw) : [Math.min(+r.hr, dim(k))]; days.forEach(function (d) { ents.push({item: i, row: r, name: (r.n || '').trim() || i.name, sub: (r.n || '').trim() ? i.name : '', amt: +r.j || 0, day: d, date: k + '-' + p2(d), sch: schShort(r), id: i.id + '#' + q.ri + '#' + d}); }); });
      if (!ents.length && i.hari > 0) { var d0 = Math.min(i.hari, dim(k)); ents.push({item: i, row: null, name: i.name, sub: '', amt: Math.round(i.bud), day: d0, date: k + '-' + p2(d0), sch: '', id: i.id + '#w#' + d0, whole: true}); }
      ents.sort(function (a, b) { return a.day - b.day; });
      ents.forEach(function (e) {
        if (e.whole) { e.paid = i.used > 0; e.used = i.used; return; }
        var nm = nz(e.row.n), t = null;
        if (nm) t = mine.filter(function (q) { return !q.u && (nz(q.x.Barang) === nm || nz(q.x.Toko) === nm); })[0];
        if (!t) t = mine.filter(function (q) { return !q.u && Math.round(+q.x.Jumlah) === Math.round(e.amt); })[0];
        if (t) { t.u = true; e.paid = true; e.used = +t.x.Jumlah || 0; } else e.paid = false;
      });
      out = out.concat(ents);
    });
    return out.sort(function (a, b) { return a.day - b.day; });
  }
  function model(J, k) {
    var own = S.owner, lines = allLines().filter(function (l) { return B.lineJenis(l) === J; }), bm = C2.budgetMonth(lines, S.tx, k, own), cnt = {}, id, x;
    for (id in S.tx) { x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== J || C2.monthKey(x.Waktu) !== k) continue; if (own && own !== 'Semua' && x.PemilikDompet !== own) continue; cnt[x.KodeAkun] = (cnt[x.KodeAkun] || 0) + 1; }
    var items = bm.rows.map(function (r) {
      var l = r.line, kode = l.scope === 'sub' ? l.key : '';
      return {id: l.id, l: l, name: B.lineName(l), grp: B.lineGroup(l), kode: kode, fix: +l.hari > 0 || (l.rincian || []).some(hasSch), hari: +l.hari || 0, kind: l.kind === 'i' ? 'i' : 'k', bud: r.tersedia, used: r.terpakai, left: r.sisa, cnt: cnt[kode] || 0, paid: r.terpakai > 0, dasar: r.dasar, r: r};
    });
    var cats = B.groupsOf(J).map(function (g) { var it = items.filter(function (i) { return i.grp === g.nama && !i.fix; }); return {nama: g.nama, items: it, bud: it.reduce(function (a, i) { return a + i.bud; }, 0), used: it.reduce(function (a, i) { return a + i.used; }, 0)}; }).filter(function (c) { return c.items.length; });
    return {J: J, k: k, items: items, cats: cats, fixed: occs(items, J, k), tot: bm.total};
  }
  function cls(used, bud, inc) { if (inc) return 'ok'; var p = bud ? used / bud : (used ? 2 : 0); return p > 1 ? 'over' : p * 100 >= cfg().warn ? 'warn' : 'ok'; }
  function when(i, k, inc) {
    if (!isNow(k)) return L('Tgl ', 'Day ') + i.day;
    var d = i.day - (+today().substr(8, 2));
    if (d > 0) return inc ? L('Perkiraan cair ' + d + ' hari lagi', 'Expected in ' + d + ' days') : L('Jatuh tempo ' + d + ' hari lagi', 'Due in ' + d + ' days');
    if (d === 0) return inc ? L('Cair hari ini', 'Expected today') : L('Jatuh tempo hari ini', 'Due today');
    return L('Lewat ' + (-d) + ' hari', (-d) + ' days late');
  }
  function gi(grp, name, kode, cls2) { return '<span class="gi ' + (cls2 || '') + '">' + X.catIcon(grp, name, kode) + '</span>'; }
  function ownerLabel() { return S.owner === 'Semua' ? L('Semua', 'All') : S.owner; }

  // ------------------------------------------------------------ BERANDA
  function pct(v, tot) { if (!(tot > 0) || !(v > 0)) return ''; var p = v / tot * 100; return (p >= 1 ? String(Math.round(p)) : p.toFixed(1).replace('.', L(',', '.'))) + '%'; }
  function catRow(c, J, tot) {
    var inc = J === 'Income', k = cls(c.used, c.bud, inc), p = c.bud ? c.used / c.bud : (c.used ? 1 : 0);
    return '<button class="bu-ln" data-act="bu-open" data-g="' + esc(c.nama) + '"><div class="bu-h">' + gi(c.nama, '', '', 'bu-ci') + '<div class="bu-nm"><b>' + esc(dn(c.nama)) + '</b>' + (k === 'over' ? '<small class="out">' + L('Lewat ', 'Over ') + sh(c.used - c.bud) + '</small>' : '') + '</div><div class="bu-rt"><b>' + num(c.used) + '</b><small>' + L('dari ', 'of ') + num(c.bud) + (pct(c.bud, tot) ? ' · ' + pct(c.bud, tot) : '') + '</small></div></div><div class="bu-tr ' + k + '"><i style="width:' + Math.min(100, p * 100) + '%"></i></div></button>';
  }
  function fixRow(e, k, inc) {
    var wk = e.row && e.row.fr === 'w' ? WDS[+e.row.hw][0] + ' ' : '';
    return '<div class="bu-ln bu-fx"><div class="bu-h"><span class="bu-ci bu-i2">' + Ic(e.paid ? P.check : P.repeat) + '</span><div class="bu-nm"><b>' + esc(e.name) + '</b><small>' + (e.sub ? esc(e.sub) + ' · ' : '') + (e.paid ? wk + L('Tgl ', 'Day ') + e.day + ' · ' + rp(e.used) : wk + esc(when(e, k, inc)) + ' · ' + rp(e.amt)) + '</small></div>' +
      (e.paid ? '<span class="bu-badge">' + (inc ? L('Diterima', 'Received') : L('Terbayar', 'Paid')) + '</span>' : '<button class="bu-btn sm" data-act="bu-pay" data-id="' + esc(e.id) + '">' + L('Catat', 'Record') + '</button>') + '</div></div>';
  }
  function homeList(J) {
    var inc = J === 'Income', k = B.curMonth(), m = model(J, k), T = m.tot, h = '', np = m.fixed.filter(function (i) { return i.paid; }).length, key = J, shown = U().paid[key];
    if (!m.items.length) return '<div class="bu-empty"><b>' + L('Belum ada anggaran bulan ini', 'No budget this month') + '</b><p>' + L('Susun dari pemasukan, lalu isi tiap kategori.', 'Start with income, then fill each category.') + '</p><button class="bu-btn pri" data-act="bu-wiz">' + Ic(P.plan) + L('Susun anggaran', 'Plan budget') + '</button></div>';
    h += '<div class="bu-hero"><div class="lb">' + (inc ? L('Diterima bulan ini', 'Received this month') : L('Sisa bulan ini', 'Left this month')) + '</div><div class="big"><small>Rp</small>' + num(inc ? T.terpakai : T.tersedia - T.terpakai) + '</div><div class="sub">' + (inc ? L('dari target ', 'of target ') + rp(T.tersedia) : L('Terpakai ', 'Spent ') + rp(T.terpakai) + L(' dari ', ' of ') + rp(T.tersedia)) + '</div><div class="bu-stk"><i style="width:' + Math.min(100, T.tersedia ? (T.terpakai / T.tersedia * 100) : 0) + '%"></i></div></div>';
    var xo = (!inc && X.ev490) ? X.ev490.out(k) : null;
    if (xo && xo.total) h += '<button class="bu-ln bu-evx" data-x="go" data-v="ev"><div class="bu-h"><span class="bu-ci bu-i2">' + Ic(P.swap) + '</span><div class="bu-nm"><b>' + L('Di luar budget · Event', 'Outside budget · Events') + '</b><small>' + esc(xo.events.map(function (e) { return e.nama; }).join(', ')) + '</small></div><div class="bu-rt"><b>' + num(xo.total) + '</b><small>' + L('tidak menggerus kuota', 'not in quotas') + '</small></div></div></button>';
    if (m.fixed.length) {
      h += '<div class="bu-grp"><span>' + (inc ? L('Pemasukan tetap', 'Fixed income') : L('Tagihan tetap', 'Fixed bills')) + '</span><span>' + np + L(' dari ', ' of ') + m.fixed.length + (inc ? L(' diterima', ' received') : L(' terbayar', ' paid')) + '</span></div>';
      h += m.fixed.filter(function (i) { return !i.paid; }).map(function (i) { return fixRow(i, k, inc); }).join('');
      if (np) h += '<button class="bu-ln bu-fold" data-act="bu-paid" data-k="' + key + '"><span class="bu-ci bu-i2">' + Ic(P.check) + '</span><b>' + np + (inc ? L(' pemasukan sudah diterima', ' received') : L(' tagihan sudah terbayar', ' bills paid')) + '</b>' + Ic(shown ? P.up : P.down) + '</button>';
      if (shown) h += m.fixed.filter(function (i) { return i.paid; }).map(function (i) { return fixRow(i, k, inc); }).join('');
    }
    if (m.cats.length) h += '<div class="bu-grp"><span>' + (inc ? L('Kategori pemasukan', 'Income categories') : L('Anggaran kategori', 'Category budgets')) + '</span><span></span></div>' + m.cats.map(function (c) { return catRow(c, J, T.tersedia); }).join('');
    return h;
  }
  function vHome() {
    var J = B.curJenis(), inc = J === 'Income', k = B.curMonth();
    return '<div class="bu-top"><b>' + L('Anggaran', 'Budget') + '</b><span><button class="bu-rb" data-act="bu-wiz" aria-label="' + L('Penyusunan anggaran', 'Plan budget') + '">' + Ic(P.plan, 20) + '</button><button class="bu-rb" data-act="bu-set" aria-label="' + L('Pengaturan', 'Settings') + '">' + Ic(P.gear, 20) + '</button></span></div>' +
      '<div class="bu-trow"><div class="seg sm">' + [['Income', L('Pemasukan', 'Income')], ['Expense', L('Pengeluaran', 'Expense')]].map(function (x) { return '<button class="' + (J === x[0] ? 'on' : '') + '" data-act="bl-jenis" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' + X.dd(ownerLabel(), 'owner', 'bu-owner', S.owner) + '</div>' +
      '<div class="mnav"><button class="hb" data-act="bm-prev" aria-label="‹">' + ICON.back + '</button><b>' + esc(B.monthLabel(k)) + '</b><button class="hb" data-act="bm-next" aria-label="›"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>' + homeList(J);
  }

  // ------------------------------------------------------------ DETAIL KATEGORI
  function vDetail() {
    var J = B.curJenis(), inc = J === 'Income', k = B.curMonth(), m = model(J, k), g = U().cat, c = m.cats.filter(function (x) { return x.nama === g; })[0];
    if (!c) { U().scr = 'home'; return vHome(); }
    var kk = cls(c.used, c.bud, inc), left = c.bud - c.used, h = '<div class="bu-top"><button class="bu-rb" data-act="bu-home" aria-label="' + L('Kembali', 'Back') + '">' + Ic(P.back, 20) + '</button><b class="bu-t2">' + esc(dn(g)) + '</b><span style="width:38px"></span></div>';
    h += '<div class="bu-card"><div class="bu-row2"><div><div class="muted sm">' + (inc ? L('Diterima', 'Received') : L('Terpakai', 'Spent')) + '</div><div class="bu-b28">' + rp(c.used) + '</div></div><div class="bu-r"><div class="muted sm">' + (inc ? L('Kurang', 'Short') : L('Sisa', 'Left')) + '</div><b class="' + (!inc && left < 0 ? 'out' : '') + '">' + rp(inc ? Math.max(0, left) : left) + '</b></div></div><div class="bu-tr ' + kk + '"><i style="width:' + Math.min(100, c.bud ? c.used / c.bud * 100 : 0) + '%"></i></div><div class="bu-row2 muted sm"><span>' + L('dari ', 'of ') + rp(c.bud) + '</span><span>' + Math.round(c.bud ? c.used / c.bud * 100 : 0) + '%</span></div></div>';
    h += '<div class="bu-sec">' + (inc ? L('Item pemasukan', 'Income items') : L('Item anggaran', 'Budget items')) + '</div><div class="bu-card nop">' + c.items.map(function (i) {
      var lf = i.bud - i.used, p = i.bud ? i.used / i.bud * 100 : 0;
      return '<div class="bu-it"><div class="bu-h">' + gi(g, i.name, i.kode, 'bu-ci s') + '<div class="bu-nm"><b>' + esc(i.name) + '</b><small>' + esc(i.kode || '') + (i.kode ? ' · ' : '') + i.cnt + L(' transaksi', ' transactions') + '</small></div><div class="bu-rt"><b class="' + (!inc && lf < 0 ? 'out' : '') + '">' + (inc ? L('Kurang ', 'Short ') + sh(Math.max(0, lf)) : (lf < 0 ? L('Lewat ', 'Over ') : L('Sisa ', 'Left ')) + sh(Math.abs(lf))) + '</b><small>' + sh(i.used) + ' / ' + sh(i.bud) + (pct(i.bud, m.tot.tersedia) ? ' · ' + pct(i.bud, m.tot.tersedia) : '') + '</small></div><button class="bu-plus" data-act="bu-add" data-id="' + esc(i.id) + '" aria-label="' + L('Catat', 'Record') + '">' + Ic(P.plus) + '</button></div><div class="bu-tr ' + (inc ? 'ok' : (p > 100 ? 'over' : p >= cfg().warn ? 'warn' : 'ok')) + ' thin"><i style="width:' + Math.min(100, p) + '%"></i></div></div>';
    }).join('') + '</div>';
    var tx = []; for (var id in S.tx) { var x = S.tx[id]; if (x.Status === 'Aktif' && x.Jenis === J && x.Kategori === g && C2.monthKey(x.Waktu) === k && (S.owner === 'Semua' || x.PemilikDompet === S.owner)) tx.push(x); }
    tx.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
    if (tx.length) h += '<div class="bu-sec">' + L('Transaksi terbaru', 'Latest transactions') + '</div><div class="bu-card nop">' + tx.slice(0, 4).map(function (x) { var nm = x.Toko || x.Barang || x.Catatan || dn((katOf(x.KodeAkun) || {}).SubKategori || ''); return '<div class="bu-tx"><div><b>' + esc(nm) + '</b><small>' + esc(x.Waktu.substr(8, 2) + '/' + x.Waktu.substr(5, 2)) + '</small></div><span class="' + (inc ? 'in' : 'out') + '">' + (inc ? '+' : '-') + num(+x.Jumlah) + '</span></div>'; }).join('') + '</div>';
    return h + '<div class="bu-dock"><button class="bu-btn" data-act="bu-ubah">' + Ic(P.edit) + L('Ubah', 'Edit') + '</button>' + (inc ? '' : '<button class="bu-btn pri" data-act="bu-ro">' + Ic(P.swap) + L('Pindah dana', 'Move funds') + '</button>') + '</div>';
  }

  // ------------------------------------------------------------ PENGATURAN
  function vSet() {
    var c = cfg();
    return '<div class="bu-top"><button class="bu-rb" data-act="bu-home" aria-label="' + L('Kembali', 'Back') + '">' + Ic(P.back, 20) + '</button><b class="bu-t2">' + L('Pengaturan Budget', 'Budget settings') + '</b><span style="width:38px"></span></div><div class="bu-card nop">' +
      '<div class="bu-set"><div><b>' + L('Bawa sisa ke bulan depan', 'Carry over leftovers') + '</b><small>' + L('Untuk anggaran pengeluaran yang baru dibuat. Bisa diubah per anggaran.', 'For newly created expense budgets.') + '</small></div><button class="tog' + (c.roll ? ' on' : '') + '" data-act="bu-sroll"><i></i></button></div>' +
      '<div class="bu-set"><div><b>' + L('Peringatan hampir habis', 'Near-limit warning') + '</b><small>' + L('Batang berubah kuning di angka ini', 'Bar turns yellow at this level') + '</small></div><div class="bu-segs">' + [70, 80, 90].map(function (v) { return '<button class="' + (c.warn === v ? 'on' : '') + '" data-act="bu-swarn" data-v="' + v + '">' + v + '%</button>'; }).join('') + '</div></div>' +
      '<div class="bu-set"><div><b>' + L('Acuan pembagian', 'Split guide') + '</b><small>' + L('Kebutuhan / Keinginan / Tabungan', 'Needs / Wants / Savings') + '</small></div><button class="bu-chip on" data-act="bu-split">' + spt() + '</button></div></div>' +
      '<div class="bu-note">' + L('Tagihan tetap tidak dicatat otomatis. Saat jatuh tempo kamu diminta konfirmasi dulu lewat tombol Catat.', 'Fixed bills are never recorded automatically. Use Record when due.') + '</div>';
  }

  // ------------------------------------------------------------ helper jumlah per bulan (riwayat tidak berubah)
  function withAmount(l, k, val, scope) {
    var d = JSON.parse(JSON.stringify(l)); delete d.id; delete d._oleh; d.ov = d.ov || {};
    if (scope === 'bulan') { d.ov[k] = val; return d; }
    var old = +l.jumlah || 0;
    if (old !== val) { var from = l.mulai && l.mulai < k ? l.mulai : k, lim = C2.addMonthKey(k, -36); if (from < lim) from = lim; for (var m = from; m < k; m = C2.addMonthKey(m, 1)) if (d.ov[m] == null) d.ov[m] = old; }
    Object.keys(d.ov).forEach(function (m) { if (m >= k) delete d.ov[m]; });
    d.jumlah = val; return d;
  }
  function op(l, d) { return {op: 'simpan', tipe: 'anggaran', id: l.id, data: d}; }

  // ------------------------------------------------------------ kalkulator
  function ev(e) { var r = X.exprEval(e, false); return isFinite(r) ? Math.max(0, r) : 0; }
  function fmtE(e) { return e.replace(/\d+/g, function (m) { return C.fmtNum(+m); }).replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/-/g, ' − ').replace(/\+/g, ' + '); }
  function calc(label, v, cb) { K = {label: label, e: String(Math.round(v || 0)), cb: cb, fresh: true}; kRender(); }
  function kRender() {
    if (!K) { $('#overlay2').innerHTML = ''; return; }
    var has = /[+\-*\/]/.test(K.e.replace(/^-/, '')), keys = [['C', 'C', 'o'], ['⌫', 'B', 'o'], ['÷', '/', 'o'], ['×', '*', 'o'], ['7', '7'], ['8', '8'], ['9', '9'], ['−', '-', 'o'], ['4', '4'], ['5', '5'], ['6', '6'], ['+', '+', 'o'], ['1', '1'], ['2', '2'], ['3', '3'], ['=', '=', 'e'], ['0', '0'], ['000', '000', 'o']];
    $('#overlay2').innerHTML = '<div class="scrim" data-act="bu-kx"></div><div class="sheet bu-sh"><div class="bu-gr"></div><div class="bu-klb">' + esc(K.label) + '</div><div class="bu-kex">' + (has ? esc(fmtE(K.e)) : '&nbsp;') + '</div><div class="bu-kv"><small>Rp</small>' + num(ev(K.e)) + '</div><div class="bu-kp">' +
      keys.map(function (k) { return '<button data-act="bu-kp" data-v="' + k[1] + '" class="' + (k[2] || '') + '">' + k[0] + '</button>'; }).join('') + '<button class="w" data-act="bu-kok">' + L('Selesai', 'Done') + '</button></div></div>';
  }
  Object.assign(A, {
    'bu-kp': function (el) {
      var k = el.dataset.v, ops = '+-*/', last = K.e.slice(-1);
      if (k === 'C') { K.e = ''; K.fresh = false; } else if (k === 'B') { K.e = K.fresh ? '' : K.e.slice(0, -1); K.fresh = false; }
      else if (k === '=') { K.e = String(ev(K.e)); K.fresh = true; }
      else if (ops.indexOf(k) > -1) { K.fresh = false; if (!K.e && k !== '-') return; if (ops.indexOf(last) > -1) K.e = K.e.slice(0, -1) + k; else K.e += k; }
      else { if (K.fresh) { K.e = ''; K.fresh = false; } if (K.e === '0') K.e = ''; if ((K.e.split(/[+\-*\/]/).pop() || '').length < 12 && K.e.length < 60) K.e += k; }
      kRender();
    },
    'bu-kok': function () { var cb = K.cb, v = ev(K.e); K = null; kRender(); cb(v); },
    'bu-kx': function () { K = null; kRender(); }
  });

  // v4.6.3: keyboard fisik (desktop) untuk kalkulator nominal
  document.addEventListener('keydown', function (e) {
    if (!K || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    var k = e.key, m = null;
    if (/^[0-9]$/.test(k)) m = k; else if (k === '+' || k === '-' || k === '/') m = k; else if (k === '*' || k === 'x' || k === 'X') m = '*';
    else if (k === ',' || k === '.') return e.preventDefault();
    else if (k === 'Backspace') m = 'B'; else if (k === 'Delete' || k === 'c' || k === 'C') m = 'C'; else if (k === '=') m = '=';
    else if (k === 'Enter') { e.preventDefault(); e.stopPropagation(); A['bu-kok'](); return; }
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); A['bu-kx'](); return; }
    if (m == null) return;
    e.preventDefault(); e.stopPropagation(); A['bu-kp']({dataset: {v: m}});
  }, true);

  // ------------------------------------------------------------ sheet
  function shHead(title, sub) { return '<div class="bu-gr"></div><div class="bu-sht">' + esc(title) + '</div>' + (sub ? '<div class="bu-shs">' + esc(sub) + '</div>' : ''); }
  function shOpen(html) { $('#overlay').innerHTML = '<div class="scrim" data-act="bu-sc"></div><div class="sheet bu-sh">' + html + '</div>'; }
  function shRender() {
    if (!SHV) return; var f = SHV.k, st = $('#overlay .bu-sh'), y = st ? st.scrollTop : 0;
    shOpen(f === 'ubah' ? shUbah() : f === 'ro' ? shRo() : f === 'add' ? shAdd() : f === 'rinci' ? shRinci() : f === 'jad' ? shJad() : f === 'wd' ? shWd() : shSplit());
    var n = $('#overlay .bu-sh'); if (n) n.scrollTop = y;
  }
  function shClose() { SHV = null; X.closeOverlays(); }
  A['bu-sc'] = function () { shClose(); };
  function amtBtn(act, id, v, extra) { return '<button class="bu-am" data-act="' + act + '" data-id="' + esc(id) + '"' + (extra || '') + '>' + num(v) + '</button>'; }
  function foot(cancel, okAct, okLabel, dis) { return '<div class="bu-ft"><button class="bu-btn" data-act="' + cancel + '">' + L('Batal', 'Cancel') + '</button><button class="bu-btn pri" data-act="' + okAct + '"' + (dis ? ' disabled' : '') + '>' + okLabel + '</button></div>'; }
  function scopeOpts(sc) { return [['bulan', L('Bulan ini saja', 'This month only'), L('Bulan lain tidak berubah', 'Other months unchanged')], ['terus', L('Bulan ini dan seterusnya', 'This month onward'), L('Bulan lalu tetap seperti semula', 'Past months stay as they were')]].map(function (o) { return '<button class="bu-opt' + (sc === o[0] ? ' on' : '') + '" data-act="bu-scope" data-v="' + o[0] + '"><div><b>' + o[1] + '</b><small>' + o[2] + '</small></div>' + (sc === o[0] ? Ic(P.check) : '') + '</button>'; }).join(''); }

  // Ubah anggaran (per item dalam satu kategori)
  function shUbah() {
    var s = SHV, m = model(s.J, B.curMonth()), c = m.cats.filter(function (x) { return x.nama === s.g; })[0]; if (!c) return shHead('');
    return shHead(L('Ubah anggaran', 'Edit budget'), dn(s.g)) + '<div class="bu-card nop">' + c.items.map(function (i) { return '<div class="bu-set"><div><b>' + esc(i.name) + '</b><small>' + (s.J === 'Income' ? L('Diterima ', 'Received ') : L('Terpakai ', 'Spent ')) + sh(i.used) + '</small></div>' + amtBtn('bu-uedit', i.id, s.v[i.id]) + '</div>'; }).join('') + '</div><div class="bu-sec">' + L('Berlaku untuk', 'Applies to') + '</div>' + scopeOpts(s.scope) + foot('bu-sc', 'bu-usave', L('Simpan', 'Save'));
  }
  A['bu-ubah'] = function () { var J = B.curJenis(), g = U().cat, m = model(J, B.curMonth()), c = m.cats.filter(function (x) { return x.nama === g; })[0], v = {}; if (!c) return; c.items.forEach(function (i) { v[i.id] = i.dasar; }); SHV = {k: 'ubah', J: J, g: g, v: v, scope: 'terus'}; shRender(); };
  A['bu-uedit'] = function (el) { var id = el.dataset.id; calc(L('Anggaran per bulan', 'Monthly budget'), SHV.v[id], function (v) { SHV.v[id] = v; shRender(); }); };
  A['bu-scope'] = function (el) { SHV.scope = el.dataset.v; shRender(); };
  A['bu-usave'] = function () {
    var s = SHV, k = B.curMonth(), ops = [];
    allLines().forEach(function (l) { if (s.v[l.id] != null && s.v[l.id] !== (+(model(s.J, k).items.filter(function (i) { return i.id === l.id; })[0] || {}).dasar)) ops.push(op(l, withAmount(l, k, s.v[l.id], s.scope))); });
    if (!ops.length) return shClose();
    rc.batch(ops).then(function () { shClose(); X.toast(L('Anggaran diubah', 'Budget updated')); X.render(); }).catch(function (e) { X.toast(X.srvErr(e)); });
  };

  // Pindah dana antar kategori (bulan ini)
  function shRo() {
    var s = SHV, m = model('Expense', B.curMonth()), to = m.cats.filter(function (c) { return c.nama === s.g; })[0], src = m.cats.filter(function (c) { return c.nama !== s.g && c.bud - c.used > 0; }), fr = src.filter(function (c) { return c.nama === s.from; })[0], mx = fr ? fr.bud - fr.used : 0;
    return shHead(L('Pindah dana ke ', 'Move funds to ') + dn(s.g), L('Hanya berlaku bulan ini.', 'This month only.')) + '<div class="bu-sec">' + L('Ambil dari', 'Take from') + '</div>' + (src.length ? src.map(function (c) { return '<button class="bu-opt' + (s.from === c.nama ? ' on' : '') + '" data-act="bu-rofrom" data-g="' + esc(c.nama) + '"><div><b>' + esc(dn(c.nama)) + '</b><small>' + L('Sisa ', 'Left ') + sh(c.bud - c.used) + '</small></div>' + (s.from === c.nama ? Ic(P.check) : '') + '</button>'; }).join('') : '<div class="bu-note">' + L('Tidak ada kategori yang masih punya sisa.', 'No category has leftovers.') + '</div>') +
      '<div class="bu-sec">' + L('Jumlah', 'Amount') + '</div><div class="bu-set"><div><b>' + rp(s.amt) + '</b><small>' + (fr ? L('Maksimal ', 'Max ') + sh(mx) : '') + '</small></div><button class="bu-am" data-act="bu-roamt">' + L('Ubah', 'Edit') + '</button></div>' +
      (fr ? '<div class="bu-cmp"><div><small>' + esc(dn(fr.nama)) + '</small><b>' + sh(fr.bud) + ' → ' + sh(fr.bud - s.amt) + '</b></div><div><small>' + esc(dn(to.nama)) + '</small><b>' + sh(to.bud) + ' → ' + sh(to.bud + s.amt) + '</b></div></div>' : '') + foot('bu-sc', 'bu-rodo', L('Pindahkan', 'Move'), !(fr && s.amt > 0 && s.amt <= mx));
  }
  A['bu-ro'] = function () { var m = model('Expense', B.curMonth()), g = U().cat, src = m.cats.filter(function (c) { return c.nama !== g && c.bud - c.used > 0; }).sort(function (a, b) { return (b.bud - b.used) - (a.bud - a.used); })[0]; SHV = {k: 'ro', g: g, from: src ? src.nama : '', amt: src ? Math.min(100000, src.bud - src.used) : 0}; shRender(); };
  A['bu-rofrom'] = function (el) { var m = model('Expense', B.curMonth()), c = m.cats.filter(function (x) { return x.nama === el.dataset.g; })[0]; SHV.from = el.dataset.g; SHV.amt = Math.min(SHV.amt, c.bud - c.used); shRender(); };
  A['bu-roamt'] = function () { var m = model('Expense', B.curMonth()), c = m.cats.filter(function (x) { return x.nama === SHV.from; })[0], mx = c ? c.bud - c.used : 0; calc(L('Jumlah dipindahkan', 'Amount to move'), SHV.amt, function (v) { SHV.amt = Math.min(v, mx); shRender(); }); };
  A['bu-rodo'] = function () {
    var s = SHV, k = B.curMonth(), m = model('Expense', k), fr = m.cats.filter(function (c) { return c.nama === s.from; })[0], to = m.cats.filter(function (c) { return c.nama === s.g; })[0], rem = s.amt, ops = [];
    fr.items.slice().sort(function (a, b) { return (b.bud - b.used) - (a.bud - a.used); }).forEach(function (i) { var take = Math.min(rem, Math.max(0, i.bud - i.used), i.dasar); if (take <= 0) return; rem -= take; var d = JSON.parse(JSON.stringify(i.l)); delete d.id; d.ov = d.ov || {}; d.ov[k] = i.dasar - take; ops.push(op(i.l, d)); });
    if (rem > 0) { X.toast(L('Sisa kategori asal tidak cukup', 'Not enough left in source')); return; }
    var t0 = to.items[0], d2 = JSON.parse(JSON.stringify(t0.l)); delete d2.id; d2.ov = d2.ov || {}; d2.ov[k] = t0.dasar + s.amt; ops.push(op(t0.l, d2));
    rc.batch(ops).then(function () { shClose(); X.toast(sh(s.amt) + L(' dipindah ke ', ' moved to ') + dn(s.g)); X.render(); }).catch(function (e) { X.toast(X.srvErr(e)); });
  };

  // Acuan 50/30/20
  function shSplit() {
    var s = SP, t = Math.max(0, 100 - s.k - s.i);
    return shHead(L('Acuan pembagian', 'Split guide'), L('Batas pengingat saat menyusun. Tabungan otomatis sisanya.', 'Reminder limits when planning. Savings is the remainder.')) + '<div class="bu-segs wide">' + [[50, 30], [60, 20], [70, 20]].map(function (p) { return '<button class="' + (s.k === p[0] && s.i === p[1] ? 'on' : '') + '" data-act="bu-spre" data-k="' + p[0] + '" data-i="' + p[1] + '">' + p[0] + '/' + p[1] + '/' + (100 - p[0] - p[1]) + '</button>'; }).join('') + '</div><div class="bu-card nop">' +
      [['k', L('Kebutuhan', 'Needs')], ['i', L('Keinginan', 'Wants')]].map(function (r) { return '<div class="bu-set"><b>' + r[1] + '</b><div class="bu-stp"><button data-act="bu-sstp" data-w="' + r[0] + '" data-d="-5">' + Ic(P.minus) + '</button><span>' + s[r[0]] + '%</span><button data-act="bu-sstp" data-w="' + r[0] + '" data-d="5">' + Ic(P.plus) + '</button></div></div>'; }).join('') + '<div class="bu-set"><div><b>' + L('Tabungan', 'Savings') + '</b><small>' + L('Otomatis', 'Automatic') + '</small></div><b>' + t + '%</b></div></div>' + foot('bu-sc', 'bu-ssave', L('Simpan', 'Save'), s.k + s.i > 100);
  }
  var SP = null;
  A['bu-split'] = function () { var s = cfg().sp; SP = {k: s.k, i: s.i}; SHV = {k: 'split'}; shRender(); };
  A['bu-spre'] = function (el) { SP = {k: +el.dataset.k, i: +el.dataset.i}; shRender(); };
  A['bu-sstp'] = function (el) { SP[el.dataset.w] = Math.max(0, Math.min(100, SP[el.dataset.w] + (+el.dataset.d))); shRender(); };
  A['bu-ssave'] = function () { var c = cfg(); c.sp = {k: SP.k, i: SP.i}; csave(c).then(function () { SHV = null; X.closeOverlays(); X.toast(L('Acuan ', 'Guide ') + spt() + L(' disimpan', ' saved')); }); };

  // ------------------------------------------------------------ tombol + dan Catat (formulir Catat asli)
  function catat(ini) { if (X.m5c) X.m5c.open(ini); else X.openForm(ini); }
  A['bu-add'] = function (el) { var J = B.curJenis(), i = model(J, B.curMonth()).items.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!i) return; catat(i.kode ? {jenis: J, kodeAkun: i.kode} : {jenis: J}); };
  function payEntry(J, e) {
    var ini = {jenis: J, jumlah: Math.round(e.amt)}; if (e.item.kode) ini.kodeAkun = e.item.kode;
    if (e.row && (e.row.n || '').trim()) { if (J === 'Income') ini.toko = e.row.n.trim(); else ini.barang = e.row.n.trim(); }
    catat(ini);
  }
  A['bu-pay'] = function (el) {
    var J = B.curJenis(), e = model(J, B.curMonth()).fixed.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!e) return;
    payEntry(J, e);
  };

  // ------------------------------------------------------------ navigasi layar
  Object.assign(A, {
    'bu-home': function () { U().scr = 'home'; U().W = null; X.render(); },
    'bu-open': function (el) { U().scr = 'detail'; U().cat = el.dataset.g; X.render(); try { window.scrollTo(0, 0); } catch (e) {} },
    'bu-set': function () { U().scr = 'set'; X.render(); },
    'bu-paid': function (el) { U().paid[el.dataset.k] = !U().paid[el.dataset.k]; X.render(); },
    'bu-owner': function (el) { S.owner = el.dataset.v; X.render(); },
    'bu-sroll': function () { var c = cfg(); c.roll = !c.roll; csave(c); },
    'bu-swarn': function (el) { var c = cfg(); c.warn = +el.dataset.v; csave(c); }
  });

  // ------------------------------------------------------------ PENYUSUNAN (wizard)
  function ownerNow() { return B.ownerNow(); }
  function spentBy(J, k) { var m = {}, id, x, own = S.owner; for (id in S.tx) { x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== J || C2.monthKey(x.Waktu) !== k) continue; if (own && own !== 'Semua' && x.PemilikDompet !== own) continue; m[x.KodeAkun] = (m[x.KodeAkun] || 0) + (+x.Jumlah || 0); } return m; }
  function wkey(J, kode) { return J.charAt(0) + ':' + kode; }
  function wizItems(J, k) {
    var pk = C2.addMonthKey(k, -1), own = ownerNow(), lines = allLines().filter(function (l) { return B.lineJenis(l) === J && l.scope === 'sub' && (!l.pemilik || l.pemilik === own) && katOf(l.key) && (!l.sampai || l.sampai >= pk); }), by = {}, out = [];
    var bmPrev = C2.budgetMonth(lines, S.tx, pk, own).rows, dasarPrev = {}; bmPrev.forEach(function (r) { dasarPrev[r.line.id] = r.dasar; });
    var sp1 = spentBy(J, pk), sp2 = spentBy(J, C2.addMonthKey(pk, -1)), sp3 = spentBy(J, C2.addMonthKey(pk, -2));
    lines.forEach(function (l) { by[l.key] = {J: J, kode: l.key, line: l, prevBud: dasarPrev[l.id] != null ? dasarPrev[l.id] : (+l.jumlah || 0), prevSpent: sp1[l.key] || 0, kind: l.kind === 'i' ? 'i' : 'k', hari: +l.hari || 0, det: (l.rincian || []).map(function (x) { var o = {n: x.n, j: +x.j || 0}; if (hasSch(x)) { o.fr = x.fr === 'w' ? 'w' : 'm'; if (x.fr === 'w') o.hw = +x.hw; else o.hr = +x.hr; } return o; })}; });
    [sp1, sp2, sp3].forEach(function (sp) { Object.keys(sp).forEach(function (kode) { if (by[kode] || !katOf(kode) || katOf(kode).Kategori === X.NONOP_G) return; by[kode] = {J: J, kode: kode, line: null, prevBud: 0, prevSpent: sp1[kode] || 0, kind: 'k', hari: 0, det: []}; }); });
    B.groupsOf(J).forEach(function (g) { g.subs.forEach(function (sc) { var it = by[sc.KodeAkun]; if (it) { it.grp = g.nama; it.name = dn(sc.SubKategori); out.push(it); } }); });
    return out;
  }
  function wizInit(base) {
    var k = B.curMonth(), W = {step: 1, base: base || 'copy', k: k, items: wizItems('Income', k).concat(wizItems('Expense', k)), v: {}, kd: {}, hr: {}, dt: {}};
    W.items.forEach(function (i) { var key = wkey(i.J, i.kode); W.v[key] = base === 'blank' ? 0 : i.prevBud; W.kd[key] = i.kind; W.hr[key] = i.hari; if (i.det.length && base !== 'blank') { W.dt[key] = i.det.map(function (x) { return JSON.parse(JSON.stringify(x)); }); if (i.hari > 0 && !W.dt[key].some(hasSch)) W.dt[key].forEach(function (x) { x.fr = 'm'; x.hr = i.hari; }); if (W.dt[key].some(function (x) { return x.fr === 'w'; })) W.v[key] = rowsTotal(W.dt[key], k); } });
    W._s0 = wdSig(W);
    return W;
  }
  /* v4.9.4: draf Penyusunan tersimpan otomatis di perangkat */
  function wdKey() { return 'doit_wizdraft_' + (S.cfg && S.cfg.user || ''); }
  function wdSig(W) { return JSON.stringify([W.base, W.v, W.kd, W.hr, W.dt]); }
  function wdLoad() { try { var d = JSON.parse(localStorage.getItem(wdKey()) || 'null'); if (d && d.W && d.W.k >= today().substr(0, 7)) return d; } catch (e) {} return null; }
  function wdClear() { try { localStorage.removeItem(wdKey()); } catch (e) {} }
  function wdSave(W) { try { if (W.step === 1 && wdSig(W) === W._s0) return; localStorage.setItem(wdKey(), JSON.stringify({W: W, t: Date.now()})); } catch (e) {} }
  function wdAgo(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? L('baru saja', 'just now') : m < 60 ? m + L(' menit lalu', ' min ago') : m < 1440 ? Math.round(m / 60) + L(' jam lalu', ' h ago') : Math.round(m / 1440) + L(' hari lalu', ' d ago'); }
  function shWd() {
    var d = SHV.d, W = d.W;
    return shHead(L('Ada draf Penyusunan', 'Unfinished budget draft'), B.monthLabel(W.k) + ' · ' + L('langkah ', 'step ') + W.step + L(' dari 3 · diubah ', ' of 3 · edited ') + wdAgo(d.t)) + '<div class="bu-note" style="margin:6px 4px 10px">' + L('Isianmu tersimpan otomatis di perangkat ini. Lanjutkan, atau mulai baru dari anggaran bulan lalu.', 'Your input is saved on this device. Continue, or start fresh from last month.') + '</div><div class="bu-ft"><button class="bu-btn" data-act="bu-wdnew">' + L('Mulai baru', 'Start new') + '</button><button class="bu-btn pri" data-act="bu-wdres">' + L('Lanjutkan draf', 'Continue draft') + '</button></div>';
  }
  function wcalc() {
    var W = U().W, inc = 0, kn = 0, ke = 0;
    W.items.forEach(function (i) { var key = wkey(i.J, i.kode), v = W.v[key] || 0; if (i.J === 'Income') inc += v; else if (W.kd[key] === 'i') ke += v; else kn += v; });
    var un = inc - kn - ke; return {inc: inc, k: kn, i: ke, un: un, t: Math.max(0, un)};
  }
  function wtot(J) { var w = wcalc(); return J === 'Income' ? w.inc : w.k + w.i; }
  function pc(x, inc) { return inc ? Math.round(x / inc * 100) : 0; }
  function mix(w) { var tt = (w.k + w.i + w.t) || 1; return '<div class="bu-mini"><i style="width:' + w.k / tt * 100 + '%;background:var(--accent)"></i><i style="width:' + w.i / tt * 100 + '%;background:#e6b34f"></i><i style="width:' + w.t / tt * 100 + '%;background:#8fd4b6"></i></div>'; }
  var KN = function (k) { return k === 'i' ? L('Keinginan', 'Wants') : L('Kebutuhan', 'Needs'); };
  function wrow(i, J) {
    var W = U().W, key = wkey(J, i.kode), nd = W.dt[key] ? W.dt[key].length : 0, fix = W.hr[key] > 0 || (W.dt[key] || []).some(hasSch);
    return '<div class="bu-wr"><div class="bu-g"><b data-act="bu-rinci" data-key="' + esc(key) + '">' + esc(i.name) + ' ' + Ic(fix ? P.lock : P.next, 13) + '</b><small>' + (J === 'Income' ? '' : '<span class="bu-kn ' + W.kd[key] + '" data-act="bu-kind" data-key="' + esc(key) + '">' + KN(W.kd[key]) + '</span> ') + (fix ? schBrief(W.dt[key], W.hr[key]) + ' · ' : '') + (i.prevSpent || i.prevBud ? L('Bulan lalu ', 'Last month ') + sh(i.prevSpent || i.prevBud) : L('Baru', 'New')) + (nd ? ' · ' + nd + L(' rincian', ' details') : '') + (pct(W.v[key] || 0, wtot(J)) ? ' · ' + pct(W.v[key] || 0, wtot(J)) : '') + '</small></div>' + amtBtn('bu-wedit', key, W.v[key] || 0) + '</div>';
  }
  function wblocks(J) {
    var W = U().W, h = '', groups = B.groupsOf(J).filter(function (g) { return g.nama !== X.NONOP_G; }), shown = {};
    W.items.filter(function (i) { return i.J === J; }).forEach(function (i) { shown[i.grp] = 1; });
    groups.forEach(function (g) {
      var its = W.items.filter(function (i) { return i.J === J && i.grp === g.nama; }), s = its.reduce(function (a, i) { return a + (W.v[wkey(J, i.kode)] || 0); }, 0);
      h += '<div class="bu-chead">' + gi(g.nama, '', '', 'bu-ci s') + '<b>' + esc(dn(g.nama)) + '</b><span class="tt">' + sh(s) + (pct(s, wtot(J)) ? ' · ' + pct(s, wtot(J)) : '') + '</span></div><div class="bu-card nop">' + its.map(function (i) { return wrow(i, J); }).join('') + '<button class="bu-addi" data-act="bu-addi" data-g="' + esc(g.nama) + '" data-j="' + J + '">' + Ic(P.plus, 15) + L('Tambah item', 'Add item') + '</button></div>';
    });
    return h;
  }
  function vWiz() {
    var W = U().W; if (!W) { U().W = W = wizInit('copy'); }
    wdSave(W);
    var st = W.step, w = wcalc(), sp = spl(), h = '<div class="bu-top"><button class="bu-rb" data-act="bu-wback" aria-label="' + L('Kembali', 'Back') + '">' + Ic(st === 1 ? P.x : P.back, 20) + '</button><div class="bu-dots"><i class="on"></i><i class="' + (st >= 2 ? 'on' : '') + '"></i><i class="' + (st >= 3 ? 'on' : '') + '"></i></div><span style="width:38px"></span></div>';
    if (st === 1) {
      h += '<div class="bu-h1">' + L('Susun anggaran ', 'Plan ') + esc(B.monthLabel(W.k)) + '</div><div class="muted sm" style="margin:0 2px 10px">' + L('Mulai dari pemasukan yang kamu perkirakan bulan ini.', 'Start with the income you expect this month.') + '</div><div class="bu-segs wide"><button class="' + (W.base === 'copy' ? 'on' : '') + '" data-act="bu-wbase" data-v="copy">' + L('Salin bulan lalu', 'Copy last month') + '</button><button class="' + (W.base === 'blank' ? 'on' : '') + '" data-act="bu-wbase" data-v="blank">' + L('Mulai kosong', 'Start blank') + '</button></div>' + wblocks('Income') + '<div class="bu-card"><div class="bu-row2"><b>' + L('Total pemasukan', 'Total income') + '</b><b>' + rp(w.inc) + '</b></div></div>';
    }
    if (st === 2) {
      h += '<div class="bu-sum"><div class="bu-row2"><span class="muted sm">' + L('Pemasukan ', 'Income ') + sh(w.inc) + '</span><b class="' + (w.un < 0 ? 'out' : 'in') + '">' + (w.un < 0 ? L('Kelebihan ', 'Over by ') + sh(-w.un) : L('Belum dialokasikan ', 'Unallocated ') + sh(w.un)) + '</b></div>' + '<div class="bu-hint">' + Ic(P.next, 12) + L(' Ketuk label Kebutuhan / Keinginan di tiap item untuk menggantinya', ' Tap the Needs / Wants label on an item to switch it') + '</div>' + mix(w) + '<div class="bu-row2 muted xs"><span>' + KN('k') + ' ' + pc(w.k, w.inc) + '%</span><span>' + KN('i') + ' ' + pc(w.i, w.inc) + '%</span><span>' + L('Tabungan ', 'Savings ') + pc(w.t, w.inc) + '%</span></div></div>' + wblocks('Expense');
    }
    if (st === 3) {
      h += '<div class="bu-h1">' + L('Cek & terapkan', 'Review & apply') + '</div><div class="bu-hero"><div class="lb">' + L('Total anggaran ', 'Total budget ') + esc(B.monthLabel(W.k)) + '</div><div class="big"><small>Rp</small>' + num(w.k + w.i) + '</div><div class="sub">' + L('Pemasukan ', 'Income ') + rp(w.inc) + '</div><div class="bu-stk"><i style="width:' + Math.min(100, (w.k + w.i) / (w.inc || 1) * 100) + '%"></i></div><div class="sub" style="margin:6px 0 0">' + (w.un < 0 ? L('Kelebihan ', 'Over by ') + rp(-w.un) : L('Belum dialokasikan ', 'Unallocated ') + rp(w.un) + L(' (jadi tabungan)', ' (goes to savings)')) + '</div></div>' +
        '<div class="bu-card"><div class="bu-row2"><b>' + L('Pengingat ', 'Guide ') + spt() + '</b><button class="bu-chip" data-act="bu-split">' + L('Atur', 'Edit') + '</button></div>' + [[KN('k'), w.k, sp.k, 'var(--accent)'], [KN('i'), w.i, sp.i, '#e6b34f'], [L('Tabungan', 'Savings'), w.t, sp.t, '#8fd4b6']].map(function (r) { return '<div class="bu-gi"><div class="bu-row2 sm"><span>' + r[0] + '</span><span class="muted">' + pc(r[1], w.inc) + '% <small>· ' + L('acuan ', 'guide ') + r[2] + '%</small></span></div><div class="bu-mini"><i style="width:' + Math.min(100, pc(r[1], w.inc)) + '%;background:' + r[3] + '"></i></div></div>'; }).join('') + '<div class="muted sm" style="margin-top:10px">' + L('Hanya pengingat. Angka tetap bebas kamu atur.', 'Just a reminder. Amounts stay up to you.') + '</div></div>';
    }
    return h + '<div class="bu-dock">' + (st > 1 ? '<button class="bu-btn" data-act="bu-wprev">' + L('Kembali', 'Back') + '</button>' : '') + '<button class="bu-btn pri" data-act="' + (st === 3 ? 'bu-wapply' : 'bu-wnext') + '">' + (st === 3 ? Ic(P.check) + L('Terapkan', 'Apply') : L('Lanjut', 'Next') + Ic(P.next)) + '</button></div>';
  }
  function wfind(key) { return U().W.items.filter(function (i) { return wkey(i.J, i.kode) === key; })[0]; }
  Object.assign(A, {
    'bu-wiz': function () { var d = wdLoad(); if (d) { SHV = {k: 'wd', d: d}; shRender(); return; } A['bu-wiznew'](); },
    'bu-wiznew': function () { wdClear(); U().W = wizInit('copy'); U().scr = 'wiz'; X.render(); try { window.scrollTo(0, 0); } catch (e) {} },
    'bu-wdnew': function () { shClose(); A['bu-wiznew'](); },
    'bu-wdres': function () { var d = SHV && SHV.d || wdLoad(); shClose(); if (!d) return; U().W = d.W; U().scr = 'wiz'; X.render(); try { window.scrollTo(0, 0); } catch (e) {} },
    'bu-wbase': function (el) { var st = U().W.step; U().W = wizInit(el.dataset.v); U().W.step = st; X.render(); },
    'bu-wnext': function () { U().W.step++; X.render(); try { window.scrollTo(0, 0); } catch (e) {} },
    'bu-wprev': function () { U().W.step--; X.render(); },
    'bu-wback': function () { if (U().W.step === 1) { U().scr = 'home'; U().W = null; } else U().W.step--; X.render(); },
    'bu-wedit': function (el) { var key = el.dataset.id, W = U().W; if (W.dt[key]) return A['bu-rinci']({dataset: {key: key}}); calc(wfind(key).name, W.v[key], function (v) { W.v[key] = v; X.render(); }); },
    'bu-kind': function (el) { var W = U().W, key = el.dataset.key; W.kd[key] = W.kd[key] === 'i' ? 'k' : 'i'; X.render(); },
    'bu-wapply': function () {
      var W = U().W, k = W.k, own = ownerNow(), ops = [], cf = cfg(), pk = C2.addMonthKey(k, -1);
      W.items.forEach(function (i) {
        var key = wkey(i.J, i.kode), v = W.v[key] || 0, rin = (W.dt[key] || []).filter(function (x) { return (x.n || '').trim() || +x.j; }).map(function (x) { var o = {n: (x.n || '').trim(), j: +x.j || 0, k: 1}; if (hasSch(x)) { o.fr = x.fr === 'w' ? 'w' : 'm'; if (x.fr === 'w') o.hw = +x.hw; else o.hr = +x.hr; } return o; }), hari = W.hr[key] || 0;
        if (i.line) {
          if (v > 0) { var d = withAmount(i.line, k, v, 'terus'); d.kind = W.kd[key]; d.hari = hari; d.rincian = rin; d.aktif = true; if (d.sampai && d.sampai >= k) delete d.sampai; ops.push(op(i.line, d)); }
          else { var d0 = JSON.parse(JSON.stringify(i.line)); delete d0.id; d0.sampai = pk; ops.push(op(i.line, d0)); }
        } else if (v > 0) {
          var nd = {scope: 'sub', key: i.kode, pemilik: own, rincian: rin, jumlah: v, rollover: i.J === 'Expense' && cf.roll, mulai: k, ov: {}, aktif: true, kind: W.kd[key], hari: hari};
          if (i.J === 'Income') nd.jenis = 'Income'; ops.push({op: 'simpan', tipe: 'anggaran', data: nd});
        }
      });
      if (!ops.length) { U().scr = 'home'; U().W = null; X.render(); return; }
      var chunks = []; for (var ci = 0; ci < ops.length; ci += 20) chunks.push(ops.slice(ci, ci + 20)); chunks.reduce(function (pr, ch) { return pr.then(function () { return rc.batch(ch); }); }, Promise.resolve()).then(function () { wdClear(); U().scr = 'home'; U().W = null; X.toast(L('Anggaran ', 'Budget ') + B.monthLabel(k) + L(' diterapkan', ' applied')); X.render(); }).catch(function (e) { X.toast(X.srvErr(e)); });
    }
  });

  // Rincian (dasar angka)
  function shRinci() {
    var s = SHV, W = U().W, it = wfind(s.key), tot = rowsTotal(s.lines, W.k), wk = s.lines.filter(function (x) { return x.fr === 'w' && +x.hw > 0; });
    return shHead(L('Rincian: ', 'Details: ') + it.name, L('Dasar pembentuk angka. Tiap baris boleh punya jadwal tagihan sendiri. Pengeluaran aktual tetap dihitung per ', 'Basis for the amount. Each row may have its own bill schedule. Actuals are still counted per ') + it.name + '.') + '<div class="bu-card nop">' + s.lines.map(function (x, n) {
      var sc = hasSch(x), cnt = sc && x.fr === 'w' ? wDays(W.k, x.hw).length : 0;
      return '<div class="bu-rlw"><div class="bu-rl"><input class="input" data-burn="' + n + '" placeholder="' + L('mis. Nasi pecel', 'e.g. Rice') + '" value="' + esc(x.n) + '" autocomplete="off"><button class="bu-am" data-act="bu-rline" data-i="' + n + '">' + num(x.j) + (pct(rowMonth(x, W.k), wtot(s.key.charAt(0) === 'I' ? 'Income' : 'Expense')) ? '<i class="bu-pc">' + pct(rowMonth(x, W.k), wtot(s.key.charAt(0) === 'I' ? 'Income' : 'Expense')) + '</i>' : '') + '</button><button class="bu-x" data-act="bu-rdel" data-i="' + n + '" aria-label="' + L('Hapus', 'Delete') + '">' + Ic(P.x, 15) + '</button></div>' +
        '<button class="bu-rj' + (sc ? ' on' : '') + '" data-act="bu-rjad" data-i="' + n + '">' + Ic(P.repeat, 14) + '<span>' + (sc ? esc(schShort(x)) + (cnt ? ' · ' + cnt + '× = ' + num(x.j * cnt) : '') : L('Atur jadwal tagihan', 'Set bill schedule')) + '</span>' + Ic(P.next, 13) + '</button></div>';
    }).join('') + '<button class="bu-addi" data-act="bu-radd">' + Ic(P.plus, 15) + L('Tambah baris', 'Add row') + '</button></div><div class="bu-row2" style="margin:10px 4px"><b>' + L('Total ', 'Total ') + esc(B.monthLabel(W.k)) + '</b><b>' + rp(tot) + '</b></div>' +
      (wk.length ? '<div class="bu-note" style="margin-top:0">' + L('Jadwal mingguan dihitung nominal × jumlah harinya di bulan ini (4 atau 5 kali).', 'Weekly schedules count amount × occurrences this month (4 or 5).') + '</div>' : '') + foot('bu-sc', 'bu-rsave', L('Simpan', 'Save'));
  }
  function shJad() {
    var s = SHV, W = U().W, r = s.t, cnt = r.fr === 'w' && +r.hw > 0 ? wDays(W.k, r.hw).length : 0, nm = (s.lines[s.i].n || '').trim() || L('Baris ', 'Row ') + (s.i + 1);
    return shHead(L('Jadwal tagihan', 'Bill schedule'), nm) + '<div class="bu-segs bu-s3">' + [['', L('Tanpa jadwal', 'None')], ['m', L('Bulanan', 'Monthly')], ['w', L('Mingguan', 'Weekly')]].map(function (x) { return '<button class="' + ((r.fr || '') === x[0] ? 'on' : '') + '" data-act="bu-jfr" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (r.fr === 'm' ? '<div class="bu-card nop"><div class="bu-set"><div><b>' + L('Tanggal', 'Day') + '</b><small>' + L('Setiap bulan', 'Every month') + '</small></div><div class="bu-stp"><button data-act="bu-jday" data-d="-1">' + Ic(P.minus) + '</button><span>' + (isEnd(r.hr) ? L('Akhir', 'End') : (r.hr || 5)) + '</span><button data-act="bu-jday" data-d="1">' + Ic(P.plus) + '</button></div></div><div class="bu-set"><div><b>' + L('Akhir bulan', 'Month end') + '</b><small>' + L('Tanggal terakhir tiap bulan (28, 29, 30 atau 31)', 'Last day of every month (28 to 31)') + '</small></div><button class="tog' + (isEnd(r.hr) ? ' on' : '') + '" data-act="bu-jend"><i></i></button></div></div>' : '') +
      (r.fr === 'w' ? '<div class="bu-wds">' + WDS.slice(1).map(function (x, n) { return '<button class="' + (+r.hw === n + 1 ? 'on' : '') + '" data-act="bu-jwd" data-v="' + (n + 1) + '">' + x[0] + '</button>'; }).join('') + '</div>' + (cnt ? '<div class="bu-note" style="margin-top:8px">' + L('Bulan ini ' + WDS[+r.hw][1] + ' ada ' + cnt + ' kali: ', WDS[+r.hw][1] + 's this month: ' + cnt + ' · ') + rp((+s.lines[s.i].j || 0) * cnt) + '</div>' : '') : '') +
      (!r.fr ? '<div class="bu-note">' + L('Tanpa jadwal: baris ini hanya jadi dasar angka, tidak muncul sebagai tagihan di Beranda.', 'No schedule: this row only forms the amount and will not show as a bill.') + '</div>' : '') + foot('bu-jback', 'bu-jok', L('Selesai', 'Done'));
  }
  Object.assign(A, {
    'bu-rinci': function (el) {
      var key = el.dataset.key, W = U().W, l = W.dt[key] ? W.dt[key].map(function (x) { return JSON.parse(JSON.stringify(x)); }) : [{n: '', j: W.v[key] || 0}], hr = W.hr[key] || 0;
      if (hr > 0 && !l.some(hasSch)) l.forEach(function (x) { x.fr = 'm'; x.hr = hr; });
      SHV = {k: 'rinci', key: key, lines: l}; shRender();
    },
    'bu-radd': function () { SHV.lines.push({n: '', j: 0}); shRender(); },
    'bu-rdel': function (el) { SHV.lines.splice(+el.dataset.i, 1); if (!SHV.lines.length) SHV.lines.push({n: '', j: 0}); shRender(); },
    'bu-rline': function (el) { var x = SHV.lines[+el.dataset.i]; calc(x.n || L('Rincian', 'Detail'), x.j, function (v) { x.j = v; shRender(); }); },
    'bu-rjad': function (el) { var i = +el.dataset.i, x = SHV.lines[i]; SHV = {k: 'jad', key: SHV.key, lines: SHV.lines, i: i, t: {fr: hasSch(x) ? (x.fr === 'w' ? 'w' : 'm') : '', hr: +x.hr || 5, hw: +x.hw || 1}}; shRender(); },
    'bu-jfr': function (el) { SHV.t.fr = el.dataset.v; shRender(); },
    'bu-jday': function (el) { var c = isEnd(SHV.t.hr) ? 31 : (+SHV.t.hr || 5); SHV.t.hr = Math.max(1, Math.min(31, c + (+el.dataset.d))); shRender(); },
    'bu-jend': function () { SHV.t.hr = isEnd(SHV.t.hr) ? 28 : 99; shRender(); },
    'bu-jwd': function (el) { SHV.t.hw = +el.dataset.v; shRender(); },
    'bu-jback': function () { SHV = {k: 'rinci', key: SHV.key, lines: SHV.lines}; shRender(); },
    'bu-jok': function () {
      var s = SHV, x = s.lines[s.i], t = s.t; delete x.fr; delete x.hr; delete x.hw;
      if (t.fr === 'm') { x.fr = 'm'; x.hr = isEnd(t.hr) ? 99 : (+t.hr || 5); } else if (t.fr === 'w') { x.fr = 'w'; x.hw = +t.hw || 1; }
      SHV = {k: 'rinci', key: s.key, lines: s.lines}; shRender();
    },
    'bu-rsave': function () {
      var s = SHV, W = U().W, l = s.lines.filter(function (x) { return (x.n || '').trim() || +x.j; });
      if (l.length) { W.dt[s.key] = l; W.v[s.key] = rowsTotal(l, W.k); var m = l.filter(function (x) { return x.fr !== 'w' && hasSch(x); })[0]; W.hr[s.key] = m ? +m.hr : 0; } else { delete W.dt[s.key]; W.hr[s.key] = 0; }
      shClose(); X.render();
    }
  });

  // Tambah item (subkategori yang sudah ada, atau baru)
  function shAdd() {
    var s = SHV, W = U().W, inc = s.J === 'Income', used = {}; W.items.forEach(function (i) { used[i.kode] = 1; });
    var free = S.M.kategori.filter(function (c) { return c.Jenis === s.J && c.Kategori === s.g && !used[c.KodeAkun]; });
    return shHead(inc ? L('Tambah item pemasukan', 'Add income item') : L('Tambah item anggaran', 'Add budget item'), L('Kategori: ', 'Category: ') + dn(s.g) + L(' · jadi subkategori di Catat', ' · becomes a subcategory in Record')) +
      '<label class="lbl2">' + L('Nama', 'Name') + '</label><input class="input" data-buan="1" placeholder="' + (inc ? L('mis. Honor mengajar', 'e.g. Teaching fee') : L('mis. Sewa kontrakan', 'e.g. Rent')) + '" value="' + esc(s.name) + '" autocomplete="off">' +
      (free.length ? '<div class="bu-sugs">' + free.map(function (c) { return '<button class="bu-chip' + (s.kode === c.KodeAkun ? ' on' : '') + '" data-act="bu-apick" data-kode="' + esc(c.KodeAkun) + '">' + esc(dn(c.SubKategori)) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="bu-sec">' + L('Nominal per bulan', 'Monthly amount') + '</div><button class="bu-bigam" data-act="bu-aamt">' + rp(s.amt) + '</button><div class="bu-card nop">' +
      (inc ? '' : '<div class="bu-set"><b>' + L('Tipe', 'Type') + '</b><div class="bu-segs">' + ['k', 'i'].map(function (k) { return '<button class="' + (s.kind === k ? 'on' : '') + '" data-act="bu-akind" data-v="' + k + '">' + KN(k) + '</button>'; }).join('') + '</div></div>') +
      '<div class="bu-set"><div><b>' + (inc ? L('Pemasukan tetap', 'Fixed income') : L('Tagihan tetap', 'Fixed bill')) + '</b><small>' + L('Ada tanggalnya, dicatat setelah konfirmasi', 'Has a due day, recorded after you confirm') + '</small></div><button class="tog' + (s.fix ? ' on' : '') + '" data-act="bu-afix"><i></i></button></div>' +
      (s.fix ? '<div class="bu-set"><div><b>' + L('Tanggal', 'Day') + '</b></div><div class="bu-stp"><button data-act="bu-aday" data-d="-1">' + Ic(P.minus) + '</button><span>' + s.day + '</span><button data-act="bu-aday" data-d="1">' + Ic(P.plus) + '</button></div></div>' : '') + '</div>' +
      (s.err ? '<div class="err">' + esc(s.err) + '</div>' : '') + foot('bu-sc', 'bu-asave', s.busy ? L('Menyimpan…', 'Saving…') : L('Tambahkan', 'Add'), s.busy);
  }
  Object.assign(A, {
    'bu-addi': function (el) { SHV = {k: 'add', J: el.dataset.j, g: el.dataset.g, name: '', kode: '', amt: 0, kind: 'k', fix: false, day: 5, err: '', busy: false}; shRender(); },
    'bu-apick': function (el) { var c = katOf(el.dataset.kode); SHV.kode = el.dataset.kode; SHV.name = dn(c.SubKategori); shRender(); },
    'bu-aamt': function () { calc(L('Nominal per bulan', 'Monthly amount'), SHV.amt, function (v) { SHV.amt = v; shRender(); }); },
    'bu-akind': function (el) { SHV.kind = el.dataset.v; shRender(); }, 'bu-afix': function () { SHV.fix = !SHV.fix; shRender(); }, 'bu-aday': function (el) { SHV.day = Math.max(1, Math.min(31, SHV.day + (+el.dataset.d))); shRender(); },
    'bu-asave': function () {
      var s = SHV, nm = C.clean(s.name || ''), W = U().W; if (nm.length < 2) { s.err = L('Isi nama item dulu', 'Enter a name first'); shRender(); return; }
      var hit = s.kode ? katOf(s.kode) : S.M.kategori.filter(function (c) { return c.Jenis === s.J && c.Kategori === s.g && dn(c.SubKategori).toLowerCase() === nm.toLowerCase(); })[0];
      function put(kode) {
        var c = katOf(kode); if (!c) { s.busy = false; s.err = L('Subkategori belum terbaca, coba lagi', 'Subcategory not loaded yet, try again'); shRender(); return; }
        var key = wkey(s.J, kode), item = {J: s.J, kode: kode, line: null, prevBud: 0, prevSpent: 0, kind: s.kind, hari: s.fix ? s.day : 0, det: [], grp: s.g, name: dn(c.SubKategori)};
        if (!W.items.some(function (i) { return wkey(i.J, i.kode) === key; })) W.items.push(item);
        W.v[key] = s.amt; W.kd[key] = s.kind; W.hr[key] = s.fix ? s.day : 0; shClose(); X.render(); X.toast(item.name + L(' ditambahkan', ' added'));
      }
      if (hit) return put(hit.KodeAkun);
      s.busy = true; s.err = ''; shRender();
      X.api('kategoriBaru', {jenis: s.J, kategori: s.g, sub: nm}).then(function (r) { X.waitMaster(function () { return S.M.katByKode[r.kode]; }, function () { put(r.kode); }); }).catch(function (e) { s.busy = false; s.err = X.srvErr(e); shRender(); });
    }
  });
  document.addEventListener('input', function (e) {
    var el = e.target; if (!SHV) return;
    if (el.dataset && el.dataset.buan && SHV.k === 'add') { SHV.name = el.value; SHV.kode = ''; var sug = $('#overlay .bu-sugs'); if (sug) [].forEach.call(sug.querySelectorAll('.bu-chip'), function (b) { b.classList.remove('on'); }); }
    else if (el.dataset && el.dataset.burn != null && SHV.k === 'rinci') SHV.lines[+el.dataset.burn].n = el.value;
  });

  // ------------------------------------------------------------ render halaman Rencana
  function body() { var s = U().scr; return s === 'detail' ? vDetail() : s === 'set' ? vSet() : s === 'wiz' ? vWiz() : vHome(); }
  X.pages.rencana.render = function () {
    if (S.rtab === 'rutin') S.rtab = 'anggaran';
    var tab = S.rtab || 'anggaran';
    if (tab === 'anggaran') {
      var seg = '<div class="seg" style="margin-bottom:12px">' + [['anggaran', 'rn.bl'], ['event', 'rn.ev'], ['tujuan', 'rn.gl']].map(function (x) { return '<button class="' + (tab === x[0] ? 'on' : '') + '" data-act="rn-tab" data-v="' + x[0] + '">' + X.t(x[1]) + '</button>'; }).join('') + '</div>';
      return seg + '<div class="bu">' + body() + '</div>';
    }
    return oldRender().replace(/<button[^>]*data-v="rutin"[^>]*>[\s\S]*?<\/button>/, '');
  };
  // Rutin dihapus: kartu jatuh tempo & saran rutin tidak lagi tampil
  X.hooks.homeTop = function () { return ''; };
  X.hooks.txTop = function () { return ''; };
  X.bu = {wd: {get: function () { var d = wdLoad(); return d ? {k: d.W.k, step: d.W.step, t: d.t, ago: wdAgo(d.t)} : null; }, resume: function () { var d = wdLoad(); if (!d) return; S.bu = S.bu || {scr: 'home', cat: '', paid: {}, sh: null}; S.bu.W = d.W; S.bu.scr = 'wiz'; X.render(); }, clear: wdClear}, pay: payEntry, cls: cls, render: function () { return '<div class="bu">' + body() + '</div>'; }, model: model, cfg: cfg, wizItems: wizItems, wizInit: wizInit, withAmount: withAmount};
})();
