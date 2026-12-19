if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['dk591'] = '5.9.6';
/* Do it v5.9.6 - Desktop baru (mockup). Layar >= 1100 px: kerangka web-dashboard sendiri (#dk) di atas data yang sama.
   - Sidebar hitam-kaca berisi semua modul; bilah atas: judul, cari (Ctrl K), jam, panel samping, lonceng, Catat (N).
   - Beranda: KPI analis (Net Worth, arus kas, tingkat tabungan, ketahanan dana darurat), tren 12 bulan, komposisi aset,
     pengeluaran per kategori vs rata-rata 3 bulan, kalender pengeluaran, transaksi terbaru, pengingat, rencana.
   - Panel samping (split view) di kanan: detail transaksi yang diklik, atau Pengingat/Kabar pasangan.
   - Halaman lain belum dirancang ulang: tampil rencana isinya.
   localStorage doit_dk = '0' mematikan desktop baru; penguji memakai window.__DK. */
(function () {
  var X = window.DoIt; if (!X) return;
  var D = {page: 'home', panel: null, sel: null, col: false, q: '', tf: 'all'};
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function want() { if (window.__DK != null) return !!window.__DK && innerWidth >= 1100; return innerWidth >= 1100 && ls('doit_dk', '1') !== '0'; }
  function en() { return X.S && X.S.pref && X.S.pref.lang === 'en'; }
  function L(a, b) { return en() ? b : a; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function rp(n) { return (n < 0 ? '−' : '') + 'Rp ' + String(Math.round(Math.abs(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function jt(n) { var a = Math.abs(n), s = a >= 1e9 ? (a / 1e9).toFixed(1).replace('.', ',') + ' M' : a >= 1e6 ? (a / 1e6).toFixed(1).replace('.', ',') + ' jt' : a >= 1e3 ? Math.round(a / 1e3) + ' rb' : String(Math.round(a)); return (n < 0 ? '−' : '') + s; }
  function pct(n) { return (n == null || !isFinite(n)) ? '–' : (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(1).replace('.', ',') + '%'; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], MONL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function today() { return X.C.todayLocal(); }
  function mk(y, m) { var d = new Date(y, m, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function endOf(k) { var y = +k.slice(0, 4), m = +k.slice(5, 7); var d = new Date(y, m, 0); return k + '-' + ('0' + d.getDate()).slice(-2); }
  var P = function (d) { return '<svg viewBox="0 0 24 24">' + d + '</svg>'; };
  var I = {
    home: P('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'), tx: P('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'), rep: P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    aset: P('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>'), liab: P('<path d="M4 7h16v12H4z"/><path d="M8 7V5h8v2M12 11v4"/>'),
    inc: P('<path d="M12 20V6M6 12l6-6 6 6"/>'), exp: P('<path d="M12 4v14M6 12l6 6 6-6"/>'), dp: P('<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 11h5M19.5 8.5v5"/>'),
    bud: P('<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 5"/>'), evt: P('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    goal: P('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'), eb: P('<path d="M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6z"/>'),
    kat: P('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>'), set: P('<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12a7 7 0 0 0 .1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6A7 7 0 0 0 19 12z"/>'),
    plus: P('<path d="M12 5v14M5 12h14"/>'), bell: P('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'), side: P('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/>'),
    srch: P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'), col: P('<path d="M15 6l-6 6 6 6"/>'), x: P('<path d="M6 6l12 12M18 6L6 18"/>'), up: P('<path d="M7 14l5-5 5 5"/>'), dn: P('<path d="M7 10l5 5 5-5"/>'),
    shield: P('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'), drop: P('<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>'), arr: P('<path d="M5 12h14M13 6l6 6-6 6"/>')
  };
  var NAV = [
    [L('Ringkasan', 'Overview'), [['home', L('Beranda', 'Home'), I.home], ['tx', L('Transaksi', 'Transactions'), I.tx], ['rep', L('Laporan', 'Reports'), I.rep]]],
    [L('Keuangan', 'Finance'), [['aset', 'Aset', I.aset], ['liab', L('Liabilitas', 'Liabilities'), I.liab], ['inc', L('Pemasukan', 'Income'), I.inc], ['exp', L('Pengeluaran', 'Expenses'), I.exp], ['dp', L('Utang Piutang', 'Debts'), I.dp]]],
    [L('Rencana', 'Plans'), [['bud', 'Budget', I.bud], ['evt', 'Event', I.evt], ['goal', L('Dana Tujuan', 'Goals'), I.goal]]],
    [L('Alat', 'Tools'), [['eb', L('Cocokkan saldo', 'Reconcile'), I.eb], ['kat', L('Kategori', 'Categories'), I.kat], ['set', L('Pengaturan', 'Settings'), I.set]]]
  ];

  /* ---------------- data ---------------- */
  function owner() { return (X.S && X.S.owner) || 'Semua'; }
  function txOk(x) { var o = owner(); return x.Status === 'Aktif' && (o === 'Semua' || x.PemilikDompet === o); }
  function txs(jenis, k) { var S = X.S, out = []; Object.keys(S.tx).forEach(function (id) { var x = S.tx[id]; if (!txOk(x) || (jenis && x.Jenis !== jenis)) return; if (k && x.Waktu.substr(0, 7) !== k) return; out.push(x); }); return out; }
  function sum(a) { return a.reduce(function (s, x) { return s + (+x.Jumlah || 0); }, 0); }
  function data() {
    var S = X.S, t = today(), y = +t.slice(0, 4), m = +t.slice(5, 7) - 1, f = X.fObj(owner()), lines = X.getLines(), months = [];
    for (var i = 11; i >= 0; i--) {
      var k = mk(y, m - i), inc = sum(txs('Income', k)), ex = sum(txs('Expense', k)), bs = X.C.balanceSheet(lines, S.M, i === 0 ? t : endOf(k), f);
      months.push({k: k, lab: MON[+k.slice(5, 7) - 1], inc: inc, exp: ex, nw: bs.aset.total - bs.liabilitas.total, has: (inc || ex || bs.aset.total) ? 1 : 0});
    }
    var bs0 = X.C.balanceSheet(lines, S.M, t, f), bsY = X.C.balanceSheet(lines, S.M, (y - 1) + '-12-31', f);
    var nw = bs0.aset.total - bs0.liabilitas.total, nwY = (bsY.aset.total || bsY.liabilitas.total) ? bsY.aset.total - bsY.liabilitas.total : null;
    var first = months.filter(function (x) { return x.has; })[0];
    var cur = months[11], prev = months[10];
    var full3 = months.slice(8, 11), avgExp = full3.reduce(function (s, x) { return s + x.exp; }, 0) / 3;
    var kas = 0; bs0.aset.groups.forEach(function (g) { if (/^kas/i.test(g.nama)) kas += g.total; });
    var day = +t.slice(8, 10), dim = new Date(y, m + 1, 0).getDate();
    /* kategori bulan ini vs rata-rata 3 bulan */
    var cat = {}; txs('Expense', cur.k).forEach(function (x) { var c = x.Kategori || '-'; cat[c] = cat[c] || {n: c, v: 0, a: 0}; cat[c].v += +x.Jumlah || 0; });
    full3.forEach(function (mm) { txs('Expense', mm.k).forEach(function (x) { var c = x.Kategori || '-'; cat[c] = cat[c] || {n: c, v: 0, a: 0}; cat[c].a += (+x.Jumlah || 0) / 3; }); });
    var cats = Object.keys(cat).map(function (c) { return cat[c]; }).sort(function (a, b) { return b.v - a.v || b.a - a.a; }).slice(0, 7);
    var perDay = []; for (var d = 1; d <= dim; d++) perDay.push(0); txs('Expense', cur.k).forEach(function (x) { perDay[+x.Waktu.slice(8, 10) - 1] += +x.Jumlah || 0; });
    var recent = txs(null).filter(function (x) { return x.Jenis !== 'Saldo awal'; }).sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
    var groups = bs0.aset.groups.map(function (g) { return {n: g.nama, v: g.total}; }).filter(function (g) { return g.v > 0; }).sort(function (a, b) { return b.v - a.v; });
    return {t: t, y: y, m: m, day: day, dim: dim, months: months, nw: nw, nwY: nwY, firstK: first && first.k, aset: bs0.aset.total, liab: bs0.liabilitas.total, cur: cur, prev: prev, avgExp: avgExp, kas: kas, cats: cats, perDay: perDay, recent: recent, groups: groups};
  }

  /* ---------------- komponen ---------------- */
  var PAL = ['var(--dk-u)', 'var(--dk-u2)', '#3f8f7a', '#8a6bb8', '#c46b4f', '#9aa0a8', '#d08c60'];
  function spark(vals, col) {
    var w = 240, h = 42, mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), r = mx - mn || 1;
    var pts = vals.map(function (v, i) { return (i * w / (vals.length - 1)).toFixed(1) + ',' + (h - 4 - (v - mn) / r * (h - 8)).toFixed(1); });
    return '<svg class="dk-spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><polyline class="dkl" points="' + pts.join(' ') + '" fill="none" style="stroke:' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
  }
  function trend(ms) {
    var W = 760, H = 250, pl = 44, pr = 52, pb = 26, pt = 10, cw = (W - pl - pr) / ms.length, mx = 1, mxn = 1, mnn = Infinity;
    ms.forEach(function (x) { mx = Math.max(mx, x.inc, x.exp); if (x.has) { mxn = Math.max(mxn, x.nw); mnn = Math.min(mnn, x.nw); } });
    if (!isFinite(mnn)) mnn = 0;
    var sy = function (v) { return pt + (H - pb - pt) * (1 - v / mx); }, h0 = H - pb;
    var g = '', ticks = [0, .25, .5, .75, 1];
    ticks.forEach(function (q) { var v = mx * q, yy = sy(v); g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="rgba(20,22,30,.07)"/><text x="' + (pl - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10.5" fill="#7a808a">' + jt(v) + '</text>'; });
    var bw = Math.min(16, cw * .3), npts = [];
    ms.forEach(function (x, i) {
      var cx = pl + cw * i + cw / 2;
      g += '<rect class="dkb" style="animation-delay:' + (i * .04) + 's" x="' + (cx - bw - 1) + '" y="' + sy(x.inc) + '" width="' + bw + '" height="' + (h0 - sy(x.inc)) + '" rx="4" fill="#3f8f7a"><title>' + MON[+x.k.slice(5, 7) - 1] + ' · ' + L('Pemasukan ', 'Income ') + rp(x.inc) + '</title></rect>';
      g += '<rect class="dkb" style="animation-delay:' + (i * .04 + .02) + 's" x="' + (cx + 1) + '" y="' + sy(x.exp) + '" width="' + bw + '" height="' + (h0 - sy(x.exp)) + '" rx="4" fill="#c46b4f"><title>' + MON[+x.k.slice(5, 7) - 1] + ' · ' + L('Pengeluaran ', 'Expenses ') + rp(x.exp) + '</title></rect>';
      g += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#7a808a">' + x.lab + '</text>';
      if (x.has) npts.push([cx, pt + 8 + (H - pb - pt - 16) * (1 - (x.nw - mnn) / ((mxn - mnn) || 1)), x]);
    });
    if (npts.length > 1) {
      g += '<polyline class="dkl" points="' + npts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="none" style="stroke:var(--dk-u)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
      var yTop = pt + 8, yBot = H - pb - 8;
      g += '<text x="' + (W - pr + 8) + '" y="' + (yTop + 4) + '" font-size="10.5" style="fill:var(--dk-u)">' + jt(mxn) + '</text><text x="' + (W - pr + 8) + '" y="' + (yBot + 4) + '" font-size="10.5" style="fill:var(--dk-u)">' + jt(mnn) + '</text><text x="' + (W - pr + 8) + '" y="' + ((yTop + yBot) / 2 + 4) + '" font-size="9.5" fill="#7a808a">NW</text>';
      npts.forEach(function (p) { g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff" style="stroke:var(--dk-u)" stroke-width="2"><title>Net Worth ' + p[2].lab + ' · ' + rp(p[2].nw) + '</title></circle>'; });
    }
    return '<svg class="dk-chart" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg>';
  }
  function donut(items) {
    var tot = items.reduce(function (s, x) { return s + x.v; }, 0) || 1, R = 54, C = 2 * Math.PI * R, off = 0, g = '';
    items.forEach(function (x, i) { var len = x.v / tot * C; g += '<circle class="seg" cx="70" cy="70" r="' + R + '" fill="none" style="stroke:' + PAL[i % PAL.length] + ';animation-delay:' + i * .08 + 's" stroke-width="18" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"><title>' + esc(x.n) + ' · ' + rp(x.v) + '</title></circle>'; off += len; });
    return '<svg class="dk-donut" viewBox="0 0 140 140" width="150" height="150">' + g + '<text x="70" y="66" text-anchor="middle" font-size="10.5" fill="#7a808a">' + L('Total aset', 'Total assets') + '</text><text x="70" y="84" text-anchor="middle" font-size="15" font-weight="700" fill="#15181d">' + jt(tot) + '</text></svg>';
  }
  function card(cls, inner, i) { return '<section class="dk-c ' + cls + '" style="--d:' + (i || 0) * 0.05 + 's">' + inner + '</section>'; }
  function head(t, right) { return '<div class="dk-h"><h3>' + t + '</h3><span class="sp"></span>' + (right || '') + '</div>'; }
  function txIcon(x) { return x.Jenis === 'Income' ? I.inc : x.Jenis === 'Expense' ? I.exp : x.Jenis === 'Transfer' ? I.arr : I.dp; }
  function txAmt(x) { var n = +x.Jumlah || 0; return x.Jenis === 'Income' ? '<span class="in">+' + rp(n).replace('Rp', 'Rp') + '</span>' : x.Jenis === 'Expense' ? '<span class="out">−' + rp(n) + '</span>' : '<span>' + rp(n) + '</span>'; }
  function txTitle(x) { return x.Barang || x.SubKategori || x.Kategori || (x.Jenis === 'Transfer' ? x.Dompet + ' → ' + x.DompetTujuan : x.Jenis); }
  function tgl(w) { var d = new Date(w.slice(0, 10) + 'T00:00:00'); return d.getDate() + ' ' + MON[d.getMonth()] + ' · ' + w.slice(11, 16); }

  /* ---------------- Beranda ---------------- */
  function home() {
    var d = data(), cur = d.cur, prev = d.prev, net = cur.inc - cur.exp;
    var chY = d.nwY != null ? d.nw - d.nwY : null, chYp = d.nwY ? chY / Math.abs(d.nwY) * 100 : null;
    var sinceLab = d.nwY != null ? L('sejak 1 Jan ', 'since 1 Jan ') + d.y : (d.firstK ? L('sejak ', 'since ') + MON[+d.firstK.slice(5, 7) - 1] + ' ' + d.firstK.slice(0, 4) : '');
    var base = d.nwY != null ? d.nwY : (d.months.filter(function (x) { return x.has; })[0] || {}).nw, ch = base != null ? d.nw - base : null, chp = base ? ch / Math.abs(base) * 100 : null;
    var sr = prev.inc ? (prev.inc - prev.exp) / prev.inc * 100 : null, srNow = cur.inc ? net / cur.inc * 100 : null;
    var runway = d.avgExp ? d.kas / d.avgExp : null;
    var nwVals = d.months.filter(function (x) { return x.has; }).map(function (x) { return x.nw; });
    var h = '<div class="dk-grid">';
    /* KPI */
    h += wallet();
    h += card('s4 dk-kpi', '<div class="lab">' + I.arr + L('Arus kas ', 'Cash flow ') + MONL[d.m] + '</div><div class="val num ' + (net < 0 ? 'out' : 'in') + '">' + (net < 0 ? '−' : '+') + rp(Math.abs(net)).replace('Rp ', 'Rp ') + '</div><div class="meta"><span class="in">▲ ' + jt(cur.inc) + '</span><span class="out">▼ ' + jt(cur.exp) + '</span><span>' + L('hari ke-', 'day ') + d.day + '/' + d.dim + '</span></div>' + spark(d.perDay.slice(0, d.day).reduce(function (a, v) { a.push((a.length ? a[a.length - 1] : 0) + v); return a; }, []), '#c46b4f'), 1);
    h += card('s4 dk-kpi', '<div class="lab">' + I.goal + L('Tingkat tabungan ', 'Savings rate ') + MONL[(d.m + 11) % 12] + '</div><div class="val num">' + (sr == null ? '–' : sr.toFixed(1).replace('.', ',') + '%') + '</div><div class="meta"><span class="dk-pill' + (sr != null && sr < 20 ? ' neg' : '') + '">' + L('acuan ≥ 20%', 'target ≥ 20%') + '</span><span>' + L('bulan ini ', 'this month ') + (srNow == null ? L('(gaji belum masuk)', '(no income yet)') : srNow.toFixed(0) + '%') + '</span></div><div class="dk-prog"><i style="width:' + Math.max(0, Math.min(100, sr || 0)) + '%"></i></div>', 2);
    h += card('s4 dk-kpi', '<div class="lab">' + I.drop + L('Ketahanan dana tunai', 'Cash runway') + '</div><div class="val num">' + (runway == null ? '–' : runway.toFixed(1).replace('.', ',') + L(' bulan', ' months')) + '</div><div class="meta"><span>' + L('Kas & bank ', 'Cash & bank ') + jt(d.kas) + ' ÷ ' + L('rata-rata keluar ', 'avg spend ') + jt(d.avgExp) + L('/bln', '/mo') + '</span></div><div class="dk-prog"><i style="width:' + Math.min(100, (runway || 0) / 6 * 100) + '%"></i></div><div class="meta" style="margin-top:6px"><span>' + L('acuan 6 bulan', 'target 6 months') + '</span></div>', 3);
    /* tren & komposisi */
    h += card('s8', head(L('Arus kas & Net Worth · 12 bulan', 'Cash flow & net worth · 12 months'), '<div class="dk-leg"><span><i style="background:#3f8f7a"></i>' + L('Pemasukan', 'Income') + '</span><span><i style="background:#c46b4f"></i>' + L('Pengeluaran', 'Expenses') + '</span><span><i style="background:var(--dk-u);height:3px;border-radius:2px"></i>Net Worth</span></div>') + trend(d.months), 4);
    h += card('s4', head(L('Komposisi aset', 'Asset mix'), '<button class="dk-link" data-dk="go" data-v="aset">' + L('Detail', 'Details') + '</button>') + '<div style="display:flex;gap:16px;align-items:center">' + donut(d.groups) + '<div class="dk-dl" style="flex:1">' + d.groups.map(function (g, i) { return '<div><i style="background:' + PAL[i % PAL.length] + '"></i><span>' + esc(g.n) + '</span><small>' + Math.round(g.v / d.aset * 100) + '%</small></div>'; }).join('') + '</div></div><div class="dk-kv" style="margin-top:14px;grid-template-columns:1fr auto"><span>' + L('Total aset', 'Total assets') + '</span><b class="num">' + rp(d.aset) + '</b><span>' + L('Total liabilitas', 'Total liabilities') + '</span><b class="num out">' + rp(d.liab) + '</b><span>' + L('Rasio utang', 'Debt ratio') + '</span><b class="num">' + (d.aset ? (d.liab / d.aset * 100).toFixed(1).replace('.', ',') + '%' : '–') + '</b></div>', 5);
    /* kategori, kalender, pengingat */
    var mxc = Math.max.apply(null, d.cats.map(function (c) { return Math.max(c.v, c.a); }).concat([1]));
    h += card('s5', head(L('Pengeluaran per kategori', 'Spending by category'), '<small>' + L('bulan ini · ', 'this month · ') + '<span style="color:#15181d">▍</span>' + L(' rata-rata 3 bln', ' 3-mo avg') + '</small>') + d.cats.map(function (c, i) { return '<div class="dk-cat-row"><span>' + esc(c.n) + '</span><div class="tr"><i style="width:' + (c.v / mxc * 100) + '%;animation-delay:' + i * .05 + 's;background:' + (c.v > c.a * (d.day / d.dim) * 1.15 ? '#c46b4f' : 'var(--dk-u)') + '"></i><u style="left:' + (c.a / mxc * 100) + '%"></u></div><b class="num">' + rp(c.v) + '</b></div>'; }).join('') + '<div class="dk-note">' + L('Batang merah = sudah melewati laju rata-rata untuk hari ke-', 'Red bar = ahead of the usual pace for day ') + d.day + '.</div>', 6);
    var mxd = Math.max.apply(null, d.perDay.concat([1])), fd = (new Date(d.y, d.m, 1).getDay() + 6) % 7, cal = '';
    ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach(function (x) { cal += '<div class="h">' + x + '</div>'; });
    for (var i = 0; i < fd; i++) cal += '<div></div>';
    d.perDay.forEach(function (v, i) { var a = v / mxd, fut = i + 1 > d.day; cal += '<div class="d' + (i + 1 === d.day ? ' t' : '') + (fut ? ' x' : '') + '" title="' + (i + 1) + ' ' + MON[d.m] + ' · ' + rp(v) + '" style="background:' + (v ? 'color-mix(in srgb,#c46b4f ' + Math.round(12 + a * 70) + '%,transparent)' : '') + ';' + (a > .55 ? 'color:#fff' : '') + '">' + (i + 1) + '</div>'; });
    h += card('s4', head(L('Kalender pengeluaran', 'Spending calendar'), '<small>' + MONL[d.m] + ' ' + d.y + '</small>') + '<div class="dk-cal">' + cal + '</div>', 7);
    var rem = []; try { rem = X.rem.items().slice(0, 5); } catch (e) {}
    h += card('s3', head(L('Pengingat', 'Reminders'), '<button class="dk-link" data-dk="panel" data-v="rem">' + L('Semua', 'All') + '</button>') + '<div class="dk-list">' + (rem.length ? rem.map(function (r) { return '<div class="dk-li"><span class="ic" style="color:' + (r.c || 'var(--dk-u)') + '">' + I.bell + '</span><span class="t"><b>' + esc(r.n) + '</b><small>' + esc(r.s || '') + '</small></span></div>'; }).join('') : '<div class="dk-note">' + L('Tidak ada pengingat.', 'Nothing due.') + '</div>') + '</div>', 8);
    /* transaksi & rencana */
    h += card('s7', head(L('Transaksi terbaru', 'Recent transactions'), '<button class="dk-link" data-dk="go" data-v="tx">' + L('Lihat semua', 'See all') + '</button>') + txTable(d.recent.slice(0, 8), true), 9);
    h += card('s5', head(L('Rencana berjalan', 'Active plans'), '') + plans(), 10);
    return h + '</div>';
  }
  function txTable(list, compact) {
    return '<table class="dk-tbl"><thead><tr><th>' + L('Waktu', 'Time') + '</th><th>' + L('Keterangan', 'Description') + '</th><th>' + L('Kategori', 'Category') + '</th>' + (compact ? '' : '<th class="opt">' + L('Akun', 'Account') + '</th><th class="opt">' + L('Oleh', 'By') + '</th>') + '<th style="text-align:right">' + L('Jumlah', 'Amount') + '</th></tr></thead><tbody>' +
      list.map(function (x) { return '<tr class="r' + (D.sel === x.ID ? ' sel' : '') + '" data-dk="tx" data-v="' + esc(x.ID) + '"><td>' + tgl(x.Waktu) + '</td><td><b style="font-weight:600">' + esc(txTitle(x)) + '</b>' + (x.Tag ? ' <span class="tag">' + esc(x.Tag) + '</span>' : '') + '</td><td>' + esc(x.Kategori ? x.Kategori + (x.SubKategori && x.SubKategori !== x.Kategori ? ' › ' + x.SubKategori : '') : x.Jenis) + '</td>' + (compact ? '' : '<td class="opt">' + esc(x.Dompet + (x.DompetTujuan ? ' → ' + x.DompetTujuan : '')) + '</td><td class="opt">' + esc(x.DicatatOleh) + '</td>') + '<td class="n">' + txAmt(x) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function plans() {
    var h = '';
    try {
      var ev = X.e5.all().filter(function (e) { var p = X.e5.ph(e); return p === 'run' || p === 'up' || p === 'close'; }).slice(0, 2);
      ev.forEach(function (e) { var p = X.e5.ph(e), pg = 0; try { var tot = (e.pos || []).reduce(function (s, q) { return s + (+q.a || 0) + (q.items || []).reduce(function (a, it) { return a + (+it.q || 0) * (+it.h || 0); }, 0); }, 0); pg = tot; } catch (er) {}
        h += '<div class="dk-li"><span class="ic">' + I.evt + '</span><span class="t"><b>' + esc(e.nama) + '</b><small>' + ({run: L('Berjalan', 'Running'), up: L('Akan datang', 'Upcoming'), close: L('Masa tutup', 'Closing')}[p]) + ' · ' + esc(e.mulai) + (e.lokasi ? ' · ' + esc(e.lokasi) : '') + '</small></span><span class="a num">' + (pg ? jt(pg) : '') + '</span></div>'; });
    } catch (e) {}
    try {
      X.g5.all().filter(function (g) { return g.status === 'aktif'; }).slice(0, 3).forEach(function (g) { var c = X.g5.cur(g), p = g.target ? c / g.target * 100 : 0;
        h += '<div class="dk-li" style="flex-wrap:wrap"><span class="ic">' + I.goal + '</span><span class="t"><b>' + esc(g.nama) + '</b><small>' + jt(c) + ' / ' + jt(+g.target) + (g.tenggat ? ' · ' + esc(g.tenggat) : L(' · tanpa tenggat', ' · no deadline')) + '</small><div class="dk-prog"><i style="width:' + Math.min(100, p) + '%"></i></div></span><span class="a num">' + Math.round(p) + '%</span></div>'; });
    } catch (e) {}
    return '<div class="dk-list">' + (h || '<div class="dk-note">' + L('Belum ada rencana aktif.', 'No active plans.') + '</div>') + '</div>';
  }

  /* kartu karousel Beranda HP, dikembangkan untuk layar lebar: semua kartu sejajar, geser dengan panah/roda, klik = buka modul */
  function wallet() {
    try {
      var items = X.m4w.int.itemsHome().concat([X.v50.flow('inc'), X.v50.flow('exp')]), d = X.m4.int.data();
      return '<section class="dk-wal s12"><div class="dk-car" id="dkcar">' + items.map(function (c) { return X.v50.card(c, d); }).join('') + '</div>' +
        '<button class="dk-arr l" data-dk="car" data-v="-1" aria-label="Sebelumnya">' + I.col + '</button><button class="dk-arr r" data-dk="car" data-v="1" aria-label="Berikutnya">' + I.col + '</button></section>';
    } catch (e) { return ''; }
  }
  function nwPanel() {
    var f = X.fObj(owner()), bs = X.C.balanceSheet(X.getLines(), X.S.M, today(), f), row = function (g) { return '<span>' + esc(g.nama) + '</span><b class="num" style="text-align:right">' + rp(g.total) + '</b>'; };
    return '<div class="dk-pin"><div class="dk-ph"><span class="dk-ib">' + I.shield + '</span><h3>Net Worth</h3><button class="dk-ib" data-dk="close">' + I.x + '</button></div><div class="dk-big num">' + rp(bs.aset.total - bs.liabilitas.total) + '</div>' +
      '<div class="dk-kv" style="grid-template-columns:1fr auto"><b>Aset</b><b class="num" style="text-align:right">' + rp(bs.aset.total) + '</b>' + bs.aset.groups.map(row).join('') + '</div><hr style="border:0;border-top:1px solid var(--dk-line);margin:14px 0">' +
      '<div class="dk-kv" style="grid-template-columns:1fr auto"><b>' + L('Liabilitas', 'Liabilities') + '</b><b class="num out" style="text-align:right">' + rp(bs.liabilitas.total) + '</b>' + bs.liabilitas.groups.map(row).join('') + '</div><div class="dk-note">' + L('Posisi per hari ini. Klik kartu Aset/Liabilitas untuk rinciannya.', 'As of today.') + '</div></div>';
  }
  /* ---------- Pengaturan > Tampilan (wallpaper) ---------- */
  function wpKey() { return 'doit_wp_' + ((X.S.cfg && X.S.cfg.user) || ''); }
  function wpCur() { try { return X.v50.wp.get(); } catch (e) { return {t: 'cahaya'}; } }
  function prevWp(o) {
    var d = document.documentElement; window.__WPPREV = true;
    var ph = o.t === 'foto' && o.img; d.classList.toggle('gl-ph', !!ph);
    if (ph) { d.style.setProperty('--gl-img', 'url("' + o.img + '")'); d.style.setProperty('--gl-dim', ((o.dim == null ? 38 : +o.dim) / 100).toFixed(2)); d.style.setProperty('--gl-bl', (+o.blur || 0) + 'px'); }
  }
  function endPrev() { window.__WPPREV = false; if (X.gl && X.gl.wall) X.gl.wall(); }
  function setPage() {
    var o = D.wp || (D.wp = Object.assign({}, wpCur())), ph = o.t === 'foto', dim = o.dim == null ? 38 : +o.dim, bl = +o.blur || 0;
    var opt = function (t, lbl, sw) { return '<button class="dk-wpo' + ((t === 'foto') === ph ? ' on' : '') + '" data-dk="wpt" data-v="' + t + '"><span style="background:' + sw + '"></span>' + lbl + '</button>'; };
    var mix = 'radial-gradient(60% 60% at 15% 10%,#2f4f86aa,transparent 70%),radial-gradient(60% 60% at 90% 30%,#8a2443aa,transparent 70%),#f3f1f2';
    var tam = head(L('Tampilan', 'Appearance'), '<small>' + L('Tersimpan di perangkat ini · berlaku di HP & desktop', 'Saved on this device') + '</small>') +
      '<div class="dk-set"><div class="lb">' + L('Wallpaper', 'Wallpaper') + '</div><div class="dk-wps">' + opt('cahaya', L('Campuran navy-maroon', 'Navy-maroon mix'), mix) + opt('foto', L('Foto sendiri', 'Own photo'), o.img ? 'url(' + o.img + ') center/cover' : 'repeating-linear-gradient(45deg,#e6e4e2 0 8px,#f1efed 8px 16px)') + '</div>' +
      (ph ? '<div class="lb">' + L('Foto', 'Photo') + '</div><div><label class="dk-btn">' + I.plus + (o.img ? L('Ganti foto', 'Change photo') : L('Pilih foto', 'Choose photo')) + '<input type="file" accept="image/*" hidden id="dkwpf"></label>' + (o.img ? ' <button class="dk-btn" data-dk="wpdel">' + L('Hapus foto', 'Remove') + '</button>' : '') + '</div>' +
        '<div class="lb">' + L('Gelapkan', 'Darken') + ' <b id="dkwd">' + dim + '%</b></div><input type="range" min="0" max="80" value="' + dim + '" class="dk-rng" data-wp="dim">' +
        '<div class="lb">Blur <b id="dkwb">' + bl + ' px</b></div><input type="range" min="0" max="30" value="' + bl + '" class="dk-rng" data-wp="blur">' : '') +
      '<div class="lb">' + L('Huruf', 'Font') + '</div><div>Plus Jakarta Sans</div></div>' +
      '<div style="display:flex;gap:8px;margin-top:18px"><button class="dk-btn pri" data-dk="wpsave">' + L('Simpan', 'Save') + '</button><button class="dk-btn" data-dk="wpreset">' + L('Batal', 'Cancel') + '</button></div><div class="dk-note">' + L('Perubahan langsung terlihat sebagai pratinjau di latar.', 'Changes preview live in the background.') + '</div>';
    return '<div class="dk-grid">' + card('s7', tam, 0) + card('s5 dk-plan', head(L('Pengaturan lain', 'Other settings'), '') + '<ul>' + PLAN.set.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>', 1) + '</div>';
  }

  /* ---------- modul lain = tampilan HP (tema & gaya tetap) yang diatur ulang untuk layar lebar ---------- */
  var HOST = {
    tx: function () { X.setTab('transaksi'); }, aset: function () { X.setTab('dompet'); }, rep: function () { X.setTab('laporan'); },
    liab: 'l5', inc: 'f5inc', exp: 'f5exp', dp: 'dp', bud: 'bud', evt: 'e5', goal: 'g5', eb: 'eb', kat: 'kat', set: 's5'
  };
  var VIEW = {transaksi: 'tx', dompet: 'aset', laporan: 'rep', l5: 'liab', f5inc: 'inc', f5exp: 'exp', f5c: 'exp', f5s: 'exp', dp: 'dp', dpp: 'dp', bud: 'bud', b5s: 'bud', b5r: 'bud', bud0: 'bud', e5: 'evt', e5v: 'evt', e5d: 'evt', e5p: 'evt', e5r: 'evt', e5n: 'evt', e5i: 'evt', g5: 'goal', g5d: 'goal', g5n: 'goal', eb: 'eb', kat: 'kat', s5: 'set', a5a: 'aset', a5c: 'aset', ling: 'home'};
  function hosting() { return document.body.classList.contains('dk-host'); }
  function hostGo(k) {
    D.page = k; document.body.classList.add('dk-host'); syncW();
    var f = HOST[k];
    /* pindah tanpa menelusuri riwayat browser (history.go bisa keluar dari aplikasi) */
    try { var S = X.S; S.page = null; S.stack = []; if (typeof f === 'function') f(); else { S.tab = 'beranda'; X.x42.go(f); } } catch (e) {}
    window.scrollTo(0, 0); render(); setTimeout(wrap, 60);
  }
  function hostOff() { document.body.classList.remove('dk-host'); try { var S = X.S; if (S.page || S.tab !== 'beranda') { S.page = null; S.stack = []; S.tab = 'beranda'; X.render(); } } catch (e) {} }
  function syncW() { document.body.style.setProperty('--dk-sw', D.col ? '92px' : '262px'); }
  /* susun ulang isi modul: kartu hero/ringkasan/aksi di kolom kiri (menempel), daftar & rincian di kolom kanan */
  var LEFT = '.v50-hero,.a5hero,.h5top,.h5tk,.a5acts,.a5alo,.h5st,.f5note,.f5nv,.f5bp,.t5top';
  function wrap() {
    if (!root || !hosting()) return;
    var th = document.getElementById('t5h'), tr = th && th.shadowRoot; if (tr && !tr.getElementById('dksh')) { var st = document.createElement('style'); st.id = 'dksh'; st.textContent = ':host-context(body.dk-host) #t5f{left:calc(var(--dk-sw,264px) + 440px)!important;right:auto!important;width:min(560px,calc(100vw - var(--dk-sw,264px) - 640px))!important;bottom:26px!important}'; tr.appendChild(st); }
    var sh = document.querySelector('.t5sheet');
    if (sh && !sh.dataset.dko && window.MutationObserver) { sh.dataset.dko = 1; var fix = function () { if (!hosting()) return; ['width', 'left', 'right', 'top', 'bottom', 'transform', 'height'].forEach(function (p) { if (sh.style.getPropertyValue(p)) sh.style.removeProperty(p); }); }; fix(); new MutationObserver(fix).observe(sh, {attributes: true, attributeFilter: ['style']}); }
    var w = document.querySelector('#m-scr .a5, #m-scr .t5') || document.querySelector('#m-scr .x-pg-rep');
    if (!w || w.dataset.dkw) return; w.dataset.dkw = '1';
    var kids = [].slice.call(w.children), lk = kids.filter(function (k) { return k.matches(LEFT); });
    if (!lk.length) { w.classList.add('dk-one'); return; }
    var l = document.createElement('div'), r = document.createElement('div'); l.className = 'dkL'; r.className = 'dkR';
    kids.forEach(function (k) { (k.matches(LEFT) ? l : r).appendChild(k); });
    w.appendChild(l); w.appendChild(r); w.classList.add('dk-two');
  }
  function onView() {
    if (!root) return; var v = document.documentElement.getAttribute('data-view'), k = VIEW[v];
    if (v === 'beranda' && hosting()) { document.body.classList.remove('dk-host'); D.page = 'home'; render(); return; }
    if (k && hosting() && k !== D.page) { D.page = k; render(); }
    if (hosting()) setTimeout(wrap, 30);
  }
  /* ---------------- Transaksi ---------------- */
  function txPage() {
    var all = txs(null).filter(function (x) { return x.Jenis !== 'Saldo awal'; }).sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
    var tf = D.tf, q = D.q.toLowerCase();
    var list = all.filter(function (x) { return (tf === 'all' || x.Jenis === tf) && (!q || (txTitle(x) + ' ' + x.Kategori + ' ' + x.SubKategori + ' ' + x.Dompet + ' ' + x.Toko + ' ' + x.Tag).toLowerCase().indexOf(q) >= 0); }).slice(0, 120);
    var inc = sum(list.filter(function (x) { return x.Jenis === 'Income'; })), ex = sum(list.filter(function (x) { return x.Jenis === 'Expense'; }));
    var chips = [['all', L('Semua', 'All')], ['Expense', L('Pengeluaran', 'Expenses')], ['Income', L('Pemasukan', 'Income')], ['Transfer', 'Transfer'], ['Utang/Piutang', L('Utang/Piutang', 'Debts')]];
    return '<div class="dk-grid">' + card('s12', '<div class="dk-h"><div class="dk-chips">' + chips.map(function (c) { return '<button class="dk-chip' + (tf === c[0] ? ' on' : '') + '" data-dk="tf" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div><span class="sp"></span><small>' + list.length + L(' transaksi · ', ' entries · ') + '<span class="in">+' + jt(inc) + '</span> · <span class="out">−' + jt(ex) + '</span></small></div>' + txTable(list, false) + '<div class="dk-note">' + L('Klik baris untuk membuka detail di panel samping, tanpa meninggalkan daftar.', 'Click a row to open its details in the side panel.') + '</div>', 0) + '</div>';
  }

  /* ---------------- halaman yang belum dirancang ---------------- */
  var PLAN = {
    rep: [L('Laba Rugi, Neraca, Arus Kas format resmi selebar layar, dengan kolom bulan berdampingan', 'Full-width statements'), L('Pilih periode & pemilik di bilah atas, ekspor PDF/Excel', 'Period & owner filters, export'), L('Klik angka = rincian transaksi di panel samping', 'Click a figure to see its entries in the side panel')],
    aset: [L('Tabel akun per kelompok dengan saldo, perubahan bulan ini, dan grafik kecil', 'Accounts table with trend'), L('Tren nilai aset 12 bulan & komposisi', '12-month trend & mix'), L('Klik akun = mutasi akun di panel samping', 'Click an account to see its ledger')],
    liab: [L('Daftar utang per jangka + jadwal pelunasan', 'Debts by term with schedule'), L('Rasio utang/aset & cicilan/pendapatan dengan ambang peringatan', 'Debt ratios with thresholds')],
    inc: [L('Pivot kategori × bulan (12 bulan) dengan total dan rata-rata', 'Category × month pivot'), L('Sumber pemasukan & pertumbuhan', 'Income sources & growth')],
    exp: [L('Pivot kategori × bulan, toko & barang terbanyak, pengeluaran tetap vs tidak tetap', 'Category × month pivot, top stores, fixed vs variable'), L('Proyeksi akhir bulan dengan rincian tagihan tetap', 'Month-end projection with fixed bills')],
    dp: [L('Tabel pihak (piutang & utang) dengan umur dan jatuh tempo', 'Parties table with ageing'), L('Kuitansi & riwayat pihak di panel samping', 'Receipts & history in the side panel')],
    bud: [L('Tabel rencana vs realisasi per pos, dikelompokkan per kategori', 'Plan vs actual table'), L('Penyusunan di panel samping sambil melihat bulan lalu', 'Build next month beside last month')],
    evt: [L('Kalender + daftar tiket di kiri, halaman event lengkap di kanan', 'Calendar + tickets left, event detail right'), L('Agenda per hari dalam bentuk linimasa lebar', 'Wide agenda timeline')],
    goal: [L('Kartu tujuan berdampingan + grafik jalur rencana vs realisasi', 'Goals side by side with path chart'), L('Simulasi setoran langsung di panel samping', 'Contribution simulator in side panel')],
    eb: [L('Tabel semua akun: saldo aplikasi vs saldo asli, selisih, terakhir dicocokkan', 'Reconcile table')],
    kat: [L('Pohon kategori › subkategori dengan jumlah transaksi & total setahun', 'Category tree with usage')],
    set: [L('Pengaturan dua kolom: daftar grup di kiri, isi di kanan', 'Two-column settings'), L('Termasuk pilihan gaya kaca, huruf, dan ikon', 'Includes glass style, font and icon options')]
  };
  function planPage(k) {
    var t = navName(k);
    return '<div class="dk-grid">' + card('s8 dk-plan', head(L('Rancangan layar lebar: ', 'Wide layout: ') + esc(t), '') + '<div style="color:var(--dk-mut);font-size:13.5px">' + L('Halaman ini akan dirancang ulang untuk laptop & monitor (bukan tampilan HP). Rencana isinya:', 'This page will be redesigned for wide screens. Planned:') + '</div><ul>' + (PLAN[k] || []).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul><div class="dk-note">' + L('Mockup tahap ini: kerangka, Beranda, Transaksi, dan panel samping.', 'This stage: frame, Home, Transactions and side panel.') + '</div>', 0) + '</div>';
  }

  /* ---------------- panel samping ---------------- */
  function panel() {
    if (!D.panel) return '';
    if (D.panel === 'nw') return nwPanel();
    if (D.panel === 'tx') {
      var x = X.S.tx[D.sel]; if (!x) return '';
      var rows = [[L('Tanggal', 'Date'), tgl(x.Waktu)], [L('Jenis', 'Type'), x.Jenis], [L('Kategori', 'Category'), (x.Kategori || '–') + (x.SubKategori && x.SubKategori !== x.Kategori ? ' › ' + x.SubKategori : '')], [L('Akun', 'Account'), x.Dompet + (x.DompetTujuan ? ' → ' + x.DompetTujuan : '')], [L('Barang', 'Item'), x.Barang || '–'], [L('Toko', 'Store'), x.Toko || '–'], ['Tag', x.Tag || '–'], [L('Pemilik akun', 'Account owner'), x.PemilikDompet], [L('Dicatat oleh', 'Recorded by'), x.DicatatOleh]];
      return '<div class="dk-pin"><div class="dk-ph"><span class="dk-ib">' + txIcon(x) + '</span><h3>' + esc(txTitle(x)) + '</h3><button class="dk-ib" data-dk="close" aria-label="Tutup">' + I.x + '</button></div><div class="dk-big num">' + txAmt(x) + '</div><div class="dk-kv">' + rows.map(function (r) { return '<span>' + r[0] + '</span><b style="font-weight:550">' + esc(r[1]) + '</b>'; }).join('') + '</div><div style="display:flex;gap:8px;margin-top:20px"><button class="dk-btn pri" data-dk="catat">' + I.plus + L('Catat serupa', 'Log similar') + '</button><button class="dk-btn" data-dk="close">' + L('Tutup', 'Close') + '</button></div><div class="dk-note">' + L('Panel samping tetap terbuka saat kamu berpindah halaman di kiri.', 'The side panel stays open while you browse on the left.') + '</div></div>';
    }
    var rem = []; try { rem = X.rem.items(); } catch (e) {}
    var act = ((X.S && X.S.act) || []).slice(-8).reverse();
    var tab = D.ptab || 'rem';
    return '<div class="dk-pin"><div class="dk-ph"><h3>' + L('Panel samping', 'Side panel') + '</h3><button class="dk-ib" data-dk="close">' + I.x + '</button></div><div class="dk-ptabs"><button class="' + (tab === 'rem' ? 'on' : '') + '" data-dk="ptab" data-v="rem">' + L('Pengingat', 'Reminders') + ' · ' + rem.length + '</button><button class="' + (tab === 'act' ? 'on' : '') + '" data-dk="ptab" data-v="act">' + L('Kabar pasangan', 'Partner') + '</button></div><div class="dk-list">' +
      (tab === 'rem' ? rem.map(function (r) { return '<div class="dk-li"><span class="ic" style="color:' + (r.c || 'var(--dk-u)') + '">' + I.bell + '</span><span class="t"><b>' + esc(r.n) + '</b><small>' + esc(r.s || '') + '</small></span></div>'; }).join('') :
        (act.length ? act.map(function (a) { return '<div class="dk-li"><span class="ic">' + I.tx + '</span><span class="t"><b>' + esc(a.Ringkas || a.TransaksiID) + '</b><small>' + esc(a.Oleh) + ' · ' + esc(a.Aksi) + ' · ' + esc(String(a.Waktu).slice(0, 16).replace('T', ' ')) + '</small></span></div>'; }).join('') : '<div class="dk-note">' + L('Belum ada kabar.', 'No updates.') + '</div>')) + '</div></div>';
  }

  /* ---------------- kerangka ---------------- */
  function navName(k) { var n = k; NAV.forEach(function (s) { s[1].forEach(function (i) { if (i[0] === k) n = i[1]; }); }); return n; }
  function clock() { var d = new Date(), H = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']; return '<b class="num">' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2) + '</b>' + H[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function shell() {
    var rc = 0; try { rc = X.rem.items().length; } catch (e) {}
    var users = (X.S.M && X.S.M.users) || [], o = owner();
    var side = '<aside class="dk-side"><div class="dk-brand"><img src="icon-192.png" alt=""><div><b>Do it</b><small>Financial</small></div></div>' +
      NAV.map(function (s) { return '<div class="dk-sec">' + s[0] + '</div>' + s[1].map(function (i) { return '<button class="dk-nav' + (D.page === i[0] ? ' on' : '') + '" data-dk="go" data-v="' + i[0] + '" title="' + esc(i[1]) + '">' + i[2] + '<span>' + esc(i[1]) + '</span>' + (i[0] === 'home' && rc ? '<i class="bd">' + rc + '</i>' : '') + '</button>'; }).join(''); }).join('') +
      '<div class="grow"></div><button class="dk-colb" data-dk="col">' + I.col + '<span>' + L('Ciutkan menu', 'Collapse') + '</span></button></aside>';
    var sub = D.page === 'home' ? L('Ringkasan keuangan ', 'Overview · ') + (o === 'Semua' ? ((X.S.M && X.S.M.users) || []).slice(0, 2).reverse().join(' & ') : o) : D.page === 'tx' ? L('Semua transaksi, bisa dicari & difilter', 'All entries') : D.page === 'set' ? L('Tampilan & wallpaper', 'Appearance & wallpaper') : L('Rancangan layar lebar', 'Wide layout');
    var top = '<div class="dk-top">' + (hosting() ? '<div class="dk-crumb">' + esc(navName(D.page)) + '</div>' : '<div><h1>' + esc(navName(D.page)) + '</h1><div class="sub">' + esc(sub) + '</div></div>') + '<!--x--><div style="display:none"><h1>' + esc(navName(D.page)) + '</h1><div class="sub">' + esc(sub) + '</div></div><span class="sp"></span><label class="dk-search">' + I.srch + '<input id="dkq" placeholder="' + L('Cari transaksi, kategori, toko…', 'Search…') + '" value="' + esc(D.q) + '"><kbd>Ctrl K</kbd></label>' + bersBtn() + eyeBtn() + '<button class="dk-ib" data-dk="panel" data-v="rem" title="' + L('Pengingat', 'Reminders') + '">' + I.bell + (rc ? '<i class="bd">' + rc + '</i>' : '') + '</button>' + prof() + '</div>';
    var body = hosting() ? '' : D.page === 'home' ? home() : D.page === 'tx' ? txPage() : D.page === 'set' ? setPage() : planPage(D.page);
    return side + '<button class="dk-fab" data-dk="catat">' + I.plus + L('Catat', 'Log') + '<kbd>N</kbd></button><div class="dk-main"><div class="dk-scroll" id="dkscr">' + top + body + '</div><aside class="dk-panel">' + panel() + '</aside></div>';
  }

  var UC = {Mukijo: '#1B2A4A', Manjiro: '#6F1D4A'};
  function av(u) { return '<span class="dk-av" style="background:' + (UC[u] || '#3B4A5E') + '">' + esc(String(u).slice(0, 2)) + '</span>'; }
  var SVU = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16.5 14c2.6.1 4.5 1.8 4.5 4.5"/></svg>';
  function hidOn() { try { return localStorage.getItem('doit_hide') === '1'; } catch (e) { return false; } }
  function bersBtn() { var sh = owner() === 'Semua'; return '<button type="button" class="dk-ib mk-dk" data-dk="bers" aria-pressed="' + sh + '" aria-label="' + (sh ? 'Data bersama. Klik untuk data pribadi' : 'Data pribadi. Klik untuk data bersama') + '" title="' + (sh ? 'Data bersama' : 'Data pribadi') + '">' + SVU + '</button>'; }
  function eyeBtn() { var h = hidOn(); return '<button type="button" class="dk-ib mk-dk" data-m="eye" aria-pressed="' + h + '" aria-label="' + (h ? 'Nominal disembunyikan. Klik untuk menampilkan' : 'Nominal tampil. Klik untuk menyembunyikan') + '" title="' + (h ? 'Tampilkan nominal' : 'Sembunyikan nominal') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' + (h ? '<path d="M4 4l16 16"/>' : '') + '</svg></button>'; }
  function prof() {
    var o = owner(), me = (X.S.cfg && X.S.cfg.user) || '';
    var pop = D.pop ? '<div class="dk-pop"><button class="it" data-dk="go" data-v="set">' + I.set + L('Pengaturan akun', 'Account settings') + '</button><button class="it" data-x="ganti">' + L('Ganti akun', 'Switch account') + '</button><hr><div class="lbl">' + L('Masuk sebagai ', 'Signed in as ') + esc(me) + '</div></div>' : '';
    return '<div class="dk-prof"><button class="dk-pb" data-dk="prof"><span class="dk-avs">' + av(me) + '</span><span class="nm"><b>' + esc(me) + '</b><small>' + (o === 'Semua' ? L('Data bersama', 'Shared data') : L('Data pribadi', 'Personal data')) + ' ▾</small></span></button>' + pop + '</div>';
  }

  var root = null, last = '';
  function render() {
    if (!want() || !X.S || !X.S.cfg || !X.S.master) { if (root) { root.remove(); root = null; document.body.classList.remove('dk', 'dk-host'); } return; }
    if (!root) { root = document.createElement('div'); root.id = 'dk'; document.body.appendChild(root); document.body.classList.add('dk'); }
    var sc = document.getElementById('dkscr'), y = sc ? sc.scrollTop : 0, f = document.activeElement && document.activeElement.id === 'dkq';
    root.className = (D.col ? 'col ' : '') + (D.panel && !hosting() ? 'split' : '') + (hosting() ? ' host' : '');
    root.innerHTML = shell();
    var s2 = document.getElementById('dkscr'); if (s2) s2.scrollTop = y;
    if (f) { var q = document.getElementById('dkq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    countUp();
  }
  function countUp() {
    root.querySelectorAll('[data-cnt]').forEach(function (el) {
      var tgt = +el.dataset.cnt, k = 'c' + tgt; if (countUp[k]) return; countUp[k] = 1; var t0 = performance.now();
      (function st(t) { var u = Math.min(1, (t - t0) / 1000), e = 1 - Math.pow(1 - u, 4); el.textContent = rp(tgt * e); if (u < 1) requestAnimationFrame(st); })(t0);
    });
  }
  var rt = 0; function later() { clearTimeout(rt); rt = setTimeout(render, 120); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('#dk [data-dk]');
    if (D.pop && !(ev.target.closest && ev.target.closest('.dk-prof'))) { D.pop = false; if (!b) { render(); return; } }
    if (!b) return;
    var a = b.dataset.dk, v = b.dataset.v;
    if (a === 'go' && v !== 'home' && HOST[v]) { if (D.page === 'set' && D.wp) { D.wp = null; endPrev(); } D.pop = false; hostGo(v); return; }
    if (a === 'go') { if (D.page === 'set' && v !== 'set' && D.wp) { D.wp = null; endPrev(); } if (hosting()) hostOff(); D.page = v; D.pop = false; if (D.panel === 'tx' && v !== 'tx' && v !== 'home') {} render(); var s = document.getElementById('dkscr'); if (s) s.scrollTop = 0; }
    else if (a === 'tx') { D.sel = v; D.panel = 'tx'; render(); }
    else if (a === 'panel') { D.panel = D.panel && D.panel !== 'tx' ? null : 'rem'; D.ptab = 'rem'; render(); }
    else if (a === 'ptab') { D.ptab = v; render(); }
    else if (a === 'close') { D.panel = null; D.sel = null; render(); }
    else if (a === 'col') { D.col = !D.col; syncW(); render(); }
    else if (a === 'tf') { D.tf = v; render(); }
    else if (a === 'bers') { var me0 = X.S.cfg && X.S.cfg.user; X.S.owner = owner() === 'Semua' ? me0 : 'Semua'; if (X.render) X.render(); render(); }
    else if (a === 'who') { X.S.owner = v; D.pop = false; if (X.render) X.render(); render(); }
    else if (a === 'prof') { D.pop = !D.pop; render(); }
    else if (a === 'car') { var c = document.getElementById('dkcar'); if (c) c.scrollBy({left: +v * c.clientWidth * .7, behavior: 'smooth'}); }
    else if (a === 'wpt') { D.wp.t = v; prevWp(D.wp); if (v === 'foto' && !D.wp.img) { render(); var fi = document.getElementById('dkwpf'); if (fi) fi.click(); return; } render(); }
    else if (a === 'wpdel') { D.wp = {t: 'cahaya'}; prevWp(D.wp); render(); }
    else if (a === 'wpsave') { var o = D.wp.t === 'foto' && D.wp.img ? {t: 'foto', img: D.wp.img, dim: D.wp.dim == null ? 38 : +D.wp.dim, blur: +D.wp.blur || 0} : {t: 'cahaya'}; try { localStorage.setItem(wpKey(), JSON.stringify(o)); } catch (e) { if (X.toast) X.toast(L('Foto terlalu besar untuk disimpan', 'Photo too large')); } D.wp = null; try { X.v50.wp.apply(); } catch (e) {} endPrev(); if (X.toast) X.toast(L('Wallpaper disimpan', 'Wallpaper saved')); render(); }
    else if (a === 'wpreset') { D.wp = null; endPrev(); render(); }
    else if (a === 'catat') { var x = D.panel === 'tx' && X.S.tx[D.sel]; if (X.m5c) X.m5c.open(x && b.closest('.dk-pin') ? {jenis: x.Jenis, kode: x.KodeAkun} : {}); }
  });
  document.addEventListener('input', function (ev) {
    var k = ev.target.dataset && ev.target.dataset.wp; if (k && D.wp) { D.wp[k] = +ev.target.value; prevWp(D.wp); var sp = document.getElementById(k === 'dim' ? 'dkwd' : 'dkwb'); if (sp) sp.textContent = ev.target.value + (k === 'dim' ? '%' : ' px'); return; } if (ev.target.id === 'dkq') { D.q = ev.target.value; if (D.page !== 'tx') D.page = 'tx'; later(); } });
  document.addEventListener('keydown', function (ev) {
    if (!root) return; var tg = ev.target.tagName;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); var q = document.getElementById('dkq'); if (q) q.focus(); }
    else if (ev.key === 'Escape' && D.panel) { D.panel = null; render(); }
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.id !== 'dkwpf' || !ev.target.files || !ev.target.files[0]) return;
    var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { var mx = 1920, k = Math.min(1, mx / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      D.wp = Object.assign(D.wp || {}, {t: 'foto', img: c.toDataURL('image/jpeg', .82)}); if (D.wp.dim == null) D.wp.dim = 38; if (D.wp.blur == null) D.wp.blur = 8; prevWp(D.wp); render(); }; im.src = fr.result; }; fr.readAsDataURL(ev.target.files[0]);
  });
  /* klik kartu karousel di desktop: buka modul desktop, bukan halaman HP */
  window.addEventListener('click', function (ev) {
    var cd = root && ev.target.closest && ev.target.closest('#dk .v50-cd'); if (!cd) return;
    ev.stopImmediatePropagation(); ev.preventDefault();
    var id = cd.getAttribute('data-v50'); if (id === 'nw') { D.panel = 'nw'; render(); } else { var k = {aset: 'aset', liab: 'liab', inc: 'inc', exp: 'exp'}[id]; if (k) hostGo(k); }
  }, true);
  setInterval(function () { var c = document.getElementById('dkclk'); if (c) c.innerHTML = clock(); }, 1000);
  window.addEventListener('resize', later);
  function boot() {
    var app = document.getElementById('app');
    if (app && window.MutationObserver) {
      new MutationObserver(function () { if (want() && !hosting()) later(); if (hosting()) setTimeout(wrap, 20); }).observe(app, {childList: true});
      new MutationObserver(function () { if (hosting()) setTimeout(wrap, 20); }).observe(app, {childList: true, subtree: true});
      new MutationObserver(onView).observe(document.documentElement, {attributes: true, attributeFilter: ['data-view']});
    }
    /* bilah atas: transparan di puncak, jadi pil kaca melayang saat digulir */
    function sc() { var t = root && root.querySelector('.dk-top'), sc = document.getElementById('dkscr'), y = hosting() ? window.scrollY : (sc ? sc.scrollTop : 0); if (t) t.classList.toggle('sc', y > 8); }
    window.addEventListener('scroll', sc, {passive: true}); document.addEventListener('scroll', function (e) { if (e.target && e.target.id === 'dkscr') sc(); }, true);
    syncW(); later();
  }
  X.dk = {render: render, state: D, set: function (v) { try { localStorage.setItem('doit_dk', v ? '1' : '0'); } catch (e) {} render(); }};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
