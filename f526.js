if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['f526'] = '5.2.6';
/* Do it v5.2.6 - modul Pemasukan & Pengeluaran (HP): kartu total per bulan + batang harian, Budget/Target Overview
   (detail kategori bisa dibuka-tutup), wawasan digeser, komposisi, kategori -> subkategori (carousel) -> detail
   subkategori dengan lembar nota (filter tanggal + akun). Menu Cepat & pill bawah (Beranda · Catat · Pengaturan). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.x42 || !X.a5) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, A = X.a5, IC = A.IC, M = X.m4.state;
  function L(a, b) { return S.pref && S.pref.lang === 'en' ? b : a; }
  function $(s) { return document.querySelector(s); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  var MON = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], DY = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
  var PAL = ['#c0533b', '#2a62b0', '#7c4d96', '#9a7426', '#2f8f8a', '#6d8a4f', '#b5452f', '#5b4a86', '#3f6aa8', '#8a6a2f', '#4f5f78', '#a04a6a'];
  var rp = A.rp, jt = A.jt, pct = A.pct;
  function dn(s) { return X.dn ? X.dn(s) : s; }
  function J(kind) { return kind === 'inc' ? 'Income' : 'Expense'; }
  function nm(kind) { return kind === 'inc' ? L('Pemasukan', 'Income') : L('Pengeluaran', 'Expenses'); }
  var F = {}; function st(kind) { if (!F[kind]) { var t = A.today(); F[kind] = {y: +t.substr(0, 4), m: +t.substr(5, 2) - 1}; } return F[kind]; }
  function mk(y, m) { var D = new Date(y, m, 1); return D.getFullYear() + '-' + p2(D.getMonth() + 1); }
  function isNow(kind) { var s = st(kind), t = A.today(); return mk(s.y, s.m) === t.substr(0, 7); }
  function txs(kind, k) { var out = [], j = J(kind); Object.keys(S.tx).forEach(function (id) { var x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== j || !A.owned(x)) return; if (k && x.Waktu.substr(0, 7) !== k) return; out.push(x); }); return out.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; }); }
  function sum(L0) { return L0.reduce(function (a, x) { return a + (+x.Jumlah || 0); }, 0); }
  var CC = {};
  function colOf(cat) { if (!CC[cat]) { var keys = Object.keys(CC); CC[cat] = PAL[keys.length % PAL.length]; } return CC[cat]; }
  function icOf(x) { return X.catIcon ? X.catIcon(x.Kategori, x.SubKategori, x.KodeAkun) : IC.out; }
  /* budget per kategori untuk bulan k */
  function budgets(kind, k) {
    var out = {}, tot = 0;
    if (X.b5 && X.b5.hasDocs()) { var us = (S.owner && S.owner !== 'Semua') ? [S.owner] : ((S.M && S.M.users) || []); us.forEach(function (o) { var E = X.b5.eff(o, k); if (!E.d) return; E.d.lines.filter(function (l) { return kind === 'exp' ? l.k === 'out' : l.k === 'in' && l.m === 't'; }).forEach(function (l) { var v = X.b5.pagu(l, k); out[l.g] = (out[l.g] || 0) + v; tot += v; }); }); return {by: out, tot: tot}; }
    try {
      var B = X.plan && X.plan.bud, lines = X.plan.allBudgetLines().filter(function (l) { return B.lineJenis(l) === J(kind); }), bm = C2.budgetMonth(lines, S.tx, k, S.owner);
      bm.rows.forEach(function (r) { var g = B.lineGroup(r.line); out[g] = (out[g] || 0) + (+r.tersedia || 0); tot += +r.tersedia || 0; });
    } catch (e) {}
    return {by: out, tot: tot};
  }
  function bovOpen() { try { return localStorage.getItem('doit_bov') === '1'; } catch (e) { return false; } }


  /* v5.8.13: proyeksi akhir bulan = tagihan tetap (sudah dibayar + yang belum) + pengeluaran tidak tetap per hari x jumlah hari.
     Tagihan tetap = baris Terjadwal di Budget bulan ini, ditambah subkategori yang muncul tiap bulan (maks 2x/bulan) di >=2 dari 3 bulan terakhir. */
  function projE(s, k, L0, T, last, days) {
    var key = function (x) { return String(x.KodeAkun || ((x.Kategori || '') + '|' + (x.SubKategori || ''))); }, fix = {}, paid = {};
    var hist = [1, 2, 3].map(function (i) { var g = {}; txs('exp', mk(s.y, s.m - i)).forEach(function (x) { var kk = key(x); g[kk] = g[kk] || {n: 0, v: 0}; g[kk].n++; g[kk].v += +x.Jumlah || 0; }); return g; });
    var keys = {}; hist.forEach(function (g) { Object.keys(g).forEach(function (kk) { keys[kk] = 1; }); });
    Object.keys(keys).forEach(function (kk) { var all = hist.filter(function (g) { return g[kk]; }), ok = all.filter(function (g) { return g[kk].n <= 2; }); if (ok.length >= 2 && ok.length === all.length) fix[kk] = ok.reduce(function (a, g) { return a + g[kk].v; }, 0) / ok.length; });
    try { var us = S.owner && S.owner !== 'Semua' ? [S.owner] : ((S.M && S.M.users) || []);
      if (X.b5) us.forEach(function (u) { var r = X.b5.eff(u, k); ((r && r.d && r.d.lines) || []).forEach(function (l) { if (l.k === 'out' && l.m === 't' && l.kode) { var a = 0; try { a = X.b5.pagu(l, k); } catch (e) { a = +l.a || 0; } fix[String(l.kode)] = (fix['b:' + l.kode] ? fix[String(l.kode)] : 0) + a; fix['b:' + l.kode] = 1; } }); }); } catch (e) {}
    L0.forEach(function (x) { var kk = key(x); if (fix[kk] != null && kk.indexOf('b:') !== 0) paid[kk] = (paid[kk] || 0) + (+x.Jumlah || 0); });
    var fp = 0, fd = 0; Object.keys(fix).forEach(function (kk) { if (kk.indexOf('b:') === 0) return; fp += paid[kk] || 0; fd += Math.max(0, fix[kk] - (paid[kk] || 0)); });
    var vp = Math.max(0, T - fp), vd = last ? vp / last : 0;
    return {p: fp + fd + vd * days, f: fp + fd, v: vd, fp: fp, fd: fd};
  }
  /* ---------- halaman utama ---------- */
  var INF0 = 0;
  function main(kind) {
    var s = st(kind), k = mk(s.y, s.m), L0 = txs(kind, k), T = sum(L0), now = isNow(kind), days = new Date(s.y, s.m + 1, 0).getDate(), last = now ? +A.today().substr(8, 2) : days;
    var pk = mk(s.y, s.m - 1), P = txs(kind, pk), Pto = sum(P.filter(function (x) { return +x.Waktu.substr(8, 2) <= last; })), PT = sum(P), ch = Pto ? (T - Pto) / Pto * 100 : null, isE = kind === 'exp';
    var cats = {}; L0.forEach(function (x) { var c = x.Kategori || '-'; (cats[c] = cats[c] || {n: c, v: 0, k: 0, x: x}); cats[c].v += +x.Jumlah || 0; cats[c].k++; });
    var BD = budgets(kind, k); Object.keys(BD.by).forEach(function (c) { if (!cats[c]) cats[c] = {n: c, v: 0, k: 0, x: null}; });
    var CL = Object.keys(cats).map(function (c) { var o = cats[c]; o.b = BD.by[c] || 0; o.c = colOf(c); return o; }).sort(function (a, b) { return b.v - a.v; });
    var per = [], d; for (d = 1; d <= days; d++) per.push(0); L0.forEach(function (x) { per[+x.Waktu.substr(8, 2) - 1] += +x.Jumlah || 0; }); var mx = Math.max.apply(null, per.concat([1]));
    var nav = '<div class="f5nv"><span class="f5nav"><button data-f5="mv" data-k="' + kind + '" data-v="-1" aria-label="' + L('Bulan sebelumnya', 'Previous month') + '">' + IC.up.replace('M6 15l6-6 6 6', 'M15 6l-6 6 6 6') + '</button><b>' + MON[s.m] + ' ' + s.y + '</b><button data-f5="mv" data-k="' + kind + '" data-v="1"' + (now ? ' disabled' : '') + ' aria-label="' + L('Bulan berikutnya', 'Next month') + '">' + IC.ch + '</button></span>' + (X.info ? X.info.btn(isE ? 'f5e' : 'f5i', 'ii') : '') + '</div>';
    var mnav = (nav.match(/<span class="f5nav">[\s\S]*?<\/span>/) || [''])[0], nav0 = nav.replace(mnav, ''), hero8 = X.v50 ? X.v50.hero(kind, {ym: k}).replace(/<div class="r"><small>[^<]*<\/small><b>[^<]*<\/b><\/div>(?![\s\S]*<div class="r"><small>)/, function () { return '<div class="r f8mn">' + mnav + '</div>'; }) : '';
    var h = '<div class="a5 f5">' + nav0 + hero8 + '<div class="f5bp" style="display:none"><div class="f5bars">' + per.map(function (v, i) { return '<i class="' + (now && i + 1 === last ? 'on' : '') + '" style="height:' + Math.max(2, v / mx * 100) + '%;' + (now && i + 1 > last ? 'opacity:.25' : '') + '"></i>'; }).join('') + '</div><div class="f5bxl"><span>1</span><span>' + Math.round(days / 2) + '</span><span>' + days + '</span></div></div>' + '' +
      '<div class="a5acts b5acts h5qa k5qa f5qa"><button data-f5="q" data-v="catat" data-k="' + kind + '"><i>' + IC.plus + '</i>' + L('Catat', 'Record') + '</button><button data-f5="q" data-v="bud"><i>' + IC.shield + '</i>' + (isE ? 'Budget' : L('Target', 'Target')) + '</button><button data-f5="q" data-v="kat" data-k="' + kind + '"><i>' + IC.inv + '</i>' + L('Kategori', 'Categories') + '</button><button data-f5="q" data-v="trx" data-k="' + kind + '"><i>' + IC.clock + '</i>' + L('Transaksi', 'Entries') + '</button></div>';
    if (X.info && !INF0) { INF0 = 1; X.info.add('f5e', L('Cara membaca Pengeluaran', 'Reading Expenses'), [L('Angka besar = total pengeluaran bulan ini. Batang = pengeluaran per hari, panah di atas untuk pindah bulan.', 'Total for the month; bars are per day.'), L('Baris Budget menunjukkan berapa persen anggaran terpakai. Ketuk untuk membuka Budget.', 'The budget line shows usage; tap to open Budget.'), L('Kertas kuning merangkum rata-rata, proyeksi, dan transaksi terbesar.', 'The yellow note summarizes the month.'), L('Ketuk kategori untuk melihat subkategori dan nota transaksinya.', 'Tap a category to drill down.')]); X.info.add('f5i', L('Cara membaca Pemasukan', 'Reading Income'), [L('Angka besar = total pemasukan bulan ini. Batang = pemasukan per hari.', 'Total income for the month.'), L('Kertas kuning menunjukkan sumber utama dan rasio tabungan.', 'The note shows main source and savings rate.'), L('Ketuk kategori untuk melihat rinciannya.', 'Tap a category for details.')]); }
    /* wawasan */
    var cards = [];
    if (isE) {
      var PJ = now ? projE(s, k, L0, T, last, days) : null;
      var avg = last ? T / last : 0, proj = PJ ? PJ.p : T, top = L0.slice().sort(function (a, b) { return (+b.Jumlah) - (+a.Jumlah); })[0], hot = CL.filter(function (c) { return c.b && c.v / c.b >= 0.8; });
      cards.push(icard('#c0533b', IC.clock, L('Rata-rata per hari', 'Daily average'), rp(avg), last + L(' hari bulan ini', ' days this month')));
      if (now) cards.push(icard('#9a7426', IC.inv, L('Proyeksi akhir bulan', 'Month-end projection'), rp(proj), (PJ ? L('tetap ', 'fixed ') + jt(PJ.f) + L(' + harian ', ' + daily ') + jt(PJ.v) : '') + (BD.tot ? L(' · budget ', ' · budget ') + jt(BD.tot) + (proj > BD.tot ? L(' · berisiko lewat', ' · may exceed') : L(' · masih aman', ' · on track')) : '')));
      if (top) cards.push(icard('#7c4d96', IC.out, L('Transaksi terbesar', 'Largest'), rp(+top.Jumlah), esc(top.Barang || top.Catatan || dn(top.SubKategori) || '') + ' · ' + +top.Waktu.substr(8, 2) + ' ' + MS[+top.Waktu.substr(5, 2) - 1]));
      if (BD.tot) cards.push(icard('#2a62b0', IC.shield, L('Budget hampir habis', 'Budgets nearly used'), hot.length + L(' kategori', ' categories'), esc(hot.map(function (c) { return dn(c.n); }).join(', ') || L('belum ada', 'none'))));
    } else {
      var sc = CL[0], ex = sum(txs('exp', k)), sv = T ? (T - ex) / T * 100 : 0;
      if (sc && T) cards.push(icard('#2f7a58', IC['in'], L('Sumber utama', 'Main source'), esc(dn(sc.n)), pct(sc.v, T) + L(' dari pemasukan bulan ini', ' of this month'), A.ring(sc.v / T * 100, '#2f7a58')));
      if (T) cards.push(icard('#2a62b0', IC.shield, L('Rasio tabungan', 'Savings rate'), Math.round(sv) + '%', L('(pemasukan − pengeluaran) ÷ pemasukan · target 20%', '(income − expenses) ÷ income · target 20%')));
      cards.push(icard('#9a7426', IC.clock, L('Bulan lalu', 'Last month'), rp(PT), MON[(s.m + 11) % 12]));
    }
    if (cards.length) h += '<div class="f5note"><i class="tp"></i><h4 class="f8nt">' + L('Catatan bulan ini', 'Notes this month') + '</h4>' + cards.slice(0, 3).map(function (c) { return '<div class="r" style="--k:' + c.k + '"><span class="l">' + c.h + '</span><b>' + c.v + '</b><small>' + c.c + '</small></div>'; }).join('') + '</div>';
    h += '<div class="a5c a5sec"><h3>' + (isE ? L('Kategori pengeluaran', 'Expense categories') : L('Kategori pemasukan', 'Income categories')) + '<b>' + CL.filter(function (c) { return c.v; }).length + '</b></h3>' + (T ? '<div class="f5stk">' + CL.filter(function (c) { return c.v; }).map(function (c) { return '<i style="flex:' + c.v + ';background:' + c.c + '"></i>'; }).join('') + '</div>' : '') + (CL.length ? CL.map(function (c) {
      return '<button class="a5row" data-f5="cat" data-k="' + kind + '" data-v="' + esc(c.n) + '" style="--c:' + c.c + '"><span class="ic">' + (c.x ? icOf(c.x) : IC.out) + '</span><span class="tx"><b>' + esc(dn(c.n)) + '</b><small>' + c.k + L(' transaksi', ' entries') + (T && c.v ? ' · ' + pct(c.v, T) : '') + (c.b ? ' · ' + (isE ? 'budget ' : 'target ') + jt(c.b) : '') + '</small>' + (c.b ? '<span class="f5bd"><i class="' + (isE && c.v > c.b ? 'ov' : '') + '" style="width:' + Math.min(100, c.v / c.b * 100) + '%"></i></span>' : '') + '</span><span class="am">' + rp(c.v) + (c.b ? '<small>' + pct(c.v, c.b) + '</small>' : '') + '</span><span class="cv">' + IC.ch + '</span></button>';
    }).join('') : '<div class="m-empty">' + L('Belum ada transaksi bulan ini.', 'Nothing this month.') + '</div>') + '</div>';
    return h + '</div>';
  }
  function icard(k, ic, h, v, c) { return {k: k, h: h, v: v, c: c}; }
  /* Budget Overview / Target Overview */
  function bov(kind, CL, T, last, days, B) {
    var isE = kind === 'exp', pace = last / days * 100, used = B ? T / B * 100 : 0, left = B - T, dl = days - last + 1, open = bovOpen();
    var stt = function (v) { return isE ? (v >= 100 ? [L('Lewat', 'Over'), 'var(--rc-out)'] : v >= 80 ? [L('Hampir habis', 'Nearly used'), 'var(--rc-piu)'] : v > pace + 10 ? [L('Lebih cepat', 'Ahead'), 'var(--rc-piu)'] : [L('Aman', 'On track'), 'var(--rc-in)']) : (v >= 100 ? [L('Tercapai', 'Reached'), 'var(--rc-in)'] : v >= pace ? [L('Sesuai jalur', 'On track'), 'var(--rc-in)'] : [L('Belum', 'Behind'), 'var(--muted)']); };
    var title = isE ? 'Budget Overview' : 'Target Overview';
    if (!B) return '<div class="a5c f5bov"><div class="bh"><div><b>' + title + '</b><small>' + L('Belum ada ', 'No ') + (isE ? 'budget' : 'target') + L(' untuk bulan ini.', ' for this month.') + '</small></div></div><button class="bmore" data-f5="bud">' + (isE ? L('Susun budget', 'Set up budget') : L('Atur target pemasukan', 'Set income target')) + ' ›</button></div>';
    var s0 = stt(used), bc = CL.filter(function (c) { return c.b; }).sort(function (a, b) { return b.v / b.b - a.v / a.b; });
    return '<div class="a5c f5bov"><div class="bh"><div><b>' + title + '</b><small>' + MON[st(kind).m] + ' · ' + L('hari ke-', 'day ') + last + L(' dari ', ' of ') + days + '</small></div><span class="bs" style="--c:' + s0[1] + '">' + s0[0] + '</span></div>' +
      '<div class="bt3"><div><small>' + (isE ? L('Terpakai', 'Used') : L('Tercapai', 'Reached')) + '</small><b>' + rp(T) + '</b></div><div><small>' + (isE ? 'Budget' : 'Target') + '</small><b>' + rp(B) + '</b></div><div><small>' + (isE ? (left >= 0 ? L('Sisa', 'Left') : L('Lewat', 'Over')) : (left > 0 ? L('Kurang', 'Short') : L('Lebih', 'Above'))) + '</small><b style="color:' + (isE ? (left >= 0 ? 'var(--rc-in)' : 'var(--rc-out)') : (left > 0 ? 'var(--ink)' : 'var(--rc-in)')) + '">' + rp(Math.abs(left)) + '</b></div></div>' +
      '<div class="bg3"><i style="width:' + Math.min(100, used) + '%;background:' + s0[1] + '"></i><em style="left:' + pace + '%"></em></div><div class="bl"><span>' + Math.round(used) + '% ' + (isE ? L('terpakai', 'used') : L('tercapai', 'reached')) + '</span><span>▲ ' + L('posisi hari ini ', 'today ') + Math.round(pace) + '%</span></div>' +
      (isE && left > 0 ? '<div class="bnote">' + L('Bisa dipakai ±', 'About ') + '<b>' + rp(left / dl) + '</b>' + L(' per hari sampai akhir bulan.', ' per day until month end.') + '</div>' : !isE && left > 0 ? '<div class="bnote">' + L('Masih kurang ', 'Still ') + '<b>' + rp(left) + '</b>' + L(' dari target bulan ini.', ' short of target.') + '</div>' : '') +
      (bc.length ? '<button class="btog" data-f5="bov">' + (open ? L('Tutup detail kategori', 'Hide categories') : L('Lihat detail per kategori (', 'Show categories (') + bc.length + ')') + '<span class="' + (open ? 'up' : '') + '">' + IC.dn + '</span></button><div class="bcat' + (open ? ' on' : '') + '">' + bc.map(function (c) {
        var v = c.v / c.b * 100, s1 = stt(v);
        return '<button class="bc3" data-f5="cat" data-k="' + kind + '" data-v="' + esc(c.n) + '"><div class="r1"><span class="dot" style="background:' + c.c + '"></span><b>' + esc(dn(c.n)) + '</b><em style="color:' + s1[1] + '">' + s1[0] + '</em></div><div class="tr3"><i style="width:' + Math.min(100, v) + '%;background:' + c.c + '"></i><em style="left:' + pace + '%"></em></div><div class="r2"><span>' + jt(c.v) + L(' dari ', ' of ') + jt(c.b) + '</span><span>' + Math.round(v) + '%</span></div></button>';
      }).join('') + '</div>' : '') +
      '<button class="bmore" data-f5="bud">' + (isE ? L('Atur budget', 'Manage budget') : L('Atur target pemasukan', 'Manage income target')) + ' ›</button></div>';
  }

  /* ---------- kategori ---------- */
  function catHTML(arg) {
    var q = String(arg || '').split('|'), kind = q[0], cat = q.slice(1).join('|'), s = st(kind), k = mk(s.y, s.m), L0 = txs(kind, k).filter(function (x) { return x.Kategori === cat; }), T = sum(L0), col = colOf(cat), b = budgets(kind, k).by[cat] || 0, P = sum(txs(kind, mk(s.y, s.m - 1)).filter(function (x) { return x.Kategori === cat; }));
    var subs = {}; L0.forEach(function (x) { var n = x.SubKategori || cat; (subs[n] = subs[n] || {n: n, v: 0, k: 0, x: x}); subs[n].v += +x.Jumlah || 0; subs[n].k++; });
    var SL = Object.keys(subs).map(function (n) { return subs[n]; }).sort(function (a, b) { return b.v - a.v; });
    var h = '<div class="a5 f5"><div class="a5hero"><div class="a5top"><small>' + L('Total ', 'Total ') + esc(dn(cat).toLowerCase()) + ' · ' + MON[s.m] + ' · ' + L0.length + L(' transaksi', ' entries') + '</small>' + A.ctl() + '</div><div class="a5big">' + rp(T) + '</div>' +
      (b ? '<span class="a5chg' + (kind === 'exp' && T > b ? ' dn' : '') + '"><b>' + pct(T, b) + '</b> ' + L('dari ', 'of ') + (kind === 'exp' ? 'budget ' : 'target ') + jt(b) + '</span>' : '<span class="a5chg"><b>' + jt(P) + '</b> ' + L('bulan lalu', 'last month') + '</span>') + '</div>';
    if (SL.length) h += '<div class="a5car a5sw" data-a5d="f5cd">' + SL.map(function (o) { return '<div class="f5sub" data-f5="sub" data-k="' + kind + '" data-c="' + esc(cat) + '" data-v="' + esc(o.n) + '" style="--c:' + col + '"><div class="t"><b>' + esc(dn(o.n)) + '</b><span>' + o.k + ' trx</span></div><small>' + MON[s.m] + ' ' + s.y + '</small><div class="m">' + rp(o.v) + '</div><div class="bb"><i style="width:' + (T ? o.v / T * 100 : 0) + '%"></i></div></div>'; }).join('') + '</div><div id="f5cd">' + A.dots(SL.length) + '</div>';
    h += A.comp(SL.map(function (o, i) { return {n: dn(o.n), c: 'color-mix(in srgb,' + col + ' ' + Math.max(28, 100 - i * 12) + '%,#fff)', v: o.v}; }), T);
    h += '<div class="a5c a5sec"><h3>' + L('Subkategori', 'Subcategories') + '<b>' + SL.length + '</b></h3>' + (SL.length ? SL.map(function (o) { return '<button class="a5row" data-f5="sub" data-k="' + kind + '" data-c="' + esc(cat) + '" data-v="' + esc(o.n) + '" style="--c:' + col + '"><span class="ic">' + icOf(o.x) + '</span><span class="tx"><b>' + esc(dn(o.n)) + '</b><small>' + o.k + L(' transaksi · rata-rata ', ' entries · avg ') + jt(o.v / o.k) + '</small></span><span class="am">' + rp(o.v) + '</span><span class="cv">' + IC.ch + '</span></button>'; }).join('') : '<div class="m-empty">' + L('Belum ada transaksi bulan ini.', 'Nothing this month.') + '</div>') + '</div>';
    return h + '</div>';
  }

  /* ---------- detail subkategori (lembar nota) ---------- */
  var SS = {exp: false, ft: [], dr: {m: 'm3', f: '', t: ''}, key: ''};
  var DQ = [['m0', L('Bulan ini', 'This month')], ['m1', L('Bulan lalu', 'Last month')], ['m3', L('3 bulan terakhir', 'Last 3 months')], ['y0', L('Tahun ini', 'This year')], ['all', L('Semua', 'All')], ['rg', L('Pilih rentang', 'Custom range')]];
  function drRange() { var d = SS.dr, t = A.today(), y = +t.substr(0, 4), m = +t.substr(5, 2) - 1, f = function (yy, mm) { return mk(yy, mm) + '-01'; };
    if (d.m === 'm0') return [f(y, m), f(y, m + 1)]; if (d.m === 'm1') return [f(y, m - 1), f(y, m)]; if (d.m === 'm3') return [f(y, m - 2), f(y, m + 1)]; if (d.m === 'y0') return [y + '-01-01', (y + 1) + '-01-01'];
    if (d.m === 'rg' && d.f && d.t) { var e = new Date(d.t + 'T00:00'); e.setDate(e.getDate() + 1); return [d.f, e.getFullYear() + '-' + p2(e.getMonth() + 1) + '-' + p2(e.getDate())]; } return ['0000', '9999']; }
  function drLabel() { var d = SS.dr; if (d.m !== 'rg') return DQ.filter(function (q) { return q[0] === d.m; })[0][1]; var a = function (x) { var D = new Date(x + 'T00:00'); return D.getDate() + ' ' + MS[D.getMonth()]; }; return a(d.f) + ' – ' + a(d.t); }
  function curSub() { var p = S.page; if (!p || p.name !== 'x42' || p.arg !== 'f5s') return null; var q = String(p.extra || '').split('|'); return {kind: q[0], cat: q[1], sub: q.slice(2).join('|')}; }
  function subTx(c) { return txs(c.kind).filter(function (x) { return x.Kategori === c.cat && (x.SubKategori || c.cat) === c.sub; }); }
  function listHTML(c) {
    var all = subTx(c), R = drRange(), E = all.filter(function (x) { return x.Waktu >= R[0] && x.Waktu < R[1] && (!SS.ft.length || SS.ft.indexOf(x.Dompet) >= 0); }), sg = c.kind === 'exp' ? -1 : 1, s = st(c.kind);
    var mo = [0, 1, 2].map(function (i) { var k = mk(s.y, s.m - i); return [MON[(s.m - i + 12) % 12], sum(all.filter(function (x) { return x.Waktu.substr(0, 7) === k; }))]; });
    var h = '<div class="rk">' + L('RINGKASAN 3 BULAN', 'LAST 3 MONTHS') + '</div>' + mo.map(function (m) { return '<div class="kv"><span>' + m[0] + '</span><b>' + rp(m[1]) + '</b></div>'; }).join('') + '<div class="kv"><span>' + L('Rata-rata per transaksi', 'Average per entry') + '</span><b>' + rp(all.length ? sum(all) / all.length : 0) + '</b></div>';
    h += '<div class="rk sp">' + L('TRANSAKSI · ', 'ENTRIES · ') + esc(drLabel()).toUpperCase() + '</div>';
    if (!E.length) return h + '<div class="em">' + L('Tidak ada transaksi untuk pilihan ini.', 'No entries for this selection.') + '</div>';
    var last = '';
    E.forEach(function (x) { var d = x.Waktu.substr(0, 10), D = new Date(d + 'T00:00'); if (d !== last) { last = d; h += '<div class="dh"><span>' + DY[D.getDay()] + ', ' + p2(D.getDate()) + ' ' + MS[D.getMonth()].toUpperCase() + (D.getFullYear() !== +A.today().substr(0, 4) ? ' ' + D.getFullYear() : '') + '</span><span>' + E.filter(function (z) { return z.Waktu.substr(0, 10) === d; }).length + ' trx</span></div>'; }
      h += '<div class="r" data-act="tx-open" data-id="' + esc(x.ID) + '" style="--c:' + (sg < 0 ? 'var(--rc-out)' : 'var(--rc-in)') + '"><i>' + (sg < 0 ? IC.out : IC['in']) + '</i><div><span class="nm">' + esc(x.Barang || x.Catatan || x.Toko || dn(x.SubKategori) || '') + '</span><small>' + x.Waktu.substr(11, 5) + ' · ' + esc(x.Dompet || '') + (x.DicatatOleh ? ' · ' + esc(x.DicatatOleh) : '') + '</small></div><b>' + (sg < 0 ? '−' : '+') + rp(+x.Jumlah) + '</b></div>'; });
    return h + '<div class="tt"><span>TOTAL ' + E.length + ' TRX</span><b>' + (sg < 0 ? '−' : '+') + rp(sum(E)) + '</b></div><div class="bc"></div>';
  }
  function flHTML(c) { var aks = []; subTx(c).forEach(function (x) { if (x.Dompet && aks.indexOf(x.Dompet) < 0) aks.push(x.Dompet); }); return '<button class="dt" data-f5="dq">' + IC.clock + esc(drLabel()) + IC.dn + '</button><i class="sep"></i>' + aks.map(function (a) { return '<button data-f5="ft" data-v="' + esc(a) + '" class="' + (SS.ft.indexOf(a) >= 0 ? 'on' : '') + '" style="--c:var(--wal1)">' + esc(a) + '</button>'; }).join(''); }
  function subHTML(arg) {
    if (SS.key !== arg) SS = {exp: false, ft: [], dr: {m: 'm3', f: '', t: ''}, key: arg};
    var c = curSub() || (function () { var q = String(arg).split('|'); return {kind: q[0], cat: q[1], sub: q.slice(2).join('|')}; })(), s = st(c.kind), k = mk(s.y, s.m), cur = subTx(c).filter(function (x) { return x.Waktu.substr(0, 7) === k; }), col = colOf(c.cat);
    var acts = [[c.kind === 'exp' ? IC.out : IC['in'], L('Catat', 'Record'), 'catat'], [IC.shield, c.kind === 'exp' ? 'Budget' : 'Target', 'bud'], [IC.inv, L('Di Transaksi', 'In list'), 'trx'], [IC.share, L('Nota PNG', 'PNG'), 'share']];
    return '<div class="a5 a5a f5"><div class="a5hero a5ah"><div class="f5sub big" style="--c:' + col + '"><div class="t"><b>' + esc(dn(c.sub)) + '</b><span>' + esc(dn(c.cat)) + '</span></div><small>' + MON[s.m] + ' ' + s.y + ' · ' + cur.length + L(' transaksi', ' entries') + '</small><div class="m">' + rp(sum(cur)) + '</div></div></div>' +
      '<div class="a5acts" id="a5acts">' + acts.map(function (a) { return '<button data-f5="act" data-v="' + a[2] + '"><i>' + a[0] + '</i>' + a[1] + '</button>'; }).join('') + '</div>' +
      '<div class="a5sheet" id="a5sheet"><div class="pp"><div class="grab" id="a5grab"><div class="gp"></div><div class="rh">' + (c.kind === 'exp' ? L('NOTA PENGELUARAN', 'EXPENSE RECEIPT') : L('NOTA PEMASUKAN', 'INCOME RECEIPT')) + '<b>' + esc(dn(c.sub)) + '</b>' + esc(dn(c.cat)) + '</div><button class="shs" data-f5="act" data-v="share" aria-label="PNG">' + IC.share + '</button></div>' +
      '<div class="fl" id="a5fl">' + flHTML(c) + '</div><div class="ls" id="a5ls">' + listHTML(c) + '</div></div></div></div>';
  }
  function upd() { var c = curSub(); if (!c) return; var l = $('#a5ls'), f = $('#a5fl'); if (l) { l.innerHTML = listHTML(c); l.scrollTop = 0; } if (f) f.innerHTML = flHTML(c); }
  /* tarik lembar (sama dengan Aset) */
  var TC = 0, TE = 0, DG = null, GM = false;
  function lay() { var sh = $('#a5sheet'), ac = $('#a5acts'), cd = $('.f5 .f5sub.big'); if (!sh || !ac || !cd) return; TC = Math.round(ac.getBoundingClientRect().bottom + 14); TE = Math.round(cd.getBoundingClientRect().bottom + 10); if (!DG) sh.style.top = (SS.exp ? TE : TC) + 'px'; bind(sh); }
  function setExp(v) { SS.exp = !!v; DG = null; var sh = $('#a5sheet'); if (sh) { sh.classList.remove('drg'); sh.style.top = (SS.exp ? TE : TC) + 'px'; } }
  function dS(y) { var sh = $('#a5sheet'); DG = {y0: y, t0: parseFloat(sh.style.top) || TC, last: y, v: 0, tm: Date.now(), mv: false}; sh.classList.add('drg'); }
  function dM(y) { var sh = $('#a5sheet'); if (!DG || !sh) return; var dy = y - DG.y0, now = Date.now(); if (Math.abs(dy) > 3) DG.mv = true; DG.v = (y - DG.last) / Math.max(1, now - DG.tm); DG.last = y; DG.tm = now; sh.style.top = Math.min(TC + 30, Math.max(TE, DG.t0 + dy)) + 'px'; }
  function dE() { var sh = $('#a5sheet'); if (!DG || !sh) return; var t = parseFloat(sh.style.top); GM = DG.mv; setExp(DG.v < -0.3 ? true : DG.v > 0.3 ? false : t < (TE + TC) / 2); }
  function bind(sh) {
    if (sh._b) return; sh._b = 1; var g = sh.querySelector('#a5grab'), l = sh.querySelector('#a5ls'); if (!g || !l) return;
    g.addEventListener('pointerdown', function (e) { if (e.target.closest('.shs')) return; try { g.setPointerCapture(e.pointerId); } catch (x) {} dS(e.clientY); });
    g.addEventListener('pointermove', function (e) { if (DG) dM(e.clientY); }); g.addEventListener('pointerup', dE); g.addEventListener('pointercancel', dE);
    g.addEventListener('click', function (e) { if (e.target.closest('.shs')) return; if (GM) { GM = false; return; } setExp(!SS.exp); });
    var ty = null, md = null;
    l.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; md = null; }, {passive: true});
    l.addEventListener('touchmove', function (e) { if (ty == null) return; var y = e.touches[0].clientY, d = y - ty; if (md === null) { if (!SS.exp && d < -6) md = 's'; else if (SS.exp && l.scrollTop <= 0 && d > 6) md = 's'; else if (Math.abs(d) > 6) md = 'l'; if (md === 's') dS(ty); } if (md === 's') { e.preventDefault(); dM(y); } }, {passive: false});
    l.addEventListener('touchend', function () { if (md === 's') dE(); ty = null; md = null; });
    l.addEventListener('wheel', function (e) { if (!SS.exp && e.deltaY > 0) { e.preventDefault(); setExp(true); } else if (SS.exp && l.scrollTop <= 0 && e.deltaY < 0) { e.preventDefault(); setExp(false); } }, {passive: false});
  }
  window.addEventListener('resize', function () { if (curSub()) lay(); });
  function share(c) {
    var N = X.nota; if (!N || !N.render) return; var W = N.W, PAD = N.PAD, R = drRange(), E = subTx(c).filter(function (x) { return x.Waktu >= R[0] && x.Waktu < R[1] && (!SS.ft.length || SS.ft.indexOf(x.Dompet) >= 0); }), th = document.documentElement.getAttribute('data-theme') || 'navy', cols = {navy: ['#34495f', '#1c2937'], rose: ['#8c1d40', '#5c1229'], mono: ['#2b2b2b', '#0e0e0e']}[th] || ['#34495f', '#1c2937'];
    var spec = {band: {title: (c.kind === 'exp' ? 'NOTA PENGELUARAN · ' : 'NOTA PEMASUKAN · ') + dn(c.sub), sub: dn(c.cat) + ' · ' + drLabel() + ' · ' + E.length + ' trx', c1: cols[0], c2: cols[1]}, footer: L('Dibuat dengan Do it · ', 'Made with Do it · ') + C.fmtTgl(A.today()), ops: function (p) {
      var last = ''; E.forEach(function (x) { var d = x.Waktu.substr(0, 10); if (d !== last) { last = d; p.y += 22; p.font(700, 10); p.text(C.fmtTgl(d).toUpperCase(), PAD, p.y, {color: '#7a7f87'}); p.y += 6; }
        p.font(600, 12); var t = x.Barang || x.Catatan || x.Toko || dn(x.SubKategori) || ''; while (t.length > 3 && p.c.measureText(t).width > W - 2 * PAD - 110) t = t.slice(0, -2);
        p.y += 20; p.text(t, PAD, p.y); p.font(700, 12); p.text((c.kind === 'exp' ? '−' : '+') + 'Rp ' + C.fmtNum(Math.round(+x.Jumlah)), W - PAD, p.y, {align: 'right', color: c.kind === 'exp' ? '#b5452f' : '#2f7a58'}); p.font(400, 10); p.y += 14; p.text(x.Waktu.substr(11, 5) + ' · ' + (x.Dompet || ''), PAD, p.y, {color: '#7a7f87'}); });
      p.dash(); p.kv('Total ' + E.length + ' trx', 'Rp ' + C.fmtNum(Math.round(sum(E))), {size: 13, bold: true, color: cols[0]}); if (N.bars) N.bars(p, (c.kind === 'exp' ? 'EXP-' : 'INC-') + String(c.sub).replace(/\s+/g, '').toUpperCase().slice(0, 12));
    }};
    (N.fonts ? N.fonts() : Promise.resolve()).then(function () { N.share(N.render(spec), 'Nota ' + dn(c.sub), 'Nota'); });
  }
  function dqHTML() { var d = SS.dr, t = A.today(); return '<h3>' + L('Rentang tanggal', 'Date range') + '</h3><div class="m-sub">' + L('Pilih cepat, atau tentukan tanggal sendiri.', 'Quick pick, or set your own dates.') + '</div><div class="a5dq">' + DQ.map(function (q) { return '<button data-f5="dqs" data-v="' + q[0] + '" class="' + (d.m === q[0] ? 'on' : '') + '">' + q[1] + '</button>'; }).join('') + '</div><div class="a5dr"><label>' + L('Dari', 'From') + '<input type="date" id="f5df" value="' + esc(d.f || t.substr(0, 8) + '01') + '"></label><label>' + L('Sampai', 'To') + '<input type="date" id="f5dt" value="' + esc(d.t || t) + '"></label></div>' + Z.foot('<button class="x-b2" data-f5="dqx">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-f5="dqok">' + L('Terapkan', 'Apply') + '</button>'); }

  /* ---------- aksi ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-f5]'); if (!b) return; e.stopPropagation();
    var a = b.getAttribute('data-f5'), v = b.getAttribute('data-v'), kind = b.getAttribute('data-k');
    if (a === 'mv') { var s = st(kind), m = s.m + (+v), y = s.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } var t = A.today(); if (mk(y, m) > t.substr(0, 7)) return; s.m = m; s.y = y; X.render(); }
    else if (a === 'cat') Z.go('f5c', kind + '|' + v);
    else if (a === 'sub') Z.go('f5s', kind + '|' + b.getAttribute('data-c') + '|' + v);
    else if (a === 'bov') { var o = !bovOpen(); try { localStorage.setItem('doit_bov', o ? '1' : '0'); } catch (er) {} var c = b.nextElementSibling; if (c) c.classList.toggle('on', o); var sp = b.querySelector('span'); if (sp) sp.classList.toggle('up', o); b.firstChild.textContent = o ? L('Tutup detail kategori', 'Hide categories') : L('Lihat detail per kategori (', 'Show categories (') + (c ? c.children.length : 0) + ')'; }
    else if (a === 'bud') Z.go('bud');
    else if (a === 'q') {
      if (v === 'catat') { var ini0 = {jenis: J(kind)}; if (X.m5c) X.m5c.open(ini0); else X.openForm(ini0); }
      else if (v === 'bud') Z.go('bud');
      else if (v === 'kat') { S.katJenis = J(kind); X.openPage('categories'); }
      else if (v === 'trx') { var T6 = X.m5t && X.m5t.state; if (T6) { T6.types = [kind === 'exp' ? 'out' : 'in']; } X.setTab('transaksi'); }
    }
    else if (a === 'ft') { var i = SS.ft.indexOf(v); if (i >= 0) SS.ft.splice(i, 1); else SS.ft.push(v); upd(); }
    else if (a === 'dq') Z.sheet('f5q', dqHTML());
    else if (a === 'dqs') { SS.dr.m = v; Z.resheet(dqHTML()); }
    else if (a === 'dqx') Z.close();
    else if (a === 'dqok') { var df = $('#f5df'), dt = $('#f5dt'); if (SS.dr.m === 'rg' && df && dt) { var f0 = df.value, t0 = dt.value; if (f0 && t0 && f0 > t0) { var z = f0; f0 = t0; t0 = z; } SS.dr.f = f0; SS.dr.t = t0; } Z.close(); upd(); }
    else if (a === 'act') {
      var c2 = curSub(); if (!c2) return;
      if (v === 'catat') { var x0 = subTx(c2)[0], ini = {jenis: J(c2.kind)}; if (x0 && x0.KodeAkun) ini.kodeAkun = x0.KodeAkun; if (X.m5c) X.m5c.open(ini); else X.openForm(ini); }
      else if (v === 'bud') Z.go('bud');
      else if (v === 'trx') { var T5 = X.m5t && X.m5t.state; if (T5) { T5.dr = null; T5.own = 'all'; T5.accs = []; T5.tags = []; T5.pihak = []; T5.types = [c2.kind === 'exp' ? 'out' : 'in']; T5.cats = [c2.cat]; T5.subs = [c2.sub]; var s3 = st(c2.kind); T5.y = s3.y; T5.m = s3.m; } S.page = null; S.stack = []; X.setTab('transaksi'); }
      else if (v === 'share') share(c2);
    }
  }, true);
  document.addEventListener('change', function (e) { var t = e.target; if (t && (t.id === 'f5df' || t.id === 'f5dt')) { SS.dr.m = 'rg'; [].forEach.call(document.querySelectorAll('.a5dq [data-f5="dqs"]'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === 'rg'); }); } });

  /* ---------- halaman ---------- */
  var gear = '';
  Z.page('f5exp', {title: function () { return nm('exp'); }, render: function () { return main('exp'); }});
  Z.page('f5inc', {title: function () { return nm('inc'); }, render: function () { return main('inc'); }});
  Z.page('f5c', {title: function (p) { var q = String(p.extra || '').split('|'); return dn(q.slice(1).join('|')); }, render: function (p) { return catHTML(p.extra); }});
  Z.page('f5s', {title: function (p) { var q = String(p.extra || '').split('|'); return dn(q.slice(2).join('|')); }, right: function () { return '<button class="m-ib" data-m="eye" aria-label="' + L('Sembunyikan nominal', 'Hide amounts') + '">' + (A.hid() ? IC.eyeoff : IC.eye) + '</button>'; }, render: function (p) { return subHTML(p.extra); }});
  var oa = X.m4.after; X.m4.after = function () { var r = oa.apply(this, arguments); try { if (curSub()) { lay(); requestAnimationFrame(lay); setTimeout(lay, 150); } } catch (e) {} return r; };

  /* ---------- pill bawah: Beranda · Catat · Pengaturan ---------- */
  var GEAR = '<svg class="m-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  function setTabFix() {
    var b = document.getElementById('m-bar'); if (!b) return; var t = b.querySelectorAll('.m-tab')[4]; if (!t) return;
    if (!t._f5) { t._f5 = 1; t.removeAttribute('data-act'); t.removeAttribute('data-v'); t.setAttribute('data-f5tab', 'set'); var ic = t.querySelector('svg'); if (ic) ic.outerHTML = GEAR; }
    var t3 = b.querySelectorAll('.m-tab')[3]; if (t3) { if (!t3._w5) { t3._w5 = 1; var i3 = t3.querySelector('svg'); if (i3) i3.outerHTML = '<svg class="m-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/></svg>'; } var s3 = t3.querySelector('span'), l3 = L('Aset', 'Assets'); if (s3 && s3.textContent !== l3) s3.textContent = l3; }
    var sp = t.querySelector('span'), lb = L('Pengaturan', 'Settings'); if (sp && sp.textContent !== lb) sp.textContent = lb;
    var on = !!(S.page && (S.page.name === 'settings' || (S.page.name === 'x42' && S.page.arg === 's5'))); if (t.classList.contains('on') !== on) t.classList.toggle('on', on);
    if (on) [].forEach.call(b.querySelectorAll('.m-tab'), function (x, i) { if (i !== 4 && i !== 2 && x.classList.contains('on')) x.classList.remove('on'); });
  }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#m-bar [data-f5tab]'); if (!t) return; e.stopPropagation(); e.preventDefault(); if (S.page && (S.page.name === 'settings' || (S.page.name === 'x42' && S.page.arg === 's5'))) return; S.page = null; S.stack = []; X.openPage('settings'); }, true);
  setInterval(setTabFix, 400); var oa2 = X.m4.after; X.m4.after = function () { var r = oa2.apply(this, arguments); try { setTabFix(); } catch (e) {} return r; };
  X.f5 = {main: main, st: st, sub: function () { return SS; }, lay: lay, setExp: setExp, budgets: budgets};
})();
