if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v42r'] = '4.2.0';
/* Do it v4.2.0 - tab Report: Laba rugi, Arus kas, Neraca, Kebiasaan & rasio (per bulan / per tahun), dari pembukuan. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.x42) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, L = Z.L, rp = Z.rp, sr = Z.sr, IX = Z.IX, PAL = Z.PAL, IC = X.m4.int.IC;
  var R = {m: 'bulan', o: 0};
  function today() { return C.todayLocal(); }
  function per(o) {
    o = o == null ? R.o : o; var t = today();
    if (R.m === 'tahun') { var y = +t.substr(0, 4) + o; return {y: true, start: y + '-01-01', end: o === 0 ? t : y + '-12-31', lab: String(y), key: String(y)}; }
    var k = C2.addMonthKey(t.substr(0, 7), o), end = C2.addDays(C2.addMonthKey(k, 1) + '-01', -1);
    return {y: false, start: k + '-01', end: end > t ? t : end, lab: C.namaBulan(+k.substr(5, 2)) + ' ' + k.substr(0, 4), key: k, mEnd: end};
  }
  function own() { return X.fObj(S.owner); }
  function IS(p) { return C.incomeStatement(X.getOpLines(), S.M, p.start, p.end, own()); }
  function perBar() {
    var p = per();
    return '<div class="x-per"><div class="x-seg sm"><button class="' + (!p.y ? 'on' : '') + '" data-xr="m" data-v="bulan">' + L('Bulan', 'Month') + '</button><button class="' + (p.y ? 'on' : '') + '" data-xr="m" data-v="tahun">' + L('Tahun', 'Year') + '</button></div>' +
      '<div class="x-pn"><button class="m-rb m-panel" data-xr="o" data-v="-1">' + IC.back + '</button><b>' + esc(p.lab) + '</b><button class="m-rb m-panel ' + (R.o >= 0 ? 'dis' : '') + '" data-xr="o" data-v="1" style="transform:scaleX(-1)">' + IC.back + '</button></div></div>';
  }
  function last6() { var out = []; for (var i = -5; i <= 0; i++) { var p = per(R.o + i), is = IS(p); out.push({l: R.m === 'tahun' ? p.key : C.namaBulan(+p.key.substr(5, 2), true), i: is.pendapatan.total, o: is.beban.total}); } return out; }
  function bars6() {
    var pts = last6(), mx = Math.max.apply(null, pts.map(function (p) { return Math.max(p.i, p.o); }).concat([1]));
    return '<div class="x-b6">' + pts.map(function (p, k) { return '<div class="bc ' + (k === 5 ? 'cur' : '') + '"><div class="bb"><i style="height:' + (p.i / mx * 100) + '%;background:var(--in)"></i><i style="height:' + (p.o / mx * 100) + '%;background:var(--out)"></i></div><small>' + esc(p.l) + '</small></div>'; }).join('') + '</div>' +
      '<div class="x-lgd"><span><i style="background:var(--in)"></i>' + L('Pendapatan', 'Income') + '</span><span><i style="background:var(--out)"></i>' + L('Beban', 'Expenses') + '</span></div>';
  }
  function spark(arr, c) { var mx = Math.max.apply(null, arr), mn = Math.min.apply(null, arr), n = arr.length; return '<svg class="x-sp" viewBox="0 0 300 42" preserveAspectRatio="none"><polyline points="' + arr.map(function (v, i) { return (i * (300 / (n - 1))) + ',' + (38 - (v - mn) / ((mx - mn) || 1) * 32); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="2.2"/></svg>'; }
  function kasKodes() { var s = {}; Object.keys(S.M.akun).forEach(function (k) { var a = S.M.akun[k]; if (a.Tipe === 'Aset' && a.Kelompok === 'Kas') s[k] = 1; }); return s; }
  function cash(p) {
    var ks = kasKodes(), f = own(), by = {}, tx = {};
    X.getLines().forEach(function (l) { if (!ks[l.kode] || l.tanggal < p.start || l.tanggal > p.end || (f && f.pemilik && l.pemilik !== f.pemilik)) return; (tx[l.txId] = tx[l.txId] || []).push(l); });
    var inn = 0, out = 0;
    Object.keys(tx).forEach(function (id) {
      var ls = tx[id], x = S.tx[id], internal = x && x.Jenis === 'Transfer' && ls.length >= 2;
      ls.forEach(function (l) { var n = (S.M.akun[l.kode] || {}).Nama || l.kode, r = by[n] || (by[n] = {i: 0, o: 0}); if (internal) return; r.i += l.debit; r.o += l.kredit; inn += l.debit; out += l.kredit; });
    });
    var bs0 = C.balanceSheet(X.getLines(), S.M, C2.addDays(p.start, -1), f), bs1 = C.balanceSheet(X.getLines(), S.M, p.end, f);
    var kasOf = function (bs) { return bs.aset.groups.filter(function (g) { return g.nama === 'Kas'; }).reduce(function (a, g) { return a + g.total; }, 0); };
    return {open: kasOf(bs0), close: kasOf(bs1), inn: inn, out: out, by: by};
  }
  function savingsRate(is) { return is.pendapatan.total ? (is.pendapatan.total - is.beban.total) / is.pendapatan.total : 0; }

  /* ---------- tab Report ---------- */
  function report() {
    var p = per(), is = IS(p), cf = cash(p), bs = C.balanceSheet(X.getLines(), S.M, p.end, own()), nw = bs.aset.total - bs.liabilitas.total, srt = savingsRate(is);
    var nets = last6().map(function (q) { return q.i - q.o; });
    var moOut = is.beban.total / (p.y ? Math.max(1, +p.end.substr(5, 2)) : 1), ef = moOut ? cf.close / moOut : 0;
    var card = function (k, ic, v, s, ex) { return '<button class="m-panel x-rc" data-x="go" data-v="' + k + '"><div class="rh"><span class="x-dot" style="--c:var(--accent)">' + ic + '</span><b>' + esc(TT()[k]) + '</b>' + IC.chev + '</div><div class="rv"><b>' + v + '</b><small>' + s + '</small></div>' + (ex || '') + '</button>'; };
    return '<div class="x-pg x-pg-rep">' + perBar() +
      card('rl', IX.chart, (is.laba >= 0 ? '+' : '−') + rp(Math.abs(is.laba)).replace('-', ''), L('Laba bersih · pendapatan ', 'Net profit · income ') + sr(is.pendapatan.total) + L(', beban ', ', expenses ') + sr(is.beban.total), spark(nets, 'var(--in)')) +
      card('ak', IX.flow, (cf.inn - cf.out >= 0 ? '+' : '−') + rp(Math.abs(cf.inn - cf.out)).replace('-', ''), L('Arus kas bersih · akun kas & bank', 'Net cash flow · cash & bank accounts'), '<div class="x-akm"><i style="flex:' + (cf.inn || 1) + ';background:var(--in)"></i><i style="flex:' + (cf.out || 1) + ';background:var(--out)"></i></div>') +
      card('nr', IX.scale, rp(nw), L('Kekayaan bersih · per ', 'Net worth · as of ') + esc(C.fmtTgl(p.end)), '<div class="x-akm"><i style="flex:' + (bs.aset.total || 1) + ';background:#3f7a63"></i><i style="flex:' + (bs.liabilitas.total || 0) + ';background:#8a4658"></i></div>') +
      card('kr', IX.target, Math.round(srt * 100) + '%', L('Rasio tabungan · dana darurat ', 'Savings rate · emergency fund ') + ef.toFixed(1).replace('.', L(',', '.')) + L(' bln', ' mo'), '<div class="x-krm">' + Z.ring(srt, 'var(--in)', 40) + '</div>') + '</div>';
  }
  function TT() { return {rl: L('Laba rugi', 'Profit & loss'), ak: L('Arus kas', 'Cash flow'), nr: L('Neraca', 'Balance sheet'), kr: L('Kebiasaan & rasio', 'Habits & ratios')}; }
  function stmt(rows) { return '<div class="m-panel x-st">' + rows.map(function (r) { return r.h ? '<div class="sh">' + r.h + '</div>' : '<div class="sr ' + (r.t || '') + '"><span>' + esc(r.n) + '</span><b class="' + (r.c || '') + '">' + r.v + '</b>' + (r.p != null ? '<em>' + r.p + '</em>' : '') + '</div>'; }).join('') + '</div>'; }
  var pc = function (v, t) { return t ? Math.round(v / t * 100) + '%' : ''; };
  Z.page('rl', {tab: 'laporan', title: function () { return TT().rl; },
    render: function () {
      var p = per(), is = IS(p), rows = [{h: L('Pendapatan', 'Income')}];
      is.pendapatan.groups.forEach(function (g) { rows.push({n: Z.dn(g.nama), v: rp(g.total), p: pc(g.total, is.pendapatan.total)}); });
      rows.push({n: L('Total pendapatan', 'Total income'), v: rp(is.pendapatan.total), t: 'tot', c: 'in'}, {h: L('Beban', 'Expenses')});
      is.beban.groups.forEach(function (g) { rows.push({n: Z.dn(g.nama), v: rp(g.total), p: pc(g.total, is.beban.total)}); });
      rows.push({n: L('Total beban', 'Total expenses'), v: rp(is.beban.total), t: 'tot', c: 'out'}, {n: L('Laba bersih', 'Net profit'), v: (is.laba >= 0 ? '+' : '−') + (Z.hide() ? '••••' : C.fmtNum(Math.abs(is.laba))), t: 'grand'});
      return perBar() + '<div class="m-panel x-kp"><div><small>' + L('Pendapatan', 'Income') + '</small><b class="in">' + sr(is.pendapatan.total) + '</b></div><div><small>' + L('Beban', 'Expenses') + '</small><b class="out">' + sr(is.beban.total) + '</b></div><div><small>' + L('Laba bersih', 'Net profit') + '</small><b>' + sr(is.laba) + '</b><em>margin ' + pc(is.laba, is.pendapatan.total) + '</em></div></div>' +
        '<div class="m-panel x-ch">' + bars6() + '</div>' + stmt(rows) + '<p class="x-note">' + L('Tidak termasuk transaksi di luar operasional (selisih saldo, nilai pasar, transfer).', 'Excludes non-operating entries (balance adjustments, market value, transfers).') + '</p>';
    }
  });
  Z.page('ak', {tab: 'laporan', title: function () { return TT().ak; },
    render: function () {
      var p = per(), cf = cash(p), mx = Math.max(cf.open, cf.close, cf.open + cf.inn, 1), run = cf.open;
      var W = [[L('Saldo awal', 'Opening'), cf.open, '#6b7280', 0, cf.open], [L('Masuk', 'In'), cf.inn, 'var(--in)', cf.open, cf.inn], [L('Keluar', 'Out'), -cf.out, 'var(--out)', cf.open + cf.inn - cf.out, cf.out], [L('Saldo akhir', 'Closing'), cf.close, 'var(--accent)', 0, cf.close]];
      var rows = Object.keys(cf.by).map(function (n) { return {n: n, i: cf.by[n].i, o: cf.by[n].o}; }).filter(function (r) { return r.i || r.o; }).sort(function (a, b) { return (b.i + b.o) - (a.i + a.o); });
      return perBar() + '<div class="m-panel x-ch"><div class="x-wf">' + W.map(function (w) { return '<div class="wc"><div class="wb"><i style="bottom:' + Math.max(0, w[3] / mx * 100) + '%;height:' + Math.max(1.5, Math.abs(w[4]) / mx * 100) + '%;background:' + w[2] + '"></i></div><small>' + w[0] + '</small><b>' + sr(w[1]) + '</b></div>'; }).join('') + '</div>' +
        '<p class="x-note">' + L('Akun kelompok Kas (tunai, bank, e-wallet). Transfer antar akun sendiri tidak dihitung sebagai masuk/keluar.', 'Cash-group accounts (cash, bank, e-wallet). Transfers between your own accounts are not counted.') + '</p></div>' +
        '<div class="m-sh x-sm"><h2>' + L('Per akun', 'By account') + '</h2></div><div class="m-panel x-tb"><div class="th"><span>' + L('Akun', 'Account') + '</span><span>' + L('Masuk', 'In') + '</span><span>' + L('Keluar', 'Out') + '</span><span>' + L('Bersih', 'Net') + '</span></div>' +
        (rows.map(function (r) { return '<div class="tr"><span>' + esc(r.n) + '</span><span class="in">' + sr(r.i) + '</span><span class="out">' + sr(r.o) + '</span><span>' + sr(r.i - r.o) + '</span></div>'; }).join('') || '<div class="m-empty">' + L('Tidak ada arus kas', 'No cash flow') + '</div>') + '</div>';
    }
  });
  Z.page('nr', {tab: 'laporan', title: function () { return TT().nr; },
    render: function () {
      var p = per(), f = own(), bs = C.balanceSheet(X.getLines(), S.M, p.end, f), pv = C.balanceSheet(X.getLines(), S.M, C2.addDays(p.start, -1), f), prev = {};
      ['aset', 'liabilitas'].forEach(function (s) { pv[s].groups.forEach(function (g) { prev[s + g.nama] = g.total; }); });
      var d = function (k, v) { var dd = v - (prev[k] || 0); return dd ? '<em class="' + (dd > 0 ? 'in' : 'out') + '">' + (dd > 0 ? '+' : '−') + sr(Math.abs(dd)) + '</em>' : '<em>—</em>'; };
      var row = function (n, v, k, t, c) { return '<div class="sr ' + (t || '') + '"><span>' + esc(n) + '</span><b class="' + (c || '') + '">' + rp(v) + '</b>' + (k ? d(k, v) : '<em></em>') + '</div>'; };
      var ta = bs.aset.total, tl = bs.liabilitas.total;
      return perBar() + '<div class="m-panel x-kp"><div><small>' + L('Aset', 'Assets') + '</small><b>' + sr(ta) + '</b></div><div><small>' + L('Liabilitas', 'Liabilities') + '</small><b class="out">' + sr(tl) + '</b></div><div><small>' + L('Kekayaan bersih', 'Net worth') + '</small><b class="in">' + sr(ta - tl) + '</b><em>' + L('utang/aset ', 'debt/assets ') + (ta ? (tl / ta * 100).toFixed(1).replace('.', L(',', '.')) : 0) + '%</em></div></div>' +
        '<div class="m-panel x-st"><div class="sh cols"><span>' + L('Per ', 'As of ') + esc(C.fmtTgl(p.end)) + '</span><span>' + (p.y ? L('vs akhir tahun lalu', 'vs last year-end') : L('vs bulan lalu', 'vs last month')) + '</span></div><div class="sh">' + L('Aset', 'Assets') + '</div>' +
        bs.aset.groups.map(function (g) { return row(Z.dn(g.nama), g.total, 'aset' + g.nama); }).join('') + row(L('Total aset', 'Total assets'), ta, '', 'tot', 'in') +
        '<div class="sh">' + L('Liabilitas', 'Liabilities') + '</div>' + bs.liabilitas.groups.map(function (g) { return row(Z.dn(g.nama), g.total, 'liabilitas' + g.nama); }).join('') + row(L('Total liabilitas', 'Total liabilities'), tl, '', 'tot', 'out') +
        row(L('Kekayaan bersih', 'Net worth'), ta - tl, '', 'grand') + '</div>' +
        '<p class="x-note">' + L('Nilai aset mengikuti saldo buku, termasuk penyesuaian nilai pasar bila ada.', 'Asset values follow the book balance, including market-value adjustments if any.') + '</p>';
    }
  });
  Z.page('kr', {tab: 'laporan', title: function () { return TT().kr; },
    render: function () {
      var p = per(), is = IS(p), cf = cash(p), f = own(), bs = C.balanceSheet(X.getLines(), S.M, p.end, f), days = Math.max(1, C2.daysBetween(p.start, p.end) + 1), months = p.y ? Math.max(1, days / 30.4) : 1;
      var srt = savingsRate(is), moOut = is.beban.total / months, ef = moOut ? cf.close / moOut : 0, dta = bs.aset.total ? bs.liabilitas.total / bs.aset.total : 0;
      var DW = L(['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']), dw = [0, 0, 0, 0, 0, 0, 0], shop = {};
      for (var id in S.tx) {
        var x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== 'Expense' || X.isNonOp(x.KodeAkun)) continue; var dt = x.Waktu.substr(0, 10); if (dt < p.start || dt > p.end || (f && f.pemilik && x.PemilikDompet !== f.pemilik)) continue;
        dw[(new Date(dt + 'T00:00:00Z').getUTCDay() + 6) % 7] += +x.Jumlah || 0; var t = (x.Toko || '').trim(); if (t) { var s = shop[t.toLowerCase()] || (shop[t.toLowerCase()] = {n: t, c: 0, v: 0}); s.c++; s.v += +x.Jumlah || 0; }
      }
      var mx = Math.max.apply(null, dw.concat([1])), top = dw.indexOf(mx), shops = Object.keys(shop).map(function (k) { return shop[k]; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 5);
      var gauge = function (t, v, s, pp, c, tg) { return '<div class="m-panel x-g">' + Z.ring(pp, c, 40) + '<div><small>' + t + '</small><b>' + v + '</b><span class="x-mut">' + s + '</span></div>' + (tg ? '<span class="x-tg ' + tg[0] + '">' + tg[1] + '</span>' : '') + '</div>'; };
      var nw = bs.aset.total - bs.liabilitas.total, y = +today().substr(0, 4), ytd = C.incomeStatement(X.getOpLines(), S.M, y + '-01-01', today(), f), mDone = Math.max(1, +today().substr(5, 2) - 1 + (+today().substr(8, 2)) / 30.4), proj = nw + ytd.laba / mDone * Math.max(0, 12 - mDone);
      return perBar() + '<div class="x-gw">' +
        gauge(L('Rasio tabungan', 'Savings rate'), Math.round(srt * 100) + '%', L('dari pendapatan disisihkan', 'of income kept'), srt, 'var(--in)', srt >= .2 ? ['ok', L('Sehat', 'Healthy')] : ['wn', L('Rendah', 'Low')]) +
        gauge(L('Dana darurat', 'Emergency fund'), ef.toFixed(1).replace('.', L(',', '.')) + L(' bulan', ' months'), L('kas ÷ pengeluaran bulanan', 'cash ÷ monthly spending'), ef / 6, 'var(--accent)', ef >= 6 ? ['ok', L('Aman', 'Safe')] : ['wn', L('Kurang dari 6 bln', 'Under 6 mo')]) +
        gauge(L('Utang terhadap aset', 'Debt to assets'), (dta * 100).toFixed(1).replace('.', L(',', '.')) + '%', L('makin kecil makin baik', 'lower is better'), dta, 'var(--out)', dta < .3 ? ['ok', L('Rendah', 'Low')] : ['wn', L('Tinggi', 'High')]) +
        gauge(L('Rata-rata harian', 'Daily average'), sr(is.beban.total / days), L('pengeluaran per hari', 'spent per day'), .5, '#a08545') + '</div>' +
        '<div class="m-sh x-sm"><h2>' + L('Hari paling boros', 'Biggest spending day') + '</h2><span class="x-mut">' + (mx > 1 ? DW[top] : '—') + '</span></div><div class="m-panel x-ch"><div class="x-b6 dw">' + dw.map(function (v, i) { return '<div class="bc ' + (i === top && mx > 1 ? 'cur' : '') + '"><div class="bb"><i style="height:' + (v / mx * 100) + '%;background:' + (i === top ? 'var(--out)' : 'color-mix(in srgb,var(--out) 40%,var(--soft))') + '"></i></div><small>' + DW[i] + '</small></div>'; }).join('') + '</div></div>' +
        '<div class="m-sh x-sm"><h2>' + L('Toko paling sering & boros', 'Top stores') + '</h2></div><div class="m-panel x-list">' + (shops.length ? shops.map(function (s, i) { return '<div class="x-row"><span class="x-dot" style="--c:' + PAL[i] + '">' + IC.basket + '</span><span class="x-rm"><b>' + esc(s.n) + '</b><small>' + s.c + '× ' + L('kunjungan', 'visits') + '</small><span class="x-cb"><i style="width:' + (s.v / shops[0].v * 100) + '%;background:' + PAL[i] + '"></i></span></span><span class="x-ca"><b>' + rp(s.v) + '</b></span></div>'; }).join('') : '<div class="m-empty">' + L('Isi nama toko saat mencatat untuk melihat ini', 'Fill in the store when logging to see this') + '</div>') + '</div>' +
        '<div class="m-sh x-sm"><h2>' + L('Proyeksi akhir tahun', 'Year-end projection') + '</h2></div><div class="m-panel x-pj"><div><small>' + L('Kekayaan bersih sekarang', 'Net worth now') + '</small><b>' + rp(nw) + '</b></div>' + IC.chev + '<div><small>' + L('Perkiraan 31 Des', 'Projected 31 Dec') + '</small><b class="' + (proj >= nw ? 'in' : 'out') + '">' + rp(Math.round(proj / 1000) * 1000) + '</b></div><p class="x-note">' + L('Berdasarkan rata-rata laba bersih bulanan tahun ini.', 'Based on this year\'s average monthly net profit.') + '</p></div>';
    }
  });
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-xr]'); if (!el) return; e.stopPropagation(); e.preventDefault();
    if (el.dataset.xr === 'm') { R.m = el.dataset.v; R.o = 0; } else { if (el.classList.contains('dis')) return; R.o += +el.dataset.v; }
    X.render();
  }, true);
  X.m42 = {report: report};
})();
