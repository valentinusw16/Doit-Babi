if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v42r'] = '4.2.0';
/* Do it v4.2.0 - tab Report: Laba rugi, Arus kas, Neraca, Kebiasaan & rasio (per bulan / per tahun), dari pembukuan. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.x42) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, L = Z.L, rp = Z.rp, sr = Z.sr, IX = Z.IX, PAL = Z.PAL, IC = X.m4.int.IC;
  var R = {m: 'bulan', o: 0, w: null, t: 'rl', i: 0}, NOBAR = 0;
  function today() { return C.todayLocal(); }
  function per(o) {
    o = o == null ? R.o : o; var t = today();
    if (R.m === 'tahun') { var y = +t.substr(0, 4) + o; return {y: true, start: y + '-01-01', end: o === 0 ? t : y + '-12-31', lab: String(y), key: String(y)}; }
    var k = C2.addMonthKey(t.substr(0, 7), o), end = C2.addDays(C2.addMonthKey(k, 1) + '-01', -1);
    return {y: false, start: k + '-01', end: end > t ? t : end, lab: C.namaBulan(+k.substr(5, 2)) + ' ' + k.substr(0, 4), key: k, mEnd: end};
  }
  function own() { return X.fObj(R.w != null ? (R.w || 'Semua') : S.owner); }
  function IS(p) { return C.incomeStatement(X.getOpLines(), S.M, p.start, p.end, own()); }
  function perBar() {
    if (NOBAR) return ''; var p = per();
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
  var KAS = /^(kas|bank|tunai|cash|e-?wallet|dompet digital)/i;
  function kasKodes() { var s = {}; Object.keys(S.M.akun).forEach(function (k) { var a = S.M.akun[k]; if (a.Tipe === 'Aset' && KAS.test(a.Kelompok || '')) s[k] = 1; }); return s; }
  function cash(p) {
    var ks = kasKodes(), f = own(), by = {}, tx = {};
    X.getLines().forEach(function (l) { if (!ks[l.kode] || l.tanggal < p.start || l.tanggal > p.end || (f && f.pemilik && l.pemilik !== f.pemilik)) return; (tx[l.txId] = tx[l.txId] || []).push(l); });
    var inn = 0, out = 0;
    Object.keys(tx).forEach(function (id) {
      var ls = tx[id], x = S.tx[id], internal = x && x.Jenis === 'Transfer' && ls.length >= 2;
      ls.forEach(function (l) { var n = (S.M.akun[l.kode] || {}).Nama || l.kode, r = by[n] || (by[n] = {i: 0, o: 0}); if (internal) return; r.i += l.debit; r.o += l.kredit; inn += l.debit; out += l.kredit; });
    });
    var bs0 = C.balanceSheet(X.getLines(), S.M, C2.addDays(p.start, -1), f), bs1 = C.balanceSheet(X.getLines(), S.M, p.end, f);
    var kasOf = function (bs) { return bs.aset.groups.filter(function (g) { return KAS.test(g.nama || ''); }).reduce(function (a, g) { return a + g.total; }, 0); };
    return {open: kasOf(bs0), close: kasOf(bs1), inn: inn, out: out, by: by};
  }
  function cashTree(p) {
    var ks = kasKodes(), f = own(), Mst = S.M, all = X.getLines(), byTx = {}, mine = {}, acc = {}, inn = {}, out = {}, tin = 0, tout = 0;
    all.forEach(function (l) { (byTx[l.txId] = byTx[l.txId] || []).push(l); });
    all.forEach(function (l) { if (!ks[l.kode] || l.tanggal < p.start || l.tanggal > p.end || (f && f.pemilik && l.pemilik !== f.pemilik)) return; (mine[l.txId] = mine[l.txId] || []).push(l); var n = (Mst.akun[l.kode] || {}).Nama || l.kode, a = acc[n] || (acc[n] = {n: n, i: 0, o: 0}); a.i += l.debit; a.o += l.kredit; });
    function add(map, g, kode, n, v) { var o = map[g] || (map[g] = {nama: g, total: 0, im: {}}); o.total += v; var it = o.im[kode] || (o.im[kode] = {kode: kode, nama: n, jumlah: 0}); it.jumlah += v; }
    Object.keys(mine).forEach(function (id) {
      var cl = mine[id], x = S.tx[id]; if (x && x.Jenis === 'Transfer' && cl.length >= 2) return;
      (byTx[id] || []).forEach(function (l) { if (ks[l.kode]) return; var a = Mst.akun[l.kode]; if (!a) return; var v = l.kredit - l.debit, g; if (!v) return;
        if (v > 0) { g = a.Tipe === 'Pendapatan' ? (a.Kelompok || a.Nama) : a.Tipe === 'Liabilitas' ? L('Penerimaan pinjaman', 'Loans received') : L('Pencairan aset & piutang', 'Asset & receivable inflows'); add(inn, g, l.kode, a.Nama, v); tin += v; }
        else { g = a.Tipe === 'Beban' ? (a.Kelompok || a.Nama) : a.Tipe === 'Liabilitas' ? L('Pelunasan utang', 'Debt repayments') : L('Pembelian aset & investasi', 'Asset purchases & investments'); add(out, g, l.kode, a.Nama, -v); tout += -v; } });
    });
    function arr(m) { return Object.keys(m).map(function (k) { var o = m[k]; return {nama: o.nama, total: o.total, rows: Object.keys(o.im).map(function (q) { return o.im[q]; }).sort(function (a, b) { return b.jumlah - a.jumlah; })}; }).sort(function (a, b) { return b.total - a.total; }); }
    var bs0 = C.balanceSheet(all, Mst, C2.addDays(p.start, -1), f), bs1 = C.balanceSheet(all, Mst, p.end, f), o0 = {}, o1 = {};
    function kr(bs, o) { bs.aset.groups.forEach(function (g) { if (KAS.test(g.nama || '')) g.rows.forEach(function (r) { o[r.nama] = (o[r.nama] || 0) + r.jumlah; }); }); } kr(bs0, o0); kr(bs1, o1);
    var names = {}; [acc, o0, o1].forEach(function (m) { Object.keys(m).forEach(function (k) { names[k] = 1; }); });
    var accs = Object.keys(names).map(function (n) { var a = acc[n] || {i: 0, o: 0}; return {n: n, open: o0[n] || 0, i: a.i, o: a.o, close: o1[n] || 0}; }).filter(function (a) { return a.open || a.i || a.o || a.close; }).sort(function (a, b) { return Math.abs(b.close) - Math.abs(a.close); });
    var op = 0, cl = 0; accs.forEach(function (a) { op += a.open; cl += a.close; });
    return {open: op, close: cl, inn: {groups: arr(inn), total: tin}, out: {groups: arr(out), total: tout}, net: tin - tout, accs: accs};
  }
  function savingsRate(is) { return is.pendapatan.total ? (is.pendapatan.total - is.beban.total) / is.pendapatan.total : 0; }

  /* ---------- tab Report (v5.5.0): ringkasan + tab Arus Kas / Laba Rugi / Neraca + bagikan ---------- */
  var SHI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  function scopeName() { var f = own(); return f && f.pemilik ? f.pemilik : L('Gabungan', 'Combined'); }
  function ownerBar() {
    var us = ((S.M && S.M.users) || [S.cfg.user]).slice(0, 2).reverse(), cur = R.w != null ? R.w : (S.owner && S.owner !== 'Semua' ? S.owner : ''), o = [['', us.length > 1 ? L('Gabungan', 'Combined') : us[0]]];
    if (us.length > 1) us.forEach(function (n) { o.push([n, n]); }); if (o.length < 2) return '';
    return '<div class="x-seg rp5-who">' + o.map(function (x) { return '<button class="' + (x[0] === cur ? 'on' : '') + '" data-xr="w" data-v="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  function inline(key) { NOBAR = 1; try { var d = Z.PG[key]; return d && d.render ? d.render() : ''; } finally { NOBAR = 0; } }
  /* ---- karusel per jenis laporan (v5.5.3): tiap bagian = 1 jenis laporan, geser = periode lain ---- */
  var SECS = [{k: 'ak', c: '#3f6aa8'}, {k: 'rl', c: '#2f8f6a'}, {k: 'nr', c: '#7a5aa8'}, {k: 'bd', c: '#b7791f'}];
  var ICS = {rl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>', ak: IX.trf, nr: IX.scale, bd: IX.wallet || IX.scale, ev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>'};
  function names() { return {rl: L('Laba Rugi', 'Profit & Loss'), ak: L('Arus Kas', 'Cash Flow'), nr: L('Neraca', 'Balance Sheet'), bd: L('Budget', 'Budget')}; }
  function modeBar() {
    return '<div class="x-per"><div class="x-seg sm"><button class="' + (R.m !== 'tahun' ? 'on' : '') + '" data-xr="m" data-v="bulan">' + L('Bulan', 'Month') + '</button><button class="' + (R.m === 'tahun' ? 'on' : '') + '" data-xr="m" data-v="tahun">' + L('Tahun', 'Year') + '</button></div></div>';
  }
  function nPer() {
    var mn = today(); X.getLines().forEach(function (l) { if (l.tanggal && l.tanggal < mn) mn = l.tanggal; });
    var t = today(), n = R.m === 'tahun' ? (+t.substr(0, 4) - +mn.substr(0, 4) + 1) : ((+t.substr(0, 4) - +mn.substr(0, 4)) * 12 + (+t.substr(5, 2) - +mn.substr(5, 2)) + 1);
    return Math.max(1, Math.min(n, R.m === 'tahun' ? 6 : 24));
  }
  var TH = {}, TQ = Promise.resolve();
  function sig() { var n = 0, s = 0; X.getLines().forEach(function (l) { n++; s += (l.debit || 0) * 3 + (l.kredit || 0); }); return n + ':' + s + ':' + (R.w == null ? S.owner : R.w) + ':' + R.m + ':' + (S.rev || 0) + ':' + Object.keys(S.tx).length; }
  function bust() { TH = {}; }
  function evFind(id) { return (X.e5 && X.e5.repList ? X.e5.repList() : []).filter(function (e) { return e.id === id; })[0]; }
  function thumb(k, o, id) {
    if (k === 'ev') { var ev = evFind(id); if (!ev) return Promise.resolve(''); var ek = 'ev|' + id + '|' + JSON.stringify(ev).length; if (TH[ek]) return Promise.resolve(TH[ek]);
      TQ = TQ.then(function () { return X.e5pdf.pages(X.e5.pdfData(ev), X.e5.pdfOpts()); }).then(function (u) { return (TH[ek] = u && u[0] || ''); }, function () { return ''; }); return TQ; }
    var key = sig() + '|' + k + '|' + o; if (TH[key]) return Promise.resolve(TH[key]);
    TQ = TQ.then(function () { return X.lap5.make(k, o); }).then(function (r) {
      var cv = r.cv, w = cv.width > cv.height ? 820 : 560, c = document.createElement('canvas'); c.width = w; c.height = Math.round(cv.height * w / cv.width); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); return (TH[key] = c.toDataURL('image/jpeg', .82));
    }, function () { return ''; });
    return TQ;
  }
  function section(sc) {
    if (sc.k === 'bd' && R.m === 'tahun') return '<section class="rp6-sec" style="--sc:' + sc.c + '"><div class="rp6-hd"><span class="rp6-ic">' + ICS[sc.k] + '</span><b>' + names()[sc.k] + '</b></div><div class="m-empty" style="padding:18px 8px;text-align:center">' + L('Budget hanya tersedia per bulan. Pilih mode Bulan untuk melihat laporannya.', 'Budget is monthly only. Switch to Month to see this report.') + '</div></section>';
    var n = nPer(), land = R.m === 'tahun', sl = '', i;
    for (i = 0; i < n; i++) { var p = per(-i); sl += '<div data-xr="sl" class="rp6-sl' + (i === 0 ? ' cur' : '') + '" data-k="' + sc.k + '" data-o="' + (-i) + '" data-i="' + i + '"><div class="pg"><div class="ld">' + L('Menyiapkan…', 'Preparing…') + '</div></div><div class="lb"><b>' + esc(p.lab) + '</b>' + (i === 0 ? '<small>' + L('Berjalan', 'Current') + '</small>' : (X.lap5.pend(sc.k, -i) ? '<small class="nt">' + L('Belum TTD', 'Unsigned') + '</small>' : '<small>' + L('Selesai · TTD lengkap', 'Closed · signed') + '</small>')) + '</div></div>'; }
    return '<section class="rp6-sec' + (land ? ' land' : '') + '" style="--sc:' + sc.c + '"><div class="rp6-hd"><span class="rp6-ic">' + ICS[sc.k] + '</span><b>' + names()[sc.k] + '</b><span class="rp6-ct">1 / ' + n + '</span></div>' +
      '<div class="rp6-car' + (land ? ' land' : '') + '" data-k="' + sc.k + '">' + sl + '</div></section>';
  }
  function evSection() {
    var E = X.e5 && X.e5.repList ? X.e5.repList() : []; if (!E.length) return '';
    var lab = {run: L('Berjalan', 'Running'), close: L('Masa tutup', 'Closing'), final: L('Final · terkunci', 'Final · locked')};
    var sl = E.map(function (e, i) { var f = X.e5.ph(e); return '<div data-xr="sl" class="rp6-sl' + (i === 0 ? ' cur' : '') + '" data-k="ev" data-o="' + i + '" data-id="' + esc(e.id) + '"><div class="pg"><div class="ld">' + L('Menyiapkan…', 'Preparing…') + '</div></div><div class="lb"><b>' + esc(e.nama) + '</b><small' + (f === 'final' ? '' : ' class="nt"') + '>' + (lab[f] || '') + (e.awal ? ' · ' + L('diakhiri awal', 'ended early') : '') + '</small></div></div>'; }).join('');
    return '<section class="rp6-sec" style="--sc:#b5452f"><div class="rp6-hd"><span class="rp6-ic">' + ICS.ev + '</span><b>' + L('Laporan Event', 'Event Report') + '</b><span class="rp6-ct">1 / ' + E.length + '</span></div><div class="rp6-car" data-k="ev">' + sl + '</div><div class="rp6-evh">' + L('Ketuk laporan untuk membagikan PDF A4 · pilih bagian yang ikut', 'Tap a report to share the A4 PDF · choose the parts') + '</div></section>';
  }
  function report() {
    return '<div class="x-pg x-pg-rep"><div class="rp6-top">' + modeBar() + ownerBar() + '</div>' + SECS.map(section).join('') + evSection() + '</div>';
  }
  var IO = null;
  function bind() {
    var cars = [].slice.call(document.querySelectorAll('.rp6-car')); if (!cars.length || cars[0]._b) return;
    if (IO) IO.disconnect();
    IO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; var e = en.target; IO.unobserve(e); load(e); }); }, {rootMargin: '0px 260px 0px 260px'}) : null;
    function load(e) { var img = e.querySelector('img'); if (img || e._l) return; e._l = 1; thumb(e.dataset.k, +e.dataset.o, e.dataset.id).then(function (u) { var pg = e.querySelector('.pg'); if (pg && u) pg.innerHTML = '<img src="' + u + '" alt="">'; }); }
    cars.forEach(function (car) {
      car._b = 1; var sl = [].slice.call(car.children), raf = 0, ct = car.parentNode.querySelector('.rp6-ct');
      sl.forEach(function (e) { if (IO) IO.observe(e); else load(e); });
      function cur() { var c = car.scrollLeft + car.clientWidth / 2, best = 0, bd = 1e9; sl.forEach(function (e, i) { var d = Math.abs(e.offsetLeft + e.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } }); return best; }
      car.addEventListener('scroll', function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; var i = cur(); sl.forEach(function (e, j) { e.classList.toggle('cur', i === j); }); if (ct) ct.textContent = (i + 1) + ' / ' + sl.length; }); }, {passive: true});
      var go = function () { car.scrollLeft = 0; }; go(); setTimeout(go, 60);
    });
  }
  var oaf = X.m4.after; X.m4.after = function () { var r = oaf.apply(this, arguments); try { bind(); } catch (e) {} return r; };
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
      var p = per(), f = own(), bs = X.grp.bsRe(C.balanceSheet(X.getLines(), S.M, p.end, f)), pv = X.grp.bsRe(C.balanceSheet(X.getLines(), S.M, C2.addDays(p.start, -1), f)), prev = {};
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
    var el = e.target.closest && e.target.closest('[data-xr]'); if (!el) return; var k = el.dataset.xr; if (!/^(m|o|w|t|s|sl)$/.test(k)) return; e.stopPropagation(); e.preventDefault();
    if (k === 'm') { R.m = el.dataset.v; R.o = 0; } else if (k === 'w') R.w = el.dataset.v || ''; else if (k === 'sl') { var cr = el.parentNode; if (!el.classList.contains('cur')) cr.scrollTo({left: el.offsetLeft - (cr.clientWidth - el.offsetWidth) / 2, behavior: 'smooth'}); else if (el.dataset.k === 'ev') X.e5.repSheetOf(el.dataset.id); else X.lap5.open(el.dataset.k, +el.dataset.o); return; } else { if (el.classList.contains('dis')) return; R.o += +el.dataset.v; }
    X.render();
  }, true);
  X.m42 = {tree: cashTree, report: report, R: R, per: per, own: own, IS: IS, cash: cash, scope: scopeName, bust: bust};
})();
