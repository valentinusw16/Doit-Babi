/* Do it G4: Rencana (Budget, Event, Dana Tujuan) dan Neraca. Lapisan tampilan di atas modul asli, versi 6.0.0. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.m42 || !X.plan) return;
  var S = X.S, C = X.C, esc = X.esc, M = X.m4.state, I = X.m4.int, IC = I.IC;
  var MASK = 'Rp \u2022\u2022\u2022\u2022\u2022\u2022';
  var G = {tab: 'budget', open: {}, lap: false};

  function hide() { return !!(M && M.hide); }
  function nf(n) { return C.fmtNum(Math.round(Math.abs(+n || 0))); }
  function rp(n) { return hide() ? MASK : 'Rp ' + nf(n); }
  function isM() { return /manjiro/i.test((S.cfg && S.cfg.user) || ''); }
  function dn(s) { return X.dn ? X.dn(s) : s; }
  function pct(p) { return Math.round((+p || 0) * 100); }
  var SV = function (p, w) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (w ? ' stroke-width="' + w + '"' : '') + '>' + p + '</svg>'; };
  var IX = {
    ch: SV('<path d="M9 6l6 6-6 6"/>'), dn: SV('<path d="M6 9l6 6 6-6"/>'), pl: SV('<path d="M12 5v14M5 12h14"/>'),
    gr: SV('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    flag: SV('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    sc: SV('<path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0L5 8zM19 8l-2.5 6a3 3 0 0 0 5 0L19 8z"/>'),
    bal: SV('<path d="M12 3v18M8 7l4-4 4 4"/><path d="M4 21h16" opacity=".0"/>'),
    cm: SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    mv: SV('<path d="M7 7h12l-3-3M17 17H5l3 3"/>'), ed: SV('<path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/>'), xx: SV('<path d="M6 6l12 12M18 6L6 18"/>'), inf: SV('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>')
  };

  /* ---------- bagian bersama ---------- */
  function seg() {
    var T = [['budget', 'Budget'], ['event', 'Event'], ['goal', 'Dana Tujuan']];
    return '<div class="g4-sg" role="tablist" aria-label="Rencana">' + T.map(function (t) {
      return '<button role="tab" aria-selected="' + (G.tab === t[0]) + '" class="' + (G.tab === t[0] ? 'on' : '') + '" data-g4="tab" data-v="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
  }
  function bar(p, st) { var w = Math.max(0, Math.min(1, p)) * 100; return '<span class="g4-bar ' + (st || '') + '"><i style="width:' + w.toFixed(1) + '%"></i></span>'; }
  function stOf(p) { return p > 1 ? 'bad' : p >= 0.8 ? 'warn' : 'ok'; }
  var STL = {ok: 'Aman', warn: 'Mendekati batas', bad: 'Melewati batas'};
  function sec(title, link, body, cls) {
    return '<section class="g4-s g4-rv ' + (cls || '') + '"><div class="g4-h"><h2>' + title + '</h2>' + (link || '') + '</div>' + body + '</section>';
  }
  function lk(label, attrs) { return '<button class="g4-lk" ' + attrs + '>' + label + IX.ch + '</button>'; }
  function addb(label, attrs) { return '<button class="g4-add" ' + attrs + '>' + IX.pl + '<span>' + label + '</span></button>'; }
  function empty(t, s, btn) { return '<div class="g4-c g4-em"><b>' + t + '</b><p>' + s + '</p>' + (btn || '') + '</div>'; }

  /* ---------- Budget (data modul Budget 5: kategori, subkategori, pos) ---------- */
  var B5 = X.b5;
  var MON = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  G.bk = 'out'; G.bn = {c: null, s: null, auto: false, luar: false};
  function bOwner() { return (S.owner && S.owner !== 'Semua') ? S.owner : S.cfg.user; }
  /* Budget sementara dibuat ulang dengan id baru setiap dipanggil; di sini disimpan agar id baris stabil selama isinya sama. */
  var TMPC = {}, TMPN = 0;
  function tmpStable(o, k, D) {
    var sig = D.lines.map(function (l) { return [l.k, l.g, l.cat, l.kode, l.a, l.m, l.acct, l.d, l.w, l.rev].join('~'); }).join('|') + '#' + JSON.stringify(D.links || {}).length, c = TMPC[o + '|' + k];
    if (c && c.sig === sig) return c.d;
    var x = Object.assign({}, D, {t: Date.now() * 1000 + (++TMPN)}); TMPC[o + '|' + k] = {sig: sig, d: x}; return x;
  }
  function bData() {
    var now = C.todayLocal(), k = now.substr(0, 7), o = bOwner(), E = B5 && B5.eff(o, k), D = E && E.d;
    if (!D) return {none: true, k: k, now: now, o: o};
    if (E.st !== 'aktif') D = E.d = tmpStable(o, k, D);
    var Q = B5.calc(D, k), L = D.lines.slice();
    return {E: E, D: D, Q: Q, k: k, now: now, o: o, L: L};
  }
  function subName(l) { var q = l.kode && S.M.katByKode[l.kode]; return q ? dn(q.SubKategori) : ''; }
  function catName(l) { return dn(l.g || l.cat || 'Lainnya'); }
  function lab(t) { t = String(t || ''); return t.charAt(0) + t.slice(1).toLowerCase(); }
  function cls(c) { return c === 'l' ? 'bad' : c === 'w' ? 'warn' : c === 'g' ? 'ok' : 'nu'; }
  function chip(l, d) { var r = B5.lst(l, d.Q); return '<span class="g4-ch ' + cls(r[0]) + '">' + lab(r[1]) + '</span>'; }
  function agg(lines, d) {
    var p = 0, u = 0; lines.forEach(function (l) { p += B5.pagu(l, d.k); u += d.Q.R[l.id].used; });
    return {p: p, u: u, n: lines.length, pc: p ? u / p : (u ? 2 : 0)};
  }
  function groupBy(lines, fn) { var o = {}, ord = []; lines.forEach(function (l) { var key = fn(l); if (!o[key]) { o[key] = []; ord.push(key); } o[key].push(l); }); return ord.map(function (k) { return {k: k, ls: o[k]}; }); }
  function unbOf(d, kind) { return (kind === 'in' ? d.Q.unbI : d.Q.unb) || []; }
  function unbSum(arr) { return arr.reduce(function (a, x) { return a + (+x.Jumlah || 0); }, 0); }
  function rowCat(name, a, attrs, inc) {
    var s2 = inc ? '' : stOf(a.pc), rest = a.p - a.u;
    return '<button class="g4-row" ' + attrs + '><span class="g4-r1"><b>' + esc(name) + '</b><em class="' + (!inc && rest < 0 ? 'out' : '') + '">' + (inc ? 'Diterima ' + rp(a.u) : rest < 0 ? 'Lebih ' + rp(-rest) : 'Sisa ' + rp(rest)) + '</em></span>' +
      '<span class="g4-r2"><span>' + (inc ? 'dari ' : rp(a.u) + ' dari ') + rp(a.p) + ' \u00B7 ' + a.n + ' pos</span><span>' + (inc ? '' : (s2 === 'ok' ? '' : STL[s2] + ' \u00B7 ') + pct(a.pc) + '%') + '</span></span>' + (inc ? bar(a.p ? a.u / a.p : 0, '') : bar(a.pc, s2)) + '</button>';
  }
  function rowPos(l, d, inc) {
    var Q = d.Q, p = B5.pagu(l, d.k), u = Q.R[l.id].used, id = esc(l.id), at = 'data-b5="line" data-v="' + id + '"', nm = esc(dn(l.n));
    if (l.m === 't') {
      var wk = +l.w > 0, when = wk ? 'tiap pekan' : (+l.d >= 99 ? 'akhir bulan' : 'tgl ' + (+l.d || 1));
      return '<button class="g4-row" ' + at + '><span class="g4-r1"><b>' + nm + '</b>' + chip(l, d) + '</span><span class="g4-r2"><span>' + rp(p) + ' \u00B7 ' + when + '</span>' + (u ? '<span>' + (inc ? 'Diterima ' : 'Terbayar ') + rp(u) + '</span>' : '<span></span>') + '</span></button>';
    }
    if (l.m === 'pot') return '<button class="g4-row" ' + at + '><span class="g4-r1"><b>' + nm + '</b>' + chip(l, d) + '</span><span class="g4-r2"><span>Perkiraan ' + rp(p) + '</span><span>' + (u ? 'Cair ' + rp(u) : 'Belum cair') + '</span></span></button>';
    var s2 = stOf(p ? u / p : (u ? 2 : 0)), rest = p - u, pc = p ? u / p : (u ? 2 : 0);
    return '<button class="g4-row" ' + at + '><span class="g4-r1"><b>' + nm + '</b><em class="' + (rest < 0 ? 'out' : '') + '">' + (rest < 0 ? 'Lebih ' + rp(-rest) : 'Sisa ' + rp(rest)) + '</em></span><span class="g4-r2"><span>' + rp(u) + ' dari ' + rp(p) + (l.m === 'r' ? ' \u00B7 ' + (l.items || []).length + ' item' : '') + '</span><span>' + (s2 === 'ok' ? '' : STL[s2] + ' \u00B7 ') + pct(pc) + '%</span></span>' + bar(pc, s2) + '</button>';
  }
  function rowTx(x) {
    return '<div class="g4-row g4-tx"><span class="g4-r1"><b>' + esc(x.Barang || x.Kategori || 'Transaksi') + '</b><em>' + rp(x.Jumlah) + '</em></span><span class="g4-r2"><span>' + esc(C.fmtTgl(String(x.Waktu).substr(0, 10))) + ' \u00B7 ' + esc(dn(x.Kategori || '')) + '</span><span></span></span></div>';
  }
  function posList(lines, d, inc, extra) {
    var t = lines.filter(function (l) { return l.m === 't'; }), q = lines.filter(function (l) { return l.m !== 't'; }), h = '';
    var qT = inc ? 'Potensi' : 'Perkiraan';
    if (t.length) h += sec('Terjadwal', '', '<div class="g4-c g4-rows">' + t.map(function (l) { return rowPos(l, d, inc); }).join('') + '</div>');
    if (q.length) h += sec(qT, '', '<div class="g4-c g4-rows">' + q.map(function (l) { return rowPos(l, d, inc); }).join('') + '</div>');
    if (extra && extra.length) h += sec('Di luar budget', '<span class="g4-ht">' + rp(unbSum(extra)) + '</span>', '<div class="g4-c g4-rows">' + extra.map(rowTx).join('') + '</div>');
    if (!t.length && !q.length && !(extra && extra.length)) h += empty('Belum ada pos', 'Tambahkan pos lewat Susun budget.', '');
    return h;
  }
  function actions(kind, d) {
    var b = function (ic, t, at) { return '<button class="g4-ac" ' + at + '>' + ic + '<span>' + t + '</span></button>'; };
    var ad = b(IX.mv, 'Atur dana', 'data-b5="pd"'), su = b(IX.ed, 'Susun', 'data-b5="sus"');
    var lp = b(IX.sc, 'Laporan', 'data-g4="lap"');
    return '<div class="g4-acs g4-rv">' + (kind === 'sav' ? su : ad + su) + lp + '</div>';
  }
  function bHero(kind, d) { return bHero0(kind, d) + kseg(d); }
  function bHero0(kind, d) {
    var T = d.Q.T, now = d.now, y = +now.substr(0, 4), m = +now.substr(5, 2), dd = +now.substr(8, 2), days = new Date(y, m, 0).getDate(), left = days - dd + 1, mn = MON[m - 1];
    var who = d.o !== S.cfg.user ? ' \u00B7 ' + esc(d.o) : '', tmp = d.E.st === 'tmp' ? '<span class="g4-st warn"><i></i>Sementara</span>' : '';
    var top = function (lbl, st) { return '<div class="g4-hm"><span>' + lbl + ' ' + mn + who + '</span>' + (st || tmp) + '</div>'; };
    if (kind === 'in') {
      var all = T.inPasti + T.inPot, got = T.inGot + T.potCair;
      return '<div class="g4-c g4-hero g4-rv">' + top('Diterima') + '<b class="g4-big">' + rp(got) + '</b><div class="g4-pb">' + bar(all ? got / all : 0, '') + '</div><div class="g4-hl"><span>dari ' + rp(all) + ' direncanakan</span><b>' + pct(all ? got / all : 0) + '%</b></div>' + (T.tdAvail > 0 ? '<div class="g4-hs">Siap dialokasikan ' + rp(T.tdAvail) + '</div>' : '') + '</div>';
    }
    if (kind === 'sav') return '<div class="g4-c g4-hero g4-rv">' + top('Ditabung') + '<b class="g4-big">' + rp(T.uSav) + '</b><div class="g4-pb">' + bar(T.pSav ? T.uSav / T.pSav : 0, '') + '</div><div class="g4-hl"><span>dari ' + rp(T.pSav) + ' direncanakan</span><b>' + pct(T.pSav ? T.uSav / T.pSav : 0) + '%</b></div></div>';
    var p = T.pOut ? T.uOut / T.pOut : 0, st = stOf(p), sisa = T.pOut - T.uOut, per = sisa > 0 ? sisa / left : 0, pace = dd / days;
    return '<div class="g4-c g4-hero g4-rv">' + top('Sisa budget', '<span class="g4-st ' + st + '"><i></i>' + STL[st] + '</span>' + tmp) + '<b class="g4-big' + (sisa < 0 ? ' out' : '') + '">' + (sisa < 0 ? '\u2212' : '') + rp(sisa) + '</b>' +
      '<div class="g4-pb">' + bar(p, st) + '<span class="g4-pace" style="left:' + (pace * 100).toFixed(1) + '%" aria-hidden="true"></span></div>' +
      '<div class="g4-hl"><span>Terpakai ' + rp(T.uOut) + ' dari ' + rp(T.pOut) + '</span><b>' + pct(p) + '%</b></div>' +
      '<div class="g4-hs">' + (sisa > 0 ? 'Boleh ' + rp(per) + ' per hari, ' + left + ' hari lagi' : 'Sisa budget habis') + '</div></div>';
  }
  function kseg(d) {
    var T = [['out', 'Pengeluaran'], ['in', 'Pemasukan'], ['sav', 'Tabungan']], Q = d && d.Q && d.Q.T;
    function note(k) {
      if (!Q) return '';
      if (k === 'out') { var p = Q.pOut ? Q.uOut / Q.pOut : 0; return p > 1 ? ['bad', 'melewati budget'] : p >= 0.8 ? ['warn', 'hampir habis'] : ''; }
      if (k === 'in') return Q.tdAvail > 0 ? ['info', 'ada dana siap dialokasikan'] : '';
      return '';
    }
    return '<div class="g4-ks sep" role="tablist" aria-label="Jenis pos">' + T.map(function (t) { var n = note(t[0]); return '<button role="tab" aria-selected="' + (G.bk === t[0]) + '" class="' + (G.bk === t[0] ? 'on' : '') + '" data-g4="bk" data-v="' + t[0] + '"' + (n ? ' aria-label="' + t[1] + ', ' + n[1] + '"' : '') + '>' + t[1] + (n ? '<i class="g4-kd ' + n[0] + '" aria-hidden="true"></i>' : '') + '</button>'; }).join('') + '</div>';
  }
  /* judul dan jalur untuk kepala halaman */
  function bTitle() { var n = G.bn; if (n.luar) return 'Di luar budget'; if (n.s !== null && n.s !== undefined && n.s !== '__all') return n.s === '' ? (n.c || 'Pos') : n.s; if (n.c) return n.c; return ''; }
  function bDeep() { var n = G.bn; return G.bk !== 'sav' ? !!(n.c || n.luar) : false; }
  function budgetHTML() {
    var d = bData(), n = G.bn, kind = G.bk, pdb = window.__LAT ? '' : '<button type="button" class="g4-c g4-pdb g4-rv" data-pdopen="budget"><span><b>Coba panduan budget</b><small>Latihan menyusun sampai disetujui dan dipakai. Data contoh.</small></span>' + IX.pl.replace(/<svg([^>]*)>[\s\S]*<\/svg>/, '<svg$1><path d="M9 6l6 6-6 6"/></svg>') + '</button>';
    if (d.none) return empty('Belum ada budget', 'Susun budget per kategori supaya sisa dan batas harian terlihat di sini dan di Beranda.', addb('Susun budget', 'data-b5="sus"')) + pdb;
    var inc = kind === 'in', lines = d.L.filter(function (l) { return l.k === kind; });
    var kn = {out: 'Pengeluaran', in: 'Pemasukan', sav: 'Tabungan'}[kind];
    /* halaman Di luar budget */
    if (n.luar) {
      var ub = unbOf(d, kind).slice().sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
      return '<div class="g4-cr">' + kn + '</div>' + '<div class="g4-c g4-hero g4-rv"><small>Transaksi tanpa pos</small><b class="g4-big">' + rp(unbSum(ub)) + '</b><div class="g4-hs">' + ub.length + ' transaksi tidak masuk pos mana pun. Tambahkan posnya lewat Susun budget agar ikut terhitung.</div></div>' +
        sec('Transaksi', '', '<div class="g4-c g4-rows">' + (ub.length ? ub.map(rowTx).join('') : '<p class="g4-none">Tidak ada transaksi di luar budget.</p>') + '</div>');
    }
    /* tabungan: daftar datar */
    if (kind === 'sav') {
      if (!n.c && n.s === null) return bHero(kind, d) + actions(kind, d) + posList(lines, d, false, null);
    }
    /* level 0: daftar kategori */
    if (!n.c && n.s === null) {
      var cats = groupBy(lines, catName), ub0 = unbOf(d, kind);
      var list = cats.map(function (g) { return rowCat(g.k, agg(g.ls, d), 'data-g4="bn" data-c="' + esc(g.k) + '"', inc); }).join('');
      var luar = ub0.length ? '<button class="g4-row g4-luar" data-g4="luar"><span class="g4-r1"><b>Di luar budget</b><em class="out">' + rp(unbSum(ub0)) + '</em></span><span class="g4-r2"><span>' + ub0.length + ' transaksi belum punya pos</span><span></span></span></button>'
        : '<div class="g4-row g4-luar off"><span class="g4-r1"><b>Di luar budget</b><em>Rp 0</em></span><span class="g4-r2"><span>Tidak ada transaksi di luar budget</span><span></span></span></div>';
      return bHero(kind, d) + actions(kind, d) + sec(inc ? 'Kategori pemasukan' : 'Kategori', '', '<div class="g4-c g4-rows">' + (list || '<p class="g4-none">Belum ada pos ' + kn.toLowerCase() + '.</p>') + luar + '</div>') + pdb;
    }
    /* level 1: subkategori */
    var cl = lines.filter(function (l) { return catName(l) === n.c; });
    if (n.s === null) {
      var subs = groupBy(cl, function (l) { return subName(l); });
      var rows = subs.map(function (g) { return rowCat(g.k || 'Umum', agg(g.ls, d), 'data-g4="bs" data-s="' + esc(g.k) + '"', inc); }).join('');
      var a = agg(cl, d);
      return '<div class="g4-cr">' + kn + '</div><div class="g4-c g4-hero g4-rv"><small>' + (inc ? 'Diterima' : 'Terpakai') + '</small><b class="g4-big">' + rp(a.u) + '</b><div class="g4-pb">' + bar(a.pc, inc ? '' : stOf(a.pc)) + '</div><div class="g4-hl"><span>dari ' + rp(a.p) + '</span><b>' + pct(a.pc) + '%</b></div></div>' + sec('Subkategori', '', '<div class="g4-c g4-rows">' + rows + '</div>');
    }
    /* level 2: pos anggaran */
    var sl = cl.filter(function (l) { return n.s === '__all' ? true : subName(l) === n.s; }), a2 = agg(sl, d);
    var ex = unbOf(d, kind).filter(function (x) { var c = x.KodeAkun && S.M.katByKode[x.KodeAkun]; return n.s !== '__all' && n.s ? (c && dn(c.SubKategori) === n.s) : dn(x.Kategori || '') === n.c; });
    return '<div class="g4-cr">' + kn + ' \u00B7 ' + esc(n.c) + '</div><div class="g4-c g4-hero g4-rv"><small>' + (inc ? 'Diterima' : 'Terpakai') + '</small><b class="g4-big">' + rp(a2.u) + '</b><div class="g4-pb">' + bar(a2.pc, inc ? '' : stOf(a2.pc)) + '</div><div class="g4-hl"><span>dari ' + rp(a2.p) + '</span><b>' + pct(a2.pc) + '%</b></div></div>' + posList(sl, d, inc, ex);
  }
  /* ---------- Event ---------- */
  function eventHTML(P) {
    var evs = P.ev, PH = ['Berjalan', 'Akan datang', 'Selesai'];
    var head = '<div class="g4-top g4-rv">' + addb('Event baru', 'data-act="ev-new"') + lk('Kalender event', 'data-x="go" data-v="e5"') + '</div>';
    if (!evs.length) return head + empty('Belum ada event', 'Event untuk liburan, acara keluarga, atau proyek yang punya anggaran sendiri.', '');
    return head + evs.map(function (e) {
      var ev = e.e, a = e.a, bud = e.bud, p = e.p, st = e.st, sisa = bud - a.total;
      var tgl = ev.mulai ? C.fmtTgl(ev.mulai) + (ev.selesai ? ' \u2013 ' + C.fmtTgl(ev.selesai) : '') : 'Tanpa tanggal';
      return '<button class="g4-c g4-card g4-rv" data-act="ev-open" data-id="' + esc(ev.id) + '"><span class="g4-r1"><b>' + esc(ev.nama) + '</b><span class="g4-ph p' + e.phase + '">' + PH[e.phase] + '</span></span>' +
        '<span class="g4-dt">' + esc(tgl) + '</span>' +
        (bud ? '<span class="g4-r2"><span>' + rp(a.total) + ' dari ' + rp(bud) + '</span><span>' + pct(p) + '%</span></span>' + bar(p, st) +
          '<span class="g4-r2"><span class="' + (sisa < 0 ? 'out' : '') + '">' + (sisa < 0 ? 'Lebih ' + rp(-sisa) : 'Sisa ' + rp(sisa)) + '</span><span>' + a.n + ' transaksi</span></span>'
          : '<span class="g4-r2"><span>Terpakai ' + rp(a.total) + '</span><span>' + a.n + ' transaksi</span></span>') + '</button>';
    }).join('');
  }

  /* ---------- Dana Tujuan ---------- */
  function goalHTML(P) {
    var gs = P.gl;
    var head = '<div class="g4-top g4-rv">' + addb('Tujuan baru', 'data-act="gl-new"') + '</div>';
    if (!gs.length) return head + empty('Belum ada dana tujuan', 'Tabung untuk dana darurat, liburan, atau pembelian besar dengan target dan tenggat.', '');
    var tk = 0, tt = 0, ok = 0; gs.forEach(function (g) { tk += g.p.terkumpul; tt += g.p.target; if (g.st !== 'late') ok++; });
    var hero = '<div class="g4-c g4-hero g4-rv"><small>Terkumpul di semua tujuan</small><b class="g4-big">' + rp(tk) + '</b>' +
      '<div class="g4-pb">' + bar(tt ? tk / tt : 0, '') + '</div><div class="g4-hl"><span>Target ' + rp(tt) + '</span><b>' + pct(tt ? tk / tt : 0) + '%</b></div>' +
      '<div class="g4-hs">' + gs.length + ' tujuan aktif, ' + ok + ' di jalur</div></div>';
    var SL = {done: 'Tercapai', late: 'Lewat tenggat', near: 'Hampir', go: 'Di jalur'};
    return hero + head + gs.map(function (g) {
      var go = g.g, p = g.p, st = g.st;
      return '<div class="g4-c g4-card g4-rv"><button class="g4-cb" data-act="gl-open" data-id="' + esc(go.id) + '"><span class="g4-r1"><b>' + esc(go.nama) + '</b><span class="g4-ph g' + st + '">' + SL[st] + '</span></span>' +
        '<span class="g4-dt">' + (go.tenggat ? 'Tenggat ' + esc(C.fmtTgl(go.tenggat)) : 'Tanpa tenggat') + '</span>' +
        '<span class="g4-r2"><span>' + rp(p.terkumpul) + ' dari ' + rp(p.target) + '</span><span>' + pct(p.pct) + '%</span></span>' + bar(p.pct, st === 'late' ? 'bad' : '') + '</button>' +
        '<div class="g4-gf"><span>' + (p.selesai ? 'Target tercapai' : (p.perBulan != null ? 'Perlu ' + rp(p.perBulan) + ' per bulan, ' + p.bulanTersisa + ' bulan lagi' : 'Sisa ' + rp(p.sisa))) + '</span>' +
        '<button class="g4-sb" data-act="gl-setor" data-id="' + esc(go.id) + '">Setor</button></div></div>';
    }).join('');
  }

  /* ---------- Rencana ---------- */
  function rencana() {
    if (G.sus) return susHTML();
    if (G.evd && G.tab === 'event' && G.evp === G.evd && E5.get(G.evd) && !E5.get(G.evd).fp && !E5.get(G.evd).fin) return edHTML(E5.get(G.evd));
    if (G.evd && G.tab === 'event') return evdHTML();
    if (G.evp && G.tab === 'event') return evpHTML();
    if (G.gp && G.tab === 'goal') return gdHTML();
    if (G.lap) return G4.lapOrig.apply(this, arguments);
    var P = X.plan.planState(S.owner);
    var deep = G.tab === 'budget' && bDeep(), body = G.tab === 'budget' ? budgetHTML() : G.tab === 'event' ? eventHTML2() : goalHTML(P);
    return '<div class="g4 g4p" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">' + (deep ? '' : seg()) + '<div id="g4-bd" class="g4-bd" data-tab="' + G.tab + '">' + body + '</div>' +
      (true ? '' : '<div class="g4-foot">' + lapChip() + '</div>') + '</div>';
  }

  /* ---------- Neraca ---------- */
  var GN = {cash: 'Tunai', bank: 'Bank', ew: 'E-wallet', pi: 'Piutang', inv: 'Investasi', prop: 'Properti', veh: 'Kendaraan', ele: 'Elektronik', oth: 'Aset lain', ups: 'Utang', upj: 'Utang jangka panjang'};
  function gName(w) { if (GN[w.id]) return GN[w.id]; try { return X.m4w.int.wname(w) || w.id; } catch (e) { return w.id; } }
  var CO = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
  function neraca() {
    if (M.wl2 || M.wal) return G4.dompetOrig.apply(this, arguments);
    var d = I.data(), ws = d.ws || [], aset = ws.filter(function (w) { return w.sec !== 'liab'; }), liab = ws.filter(function (w) { return w.sec === 'liab'; });
    var tA = aset.reduce(function (a, w) { return a + (w.total || 0); }, 0), tL = liab.reduce(function (a, w) { return a + (w.total || 0); }, 0), net = tA - tL;
    var users = (S.M && S.M.users) || [S.cfg.user], many = users.length > 1;
    var segs = aset.map(function (w, i) { return '<i style="flex:' + Math.max(w.total || 0, tA * 0.012) + ';background:' + CO[i % 5] + '"></i>'; }).join('');
    var top = '<div class="g4-c g4-hero g4-rv"><small>Kekayaan bersih</small><b class="g4-big">' + (net < 0 ? '\u2212' : '') + rp(net) + '</b>' +
      '<div class="g4-two"><span><small>Aset</small><b>' + rp(tA) + '</b></span><span><small>Liabilitas</small><b>' + rp(tL) + '</b></span></div>' +
      '<div class="g4-al" role="img" aria-label="Komposisi aset menurut kelompok">' + segs + '</div></div>';
    var recon = '<button class="g4-c g4-rec g4-rv" data-x="go" data-v="eb"><span class="g4-ri">' + IX.cm + '</span><span class="g4-rt"><b>Cocokkan saldo</b><em>Samakan saldo di app dengan saldo sebenarnya</em></span>' + IX.ch + '</button>';
    function grp(w, i, liabl) {
      var op = !!G.open[w.id], n = (w.cards || []).length, isP = w.type === 'people', cnt = isP ? ((w.cards || []).length + ' pihak') : (n + ' akun');
      var share = !liabl && tA ? Math.round((w.total || 0) / tA * 100) : null, cards = w.cards || [];
      var owners = {}; cards.forEach(function (c) { if (c.o) owners[c.o] = 1; }); var showO = many && Object.keys(owners).length > 1;
      var rows = cards.map(function (c, ci) {
        if (isP) {
          var p = c.p || {}, list = (p.piutang || []).concat(p.utang || []), dd = list.map(function (x) { return x.jatuhTempo; }).filter(Boolean).sort()[0];
          return '<button class="g4-ar" data-g4="per" data-g="' + esc(w.id) + '" data-n="' + esc(c.n) + '"><span class="g4-an"><b>' + esc(c.n) + '</b>' + (dd ? '<em>Jatuh tempo ' + esc(C.fmtTgl(dd)) + '</em>' : '') + '</span><span class="g4-am">' + rp(c.b) + '</span></button>';
        }
        return '<button class="g4-ar" data-g4="acc" data-g="' + esc(w.id) + '" data-n="' + esc(c.n) + '"><span class="g4-an"><b>' + esc(c.n) + '</b>' + (showO && c.o ? '<em>' + esc(c.o) + '</em>' : '') + gAlTxt(c.n) + '</span><span class="g4-am">' + rp(c.b) + '</span></button>';
      }).join('');
      return '<div class="g4-c g4-g g4-rv' + (op ? ' open' : '') + '"><button class="g4-gh" data-g4="tg" data-g="' + esc(w.id) + '" aria-expanded="' + op + '"><i class="g4-dot" style="background:' + (liabl ? 'var(--g-out)' : CO[i % 5]) + '"></i>' +
        '<span class="g4-an"><b>' + esc(gName(w)) + '</b><em>' + cnt + (share != null ? ' \u00B7 ' + share + '% dari aset' : '') + '</em></span><span class="g4-am">' + rp(w.total) + '</span><span class="g4-cv">' + IX.dn + '</span></button>' +
        (op ? '<div class="g4-gb">' + rows + '</div>' : '') + '</div>';
    }
    return '<div class="g4 g4n" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">' + top + recon +
      sec('Aset', '<span class="g4-ht">' + rp(tA) + '</span>', aset.map(function (w, i) { return grp(w, i, false); }).join('')) +
      (liab.length ? sec('Liabilitas', '<span class="g4-ht">' + rp(tL) + '</span>', liab.map(function (w, i) { return grp(w, i, true); }).join('')) : '') + '</div>';
  }

  var G4 = {state: G, lapOrig: X.m42.report, dompetOrig: X.m4.dompet};
  X.m42.report = rencana; X.m4.dompet = neraca; X.g4 = G4;

  /* ---------- kepala ---------- */
  function topbar(title, bk) {
    var bka = bk === 'susx' ? 'data-g4="susx"' : bk === 'evx' ? 'data-g4="evx"' : bk === 'edx' ? 'data-g4="edx"' : bk === 'evdx' ? 'data-g4="evdx"' : bk === 'gdx' ? 'data-g4="gdx"' : bk === 'bk' ? 'data-g4="bkb"' : bk ? 'data-g4="lapx"' : 'data-v52="home"';
    return '<div class="m-top w4top g4top"><div class="m-tl"><button class="m-bk" ' + bka + ' aria-label="Kembali">' + IC.back + '</button><div class="w4t"><b>' + title + '</b></div></div>' +
      '</div>';
  }
  var hd0 = X.m4.header;
  X.m4.header = function () {
    if (!S.page) { if (S.tab === 'laporan') return G.sus ? topbar('Susun budget', 'susx') : (G.gp && G.tab === 'goal' ? topbar('Detail tujuan', 'gdx') : G.evd && G.tab === 'event' ? (G.evp === G.evd ? topbar('Ubah rencana', 'edx') : topbar('Event', 'evdx')) : G.evp && G.tab === 'event' ? topbar('Susun event', 'evx') : G.lap ? topbar('Laporan', 1) : (G.tab === 'budget' && bDeep() ? topbar(esc(bTitle()), 'bk') : topbar('Rencana'))); if (S.tab === 'dompet' && !M.wl2 && !M.wal) return topbar('Neraca'); }
    var h = hd0.apply(this, arguments);
    if (S.tab === 'beranda' && !S.page && typeof h === 'string') {
      var bm = h.match(/<button class="x-bell[\s\S]*?<\/button>/), BAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>';
      if (bm) h = h.replace(/<div class="m-tr">[\s\S]*$/, '<div class="m-tr"><div class="x-cap mk-cap m-panel"><button type="button" class="mk-ib" data-g4="lapb" aria-label="Laporan" title="Laporan">' + BAR + '</button>' + bm[0] + '<button type="button" class="mk-ib" data-g4="set" aria-label="Pengaturan" title="Pengaturan">' + IX.gr + '</button></div></div></div>');
    }
    return h;
  };

  function bUp() { var n = G.bn; if (n.luar) G.bn = {c: null, s: null, auto: false, luar: false}; else if (n.s !== null && !n.auto) { n.s = null; } else G.bn = {c: null, s: null, auto: false, luar: false}; }
  var ob0 = X.m4.back; X.m4.back = function () { if (S.tab === 'laporan' && !S.page && !G.lap && G.tab === 'budget' && bDeep()) { bUp(); X.render(); window.scrollTo(0, 0); return true; } return ob0 ? ob0.apply(this, arguments) : false; };
  /* ---------- klik ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-g4]'); if (!el || !el.closest('#app')) return;
    var a = el.dataset.g4;
    if (a === 'tab') { G.tab = el.dataset.v; G.gp = ''; G.bn = {c: null, s: null, auto: false, luar: false}; X.render(); window.scrollTo(0, 0); }
    else if (a === 'lap') { G.lap = true; X.render(); window.scrollTo(0, 0); }
    else if (a === 'lapx') { G.lap = false; if (G.lb) { G.lb = false; S.tab = 'beranda'; } X.render(); window.scrollTo(0, 0); }
    else if (a === 'lapb') { G.lb = true; G.lap = true; S.tab = 'laporan'; X.render(); window.scrollTo(0, 0); }
    else if (a === 'bk') { G.bk = el.dataset.v; G.bn = {c: null, s: null, auto: false, luar: false}; X.render(); }
    else if (a === 'bn') { var cn = el.dataset.c, d0 = bData(), cl0 = d0.L ? d0.L.filter(function (l) { return l.k === G.bk && catName(l) === cn; }) : [], sg = groupBy(cl0, subName); G.bn = sg.length === 1 ? {c: cn, s: sg[0].k || '__all', auto: true, luar: false} : {c: cn, s: null, auto: false, luar: false}; X.render(); window.scrollTo(0, 0); }
    else if (a === 'bs') { G.bn.s = el.dataset.s || '__all'; G.bn.auto = false; X.render(); window.scrollTo(0, 0); }
    else if (a === 'luar') { G.bn = {c: null, s: null, auto: false, luar: true}; X.render(); window.scrollTo(0, 0); }
    else if (a === 'bkb') { bUp(); X.render(); window.scrollTo(0, 0); }
    else if (a === 'tg') { G.open[el.dataset.g] = !G.open[el.dataset.g]; X.render(); }
    else if (a === 'acc' || a === 'per') {
      var gid = el.dataset.g, nm = el.dataset.n; window.scrollTo(0, 0);
      if (a === 'per' && X.u5 && X.u5.has && X.u5.has(nm)) X.u5.party(nm);
      else if (a === 'per') X.x42.go('a5c', gid);
      else X.x42.go('a5a', gid + '|' + nm);
    }
    else if (a === 'set') { S.page = null; S.stack = []; X.openPage('settings'); }
  });

  /* ---------- bilah bawah: Beranda, Transaksi, Catat, Rencana, Neraca ---------- */
  function patchBar() {
    var b = document.getElementById('m-bar'); if (!b) return;
    var tabs = [].slice.call(b.querySelectorAll(':scope > .m-tab:not([data-g4t])'));
    if (tabs.length >= 5 && !b.querySelector('[data-g4t]')) {
      [tabs[3], tabs[4]].forEach(function (t) { t._f5 = 1; t._w5 = 1; t.removeAttribute('data-act'); t.removeAttribute('data-v'); t.removeAttribute('data-f5tab'); t.hidden = true; t.style.display = 'none'; t.setAttribute('aria-hidden', 'true'); t.tabIndex = -1; t.setAttribute('data-g4old', '1'); });
      var mk = function (v, label, icon) { var n = document.createElement('button'); n.className = 'm-tab'; n.setAttribute('data-g4t', v); n.setAttribute('data-act', 'tab'); n.setAttribute('data-v', v); n.setAttribute('aria-label', label); n.innerHTML = '<svg class="m-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg><span>' + label + '</span>'; return n; };
      b.appendChild(mk('laporan', 'Rencana', '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'));
      b.appendChild(mk('dompet', 'Neraca', '<path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0L5 8zM19 8l-2.5 6a3 3 0 0 0 5 0L19 8z"/>'));
    }
    if (S.tab !== 'laporan') { G.sus = false; G.lap = false; G.evp = ''; G.evd = ''; G.gp = ''; }
    var pgOn = !!S.page, sh = !!(M && M.sheet);
    [].forEach.call(b.querySelectorAll('[data-g4t]'), function (t) {
      var on = !pgOn && !sh && S.tab === t.getAttribute('data-g4t'); if (t.classList.contains('on') !== on) t.classList.toggle('on', on);
    });
  }
  setInterval(patchBar, 250);
  var oa = X.m4.after; X.m4.after = function () { var r = oa.apply(this, arguments); try { patchBar(); } catch (x) {} return r; };

  /* ================= Atur dana dan Susun (G4 revisi 3) ================= */
  var C2 = X.C2;
  function me() { return S.cfg.user; }
  function usersL() { return (S.M && S.M.users && S.M.users.length) ? S.M.users : [me()]; }
  function partnerOf(o) { return usersL().filter(function (u) { return u !== o; })[0] || ''; }
  function num(v) { return Math.max(0, Math.round(+String(v == null ? '' : v).replace(/[^\d]/g, '')) || 0); }
  function th(n) { return n ? String(Math.round(+n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function rid() { return 'l' + Math.random().toString(36).slice(2, 8); }
  function addM(k, n) { var d = new Date(+k.substr(0, 4), +k.substr(5, 2) - 1 + n, 1); return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1); }
  function mLab(k) { return MON[+k.substr(5, 2) - 1] + ' ' + k.substr(0, 4); }
  function lineOf(D, id) { return D.lines.filter(function (l) { return l.id === id; })[0]; }
  function $q(sel) { return document.querySelector(sel); }
  var WDN = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  /* --- lapisan bawah --- */
  var OV = null, SH = {name: null};
  function ov() {
    if (OV && document.body.contains(OV)) return OV;
    OV = document.createElement('div'); OV.id = 'g4o';
    OV.innerHTML = '<div class="g4-sc" data-g4s="x"></div><div class="g4-sh" role="dialog" aria-modal="true"><div class="g4-gr"></div><div class="g4-sbd" id="g4-sbody"></div></div><div class="g4-ts" id="g4-ts" role="status"></div>';
    document.body.appendChild(OV); OV.addEventListener('click', onS); OV.addEventListener('input', onSI); OV.addEventListener('change', onSI); return OV;
  }
  function sOpen(name, html) { var o = ov(); o.dataset.user = isM() ? 'manjiro' : 'mukijo'; SH.name = name; var b = $q('#g4-sbody'); b.innerHTML = html; b.scrollTop = 0; o.classList.add('on'); if (X.m4away) X.m4away(); }
  function sBody(html) { var b = $q('#g4-sbody'), y = b.scrollTop; b.innerHTML = html; b.scrollTop = y; }
  function sClose() { if (!OV) return; OV.classList.remove('on'); SH.name = null; if (X.m4away) X.m4away(); }
  function sToast(t) { var e = ov().querySelector('#g4-ts'); e.textContent = t; e.classList.add('on'); clearTimeout(sToast.t); sToast.t = setTimeout(function () { e.classList.remove('on'); }, 2600); }
  function sMsg(title, text) { sOpen('msg', '<h3>' + title + '</h3><p class="g4-hint">' + text + '</p><div class="g4-ff"><button class="g4-b1" data-g4s="x">Mengerti</button></div>'); }

  /* --- Atur dana --- */
  var AD = null;
  function adCtx() { var o = me(), k = C.todayLocal().substr(0, 7), E = B5.eff(o, k); return {o: o, k: k, E: E, D: E.d, Q: E.d && B5.calc(E.d, k)}; }
  function adOpen(from, to) {
    var c = adCtx(); if (X.x42 && X.x42.close) { try { X.x42.close(); } catch (e) {} }
    if (bOwner() !== me()) return sMsg('Atur dana', 'Hanya untuk budget milikmu. Kamu sedang melihat budget ' + esc(bOwner()) + '.');
    if (!c.D || c.E.st !== 'aktif') return sMsg('Atur dana', 'Budget bulan ini masih Sementara. Atur dana bisa dipakai setelah budget disusun dan disetujui.');
    AD = {from: from || null, to: to || null, a: 0, why: '', pick: null, q: ''};
    sOpen('ad', adHTML());
  }
  function adSisa(c, l) { return B5.pagu(l, c.k) - c.Q.R[l.id].used; }
  function adMax(c) { if (!AD.from) return 0; if (AD.from === 'cair') return c.Q.T.tdAvail; var f = lineOf(c.D, AD.from); return f ? Math.max(0, adSisa(c, f)) : 0; }
  function adSrc(c) {
    var o = {};
    if (AD.from === 'cair') o = {n: 'Pemasukan yang sudah cair', s: 'Siap dialokasikan ' + rp(c.Q.T.tdAvail)};
    else if (AD.from) { var f = lineOf(c.D, AD.from); o = f ? {n: dn(f.n), s: 'Sisa ' + rp(adSisa(c, f)) + ' dari ' + rp(B5.pagu(f, c.k))} : {}; }
    return o;
  }
  function adRow(lbl, who, ph) {
    return '<button class="g4-fr" data-g4s="pick" data-v="' + who + '"><small>' + lbl + '</small>' + (ph.n ? '<b>' + esc(ph.n) + '</b><em>' + ph.s + '</em>' : '<b class="g4-ph0">Pilih pos</b>') + IX.ch + '</button>';
  }
  function adHTML() {
    var c = adCtx(), t = AD.to && lineOf(c.D, AD.to), tp = t ? {n: dn(t.n), s: 'Terpakai ' + rp(c.Q.R[t.id].used) + ' dari ' + rp(B5.pagu(t, c.k))} : {};
    var mx = adMax(c), short = t ? Math.max(0, c.Q.R[t.id].used - B5.pagu(t, c.k)) : 0, pn = partnerOf(me());
    var chips = '';
    if (AD.from && mx) chips += '<button class="g4-qc" data-g4s="amt" data-v="' + mx + '">Semua sisa ' + rp(mx) + '</button>';
    if (short && mx) chips += '<button class="g4-qc" data-g4s="amt" data-v="' + Math.min(short, mx) + '">Tutup kekurangan ' + rp(Math.min(short, mx)) + '</button>';
    return '<h3>Atur dana</h3><p class="g4-hint">Pindahkan sisa dari satu pos ke pos lain, atau alokasikan pemasukan yang sudah cair.</p>' +
      '<div class="g4-ft">' + adRow('Dari', 'from', adSrc(c)) + '' + adRow('Ke', 'to', tp) + '</div>' +
      '<label class="g4-fl" for="g4-ada">Nominal</label><div class="g4-amt"><span>Rp</span><input id="g4-ada" inputmode="numeric" autocomplete="off" value="' + th(AD.a) + '" placeholder="0"></div>' +
      '<div class="g4-qcs" id="g4-qcs">' + chips + '</div><div id="g4-pv"></div>' +
      '<input id="g4-adw" class="g4-tin" maxlength="80" placeholder="Catatan (opsional)" value="' + esc(AD.why) + '" aria-label="Catatan">' +
      (pn ? '<p class="g4-hint">' + esc(pn) + ' melihat perubahan ini di riwayat dan notifikasi.</p>' : '') +
      '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" id="g4-adok" data-g4s="adok">' + (AD.from === 'cair' ? 'Tambahkan' : 'Pindahkan') + '</button></div>';
  }
  function adPv() {
    var c = adCtx(), f = AD.from && AD.from !== 'cair' ? lineOf(c.D, AD.from) : null, t = AD.to && lineOf(c.D, AD.to), mx = adMax(c), h = '', ok = false, a = AD.a;
    if (AD.from && t && a > 0) {
      if (a > mx) h = '<p class="g4-er">Maksimal ' + rp(mx) + '.</p>';
      else {
        ok = true; h = '<div class="g4-pvx">';
        if (f) h += '<div><span>' + esc(dn(f.n)) + '</span><em>' + rp(B5.pagu(f, c.k)) + ' \u2192 <b>' + rp(B5.pagu(f, c.k) - a) + '</b></em></div>';
        else h += '<div><span>Pemasukan cair</span><em>' + rp(c.Q.T.tdAvail) + ' \u2192 <b>' + rp(c.Q.T.tdAvail - a) + '</b></em></div>';
        h += '<div><span>' + esc(dn(t.n)) + '</span><em>' + rp(B5.pagu(t, c.k)) + ' \u2192 <b>' + rp(B5.pagu(t, c.k) + a) + '</b></em></div></div>';
      }
    }
    var e = $q('#g4-pv'); if (e) e.innerHTML = h; var b = $q('#g4-adok'); if (b) { b.disabled = !ok; }
    return ok;
  }
  function adPick(who) {
    var c = adCtx(); AD.pick = who; var h = '<div class="g4-pk"><button class="g4-bk" data-g4s="pback" aria-label="Kembali">' + IC.back + '</button><h3>' + (who === 'from' ? 'Ambil dari' : 'Tambahkan ke') + '</h3></div>' +
      '<input id="g4-pq" class="g4-tin" placeholder="Cari pos" value="' + esc(AD.q) + '" aria-label="Cari pos"><div id="g4-pl">' + adList(c, who) + '</div>';
    sBody(h);
  }
  function adList(c, who) {
    var q = AD.q.trim().toLowerCase(), h = '';
    if (who === 'from' && c.Q.T.tdAvail > 0 && (!q || 'pemasukan cair'.indexOf(q) >= 0)) h += '<button class="g4-po cair" data-g4s="sel" data-v="cair"><b>Pemasukan yang sudah cair</b><em>' + rp(c.Q.T.tdAvail) + '</em></button>';
    var ls = c.D.lines.filter(function (l) { return l.k === 'out' && l.id !== (who === 'from' ? AD.to : AD.from) && (!q || (dn(l.n) + ' ' + catName(l)).toLowerCase().indexOf(q) >= 0); });
    if (who === 'from') ls = ls.filter(function (l) { return adSisa(c, l) > 0; });
    groupBy(ls, catName).forEach(function (g) {
      h += '<h4>' + esc(g.k) + '</h4>' + g.ls.map(function (l) { var s = adSisa(c, l); return '<button class="g4-po" data-g4s="sel" data-v="' + esc(l.id) + '"><b>' + esc(dn(l.n)) + '</b><em class="' + (s < 0 ? 'out' : '') + '">' + (s < 0 ? 'Lebih ' + rp(-s) : 'Sisa ' + rp(s)) + '</em></button>'; }).join('');
    });
    return h || '<p class="g4-hint">Tidak ada pos yang cocok.</p>';
  }
  function adDo() {
    var c = adCtx(); if (!adPv()) return;
    var d1 = clone(c.D), a = AD.a, to = lineOf(d1, AD.to);
    to.rev = (+to.rev || 0) + a; d1.hist = d1.hist || [];
    if (AD.from === 'cair') { d1.tdUsed = (+d1.tdUsed || 0) + a; d1.hist.push({t: 'td', f: '', to: to.id, a: a, why: AD.why, oleh: me(), tgl: C.todayLocal()}); }
    else { var f = lineOf(d1, AD.from); f.rev = (+f.rev || 0) - a; d1.hist.push({t: 'pd', f: f.id, to: to.id, a: a, why: AD.why, oleh: me(), tgl: C.todayLocal()}); }
    B5.put(d1, true); sClose(); X.render();
    if (X.toast) X.toast((AD.from === 'cair' ? 'Ditambahkan ' : 'Dipindahkan ') + rp(a));
  }

  /* --- Susun --- */
  G.sus = false;
  function susOf() { var o = me(), k = B5.target(o), d = B5.draft(o, k); return {o: o, k: k, d: d}; }
  function prevOf(d) { return d.from && d.from !== 'lama' ? B5.doc(d.pemilik, d.from) : null; }
  function real(l, k) {
    var best = null, i, mk, s, any, id, x, J = l.k === 'in' ? 'Income' : 'Expense', n = 0, tot = 0, last = '';
    for (i = 1; i <= 3; i++) { mk = addM(k, -i); s = 0; any = false;
      for (id in S.tx) { x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== J || x.PemilikDompet !== me() || C2.monthKey(x.Waktu) !== mk) continue; if (l.kode ? x.KodeAkun !== l.kode : (x.Kategori || '') !== (l.cat || l.g)) continue; s += +x.Jumlah || 0; any = true; }
      if (any) { n++; tot += s; if (!last) last = mk; } }
    return n ? {v: Math.round(tot / n / 1000) * 1000, n: n, m: last} : null;
  }
  function susStat(d) {
    var pn = partnerOf(d.pemilik);
    if (d.status === 'wait') return {t: 'Menunggu persetujuan ' + esc(pn), c: 'warn'};
    if (d.status === 'aktif') return {t: 'Disetujui, berlaku', c: 'ok'};
    if (d.status === 'ubah') return {t: 'Diminta diubah' + (d.note ? ' oleh ' + esc(d.note.oleh) : ''), c: 'bad'};
    return {t: 'Draf, tersimpan otomatis', c: 'nu'};
  }
  function susRow(l, d, k, prev, lock) {
    var b = B5.base(l, k), pl = prev && lineOf(prev, l.id), delta = pl ? b - B5.base(pl, prev.bulan) : null, isNew = prev && !pl, kat = '';
    if (l.k === 'sav') { kat = l.acct ? 'ke ' + esc(l.acct) : 'Pilih akun penampung'; try { var g0 = l.gl && gAll().filter(function (g) { return g.id === l.gl; })[0]; if (g0) kat += ' \u00B7 ' + esc(g0.nama); } catch (er) {} }
    else kat = esc(catName(l)) + (subName(l) && dn(subName(l)) !== dn(l.n) ? ' \u00B7 ' + esc(subName(l)) : '');
    var when = '';
    if (l.m === 't') when = +l.w > 0 ? 'tiap ' + WDN[+l.w] : (+l.d >= 99 ? 'akhir bulan' : 'tgl ' + (+l.d || 1));
    if (l.m === 'r') when = (l.items || []).length + ' item';
    if (l.m === 'pot') when = 'potensi';
    var tag = isNew ? '<span class="g4-ch nu">Baru</span>' : delta ? '<span class="g4-ch ' + (l.k === 'in' ? (delta > 0 ? 'ok' : 'warn') : (delta > 0 ? 'warn' : 'ok')) + '">' + (delta > 0 ? '+' : '\u2212') + rp(Math.abs(delta)) + '</span>' : '';
    var rl = l.k === 'out' && (l.m === 'p' || l.m === 'r') ? real(l, k) : null;
    var hint = rl ? '<span class="g4-rl">' + (rl.n === 1 ? 'Realisasi ' + mLab(rl.m) : 'Rata-rata ' + rl.n + ' bulan') + ' ' + rp(rl.v) + '</span>' : '';
    return '<button class="g4-row g4-sr" data-g4="sp" data-id="' + esc(l.id) + '"' + (lock ? ' aria-disabled="true"' : '') + '><span class="g4-r1"><b>' + esc(dn(l.n)) + '</b><em>' + rp(b) + '</em></span><span class="g4-r2"><span>' + kat + (when ? ' \u00B7 ' + when : '') + '</span>' + tag + '</span>' + hint + '</button>';
  }
  function susSec(title, kind, lines, d, k, prev, lock, note) {
    var addb2 = lock ? '' : '<button class="g4-lk" data-g4="sn" data-v="' + kind + '">+ Tambah</button>';
    var rows = lines.map(function (l) { return susRow(l, d, k, prev, lock); }).join('');
    return sec(title, addb2, '<div class="g4-c g4-rows">' + (rows || '<p class="g4-none">' + (note || 'Belum ada pos.') + '</p>') + '</div>');
  }
  function susHTML() {
    var s = susOf(), d = s.d, k = s.k, o = s.o, pn = partnerOf(o), lock = d.status === 'wait' || d.status === 'aktif', prev = prevOf(d), Q = B5.calc(d, k), T = Q.T;
    var gl = X.g5 ? X.g5.budLines(o, k) : [], gs0 = gl.reduce(function (a, l) { return a + (+l.a || 0); }, 0), sisa = T.inPasti - T.pOut - T.pSav - gs0, st = susStat(d);
    var inL = d.lines.filter(function (l) { return l.k === 'in'; }), tL = d.lines.filter(function (l) { return l.k === 'out' && l.m === 't'; }), fL = d.lines.filter(function (l) { return l.k === 'out' && l.m !== 't'; }), sL = d.lines.filter(function (l) { return l.k === 'sav' && !l.g5; });
    var h = '<div class="g4 g4p g4s" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">';
    h += '<div class="g4-c g4-sm' + (sisa < 0 ? ' neg' : '') + '"><div class="g4-sm1"><small>Belum dialokasikan, ' + mLab(k) + '</small><span class="g4-st ' + st.c + '"><i></i>' + st.t + '</span></div><b class="g4-big' + (sisa < 0 ? ' out' : '') + '">' + (sisa < 0 ? '\u2212' : '') + rp(Math.abs(sisa)) + '</b>' +
      '<div class="g4-eq"><span><small>Masuk</small><b>' + rp(T.inPasti) + '</b></span><i>\u2212</i><span><small>Keluar</small><b>' + rp(T.pOut) + '</b></span><i>\u2212</i><span><small>Tabungan</small><b>' + rp(T.pSav + gs0) + '</b></span></div>' +
      '<p class="g4-sh1">' + (sisa < 0 ? 'Rencana defisit. Kurangi pengeluaran atau tambah pemasukan.' : sisa === 0 ? 'Semua pemasukan sudah punya tujuan.' : 'Masih ada dana yang belum diberi tujuan.') + '</p></div>';
    if (d.status === 'ubah' && d.note) h += '<div class="g4-c g4-nt"><b>' + esc(d.note.oleh) + ' minta diubah</b><p>' + esc(d.note.teks || '') + '</p></div>';
    if (prev && !lock) h += '<div class="g4-cr2">Disalin dari ' + mLab(d.from) + '. Yang berubah ditandai. <button class="g4-lk" data-g4="skos">Mulai dari kosong</button></div>';
    else if (!d.lines.length && !lock) h += '<div class="g4-c g4-em"><b>Draf masih kosong</b><p>Mulai dari pemasukan, lalu pengeluaran tetap, pengeluaran fleksibel, dan tabungan.</p></div>';
    h += susSec('Pemasukan', 'in', inL, d, k, prev, lock);
    h += susSec('Pengeluaran tetap', 'out-t', tL, d, k, prev, lock, 'Tagihan dan cicilan yang tanggalnya pasti.');
    h += susSec('Pengeluaran fleksibel', 'out-p', fL, d, k, prev, lock, 'Makan, transportasi, dan lainnya yang nominalnya bergerak.');
    var sec4 = susSec('Tabungan', 'sav', sL, d, k, prev, lock, 'Setoran rutin ke akun penampung.');
    if (gl.length) sec4 = sec4.replace('</section>', '<div class="g4-c g4-gln">' + gl.map(function (l) { return '<div class="g4-r1"><b>' + esc(l.n) + '</b><em>' + rp(l.a) + '</em></div>'; }).join('') + '<p class="g4-none">Dari Dana Tujuan, diatur di tab Dana Tujuan.</p></div></section>');
    h += sec4;
    /* ujung: kirim */
    h += '<div class="g4-c g4-send">';
    if (d.status === 'wait') h += '<p>Terkirim. Budget berlaku setelah ' + esc(pn) + ' menyetujui.</p><div class="g4-two2"><button class="g4-b2" data-b5="unsend">Tarik kembali</button><button class="g4-b1" data-b5="rmwa">Ingatkan lewat WhatsApp</button></div>';
    else if (d.status === 'aktif') h += '<p>Budget ' + mLab(k) + ' sudah disetujui dan berlaku. Pos tidak bisa diubah dari sini, gunakan Atur dana untuk menggeser anggaran.</p>';
    else h += '<button class="g4-b1 g4-full" data-b5="send">' + (pn ? 'Ajukan persetujuan ' + esc(pn) : 'Terapkan budget') + '</button><p>' + (pn ? esc(pn) + ' menyetujui dulu sebelum budget berlaku. Kamu bisa menariknya kembali.' : 'Budget langsung berlaku.') + '</p>';
    h += '</div></div>';
    return h;
  }
  /* --- sheet pos --- */
  var PE = null;
  function katL(J) { return (S.M.kategori || []).filter(function (c) { return c.Jenis === J && c.Kategori !== X.NONOP_G; }); }
  function peOpen(id, kind) {
    var s = susOf(), d = s.d; if (d.status === 'wait' || d.status === 'aktif') { if (X.toast) X.toast('Draf terkunci. Tarik kembali dulu untuk mengubah.'); return; }
    if (id) PE = clone(lineOf(d, id)); else {
      var kk = kind === 'in' ? 'in' : kind === 'sav' ? 'sav' : 'out', m = kind === 'out-p' ? 'p' : 't', c0 = katL(kk === 'in' ? 'Income' : 'Expense')[0] || {};
      PE = {id: null, k: kk, kode: kk === 'sav' ? '' : c0.KodeAkun || '', g: kk === 'sav' ? 'Tabungan' : c0.Kategori || '', n: '', m: m, a: 0, d: 25, w: 0, rev: 0, items: null, acct: ''};
    }
    PE.del = false; PE.err = ''; sOpen('pe', peHTML());
  }
  function peRead() {
    if (!PE) return; var n = $q('#g4-pn'), a = $q('#g4-pa'), dd = $q('#g4-pd'), ac = $q('#g4-pac');
    if (n) PE.n = n.value; if (a) PE.a = num(a.value); if (dd && dd.value !== '') PE.d = Math.max(1, Math.min(28, +dd.value || 1)); if (ac) PE.acct = ac.value; var gl = $q('#g4-pgl'); if (gl) PE.gl = gl.value;
    if (PE.m === 'r') { var it = []; [].forEach.call(document.querySelectorAll('#g4-items .g4-it'), function (r) { it.push({n: r.querySelector('[data-f=n]').value, q: +r.querySelector('[data-f=q]').value || 0, u: '', h: num(r.querySelector('[data-f=h]').value), f: 1}); }); PE.items = it; }
  }
  function pePagu() { var k = susOf().k; return B5.base(PE, k); }
  function peHTML() {
    var s = susOf(), k = s.k, e = PE, inc = e.k === 'in', sav = e.k === 'sav', KL = katL(inc ? 'Income' : 'Expense'), cats = [], seen = {};
    KL.forEach(function (c) { if (!seen[c.Kategori]) { seen[c.Kategori] = 1; cats.push(c.Kategori); } });
    var subs = KL.filter(function (c) { return c.Kategori === e.g; });
    var MS = inc ? [['t', 'Terjadwal'], ['pot', 'Potensi']] : [['t', 'Terjadwal'], ['p', 'Perkiraan'], ['r', 'Rincian']];
    var DS = {t: 'Tanggal dan nominal sudah pasti, misalnya listrik, cicilan, atau gaji.', p: 'Pagu untuk sebulan. Nominal terpakai bertahap lewat transaksi.', r: 'Daftar belanja: item, jumlah, dan harga. Pagu dihitung otomatis.', pot: 'Belum pasti. Tidak dihitung sebagai pemasukan pasti.'};
    var h = '<h3>' + (e.id ? 'Ubah pos' : 'Tambah pos') + '</h3>';
    if (!sav) h += '<div class="g4-sg2" role="tablist" aria-label="Jenis pos">' + MS.map(function (m) { return '<button role="tab" aria-selected="' + (e.m === m[0]) + '" class="' + (e.m === m[0] ? 'on' : '') + '" data-g4s="pm" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div><p class="g4-hint">' + DS[e.m] + '</p>';
    else h += '<p class="g4-hint">Setoran rutin ke akun penampung. Tidak dihitung sebagai pengeluaran.</p>';
    if (!sav) {
      h += '<label class="g4-fl" for="g4-pc">Kategori</label><div class="g4-sel"><select id="g4-pc" data-g4s="pc">' + cats.map(function (c) { return '<option' + (c === e.g ? ' selected' : '') + '>' + esc(dn(c)) + '</option>'; }).join('') + '</select>' + IX.dn + '</div>';
      h += '<label class="g4-fl" for="g4-ps">Subkategori</label><div class="g4-sel"><select id="g4-ps" data-g4s="ps">' + subs.map(function (c) { return '<option value="' + esc(c.KodeAkun) + '"' + (c.KodeAkun === e.kode ? ' selected' : '') + '>' + esc(dn(c.SubKategori)) + '</option>'; }).join('') + '</select>' + IX.dn + '</div>';
    } else {
      var ac = (S.M.dompetAktif || []).filter(function (d) { return d.Pemilik === me(); });
      h += '<label class="g4-fl" for="g4-pac">Akun penampung</label><div class="g4-sel"><select id="g4-pac"><option value="">Pilih akun</option>' + ac.map(function (d) { return '<option' + (d.Nama === e.acct ? ' selected' : '') + '>' + esc(d.Nama) + '</option>'; }).join('') + '</select>' + IX.dn + '</div>';
      try { var gls = gAll().filter(function (g) { return !g.used; });
        h += '<label class="g4-fl" for="g4-pgl">Dana Tujuan (opsional)</label><div class="g4-sel"><select id="g4-pgl"><option value="">Tidak dihubungkan</option>' + gls.map(function (g) { return '<option value="' + esc(g.id) + '"' + (g.id === e.gl ? ' selected' : '') + '>' + esc(g.nama) + '</option>'; }).join('') + '</select>' + IX.dn + '</div><p class="g4-hint">Bila dihubungkan, setoran bulanan pos ini menambah alokasi tujuan di akun penampung, dan tercatat di riwayat tujuan sebagai "Dari Budget Tabungan".</p>'; } catch (er) {}
    }
    var sc = KL.filter(function (c) { return c.KodeAkun === e.kode; })[0];
    h += '<label class="g4-fl" for="g4-pn">Nama pos</label><input id="g4-pn" class="g4-tin" maxlength="60" value="' + esc(e.n) + '" placeholder="' + esc(sc ? dn(sc.SubKategori) : (sav ? 'Setor Dana Darurat' : 'Nama pos')) + '">';
    if (e.m === 'r') {
      var items = e.items && e.items.length ? e.items : [{n: '', q: 1, u: '', h: 0, f: 1}]; e.items = items;
      h += '<label class="g4-fl">Daftar belanja</label><div id="g4-items">' + items.map(function (i, n) { return '<div class="g4-it"><input data-f="n" class="g4-tin" placeholder="Item" value="' + esc(i.n) + '" aria-label="Nama item"><input data-f="q" class="g4-tin g4-q" inputmode="decimal" value="' + (i.q || '') + '" aria-label="Jumlah"><input data-f="h" class="g4-tin g4-h" inputmode="numeric" value="' + th(i.h) + '" placeholder="Harga" aria-label="Harga"><button class="g4-x" data-g4s="ix" data-v="' + n + '" aria-label="Hapus item">' + IX.xx + '</button></div>'; }).join('') + '</div><button class="g4-lk g4-ia" data-g4s="ia">+ Tambah item</button>';
    } else {
      var w = +e.w > 0, rlz = !sav && e.k === 'out' && e.m === 'p' ? real(e, k) : null;
      h += '<label class="g4-fl" for="g4-pa">' + (w ? 'Nominal per kali' : 'Nominal') + '</label><div class="g4-amt"><span>Rp</span><input id="g4-pa" inputmode="numeric" autocomplete="off" value="' + th(e.a) + '" placeholder="0"></div>';
      if (rlz) h += '<div class="g4-qcs"><button class="g4-qc" data-g4s="amt2" data-v="' + rlz.v + '">' + (rlz.n === 1 ? 'Realisasi ' + mLab(rlz.m) : 'Rata-rata ' + rlz.n + ' bulan') + ' ' + rp(rlz.v) + '</button></div>';
      if (e.m === 't') {
        if (w) h += '<p class="g4-hint">Mingguan, tiap ' + WDN[+e.w] + '. Jadwal mingguan diubah lewat budget lama.</p>';
        else h += '<label class="g4-fl" for="g4-pd">Tanggal tiap bulan</label><div class="g4-dr"><input id="g4-pd" class="g4-tin g4-dn" type="number" min="1" max="28" inputmode="numeric" value="' + (+e.d >= 99 ? '' : (+e.d || 1)) + '"' + (+e.d >= 99 ? ' disabled' : '') + ' aria-label="Tanggal"><button class="g4-qc' + (+e.d >= 99 ? ' on' : '') + '" data-g4s="pe99">Akhir bulan</button></div>';
      }
    }
    h += '<div class="g4-pvx" id="g4-ppv"></div>' + (e.err ? '<p class="g4-er">' + e.err + '</p>' : '');
    h += '<div class="g4-ff">' + (e.id ? '<button class="g4-b3' + (e.del ? ' on' : '') + '" data-g4s="pdel">' + (e.del ? 'Ketuk lagi untuk menghapus' : 'Hapus') + '</button>' : '') + '<button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="psave">Simpan</button></div>';
    return h;
  }
  function pePv() { peRead(); var k = susOf().k, e = $q('#g4-ppv'); if (e) e.innerHTML = '<div><span>Pagu ' + mLab(k) + '</span><em><b>' + rp(pePagu()) + '</b></em></div>'; }
  function peSave() {
    peRead(); var s = susOf(), d = clone(s.d), e = PE, sc = S.M.katByKode[e.kode];
    if (!e.n.trim() && sc) e.n = dn(sc.SubKategori);
    if (!e.n.trim()) { e.err = 'Isi nama pos.'; sBody(peHTML()); return; }
    if (e.k === 'sav' && !e.acct) { e.err = 'Pilih akun penampung.'; sBody(peHTML()); return; }
    if (e.k === 'sav' && e.gl) { var gg = gAll().filter(function (g) { return g.id === e.gl; })[0]; if (gg && gg.pen && gg.pen.length && gg.pen.indexOf(e.acct) < 0) { e.err = 'Akun ini bukan penampung ' + gg.nama + '. Pilih ' + gg.pen.join(' atau ') + '.'; sBody(peHTML()); return; } }
    if (e.m === 'r') { e.items = (e.items || []).filter(function (i) { return String(i.n).trim() || +i.h; }); if (!e.items.length) { e.err = 'Isi minimal satu item.'; e.items = [{n: '', q: 1, u: '', h: 0, f: 1}]; sBody(peHTML()); return; } }
    else if (!(+e.a > 0)) { e.err = 'Isi nominal.'; sBody(peHTML()); return; }
    var l = clone(e); delete l.err; delete l.del; l.n = l.n.trim();
    if (l.id) d.lines = d.lines.map(function (x) { return x.id === l.id ? l : x; }); else { l.id = rid(); d.lines.push(l); }
    if (d.status === 'ubah') d.status = 'draf';
    B5.put(d); sClose(); X.render(); if (X.toast) X.toast('Tersimpan ke draf');
  }
  function peDel() {
    if (!PE.del) { PE.del = true; peRead(); sBody(peHTML()); return; }
    var d = clone(susOf().d); d.lines = d.lines.filter(function (x) { return x.id !== PE.id; }); if (d.status === 'ubah') d.status = 'draf'; B5.put(d); sClose(); X.render(); if (X.toast) X.toast('Pos dihapus');
  }
  function susKosong() {
    sOpen('kos', '<h3>Mulai dari kosong?</h3><p class="g4-hint">Semua pos yang disalin dari bulan lalu dihapus dari draf ini. Budget bulan berjalan tidak terpengaruh.</p><div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="kosok">Kosongkan draf</button></div>');
  }

  /* --- penanganan sheet --- */
  function onS(e) {
    var b = e.target.closest('[data-g4s]'); if (!b) return; var a = b.dataset.g4s, v = b.dataset.v;
    if (a === 'x') { sClose(); return; }
    if (a === 'info') { popOpen(v); return; }
    if (a === 'popx') { popClose(); return; }
    if (SH.name && SH.name.charAt(0) === 'e' && evS(a, v, b)) return;
    if (SH.name === 'ad') {
      if (a === 'pick') { AD.why = ($q('#g4-adw') || {}).value || AD.why; AD.q = ''; adPick(v); return; }
      if (a === 'pback') { AD.pick = null; sBody(adHTML()); adPv(); return; }
      if (a === 'sel') { if (AD.pick === 'from') { AD.from = v; if (AD.to === v) AD.to = null; } else { AD.to = v; if (AD.from === v) AD.from = null; } AD.pick = null; AD.a = 0; sBody(adHTML()); adPv(); return; }
      if (a === 'amt') { AD.a = +v; var i = $q('#g4-ada'); if (i) i.value = th(AD.a); adPv(); return; }
      if (a === 'adok') { AD.why = ($q('#g4-adw') || {}).value || ''; adDo(); return; }
    }
    if (SH.name === 'pe') {
      if (a === 'pm') { peRead(); PE.m = v; if (v === 'r' && !PE.items) PE.items = [{n: '', q: 1, u: '', h: 0, f: 1}]; if (PE.m !== 't' && +PE.w > 0) PE.w = 0; sBody(peHTML()); pePv(); return; }
      if (a === 'pe99') { peRead(); PE.d = +PE.d >= 99 ? 25 : 99; sBody(peHTML()); pePv(); return; }
      if (a === 'amt2') { PE.a = +v; var ia = $q('#g4-pa'); if (ia) ia.value = th(PE.a); pePv(); return; }
      if (a === 'ia') { peRead(); PE.items.push({n: '', q: 1, u: '', h: 0, f: 1}); sBody(peHTML()); pePv(); return; }
      if (a === 'ix') { peRead(); PE.items.splice(+v, 1); sBody(peHTML()); pePv(); return; }
      if (a === 'psave') { peSave(); return; }
      if (a === 'pdel') { peDel(); return; }
    }
    if (SH.name === 'kos' && a === 'kosok') { var d = clone(susOf().d); d.lines = []; d.from = ''; B5.put(d); sClose(); X.render(); }
  }
  function onSI(e) {
    var t = e.target;
    if (SH.name && SH.name.charAt(0) === 'e') { evI(t, e); return; }
    if (SH.name === 'ad') {
      if (t.id === 'g4-ada') { var p = t.selectionStart, before = t.value.length; AD.a = num(t.value); t.value = th(AD.a); adPv(); return; }
      if (t.id === 'g4-adw') { AD.why = t.value; return; }
      if (t.id === 'g4-pq') { AD.q = t.value; $q('#g4-pl').innerHTML = adList(adCtx(), AD.pick); return; }
    }
    if (SH.name === 'pe') {
      if (t.id === 'g4-pa') { PE.a = num(t.value); t.value = th(PE.a); pePv(); return; }
      if (t.matches && t.matches('[data-f=h]')) { t.value = th(num(t.value)); pePv(); return; }
      if (t.id === 'g4-pc' && e.type === 'change') { peRead(); var q = t.value; var cc = katL(PE.k === 'in' ? 'Income' : 'Expense').filter(function (c) { return dn(c.Kategori) === q; })[0]; if (cc) { PE.g = cc.Kategori; PE.kode = cc.KodeAkun; } sBody(peHTML()); pePv(); return; }
      if (t.id === 'g4-ps' && e.type === 'change') { peRead(); PE.kode = t.value; sBody(peHTML()); pePv(); return; }
      pePv();
    }
  }
  var ob1 = X.m4.back; X.m4.back = function () {
    if (SH.name) { if (SH.name === 'ad' && AD && AD.pick) { AD.pick = null; sBody(adHTML()); adPv(); return true; } sClose(); return true; }
    if (G.gp && S.tab === 'laporan' && !S.page) { G.gp = ''; X.render(); window.scrollTo(0, 0); return true; }
    if (G.evd && G.evp === G.evd && S.tab === 'laporan' && !S.page) { G.evp = ''; X.render(); window.scrollTo(0, 0); return true; }
    if (G.evd && S.tab === 'laporan' && !S.page) { G.evd = ''; X.render(); window.scrollTo(0, 0); return true; }
    if (G.evp && S.tab === 'laporan' && !S.page) { discardBlank(); G.evp = ''; X.render(); window.scrollTo(0, 0); return true; }
    if (G.sus && S.tab === 'laporan' && !S.page) { G.sus = false; X.render(); window.scrollTo(0, 0); return true; }
    return ob1 ? ob1.apply(this, arguments) : false;
  };
  /* tombol lama diarahkan ke tampilan baru */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-b5]'); if (!b) return; var a = b.getAttribute('data-b5'), v = (b.getAttribute('data-v') || '').split('|');
    if (a === 'pd') { e.stopImmediatePropagation(); e.preventDefault(); adOpen(v[1] === 'from' ? v[0] : null, v[1] === 'to' ? v[0] : null); }
    else if (a === 'td') { e.stopImmediatePropagation(); e.preventDefault(); adOpen('cair', v[0] || null); }
    else if (a === 'sus') { e.stopImmediatePropagation(); e.preventDefault(); if (X.x42 && X.x42.close) { try { X.x42.close(); } catch (x) {} } if (bOwner() !== me()) { sMsg('Susun budget', 'Penyusunan hanya untuk budget milikmu.'); return; } G.sus = true; G.lap = false; if (S.tab !== 'laporan' || S.page) { S.page = null; S.stack = []; S.tab = 'laporan'; } B5.ps().k = ''; X.render(); window.scrollTo(0, 0); }
  }, true);
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-g4]'); if (!el || !el.closest('#app')) return; var a = el.dataset.g4;
    if (a === 'susx') { G.sus = false; X.render(); window.scrollTo(0, 0); }
    else if (a === 'sp') { if (el.getAttribute('aria-disabled') === 'true') { if (X.toast) X.toast('Draf terkunci. Tarik kembali dulu untuk mengubah.'); return; } peOpen(el.dataset.id); }
    else if (a === 'sn') peOpen(null, el.dataset.v);
    else if (a === 'skos') susKosong();
  });

  /* ================= Event (G4 revisi 4) ================= */
  var E5 = X.e5 && X.e5.g4;
  G.ev = 'list'; G.cm = ''; G.cd = ''; G.evp = ''; G.evd = '';
  function evChip(e) {
    var ph = E5.phase(e), c = 'nu', t;
    if (e.batal) { t = 'Dibatalkan'; c = 'bad'; }
    else if (e.status === 'draf') t = 'Draf';
    else if (e.status === 'ubah') { t = 'Diminta diubah'; c = 'warn'; }
    else if (e.status === 'wait') { t = ((e.kirim || {}).oleh || e.own) === S.cfg.user ? 'Menunggu ' + esc(E5.partner(S.cfg.user)) : 'Minta persetujuanmu'; c = 'warn'; }
    else if (ph === 'run') { t = 'Berjalan'; c = 'ok'; } else if (ph === 'up') t = 'Akan datang'; else if (ph === 'close') { t = 'Penutupan'; c = 'warn'; } else t = 'Selesai';
    return '<span class="g4-ch ' + c + '">' + t + '</span>';
  }
  function evAttr(e) {
    var ph = E5.phase(e);
    if (e.status === 'wait' && ((e.kirim || {}).oleh || e.own) !== S.cfg.user) return 'data-e5="appr" data-v="' + esc(e.id) + '"';
    if (e.status !== 'aktif' && !e.batal) return 'data-g4="evp" data-id="' + esc(e.id) + '"';
    return 'data-g4="evd" data-id="' + esc(e.id) + '"';
  }
  function evCard(e) {
    var T = E5.total(e), U = E5.usd(e), ph = E5.phase(e), run = e.status === 'aktif' && !e.batal && ph !== 'up', p = T ? U / T : 0, nd = E5.days(e);
    var h = '<button class="g4-c g4-card g4-rv" ' + evAttr(e) + '><span class="g4-r1"><b>' + esc(e.nama) + '</b>' + evChip(e) + '</span><span class="g4-dt">' + esc(E5.dateRange(e)) + ' \u00B7 ' + nd + ' hari' + (e.lokasi ? ' \u00B7 ' + esc(e.lokasi) : '') + '</span>';
    if (run) h += '<span class="g4-r2"><span>' + rp(U) + ' dari ' + rp(T) + '</span><span>' + pct(p) + '%</span></span>' + bar(p, stOf(p));
    else h += '<span class="g4-r2"><span>Pagu ' + (T ? rp(T) : 'belum diisi') + '</span><span>' + (e.status === 'draf' ? 'Lengkapi' : '') + '</span></span>';
    return h + '</button>';
  }
  function evVis() { return E5.all().filter(function (e) { return E5.canSee(e) && (e.nama || '').trim(); }); }
  function vwSw() { return '<div class="g4-vw" role="tablist" aria-label="Tampilan event">' + [['list', 'Daftar'], ['cal', 'Kalender']].map(function (v) { return '<button role="tab" aria-selected="' + (G.ev === v[0]) + '" class="' + (G.ev === v[0] ? 'on' : '') + '" data-g4="vw" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>'; }
  function lapChip() { return '<button class="g4-chp" data-g4="lap">' + IX.sc + '<span>Laporan</span></button>'; }
  G.eo = {run: true};
  var EGR = [['draf', 'Draf'], ['wait', 'Menunggu'], ['up', 'Akan datang'], ['run', 'Berjalan'], ['done', 'Selesai']], EDOT = {draf: '#8A93A6', wait: '#C98A12', up: '#2F6FB0', run: '#1F7A31', done: '#6B7280'};
  function evGroup(e) {
    var ph = E5.phase(e);
    if (e.batal || ph === 'final' || ph === 'close') return 'done';
    if (e.status === 'draf' || e.status === 'ubah') return 'draf';
    if (e.status === 'wait') return 'wait';
    return ph === 'run' ? 'run' : 'up';
  }
  function evRow(e) {
    var T = E5.total(e), U = E5.usd(e), g = evGroup(e), right = g === 'run' || g === 'done' ? (T ? pct(U / T) + '%' : '') : (T ? rp(T) : 'Belum diisi');
    var sub = esc(E5.dateRange(e)) + ' \u00B7 ' + E5.days(e) + ' hari' + (e.status === 'ubah' ? ' \u00B7 Diminta diubah' : e.status === 'wait' && ((e.kirim || {}).oleh || e.own) !== S.cfg.user ? ' \u00B7 Minta persetujuanmu' : '');
    return '<button class="g4-ar g4-er3" ' + evAttr(e) + '><span class="g4-an"><b>' + esc(e.nama) + '</b><em>' + sub + '</em></span><span class="g4-am">' + right + '</span></button>';
  }
  function evGrp(key, label, list) {
    var op = !!G.eo[key] && list.length > 0;
    return '<div class="g4-c g4-g g4-rv' + (op ? ' open' : '') + (list.length ? '' : ' g4-gz') + '"><button class="g4-gh" data-g4="eg" data-g="' + key + '" aria-expanded="' + op + '"' + (list.length ? '' : ' aria-disabled="true"') + '><i class="g4-dot" style="background:' + EDOT[key] + '"></i>' +
      '<span class="g4-an"><b>' + label + '</b><em>' + (list.length ? list.length + ' event' : 'Tidak ada') + '</em></span><span class="g4-cv">' + IX.dn + '</span></button>' +
      (op ? '<div class="g4-gb">' + list.map(evRow).join('') + '</div>' : '') + '</div>';
  }
  function eventHTML2() {
    var evs = evVis(), g = {draf: [], wait: [], up: [], run: [], done: []};
    evs.forEach(function (e) { g[evGroup(e)].push(e); });
    g.up.sort(function (a, b) { return a.mulai < b.mulai ? -1 : 1; }); g.done.sort(function (a, b) { return a.selesai < b.selesai ? 1 : -1; });
    var chips = '<div class="g4-chs g4-rv">' + addb('Event baru', 'data-g4="enew"') + lapChip() + '</div>';
    if (!window.__LAT) chips += '<button type="button" class="g4-c g4-pdb g4-rv" data-pdopen="event"><span><b>Coba panduan event</b><small>Latihan dari buat event sampai laporan. Data contoh, tidak disimpan.</small></span>' + IX.pl.replace(/<svg([^>]*)>[\s\S]*<\/svg>/, '<svg$1><path d="M9 6l6 6-6 6"/></svg>') + '</button>';
    return calHTML(evs) + chips +
      sec('Daftar', '', EGR.map(function (r) { return evGrp(r[0], r[1], g[r[0]]); }).join(''));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function calHTML(evs) {
    var t = C.todayLocal(), k = G.cm || t.substr(0, 7), y = +k.substr(0, 4), mo = +k.substr(5, 2) - 1, first = new Date(y, mo, 1), off = (first.getDay() + 6) % 7, nd = new Date(y, mo + 1, 0).getDate(), i, cells = '';
    function on(ds) { return evs.filter(function (e) { return !e.batal && e.mulai <= ds && ds <= (e.selesai || e.mulai); }); }
    ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach(function (d) { cells += '<span class="g4-cw">' + d + '</span>'; });
    for (i = 0; i < off; i++) cells += '<span></span>';
    for (i = 1; i <= nd; i++) {
      var ds = k + '-' + pad2(i), es = on(ds), dots = es.slice(0, 3).map(function (e) { return '<i style="background:' + E5.colOf(e.nama) + '"></i>'; }).join('');
      cells += '<button class="g4-cd' + (ds === t ? ' td' : '') + (ds === G.cd ? ' sl' : '') + '" data-g4="cd" data-v="' + ds + '" aria-label="' + i + ' ' + MON[mo] + (es.length ? ', ' + es.length + ' event' : '') + '"><b>' + i + '</b><span>' + dots + '</span></button>';
    }
    var list = G.cd ? on(G.cd) : [], ttl = G.cd ? C.fmtTgl(G.cd) : '';
    return '<div class="g4-c g4-cal g4-rv"><div class="g4-cn"><button class="g4-nb" data-g4="cm" data-v="-1" aria-label="Bulan sebelumnya">' + IC.back + '</button><b>' + MON[mo] + ' ' + y + '</b><button class="g4-nb nx" data-g4="cm" data-v="1" aria-label="Bulan berikutnya">' + IC.back + '</button></div><div class="g4-cg">' + cells + '</div></div>' +
      (G.cd ? sec(ttl, '<button class="g4-lk" data-g4="cd" data-v="">Tutup</button>', list.length ? list.map(evCard).join('') : '<div class="g4-c g4-em"><b>Tidak ada event</b><p>Tidak ada event di tanggal ini.</p></div>') : '');
  }


  /* ===== v6.0.4: halaman detail event gaya baru ===== */
  function evdOpen(id) {
    G.evp = '';
    if (X.x42 && X.x42.close) { try { X.x42.close(); } catch (x) {} }
    if (X.closeOverlays) { try { X.closeOverlays(); } catch (x) {} }
    G.tab = 'event'; G.evd = id; G.evp = ''; G.sus = false; G.lap = false; S.page = null; S.stack = []; S.tab = 'laporan'; X.render(); window.scrollTo(0, 0);
  }
  X.g4evd = evdOpen; X.g4evdRefresh = function () { if (G.evd && S.tab === 'laporan' && !S.page) { var y = window.pageYOffset; X.render(); window.scrollTo(0, y); } };
  document.addEventListener('click', function (ev) { if (G.evd && ev.target.closest && ev.target.closest('[data-e5]')) setTimeout(X.g4evdRefresh, 450); });
  function evdDay(d) { try { return E5.fdy(d); } catch (x) { return d; } }
  function evdCk(c, i, can) {
    var late = !c.ok && c.d && c.d < C.todayLocal();
    return '<button class="g4-ckr' + (c.ok ? ' ok' : '') + '" data-g4="evck" data-i="' + i + '" role="checkbox" aria-checked="' + (!!c.ok) + '"' + (can ? '' : ' aria-disabled="true"') + '><i class="g4-cbx" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span class="g4-ckt"><b>' + esc(c.n) + '</b>' + (c.d ? '<small class="' + (late ? 'late' : '') + '">' + (late ? 'Terlambat, ' : 'Tenggat ') + esc(E5.fd(c.d)) + '</small>' : '') + '</span></button>';
  }
  function evdCard(e, d) {
    var T = d.T, U = d.pre ? 0 : d.Uu, ph = E5.phase(e), act = e.status === 'aktif' && !e.batal, run = act && ph === 'run', own = e.own === S.cfg.user;
    var day = function (a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5); };
    var t = C.todayLocal(), end = e.selesai || e.mulai, n = E5.days(e), p = T ? U / T : 0, left = Math.max(1, day(t, end) + 1);
    var stub = e.batal ? ['Status', 'Batal', ''] : !act ? ['Status', 'Draf', ''] : ph === 'up' ? ['Menuju', 'H-' + day(t, e.mulai), n + ' hari'] : ph === 'run' ? ['Hari', String(day(e.mulai, t) + 1), 'dari ' + n] : ['Status', ph === 'close' ? 'Tutup' : 'Selesai', n + ' hari'];
    var line = run && T > U ? 'Boleh ' + rp((T - U) / left) + ' per hari, ' + left + ' hari lagi' : ph === 'up' ? (T ? 'Belum mulai' : 'Pagu belum diisi') : U > T ? 'Melebihi pagu ' + rp(U - T) : 'Sisa ' + rp(Math.max(0, T - U));
    return '<div class="g4-tc g4-rv" style="--ec:' + esc(d.tc || '#1B2A4A') + '"><div class="g4-tcbg" aria-hidden="true">' + (d.cov ? '<img src="' + esc(d.cov) + '" alt="">' : '') + '</div>' +
      '<div class="g4-tcm"><b class="g4-tcn">' + esc(e.nama) + '</b><span class="g4-tcs">' + esc(E5.dateRange(e)) + (e.lokasi ? ' \u00B7 ' + esc(e.lokasi) : '') + '</span>' +
      '<small>' + (d.pre ? 'Pagu' : 'Terpakai') + '</small><b class="g4-tcv">' + rp(d.pre ? T : U) + '</b>' +
      (d.pre ? '' : '<span class="g4-tcb"><i style="width:' + (Math.min(1, p) * 100).toFixed(1) + '%"' + (p > 1 ? ' class="bad"' : '') + '></i></span><span class="g4-tcr"><span>dari ' + rp(T) + '</span><span>' + pct(p) + '%</span></span>') +
      '<span class="g4-tcl">' + line + '</span></div>' +
      '<div class="g4-tcst"><small>' + stub[0] + '</small><b class="' + (stub[1].length > 4 ? 'w' : '') + '">' + stub[1] + '</b><small>' + stub[2] + '</small></div>' +
      (own && !e.batal ? '<button class="g4-tcam" data-e5="hcov" data-v="' + esc(e.id) + '" aria-label="' + (d.cov ? 'Ganti foto latar' : 'Tambah foto latar') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg></button>' : '') + '</div>';
  }
  function evdHTML() {
    var e = E5.get(G.evd); if (!e) { G.evd = ''; return eventHTML2(); }
    var d = X.e5.pdfData(e), T = d.T, U = d.pre ? 0 : d.Uu, ph = E5.phase(e), act = e.status === 'aktif' && !e.batal, run = act && ph === 'run', can = act && ph !== 'final' && !e.fp, own = e.own === S.cfg.user;
    var signed = !e.batal && !!(e.fin || e.fp), open = act && !e.fin && !e.fp, E6 = X.ev6, p = T ? U / T : 0, left = Math.max(1, (function () { var a = new Date(C.todayLocal() + 'T00:00:00'), b = new Date((e.selesai || e.mulai) + 'T00:00:00'); return Math.round((b - a) / 864e5) + 1; })());
    var h = '<div class="g4 g4p g4s" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">';
    h += evdCard(e, d);
    if (e.batal) h += '<div class="g4-c g4-nt bad"><b>Dibatalkan</b><p>' + esc(e.batal.oleh) + ' \u00B7 ' + esc(E5.fd(e.batal.tgl)) + '. Transaksi tetap di event dan tidak masuk budget bulanan.</p></div>';
    if (act && e.fp && !e.fin) h += '<div class="g4-c g4-nt warn">' + (own ? '<b>Menunggu tanda tangan ' + esc(E5.partner(e.own)) + '</b><p>Pencatatan dikunci sampai ditandatangani.</p><button class="g4-b2" data-e5="fpull" data-v="' + esc(e.id) + '">Tarik kembali</button>' : '<b>' + esc(e.own) + ' meminta tanda tanganmu</b><p>Baca dulu laporan drafnya, lalu tanda tangani.</p><div class="g4-ff"><button class="g4-b2" data-e5="fsno" data-v="' + esc(e.id) + '">Minta ubah</button><button class="g4-b1" data-e5="fsign" data-v="' + esc(e.id) + '">Tanda tangani</button></div>') + '</div>';
    if (e.fin) h += '<div class="g4-c g4-nt ok"><b>Laporan disahkan</b><p>Disahkan ' + esc(E5.fd(e.fin.tgl)) + (e.fin.ok2 ? ', ditandatangani ' + esc(e.fin.ok2.oleh) : '') + '. Isi event terkunci.</p>' + (own ? '<button class="g4-b2" data-ev6="reopen" data-v="' + esc(e.id) + '">Buka kembali</button>' : '') + '</div>';
    if (act && (ph === 'close' || ph === 'final') && !e.fin && !e.fp) h += '<div class="g4-c g4-nt warn"><b>' + (ph === 'close' ? 'Masa tutup' : 'Belum disahkan') + '</b><p>' + (ph === 'close' ? 'Masukkan transaksi yang telat dan lengkapi dokumentasi, lalu finalisasi.' : 'Masa tutup sudah lewat, jadi pencatatan terkunci. Lengkapi dokumentasi lalu finalisasi.') + (own ? '' : ' Finalisasi dilakukan ' + esc(e.own) + '.') + '</p>' + (own ? '<button class="g4-b1" data-e5="fin" data-v="' + esc(e.id) + '">Finalisasi</button>' : '') + '</div>';
    h += '<div class="g4-acs g4-rv">' + (can ? '<button class="g4-ac" data-g4="evcat">' + IX.pl + '<span>Catat</span></button>' : '') + (can && own ? '<button class="g4-ac" data-g4="evpl">' + IX.ed + '<span>Ubah rencana</span></button>' : '') + (signed ? '<button class="g4-ac" data-g4="evrep">' + IX.sc + '<span>' + (e.fin ? 'Laporan' : 'Laporan draf') + '</span></button>' : '') + '</div>';
    if (act && !signed && ph !== 'up') h += '<p class="ev6-lock">Laporan tersedia setelah ditandatangani.</p>';
    /* persiapan */
    var cl = (e.cl || []).map(function (c, i) { return {c: c, i: i}; }), dn = cl.filter(function (x) { return x.c.ok; }).length;
    cl.sort(function (a, b) { return (a.c.ok ? 1 : 0) - (b.c.ok ? 1 : 0) || ((a.c.d || '9') < (b.c.d || '9') ? -1 : 1); });
    h += sec('Persiapan', cl.length ? '<span class="g4-pg">' + dn + ' dari ' + cl.length + ' selesai</span>' : '',
      cl.length ? '<div class="g4-c g4-rows g4-cks">' + cl.map(function (x) { return evdCk(x.c, x.i, can); }).join('') + '</div>' : '<div class="g4-c g4-em"><b>Belum ada persiapan</b><p>Tambahkan daftar yang perlu disiapkan sebelum hari H.</p>' + (can && own ? '<button class="g4-b2" data-g4="evpl">Tambah persiapan</button>' : '') + '</div>');
    /* agenda */
    var ag = (d.days || []).filter(function (x) { return x.rows && x.rows.length; });
    var gen = (e.ag || []).filter(function (a) { return !a.d; });
    h += sec('Agenda', '', ag.length ? ag.map(function (x) { return '<div class="g4-c g4-evd-d' + (x.today ? ' td' : '') + '"><div class="g4-evd-h"><b>' + esc(x.label) + '</b><span>' + (x.today ? 'Hari ini' : 'Hari ke-' + x.k) + '</span></div>' + x.rows.map(function (r) { var body = '<em>' + esc(r.t || '') + '</em><span><b>' + esc(r.n) + '</b>' + (r.l ? '<small>' + esc(r.l) + '</small>' : '') + (E6 ? E6.agNote(r, open && ph !== 'up') : '') + '</span>'; return open && ph !== 'up' && r.id ? '<button class="g4-evd-r ev6-ag" data-e5="agk" data-v="' + esc(e.id) + '" data-n="' + esc(r.id) + '">' + body + '</button>' : '<div class="g4-evd-r">' + body + '</div>'; }).join('') + '</div>'; }).join('') : '<div class="g4-c g4-em"><b>Belum ada agenda</b><p>Agenda muncul per hari di sini.</p>' + (can && own ? '<button class="g4-b2" data-g4="evpl">Tambah agenda</button>' : '') + '</div>');
    /* biaya */
    var cs = d.cats || [];
    if (cs.length || d.un) h += sec('Biaya per kelompok', '', '<div class="g4-c g4-rows">' + cs.map(function (c) { var q = c.plan ? c.act / c.plan : 0; return '<div class="g4-evd-b"><span><b>' + esc(c.g) + '</b><small>' + rp(c.act) + ' dari ' + rp(c.plan) + '</small></span>' + bar(q, stOf(q)) + '</div>'; }).join('') + (E6 && open ? E6.offRows(e) : '') + '</div>');
    /* transaksi */
    var tl = (d.txl || []).slice().reverse();
    h += sec('Transaksi', tl.length ? '<span class="g4-pg">' + tl.length + ' catatan</span>' : '', tl.length ? '<div class="g4-c g4-rows">' + tl.slice(0, 6).map(function (x) { return '<div class="g4-evd-x"><span><b>' + esc(x.name) + '</b><small>' + esc(E5.fd(x.d)) + (x.pos ? ' \u00B7 ' + esc(x.pos) : '') + '</small></span><em>' + rp(x.amt) + '</em></div>'; }).join('') + (tl.length > 6 ? '<p class="g4-none">+ ' + (tl.length - 6) + ' transaksi lain ada di tab Transaksi.</p>' : '') + '</div>' : '<div class="g4-c g4-em"><b>Belum ada transaksi</b><p>Pilih event ini saat mencatat pengeluaran.</p></div>');
    if (E6 && act) h += E6.dok(e, sec);
    /* info */
    h += sec('Info', '', '<div class="g4-c g4-eq g4-eq2"><span><small>Sumber dana</small><b>' + esc(d.src || 'Uang bulanan') + '</b></span><span><small>Peserta</small><b>' + (e.shared ? 'Bersama, ' + (e.who || []).length + ' orang' : 'Pribadi') + '</b></span><span><small>Tanggal</small><b>' + esc(E5.dateRange(e)) + '</b></span><span><small>Tag</small><b>#' + esc(X.e5.tagOf(e) || '-') + '</b></span></div>');
    if (!e.batal && (ph === 'close' || ph === 'final')) h += '<button class="g4-b2 g4-full ev6-again" data-e5="again" data-v="' + esc(e.id) + '">Pakai lagi untuk event baru</button>';
    return h + '</div>';
  }
  /* --- halaman Lengkapi event --- */
  function evpHTML() {
    var e = E5.get(G.evp); if (!e) { G.evp = ''; return eventHTML2(); }
    var T = E5.total(e), pn = E5.partner(e.own), ro = e.status === 'wait', nA = (e.ag || []).length, nP = (e.pos || []).length, nC = (e.cl || []).length, dn2 = (nA ? 1 : 0) + (nP ? 1 : 0) + (nC ? 1 : 0);
    var sb = E5.srcBal(e), kur = sb != null ? Math.max(0, T - sb) : 0;
    function row(act, ttl, val, hint, ck, lock) { return '<button class="g4-row g4-sr g4-er2" data-g4="' + act + '"' + (lock ? ' aria-disabled="true"' : '') + '><span class="g4-r1"><b>' + (ck != null ? '<i class="g4-ck' + (ck ? ' ok' : '') + '" aria-hidden="true">' + (ck ? '\u2713' : '') + '</i>' : '') + ttl + '</b><em class="g4-vl">' + val + '</em></span>' + (hint ? '<span class="g4-r2"><span>' + hint + '</span></span>' : '') + '</button>'; }
    var h = '<div class="g4 g4p g4s" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">';
    h += '<div class="g4-c g4-sm"><div class="g4-sm1"><small>Total biaya</small>' + evChip(e) + '</div><b class="g4-big">' + (T ? rp(T) : 'Belum diisi') + '</b>' +
      '<div class="g4-eq g4-eq2"><span><small>Tanggal</small><b>' + esc(E5.dateRange(e)) + '</b></span><span><small>Lama</small><b>' + E5.days(e) + ' hari</b></span><span><small>Sumber dana</small><b>' + esc(E5.srcLab(e)) + '</b></span></div>' +
      (kur ? '<p class="g4-sh1 out">Saldo sumber dana kurang ' + rp(kur) + '</p>' : '<p class="g4-sh1">' + (T ? 'Biaya tidak dihitung ke budget bulanan, tapi mengurangi Arus kas.' : 'Tambahkan biaya supaya pagu event terlihat.') + '</p>') + '</div>';
    h += sec('Dasar', '', '<div class="g4-c g4-rows">' +
      row('ei', 'Nama, tanggal, lokasi', esc(e.lokasi || 'Tanpa lokasi'), '', null, ro) +
      row('ep', 'Peserta', e.shared ? 'Bersama, ' + (e.who || []).length + ' orang' : 'Pribadi', '', null, ro) +
      row('es', 'Sumber dana', esc(E5.srcLab(e)), '', null, ro) + '</div>');
    h += sec('Lengkapi event', '<span class="g4-pg">' + dn2 + ' dari 3 terisi</span>',
      '<div class="g4-c g4-rows">' +
      row('ea', 'Agenda', nA ? nA + ' kegiatan' : 'Belum ada', 'Sepanjang event atau per hari', !!nA, ro) +
      row('eb', 'Biaya', nP ? nP + ' pos' : 'Belum ada', nP ? rp(T) + ' dari pos yang kamu isi' : 'Pos biaya dan perkiraannya', !!nP, ro) +
      row('ec', 'Persiapan', nC ? (e.cl.filter(function (c) { return c.ok; }).length) + ' dari ' + nC + ' selesai' : 'Belum ada', 'Checklist sebelum hari H', !!nC, ro) + '</div>');
    h += '<div class="g4-c g4-send">';
    if (ro) h += '<p>Terkirim. Event aktif setelah ' + esc(pn) + ' menyetujui.</p><button class="g4-b2 g4-full" data-g4="ego">Lihat status</button>';
    else h += '<button class="g4-b1 g4-full" data-g4="ego">' + (pn ? 'Ajukan persetujuan ' + esc(pn) : 'Aktifkan event') + '</button><p>' + (T ? '' : 'Biaya belum diisi, pagu event Rp 0. ') + 'Bagian yang belum terisi bisa dilengkapi setelah event aktif.</p><button class="g4-lk g4-dl" data-g4="edl">Hapus draf</button>';
    return h + '</div></div>';
  }
  /* --- halaman Ubah rencana (event yang sudah disetujui) --- */
  function edHTML(e) {
    E5.editing(e.id);
    var T = E5.total(e), today = C.todayLocal(), end = e.selesai || e.mulai, def = today >= e.mulai && today <= end ? today : e.mulai, txs = E5.txs(e);
    function row(attr, ttl, val, hint) { return '<button class="g4-row g4-sr g4-er2" ' + attr + '><span class="g4-r1"><b>' + ttl + '</b><em class="g4-vl">' + val + '</em></span>' + (hint ? '<span class="g4-r2"><span>' + hint + '</span></span>' : '') + '</button>'; }
    function box(rows, empty, label, attr) { return (rows ? '<div class="g4-c g4-rows">' + rows + '</div>' : '<p class="g4-ed-em">' + empty + '</p>') + '<button class="g4-b2 g4-full g4-ed-add" ' + attr + '>' + label + '</button>'; }
    var h = '<div class="g4 g4p g4s g4ed" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '"><p class="g4-ed-note">Perubahan langsung tersimpan' + (e.shared ? ', tanpa persetujuan ulang' : '') + '.</p>';
    h += sec('Dasar', '', '<div class="g4-c g4-rows">' + row('data-g4="ewz" data-v="1"', 'Nama dan jenis', esc(e.nama)) + row('data-g4="ewz" data-v="2"', 'Tanggal dan lokasi', esc(E5.dateRange(e)), esc(e.lokasi || 'Tanpa lokasi')) + row('data-g4="ewz" data-v="3"', 'Peserta', e.shared ? 'Bersama, ' + (e.who || []).length + ' orang' : 'Pribadi') + row('data-g4="ewz" data-v="4"', 'Sumber dana', esc(E5.srcLab(e))) + '</div>');
    var ags = (e.ag || []).map(function (a, i) { return {a: a, i: i}; }).sort(function (x, y) { return (x.a.d + x.a.t) < (y.a.d + y.a.t) ? -1 : 1; });
    h += sec('Agenda', ags.length ? '<span class="g4-pg">' + ags.length + ' kegiatan</span>' : '', box(ags.map(function (x) { return row('data-e5="age" data-v="' + x.i + '"', esc(x.a.n), esc(x.a.t || ''), esc(E5.fdy(x.a.d) + (x.a.l ? ', ' + x.a.l : ''))); }).join(''), 'Belum ada agenda.', 'Tambah agenda', 'data-e5="agadd" data-v="' + def + '"'));
    h += sec('Biaya', '<span class="g4-pg">' + rp(T) + '</span>', box((e.pos || []).map(function (p) { var a = p.m === 'r' ? (p.items || []).reduce(function (t, i) { return t + (+i.q || 0) * (+i.h || 0); }, 0) : +p.a || 0, u = txs.filter(function (x) { return x._ep === p.id; }).reduce(function (t, x) { return t + (+x.Jumlah || 0); }, 0), cat = p.g ? p.g + (p.s && p.s !== p.g ? ' \u00B7 ' + p.s : '') : 'Belum berkategori'; return row('data-e5="pe" data-v="' + esc(p.id) + '"', esc(p.n), rp(a), esc(cat) + (p.m === 't' && p.dt ? ', jatuh tempo ' + esc(E5.fd(p.dt)) : '') + (u ? ', terpakai ' + rp(u) : '')); }).join(''), 'Belum ada pos biaya.', 'Tambah biaya', 'data-e5="pe" data-v=""'));
    h += sec('Persiapan', '', box((e.cl || []).map(function (c, i) { return row('data-e5="ce" data-v="' + i + '"', esc(c.n), c.ok ? 'Selesai' : esc(E5.fd(c.d)), c.pic ? esc(c.pic) : ''); }).join(''), 'Belum ada persiapan.', 'Tambah persiapan', 'data-e5="ce" data-v=""'));
    return h + '<button class="g4-b1 g4-full g4-ed-ok" data-g4="edx">Selesai</button></div>';
  }
  /* --- sheet event --- */
  var EN = null, EB = null;
  function enHTML() {
    return '<h3>Event baru</h3><p class="g4-hint">Cukup empat isian. Peserta, sumber dana, agenda, dan biaya dilengkapi sesudahnya.</p>' +
      '<label class="g4-fl" for="g4-en">Nama event</label><input id="g4-en" class="g4-tin" maxlength="60" autocomplete="off" placeholder="mis. Liburan Bali" value="' + esc(EN.n) + '">' +
      '<label class="g4-fl">Jenis</label><div class="g4-qcs">' + E5.JN.map(function (j) { return '<button class="g4-qc' + (EN.j === j[0] ? ' on' : '') + '" data-g4s="ej" data-v="' + j[0] + '" aria-pressed="' + (EN.j === j[0]) + '">' + j[1] + '</button>'; }).join('') + '</div>' +
      '<div class="g4-2c"><div><label class="g4-fl" for="g4-em">Mulai</label><input id="g4-em" class="g4-tin" type="date" value="' + EN.m + '"></div><div><label class="g4-fl" for="g4-ee">Selesai</label><input id="g4-ee" class="g4-tin" type="date" value="' + EN.s + '"></div></div>' +
      '<label class="g4-fl" for="g4-eba">Perkiraan biaya <span class="g4-op">opsional</span></label><div class="g4-amt"><span>Rp</span><input id="g4-eba" inputmode="numeric" autocomplete="off" placeholder="0" value="' + th(EN.b) + '"></div>' +
      (EN.err ? '<p class="g4-er">' + EN.err + '</p>' : '') + '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="enok">Buat event</button></div>';
  }
  function enRead() { var g = function (i) { var x = $q(i); return x ? x.value : ''; }; EN.n = g('#g4-en'); EN.m = g('#g4-em') || EN.m; EN.s = g('#g4-ee') || EN.s; EN.b = num(g('#g4-eba')); }
  function enOpen() {
    var t = C.todayLocal(), d = new Date(t + 'T00:00'); d.setDate(d.getDate() + 30); var m = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); d.setDate(d.getDate() + 2);
    EN = {n: '', j: 'lib', m: m, s: d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()), b: 0, err: ''}; sOpen('en', enHTML());
  }
  function enDo() {
    enRead(); if (EN.n.trim().length < 2) { EN.err = 'Isi nama event.'; sBody(enHTML()); return; }
    if (EN.s < EN.m) { EN.err = 'Tanggal selesai tidak boleh sebelum mulai.'; sBody(enHTML()); return; }
    var e = E5.blank(); e.nama = EN.n.trim(); e.jenis = EN.j; e.mulai = EN.m; e.selesai = EN.s; e.tag = '#' + E5.uniqTag(e);
    if (EN.b > 0) e.pos = [{id: E5.rid('p'), g: 'Lainnya', n: 'Perkiraan biaya', m: 'p', a: EN.b}];
    var id = E5.put(e, true); sClose(); G.tab = 'event'; G.evp = id; X.render(); window.scrollTo(0, 0);
  }
  function evUpd(fn) { var e = E5.get(G.evp); if (!e) return; var x = JSON.parse(JSON.stringify(e)); fn(x); E5.put(x, true); }
  function eiHTML(e) {
    var s = EN;
    return '<h3>Nama, tanggal, lokasi</h3><label class="g4-fl" for="g4-en">Nama event</label><input id="g4-en" class="g4-tin" maxlength="60" value="' + esc(s.n) + '">' +
      '<label class="g4-fl">Jenis</label><div class="g4-qcs">' + E5.JN.map(function (j) { return '<button class="g4-qc' + (s.j === j[0] ? ' on' : '') + '" data-g4s="ej" data-v="' + j[0] + '" aria-pressed="' + (s.j === j[0]) + '">' + j[1] + '</button>'; }).join('') + '</div>' +
      '<div class="g4-2c"><div><label class="g4-fl" for="g4-em">Mulai</label><input id="g4-em" class="g4-tin" type="date" value="' + s.m + '"></div><div><label class="g4-fl" for="g4-ee">Selesai</label><input id="g4-ee" class="g4-tin" type="date" value="' + s.s + '"></div></div>' +
      '<label class="g4-fl" for="g4-elk">Lokasi <span class="g4-op">opsional</span></label><input id="g4-elk" class="g4-tin" maxlength="60" value="' + esc(s.l || '') + '">' +
      (s.err ? '<p class="g4-er">' + s.err + '</p>' : '') + '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="eisv">Simpan</button></div>';
  }
  function epHTML(e) {
    var us = E5.users(), w = EN.who;
    return '<h3>Peserta</h3><p class="g4-hint">Event bersama bisa dicatat oleh semua peserta. Laporan akhir difinalkan oleh pembuat event.</p><div class="g4-sg2" role="tablist">' +
      [[1, 'Bersama'], [0, 'Pribadi']].map(function (m) { return '<button role="tab" aria-selected="' + (!!EN.sh === !!m[0]) + '" class="' + (!!EN.sh === !!m[0] ? 'on' : '') + '" data-g4s="esh" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      (EN.sh ? '<label class="g4-fl">Peserta</label><div class="g4-qcs">' + us.map(function (u) { var on = w.indexOf(u) >= 0; return '<button class="g4-qc' + (on ? ' on' : '') + '" data-g4s="ew" data-v="' + esc(u) + '" aria-pressed="' + on + '">' + esc(u) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="epsv">Simpan</button></div>';
  }
  function esHTML(e) {
    var o = ['_bulanan'].concat(E5.srcOpts());
    return '<h3>Sumber dana</h3><p class="g4-hint">Tidak dihitung ke budget bulanan, tapi mengurangi Arus kas.</p>' + o.map(function (n) { var on = (EN.src || '_bulanan') === n; return '<button class="g4-po' + (on ? ' on' : '') + '" data-g4s="esr" data-v="' + esc(n) + '" aria-pressed="' + on + '"><b>' + (n === '_bulanan' ? 'Uang bulanan' : esc(n)) + '</b><em>' + (on ? '\u2713 dipakai' : '') + '</em></button>'; }).join('') +
      '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="essv">Simpan</button></div>';
  }
  function ebHTML(e) {
    if (EB && EB.edit) {
      var x = EB;
      return '<div class="g4-pk"><button class="g4-bk" data-g4s="ebback" aria-label="Kembali">' + IC.back + '</button><h3>' + (x.id ? 'Ubah biaya' : 'Tambah biaya') + '</h3></div>' +
        '<label class="g4-fl" for="g4-ebn">Nama biaya</label><input id="g4-ebn" class="g4-tin" maxlength="60" value="' + esc(x.n) + '" placeholder="mis. Penginapan">' +
        (x.ro ? '<p class="g4-hint">Biaya ini dihitung dari rincian. Ubah lewat langkah Agenda dan biaya.</p>' : '<label class="g4-fl" for="g4-eba">Nominal</label><div class="g4-amt"><span>Rp</span><input id="g4-eba" inputmode="numeric" autocomplete="off" placeholder="0" value="' + th(x.a) + '"></div>') +
        (x.err ? '<p class="g4-er">' + x.err + '</p>' : '') + '<div class="g4-ff">' + (x.id ? '<button class="g4-b3' + (x.del ? ' on' : '') + '" data-g4s="ebdl">' + (x.del ? 'Ketuk lagi untuk menghapus' : 'Hapus') + '</button>' : '') + '<button class="g4-b2" data-g4s="ebback">Batal</button><button class="g4-b1" data-g4s="ebsv">Simpan</button></div>';
    }
    var have = (e.pos || []).map(function (p) { return String(p.n).toLowerCase(); }), sg = E5.sgOf(e).pos.filter(function (p) { return have.indexOf(p[0].toLowerCase()) < 0; });
    return '<h3>Biaya event</h3><p class="g4-hint">Total ' + rp(E5.total(e)) + '. Ketuk pos untuk mengubah nominalnya.</p>' +
      ((e.pos || []).length ? (e.pos || []).map(function (p) { var a = p.m === 'r' ? (p.items || []).reduce(function (t, i) { return t + (+i.q || 0) * (+i.h || 0); }, 0) : +p.a || 0; return '<button class="g4-po" data-g4s="ebe" data-v="' + esc(p.id) + '"><b>' + esc(p.n) + '</b><em>' + rp(a) + '</em></button>'; }).join('') : '<p class="g4-none">Belum ada pos biaya.</p>') +
      (sg.length ? '<label class="g4-fl">Saran untuk jenis ini</label><div class="g4-qcs">' + sg.map(function (p) { return '<button class="g4-qc" data-g4s="ebs" data-v="' + esc(p[0]) + '">+ ' + esc(p[0]) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Tutup</button><button class="g4-b1" data-g4s="ebn">Tambah biaya</button></div>';
  }
  function evS(a, v, b) {
    if (a === 'info') { popOpen(v); return true; }
    if (a === 'popx') { popClose(); return true; }
    if (SH.name === 'ei') return wzS(a, v);
    var e = E5.get(G.evp);
    if (a === 'ej') { if (SH.name === 'en') enRead(); else eiRead(); EN.j = v; sBody(SH.name === 'en' ? enHTML() : eiHTML()); return true; }
    if (SH.name === 'en') { if (a === 'enok') { enDo(); return true; } return false; }
    if (!e) return false;
    if (a === 'eisv') { eiRead(); if (EN.n.trim().length < 2) { EN.err = 'Isi nama event.'; sBody(eiHTML()); return true; } if (EN.s < EN.m) { EN.err = 'Tanggal selesai tidak boleh sebelum mulai.'; sBody(eiHTML()); return true; } evUpd(function (x) { x.nama = EN.n.trim(); x.jenis = EN.j; x.mulai = EN.m; x.selesai = EN.s; x.lokasi = EN.l.trim(); }); sClose(); X.render(); return true; }
    if (a === 'esh') { EN.sh = +v; sBody(epHTML()); return true; }
    if (a === 'ew') { var i = EN.who.indexOf(v); if (i >= 0) EN.who.splice(i, 1); else EN.who.push(v); sBody(epHTML()); return true; }
    if (a === 'epsv') { if (EN.sh && !EN.who.length) EN.who = [e.own]; evUpd(function (x) { x.shared = EN.sh ? 1 : 0; x.who = EN.sh ? EN.who.slice() : []; }); sClose(); X.render(); return true; }
    if (a === 'esr') { EN.src = v; sBody(esHTML()); return true; }
    if (a === 'essv') { evUpd(function (x) { x.src = EN.src === '_bulanan' ? '' : EN.src; }); sClose(); X.render(); return true; }
    if (a === 'ebe') { var p = (e.pos || []).filter(function (q) { return q.id === v; })[0]; if (!p) return true; EB = {edit: 1, id: p.id, n: p.n, a: +p.a || 0, ro: p.m === 'r', err: '', del: false}; sBody(ebHTML(e)); return true; }
    if (a === 'ebn') { EB = {edit: 1, id: null, n: '', a: 0, err: '', del: false}; sBody(ebHTML(e)); return true; }
    if (a === 'ebs') { EB = {edit: 1, id: null, n: v, a: 0, err: '', del: false}; sBody(ebHTML(e)); var q = $q('#g4-eba'); if (q) q.focus(); return true; }
    if (a === 'ebback') { EB = null; sBody(ebHTML(e)); return true; }
    if (a === 'ebdl') { ebRead(); if (!EB.del) { EB.del = true; sBody(ebHTML(e)); return true; } var id = EB.id; evUpd(function (x) { x.pos = x.pos.filter(function (q) { return q.id !== id; }); }); EB = null; sBody(ebHTML(E5.get(G.evp))); X.render(); return true; }
    if (a === 'ebsv') { ebRead(); if (!EB.n.trim()) { EB.err = 'Isi nama biaya.'; sBody(ebHTML(e)); return true; } if (!EB.ro && !(EB.a > 0)) { EB.err = 'Isi nominal.'; sBody(ebHTML(e)); return true; } var s = EB; evUpd(function (x) { x.pos = x.pos || []; if (s.id) x.pos = x.pos.map(function (q) { return q.id === s.id ? Object.assign({}, q, {n: s.n.trim(), a: s.ro ? q.a : s.a}) : q; }); else x.pos.push({id: E5.rid('p'), g: E5.gGuess(s.n), n: s.n.trim(), m: 'p', a: s.a}); }); EB = null; sBody(ebHTML(E5.get(G.evp))); X.render(); return true; }
    if (a === 'eddl') { evUpd(function (x) { x.aktif = false; x.hps = {oleh: S.cfg.user, tgl: C.todayLocal(), nama: x.nama}; }); sClose(); G.evp = ''; X.render(); window.scrollTo(0, 0); return true; }
    return false;
  }
  function eiRead() { var g = function (i) { var x = $q(i); return x ? x.value : ''; }; EN.n = g('#g4-en'); EN.m = g('#g4-em') || EN.m; EN.s = g('#g4-ee') || EN.s; EN.l = g('#g4-elk'); }
  function ebRead() { var n = $q('#g4-ebn'), a = $q('#g4-eba'); if (n) EB.n = n.value; if (a) EB.a = num(a.value); }
  function evI(t, ev) {
    if (SH.name === 'ei') { if (t.id === 'g4-en') EI.n = t.value; else if (t.id === 'g4-etg') { EI.tag = t.value; EI.tagAuto = false; } return; }
    if (t.id === 'g4-eba' || t.id === 'g4-ebb') { var n = num(t.value); t.value = th(n); if (EB) EB.a = n; }
    if (t.id === 'g4-eba' && SH.name === 'en') EN.b = num(t.value);
  }
  /* klik halaman */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-g4]'); if (!el || !el.closest('#app')) return; var a = el.dataset.g4, v = el.dataset.v, e = G.evp ? E5.get(G.evp) : null;
    if (a === 'enew') newEvent();
    else if (a === 'evp') { G.evp = el.dataset.id; X.render(); window.scrollTo(0, 0); }
    else if (a === 'evd') evdOpen(el.dataset.id);
    else if (a === 'evdx') { G.evd = ''; X.render(); window.scrollTo(0, 0); }
    else if (a === 'evcat' && G.evd) { var ec = E5.get(G.evd); if (ec) X.openForm({jenis: 'Expense', tag: X.e5.tagOf(ec)}); }
    else if (a === 'evpl' && G.evd) { var lk = E5.get(G.evd); if (lk && (lk.fp || lk.fin || lk.batal)) { if (X.toast) X.toast('Terkunci, laporan sudah ditandatangani.'); return; } G.evp = G.evd; X.render(); window.scrollTo(0, 0); }
    else if (a === 'edx') { G.evp = ''; X.render(); window.scrollTo(0, 0); }
    else if (a === 'evrep' && G.evd && X.e5.repSheetOf) X.e5.repSheetOf(G.evd);
    else if (a === 'evck' && G.evd) {
      var ee = E5.get(G.evd), ci = +el.dataset.i; if (!ee || !(ee.cl || [])[ci]) return;
      if (el.getAttribute('aria-disabled') === 'true') { if (X.toast) X.toast('Event ini tidak bisa diubah lagi.'); return; }
      var xx = JSON.parse(JSON.stringify(ee)); xx.cl[ci].ok = xx.cl[ci].ok ? 0 : 1; xx.cl[ci].oleh = S.cfg.user; E5.put(xx, true); var y0 = window.pageYOffset; X.render(); window.scrollTo(0, y0);
    }
    else if (a === 'evx') { discardBlank(); G.evp = ''; X.render(); window.scrollTo(0, 0); }
    else if (a === 'eg') { if (el.getAttribute('aria-disabled') !== 'true') { G.eo[el.dataset.g] = !G.eo[el.dataset.g]; X.render(); } }
    else if (a === 'cm') { var k = G.cm || C.todayLocal().substr(0, 7), d = new Date(+k.substr(0, 4), +k.substr(5, 2) - 1 + (+v), 1); G.cm = d.getFullYear() + '-' + pad2(d.getMonth() + 1); G.cd = ''; X.render(); }
    else if (a === 'cd') { G.cd = (G.cd === v ? '' : v); X.render(); }
    else if (e && (a === 'ei' || a === 'ep' || a === 'es' || a === 'eb') && el.getAttribute('aria-disabled') !== 'true') {
      if (a === 'ei') { EN = {n: e.nama, j: e.jenis || 'lib', m: e.mulai, s: e.selesai, l: e.lokasi || '', err: ''}; sOpen('ei', eiHTML(e)); }
      else if (a === 'ep') { EN = {sh: e.shared ? 1 : 0, who: (e.who && e.who.length ? e.who : E5.users()).slice()}; sOpen('ep', epHTML(e)); }
      else if (a === 'es') { EN = {src: e.src || '_bulanan'}; sOpen('es', esHTML(e)); }
      else { EB = null; sOpen('eb', ebHTML(e)); }
    }
    else if (e && (a === 'ea' || a === 'ec') && el.getAttribute('aria-disabled') !== 'true') E5.openPlan(e.id, 1);
    else if (e && a === 'ego') E5.openPlan(e.id, 2);
    else if (e && a === 'edl') sOpen('ed', '<h3>Hapus draf ini?</h3><p class="g4-hint">' + esc(e.nama) + ' dihapus dari daftar event. Tidak ada transaksi yang terhubung dengan draf.</p><div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1 g4-dng" data-g4s="eddl">Hapus draf</button></div>');
    else if (a === 'ea' || a === 'ec') { /* terkunci */ if (X.toast) X.toast('Terkunci selama menunggu persetujuan.'); }
  });

  /* ================= Susun event (G4 revisi 6) ================= */
  var EI = null;
  var JLEG = {haj: 'pes', ult: 'pes'};
  function jnLab(k) { k = JLEG[k] || k; var r = E5.JN.filter(function (j) { return j[0] === k; })[0]; return r ? r[1] : 'Belum dipilih'; }
  var INFO = {
    umum: ['Informasi umum', 'Data dasar event: namanya, jenisnya, kapan, siapa yang terlibat, dan dari mana dananya. Cukup diisi sekali dan bisa diubah lagi selama masih draf.'],
    detail: ['Detail agenda', 'Rencana kegiatan, biaya, dan persiapan. Boleh garis besar untuk event kecil, atau rinci per hari untuk event besar.'],
    jenis: ['Jenis event', 'Jenis menyiapkan saran biaya dan persiapan yang umum untuk event itu. Semua saran bisa diubah atau dihapus. Pilih Lainnya bila tidak ada yang cocok.'],
    tanggal: ['Tanggal', 'Tanggal menentukan tampilan kalender, jumlah hari agenda, dan kapan event dianggap berjalan atau selesai.'],
    pemilik: ['Pemilik', 'Pemilik menanggung biaya event dan memfinalkan laporannya. Bawaannya pembuat event, tetapi bisa dialihkan ke pasangan. Permintaan persetujuan dikirim ke pihak yang lain.'],
    peserta: ['Peserta', 'Peserta bisa mencatat transaksi ke event ini. Pilih Pribadi bila hanya pemilik yang memakainya.'],
    sumber: ['Sumber dana', 'Biaya event tidak dihitung ke budget bulanan. Biayanya mengurangi saldo akun yang dipilih, atau Arus kas bulan itu bila memakai Uang bulanan.'],
    tag: ['Tag', 'Tag menandai transaksi milik event ini, misalnya #LiburanBali2027. Satu tag hanya untuk satu event dan bisa diganti.']
  };
  function infoBtn(k, cls) { return '<button class="g4-i' + (cls ? ' ' + cls : '') + '" data-g4s="info" data-v="' + k + '" aria-label="Penjelasan ' + esc(INFO[k][0]) + '">' + IX.inf + '</button>'; }
  function infoPage(k) { return '<button class="g4-i" data-g4="inf" data-v="' + k + '" aria-label="Penjelasan ' + esc(INFO[k][0]) + '">' + IX.inf + '</button>'; }
  function popOpen(k) { var o = ov(); o.querySelector('#g4-pop').innerHTML = '<div class="g4-pc" role="dialog" aria-modal="true" data-g4s="noop"><b>' + esc(INFO[k][0]) + '</b><p>' + esc(INFO[k][1]) + '</p><button class="g4-b1" data-g4s="popx">Mengerti</button></div>'; o.classList.add('pop-on'); }
  function popClose() { if (OV) OV.classList.remove('pop-on'); }
  /* contoh ketikan */
  var TYP = {
    nama: ['Liburan Bali', 'Ulang tahun Manjiro', 'Check up tahunan', 'Renovasi dapur', 'Arisan keluarga'],
    lokasi: ['Ubud, Bali', 'Rumah', 'RS Siloam Bekasi', 'Rumah nenek di Malang'],
    tag: ['#LiburanBali2027', '#CheckUp2027', '#RenovasiDapur'],
    biaya: ['Penginapan', 'Konsumsi', 'Tiket masuk', 'Tukang'],
    nominal: ['500.000', '2.500.000', '750.000']
  };
  function typeAll() {
    if (!OV) return;
    [].forEach.call(OV.querySelectorAll('[data-typ]'), function (el) {
      if (el.dataset.tp) return; el.dataset.tp = '1'; var L = TYP[el.dataset.typ] || [], i = 0, j = 0, dir = 1;
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { el.placeholder = 'mis. ' + L[0]; return; }
      (function tick() {
        if (!el.isConnected) return; var w = L[i], d = 70;
        j += dir; el.placeholder = 'mis. ' + w.slice(0, Math.max(0, j));
        if (dir > 0 && j >= w.length) { dir = -1; d = 1500; } else if (dir < 0 && j <= 0) { dir = 1; i = (i + 1) % L.length; d = 450; } else if (dir < 0) d = 32;
        setTimeout(tick, d);
      })();
    });
  }
  var so0 = sOpen, sb0 = sBody;
  sOpen = function (name, html, full) { so0(name, html); OV.classList.toggle('full', !!full); typeAll(); };
  sBody = function (html) { sb0(html); typeAll(); };
  var ovOrig = ov; ov = function () { var fresh = !(OV && document.body.contains(OV)); var o = ovOrig(); if (fresh) { var pop = document.createElement('div'); pop.id = 'g4-pop'; pop.className = 'g4-pop'; pop.dataset.g4s = 'popx'; o.appendChild(pop); } return o; };

  function evOk(e) { return e && e.nama && e.nama.trim().length >= 2 && e.jenis && e.mulai && e.selesai && e.selesai >= e.mulai; }
  function discardBlank() { var e = G.evp && E5.get(G.evp); if (e && !(e.nama || '').trim() && !(e.pos || []).length && !(e.ag || []).length) { var x = JSON.parse(JSON.stringify(e)); x.aktif = false; x.hps = {oleh: S.cfg.user, tgl: C.todayLocal(), nama: ''}; E5.put(x, true); } }
  function newEvent() {
    var t = C.todayLocal(), d = new Date(t + 'T00:00'); d.setDate(d.getDate() + 30); var m = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); d.setDate(d.getDate() + 2);
    var e = E5.blank(); e.nama = ''; e.jenis = ''; e.mulai = m; e.selesai = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); e.by = S.cfg.user; e.tag = '';
    var id = E5.put(e, true); G.tab = 'event'; G.evp = id; X.render(); window.scrollTo(0, 0); eiOpen(1, false);
  }
  function autoTag() {
    var w = String(EI.n || 'Event').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join('').slice(0, 24) || 'Event', t = '#' + w + String(EI.m || '').substr(0, 4), b = t, n = 1;
    function used(x) { return E5.all().some(function (o) { return o.id !== G.evp && (o.tag || '').toLowerCase() === x.toLowerCase(); }); }
    while (used(t)) { n++; t = b + n; } return t;
  }
  function eiOpen(step, single) {
    var e = E5.get(G.evp); if (!e) return;
    EI = {step: step, single: !!single, n: e.nama || '', j: JLEG[e.jenis] || e.jenis || '', m: e.mulai, s: e.selesai, l: e.lokasi || '', own: e.own, sh: e.shared ? 1 : 0, who: (e.who && e.who.length ? e.who : E5.users()).slice(), src: e.src || '_bulanan', tag: e.tag || '', tagAuto: !e.tag, err: ''};
    sOpen('ei', eiHTML(), true);
  }
  function lbl(t, i, f) { return '<div class="g4-lr"><label class="g4-fl"' + (f ? ' for="' + f + '"' : '') + '>' + t + '</label>' + (i ? infoBtn(i) : '') + '</div>'; }
  function eiHTML() {
    var s = EI, back = !s.single && s.step > 1, T = {
      1: ['Event apa yang kamu susun?', 'Beri nama dan pilih jenisnya. Jenis menyiapkan saran biaya dan persiapan.', 'jenis'],
      2: ['Kapan dan di mana?', 'Tanggal menentukan hari agenda dan kapan event berjalan.', 'tanggal'],
      3: ['Siapa yang terlibat?', 'Pemilik menanggung biaya dan memfinalkan laporan. Peserta bisa mencatat transaksi.', 'pemilik'],
      4: ['Dananya dari mana?', 'Tidak dihitung ke budget bulanan. Beri tag supaya transaksi event mudah dikenali.', 'sumber']
    }[s.step], h = '<div class="g4-wh"><button class="g4-bk" data-g4s="ewb" aria-label="' + (back ? 'Kembali' : 'Tutup') + '">' + (back ? IC.back : IX.xx) + '</button>' + infoBtn(T[2]) + '</div>';
    h += (s.single ? '' : '<p class="g4-eb">LANGKAH ' + s.step + ' DARI 4</p>') + '<h3 class="g4-wt">' + T[0] + '</h3><p class="g4-hint">' + T[1] + '</p>';
    if (s.step === 1) {
      h += lbl('Nama event', '', 'g4-en') + '<input id="g4-en" class="g4-tin" maxlength="60" autocomplete="off" data-typ="nama" value="' + esc(s.n) + '">' +
        lbl('Jenis', 'jenis') + '<div class="g4-qcs">' + E5.JN.map(function (j) { return '<button class="g4-qc' + (s.j === j[0] ? ' on' : '') + '" data-g4s="wj" data-v="' + j[0] + '" aria-pressed="' + (s.j === j[0]) + '">' + j[1] + '</button>'; }).join('') + '</div>';
    } else if (s.step === 2) {
      h += '<div class="g4-2c"><div>' + lbl('Mulai', '', 'g4-em') + '<input id="g4-em" class="g4-tin" type="date" value="' + s.m + '"></div><div>' + lbl('Selesai', '', 'g4-ee') + '<input id="g4-ee" class="g4-tin" type="date" value="' + s.s + '"></div></div>' +
        lbl('Lokasi <span class="g4-op">opsional</span>', '', 'g4-elk') + '<input id="g4-elk" class="g4-tin" maxlength="60" autocomplete="off" data-typ="lokasi" value="' + esc(s.l) + '">';
    } else if (s.step === 3) {
      var us = E5.users(), by = (E5.get(G.evp) || {}).by || S.cfg.user;
      var live = G.evd && G.evp === G.evd; h += (live ? '' : lbl('Pemilik', 'pemilik') + '<div class="g4-qcs">' + us.map(function (u) { return '<button class="g4-qc' + (s.own === u ? ' on' : '') + '" data-g4s="wow" data-v="' + esc(u) + '" aria-pressed="' + (s.own === u) + '">' + esc(u) + '</button>'; }).join('') + '</div>' +
        '<p class="g4-hint g4-hn">' + (s.own === by ? 'Kamu pembuat sekaligus pemilik.' : 'Dibuat oleh ' + esc(by) + ', dialihkan ke ' + esc(s.own) + '.') + '</p>') +
        lbl('Peserta', 'peserta') + '<div class="g4-sg2" role="tablist">' + [[1, 'Bersama'], [0, 'Pribadi']].map(function (m) { return '<button role="tab" aria-selected="' + (!!s.sh === !!m[0]) + '" class="' + (!!s.sh === !!m[0] ? 'on' : '') + '" data-g4s="wsh" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
        (s.sh ? '<div class="g4-qcs">' + us.map(function (u) { var on = s.who.indexOf(u) >= 0 || u === s.own; return '<button class="g4-qc' + (on ? ' on' : '') + '" data-g4s="ww" data-v="' + esc(u) + '" aria-pressed="' + on + '">' + esc(u) + '</button>'; }).join('') + '</div>' : '');
    } else {
      var o = ['_bulanan'].concat(E5.srcOpts()), tg = s.tagAuto ? autoTag() : s.tag;
      h += lbl('Sumber dana', 'sumber') + o.map(function (n) { var on = s.src === n; return '<button class="g4-po' + (on ? ' on' : '') + '" data-g4s="wsr" data-v="' + esc(n) + '" aria-pressed="' + on + '"><b>' + (n === '_bulanan' ? 'Uang bulanan' : esc(n)) + '</b><em>' + (on ? '\u2713 dipakai' : '') + '</em></button>'; }).join('') +
        (G.evd && G.evp === G.evd && s.tag ? '<p class="g4-hint g4-hn">Tag ' + esc(s.tag) + ' tetap, supaya transaksi yang sudah tercatat tidak lepas.</p>' : lbl('Tag event', 'tag', 'g4-etg') + '<input id="g4-etg" class="g4-tin" maxlength="30" autocomplete="off" autocapitalize="off" data-typ="tag" value="' + esc(tg) + '">' + '<p class="g4-hint g4-hn">' + (s.tagAuto ? 'Disarankan dari nama dan tanggal. Boleh diganti.' : 'Tag buatanmu sendiri.') + '</p>');
    }
    h += (s.err ? '<p class="g4-er">' + s.err + '</p>' : '') + '<div class="g4-ff">' + (s.single ? '<button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="ewn">Simpan</button>' : '<button class="g4-b1" data-g4s="ewn">' + (s.step === 4 ? 'Selesai' : 'Lanjut') + '</button>') + '</div>';
    return h;
  }
  function wzRead() {
    var g = function (i) { var x = $q(i); return x ? x.value : null; }, v;
    if (EI.step === 1 && (v = g('#g4-en')) !== null) EI.n = v;
    if (EI.step === 2) { if ((v = g('#g4-em'))) EI.m = v; if ((v = g('#g4-ee'))) EI.s = v; if ((v = g('#g4-elk')) !== null) EI.l = v; }
    if (EI.step === 4 && (v = g('#g4-etg')) !== null && !EI.tagAuto) EI.tag = v;
  }
  function wzCheck() {
    var s = EI;
    if (s.step === 1) { if (s.n.trim().length < 2) return 'Isi nama event.'; if (!s.j) return 'Pilih jenis event.'; }
    if (s.step === 2 && s.s < s.m) return 'Tanggal selesai tidak boleh sebelum mulai.';
    if (s.step === 2 && G.evd && G.evp === G.evd && ((E5.get(G.evp) || {}).ag || []).some(function (q) { return q.d && q.d !== 'umum' && (q.d < s.m || q.d > s.s); })) return 'Ada kegiatan di luar tanggal baru. Pindahkan atau hapus dulu.';
    if (s.step === 4) {
      var t = (s.tagAuto ? autoTag() : s.tag).replace(/\s+/g, ''); if (t.charAt(0) !== '#') t = '#' + t;
      if (t.length < 3) return 'Isi tag event.';
      if (E5.all().some(function (o) { return o.id !== G.evp && (o.tag || '').toLowerCase() === t.toLowerCase(); })) return 'Tag ini sudah dipakai event lain.';
    }
    return '';
  }
  function wzSave() {
    var s = EI, t = (s.tagAuto ? autoTag() : s.tag).replace(/\s+/g, ''); if (t.charAt(0) !== '#') t = '#' + t;
    if (s.sh && s.who.indexOf(s.own) < 0) s.who.push(s.own);
    evUpd(function (x) { x.nama = s.n.trim(); x.jenis = s.j; x.mulai = s.m; x.selesai = s.s; x.lokasi = s.l.trim(); x.own = s.own; x.shared = s.sh ? 1 : 0; x.who = s.sh ? s.who.slice() : []; x.src = s.src === '_bulanan' ? '' : s.src; x.tag = t; });
    var fresh = !s.single; sClose(); X.render(); if (fresh && X.toast) X.toast('Informasi umum tersimpan');
  }
  function wzS(a, v) {
    if (a === 'ewb') { if (!EI.single && EI.step > 1) { wzRead(); EI.step--; EI.err = ''; sBody(eiHTML()); } else sClose(); return true; }
    if (a === 'ewn') { wzRead(); EI.err = wzCheck(); if (EI.err) { sBody(eiHTML()); return true; } if (EI.single || EI.step === 4) wzSave(); else { EI.step++; sBody(eiHTML()); $q('#g4-sbody').scrollTop = 0; } return true; }
    if (a === 'wj') { wzRead(); EI.j = v; EI.err = ''; sBody(eiHTML()); return true; }
    if (a === 'wow') { wzRead(); EI.own = v; if (EI.who.indexOf(v) < 0) EI.who.push(v); sBody(eiHTML()); return true; }
    if (a === 'wsh') { EI.sh = +v; sBody(eiHTML()); return true; }
    if (a === 'ww') { if (v === EI.own) return true; var i = EI.who.indexOf(v); if (i >= 0) EI.who.splice(i, 1); else EI.who.push(v); sBody(eiHTML()); return true; }
    if (a === 'wsr') { wzRead(); EI.src = v; sBody(eiHTML()); return true; }
    return false;
  }
  /* --- halaman Susun event --- */
  function rowI(step, ttl, val, hint, lock) { return '<button class="g4-row g4-sr g4-er2" data-g4="ewz" data-v="' + step + '"' + (lock ? ' aria-disabled="true"' : '') + '><span class="g4-r1"><b>' + ttl + '</b><em class="g4-vl">' + val + '</em></span>' + (hint ? '<span class="g4-r2"><span>' + hint + '</span></span>' : '') + '</button>'; }
  function secI(title, k, link, body) { return sec(title + infoPage(k), link, body); }
  function evpHTML() {
    var e = E5.get(G.evp); if (!e) { G.evp = ''; return eventHTML2(); }
    var me2 = S.cfg.user, T = E5.total(e), ro = e.status === 'wait', pn = E5.partner(me2), nA = (e.ag || []).length, nP = (e.pos || []).length, nC = (e.cl || []).length, nPr = (e.cl || []).length, nPa = (e.cl || []).filter(function (c) { return c.ak; }).length, dn2 = (nA ? 1 : 0) + (nP ? 1 : 0) + (nPr ? 1 : 0), by = e.by || e.own;
    var sb = E5.srcBal(e), kur = sb != null ? Math.max(0, T - sb) : 0, nm = (e.nama || '').trim();
    function row(act, ttl, val, hint, ck, lock) { return '<button class="g4-row g4-sr g4-er2" data-g4="' + act + '"' + (lock ? ' aria-disabled="true"' : '') + '><span class="g4-r1"><b>' + (ck != null ? '<i class="g4-ck' + (ck ? ' ok' : '') + '" aria-hidden="true">' + (ck ? '\u2713' : '') + '</i>' : '') + ttl + '</b><em class="g4-vl">' + val + '</em></span>' + (hint ? '<span class="g4-r2"><span>' + hint + '</span></span>' : '') + '</button>'; }
    var h = '<div class="g4 g4p g4s" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">';
    h += '<div class="g4-c g4-sm"><div class="g4-sm1"><small>' + (nm ? esc(nm) : 'Event tanpa nama') + '</small>' + evChip(e) + '</div><b class="g4-big">' + (T ? rp(T) : 'Belum ada biaya') + '</b>' +
      '<div class="g4-eq g4-eq2"><span><small>Tanggal</small><b>' + esc(E5.dateRange(e)) + '</b></span><span><small>Lama</small><b>' + E5.days(e) + ' hari</b></span><span><small>Sumber dana</small><b>' + esc(E5.srcLab(e)) + '</b></span></div>' +
      (kur ? '<p class="g4-sh1 out">Saldo sumber dana kurang ' + rp(kur) + '</p>' : '<p class="g4-sh1">' + (T ? 'Biaya tidak dihitung ke budget bulanan, tapi mengurangi Arus kas.' : 'Tambahkan biaya di Detail agenda supaya pagu event terlihat.') + '</p>') + '</div>';
    h += secI('Informasi umum', 'umum', '', '<div class="g4-c g4-rows">' +
      rowI(1, 'Nama event', nm ? esc(nm) : 'Belum diisi', '', ro) + rowI(1, 'Jenis', esc(jnLab(e.jenis)), '', ro) + rowI(4, 'Tag', esc(e.tag || 'Belum ada'), '', ro) +
      rowI(2, 'Tanggal', esc(E5.dateRange(e)), e.lokasi ? esc(e.lokasi) : '', ro) +
      rowI(3, 'Pemilik', esc(e.own), by !== e.own ? 'Dibuat oleh ' + esc(by) : '', ro) +
      rowI(3, 'Peserta', e.shared ? 'Bersama, ' + pcount(e) + ' orang' : 'Pribadi', (e.tamu || []).length ? esc((e.tamu || []).join(', ')) : '', ro) +
      rowI(4, 'Sumber dana', esc(E5.srcLab(e)), '', ro) + '</div>');
    h += secI('Detail agenda', 'detail', '<span class="g4-pg">' + dn2 + ' dari 3 terisi</span>', '<div class="g4-c g4-rows">' +
      row('ea', 'Agenda', nA ? nA + ' kegiatan' : 'Belum ada', 'Sepanjang event atau per hari', !!nA, ro) +
      row('eb', 'Biaya', nP ? nP + ' pos' : 'Belum ada', nP ? rp(T) + ' dari pos yang kamu isi' : 'Pos biaya dan perkiraannya', !!nP, ro) +
      row('ec', 'Persiapan', nPr ? nPr + ' hal' : 'Belum ada', nPa ? nPa + ' dari checklist agenda' : 'Hal yang beres sebelum hari H', !!nPr, ro) + '</div>');
    h += '<div class="g4-c g4-send">';
    if (ro) h += '<p>Terkirim. Event aktif setelah ' + esc(E5.partner((e.kirim || {}).oleh || e.own) || 'pasangan') + ' menyetujui.</p><button class="g4-b2 g4-full" data-g4="eun">Tarik kembali</button>';
    else h += '<button class="g4-b1 g4-full" data-g4="esend">' + (pn ? 'Ajukan persetujuan ' + esc(pn) : 'Aktifkan event') + '</button><p>' + (pn ? esc(pn) + ' menyetujui dulu sebelum event aktif. Kamu bisa menariknya kembali.' : 'Event langsung aktif.') + '</p><div class="g4-two2"><button class="g4-b2" data-g4="esave">Simpan draf</button><button class="g4-b2 g4-dg" data-g4="edl">Hapus draf</button></div>';
    return h + '</div></div>';
  }
  function evSend() {
    var e = E5.get(G.evp); if (!e) return;
    if (!evOk(e)) { if (X.toast) X.toast('Lengkapi Informasi umum dulu: nama, jenis, dan tanggal.'); return; }
    var pn = E5.partner(S.cfg.user);
    evUpd(function (x) { if (!pn) { x.status = 'aktif'; x.ap = {oleh: S.cfg.user, tgl: C.todayLocal()}; } else { x.status = 'wait'; x.kirim = {oleh: S.cfg.user, tgl: C.todayLocal()}; x.note = null; } });
    X.render(); window.scrollTo(0, 0); if (X.toast) X.toast(pn ? 'Terkirim. ' + pn + ' diminta menyetujui' : 'Event aktif');
  }
  /* klik halaman susun event */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-g4]'); if (!el || !el.closest('#app')) return; var a = el.dataset.g4;
    if (a === 'inf') { ov(); popOpen(el.dataset.v); }
    else if (a === 'ewz') { if (el.getAttribute('aria-disabled') === 'true') { if (X.toast) X.toast('Terkunci selama menunggu persetujuan.'); return; } eiOpen(+el.dataset.v, true); }
    else if (a === 'esend') evSend();
    else if (a === 'eun') { evUpd(function (x) { x.status = 'draf'; }); X.render(); if (X.toast) X.toast('Ditarik kembali ke draf'); }
    else if (a === 'esave') { discardBlank(); G.evp = ''; X.render(); window.scrollTo(0, 0); if (X.toast) X.toast('Draf tersimpan'); }
  });

  /* ================= Peserta tamu + Detail agenda (putaran 2) ================= */
  INFO.peserta = ['Peserta', 'Peserta bisa mencatat transaksi ke event ini. Kamu juga bisa menambah nama orang lain, misalnya keluarga atau teman. Mereka hanya tercatat sebagai nama, tidak punya akses ke app.'];
  INFO.mode = ['Susunan agenda', 'Sepanjang event cocok untuk acara sederhana: satu daftar kegiatan tanpa hari dan jam. Per hari cocok untuk perjalanan atau acara panjang: tiap hari punya kegiatan, jam, dan biayanya sendiri.'];
  INFO.hari = ['Agenda per hari', 'Ketuk satu hari untuk menambah kegiatan. Biaya yang kamu isi di kegiatan ikut masuk ke total biaya event.'];
  INFO.item = ['Kegiatan', 'Satu kegiatan bisa punya biaya dan checklist sendiri. Contoh: Check-in hotel, biaya Penginapan, checklist Bawa KTP.'];
  INFO.siap = ['Persiapan sebelum hari H', 'Hal yang perlu beres sebelum event mulai, misalnya booking hotel H-30. Angka H-n berarti n hari sebelum tanggal mulai. Kamu diingatkan mendekati tenggatnya.'];
  TYP.agenda = ['Check-in hotel', 'Makan malam', 'Tur kota', 'Acara inti'];
  TYP.siap = ['Booking hotel', 'Pesan katering', 'Kirim undangan'];
  TYP.tamu = ['Ibu', 'Pak RT', 'Dina'];
  TYP.cost = ['Penginapan', 'Tiket', 'Konsumsi'];
  TYP.cek = ['Bawa KTP', 'Cetak tiket', 'Siapkan uang tunai'];
  function pcount(e) { return (e.who || []).length + (e.tamu || []).length; }
  /* --- tamu di langkah 3 --- */
  var eiHTML0 = eiHTML;
  eiHTML = function () {
    var h = eiHTML0(); if (EI.step !== 3) return h;
    var tm = EI.tamu || [], add = '<div class="g4-tm">' + (EI.sh ? '<label class="g4-fl" for="g4-etm">Peserta lain <span class="g4-op">opsional</span></label><div class="g4-ad"><input id="g4-etm" class="g4-tin" maxlength="30" autocomplete="off" data-typ="tamu"><button class="g4-b2" data-g4s="tmadd">Tambah</button></div>' + (tm.length ? '<div class="g4-qcs">' + tm.map(function (n, i) { return '<button class="g4-qc on" data-g4s="tmdel" data-v="' + i + '" aria-label="Hapus ' + esc(n) + '">' + esc(n) + ' \u00D7</button>'; }).join('') + '</div>' : '') + '<p class="g4-hint g4-hn">Hanya tercatat sebagai nama, tanpa akses ke app.</p>' : '') + '</div>';
    return h.replace('<div class="g4-ff">', add + '<div class="g4-ff">');
  };
  var eiOpen0 = eiOpen;
  eiOpen = function (step, single) { eiOpen0(step, single); var e = E5.get(G.evp); EI.tamu = ((e && e.tamu) || []).slice(); };
  var wzS0 = wzS;
  wzS = function (a, v) {
    if (a === 'tmadd') { var q = $q('#g4-etm'), t = q ? q.value.trim() : ''; if (t && EI.tamu.indexOf(t) < 0 && E5.users().indexOf(t) < 0) EI.tamu.push(t); wzRead(); sBody(eiHTML()); var q2 = $q('#g4-etm'); if (q2) q2.focus(); return true; }
    if (a === 'tmdel') { EI.tamu.splice(+v, 1); wzRead(); sBody(eiHTML()); return true; }
    if (a === 'ewn' && EI.step === 3) { var q3 = $q('#g4-etm'); if (q3 && q3.value.trim() && EI.tamu.indexOf(q3.value.trim()) < 0) EI.tamu.push(q3.value.trim()); }
    if (a === 'wsh' && !+v) { EI.tamu = []; }
    return wzS0(a, v);
  };
  var wzSave0 = wzSave;
  wzSave = function () { var t = (EI.sh ? EI.tamu : []).slice(); evUpd(function (x) { x.tamu = t; }); wzSave0(); };

  /* --- Agenda --- */
  var AG = null, IT = null;
  function hariNo(e, d) { var n = 0, c = e.mulai; while (c < d && n < 400) { c = E5.add(c, 1); n++; } return n + 1; }
  function itemsOf(e, d) { return (e.ag || []).filter(function (a) { return !a.xp && (d === 'umum' ? a.u : (!a.u && a.d === d)); }).sort(function (x, y) { return (x.t || '') < (y.t || '') ? -1 : (x.t || '') > (y.t || '') ? 1 : 0; }); }
  function costOf(e, a) { return (a.p || []).reduce(function (t, id) { var p = (e.pos || []).filter(function (q) { return q.id === id; })[0]; return t + (p ? (p.m === 'r' ? (p.items || []).reduce(function (s, i) { return s + (+i.q || 0) * (+i.h || 0); }, 0) : +p.a || 0) : 0); }, 0); }
  function agMode(e) { return e.agm || ((e.ag || []).some(function (a) { return a.u; }) ? 'umum' : (e.ag || []).length ? 'hari' : ''); }
  function agOpen() { var e = E5.get(G.evp); if (!e) return; var m = agMode(e); AG = {view: m ? (m === 'umum' ? 'day' : 'days') : 'mode', d: m === 'umum' ? 'umum' : '', m: m || 'hari', err: ''}; sOpen('eag', agHTML(), true); }
  function wh(back, info) { return '<div class="g4-wh"><button class="g4-bk" data-g4s="agb" aria-label="' + (back ? 'Kembali' : 'Tutup') + '">' + (back ? IC.back : IX.xx) + '</button>' + (info ? infoBtn(info) : '<span></span>') + '</div>'; }
  function agHTML() {
    var e = E5.get(G.evp), n = E5.days(e), h = '';
    if (AG.view === 'mode') {
      h = wh(false, 'mode') + '<p class="g4-eb">DETAIL AGENDA</p><h3 class="g4-wt">Agenda disusun bagaimana?</h3><p class="g4-hint">Pilih sesuai besar event. Bisa diganti nanti selama belum ada kegiatan.</p>' +
        [['umum', 'Sepanjang event', 'Satu daftar kegiatan tanpa hari dan jam. Cocok untuk acara sederhana.'], ['hari', 'Per hari', 'Hari 1, Hari 2, dan seterusnya, tiap hari punya kegiatan dan jam. Cocok untuk perjalanan atau acara panjang (' + n + ' hari).']].map(function (o) { return '<button class="g4-po g4-pc2' + (AG.m === o[0] ? ' on' : '') + '" data-g4s="agm" data-v="' + o[0] + '" aria-pressed="' + (AG.m === o[0]) + '"><b>' + o[1] + '</b><span>' + o[2] + '</span></button>'; }).join('') +
        '<div class="g4-ff"><button class="g4-b1" data-g4s="agmok">Lanjut</button></div>';
    } else if (AG.view === 'days') {
      h = wh(false, 'hari') + '<p class="g4-eb">DETAIL AGENDA</p><h3 class="g4-wt">Per hari</h3><p class="g4-hint">Ketuk satu hari untuk menambah kegiatan.</p>';
      for (var i = 0; i < n; i++) { var d = E5.add(e.mulai, i), its = itemsOf(e, d), c = its.reduce(function (t, a) { return t + costOf(e, a); }, 0); h += '<button class="g4-dy" data-g4s="agd" data-v="' + d + '"><span class="g4-dh">HARI ' + (i + 1) + ' \u00B7 ' + esc(E5.fdy(d).toUpperCase()) + '</span><b>' + (its.length ? its.length + ' kegiatan' : 'Belum ada kegiatan') + '</b>' + (its.length ? '<em>' + its.slice(0, 2).map(function (a) { return esc((a.t ? a.t + ' ' : '') + a.n); }).join(' \u00B7 ') + (its.length > 2 ? ' \u00B7 ...' : '') + (c ? ' \u00B7 ' + rp(c) : '') + '</em>' : '<em class="g4-dash">+ Tambah agenda</em>') + '</button>'; }
      h += '<div class="g4-ff"><button class="g4-b1" data-g4s="x">Selesai</button></div>';
    } else if (AG.view === 'day') {
      var um = AG.d === 'umum', its2 = itemsOf(e, AG.d);
      h = wh(AG.m === 'hari', 'hari') + '<p class="g4-eb">' + (um ? 'SEPANJANG EVENT' : 'HARI ' + hariNo(e, AG.d) + ' \u00B7 ' + esc(E5.fdy(AG.d).toUpperCase())) + '</p><h3 class="g4-wt">' + (um ? 'Kegiatan' : 'Agenda hari ini') + '</h3>' +
        (its2.length ? its2.map(function (a) { var c = costOf(e, a), k = (e.cl || []).filter(function (q) { return q.ak === a.id; }); return '<button class="g4-po" data-g4s="agi" data-v="' + esc(a.id) + '"><b>' + (a.t ? '<i class="g4-tm2">' + esc(a.t) + '</i>' : '') + esc(a.n) + '</b><em>' + (c ? rp(c) : 'Tanpa biaya') + (k.length ? ' \u00B7 ' + k.length + ' cek' : '') + '</em></button>'; }).join('') : '<p class="g4-none">Belum ada kegiatan.</p>') +
        '<button class="g4-add" data-g4s="agn">+ Tambah agenda</button>' + (um && !its2.length ? sgRow(e) : '') + '<div class="g4-ff"><button class="g4-b1" data-g4s="' + (AG.m === 'hari' ? 'agb' : 'x') + '">Selesai</button></div>';
    } else {
      h = itHTML(e);
    }
    return h;
  }
  function sgRow(e) { var sg = E5.sgOf(e).ag; return sg && sg.length ? '<label class="g4-fl">Saran untuk jenis ini</label><div class="g4-qcs">' + sg.map(function (s) { return '<button class="g4-qc" data-g4s="ags" data-v="' + esc(s) + '">+ ' + esc(s) + '</button>'; }).join('') + '</div>' : ''; }
  function itRow(kind, i, o) {
    var cost = kind === 'c';
    return '<div class="g4-ir"><input class="g4-tin" maxlength="50" autocomplete="off" data-ai="' + kind + '|' + i + '|n" data-typ="' + (cost ? 'cost' : 'cek') + '" value="' + esc(o.n) + '" aria-label="' + (cost ? 'Nama biaya' : 'Checklist') + '">' + (cost ? '<div class="g4-amt g4-am2"><span>Rp</span><input inputmode="numeric" autocomplete="off" placeholder="0" data-ai="c|' + i + '|a" value="' + th(o.a) + '" aria-label="Nominal"></div>' : '') + '<button class="g4-rm" data-g4s="itrm" data-v="' + kind + '|' + i + '" aria-label="Hapus baris">' + IX.xx + '</button></div>';
  }
  function itHTML(e) {
    var x = IT, um = AG.d === 'umum';
    return wh(true, 'item') + '<p class="g4-eb">' + (um ? 'SEPANJANG EVENT' : 'HARI ' + hariNo(e, x.d) + ' \u00B7 ' + esc(E5.fdy(x.d).toUpperCase())) + '</p><h3 class="g4-wt">' + (x.id ? 'Ubah kegiatan' : 'Kegiatan baru') + '</h3>' +
      '<label class="g4-fl" for="g4-itn">Nama kegiatan</label><input id="g4-itn" class="g4-tin" maxlength="60" autocomplete="off" data-typ="agenda" value="' + esc(x.n) + '">' +
      (um ? '' : '<label class="g4-fl" for="g4-itt">Jam <span class="g4-op">opsional</span></label><input id="g4-itt" class="g4-tin" type="time" value="' + esc(x.t) + '">') +
      '<div class="g4-lr"><label class="g4-fl">Biaya</label></div>' + x.costs.map(function (c, i) { return itRow('c', i, c); }).join('') + '<button class="g4-add" data-g4s="itac">+ Tambah biaya</button>' +
      '<div class="g4-lr"><label class="g4-fl">Checklist</label></div>' + x.cl.map(function (c, i) { return itRow('k', i, c); }).join('') + '<button class="g4-add" data-g4s="itak">+ Tambah checklist</button>' +
      (x.err ? '<p class="g4-er">' + x.err + '</p>' : '') + '<div class="g4-ff">' + (x.id ? '<button class="g4-b3' + (x.del ? ' on' : '') + '" data-g4s="itdl">' + (x.del ? 'Ketuk lagi untuk menghapus' : 'Hapus') + '</button>' : '<button class="g4-b2" data-g4s="agb">Batal</button>') + '<button class="g4-b1" data-g4s="itsv">Simpan</button></div>';
  }
  function itRead() {
    if (!IT) return; var n = $q('#g4-itn'), t = $q('#g4-itt'); if (n) IT.n = n.value; if (t) IT.t = t.value;
    [].forEach.call(OV.querySelectorAll('[data-ai]'), function (el) { var q = el.dataset.ai.split('|'), r = (q[0] === 'c' ? IT.costs : IT.cl)[+q[1]]; if (r) { if (q[2] === 'a') r.a = num(el.value); else r.n = el.value; } });
  }
  function itOpen(a, d) {
    var e = E5.get(G.evp);
    if (a) IT = {id: a.id, d: a.d, t: a.t || '', n: a.n, costs: (a.p || []).map(function (id) { var p = (e.pos || []).filter(function (q) { return q.id === id; })[0]; return p ? {id: p.id, n: p.n, a: p.m === 'r' ? costOf(e, {p: [id]}) : +p.a || 0, g: p.g, ro: p.m === 'r'} : null; }).filter(Boolean), cl: (e.cl || []).filter(function (q) { return q.ak === a.id; }).map(function (q) { return {id: q.id, n: q.n, ok: q.ok}; }), err: '', del: false};
    else IT = {id: null, d: d, t: '', n: '', costs: [], cl: [], err: '', del: false};
    AG.view = 'edit'; sBody(agHTML());
  }
  function itSave() {
    itRead(); var s = IT; if (!s.n.trim()) { s.err = 'Isi nama kegiatan.'; sBody(agHTML()); return; }
    var um = AG.d === 'umum', cs = s.costs.filter(function (c) { return c.n.trim() || c.a; }), bad = cs.filter(function (c) { return !c.n.trim() || (!c.ro && !(c.a > 0)); })[0];
    if (bad) { s.err = 'Lengkapi nama dan nominal tiap biaya, atau hapus barisnya.'; sBody(agHTML()); return; }
    var aid = s.id || E5.rid('a');
    evUpd(function (x) {
      x.ag = x.ag || []; x.pos = x.pos || []; x.cl = x.cl || []; var pids = [];
      cs.forEach(function (c) { if (c.id) { pids.push(c.id); if (!c.ro) x.pos = x.pos.map(function (q) { return q.id === c.id ? Object.assign({}, q, {n: c.n.trim(), a: c.a}) : q; }); } else { var id = E5.rid('p'); pids.push(id); x.pos.push({id: id, g: E5.gGuess(c.n), n: c.n.trim(), m: 'p', a: c.a}); } });
      var old = (x.ag.filter(function (q) { return q.id === aid; })[0] || {p: []}).p || []; old.forEach(function (id) { if (pids.indexOf(id) < 0) x.pos = x.pos.filter(function (q) { return q.id !== id; }); });
      var rec = {id: aid, d: um ? x.mulai : s.d, t: um ? '' : s.t, n: s.n.trim(), l: '', p: pids}; if (um) rec.u = 1;
      if (s.id) x.ag = x.ag.map(function (q) { return q.id === aid ? Object.assign({}, q, rec) : q; }); else x.ag.push(rec);
      var keep = []; s.cl.filter(function (c) { return c.n.trim(); }).forEach(function (c) { if (c.id) { keep.push(c.id); x.cl = x.cl.map(function (q) { return q.id === c.id ? Object.assign({}, q, {n: c.n.trim(), d: rec.d, rem: remOut(c, rec.d)}) : q; }); } else { var id = E5.rid('c'); keep.push(id); x.cl.push({id: id, n: c.n.trim(), d: rec.d, ok: false, ak: aid, rem: remOut(c, rec.d)}); } });
      x.cl = x.cl.filter(function (q) { return q.ak !== aid || keep.indexOf(q.id) >= 0; });
      x.agm = um ? 'umum' : 'hari';
    });
    IT = null; AG.view = 'day'; sBody(agHTML()); X.render();
  }
  function itDelete() {
    itRead(); if (!IT.del) { IT.del = true; sBody(agHTML()); return; } var aid = IT.id;
    evUpd(function (x) { var a = x.ag.filter(function (q) { return q.id === aid; })[0]; (a && a.p || []).forEach(function (id) { x.pos = x.pos.filter(function (q) { return q.id !== id; }); }); x.ag = x.ag.filter(function (q) { return q.id !== aid; }); x.cl = (x.cl || []).filter(function (q) { return q.ak !== aid; }); });
    IT = null; AG.view = 'day'; sBody(agHTML()); X.render();
  }
  function agS(a, v) {
    if (a === 'info') { popOpen(v); return true; }
    if (a === 'popx') { popClose(); return true; }
    if (a === 'agm') { AG.m = v; sBody(agHTML()); return true; }
    if (a === 'agmok') { evUpd(function (x) { x.agm = AG.m; }); AG.view = AG.m === 'umum' ? 'day' : 'days'; AG.d = AG.m === 'umum' ? 'umum' : ''; sBody(agHTML()); return true; }
    if (a === 'agd') { AG.d = v; AG.view = 'day'; sBody(agHTML()); return true; }
    if (a === 'agb') { if (AG.view === 'edit') { IT = null; AG.view = 'day'; } else if (AG.view === 'day' && AG.m === 'hari') AG.view = 'days'; else { sClose(); return true; } sBody(agHTML()); return true; }
    if (a === 'agn') { itOpen(null, AG.d === 'umum' ? E5.get(G.evp).mulai : AG.d); return true; }
    if (a === 'ags') { itOpen(null, AG.d === 'umum' ? E5.get(G.evp).mulai : AG.d); IT.n = v; sBody(agHTML()); return true; }
    if (a === 'agi') { var it = (E5.get(G.evp).ag || []).filter(function (q) { return q.id === v; })[0]; if (it) itOpen(it); return true; }
    if (a === 'itac') { itRead(); IT.costs.push({id: null, n: '', a: 0}); sBody(agHTML()); return true; }
    if (a === 'itak') { itRead(); IT.cl.push({id: null, n: ''}); sBody(agHTML()); return true; }
    if (a === 'itrm') { itRead(); var q = v.split('|'); (q[0] === 'c' ? IT.costs : IT.cl).splice(+q[1], 1); sBody(agHTML()); return true; }
    if (a === 'itsv') { itSave(); return true; }
    if (a === 'itdl') { itDelete(); return true; }
    return false;
  }
  /* --- Persiapan sebelum hari H --- */
  var PR = null;
  function prOpen() { var e = E5.get(G.evp); if (!e) return; PR = {rows: (e.cl || []).filter(function (c) { return !c.ak; }).map(function (c) { return {id: c.id, n: c.n, h: c.h != null ? c.h : Math.max(0, hDiff(e.mulai, c.d)), ok: !!c.ok}; }), err: ''}; sOpen('epr', prHTML(), true); }
  function hDiff(a, b) { var n = 0, c = b; while (c < a && n < 400) { c = E5.add(c, 1); n++; } return n; }
  var HC = [60, 30, 14, 7, 3, 1];
  function prHTML() {
    var e = E5.get(G.evp), have = PR.rows.map(function (r) { return r.n.toLowerCase(); }), sg = E5.sgOf(e).cl.filter(function (c) { return have.indexOf(c[0].toLowerCase()) < 0; });
    return wh(false, 'siap') + '<p class="g4-eb">DETAIL AGENDA</p><h3 class="g4-wt">Persiapan sebelum hari H</h3><p class="g4-hint">Mulai ' + esc(E5.fd(e.mulai)) + '. Pilih H-n, yaitu n hari sebelum event mulai.</p>' +
      (PR.rows.length ? PR.rows.map(function (r, i) { return '<div class="g4-pr"><div class="g4-ir"><input class="g4-tin" maxlength="60" autocomplete="off" data-pi="' + i + '" data-typ="siap" value="' + esc(r.n) + '" aria-label="Persiapan"><button class="g4-rm" data-g4s="prrm" data-v="' + i + '" aria-label="Hapus baris">' + IX.xx + '</button></div><div class="g4-qcs">' + HC.concat(HC.indexOf(r.h) < 0 ? [r.h] : []).sort(function (a, b) { return b - a; }).map(function (h) { return '<button class="g4-qc' + (r.h === h ? ' on' : '') + '" data-g4s="prh" data-v="' + i + '|' + h + '" aria-pressed="' + (r.h === h) + '">H-' + h + '</button>'; }).join('') + '</div></div>'; }).join('') : '<p class="g4-none">Belum ada persiapan.</p>') +
      '<button class="g4-add" data-g4s="pradd">+ Tambah persiapan</button>' +
      (sg.length ? '<label class="g4-fl">Saran untuk jenis ini</label><div class="g4-qcs">' + sg.map(function (c) { return '<button class="g4-qc" data-g4s="prs" data-v="' + esc(c[0]) + '|' + c[1] + '">+ ' + esc(c[0]) + ' (H-' + c[1] + ')</button>'; }).join('') + '</div>' : '') +
      (PR.err ? '<p class="g4-er">' + PR.err + '</p>' : '') + '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="prsv">Simpan</button></div>';
  }
  function prRead() { [].forEach.call(OV.querySelectorAll('[data-pi]'), function (el) { var r = PR.rows[+el.dataset.pi]; if (r) r.n = el.value; }); }
  function prS(a, v) {
    if (a === 'info') { popOpen(v); return true; }
    if (a === 'popx') { popClose(); return true; }
    if (a === 'agb') { sClose(); return true; }
    prRead();
    if (a === 'pradd') { PR.rows.push({id: null, n: '', h: 7, ok: false, rem: 0}); sBody(prHTML()); return true; }
    if (a === 'prs') { var q = v.split('|'); PR.rows.push({id: null, n: q[0], h: +q[1], ok: false}); sBody(prHTML()); return true; }
    if (a === 'prrm') { PR.rows.splice(+v, 1); sBody(prHTML()); return true; }
    if (a === 'prh') { var p = v.split('|'); PR.rows[+p[0]].h = +p[1]; sBody(prHTML()); return true; }
    if (a === 'prsv') {
      if (PR.rows.some(function (r) { return !r.n.trim() && false; })) return true; var rows = PR.rows.filter(function (r) { return r.n.trim(); });
      evUpd(function (x) { var keep = []; x.cl = x.cl || []; rows.forEach(function (r) { var d = E5.add(x.mulai, -r.h); if (r.id) { keep.push(r.id); x.cl = x.cl.map(function (c) { return c.id === r.id ? Object.assign({}, c, {n: r.n.trim(), d: d, h: r.h}) : c; }); } else { var id = E5.rid('c'); keep.push(id); x.cl.push({id: id, n: r.n.trim(), d: d, h: r.h, ok: false, ak: '', rem: 3}); } }); x.cl = x.cl.filter(function (c) { return c.ak || keep.indexOf(c.id) >= 0; }); });
      sClose(); X.render(); if (X.toast) X.toast('Persiapan tersimpan'); return true;
    }
    return false;
  }
  var evS0 = evS;
  evS = function (a, v, b) { if (SH.name === 'eag') return agS(a, v); if (SH.name === 'epr') return prS(a, v); return evS0(a, v, b); };
  var evI0 = evI;
  evI = function (t, ev) { if (SH.name === 'eag') { if (t.dataset && t.dataset.ai && t.dataset.ai.slice(-2) === '|a') t.value = th(num(t.value)); return; } if (SH.name === 'epr') return; return evI0(t, ev); };
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-g4]'); if (!el || !el.closest('#app')) return; var a = el.dataset.g4;
    if ((a === 'ea' || a === 'ec') && el.getAttribute('aria-disabled') !== 'true' && G.evp) { ev.stopImmediatePropagation(); if (a === 'ea') agOpen(); else prOpen(); }
  }, true);

  /* ===== revisi 8: agenda berperiode (menggantikan mode Sepanjang/Per hari) ===== */
  INFO.item = ['Agenda', 'Satu agenda punya periode: tanggal dan jam mulai sampai tanggal dan jam selesai. Satu hari, beberapa hari, atau seluruh event, semuanya diatur lewat periode. Satu hari boleh punya banyak agenda.'];
  INFO.hari = ['Agenda', 'Agenda dikelompokkan per hari menurut tanggal mulainya. Kartu Sepanjang event menampung agenda yang berlaku selama seluruh event. Ketuk Tambah agenda di sebuah hari untuk langsung memakai hari itu.'];
  INFO.periode = ['Periode', 'Atur tanggal dan jam mulai sampai selesai. Jam boleh dikosongkan. Pilih Sepanjang event untuk memakai seluruh tanggal event sekaligus.'];
  function dEnd(a) { return a.d2 || a.d; }
  function isFull(e, a) { return E5.days(e) > 1 && a.d <= e.mulai && dEnd(a) >= e.selesai; }
  function agTxt(a) { var t = a.t || '', s = ''; if (dEnd(a) !== a.d) s = (t ? t + ' ' : '') + '\u2192 ' + E5.fd(dEnd(a)) + (a.t2 ? ' ' + a.t2 : ''); else s = t + (a.t2 ? ' \u2013 ' + a.t2 : ''); return s; }
  function agOpen() { var e = E5.get(G.evp); if (!e) return; AG = {view: 'list'}; sOpen('eag', agHTML(), true); }
  function agItemBtn(e, a) { var c = costOf(e, a), k = (e.cl || []).filter(function (q) { return q.ak === a.id; }), tx = agTxt(a); return '<button class="g4-po" data-g4s="agi" data-v="' + esc(a.id) + '"><b>' + (tx ? '<i class="g4-tm2">' + esc(tx) + '</i>' : '') + esc(a.n) + '</b><em>' + (c ? rp(c) : 'Tanpa biaya') + (k.length ? ' \u00B7 ' + k.length + ' cek' : '') + '</em></button>'; }
  function agHTML() {
    if (AG.view === 'edit') return itHTML(E5.get(G.evp));
    if (AG.view === 'copy') return cpHTML(E5.get(G.evp));
    var e = E5.get(G.evp), all = (e.ag || []).filter(function (a) { return !a.xp; }), full = all.filter(function (a) { return isFull(e, a); }), rest = all.filter(function (a) { return !isFull(e, a); }), ds = {}; ds[e.mulai] = 1; rest.forEach(function (a) { ds[a.d] = 1; });
    var days = Object.keys(ds).sort(), srt = function (x, y) { return (x.t || '') < (y.t || '') ? -1 : (x.t || '') > (y.t || '') ? 1 : 0; };
    var h = wh(false, 'hari') + '<p class="g4-eb">DETAIL AGENDA</p><h3 class="g4-wt">Agenda</h3><p class="g4-hint">Atur periode tiap agenda. Satu hari boleh banyak agenda.</p><button class="g4-b2 g4-full" data-g4s="agn">+ Tambah agenda</button>';
    if (E5.days(e) > 1) h += '<div class="g4-dy' + (full.length ? '' : ' g4-dim') + '"><span class="g4-dh">SEPANJANG EVENT \u00B7 ' + esc(E5.dateRange(e).toUpperCase()) + '</span><b>' + (full.length ? full.length + ' agenda' : 'Belum ada agenda') + '</b>' + full.sort(srt).map(function (a) { return agItemBtn(e, a); }).join('') + '<button class="g4-add" data-g4s="agsp">+ Tambah agenda sepanjang event</button></div>';
    days.forEach(function (d) { var its = rest.filter(function (a) { return a.d === d; }).sort(srt); h += '<div class="g4-dy' + (its.length ? '' : ' g4-dim') + '"><span class="g4-dh">HARI ' + hariNo(e, d) + ' \u00B7 ' + esc(E5.fdy(d).toUpperCase()) + '</span><b>' + (its.length ? its.length + ' agenda' : 'Belum ada agenda') + '</b>' + its.map(function (a) { return agItemBtn(e, a); }).join('') + '<button class="g4-add" data-g4s="agd" data-v="' + d + '">+ Tambah agenda</button></div>'; });
    return h + '<div class="g4-ff"><button class="g4-b1" data-g4s="x">Selesai</button></div>';
  }
  function itHTML(e) {
    var x = IT, mn = e.mulai, mx = e.selesai || e.mulai, sp = x.d === mn && x.d2 === mx && !x.t && !x.t2 && E5.days(e) > 1;
    return wh(true, 'item') + '<p class="g4-eb">AGENDA</p><h3 class="g4-wt">' + (x.id ? 'Ubah agenda' : 'Agenda baru') + '</h3>' +
      '<label class="g4-fl" for="g4-itn">Nama agenda</label><input id="g4-itn" class="g4-tin" maxlength="60" autocomplete="off" data-typ="agenda" value="' + esc(x.n) + '">' +
      '<div class="g4-lr"><label class="g4-fl">Periode</label>' + infoBtn('periode') + '</div>' +
      (E5.days(e) > 1 ? '<div class="g4-qcs"><button class="g4-qc' + (sp ? ' on' : '') + '" data-g4s="itsp" aria-pressed="' + sp + '">Sepanjang event</button></div>' : '') +
      '<div class="g4-2c"><div><label class="g4-fl" for="g4-itd">Mulai</label><input id="g4-itd" class="g4-tin" type="date" min="' + mn + '" max="' + mx + '" value="' + x.d + '"></div><div><label class="g4-fl" for="g4-itt">Jam <span class="g4-op">opsional</span></label><input id="g4-itt" class="g4-tin" type="time" value="' + esc(x.t) + '"></div></div>' +
      '<div class="g4-2c"><div><label class="g4-fl" for="g4-ite">Selesai</label><input id="g4-ite" class="g4-tin" type="date" min="' + mn + '" max="' + mx + '" value="' + x.d2 + '"></div><div><label class="g4-fl" for="g4-itu">Jam <span class="g4-op">opsional</span></label><input id="g4-itu" class="g4-tin" type="time" value="' + esc(x.t2) + '"></div></div>' +
      '<div class="g4-lr"><label class="g4-fl">Biaya</label></div>' + x.costs.map(function (c, i) { return itRow('c', i, c); }).join('') + '<button class="g4-add" data-g4s="itac">+ Tambah biaya</button>' +
      '<div class="g4-lr"><label class="g4-fl">Checklist</label></div>' + x.cl.map(function (c, i) { return itRow('k', i, c); }).join('') + '<button class="g4-add" data-g4s="itak">+ Tambah checklist</button>' +
      (x.id && cpDays(e, {d: x.d, d2: x.d2}).length ? '<button class="g4-b2 g4-full" data-g4s="itcp">Salin ke hari lain</button>' : '') +
      (x.err ? '<p class="g4-er">' + x.err + '</p>' : '') + '<div class="g4-ff">' + (x.id ? '<button class="g4-b3' + (x.del ? ' on' : '') + '" data-g4s="itdl">' + (x.del ? 'Ketuk lagi untuk menghapus' : 'Hapus') + '</button>' : '<button class="g4-b2" data-g4s="agb">Batal</button>') + '<button class="g4-b1" data-g4s="itsv">Simpan</button></div>';
  }
  function itRead() {
    if (!IT) return; var g = function (i) { var q = $q(i); return q ? q.value : null; }, v;
    if ((v = g('#g4-itn')) !== null) IT.n = v; if ((v = g('#g4-itd'))) IT.d = v; if ((v = g('#g4-ite'))) IT.d2 = v; if ((v = g('#g4-itt')) !== null) IT.t = v; if ((v = g('#g4-itu')) !== null) IT.t2 = v;
    [].forEach.call(OV.querySelectorAll('[data-ai]'), function (el) { var q = el.dataset.ai.split('|'), r = (q[0] === 'c' ? IT.costs : IT.cl)[+q[1]]; if (r) { if (q[2] === 'a') r.a = num(el.value); else r.n = el.value; } });
  }
  function itOpen(a, d, sp) {
    var e = E5.get(G.evp);
    if (a) IT = {id: a.id, d: a.d, d2: dEnd(a), t: a.t || '', t2: a.t2 || '', n: a.n, costs: (a.p || []).map(function (id) { var p = (e.pos || []).filter(function (q) { return q.id === id; })[0]; return p ? {id: p.id, n: p.n, a: p.m === 'r' ? costOf(e, {p: [id]}) : +p.a || 0, g: p.g, ro: p.m === 'r'} : null; }).filter(Boolean), cl: (e.cl || []).filter(function (q) { return q.ak === a.id; }).map(function (q) { return {id: q.id, n: q.n, ok: q.ok}; }), err: '', del: false};
    else IT = {id: null, d: sp ? e.mulai : d, d2: sp ? e.selesai : d, t: '', t2: '', n: '', costs: [], cl: [], err: '', del: false};
    AG.view = 'edit'; sBody(agHTML());
  }
  function itSave() {
    itRead(); var s = IT, e0 = E5.get(G.evp), mx = e0.selesai || e0.mulai;
    if (!s.n.trim()) { s.err = 'Isi nama agenda.'; sBody(agHTML()); return; }
    if (!s.d || !s.d2 || s.d < e0.mulai || s.d2 > mx) { s.err = 'Tanggal harus di dalam tanggal event.'; sBody(agHTML()); return; }
    if (s.d2 < s.d || (s.d2 === s.d && s.t && s.t2 && s.t2 < s.t)) { s.err = 'Waktu selesai tidak boleh sebelum mulai.'; sBody(agHTML()); return; }
    var cs = s.costs.filter(function (c) { return c.n.trim() || c.a; }), bad = cs.filter(function (c) { return !c.n.trim() || (!c.ro && !(c.a > 0)); })[0];
    if (bad) { s.err = 'Lengkapi nama dan nominal tiap biaya, atau hapus barisnya.'; sBody(agHTML()); return; }
    var aid = s.id || E5.rid('a');
    evUpd(function (x) {
      x.ag = x.ag || []; x.pos = x.pos || []; x.cl = x.cl || []; var pids = [];
      cs.forEach(function (c) { if (c.id) { pids.push(c.id); if (!c.ro) x.pos = x.pos.map(function (q) { return q.id === c.id ? Object.assign({}, q, {n: c.n.trim(), a: c.a}) : q; }); } else { var id = E5.rid('p'); pids.push(id); x.pos.push({id: id, g: E5.gGuess(c.n), n: c.n.trim(), m: 'p', a: c.a}); } });
      var old = (x.ag.filter(function (q) { return q.id === aid; })[0] || {p: []}).p || []; old.forEach(function (id) { if (pids.indexOf(id) < 0) x.pos = x.pos.filter(function (q) { return q.id !== id; }); });
      var rec = {id: aid, d: s.d, d2: s.d2, t: s.t, t2: s.t2, n: s.n.trim(), l: '', p: pids};
      if (s.id) x.ag = x.ag.map(function (q) { return q.id === aid ? Object.assign({}, q, rec) : q; }); else x.ag.push(rec);
      var keep = []; s.cl.filter(function (c) { return c.n.trim(); }).forEach(function (c) { if (c.id) { keep.push(c.id); x.cl = x.cl.map(function (q) { return q.id === c.id ? Object.assign({}, q, {n: c.n.trim(), d: rec.d, rem: remOut(c, rec.d)}) : q; }); } else { var id = E5.rid('c'); keep.push(id); x.cl.push({id: id, n: c.n.trim(), d: rec.d, ok: false, ak: aid, rem: remOut(c, rec.d)}); } });
      x.cl = x.cl.filter(function (q) { return q.ak !== aid || keep.indexOf(q.id) >= 0; });
    });
    IT = null; AG.view = 'list'; sBody(agHTML()); X.render();
  }
    function cpDays(e, a) { var out = [], n = E5.days(e), len = (function () { var k = 0, c = a.d; while (c < dEnd(a) && k < 400) { c = E5.add(c, 1); k++; } return k; })(); for (var i = 0; i < n; i++) { var d = E5.add(e.mulai, i); if (d === a.d) continue; if (hDiff(E5.add(d, len), e.selesai || e.mulai) === 0 && E5.add(d, len) > (e.selesai || e.mulai)) continue; var endD = E5.add(d, len); if (endD > (e.selesai || e.mulai)) continue; out.push(d); } return out; }
  function cpHTML(e) {
    var a = (e.ag || []).filter(function (q) { return q.id === AG.cp.id; })[0], ds = cpDays(e, a);
    return wh(true) + '<p class="g4-eb">AGENDA</p><h3 class="g4-wt">Salin ke hari lain</h3><p class="g4-hint">Salinan membawa biaya dan checklist. Ubah yang perlu saja setelahnya.</p>' +
      '<label class="g4-fl">Salin ke</label>' + (ds.length ? '<div class="g4-qcs">' + ds.map(function (d) { var on = AG.cp.sel.indexOf(d) >= 0; return '<button class="g4-qc' + (on ? ' on' : '') + '" data-g4s="cpt" data-v="' + d + '" aria-pressed="' + on + '">Hari ' + hariNo(e, d) + ' \u00B7 ' + esc(E5.fd(d)) + '</button>'; }).join('') + '</div>' : '<p class="g4-none">Tidak ada hari lain yang muat untuk periode ini.</p>') +
      '<div class="g4-ff"><button class="g4-b2" data-g4s="agb">Batal</button><button class="g4-b1" data-g4s="cpok">' + (AG.cp.sel.length ? 'Salin ke ' + AG.cp.sel.length + ' hari' : 'Salin') + '</button></div>';
  }
  function cpDo() {
    var s = AG.cp.sel; if (!s.length) { if (X.toast) X.toast('Pilih minimal satu hari.'); return; }
    evUpd(function (x) {
      var a = x.ag.filter(function (q) { return q.id === AG.cp.id; })[0]; if (!a) return; var len = 0, c = a.d; while (c < dEnd(a) && len < 400) { c = E5.add(c, 1); len++; }
      s.forEach(function (d) {
        var nid = E5.rid('a'), pids = (a.p || []).map(function (id) { var p = x.pos.filter(function (q) { return q.id === id; })[0]; if (!p) return null; var np = Object.assign({}, JSON.parse(JSON.stringify(p)), {id: E5.rid('p')}); x.pos.push(np); return np.id; }).filter(Boolean);
        x.ag.push(Object.assign({}, a, {id: nid, d: d, d2: E5.add(d, len), p: pids}));
        x.cl.filter(function (q) { return q.ak === a.id; }).forEach(function (q) { x.cl.push(Object.assign({}, q, {id: E5.rid('c'), ak: nid, d: d, ok: false})); });
      });
    });
    var n = s.length; AG = {view: 'list'}; sBody(agHTML()); X.render(); if (X.toast) X.toast('Disalin ke ' + n + ' hari');
  }
  var agS1 = agS;
  agS = function (a, v) {
    if (a === 'agn') { itOpen(null, E5.get(G.evp).mulai); return true; }
    if (a === 'agd') { itOpen(null, v); return true; }
    if (a === 'agsp') { itOpen(null, null, true); return true; }
    if (a === 'agi') { var it = (E5.get(G.evp).ag || []).filter(function (q) { return q.id === v; })[0]; if (it) itOpen(it); return true; }
    if (a === 'agb') { if (AG.view === 'edit' || AG.view === 'copy') { IT = null; AG = {view: 'list'}; sBody(agHTML()); } else sClose(); return true; }
    if (a === 'itsp') { itRead(); var e = E5.get(G.evp); IT.d = e.mulai; IT.d2 = e.selesai; IT.t = ''; IT.t2 = ''; sBody(agHTML()); return true; }
    if (a === 'itcp') { itRead(); if (!IT.id) return true; var cid = IT.id; itSave(); if (AG.view === 'list') { AG = {view: 'copy', cp: {id: cid, sel: []}}; sBody(agHTML()); } return true; }
    if (a === 'cpt') { var i = AG.cp.sel.indexOf(v); if (i >= 0) AG.cp.sel.splice(i, 1); else AG.cp.sel.push(v); sBody(agHTML()); return true; }
    if (a === 'cpok') { cpDo(); return true; }
    return agS1(a, v);
  };

  /* ===== revisi 9: satu tombol tambah, kalender dan roda jam 24 ===== */
  var DOW = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], MLG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var PK = null;
  function fmtD(d) { return d ? E5.fdy(d) + ' ' + d.substr(0, 4) : 'Pilih tanggal'; }
  function pkBtn(kind, f, val, lab, opt) { return '<label class="g4-fl">' + lab + (opt ? ' <span class="g4-op">opsional</span>' : '') + '</label><button class="g4-tin g4-pkb' + (val ? '' : ' g4-ph') + '" data-g4s="pk" data-v="' + kind + '|' + f + '" aria-haspopup="dialog">' + (kind === 'd' ? fmtD(val) : (val || 'Pilih jam')) + '</button>'; }
  function rdObj(f) { var i = +f.split(':')[1]; return SH.name === 'epr' ? PR.rows[i] : IT.cl[i]; }
  function getF(f) { if (/^rd:/.test(f)) { var o = rdObj(f); return o ? o.rd || '' : ''; } if (SH.name === 'egl') return GF.d; return SH.name === 'ei' ? (f === 'm' ? EI.m : EI.s) : IT[f]; }
  function setF(f, v) {
    if (/^rd:/.test(f)) { var o = rdObj(f); if (o) { o.rd = v; o.rem = 'c'; } return; }
    if (SH.name === 'egl') { GF.d = v; return; }
    if (SH.name === 'ei') { if (f === 'm') { EI.m = v; if (EI.s < v) EI.s = v; } else EI.s = v; return; }
    IT[f] = v; if (f === 'd' && IT.d2 < v) IT.d2 = v;
  }
  function pkLim(f) { if (/^rd:/.test(f)) { var o = rdObj(f), e0 = E5.get(G.evp); return ['', SH.name === 'epr' ? prBase(o, e0) : (IT.d || e0.mulai)]; } if (SH.name === 'egl') return [C.todayLocal(), '']; var e = E5.get(G.evp); if (SH.name === 'ei') return f === 's' ? [EI.m, ''] : ['', '']; return f === 'd2' ? [IT.d, e.selesai || e.mulai] : [e.mulai, e.selesai || e.mulai]; }
  function pkRender() {
    var o = ov(), h;
    if (PK.kind === 'd') {
      var lim = PK.lim, y = +PK.mo.substr(0, 4), m = +PK.mo.substr(5, 2) - 1, first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), td = C.todayLocal(), c = '';
      for (var i = 0; i < off; i++) c += '<span></span>';
      for (var d = 1; d <= n; d++) { var ds = y + '-' + pad2(m + 1) + '-' + pad2(d), dis = (lim[0] && ds < lim[0]) || (lim[1] && ds > lim[1]); c += '<button class="g4-dc' + (ds === PK.val ? ' on' : '') + (ds === td ? ' td' : '') + '" data-g4s="pkd" data-v="' + ds + '"' + (dis ? ' disabled' : '') + ' aria-label="' + d + ' ' + MLG[m] + '">' + d + '</button>'; }
      h = '<div class="g4-pc g4-pk2" role="dialog" aria-modal="true" data-g4s="noop"><div class="g4-mh"><button class="g4-i" data-g4s="pkm" data-v="-1" aria-label="Bulan sebelumnya">\u2039</button><b>' + MLG[m] + ' ' + y + '</b><button class="g4-i" data-g4s="pkm" data-v="1" aria-label="Bulan berikutnya">\u203A</button></div><div class="g4-dg7">' + DOW.map(function (w) { return '<small>' + w + '</small>'; }).join('') + c + '</div><button class="g4-b2 g4-full" data-g4s="popx">Batal</button></div>';
    } else {
      var hv = PK.val ? +PK.val.substr(0, 2) : 9, mv = PK.val ? +PK.val.substr(3, 2) : 0, col = function (k, cnt, sel) { var s = ''; for (var i = 0; i < cnt; i++) s += '<div class="g4-wi' + (i === sel ? ' on' : '') + '" data-g4s="pkw" data-v="' + k + '|' + i + '">' + pad2(i) + '</div>'; return '<div class="g4-wc" data-wc="' + k + '" tabindex="0" role="listbox" aria-label="' + (k === 'h' ? 'Jam' : 'Menit') + '">' + s + '</div>'; };
      h = '<div class="g4-pc g4-pk2" role="dialog" aria-modal="true" data-g4s="noop"><b>' + (PK.f === 't' ? 'Jam mulai' : 'Jam selesai') + '</b><div class="g4-wl"><div class="g4-wband"></div>' + col('h', 24, hv) + '<span class="g4-wcol">:</span>' + col('m', 60, mv) + '</div><div class="g4-two2"><button class="g4-b2" data-g4s="pkclr">Kosongkan</button><button class="g4-b1" data-g4s="pkok">Pilih</button></div></div>';
    }
    o.querySelector('#g4-pop').innerHTML = h; o.classList.add('pop-on');
    if (PK.kind === 't') [].forEach.call(o.querySelectorAll('.g4-wc'), function (el) { var k = el.dataset.wc; el.scrollTop = (k === 'h' ? (PK.val ? +PK.val.substr(0, 2) : 9) : (PK.val ? +PK.val.substr(3, 2) : 0)) * 44; });
  }
  function pkOpen(kind, f) {
    if (SH.name === 'egl') glRead(); else if (SH.name === 'ei') wzRead(); else if (SH.name === 'epr') prRead(); else itRead();
    var val = getF(f); PK = {kind: kind, f: f, val: val, lim: kind === 'd' ? pkLim(f) : null, mo: (val || C.todayLocal()).substr(0, 7)};
    pkRender();
  }
  function pkDone() { popClose(); PK = null; if (SH.name === 'egl') sBody(glHTML()); else if (SH.name === 'ei') sBody(eiHTML()); else if (SH.name === 'epr') sBody(prHTML()); else sBody(agHTML()); }
  function pkS(a, v) {
    if (a === 'pk') { var q = v.split('|'); pkOpen(q[0], q[1]); return true; }
    if (!PK) return false;
    if (a === 'pkm') { var y = +PK.mo.substr(0, 4), m = +PK.mo.substr(5, 2) - 1 + (+v), d = new Date(y, m, 1); PK.mo = d.getFullYear() + '-' + pad2(d.getMonth() + 1); pkRender(); return true; }
    if (a === 'pkd') { setF(PK.f, v); pkDone(); return true; }
    if (a === 'pkw') { var p = v.split('|'), c = OV.querySelector('.g4-wc[data-wc=' + p[0] + ']'); if (c) c.scrollTo({top: +p[1] * 44, behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); return true; }
    if (a === 'pkok') { var hh = Math.round(OV.querySelector('.g4-wc[data-wc=h]').scrollTop / 44), mm = Math.round(OV.querySelector('.g4-wc[data-wc=m]').scrollTop / 44); setF(PK.f, pad2(Math.min(23, hh)) + ':' + pad2(Math.min(59, mm))); pkDone(); return true; }
    if (a === 'pkclr') { setF(PK.f, ''); pkDone(); return true; }
    return false;
  }
  /* sorot nilai yang sedang dipilih pada roda */
  document.addEventListener('scroll', function (ev) { var el = ev.target; if (!el || !el.classList || !el.classList.contains('g4-wc')) return; var i = Math.round(el.scrollTop / 44); [].forEach.call(el.children, function (c, j) { c.classList.toggle('on', j === i); }); }, true);
  var evS2 = evS;
  evS = function (a, v, b) { if ((a === 'pk' || a.indexOf('pk') === 0) && pkS(a, v)) return true; return evS2(a, v, b); };
  /* popx menutup pemilih */
  var popClose0 = popClose; popClose = function () { PK = null; popClose0(); };

  /* langkah 2 Informasi umum: tombol pemilih */
  var eiHTML2 = eiHTML;
  eiHTML = function () {
    var h = eiHTML2(); if (EI.step !== 2) return h;
    var a = h.indexOf('<div class="g4-2c">'), b = h.indexOf('<div class="g4-lr"><label class="g4-fl" for="g4-elk">');
    if (b < 0) b = h.indexOf('<label class="g4-fl" for="g4-elk">'); if (a < 0 || b < 0) return h;
    return h.slice(0, a) + '<div class="g4-2c"><div>' + pkBtn('d', 'm', EI.m, 'Mulai') + '</div><div>' + pkBtn('d', 's', EI.s, 'Selesai') + '</div></div>' + h.slice(b);
  };
  function wzRead2() {} 

  /* agenda: satu tombol tambah, tanpa kartu atau chip khusus */
  function agHTML() {
    if (AG.view === 'edit') return itHTML(E5.get(G.evp));
    if (AG.view === 'copy') return cpHTML(E5.get(G.evp));
    var e = E5.get(G.evp), all = (e.ag || []).filter(function (a) { return !a.xp; }), ds = {}; ds[e.mulai] = 1; all.forEach(function (a) { ds[a.d] = 1; });
    var srt = function (x, y) { return (x.t || '') < (y.t || '') ? -1 : (x.t || '') > (y.t || '') ? 1 : 0; };
    var h = wh(false, 'hari') + '<p class="g4-eb">DETAIL AGENDA</p><h3 class="g4-wt">Agenda</h3><p class="g4-hint">Atur periode tiap agenda. Satu hari boleh banyak agenda.</p><button class="g4-b1 g4-full" data-g4s="agn">+ Tambah agenda</button>';
    Object.keys(ds).sort().forEach(function (d) { var its = all.filter(function (a) { return a.d === d; }).sort(srt); h += '<div class="g4-dy' + (its.length ? '' : ' g4-dim') + '"><span class="g4-dh">HARI ' + hariNo(e, d) + ' \u00B7 ' + esc(E5.fdy(d).toUpperCase()) + '</span><b>' + (its.length ? its.length + ' agenda' : 'Belum ada agenda') + '</b>' + its.map(function (a) { return agItemBtn(e, a); }).join('') + '</div>'; });
    return h + '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Selesai</button></div>';
  }
  function itHTML(e) {
    var x = IT;
    return wh(true, 'item') + '<p class="g4-eb">AGENDA</p><h3 class="g4-wt">' + (x.id ? 'Ubah agenda' : 'Agenda baru') + '</h3>' +
      '<label class="g4-fl" for="g4-itn">Nama agenda</label><input id="g4-itn" class="g4-tin" maxlength="60" autocomplete="off" data-typ="agenda" value="' + esc(x.n) + '">' +
      '<div class="g4-lr"><label class="g4-fl">Periode</label>' + infoBtn('periode') + '</div>' +
      '<div class="g4-2c"><div>' + pkBtn('d', 'd', x.d, 'Mulai') + '</div><div>' + pkBtn('t', 't', x.t, 'Jam', 1) + '</div></div>' +
      '<div class="g4-2c"><div>' + pkBtn('d', 'd2', x.d2, 'Selesai') + '</div><div>' + pkBtn('t', 't2', x.t2, 'Jam', 1) + '</div></div>' +
      '<div class="g4-lr"><label class="g4-fl">Biaya</label></div>' + x.costs.map(function (c, i) { return itRow('c', i, c); }).join('') + '<button class="g4-add" data-g4s="itac">+ Tambah biaya</button>' +
      '<div class="g4-lr"><label class="g4-fl">Checklist</label></div>' + x.cl.map(function (c, i) { return itRow('k', i, c); }).join('') + '<button class="g4-add" data-g4s="itak">+ Tambah checklist</button>' +
      (x.id && cpDays(e, {d: x.d, d2: x.d2}).length ? '<button class="g4-b2 g4-full" data-g4s="itcp">Salin ke hari lain</button>' : '') +
      (x.err ? '<p class="g4-er">' + x.err + '</p>' : '') + '<div class="g4-ff">' + (x.id ? '<button class="g4-b3' + (x.del ? ' on' : '') + '" data-g4s="itdl">' + (x.del ? 'Ketuk lagi untuk menghapus' : 'Hapus') + '</button>' : '<button class="g4-b2" data-g4s="agb">Batal</button>') + '<button class="g4-b1" data-g4s="itsv">Simpan</button></div>';
  }
  INFO.periode = ['Periode', 'Pilih tanggal dari kalender dan jam dari roda 24 jam. Jam boleh dikosongkan. Untuk agenda sepanjang event, pilih tanggal mulai dan selesai event.'];

  /* ===== revisi 10: Persiapan menampung juga checklist dari agenda ===== */
  function prOpen() {
    var e = E5.get(G.evp); if (!e) return;
    PR = {rows: (e.cl || []).map(function (c) { var a = c.ak ? (e.ag || []).filter(function (q) { return q.id === c.ak; })[0] : null; return {id: c.id, n: c.n, ak: c.ak || '', an: a ? a.n : '', ad: c.d, h: c.ak ? null : (c.h != null ? c.h : Math.max(0, hDiff(e.mulai, c.d))), ok: !!c.ok, rem: remIn(c.rem, c.d).rem, rd: remIn(c.rem, c.d).rd}; }), err: ''};
    PR.rows.sort(function (x, y) { return (x.ak ? 1 : 0) - (y.ak ? 1 : 0); });
    sOpen('epr', prHTML(), true);
  }
  function prHTML() {
    PR.rows = PR.rows.map(function (r, i) { return [r, i]; }).sort(function (x, y) { return ((x[0].ak ? 1 : 0) - (y[0].ak ? 1 : 0)) || (x[1] - y[1]); }).map(function (q) { return q[0]; });
    var e = E5.get(G.evp), have = PR.rows.map(function (r) { return r.n.toLowerCase(); }), sg = E5.sgOf(e).cl.filter(function (c) { return have.indexOf(c[0].toLowerCase()) < 0; });
    return wh(false, 'siap') + '<p class="g4-eb">DETAIL AGENDA</p><h3 class="g4-wt">Persiapan</h3><p class="g4-hint">Persiapan sebelum hari H (mulai ' + esc(E5.fd(e.mulai)) + ') dan checklist dari agenda ada di satu daftar. Pilih H-n untuk n hari sebelum event mulai. Pengingat muncul di lonceng dan Beranda pada hari yang kamu pilih.</p>' +
      (PR.rows.length ? PR.rows.map(function (r, i) {
        return '<div class="g4-pr"><div class="g4-ir"><input class="g4-tin" maxlength="60" autocomplete="off" data-pi="' + i + '" data-typ="siap" value="' + esc(r.n) + '" aria-label="Persiapan"><button class="g4-rm" data-g4s="prrm" data-v="' + i + '" aria-label="Hapus baris">' + IX.xx + '</button></div>' +
          (r.ak ? '<span class="g4-src">Dari agenda ' + esc(r.an || '') + ' \u00B7 ' + esc(E5.fd(r.ad)) + '</span>' : '<div class="g4-qcs">' + HC.concat(HC.indexOf(r.h) < 0 ? [r.h] : []).sort(function (a, b) { return b - a; }).map(function (h) { return '<button class="g4-qc' + (r.h === h ? ' on' : '') + '" data-g4s="prh" data-v="' + i + '|' + h + '" aria-pressed="' + (r.h === h) + '">H-' + h + '</button>'; }).join('') + '</div>') + remChips(r.rem == null ? 0 : r.rem, r.rd, 'prrem', i) + '</div>';
      }).join('') : '<p class="g4-none">Belum ada persiapan.</p>') +
      '<button class="g4-add" data-g4s="pradd">+ Tambah persiapan</button>' +
      (sg.length ? '<label class="g4-fl">Saran untuk jenis ini</label><div class="g4-qcs">' + sg.map(function (c) { return '<button class="g4-qc" data-g4s="prs" data-v="' + esc(c[0]) + '|' + c[1] + '">+ ' + esc(c[0]) + ' (H-' + c[1] + ')</button>'; }).join('') + '</div>' : '') +
      '<div class="g4-ff"><button class="g4-b2" data-g4s="x">Batal</button><button class="g4-b1" data-g4s="prsv">Simpan</button></div>';
  }
  var prS1 = prS;
  function prBase(r, e) { return r.ak ? r.ad : E5.add(e.mulai, -r.h); }
  prS = function (a, v) {
    if (a === 'prrem') { prRead(); var q = v.split('|'), r = PR.rows[+q[0]]; if (r) { var e = E5.get(G.evp); if (q[1] === 'c') { r.rem = 'c'; if (!r.rd) r.rd = prBase(r, e); sBody(prHTML()); pkOpen('d', 'rd:' + q[0]); return true; } r.rem = +q[1]; } sBody(prHTML()); return true; }
    if (a === 'prsv') {
      prRead(); var rows = PR.rows.filter(function (r) { return r.n.trim(); });
      evUpd(function (x) {
        var keep = []; x.cl = x.cl || [];
        rows.forEach(function (r) {
          if (r.id) { keep.push(r.id); x.cl = x.cl.map(function (c) { if (c.id !== r.id) return c; return r.ak ? Object.assign({}, c, {n: r.n.trim(), rem: remOut(r, r.ad)}) : Object.assign({}, c, {n: r.n.trim(), d: E5.add(x.mulai, -r.h), h: r.h, rem: remOut(r, E5.add(x.mulai, -r.h))}); }); }
          else { var id = E5.rid('c'); keep.push(id); x.cl.push({id: id, n: r.n.trim(), d: E5.add(x.mulai, -r.h), h: r.h, ok: false, ak: '', rem: remOut(r, E5.add(x.mulai, -r.h))}); }
        });
        x.cl = x.cl.filter(function (c) { return keep.indexOf(c.id) >= 0; });
      });
      sClose(); X.render(); if (X.toast) X.toast('Persiapan tersimpan'); return true;
    }
    return prS1(a, v);
  };

  /* ============ Dana Tujuan: model alokasi per akun ============ */
  var GA = {goals: [], use: '', add: '', key: ''}, GF = null, GS = null;
  G.gp = '';
  INFO.gtarget = ['Target', 'Jumlah uang yang ingin dikumpulkan untuk tujuan ini. Bisa diubah kapan saja.'];
  INFO.gtenggat = ['Tenggat', 'Tenggat dipakai untuk menghitung setoran per bulan yang perlu dijaga. Boleh dikosongkan bila tujuan tidak punya batas waktu.'];
  INFO.galok = ['Alokasi', 'Alokasi menandai sebagian saldo sebuah akun untuk tujuan ini. Uangnya tetap di akun, tidak dipindah. Satu akun bisa dibagi ke beberapa tujuan. Bila saldo akun turun di bawah total alokasi, alokasi berkurang otomatis.'];
  TYP.gnama = ['Dana Darurat', 'Motor baru', 'Liburan Jepang', 'DP rumah'];
  TYP.gtarget = ['60.000.000', '25.000.000', '15.000.000'];
  function gToday() { return C.todayLocal(); }
  function gAdd(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate()); }
  function gBm() { var o = {}; try { C.walletBalances(X.getLines(), S.M, null).forEach(function (w) { o[w.nama] = w.saldo; }); } catch (e) {} return o; }
  function gGet(id) { return gAll().filter(function (g) { return g.id === id; })[0]; }
  function gAt(g, a) { var l = g.alk.filter(function (x) { return x.a === a; })[0]; return l ? l.n : 0; }
  function gTot(g) { return g.alk.reduce(function (s, l) { return s + l.n; }, 0); }
  function gUsed(a, ex) { return gAll().reduce(function (s, g) { return s + (g.id === ex ? 0 : gAt(g, a)); }, 0); }
  /* Penyimpanan: catatan rencana jenis 'tujuan' (X.rc), antrean lokal bila gagal kirim. Tidak ada perubahan Apps Script. */
  var GPK = 'doit_g6t', GPEND = (X.lsGet && X.lsGet(GPK)) || {}, GBUSY = {}, GCACHE = {}, GFT = null;
  function gSavePend() { try { localStorage.setItem(GPK, JSON.stringify(GPEND)); } catch (e) {} }
  function gNewId() { return 'GT' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(); }
  function gRec(g) {
    var o = {v: 6, nama: g.nama, target: +g.target || 0, tenggat: g.tenggat || '', foto: g.foto || '', alk: g.alk.map(function (l) { return {a: l.a, n: l.n}; }),
      hist: g.hist.slice(0, 60), bud: g.bud || null, used: !!g.used, pen: (g.pen || []).slice(), aktif: true, dompet: [], setoran: [], awal: Math.round(gTot(g)), t: Date.now()};
    if (g.lama) o.lama = g.lama;
    return o;
  }
  function gFlush() {
    Object.keys(GPEND).forEach(function (id) {
      if (GBUSY[id]) return; var d = GPEND[id]; GBUSY[id] = 1;
      X.rc.save('tujuan', d, id).then(function () { if (GPEND[id] === d) { delete GPEND[id]; gSavePend(); } }, function () {}).then(function () { delete GBUSY[id]; });
    });
  }
  function gDirty(g) {
    if (!g.id) g.id = gNewId();
    GPEND[g.id] = gRec(g); gSavePend(); clearTimeout(GFT); GFT = setTimeout(gFlush, 300);
  }
  setInterval(function () { if (Object.keys(GPEND).length && navigator.onLine !== false) gFlush(); }, 30000);
  window.addEventListener('online', gFlush);
  function gFrom(r, id, rem) {
    var o = {id: id, nama: r.nama || '', target: +r.target || 0, tenggat: r.tenggat || '', foto: r.foto || '', alk: [], hist: [], bud: null, used: false, pen: []};
    if (Array.isArray(r.alk)) {
      o.alk = r.alk.map(function (l) { return {a: l.a, n: +l.n || 0}; }); o.hist = (r.hist || []).slice(); o.bud = r.bud || null; o.used = !!r.used; o.pen = (r.pen || []).slice(); if (r.lama) o.lama = r.lama;
    } else {
      /* Catatan lama (sebelum 6.0.0): akun yang ditautkan menjadi alokasi sebesar saldo yang masih bebas. Setoran manual lama disimpan di 'lama' dan tidak dihitung. */
      (r.dompet || []).forEach(function (a) { var n = Math.max(0, Math.min(rem[a] || 0, Math.max(0, o.target - o.alk.reduce(function (z, l) { return z + l.n; }, 0)))); if (n > 0) { o.alk.push({a: a, n: Math.round(n)}); rem[a] -= n; } });
      o.pen = (r.dompet || []).slice();
      if ((+r.awal || 0) || (r.setoran || []).length || (r.dompet || []).length) o.lama = {awal: +r.awal || 0, setoran: r.setoran || [], dompet: r.dompet || []};
    }
    return o;
  }
  function gAll() {
    var seen = {}, out = [], rem = null;
    function mk(src, id) {
      var sig = JSON.stringify(src), c = GCACHE[id];
      if (!c || c.sig !== sig) { if (!rem) { rem = {}; try { var b = gBm(); Object.keys(b).forEach(function (k) { rem[k] = Math.max(0, b[k]); }); } catch (e) {} } c = GCACHE[id] = {sig: sig, g: gFrom(src, id, rem)}; }
      seen[id] = 1; out.push(c.g);
    }
    (X.rc.list('tujuan') || []).forEach(function (r) { if (r.aktif === false || GPEND[r.id]) return; mk(r, r.id); });
    Object.keys(GPEND).forEach(function (id) { if (GPEND[id].aktif !== false) mk(GPEND[id], id); });
    GA.goals = out; return out;
  }
  function gNorm() {
    var all = gAll(), bm = gBm(), acc = {}, hit = {};
    if (!Object.keys(bm).length || !S.M || !(S.M.dompetAktif || []).length) return;   /* saldo belum termuat: jangan mengurangi apa pun */
    all.forEach(function (g) { g.alk.forEach(function (l) { (acc[l.a] = acc[l.a] || []).push({g: g, l: l}); }); });
    Object.keys(acc).forEach(function (a) {
      if (!(a in bm)) return;
      var tot = 0; acc[a].forEach(function (x) { tot += x.l.n; }); var s = Math.max(0, bm[a] || 0); if (tot <= s + 0.5) return;
      var over = tot - s, left = over;
      acc[a].forEach(function (x, i, arr) { var c = i === arr.length - 1 ? left : Math.round(over * x.l.n / tot); c = Math.min(c, x.l.n, left); if (c > 0) { x.l.n -= c; left -= c; x.g.hist.unshift({d: gToday(), n: -c, a: a, s: 'auto'}); hit[x.g.id] = x.g; } });
    });
    all.forEach(function (g) { g.alk = g.alk.filter(function (l) { return l.n > 0; }); });
    Object.keys(hit).forEach(function (id) { gDirty(hit[id]); });
  }
  function gInfo(g) {
    var t = gToday(), k = gTot(g), sisa = Math.max(0, g.target - k), left = 0, need = 0, dep = 0, since = gAdd(t, -60);
    if (g.tenggat && g.tenggat >= t) { left = Math.max(1, Math.ceil((new Date(g.tenggat + 'T00:00:00') - new Date(t + 'T00:00:00')) / 86400000 / 30)); need = sisa / left; }
    g.hist.forEach(function (h) { if (h.n > 0 && h.d >= since) dep += h.n; });
    var avg = dep / 2, st = 'go', lb = 'Di jalur';
    if (g.used) { st = 'used'; lb = 'Terpakai'; }
    else if (k >= g.target) { st = 'done'; lb = 'Tercapai'; }
    else if (g.tenggat && g.tenggat < t) { st = 'late'; lb = 'Lewat tenggat'; }
    else if (need && avg < need * 0.95) { if (avg >= need * 0.6) { st = 'near'; lb = 'Agak tertinggal'; } else { st = 'low'; lb = 'Tertinggal'; } }
    return {k: k, sisa: sisa, pct: g.target ? k / g.target : 0, left: left, need: need, avg: avg, st: st, lb: lb};
  }
  function gAccs(g) { return g.alk.map(function (l) { return esc(l.a); }).join(', '); }
  function gPh(i) { return '<span class="g4-ph g4g-' + i.st + '">' + i.lb + '</span>'; }
  function gSentence(g, i) {
    if (i.st === 'done') return 'Target tercapai';
    if (i.st === 'used') return 'Dana sudah dipakai';
    if (i.need) return 'Setoran 2 bulan terakhir rata-rata ' + rp(i.avg) + ' per bulan, perlu ' + rp(i.need);
    return 'Sisa ' + rp(i.sisa);
  }
  function gCardHTML(g) {
    var i = gInfo(g);
    return '<div class="g4-c g4-card g4-rv g4g-card"><button class="g4-cb" data-g4="gp" data-id="' + esc(g.id) + '">' + (g.foto ? '<span class="g4g-ph" style="background-image:url(' + g.foto + ')"></span>' : '') +
      '<span class="g4-r1"><b>' + esc(g.nama) + '</b>' + gPh(i) + '</span><span class="g4-dt">' + (g.tenggat ? 'Tenggat ' + esc(C.fmtTgl(g.tenggat)) : 'Tanpa tenggat') + (g.alk.length ? ' \u00B7 ' + gAccs(g) : '') + '</span>' +
      '<span class="g4-r2"><span>' + rp(i.k) + ' dari ' + rp(g.target) + '</span><span>' + pct(i.pct) + '%</span></span>' + bar(i.pct, i.st === 'late' || i.st === 'low' ? 'bad' : '') + '</button>' +
      '<div class="g4-gf"><span>' + gSentence(g, i) + '</span>' + (i.st === 'used' ? '' : '<button class="g4-sb" data-g4="gsetor" data-id="' + esc(g.id) + '">Setor</button>') + '</div></div>';
  }
  goalHTML = function () {
    gNorm(); var act = gAll().filter(function (g) { return !g.used; }), us = gAll().filter(function (g) { return g.used; });
    var chips = '<div class="g4-chs g4-rv">' + addb('Tujuan baru', 'data-g4="gnew"') + lapChip() + '</div>' + (window.__LAT ? '' : '<button type="button" class="g4-c g4-pdb g4-rv" data-pdopen="goal"><span><b>Coba panduan dana tujuan</b><small>Latihan membuat tujuan dan menyetor. Data contoh.</small></span>' + IX.pl.replace(/<svg([^>]*)>[\s\S]*<\/svg>/, '<svg$1><path d="M9 6l6 6-6 6"/></svg>') + '</button>');
    if (!act.length && !us.length) return chips + empty('Belum ada dana tujuan', 'Tabung untuk dana darurat, liburan, atau pembelian besar dengan target dan tenggat.', '');
    var tk = 0, tt = 0, ok = 0; act.forEach(function (g) { var i = gInfo(g); tk += i.k; tt += g.target; if (i.st === 'go' || i.st === 'done') ok++; });
    var hero = act.length ? '<div class="g4-c g4-hero g4-rv"><small>Terkumpul di semua tujuan</small><b class="g4-big">' + rp(tk) + '</b><div class="g4-pb">' + bar(tt ? tk / tt : 0, '') + '</div><div class="g4-hl"><span>Target ' + rp(tt) + '</span><b>' + pct(tt ? tk / tt : 0) + '%</b></div><div class="g4-hs">' + act.length + ' tujuan aktif, ' + ok + ' di jalur</div></div>' : '';
    var grp = {done: [], go: [], low: [], used: []};
    gAll().forEach(function (g) { var i = gInfo(g); grp[i.st === 'done' ? 'done' : i.st === 'used' ? 'used' : i.st === 'go' ? 'go' : 'low'].push(g); });
    var GL = [['done', 'Tercapai', '#1F7A31'], ['go', 'Di jalur', '#2E8B57'], ['low', 'Tertinggal', '#BC3434'], ['used', 'Terpakai', '#8A94A6']];
    return hero + chips + '<div class="g4-gs">' + GL.map(function (x) { return gGrp('gl_' + x[0], x[1], x[2], grp[x[0]]); }).join('') + '</div>';
  };
  function gRow(g) {
    var i = gInfo(g), sub = pct(i.pct) + '% \u00B7 ' + (g.tenggat ? 'Tenggat ' + esc(C.fmtTgl(g.tenggat)) : 'Tanpa tenggat') + (i.st === 'near' ? ' \u00B7 Agak tertinggal' : i.st === 'late' ? ' \u00B7 Lewat tenggat' : '');
    return '<button class="g4-ar g4-er3" data-g4="gp" data-id="' + esc(g.id) + '"><span class="g4-an"><b>' + esc(g.nama) + '</b><em>' + sub + '</em></span><span class="g4-am">' + rp(i.k) + '</span></button>';
  }
  function gGrp(key, label, color, list) {
    var op = !!G.eo[key] && list.length > 0;
    return '<div class="g4-c g4-g g4-rv' + (op ? ' open' : '') + (list.length ? '' : ' g4-gz') + '"><button class="g4-gh" data-g4="eg" data-g="' + key + '" aria-expanded="' + op + '"' + (list.length ? '' : ' aria-disabled="true"') + '><i class="g4-dot" style="background:' + color + '"></i>' +
      '<span class="g4-an"><b>' + label + '</b><em>' + (list.length ? list.length + ' tujuan' : 'Tidak ada') + '</em></span><span class="g4-cv">' + IX.dn + '</span></button>' +
      (op ? '<div class="g4-gb">' + list.map(gRow).join('') + '</div>' : '') + '</div>';
  }
  var SRCL = {alok: 'Dialokasikan dari saldo', trf: 'Transfer', budget: 'Dari Budget Tabungan', catat: 'Transfer lewat Catat', pakai: 'Dipakai lewat Catat', auto: 'Berkurang otomatis karena saldo akun turun'};
  function gdHTML() {
    var g = gGet(G.gp); if (!g) { G.gp = ''; return goalHTML(); } gNorm();
    var i = gInfo(g), bm = gBm(), t = gToday(), eta = '';
    if (i.avg > 0 && i.sisa > 0) { var d = new Date(t + 'T00:00:00'); d.setMonth(d.getMonth() + Math.ceil(i.sisa / i.avg)); eta = 'Dengan laju setoran sekarang, target tercapai sekitar ' + MLG[d.getMonth()] + ' ' + d.getFullYear() + '.'; }
    var hero = '<div class="g4-c g4-hero g4-rv g4g-dh">' + (g.foto ? '<span class="g4g-bg" style="background-image:url(' + g.foto + ')"></span>' : '') + '<div class="g4g-hi"><div class="g4-r1"><b class="g4g-nm">' + esc(g.nama) + '</b>' + gPh(i) + '</div><small>Terkumpul</small><b class="g4-big">' + rp(i.k) + '</b><div class="g4-pb">' + bar(i.pct, i.st === 'late' || i.st === 'low' ? 'bad' : '') + '</div><div class="g4-hl"><span>Target ' + rp(g.target) + '</span><b>' + pct(i.pct) + '%</b></div></div>' +
      '<div class="g4g-fx"><div><small>Sisa</small><b>' + rp(i.sisa) + '</b></div><div><small>Tenggat</small><b>' + (g.tenggat ? esc(C.fmtTgl(g.tenggat)) : 'Tanpa tenggat') + '</b></div><div><small>Perlu per bulan</small><b>' + (i.need ? rp(i.need) : '-') + '</b></div><div><small>Rata-rata setoran</small><b>' + rp(i.avg) + '</b></div></div>' + (eta ? '<p class="g4g-eta">' + eta + '</p>' : '') + '</div>';
    var ar = g.alk.length ? g.alk.map(function (l) { var tr = (bm[l.a] || 0) - gUsed(l.a, ''); return '<div class="g4-c g4g-ar"><span><b>' + esc(l.a) + '</b><small>Saldo ' + rp(bm[l.a] || 0) + ' \u00B7 tersedia ' + rp(Math.max(0, tr)) + '</small></span><b>' + rp(l.n) + '</b></div>'; }).join('') : '<div class="g4-c g4g-ar"><span><b>Belum ada alokasi</b><small>Alokasikan saldo akun lewat tombol Setor.</small></span></div>';
    var bud = g.bud ? '<div class="g4-c g4g-ar"><span><b>Pos ' + esc(g.bud.n) + '</b><small>' + rp(g.bud.a) + ' per bulan masuk ke alokasi di ' + esc(g.bud.ak) + '</small></span></div>' : '';
    var hs = g.hist.length ? g.hist.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; }).map(function (h) {
      return '<div class="g4g-hr"><span><b>' + (SRCL[h.s] || 'Setoran') + (h.s === 'trf' && h.from ? ' dari ' + esc(h.from) : '') + '</b><small>' + esc(C.fmtTgl(h.d)) + (h.a ? ' \u00B7 ' + esc(h.a) : '') + '</small></span><b class="' + (h.n < 0 ? 'g4g-ng' : 'g4g-ps') + '">' + (h.n < 0 ? '\u2212' : '+') + rp(Math.abs(h.n)) + '</b></div>';
    }).join('') : '<p class="g4-hint">Belum ada setoran.</p>';
    return '<div class="g4 g4p g4gd" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '"><div class="g4-bd" data-tab="goal">' + hero + sec('Akun alokasi', infoPage('galok').replace('data-g4="inf"', 'data-g4s="info"'), ar + bud) +
      sec('Riwayat', '', '<div class="g4-c g4g-hl">' + hs + '</div>') + '<div class="g4g-bt">' + (i.st === 'used' ? '' : '<button class="g4-b1" data-g4="gsetor" data-id="' + esc(g.id) + '">Setor</button>') + '<button class="g4-b2" data-g4="gedit" data-id="' + esc(g.id) + '">Ubah</button></div></div></div>';
  }
  /* --- form tujuan (3 langkah) --- */
  function gAccList(ex) { var bm = gBm(); return Object.keys(bm).filter(function (a) { return bm[a] > 0; }).map(function (a) { return {a: a, s: bm[a], t: Math.max(0, bm[a] - gUsed(a, ex))}; }); }
  function glOpen(id) {
    gNorm(); var g = id ? gGet(id) : null, al = {}; if (g) g.alk.forEach(function (l) { al[l.a] = l.n; });
    GF = {id: id || '', step: 1, n: g ? g.nama : '', t: g ? g.target : 0, d: g ? g.tenggat : '', foto: g ? g.foto : '', al: al, err: ''}; sOpen('egl', glHTML(), true);
  }
  function glRead() {
    var x;
    if (GF.step === 1) { if ((x = $q('#g4-gn'))) GF.n = x.value; if ((x = $q('#g4-gt'))) GF.t = num(x.value); }
    if (GF.step === 3) [].forEach.call(OV.querySelectorAll('[data-ga]'), function (el) { var n = num(el.value); if (n) GF.al[el.dataset.ga] = n; else delete GF.al[el.dataset.ga]; });
  }
  function glTot() { var s = 0; Object.keys(GF.al).forEach(function (a) { s += GF.al[a]; }); return s; }
  function glHTML() {
    var s = GF, T = {1: ['Apa tujuan tabunganmu?', 'Beri nama dan tentukan targetnya.', 'gtarget'], 2: ['Kapan targetnya tercapai?', 'Tenggat membantu menghitung setoran per bulan. Boleh dikosongkan.', 'gtenggat'], 3: ['Ditampung di akun mana?', 'Pilih akun penampung tujuan ini dan tandai berapa dari saldonya. Setor hanya ke akun-akun ini.', 'galok']}[s.step], back = s.step > 1;
    var h = '<div class="g4-wh"><button class="g4-bk" data-g4s="glb" aria-label="' + (back ? 'Kembali' : 'Tutup') + '">' + (back ? IC.back : IX.xx) + '</button>' + infoBtn(T[2]) + '</div><p class="g4-eb">LANGKAH ' + s.step + ' DARI 3</p><h3 class="g4-wt">' + T[0] + '</h3><p class="g4-hint">' + T[1] + '</p>';
    if (s.step === 1) h += lbl('Nama tujuan', '', 'g4-gn') + '<input id="g4-gn" class="g4-tin" maxlength="50" autocomplete="off" data-typ="gnama" value="' + esc(s.n) + '">' + lbl('Target', '', 'g4-gt') + '<input id="g4-gt" class="g4-tin" inputmode="numeric" autocomplete="off" data-typ="gtarget" value="' + th(s.t) + '">';
    else if (s.step === 2) h += pkBtn('d', 'gt', s.d, 'Tenggat', true) + '<label class="g4-fl">Foto <span class="g4-op">opsional</span></label>' + (s.foto ? '<div class="g4g-fp"><span style="background-image:url(' + s.foto + ')"></span><button class="g4-b2" data-g4s="gfx">Hapus foto</button></div>' : '<label class="g4-b2 g4g-fb">Pilih foto<input id="g4-gf" type="file" accept="image/*"></label>') + '<p class="g4-hint g4-hn">Foto tampil sebagai latar di halaman detail tujuan.</p>';
    else {
      var L = gAccList(s.id);
      h += L.map(function (x) {
        var cur = s.al[x.a] || 0, mine = 0; return '<div class="g4g-ar2"><div class="g4g-al"><b>' + esc(x.a) + '</b><small>Saldo ' + rp(x.s) + ' \u00B7 tersedia ' + rp(x.t) + '</small></div><input class="g4-tin g4g-an" inputmode="numeric" data-ga="' + esc(x.a) + '" placeholder="0" value="' + th(cur) + '" aria-label="Alokasi dari ' + esc(x.a) + '"><button class="g4g-mx" data-g4s="gmax" data-v="' + esc(x.a) + '">Maks</button></div>';
      }).join('') + '<p id="g4-gtot" class="g4-hint g4-hn">Total alokasi ' + rp(glTot()) + '</p>';
    }
    h += (s.err ? '<p class="g4-er">' + s.err + '</p>' : '') + '<div class="g4-ff"><button class="g4-b1" data-g4s="gln">' + (s.step === 3 ? 'Simpan' : 'Lanjut') + '</button></div>';
    return h;
  }
  function glCheck() {
    var s = GF;
    if (s.step === 1) { if (s.n.trim().length < 2) return 'Isi nama tujuan.'; if (!(s.t > 0)) return 'Isi target lebih dari nol.'; }
    if (s.step === 3) { var L = gAccList(s.id), bad = ''; L.forEach(function (x) { if ((s.al[x.a] || 0) > x.t && !bad) bad = 'Alokasi di ' + x.a + ' melebihi saldo yang tersedia (' + rp(x.t) + ').'; }); if (bad) return bad; }
    return '';
  }
  function glSave() {
    var s = GF, g = s.id ? gGet(s.id) : null, t = gToday();
    if (!g) { g = {id: gNewId(), nama: '', target: 0, tenggat: '', foto: '', alk: [], pen: [], hist: [], bud: null, used: false}; }
    g.nama = s.n.trim(); g.target = s.t; g.tenggat = s.d; g.foto = s.foto;
    Object.keys(s.al).forEach(function (a) { var old = gAt(g, a), n = s.al[a]; if (n !== old) g.hist.unshift({d: t, n: n - old, a: a, s: 'alok'}); });
    g.alk.forEach(function (l) { if (!(l.a in s.al) && l.n > 0) g.hist.unshift({d: t, n: -l.n, a: l.a, s: 'alok'}); });
    g.pen = Object.keys(s.al); g.alk = Object.keys(s.al).map(function (a) { return {a: a, n: s.al[a]}; }); gDirty(g); GF = null; sClose(); G.tab = 'goal'; G.gp = g.id; X.render(); window.scrollTo(0, 0); if (X.toast) X.toast('Dana Tujuan tersimpan');
  }
  function glS(a, v) {
    if (!GF) return false;
    if (a === 'glb') { glRead(); if (GF.step > 1) { GF.step--; GF.err = ''; sBody(glHTML()); typeAll(); } else sClose(); return true; }
    if (a === 'gln') { glRead(); GF.err = glCheck(); if (GF.err) { sBody(glHTML()); return true; } if (GF.step < 3) { GF.step++; sBody(glHTML()); typeAll(); } else glSave(); return true; }
    if (a === 'gfx') { GF.foto = ''; sBody(glHTML()); return true; }
    if (a === 'gmax') { glRead(); var x = gAccList(GF.id).filter(function (q) { return q.a === v; })[0]; if (x) { GF.al[v] = x.t; sBody(glHTML()); } return true; }
    return false;
  }
  function glI(t, ev) {
    if (!GF) return;
    if (t.id === 'g4-gt') { t.value = th(num(t.value)); GF.t = num(t.value); return; }
    if (t.id === 'g4-gn') { GF.n = t.value; return; }
    if (t.dataset && t.dataset.ga) { t.value = th(num(t.value)); glRead(); var e = $q('#g4-gtot'); if (e) e.textContent = 'Total alokasi ' + rp(glTot()); return; }
    if (t.id === 'g4-gf' && t.files && t.files[0]) {
      var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var cw = 480, ch = 300, c = document.createElement('canvas'); c.width = cw; c.height = ch; var cx = c.getContext('2d'), sc = Math.max(cw / im.width, ch / im.height), iw = im.width * sc, ih = im.height * sc; cx.drawImage(im, (cw - iw) / 2, (ch - ih) / 2, iw, ih); var q = 0.72, u = c.toDataURL('image/jpeg', q); while (u.length > 40000 && q > 0.3) { q -= 0.08; u = c.toDataURL('image/jpeg', q); } GF.foto = u; sBody(glHTML()); }; im.src = rd.result; }; rd.readAsDataURL(t.files[0]);
    }
  }
  /* --- sheet Setor --- */
  function gsOpen(id) { gNorm(); var gg = gGet(id), pn = (gg.pen || []); GS = {id: id, mode: 'a', a: pn.length === 1 ? pn[0] : '', f: '', t: pn.length === 1 ? pn[0] : '', n: 0, err: ''}; sOpen('egs', gsHTML(), true); }
  function gsPv() {
    var s = GS, g = gGet(s.id), L = gAccList(''), x = L.filter(function (q) { return q.a === (s.mode === 'a' ? s.a : s.f); })[0];
    if (!x) return 'Pilih akun lebih dulu.'; if (!s.n) return 'Tersedia di ' + x.a + ': ' + rp(x.t) + '.';
    if (s.mode === 'a') return 'Alokasi ' + g.nama + ' di ' + x.a + ' menjadi ' + rp(gAt(g, x.a) + s.n) + '. Sisa tersedia ' + rp(Math.max(0, x.t - s.n)) + '.';
    return x.a + ' berkurang ' + rp(s.n) + (s.t ? ', ' + s.t + ' bertambah, alokasi ' + g.nama + ' di sana menjadi ' + rp(gAt(g, s.t) + s.n) + '.' : '.');
  }
  function gsHTML() {
    var s = GS, g = gGet(s.id), L = gAccList(''), m = s.mode === 'a', pen = g.pen || [];
    var pk = function (act, cur, lst) { return lst.map(function (x) { var on = cur === x.a; return '<button class="g4-po' + (on ? ' on' : '') + '" data-g4s="' + act + '" data-v="' + esc(x.a) + '" aria-pressed="' + on + '"><b>' + esc(x.a) + '</b><em>' + (x.t != null ? 'tersedia ' + rp(x.t) : '') + '</em></button>'; }).join(''); };
    var h = '<div class="g4-wh"><button class="g4-bk" data-g4s="x" aria-label="Tutup">' + IX.xx + '</button></div><h3 class="g4-wt">Setor ke ' + esc(g.nama) + '</h3><p class="g4-hint">Pilih cara menambah dana tujuan ini.</p>' +
      '<div class="g4-sg2" role="tablist">' + [['a', 'Tandai saldo'], ['t', 'Pindahkan uang']].map(function (q) { return '<button role="tab" aria-selected="' + (s.mode === q[0]) + '" class="' + (s.mode === q[0] ? 'on' : '') + '" data-g4s="gsm" data-v="' + q[0] + '">' + q[1] + '</button>'; }).join('') + '</div>';
    if (m) h += '<p class="g4-hint">Tanpa transaksi. Sebagian saldo yang sudah ada di akun penampung ditandai untuk tujuan ini.</p>' + lbl('Akun penampung') + (pen.length ? pk('gsa', s.a, L.filter(function (x) { return pen.indexOf(x.a) >= 0 && x.t > 0; })) : '<p class="g4-hint">Tujuan ini belum punya akun penampung. Tambahkan lewat Ubah.</p>');
    else h += '<p class="g4-hint">Uang dipindah dari akun mana saja ke akun penampung tujuan ini, dicatat sebagai Transfer di Transaksi.</p>' + lbl('Dari akun') + pk('gsf', s.f, L.filter(function (x) { return x.t > 0 && x.a !== s.t; })) + lbl('Ke akun penampung') + (pen.length ? pk('gst', s.t, pen.filter(function (a) { return a !== s.f; }).map(function (a) { return {a: a, t: null}; })) : '<p class="g4-hint">Tujuan ini belum punya akun penampung. Tambahkan lewat Ubah.</p>');
    h += lbl('Jumlah', '', 'g4-gsn') + '<input id="g4-gsn" class="g4-tin" inputmode="numeric" autocomplete="off" placeholder="0" value="' + th(s.n) + '"><p id="g4-gsp" class="g4-hint g4-hn">' + gsPv() + '</p>' + (s.err ? '<p class="g4-er">' + s.err + '</p>' : '') +
      '<div class="g4-ff"><button class="g4-b1" data-g4s="gsok">' + (m ? 'Alokasikan' : 'Transfer dan alokasikan') + '</button></div>';
    return h;
  }
  function gsOk() {
    var s = GS, g = gGet(s.id), L = gAccList(''), src = m0(), t = gToday(), msg = '';
    function m0() { return L.filter(function (q) { return q.a === (s.mode === 'a' ? s.a : s.f); })[0]; }
    if (!src) { s.err = 'Pilih akun dulu.'; sBody(gsHTML()); return; }
    if (!(s.n > 0)) { s.err = 'Isi jumlah lebih dari nol.'; sBody(gsHTML()); return; }
    if (s.n > src.t) { s.err = 'Jumlah melebihi saldo tersedia di ' + src.a + ' (' + rp(src.t) + ').'; sBody(gsHTML()); return; }
    if (s.mode === 'a') { addAlk(g, s.a, s.n); g.hist.unshift({d: t, n: s.n, a: s.a, s: 'alok'}); gDirty(g); msg = 'Dialokasikan ' + rp(s.n); }
    else {
      if (!s.t) { s.err = 'Pilih akun tujuan.'; sBody(gsHTML()); return; }
      try { var f = X.newForm({waktu: t + 'T' + new Date().toTimeString().substr(0, 5), jenis: 'Transfer', dompet: s.f, dompetTujuan: s.t, jumlah: s.n, catatan: 'Dana Tujuan: ' + g.nama}), x = C.makeTx(f, S.cfg.user, S.M, S.tx, {}); x._pending = true; S.tx[x.ID] = x; window.__G2TX = window.__G2TX || {}; window.__G2TX[x.ID] = x; X.enqueue({action: 'tambah', body: {tx: C.toPayload(f)}}); }
      catch (e) { s.err = 'Transfer belum bisa dicatat. Coba lagi.'; sBody(gsHTML()); return; }
      addAlk(g, s.t, s.n); g.hist.unshift({d: t, n: s.n, a: s.t, s: 'trf', from: s.f}); gDirty(g); msg = 'Transfer ' + rp(s.n) + ' dicatat';
    }
    GS = null; sClose(); X.render(); if (X.toast) X.toast(msg);
  }
  function addAlk(g, a, n) { var l = g.alk.filter(function (x) { return x.a === a; })[0]; if (l) l.n += n; else g.alk.push({a: a, n: n}); }
  function gsS(a, v) {
    if (!GS) return false;
    function rd() { var x = $q('#g4-gsn'); if (x) GS.n = num(x.value); }
    if (a === 'gsm') { rd(); GS.mode = v; GS.err = ''; sBody(gsHTML()); return true; }
    if (a === 'gsa') { rd(); GS.a = v; sBody(gsHTML()); return true; }
    if (a === 'gsf') { rd(); GS.f = v; if (GS.t === v) GS.t = ''; sBody(gsHTML()); return true; }
    if (a === 'gst') { rd(); GS.t = v; sBody(gsHTML()); return true; }
    if (a === 'gsok') { rd(); gsOk(); return true; }
    return false;
  }
  function gsI(t) { if (!GS) return; if (t.id === 'g4-gsn') { t.value = th(num(t.value)); GS.n = num(t.value); var p = $q('#g4-gsp'); if (p) p.textContent = gsPv(); } }
  var evS3 = evS;
  evS = function (a, v, b) { if (SH.name === 'egl' && glS(a, v, b)) return true; if (SH.name === 'egs' && gsS(a, v, b)) return true; return evS3(a, v, b); };
  var evI3 = evI;
  evI = function (t, ev) { if (SH.name === 'egl') { glI(t, ev); return; } if (SH.name === 'egs') { gsI(t); return; } return evI3(t, ev); };
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-g4]'); if (!el || !el.closest('#app')) return; var a = el.dataset.g4;
    if (a === 'gp') { G.gp = el.dataset.id; X.render(); window.scrollTo(0, 0); }
    else if (a === 'gdx') { G.gp = ''; X.render(); window.scrollTo(0, 0); }
    else if (a === 'gnew') glOpen('');
    else if (a === 'gedit') glOpen(el.dataset.id);
    else if (a === 'gsetor') gsOpen(el.dataset.id);
  });
  /* --- Catat: kartu "Memengaruhi Dana Tujuan" --- */
  function gaAmt(j, d) { if (j === 'keluar') return d.mode === 'dibayarin' ? 0 : d.jml; if (j === 'transfer') return d.jml + (d.admin || 0); if (j === 'utang' && d.tipe !== 'baru') return d.jml; if (j === 'piutang' && d.tipe === 'baru') return d.jml; return 0; }
  function gaFx(j, d) {
    gNorm(); var a = d.akun, amt = gaAmt(j, d), bm = gBm(); if (!amt || !a) return null;
    var here = gAll().filter(function (g) { return !g.used && gAt(g, a) > 0; }); if (!here.length) return null;
    var tot = 0; here.forEach(function (g) { tot += gAt(g, a); }); var free = Math.max(0, (bm[a] || 0) - tot), use = here.filter(function (g) { return g.id === GA.use; })[0], cuts = [], rem = amt;
    if (use) { var c = Math.min(rem, gAt(use, a)); cuts.push({g: use, n: c, why: 'pakai'}); rem -= c; }
    var short = Math.max(0, rem - free);
    if (short > 0) {
      var pool = here.map(function (g) { return {g: g, n: gAt(g, a) - (use === g ? cuts[0].n : 0)}; }).filter(function (x) { return x.n > 0; }), pt = 0, left = short; pool.forEach(function (x) { pt += x.n; });
      pool.forEach(function (x, i) { var c2 = i === pool.length - 1 ? left : Math.round(short * x.n / pt); c2 = Math.min(c2, x.n, left); if (c2 > 0) { cuts.push({g: x.g, n: c2, why: 'auto'}); left -= c2; } });
    }
    return {a: a, amt: amt, free: free, here: here, use: use, cuts: cuts, short: short};
  }
  function gaInner(j, d) {
    var k = [j, d.akun, d.akun2, d.jml].join('|'); if (GA.key !== k) { GA.key = k; GA.use = ''; GA.add = ''; }
    var fx = gaFx(j, d), add = (j === 'transfer' && d.akun2) ? gAll().filter(function (g) { return !g.used; }) : [];
    if (!fx && !add.length) return '';
    var ch = function (act, cur, lst, none) { return '<div class="g4a-ch"><button type="button" class="g4a-c' + (!cur ? ' on' : '') + '" data-g4a="' + act + '" data-v="" aria-pressed="' + (!cur) + '">' + none + '</button>' + lst.map(function (g) { return '<button type="button" class="g4a-c' + (cur === g.id ? ' on' : '') + '" data-g4a="' + act + '" data-v="' + esc(g.id) + '" aria-pressed="' + (cur === g.id) + '">' + esc(g.nama) + '</button>'; }).join('') + '</div>'; };
    var h = '<div class="g4a"><b class="g4a-t">Memengaruhi Dana Tujuan</b>';
    if (fx) {
      h += '<p>' + esc(fx.a) + ' menyimpan alokasi: ' + fx.here.map(function (g) { return esc(g.nama) + ' ' + rp(gAt(g, fx.a)); }).join(', ') + '.</p>';
      var au = fx.cuts.filter(function (c) { return c.why === 'auto'; });
      h += fx.short > 0 ? '<p class="g4a-w">Saldo bebas ' + rp(fx.free) + ', kurang ' + rp(fx.short) + '. Alokasi berkurang otomatis: ' + au.map(function (c) { return esc(c.g.nama) + ' \u2212' + rp(c.n); }).join(', ') + '.</p>' : (fx.use ? '' : '<p>Saldo bebas cukup. Alokasi tidak berubah.</p>');
      if (j === 'keluar' || j === 'transfer') h += '<span class="g4a-l">Pakai dana tujuan</span>' + ch('use', GA.use, fx.here, 'Tidak');
      if (fx.use) h += '<p>' + esc(fx.use.name || fx.use.nama) + ' berkurang ' + rp(fx.cuts[0].n) + '. Tujuan ditandai terpakai bila alokasinya habis.</p>';
    }
    if (add.length) { h += '<span class="g4a-l">Masukkan ke Dana Tujuan</span>' + ch('add', GA.add, add, 'Tidak'); var ag = gGet(GA.add); if (ag) h += '<p>Alokasi ' + esc(ag.nama) + ' di ' + esc(d.akun2) + ' naik ' + rp(d.jml) + '.</p>'; }
    return h + '</div>';
  }
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-g4a]'); if (!el) return; var c = document.getElementById('g4a-c'); if (!c || !GA.last) return;
    if (el.dataset.g4a === 'use') GA.use = el.dataset.v; else GA.add = el.dataset.v; c.innerHTML = gaInner(GA.last.j, GA.last.d);
  });
  X.g4a = {
    catat: function (j, d) { GA.last = {j: j, d: d}; return '<div id="g4a-c">' + gaInner(j, d) + '</div>'; },
    apply: function (j, d) {
      var fx = gaFx(j, d), t = gToday();
      if (fx) fx.cuts.forEach(function (c) { var l = c.g.alk.filter(function (x) { return x.a === fx.a; })[0]; if (l) l.n -= c.n; c.g.alk = c.g.alk.filter(function (x) { return x.n > 0; }); c.g.hist.unshift({d: t, n: -c.n, a: fx.a, s: c.why}); if (c.why === 'pakai' && !gTot(c.g)) c.g.used = true; gDirty(c.g); });
      var ag = (j === 'transfer' && d.akun2) ? gGet(GA.add) : null; if (ag) { addAlk(ag, d.akun2, d.jml); ag.hist.unshift({d: t, n: d.jml, a: d.akun2, s: 'catat', from: d.akun}); gDirty(ag); }
      GA.use = ''; GA.add = ''; GA.key = '';
    }
  };

  /* ============ Detail akun (revisi 13): aksi cepat dan riwayat gaya G3 ============ */
  var AM = {key: '', m: '', t: 'all'};
  var AFI = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  var evS_ac = evS;
  evS = function (a, v, b) { if (SH.name === 'eaf' && a === 'aft') { AM.t = v; sClose(); var y = window.scrollY; X.render(); window.scrollTo(0, y); return true; } return evS_ac(a, v, b); };
  function afHTML() { return '<h3>Tampilkan transaksi</h3><div class="g4ac-ol" role="radiogroup" aria-label="Jenis transaksi">' + [['all', 'Semua'], ['out', 'Keluar'], ['in', 'Masuk'], ['tf', 'Transfer']].map(function (t) { return '<button role="radio" aria-checked="' + (AM.t === t[0]) + '" class="' + (AM.t === t[0] ? 'on' : '') + '" data-g4s="aft" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
  var a5rt0 = X.x42.PG.a5a.right;
  X.x42.PG.a5a.right = function (p) {
    var o = a5rt0 ? String(a5rt0(p)) : '', m2 = o.match(/<button class="m-ib" data-a5="ubah"[\s\S]*?<\/button>/);
    var sh = '<button class="m-ib" data-a5="shacc" aria-label="Kirim ringkasan akun"><svg class="m-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg></button>';
    return sh + (m2 ? m2[0] : '');
  };
  var a5r0 = X.x42.PG.a5a.render;
  function acIs(d, n) { return d === n || (!(S.M && S.M.dompet && S.M.dompet[n]) && acWal(n).indexOf(d) >= 0); }
  function acFlow(x, n) {
    if (x.Jenis === 'Transfer') return acIs(x.DompetTujuan, n) ? 1 : -1;
    if (x.Jenis === 'Income') return 1; if (x.Jenis === 'Expense') return -1;
    if (x.Jenis === 'Utang/Piutang') return (x.SubJenis === 'Pinjam' || x.SubJenis === 'Terima pelunasan') ? 1 : -1;
    return 0;
  }
  function acMonth(d, k) { var x = new Date(+d.substr(0, 4), +d.substr(5, 2) - 1 + k, 1); return x.getFullYear() + '-' + pad2(x.getMonth() + 1); }
  function gAlTxt(n) { try { gNorm(); var f = acFull(n), t = 0; gAll().forEach(function (g) { if (!g.used) t += gAt(g, f); }); if (t > 0) return '<em class="g4-alx">' + rpS(t) + ' dialokasikan</em>'; } catch (e) {} return ''; }
  function rpS(v) { var M = X.m4 && X.m4.state && X.m4.state.hide; if (M) return 'Rp \u2022\u2022\u2022\u2022'; v = Math.abs(v); return 'Rp ' + (v >= 1e6 ? (Math.round(v / 1e5) / 10).toString().replace('.', ',') + 'jt' : Math.round(v / 1e3) + 'rb'); }
  X.acFull = function (n) { return acFull(n); };
  function acFull(n) { var r = n; try { C.walletBalances(X.getLines(), S.M, null).forEach(function (w) { if (w.nama === n) r = w.nama; else if (r === n && w.nama.replace(/ \d+$/, '') === n) r = w.nama; }); if (!S.M.dompet[r]) { var ds = acWal(n); if (ds.length === 1) r = ds[0]; } } catch (e) {} return r; }
  /* semua dompet milik satu akun (nama akun bisa berbeda dari nama dompetnya) */
  function acWal(n) { var D = (S.M && S.M.dompet) || {}, A = (S.M && S.M.akun) || {}; return Object.keys(D).filter(function (d) { var a = A[D[d].KodeAkun]; return a && a.Nama === n; }); }
  function acRows(n) {
    var ns = S.M && S.M.dompet && S.M.dompet[n] ? [n] : acWal(n); if (!ns.length) ns = [n];
    var L = []; Object.keys(S.tx).forEach(function (k) { var x = S.tx[k]; if (x.Status !== 'Aktif') return; if (ns.indexOf(x.Dompet) >= 0 || ns.indexOf(x.DompetTujuan) >= 0) L.push(x); });
    return L.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
  }
  function acRow(x, n) {
    var h = X.g3.rowHTML(x), s = acFlow(x, n);
    if (x.Jenis === 'Transfer') {
      var from = acIs(x.Dompet, n), ttl = from ? 'Ke ' + (x.DompetTujuan || '') : 'Dari ' + (x.Dompet || '');
      h = h.replace(esc((x.Dompet || '') + ' ke ' + (x.DompetTujuan || '')), esc(ttl)).replace('<b class="tf">', '<b class="' + (s > 0 ? 'in' : 'out') + '">' + (s > 0 ? '+' : '\u2212'));
    }
    return h;
  }
  /* barang (elektronik, kendaraan, properti): rincian nilai dan seluruh riwayat, tanpa pilihan bulan karena catatannya jarang */
  function acItem(gid, an, n) {
    var L = acRows(n), bal = 0, buy = 0, dep = 0, pm = 0, own = '';
    try { X.a5.groups('aset').forEach(function (g) { if (g.id === gid) g.cards.forEach(function (c) { if (c.n === an) { bal = c.v; own = c.o || ''; } }); }); } catch (e) {}
    L.forEach(function (x) { if (X.a5.isDep(x)) { dep += +x.Jumlah || 0; if (!pm) pm = +x.Jumlah || 0; } else if (acFlowI(x, n) > 0) buy += +x.Jumlah || 0; });
    if (!buy) buy = bal + dep;
    var kv = function (l, v) { return '<div><dt>' + l + '</dt><dd>' + v + '</dd></div>'; }, pc = buy ? Math.round(dep / buy * 100) : 0;
    var h = '<div class="g3 g4ac g4ac-it" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '"><h3 class="g4ac-t">Rincian barang</h3><dl class="g4ac-kv">' + kv('Nilai sekarang', rp(bal)) + kv('Nilai beli', rp(buy)) + kv('Sudah menyusut', rp(dep) + (dep ? ' (' + pc + '%)' : '')) +
      (pm ? kv('Penyusutan per bulan', rp(pm)) + (bal > 0 ? kv('Perkiraan sisa umur', Math.round(bal / pm) + ' bulan') : '') : '') + (L.length ? kv('Tercatat sejak', esc(C.fmtTgl(L[L.length - 1].Waktu.substr(0, 10)))) : '') + (own ? kv('Pemilik', esc(own)) : '') + '</dl><h3 class="g4ac-t">Riwayat</h3>';
    if (!L.length) return h + '<div class="g3-c g3-em"><b>Belum ada transaksi</b><small>Perubahan nilai dan catatan barang ini akan muncul di sini.</small></div></div>';
    return h + acDays(L, n) + '</div>';
  }
  function acFlowI(x, n) { if (x.Jenis === 'Saldo awal') return 1; return acFlow(x, n); }
  function acDays(L, n) {
    var h = '', i = 0; while (i < L.length) {
      var d = L[i].Waktu.substr(0, 10), grp = []; while (i < L.length && L[i].Waktu.substr(0, 10) === d) grp.push(L[i++]);
      var dn2 = 0; grp.forEach(function (x) { dn2 += acFlowI(x, n) * (+x.Jumlah || 0); });
      h += '<section class="g3-dg"><header><span>' + esc(C.fmtTgl(d)) + '</span><span class="' + (dn2 > 0 ? 'g3-in' : dn2 < 0 ? 'g3-out' : '') + '">' + (dn2 > 0 ? '+' : dn2 < 0 ? '\u2212' : '') + rp(Math.abs(dn2)) + '</span></header><div class="g3-c g3-rs">' + grp.map(function (x) { return acRow(x, n); }).join('') + '</div></section>';
    }
    return h;
  }
  function acNew(html, arg) {
    var p = String(arg || '').split('|'), n = acFull(p.slice(1).join('|')), i = html.indexOf('<div class="a5sheet');
    if (i < 0) return html;
    if (html.indexOf('data-v="trf"') < 0) {
      var it = html.indexOf('data-v="eb"') >= 0, lb = html.indexOf('data-v="lbpay"') >= 0; if (!it && !lb) return html;
      html = html.replace(/<button data-a5="act" data-v="(style|share)">[\s\S]*?<\/button>/g, ''); i = html.indexOf('<div class="a5sheet');
      if (it) return html.slice(0, i) + acItem(p[0], p.slice(1).join('|'), n) + '</div></div>';
    }
    if (AM.key !== arg) AM = {key: arg, m: C.todayLocal().substr(0, 7), t: 'all'};
    var all = acRows(n).filter(function (x) { return x.Waktu.substr(0, 7) === AM.m; }), inn = 0, out = 0;
    all.forEach(function (x) { var a = +x.Jumlah || 0, s = acFlow(x, n); if (s > 0) inn += a; else if (s < 0) out += a + (x.Jenis === 'Transfer' && acIs(x.Dompet, n) ? (+x.BiayaAdmin || 0) : 0); });
    var L = all.filter(function (x) { var s = acFlow(x, n); return AM.t === 'all' || (AM.t === 'tf' ? x.Jenis === 'Transfer' : AM.t === 'in' ? (s > 0 && x.Jenis !== 'Transfer') : (s < 0 && x.Jenis !== 'Transfer')); });
    var mn = MLG[+AM.m.substr(5, 2) - 1] + ' ' + AM.m.substr(0, 4), net = inn - out, today = C.todayLocal().substr(0, 7);
    var al = '', bm = gBm ? null : null;
    try { gNorm(); var al0 = gAll().filter(function (g) { return !g.used && gAt(g, n) > 0; }); if (al0.length) { var tot = 0; al0.forEach(function (g) { tot += gAt(g, n); }); var sd = (gBm()[n] || 0) - tot; al = '<div class="g4ac-al"><b>Dialokasikan ' + rp(tot) + ' ke Dana Tujuan</b><b class="g4ac-tv">Tersedia ' + rp(Math.max(sd, 0)) + '</b><span>' + al0.map(function (g) { return esc(g.nama) + ' ' + rp(gAt(g, n)); }).join(' \u00B7 ') + '</span></div>'; } } catch (e) {}
    var TY = [['all', 'Semua'], ['out', 'Keluar'], ['in', 'Masuk'], ['tf', 'Transfer']];
    var h = '<div class="g3 g4ac" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">' + al +
      '<div class="g4ac-hd"><div class="g4ac-mn"><button data-g4="acm" data-v="-1" aria-label="Bulan sebelumnya">\u2039</button><b>' + mn + '</b><button data-g4="acm" data-v="1" aria-label="Bulan berikutnya"' + (AM.m >= today ? ' disabled' : '') + '>\u203A</button></div><button class="g4ac-fb' + (AM.t !== 'all' ? ' on' : '') + '" data-g4="acf" aria-label="Filter jenis transaksi' + (AM.t !== 'all' ? ', aktif' : '') + '">' + AFI + '</button></div>' +
      '<div class="g4ac-sm"><span><small>Masuk</small><b class="g3-in">+' + rp(inn) + '</b></span><span><small>Keluar</small><b class="g3-out">\u2212' + rp(out) + '</b></span><span><small>Selisih</small><b class="' + (net > 0 ? 'g3-in' : net < 0 ? 'g3-out' : '') + '">' + (net > 0 ? '+' : net < 0 ? '\u2212' : '') + rp(Math.abs(net)) + '</b></span></div>' +
      '';
    if (!L.length) h += '<div class="g3-c g3-em"><b>' + (AM.t === 'all' ? 'Belum ada transaksi di ' + mn : 'Tidak ada yang cocok') + '</b><small>' + (AM.t === 'all' ? 'Lihat bulan sebelumnya atau catat transaksi baru.' : 'Coba jenis lain atau bulan lain.') + '</small></div>';
    h += acDays(L, n);
    return html.slice(0, i0(html)) + h + '</div></div>';
    function i0(s) { return s.indexOf('<div class="a5sheet'); }
  }
  X.x42.PG.a5a.render = function (p) { return acNew(a5r0(p), p.extra); };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-a5="act"]');
    var el = ev.target.closest && ev.target.closest('[data-g4="acm"],[data-g4="act"],[data-g4="acf"]'); if (!el || !el.closest('#app')) return;
    if (el.dataset.g4 === 'acf') { sOpen('eaf', afHTML()); return; }
    if (el.dataset.g4 === 'acm') AM.m = acMonth(AM.m + '-01', +el.dataset.v); else AM.t = el.dataset.v;
    var y = window.scrollY; X.render(); window.scrollTo(0, y);
  }, true);

  /* ============ G5: Laporan + Analisis, Utang Piutang ============ */
  var G5 = {tab: 'lap'};
  var SVG = function (d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I5 = {out: SVG('<path d="M7 17L17 7M8 7h9v9"/>'), inn: SVG('<path d="M17 7L7 17M16 17H7V8"/>'), pen: SVG('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>'), snd: SVG('<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>'), fl: AFI};
  function dsign(v) { return v > 0 ? '+' : v < 0 ? '\u2212' : ''; }
  /* ---- Laporan: tab Laporan | Analisis ---- */
  var rep1 = X.m42.report;
  function trendHTML() {
    var R0 = X.m42.R, rows = [], i, mx = 1;
    for (i = -5; i <= 0; i++) { var p = X.m42.per(R0.o + i), is = X.m42.IS(p); rows.push({l: p.y ? String(p.key) : String(p.lab).split(' ')[0].slice(0, 3), i: is.pendapatan.total, o: is.beban.total}); mx = Math.max(mx, is.pendapatan.total, is.beban.total); }
    var avg = rows.reduce(function (s, r) { return s + r.o; }, 0) / rows.length;
    return '<h3 class="g5-st">Tren 6 periode</h3><div class="g5-c g5-tr"><div class="g5-bars">' + rows.map(function (r) { return '<div class="g5-bc"><div class="g5-bb"><i class="in" style="height:' + Math.max(3, r.i / mx * 100) + '%"></i><i class="out" style="height:' + Math.max(3, r.o / mx * 100) + '%"></i></div><small>' + esc(r.l) + '</small></div>'; }).join('') + '</div><div class="g5-lg"><span><i class="in"></i>Masuk</span><span><i class="out"></i>Keluar</span></div><p class="g5-n">Rata-rata keluar ' + rp(Math.round(avg)) + ' per periode.</p></div>';
  }
  function anHTML() {
    var kr = ''; try { kr = X.x42.PG.kr.render(); } catch (e) { kr = '<div class="g5-c g5-em"><b>Analisis belum bisa dimuat</b></div>'; }
    return '<div class="g5 g3 g5an" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">' + trendHTML() + '<h3 class="g5-st">Kesehatan keuangan</h3>' + kr + '</div>';
  }
  X.m42.report = function () {
    if (!G.lap || G.sus || (G.evp && G.tab === 'event') || (G.gp && G.tab === 'goal')) return rep1.apply(this, arguments);
    var body = G5.tab === 'an' ? anHTML() : rep1.apply(this, arguments), Rr = X.m42.R || {}, nonDef = G5.tab === 'lap' && (Rr.m === 'tahun' || (Rr.w != null && Rr.w !== '' && Rr.w !== 'Semua'));
    var tabs = '<div class="g5 g5t" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '"><div class="g5-trow"><div class="g5-tabs" role="tablist" aria-label="Laporan atau Analisis">' + [['lap', 'Laporan'], ['an', 'Analisis']].map(function (t) { return '<button role="tab" aria-selected="' + (G5.tab === t[0]) + '" class="' + (G5.tab === t[0] ? 'on' : '') + '" data-g5="rt" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (G5.tab === 'lap' ? '<button class="g5-fb' + (nonDef ? ' on' : '') + '" data-g5="rf" aria-label="Atur periode dan pemilik' + (nonDef ? ', aktif' : '') + '">' + AFI + '</button>' : '') + '</div></div>';
    return tabs + (G5.tab === 'lap' ? body.replace('<div class="rp6-top">', '<div class="rp6-top g5hid">') : body);
  };
  function rfHTML() {
    var Rr = X.m42.R || {}, m = Rr.m === 'tahun' ? 'tahun' : 'bulan', w = $q('.rp6-top [data-xr="w"].on'), cur = w ? w.dataset.v : '', ws = Array.prototype.map.call(document.querySelectorAll('.rp6-top [data-xr="w"]'), function (b) { return [b.dataset.v, b.textContent]; });
    var seg = function (nm, arr, c) { return '<div class="g4ac-ol" role="radiogroup" aria-label="' + nm + '">' + arr.map(function (t) { return '<button role="radio" aria-checked="' + (c === t[0]) + '" class="' + (c === t[0] ? 'on' : '') + '" data-g4s="' + (nm === 'Periode' ? 'rpm' : 'rpw') + '" data-v="' + esc(t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>'; };
    return '<h3>Tampilkan laporan</h3><p class="g5-sl">Periode</p>' + seg('Periode', [['bulan', 'Bulanan'], ['tahun', 'Tahunan']], m) + '<p class="g5-sl">Pemilik</p>' + seg('Pemilik', ws, cur);
  }
  /* ---- pratinjau laporan layar penuh ---- */
  var lo0 = X.lap5.open;
  X.lap5.open = function () { var r = lo0.apply(this, arguments); setTimeout(function () { var s = $q('#m-ovl .m-sheet.x-sh'); if (s) { s.classList.add('g5pv'); s.classList.remove('zoom'); } }, 0); return r; };
  var XB = '<button class="g5-x" data-g5="pvx" aria-label="Tutup pratinjau">\u00D7</button>';
  try { new MutationObserver(function () { var sh = document.querySelector('.m-sheet.g5pv'); if (sh && !sh.querySelector('.g5-x')) sh.insertAdjacentHTML('afterbegin', XB); }).observe(document.body, {childList: true, subtree: true}); } catch (e) {}
  /* ---- Utang Piutang ---- */
  function colU(n) { var h = 0, C2 = ['#2F7A58', '#B5452F', '#3F6AA8', '#7A5AA8', '#B7791F', '#2F8F9A']; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 997; return C2[h % C2.length]; }
  function photoU(n) { try { var r = X.rc.list('tampilan').filter(function (r) { return r.jenis === 'pihak' && r.nama === n; })[0]; return r && r.img || ''; } catch (e) { return ''; } }
  function avU(n, big) { var im = photoU(n); return '<span class="g5-av' + (big ? ' big' : '') + '" style="--c:' + colU(n) + '">' + (im ? '<img src="' + esc(im) + '" alt="">' : esc(String(n).trim().split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase())) + '</span>'; }
  function tagU(s) { return s.all ? '<span class="g5-tag ok">Lunas</span>' : s.ov.length ? '<span class="g5-tag bad">Lewat tempo</span>' : s.nd ? '<span class="g5-tag">Tempo ' + esc(C.fmtTgl(s.nd.due)) + '</span>' : ''; }
  function dpHTML() {
    var P = X.u5.model(), U = X.u5.state(), all = Object.keys(P).map(function (n) { return P[n]; }), piT = 0, utT = 0, ov = 0;
    all.forEach(function (p) { piT += p.s.piS; utT += p.s.utS; ov += p.s.ov.length; });
    var net = piT - utT, h = '<div class="g5 g3 g5u" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '"><div class="g5-c g5-hero"><small>Posisi bersih</small><b class="g5-big ' + (net > 0 ? 'in' : net < 0 ? 'out' : '') + '">' + dsign(net) + rp(Math.abs(net)) + '</b>' +
      '<div class="g5-two"><span><small><i class="in"></i>Piutang aktif</small><b>' + rp(piT) + '</b></span><span><small><i class="out"></i>Utang aktif</small><b>' + rp(utT) + '</b></span></div>' + (ov ? '<p class="g5-ov">' + ov + ' pinjaman lewat jatuh tempo</p>' : '') + '</div>';
    var chips = [['all', 'Semua'], ['pi', 'Piutang'], ['ut', 'Utang']];
    h += '<div class="g3-tys g5-ch" role="group" aria-label="Filter pihak">' + chips.map(function (c) { var on = U.t === c[0]; return '<button class="g3-ty' + (on ? ' on' : '') + '" data-u5="f" data-v="' + c[0] + '" aria-pressed="' + on + '">' + c[1] + '</button>'; }).join('') + '</div>';
    var L2 = all.filter(function (p) { var s = p.s; if (U.t === 'pi') return s.piS > 0 || (s.all && p.L.some(function (l) { return l.k === 'pi'; })); if (U.t === 'ut') return s.utS > 0 || (s.all && p.L.some(function (l) { return l.k === 'ut'; })); return true; });
    var act = L2.filter(function (p) { return !p.s.all; }).sort(function (a, b) { return (b.s.piS + b.s.utS) - (a.s.piS + a.s.utS); }), dn = L2.filter(function (p) { return p.s.all; });
    var row = function (p) { var s = p.s, v = s.all ? 0 : (s.piS && s.utS ? s.net : s.utS ? -s.utS : s.piS), sub = s.all ? 'Semua lunas' : [s.piS ? 'Piutang ' + rp(s.piS) : '', s.utS ? 'Utang ' + rp(s.utS) : ''].filter(Boolean).join(' \u00B7 ');
      return '<button class="g5-r" data-u5="p" data-v="' + esc(p.n) + '">' + avU(p.n) + '<span class="g5-tx"><b>' + esc(p.n) + '</b><small>' + sub + '</small>' + tagU(s) + '</span><span class="g5-am ' + (v > 0 ? 'in' : v < 0 ? 'out' : '') + '">' + (v ? dsign(v) + rp(Math.abs(v)) : rp(0)) + '</span></button>'; };
    h += '<h3 class="g5-st">Aktif' + (act.length ? ' \u00B7 ' + act.length : '') + '</h3>' + (act.length ? '<div class="g5-c g5-rs">' + act.map(row).join('') + '</div>' : '<div class="g5-c g5-em"><b>' + (dn.length ? 'Semua sudah lunas' : 'Belum ada pihak untuk pilihan ini') + '</b><small>Catat utang atau piutang lewat tombol Catat.</small></div>');
    if (dn.length) h += '<h3 class="g5-st">Selesai \u00B7 ' + dn.length + '</h3><div class="g5-c g5-rs g5-dim">' + dn.map(row).join('') + '</div>';
    return h + '</div>';
  }
  X.x42.PG.dp.render = function () { return dpHTML(); };
  var PM = {key: '', m: '', t: 'all'};
  function ppRows(p) { return p.tx.filter(function (x) { return x.Status === 'Aktif'; }); }
  function dppHTML(name) {
    var P = X.u5.model(), p = P[name]; if (!p) return '<div class="g5 g3 g5u"><div class="g5-c g5-em"><b>Pihak tidak ditemukan</b></div></div>';
    var s = p.s, today = C.todayLocal().substr(0, 7); if (PM.key !== name) PM = {key: name, m: today, k: s.utS >= s.piS && s.utS > 0 ? 'ut' : s.piS ? 'pi' : (s.utS || p.L.some(function (l) { return l.k === 'ut'; })) ? 'ut' : 'pi'};
    var big = s.all ? ['Semua lunas', rp(0)] : s.piS && s.utS ? ['Bersih', dsign(s.net) + rp(Math.abs(s.net))] : s.utS ? ['Sisa utang', rp(s.utS)] : ['Sisa piutang', rp(s.piS)], pc = s.tot ? Math.round(s.pd / s.tot * 100) : 100;
    var col = s.all ? '#6B7280' : (s.utS > s.piS ? '#B5452F' : '#2F7A58');
    var h = '<div class="g5 g3 g5u g5pp" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '"><div class="g5-pc" style="--c:' + col + '"><div class="g5-pt">' + avU(name, 1) + '<div><b>' + esc(name) + '</b><small>' + (s.since ? 'Sejak ' + esc(C.fmtTgl(s.since)) : '') + '</small></div>' + tagU(s) + '</div>' +
      '<div class="g5-pb"><small>' + big[0] + '</small><b>' + big[1] + '</b></div><div class="g5-pf"><i><u style="width:' + pc + '%"></u></i><span>' + pc + '% terbayar \u00B7 ' + s.act.length + ' pinjaman aktif</span></div></div>';
    var acts = [[I5.out, 'Beri Pinjaman', 'lend', 1], [I5.inn, 'Terima Pelunasan', 'rec', s.piS > 0], [I5.inn, 'Terima Pinjaman', 'bor', 1], [I5.out, 'Bayar Pinjaman', 'rep', s.utS > 0]];
    h += '<div class="g5-acts" id="a5acts">' + acts.map(function (a) { return '<button data-u5="act" data-v="' + a[2] + '"' + (a[3] ? '' : ' class="dim" aria-disabled="true"') + '>' + a[0] + '<span>' + a[1] + '</span></button>'; }).join('') + '</div>';
    if (s.act.length) { h += '<h3 class="g5-st">Pinjaman aktif</h3><div class="g5-c g5-lw">' + s.act.slice().sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; }).map(function (l) { var q = l.a ? Math.round(l.paid / l.a * 100) : 0;
      return '<div class="g5-ln"><div class="g5-l1"><b>' + esc(l.note) + '</b><span class="g5-tag ' + (l.over ? 'bad' : '') + '">' + (l.k === 'pi' ? 'Piutang' : 'Utang') + (l.due ? ' \u00B7 ' + (l.over ? 'Lewat ' : 'Tempo ') + esc(C.fmtTgl(l.due)) : '') + '</span></div><div class="g5-l2"><div><small>Sisa</small><b>' + rp(l.sisa) + '</b></div><div><small>Dari</small><span>' + rp(l.a) + '</span></div><button class="g5-bt" data-u5="pay" data-v="' + esc(l.id) + '">' + (l.k === 'pi' ? 'Terima' : 'Bayar') + '</button></div><div class="g5-pg"><i style="width:' + q + '%"></i></div></div>'; }).join('') + '</div>'; }
    var isKU = function (x) { var sj = x.SubJenis || ''; return sj === 'Pinjam' || sj === 'Bayar utang'; };
    var all = ppRows(p).filter(function (x) { return x.Waktu.substr(0, 7) === PM.m && (PM.k === 'ut') === isKU(x); }), inn = 0, out = 0;
    all.forEach(function (x) { var a = +x.Jumlah || 0, f = acFlow(x, ''); if (f > 0) inn += a; else out += a; });
    var L3 = all, mn = MLG[+PM.m.substr(5, 2) - 1] + ' ' + PM.m.substr(0, 4), net2 = inn - out;
    h += '<h3 class="g5-st">Riwayat</h3><div class="g5-seg" role="tablist" aria-label="Utang atau piutang">' + [['ut', 'Utang'], ['pi', 'Piutang']].map(function (t) { return '<button role="tab" aria-selected="' + (PM.k === t[0]) + '" class="' + (PM.k === t[0] ? 'on' : '') + '" data-g5="ptb" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="g4ac-hd"><div class="g4ac-mn g5-mw"><button data-g5="pmm" data-v="-1" aria-label="Bulan sebelumnya">\u2039</button><b>' + mn + '</b><button data-g5="pmm" data-v="1" aria-label="Bulan berikutnya"' + (PM.m >= today ? ' disabled' : '') + '>\u203A</button></div></div>' +
      '<div class="g4ac-sm"><span><small>Masuk</small><b class="g3-in">+' + rp(inn) + '</b></span><span><small>Keluar</small><b class="g3-out">\u2212' + rp(out) + '</b></span><span><small>Selisih</small><b class="' + (net2 > 0 ? 'g3-in' : net2 < 0 ? 'g3-out' : '') + '">' + dsign(net2) + rp(Math.abs(net2)) + '</b></span></div>';
    if (!L3.length) h += '<div class="g3-c g3-em"><b>Belum ada transaksi ' + (PM.k === 'ut' ? 'utang' : 'piutang') + ' di ' + mn + '</b><small>Lihat bulan lain atau catat transaksi baru.</small></div>';
    var i = 0; while (i < L3.length) { var d = L3[i].Waktu.substr(0, 10), grp = []; while (i < L3.length && L3[i].Waktu.substr(0, 10) === d) grp.push(L3[i++]);
      var dn2 = 0; grp.forEach(function (x) { dn2 += acFlow(x, '') * (+x.Jumlah || 0); });
      h += '<section class="g3-dg"><header><span>' + esc(C.fmtTgl(d)) + '</span><span class="' + (dn2 > 0 ? 'g3-in' : dn2 < 0 ? 'g3-out' : '') + '">' + dsign(dn2) + rp(Math.abs(dn2)) + '</span></header><div class="g3-c g3-rs">' + grp.map(function (x) { return X.g3.rowHTML(x); }).join('') + '</div></section>'; }
    return h + '</div>';
  }
  X.x42.PG.dpp.render = function (p) { return dppHTML(p.extra || ''); };
  X.x42.PG.dpp.right = function () { return '<button class="m-ib" data-u5="share" aria-label="Kirim pengingat">' + I5.snd + '</button><button class="m-ib" data-u5="ks" aria-label="Ubah kartu pihak">' + I5.pen + '</button>'; };
  var evS_g5 = evS;
  evS = function (a, v, b) { if (SH.name === 'erf' && (a === 'rpm' || a === 'rpw')) { var o = $q('.rp6-top [data-xr="' + (a === 'rpm' ? 'm' : 'w') + '"][data-v="' + v + '"]'); sClose(); if (o) o.click(); return true; }
    if (SH.name === 'eap' && a === 'pft') { PM.t = v; sClose(); var y = window.scrollY; X.render(); window.scrollTo(0, y); return true; } return evS_g5(a, v, b); };
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-g5]'); if (!el) return; var a = el.dataset.g5, v = el.dataset.v;
    if (a === 'pvx') { ev.stopPropagation(); ev.preventDefault(); X.x42.close(); return; }
    if (!el.closest('#app')) return;
    ev.stopPropagation(); ev.preventDefault();
    if (a === 'rt') { G5.tab = v; X.render(); window.scrollTo(0, 0); return; }
    if (a === 'rf') { sOpen('erf', rfHTML()); return; }
    if (a === 'ptb') { PM.k = v; }
    if (a === 'pmm') PM.m = acMonth(PM.m + '-01', +v);
    else if (a === 'pmf') { sOpen('eap', '<h3>Tampilkan transaksi</h3><div class="g4ac-ol" role="radiogroup" aria-label="Arah uang">' + [['all', 'Semua'], ['in', 'Masuk'], ['out', 'Keluar']].map(function (t) { return '<button role="radio" aria-checked="' + (PM.t === t[0]) + '" class="' + (PM.t === t[0] ? 'on' : '') + '" data-g4s="pft" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>'); return; }
    var y = window.scrollY; X.render(); window.scrollTo(0, y);
  }, true);
  document.addEventListener('click', function (ev) { var pv = ev.target.closest && ev.target.closest('.g5pv .rp5-pv'); if (pv) pv.closest('.g5pv').classList.toggle('zoom'); });

  /* ============ G6: Pengaturan + Notifikasi ============ */
  var UI6 = function (h) { var d = document.createElement('div'); d.innerHTML = h; return d; };
  function fotoRow() {
    var on = X.g1fotoOn && X.g1fotoOn(), ch = (d0.querySelector('.s5row .ch') || {}).innerHTML || '';
    return '<button class="s5row" data-g6="foto" style="--k:#2a62b0"><i class="ic">' + I5.pen + '</i><span class="tx"><b>Foto sapaan Beranda</b><small>' + (on ? 'Foto pilihanmu, tersimpan di perangkat ini' : 'Foto bawaan, bisa diganti dari galeri') + '</small></span><span class="ch">' + ch + '</span></button>' +
      (on ? '<button class="s5row" data-g6="fotox" style="--k:#8a8f98"><i class="ic">' + I5.out + '</i><span class="tx"><b>Pakai foto bawaan</b><small>Hapus foto pilihanmu dari perangkat ini</small></span></button>' : '');
  }
  var d0 = document.createElement('div');
  function s5new(old) {
    var d = UI6(old), q = function (sel) { return d.querySelector(sel); }; d0 = d;
    var pick = function (sel) { var e = q(sel); if (!e) return ''; var r = e.closest('.s5row') || e; return r.outerHTML; };
    var inb = function (i) { var a = d.querySelectorAll('.s5in'); return a[i] ? a[i].outerHTML : ''; };
    var grp = function (t, rows, cls) { rows = rows.filter(Boolean).join(''); return rows ? '<h3 class="g6-t">' + t + '</h3><div class="g6-c' + (cls ? ' ' + cls : '') + '">' + rows + '</div>' : ''; };
    var hero = q('.a5hero'), av = hero && hero.querySelector('.ph') ? hero.querySelector('.ph').innerHTML : '', nm = hero ? (hero.querySelector('.grow b') || {}).textContent : '', pt = hero ? (hero.querySelector('.grow small') || {}).textContent : '', st = hero && hero.querySelector('.grow .on') ? hero.querySelector('.grow .on').textContent : '';
    var fl = hero ? hero.querySelector('input[type=file]') : null, fa = hero ? hero.querySelector('[data-act="av-pick"]') : null;
    var qu = (S.queue || []), fail = qu.filter(function (o) { return o.error; }), failH = '';
    Array.prototype.forEach.call(d.querySelectorAll('.s5g'), function (g) { var h3 = g.querySelector('h3'); if (h3 && /gagal|failed/i.test(h3.textContent)) failH = Array.prototype.map.call(g.querySelectorAll('.s5row'), function (r) { return r.outerHTML; }).join(''); });
    var ok = !fail.length, sub = fail.length ? fail.length + ' gagal terkirim' : qu.length ? qu.length + ' menunggu dikirim' : 'Antrean kosong';
    var h = '<div class="g6 g3" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">' +
      '<div class="g6-hero"><span class="g6-av">' + av + '</span><div><b>' + esc(nm) + '</b><small>' + esc(pt) + '</small></div>' + (fa ? '<button class="g6-ft" data-act="av-pick">' + I5.pen + '<span>Foto</span></button>' : '') + (fl ? fl.outerHTML : '') + '</div>' +
      '<h3 class="g6-t">Sinkron</h3><div class="g6-c g6-sy"><div class="g6-st"><i class="' + (ok ? 'ok' : 'bad') + '"></i><span><b>' + esc(st || 'Belum sinkron') + '</b><small>' + sub + '</small></span></div>' + failH + '<div class="g6-bb"><button class="g6-b1" data-act="sync">' + SVG('<path d="M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4m2 3v-4h-4"/>') + 'Sinkron sekarang</button><button class="g6-b2" data-x="ganti">' + SVG('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 8h5m-2-2 2 2-2 2"/>') + 'Ganti akun</button></div></div>' +
      grp('Akun', [pick('[data-act="av-pick"].s5row'), pick('[data-s5="ttd"]'), pick('[data-s5="wa"]'), pick('[data-s5="hide"]')]) +
      grp('Tampilan dan Beranda', [inb(0), pick('[data-v50x="wp"]'), pick('[data-x="favset"]'), fotoRow(), pick('[data-s5="rem"]'), pick('[data-s5="hap"]'), inb(1)]) +
      grp('Aturan keuangan', [pick('[data-s5="bud"]'), pick('[data-s5="tuj"]'), pick('[data-s5="evt"]')]) +
      grp('Data dan perangkat', [pick('[data-s5="kat"]'), pick('[data-s5="ppl"]'), pick('[data-a5="set"]'), pick('[data-act="saldo-awal"]'), pick('[data-s5="eb"]'), pick('[data-s5="exp"]'), pick('[data-act="hard-reload"]'), pick('[data-s5="info"]')]) +
      '<h3 class="g6-t g6-hz">Hati-hati</h3><div class="g6-c g6-dz">' + pick('[data-act="full-sync"]') + pick('[data-s5="out"]') + '</div>' +
      '<p class="g6-nt">Daftar akun, dompet, dan pengguna tetap bisa diubah di Google Sheets, lalu pilih Muat ulang semua data.</p></div>';
    return h;
  }
  X.x42.PG.s5.render = (function (r0) { return function () { var o = r0.apply(this, arguments); try { return s5new(o); } catch (e) { return o; } }; })(X.x42.PG.s5.render);
  /* Notifikasi: satu baris tab, titik merah, baris bisa diketuk */
  X.x42.PG.ling.render = (function (r0) { return function () {
    var o = r0.apply(this, arguments);
    o = o.replace(/<div class="rm-fl">[\s\S]*?<\/div>/, '').replace(/ <b class="bdg2">\d+<\/b>/g, '<i class="g6-dot" aria-label="ada yang baru"></i>');
    return '<div class="g6 g6n g3" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '">' + o + '</div>'; }; })(X.x42.PG.ling.render);
  document.addEventListener('click', function (ev) {
    var f = ev.target.closest && ev.target.closest('[data-g6]'); if (!f || !f.closest('#app')) return;
    ev.stopPropagation(); ev.preventDefault();
    if (f.dataset.g6 === 'foto' && X.g1pick) X.g1pick(); else if (f.dataset.g6 === 'fotox' && X.g1fotoReset) X.g1fotoReset();
  }, true);
  document.addEventListener('click', function (ev) {
    var r = ev.target.closest && ev.target.closest('.g6n .rm-r'); if (!r || ev.target.closest('button')) return;
    var b = r.querySelector('.x-ok'); if (b) b.click();
  });

  /* ===================== 6.0.1: itinerary di Susun event, langkah bernomor di form agenda, pengingat checklist ===================== */
  var RMC = [[-1, 'Tanpa'], [0, 'Hari H'], [7, 'H-7'], ['c', 'Pilih tgl']];
  function remOut(c, d) { if (c.rem === 'c') return Math.max(0, hDiff(d, c.rd || d)); return c.rem == null ? 0 : c.rem; }
  function remIn(rem, d) { if (rem === -1 || rem === 0 || rem === 7) return {rem: rem}; var r = rem == null ? 3 : rem; return {rem: 'c', rd: E5.add(d, -r)}; }
  function remChips(cur, rd, act, i) { return '<div class="g4-rmd" role="group" aria-label="Pengingat"><span>Ingatkan</span>' + RMC.map(function (r) { var on = cur === r[0], lb = r[0] === 'c' && on && rd ? fmtD(rd) : r[1]; return '<button class="g4-rc' + (on ? ' on' : '') + '" data-g4s="' + act + '" data-v="' + i + '|' + r[0] + '" aria-pressed="' + on + '">' + lb + '</button>'; }).join('') + '</div>'; }
  G.itx = G.itx || {};
  function agSrt(x, y) { return (x.t || '') < (y.t || '') ? -1 : (x.t || '') > (y.t || '') ? 1 : 0; }
  function itLine(e, a, cont) {
    var c = costOf(e, a), tx = agTxt(a), k = (e.cl || []).filter(function (q) { return q.ak === a.id; });
    return '<button class="g4-il' + (cont ? ' cont' : '') + '" data-g4="ita" data-v="' + esc(a.id) + '"><i class="g4-ilt">' + (cont ? '\u21B3' : (a.t || 'Seharian')) + '</i><span class="g4-iln"><b>' + esc(a.n) + '</b>' +
      (cont ? '<small>Lanjutan, sampai ' + esc(E5.fd(dEnd(a))) + (a.t2 ? ' ' + a.t2 : '') + '</small>' : (tx && tx !== a.t ? '<small>' + esc(tx) + '</small>' : '') + (k.length ? '<small>' + k.length + ' checklist</small>' : '')) + '</span><em>' + (cont ? '' : (c ? rp(c) : '')) + '</em></button>';
  }
  function itinHTML(e, ro) {
    var all = (e.ag || []).filter(function (a) { return !a.xp; }), n = E5.days(e), cs = (e.cl || []).filter(function (q) { return !q.ak; }).sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; }), T = E5.total(e), nP = (e.pos || []).length, nC = (e.cl || []).length;
    var dis = ro ? ' aria-disabled="true"' : '';
    var h = '<div class="g4-c g4-itsum"><div><small>Agenda</small><b>' + all.length + '</b></div><div><small>Biaya</small><b>' + (T ? rp(T) : 'Rp 0') + '</b></div><div><small>Persiapan</small><b>' + nC + ' hal</b></div></div>';
    h += '<div class="g4-itch3" role="group" aria-label="Tambah ke event"><button class="g4-itadd" data-g4="itn" data-v="' + esc(e.mulai) + '"' + dis + '>+ Agenda</button><button class="g4-itadd" data-g4="ibx"' + dis + '>+ Biaya</button><button class="g4-itadd" data-g4="ipx"' + dis + '>+ Persiapan</button></div>';
    /* persiapan sebelum hari H */
    if (cs.length) {
      h += '<div class="g4-c g4-itpr"><div class="g4-ith"><b>Sebelum hari H</b><span>' + cs.filter(function (q) { return q.ok; }).length + ' dari ' + cs.length + ' selesai</span></div>' +
        cs.slice(0, 3).map(function (q) { return '<button class="g4-il" data-g4="ec"' + (ro ? ' aria-disabled="true"' : '') + '><i class="g4-ilt">H-' + Math.max(0, hDiff(e.mulai, q.d)) + '</i><span class="g4-iln"><b' + (q.ok ? ' class="dn"' : '') + '>' + esc(q.n) + '</b></span><em>' + (q.ok ? '\u2713' : '') + '</em></button>'; }).join('') +
        (cs.length > 3 ? '<button class="g4-itmore" data-g4="ec"' + (ro ? ' aria-disabled="true"' : '') + '>Lihat semua ' + cs.length + ' persiapan</button>' : '') + '</div>';
    }
    /* kartu harian */
    for (var i = 0; i < n; i++) {
      var d = E5.add(e.mulai, i), its = all.filter(function (a) { return a.d === d; }).sort(agSrt), cont = all.filter(function (a) { return a.d < d && dEnd(a) >= d; }), op = G.itx[d] === 1 || (G.itx[d] == null && n === 1), cost = its.reduce(function (t, a) { return t + costOf(e, a); }, 0);
      var tot = its.length + cont.length, prev = its.slice(0, 2);
      h += '<div class="g4-c g4-itd' + (tot ? '' : ' g4-dim') + (op ? ' open' : '') + '"><button class="g4-itdh" data-g4="itd" data-v="' + d + '" aria-expanded="' + op + '"><span><small>HARI ' + (i + 1) + '</small><b>' + esc(E5.fdy(d)) + '</b></span><span class="g4-itdm">' + (its.length ? its.length + ' agenda' + (cost ? ' \u00B7 ' + rp(cost) : '') : (cont.length ? 'Lanjutan' : 'Kosong')) + '</span><i class="g4-itch" aria-hidden="true">\u203A</i></button>';
      if (op) {
        h += (cont.map(function (a) { return itLine(e, a, true); }).join('')) + its.map(function (a) { return itLine(e, a, false); }).join('') + (tot ? '' : '<p class="g4-none">Belum ada agenda di hari ini.</p>') + '<button class="g4-add g4-itnew" data-g4="itn" data-v="' + d + '"' + (ro ? ' aria-disabled="true"' : '') + '>+ Tambah agenda hari ini</button>';
      } else if (tot) {
        h += prev.map(function (a) { return itLine(e, a, false); }).join('') + (cont.length ? cont.slice(0, 1).map(function (a) { return itLine(e, a, true); }).join('') : '') + (its.length > 2 ? '<button class="g4-itmore" data-g4="itd" data-v="' + d + '">+' + (its.length - 2) + ' agenda lagi</button>' : '');
      }
      h += '</div>';
    }
    return h;
  }
  var evpHTML0 = evpHTML;
  evpHTML = function () {
    var h = evpHTML0(), e = E5.get(G.evp); if (!e) return h;
    var s0 = h.indexOf('<div class="g4-c g4-rows"><button class="g4-row g4-sr g4-er2" data-g4="ea"'); if (s0 < 0) return h;
    var s1 = h.indexOf('</button></div>', h.indexOf('data-g4="ec"', s0)); if (s1 < 0) return h;
    return h.slice(0, s0) + itinHTML(e, e.status === 'wait') + h.slice(s1 + 15);
  };
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-g4]'); if (!el || !el.closest('#app')) return; var a = el.dataset.g4;
    if (a !== 'itd' && a !== 'ita' && a !== 'itn' && a !== 'ibx' && a !== 'ipx') return;
    ev.stopImmediatePropagation();
    var e = E5.get(G.evp); if (!e) return;
    if (a === 'itd') { G.itx[el.dataset.v] = G.itx[el.dataset.v] === 1 ? 0 : 1; X.render(); return; }
    if (el.getAttribute('aria-disabled') === 'true' || e.status === 'wait') { if (X.toast) X.toast('Terkunci selama menunggu persetujuan.'); return; }
    if (a === 'ita') { var it = (e.ag || []).filter(function (q) { return q.id === el.dataset.v; })[0]; if (!it) return; agOpen(); AG.direct = true; itOpen(it); return; }
    if (a === 'ibx') { EB = null; sOpen('eb', ebHTML(e)); return; }
    if (a === 'ipx') { prOpen(); prS('pradd'); return; }
    agOpen(); AG.direct = true; itOpen(null, el.dataset.v);
  }, true);
  var agS2 = agS;
  agS = function (a, v) {
    if (a === 'itrem') { itRead(); var q = v.split('|'), c = IT.cl[+q[0]]; if (c) { if (q[1] === 'c') { c.rem = 'c'; if (!c.rd) c.rd = IT.d || E5.get(G.evp).mulai; sBody(agHTML()); pkOpen('d', 'rd:' + q[0]); return true; } c.rem = +q[1]; } sBody(agHTML()); return true; }
    var r = agS2(a, v);
    if (AG.direct && AG.view === 'list' && (a === 'itsv' || a === 'itdl' || a === 'agb')) { AG.direct = false; sClose(); }
    return r;
  };
  var itOpen0 = itOpen;
  itOpen = function (a, d, sp) {
    itOpen0(a, d, sp); var e = E5.get(G.evp);
    if (a && IT) { IT.cl.forEach(function (c) { var q = (e.cl || []).filter(function (z) { return z.id === c.id; })[0]; var rr = remIn(q ? q.rem : 3, IT.d || e.mulai); c.rem = rr.rem; c.rd = rr.rd; }); sBody(agHTML()); }
  };
  var itRow0 = itRow;
  itRow = function (kind, i, o) {
    var h = itRow0(kind, i, o); if (kind !== 'k') return h;
    var cur = o.rem == null ? 0 : o.rem;
    return '<div class="g4-irw">' + h + remChips(cur, o.rd, 'itrem', i) + '</div>';
  };
  function itDone(x) { return [!!(x.n || '').trim(), !!(x.d && x.d2), x.costs.some(function (c) { return (c.n || '').trim(); }), x.cl.some(function (c) { return (c.n || '').trim(); })]; }
  function itProg(x) {
    var f = itDone(x), req = (f[0] ? 1 : 0) + (f[1] ? 1 : 0), cnt = f.filter(Boolean).length;
    return '<div class="g4-ipw" id="g4-ipw"><div class="g4-ip" role="progressbar" aria-valuemin="0" aria-valuemax="4" aria-valuenow="' + cnt + '" aria-label="Bagian terisi">' + f.map(function (z) { return '<span' + (z ? ' class="on"' : '') + '></span>'; }).join('') + '</div><p class="g4-ipt">' + (req === 2 ? 'Siap disimpan. Biaya dan checklist boleh dikosongkan.' : 'Bagian wajib: ' + req + ' dari 2 terisi. Biaya dan checklist opsional.') + '</p></div>';
  }
  function stp(n, ttl, done, tag, info) { return '<div class="g4-stp" data-stp="' + n + '"><i class="g4-sn' + (done ? ' ok' : '') + '" aria-hidden="true">' + (done ? '\u2713' : n) + '</i><b>' + ttl + '</b>' + (info || '') + '<span class="g4-stg' + (tag === 'Wajib' ? ' rq' : '') + '">' + (done && tag !== 'Wajib' ? 'Terisi' : tag) + '</span></div>'; }
  itHTML = function (e) {
    var x = IT, f = itDone(x);
    return wh(true, 'item') + '<p class="g4-eb">AGENDA</p><h3 class="g4-wt">' + (x.id ? 'Ubah agenda' : 'Agenda baru') + '</h3>' + itProg(x) +
      stp(1, 'Nama agenda', f[0], 'Wajib') + '<input id="g4-itn" class="g4-tin" maxlength="60" autocomplete="off" data-typ="agenda" aria-label="Nama agenda" value="' + esc(x.n) + '">' +
      stp(2, 'Waktu', f[1], 'Wajib', infoBtn('periode')) +
      '<div class="g4-2c"><div>' + pkBtn('d', 'd', x.d, 'Mulai') + '</div><div>' + pkBtn('t', 't', x.t, 'Jam', 1) + '</div></div>' +
      '<div class="g4-2c"><div>' + pkBtn('d', 'd2', x.d2, 'Selesai') + '</div><div>' + pkBtn('t', 't2', x.t2, 'Jam', 1) + '</div></div>' +
      stp(3, 'Biaya', f[2], 'Opsional') + x.costs.map(function (c, i) { return itRow('c', i, c); }).join('') + '<button class="g4-add" data-g4s="itac">+ Tambah biaya</button>' +
      stp(4, 'Checklist dan pengingat', f[3], 'Opsional') + (x.cl.length ? '<p class="g4-hint">Pengingat muncul di lonceng dan Beranda pada hari yang kamu pilih.</p>' : '') + x.cl.map(function (c, i) { return itRow('k', i, c); }).join('') + '<button class="g4-add" data-g4s="itak">+ Tambah checklist</button>' +
      (x.id && cpDays(e, {d: x.d, d2: x.d2}).length ? '<button class="g4-b2 g4-full" data-g4s="itcp">Salin ke hari lain</button>' : '') +
      (x.err ? '<p class="g4-er">' + x.err + '</p>' : '') + '<div class="g4-ff">' + (x.id ? '<button class="g4-b3' + (x.del ? ' on' : '') + '" data-g4s="itdl">' + (x.del ? 'Ketuk lagi untuk menghapus' : 'Hapus') + '</button>' : '<button class="g4-b2" data-g4s="agb">Batal</button>') + '<button class="g4-b1" data-g4s="itsv">Simpan</button></div>';
  };
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t || t.id !== 'g4-itn' || !IT) return; IT.n = t.value;
    var w = document.getElementById('g4-ipw'); if (w) { var d = document.createElement('div'); d.innerHTML = itProg(IT); w.replaceWith(d.firstChild); }
    var b = document.querySelector('[data-stp="1"] .g4-sn'); if (b) { var ok = !!t.value.trim(); b.classList.toggle('ok', ok); b.textContent = ok ? '\u2713' : '1'; }
  });
})();

/* v6.0.4: ketukan event dari tempat lain (Beranda, pengingat) membuka halaman baru */
(function () {
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-e5="d"],[data-e5="r"],[data-e5="v"],[data-e5="qgo"]'); if (!b || b.closest('.g4-evt')) return;
    var id = b.getAttribute('data-v'); if (!id || !window.DoIt || !DoIt.e5 || !DoIt.e5.g4) return; var e = DoIt.e5.g4.get(id); if (!e || e.status !== 'aktif') return;
    ev.stopImmediatePropagation(); ev.preventDefault(); if (window.DoIt && DoIt.g4evd) DoIt.g4evd(id);
  }, true);
})();

/* v6.1.2: pintasan lama Budget, Event, dan Dana Tujuan membuka tab Rencana yang baru (hanya HP) */
(function () {
  var X = window.DoIt; if (!X || !X.g4 || !X.openPage) return;
  var TO = {bud: 'budget', anggaran: 'budget', e5: 'event', event: 'event', g5: 'goal', tujuan: 'goal'}, op = X.openPage;
  X.openPage = function (name, arg, extra) {
    var k = name === 'x42' ? arg : name, t = TO[k];
    if (!t || extra || window.innerWidth >= 1100) return op.apply(this, arguments);
    var G = X.g4.state; G.tab = t; G.lap = false; G.lb = false; G.sus = false; G.evp = ''; G.evd = ''; G.gp = ''; G.bn = {c: null, s: null, auto: false, luar: false};
    return X.setTab('laporan');
  };
})();
