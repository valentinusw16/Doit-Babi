if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['p550'] = '5.8.12';
/* Do it v5.8.12 - Template laporan keuangan resmi: Laba Rugi, Arus Kas, Neraca.
   Bulanan = A4 portrait (per kelompok + banding bulan lalu). Tahunan = A4 landscape (tabel 12 bulan + total).
   Kertas putih (ramah cetak), aksen mengikuti tema aplikasi; catatan otomatis, nomor dokumen, TTD dua user. Maksimal 1 halaman.
   Digambar di canvas, dibagikan sebagai PNG atau PDF (tanpa pustaka luar). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m42 || !X.nota || !X.x42) return;
  var esc = X.esc, S = X.S, C = X.C, C2 = X.C2, Z = X.x42, L = Z.L, M42 = X.m42, toast = X.toast || function () {};
  var PW = 794, PH = 1123, SC = 2, SANS = 'Poppins, "Plus Jakarta Sans", system-ui, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var PAPER = '#ffffff', INK = '#1d2733', MUT = '#6b7685', LINE = '#e3e7ee', BAND = '#f5f7fa', IN = '#1f7a4f', OUT = '#b5452f';
  var PALX = ['#3f6aa8', '#2f8f6a', '#b7791f', '#7a5aa8', '#c0504d', '#2a8a9a', '#8a8f3a'];
  var KIND = {rl: 'Laba Rugi', ak: 'Arus Kas', nr: 'Neraca', bd: 'Budget'}, KIND_EN = {rl: 'Income Statement', ak: 'Cash Flow Statement', nr: 'Balance Sheet', bd: 'Budget'}, CODE = {rl: 'LR', ak: 'AK', nr: 'NR', bd: 'BD'};

  function acc() { var cs = getComputedStyle(document.documentElement); function g(n, d) { return (cs.getPropertyValue(n) || '').trim() || d; } return {a: g('--wal1', '#c0436a'), b: g('--wal2', '#7a2745')}; }
  function nm(s) { return (Z.dn ? Z.dn(s) : s) || L('Lainnya', 'Other'); }
  function fn(n) { return C.fmtNum(Math.round(Math.abs(n))); }
  function acct(n) { return n < 0 ? '(' + fn(n) + ')' : fn(n); }
  function rp(n) { return (n < 0 ? '−' : '') + 'Rp ' + fn(n); }
  function sgn(n) { return (n >= 0 ? '+' : '−') + 'Rp ' + fn(n); }
  function pc(v, t) { return t ? Math.round(v / t * 100) + '%' : '0%'; }
  function dec(n, d) { return n.toFixed(d == null ? 1 : d).replace('.', L(',', '.')); }
  function fds(s) { var p = String(s).split('-'); return +p[2] + ' ' + MS[+p[1] - 1] + ' ' + p[0]; }
  function addM(k, n) { return C2.addMonthKey(k, n); }

  /* ================= DATA ================= */
  function users() { return ((S.M && S.M.users) || [S.cfg.user]).slice(0, 2).reverse(); }
  function meta(kind) { var d = meta0(kind); return kind === 'bd' ? metaBD(d) : d; }
  function meta0(kind) {
    var R = M42.R, p = M42.per(), f = M42.own(), us = users(), me = S.cfg.user, other = us.filter(function (u) { return u !== me; })[0], owner = f && f.pemilik ? f.pemilik : me;
    var mk = p.y ? p.key : p.key;
    return {kind: kind, p: p, f: f, land: !!p.y, fam: us.join(' & '), scope: M42.scope(), today: C.todayLocal(), me: me, owner: owner, know: us.filter(function (u) { return u !== owner; })[0] || other || '',
      code: 'LK-' + (p.y ? p.key : p.key.replace('-', '')) + '/' + CODE[kind], title: L(KIND[kind], KIND_EN[kind])};
  }
  function metaBD(d) { d.scope = d.owner; return d;
  }
  function monthsOf(p) {
    var y = +p.key, t = C.todayLocal(), out = [], i; for (i = 1; i <= 12; i++) { var k = y + '-' + (i < 10 ? '0' : '') + i, st = k + '-01', en = C2.addDays(addM(k, 1) + '-01', -1); if (st > t) break; if (en > t) en = t; out.push({k: k, st: st, en: en, l: MS[i - 1]}); }
    return out;
  }
  function bsAt(end, f) { var b = C.balanceSheet(X.getLines(), S.M, end, f); return X.grp && X.grp.bsRe ? X.grp.bsRe(b, end, f) : b; }
  /* gabungkan kelompok lintas kolom -> [{n, v:[...], t}] urut terbesar, sisanya "Lainnya" */
  function mergeG(cols, cap) {
    var m = {}, order = []; cols.forEach(function (gs, i) { gs.forEach(function (g) { var n = nm(g.nama); if (!m[n]) { m[n] = {n: n, v: cols.map(function () { return 0; })}; order.push(n); } m[n].v[i] += g.total; }); });
    var rows = order.map(function (n) { var r = m[n]; r.t = r.v.reduce(function (a, b) { return a + b; }, 0); return r; }).sort(function (a, b) { return Math.abs(b.t) - Math.abs(a.t); });
    if (cap && rows.length > cap) { var rest = rows.slice(cap - 1), o = {n: L('Lainnya', 'Others'), v: cols.map(function () { return 0; }), t: 0}; rest.forEach(function (r) { r.v.forEach(function (x, i) { o.v[i] += x; }); o.t += r.t; }); rows = rows.slice(0, cap - 1).concat([o]); }
    return rows;
  }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

  function z0() { return 0; }
  function eqOf(bs) { var e = bs.ekuitas, lain = (e.lain || []).reduce(function (a, x) { return a + x.jumlah; }, 0); return [[L('Saldo awal ekuitas', 'Opening equity'), e.saldoAwal || 0], [L('Laba (rugi) ditahan', 'Retained earnings'), e.laba || 0], [L('Penyesuaian & lainnya', 'Adjustments & other'), lain + (e.transferAntarPemilik || 0)]]; }
  /* ================= GAMBAR ================= */
  function Pen(cv, w, h) { this.cv = cv; this.c = cv.getContext('2d'); this.w = w; this.h = h; var ac = acc(); this.a = ac.a; this.b = ac.b; }
  Pen.prototype.t = function (s, x, y, o) {
    o = o || {}; var c = this.c, z = o.size || 10; s = String(s); c.font = (o.w || 400) + ' ' + z + 'px ' + (o.serif ? SERIF : SANS); c.fillStyle = o.color || INK; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    try { c.letterSpacing = (o.sp || 0) + 'px'; } catch (e) {}
    if (o.max) { var s0 = s; while (c.measureText(s).width > o.max && s.length > 1) s = s.slice(0, -1); if (s !== s0) s = s.slice(0, -1) + '…'; }
    if (o.fit) { while (c.measureText(s).width > o.fit && z > 7) { z -= .5; c.font = (o.w || 400) + ' ' + z + 'px ' + (o.serif ? SERIF : SANS); } }
    c.fillText(s, x, y); try { c.letterSpacing = '0px'; } catch (e) {}
  };
  Pen.prototype.wd = function (s, z, w) { this.c.font = (w || 400) + ' ' + z + 'px ' + SANS; return this.c.measureText(String(s)).width; };
  Pen.prototype.rr = function (x, y, w, h, r, fill, stroke, lw) {
    var c = this.c; r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  };
  Pen.prototype.ln = function (x1, y1, x2, y2, col, w) { var c = this.c; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col || LINE; c.lineWidth = w || .8; c.stroke(); };
  Pen.prototype.wrap = function (s, max, z, w) { var words = String(s).split(/\s+/), out = [], cur = '', self = this; words.forEach(function (x) { var t = cur ? cur + ' ' + x : x; if (self.wd(t, z, w) > max && cur) { out.push(cur); cur = x; } else cur = t; }); if (cur) out.push(cur); return out; };

  function header(P, d, M, logo) {
    var w = P.w, land = d.land, g = P.c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, P.a); g.addColorStop(1, P.b); P.c.fillStyle = g; P.c.fillRect(0, 0, w, 6);
    var y0 = land ? 30 : 38, r = land ? 20 : 24;
    var ps = logo || [], off = r * 1.15, k;
    for (k = ps.length - 1; k >= 0; k--) { var cx = M + r + k * off, cy = y0 + r - 2, q = ps[k];
      P.c.save(); P.c.beginPath(); P.c.arc(cx, cy, r, 0, 7); P.c.fillStyle = '#fff'; P.c.fill(); P.c.restore();
      P.c.save(); P.c.beginPath(); P.c.arc(cx, cy, r - 2, 0, 7); P.c.fillStyle = BAND; P.c.fill(); P.c.clip();
      if (q.img) { var iw = q.img.width, ih = q.img.height, sc = Math.max((r * 2 - 4) / iw, (r * 2 - 4) / ih); P.c.drawImage(q.img, cx - iw * sc / 2, cy - ih * sc / 2, iw * sc, ih * sc); } else P.t((q.name || 'D').charAt(0).toUpperCase(), cx, cy + 7, {size: 19, w: 800, color: P.b, align: 'center'});
      P.c.restore(); P.c.save(); P.c.beginPath(); P.c.arc(cx, cy, r - 1, 0, 7); P.c.strokeStyle = LINE; P.c.lineWidth = 1; P.c.stroke(); P.c.restore(); }
    var tx = M + r * 2 + Math.max(0, ps.length - 1) * off + 14; P.t(L('LAPORAN KEUANGAN', 'FINANCIAL REPORT'), tx, y0 + 2, {size: 8.5, w: 700, color: P.a, sp: 2});
    P.t(d.title, tx, y0 + (land ? 24 : 28), {size: land ? 22 : 26, w: 700, serif: true}); P.t(d.fam + ' · ' + d.scope, tx, y0 + (land ? 40 : 46), {size: 10.5, w: 500, color: MUT});
    var rx = w - M; P.t(d.p.y ? L('Tahun ', 'Year ') + d.p.lab : d.p.lab, rx, y0 + 12, {size: land ? 16 : 18, w: 700, serif: true, align: 'right'});
    P.t(d.p.y ? L('1 Januari – ', '1 January – ') + fds(d.pe) : fds(d.p.start) + ' – ' + fds(d.pe), rx, y0 + 28, {size: 9.5, w: 500, color: MUT, align: 'right'});
    P.t(L('No. ', 'No. ') + d.code, rx, y0 + 43, {size: 9, w: 600, color: P.a, align: 'right', sp: .6});
    var ly = y0 + (land ? 54 : 62); P.ln(M, ly, w - M, ly, INK, 1); P.ln(M, ly + 3, w - M, ly + 3, LINE, .8);
    return ly + 14;
  }
  /* ---------- ikon (garis 24x24, gaya Lucide) ---------- */
  var ICON = {
    wallet: ['M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1', 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4'],
    inn: ['M17 7 7 17', 'M17 17H7V7'], out: ['M7 7h10v10', 'M7 17 17 7'],
    trend: ['M22 7 13.5 15.5 8.5 10.5 2 17', 'M16 7h6v6'], pct: ['M19 5 5 19', 'M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
    bank: ['M3 22h18', 'M6 18v-7', 'M10 18v-7', 'M14 18v-7', 'M18 18v-7', 'M12 2 20 7H4z'], card: ['M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', 'M2 10h20'],
    gem: ['M6 3h12l4 6-10 12L2 9z', 'M11 3 8 9l4 12 4-12-3-6', 'M2 9h20'], note: ['M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3z', 'M15 3v6h6', 'M16 13H8', 'M16 17H8', 'M10 9H8'],
    pen: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z'], check: ['M20 6 9 17l-5-5'], pie: ['M21.21 15.89A10 10 0 1 1 8 2.83', 'M22 12A10 10 0 0 0 12 2v10z'],
    act: ['M22 12h-4l-3 9L9 3l-3 9H2'], flow: ['m17 2 4 4-4 4', 'M3 11v-1a4 4 0 0 1 4-4h14', 'm7 22-4-4 4-4', 'M21 13v1a4 4 0 0 1-4 4H3'], bulb: ['M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.8.12 1.3 1.5 1.5 2.5', 'M9 18h6', 'M10 22h4'],
    scale: ['M12 3v18', 'M7 21h10', 'M5 7h14', 'm5 7-3 8a4 4 0 0 0 6 0z', 'm19 7-3 8a4 4 0 0 0 6 0z'], user: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'], alert: ['M12 9v4', 'M12 17h.01', 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z']
  };
  var KICON = {rl: 'trend', ak: 'flow', nr: 'scale', bd: 'pie'};
  Pen.prototype.ic = function (name, cx, cy, s, col) { var c = this.c; c.save(); c.translate(cx - s / 2, cy - s / 2); c.scale(s / 24, s / 24); c.strokeStyle = col; c.lineWidth = 2.1; c.lineCap = 'round'; c.lineJoin = 'round'; (ICON[name] || []).forEach(function (p) { c.stroke(new Path2D(p)); }); c.restore(); };
  function badge(P, name, cx, cy, r, col) { P.c.save(); P.c.globalAlpha = .16; P.c.beginPath(); P.c.arc(cx, cy, r, 0, 7); P.c.fillStyle = col; P.c.fill(); P.c.restore(); P.ic(name, cx, cy, r * 1.15, col); }

  function kpis(P, M, y, items) {
    var n = items.length, gap = 10, bw = (P.w - 2 * M - gap * (n - 1)) / n;
    items.forEach(function (k, i) { var x = M + i * (bw + gap); P.rr(x, y, bw, 64, 10, BAND); P.rr(x, y + 10, 3, 44, 2, k.c || P.a);
      badge(P, k.ic || 'wallet', x + bw - 22, y + 21, 11, k.c || P.a);
      P.t(k.l, x + 14, y + 20, {size: 8.5, w: 600, color: MUT, sp: .4, max: bw - 48}); P.t(k.v, x + 14, y + 42, {size: 16.5, w: 700, color: k.c2 || INK, fit: bw - 22}); if (k.s) P.t(k.s, x + 14, y + 57, {size: 8.5, w: 500, color: k.sc || MUT, max: bw - 22}); });
    return y + 64 + 14;
  }

  /* ---------- tabel (gaya akuntansi: kode, uraian, kelompok + rincian, total) ---------- */
  function rowH(r, rh) { return r.k === 'sp' ? 6 : r.k === 'grand' ? rh + 6 : rh; }
  function rowsH(rows, rh) { return rows.reduce(function (a, r) { return a + rowH(r, rh); }, 0); }
  function table(P, M, y, cols, rows, rh, fs, opt) {
    opt = opt || {}; var w = P.w - 2 * M, ni = cols[0] && cols[0].code ? 1 : 0;
    if (opt.tint != null) { var tc = cols[opt.tint]; P.c.save(); P.c.globalAlpha = .07; P.c.fillStyle = P.a; P.c.fillRect(tc.x - 2, y + rh, M + w - tc.x + 2, rowsH(rows, rh) - rh); P.c.restore(); }
    rows.forEach(function (r) {
      var h = rowH(r, rh), k = r.k, bold = k === 'hd' || k === 'grp' || k === 'tot' || k === 'sub' || k === 'grand', ty = y + h / 2 + fs * .36 + (k === 'grand' ? 3 : 0);
      if (k === 'hd') { P.rr(M, y, w, h, 4, P.a); if (opt.tint != null) { var tc2 = cols[opt.tint]; P.c.save(); P.rr(tc2.x - 2, y, M + w - tc2.x + 2, h, 4, P.b); P.c.restore(); } }
      else if (k === 'sec') { P.c.fillStyle = BAND; P.c.fillRect(M, y, w, h); P.rr(M, y + 3, 3, h - 6, 2, r.color || P.a); badge(P, r.ic || 'wallet', M + 18, y + h / 2, 7.5, r.color || P.a); P.t(r.c[0], M + 32, ty, {size: fs, w: 700, color: r.color || P.a, sp: .6}); y += h; return; }
      else if (k === 'tot') { P.c.save(); P.c.globalAlpha = .1; P.c.fillStyle = P.a; P.c.fillRect(M, y, w, h); P.c.restore(); P.ln(M, y, M + w, y, INK, .9); }
      else if (k === 'sub') P.ln(M, y, M + w, y, INK, .6);
      else if (k === 'grand') P.rr(M, y, w, h, 6, P.b);
      else if (k !== 'sp') P.ln(M, y + h, M + w, y + h, LINE, .5);
      (r.c || []).forEach(function (s, i) {
        var cl = cols[i]; if (!cl || s == null || s === '') return; var color = k === 'hd' || k === 'grand' ? '#fff' : (r.col && r.col[i]) || INK, left = !cl.al, isN = i === ni, ind = isN && k === 'item' ? 10 : 0, sz = cl.code ? fs - 1.5 : fs;
        P.t(s, left ? cl.x + 8 + ind : cl.x + cl.w - 6, ty, {size: k === 'hd' ? fs - 1 : sz, w: bold && !cl.code ? 700 : 500, color: color, align: left ? 'left' : 'right', max: left ? cl.w - 12 - ind : 0, sp: k === 'hd' ? .4 : 0});
      });
      y += h;
    }); return y;
  }
  function fv(v) { return v == null ? '' : Math.abs(v) < .5 ? '–' : acct(v); }
  function dlt(a, b, good) { var d = a - b; if (Math.abs(d) < .5) return ['—', '', MUT]; var up = d > 0, ok = good === 'up' ? up : good === 'down' ? !up : null; return [(up ? '▲ ' : '▼ ') + fn(d), b && Math.abs(d / b) < 10 ? (up ? '+' : '−') + Math.abs(Math.round(d / Math.abs(b) * 100)) + '%' : '', ok == null ? MUT : ok ? IN : OUT]; }

  /* ---------- pohon kelompok -> rincian akun ---------- */
  function mergeTree(cols) {
    var gm = {}, go = [];
    cols.forEach(function (gs, ci) { gs.forEach(function (g) { var n = nm(g.nama), G = gm[n]; if (!G) { G = gm[n] = {n: n, v: cols.map(z0), im: {}, io: []}; go.push(n); } G.v[ci] += g.total;
      g.rows.forEach(function (r) { var kk = r.kode || ('n:' + r.nama), I = G.im[kk]; if (!I) { I = G.im[kk] = {kode: r.kode, n: nm(r.nama), v: cols.map(z0)}; G.io.push(kk); } I.v[ci] += r.jumlah; }); }); });
    return go.map(function (n) { var G = gm[n]; G.items = G.io.map(function (k) { return G.im[k]; }).sort(function (a, b) { return Math.abs(b.v[0]) - Math.abs(a.v[0]) || Math.abs(sum(b.v)) - Math.abs(sum(a.v)); }); G.t = sum(G.v); return G; })
      .sort(function (a, b) { return Math.abs(b.v[0]) - Math.abs(a.v[0]) || Math.abs(b.t) - Math.abs(a.t); });
  }
  function fold(list, mkO) { var o = mkO(); list.forEach(function (r) { r.v.forEach(function (x, i) { o.v[i] += x; }); o.t = (o.t || 0) + (r.t || 0); }); return o; }
  function capTree(gs) { return gs; }
  function capTreeOld(gs, gc, ic) {
    gs = gs.slice(); if (gs.length > gc) { var rest = gs.splice(gc - 1); gs.push(fold(rest, function () { return {n: L('Lainnya', 'Others'), v: rest[0].v.map(z0), items: []}; })); }
    return gs.map(function (g) { if (g.items.length > ic) { var it = g.items.slice(), keep = it.splice(0, ic - 1), o = fold(it, function () { return {kode: '', n: L('Lainnya', 'Others'), v: it[0].v.map(z0)}; }); return {n: g.n, v: g.v, t: g.t, items: keep.concat([o])}; } return g; });
  }
  function treeRows(gs, lvl, mk) {
    var out = []; gs.forEach(function (g) {
      if (lvl >= 2 && (g.items.length > 1 || (g.items[0] && g.items[0].n !== g.n))) { out.push(mk('grp', '', g.n, g.v)); g.items.forEach(function (i) { out.push(mk('item', i.kode, i.n, i.v)); }); }
      else out.push(mk('gi', lvl >= 2 && g.items[0] ? g.items[0].kode : '', g.n, g.v));
    }); return out;
  }
  var MINH = 17.5, CH = 170;
  function weight(rows) { return rows.reduce(function (a, x) { return a + (x.k === 'sp' ? .35 : x.k === 'grand' ? 1.3 : 1); }, 0); }
  function pick(build, avail) { return {rows: build(2), chart: 0}; }
  function rhFor() { return 18.5; }
  /* ---------- halaman bersambung: tabel mengalir ke halaman berikutnya ---------- */
  function newPage(d) {
    var land = d.land, w = land ? PH : PW, h = land ? PW : PH, M = d.M, cv = document.createElement('canvas'); cv.width = w * SC; cv.height = h * SC;
    var c = cv.getContext('2d'); c.scale(SC, SC); c.fillStyle = PAPER; c.fillRect(0, 0, w, h); var P = new Pen(cv, w, h), g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, P.a); g.addColorStop(1, P.b); c.fillStyle = g; c.fillRect(0, 0, w, 6);
    P.t(d.title, M, 34, {size: 15, w: 700, serif: true}); P.t(d.fam + ' · ' + d.scope + ' · ' + (d.p.y ? L('Tahun ', 'Year ') + d.p.lab : d.p.lab), M, 47, {size: 8.5, w: 500, color: MUT});
    P.t(d.code, w - M, 34, {size: 9, w: 600, color: P.a, align: 'right', sp: .6}); P.ln(M, 54, w - M, 54, INK, 1);
    d.pages.push({cv: cv, P: P}); d.cur = P; return {P: P, y: 66};
  }
  function tbl(d, P0, M, y, cols, rows, rh, fs, opt) {
    var P = d.cur || P0, hd = rows[0] && rows[0].k === 'hd' ? rows[0] : null, i, guard = 0;
    rows = rows.slice();
    while (rows.length && guard++ < 60) {
      var lim = P.h - 46, yy = y, n = 0;
      for (i = 0; i < rows.length; i++) { var r = rows[i], h = rowH(r, rh), need = h;
        if ((r.k === 'sec' || r.k === 'grp') && rows[i + 1]) need += rowH(rows[i + 1], rh);
        if (yy + need > lim && n > (hd && rows[0] === hd ? 1 : 0)) break; yy += h; n++; }
      var chunk = rows.slice(0, n); y = table(P, M, y, cols, chunk, rh, fs, opt);
      rows = rows.slice(n); if (!rows.length) break;
      var np = newPage(d); P = np.P; y = np.y; if (hd) rows.unshift(hd);
    }
    d.endY = y; return y;
  }

  /* ---------- grafik ---------- */
  function jt(n) { var a = Math.abs(n), sg = n < 0 ? '−' : ''; return a >= 1e9 ? sg + dec(a / 1e9) + ' M' : a >= 1e6 ? sg + dec(a / 1e6) + ' jt' : a >= 1e3 ? sg + Math.round(a / 1e3) + ' rb' : sg + Math.round(a); }
  function ctitle(P, x, y, ic, txt) { badge(P, ic, x + 8, y + 5, 8, P.a); P.t(txt, x + 22, y + 9, {size: 8.5, w: 700, color: P.a, sp: 1.1}); }
  function donut(P, x, y, w, h, ic, title, items) {
    ctitle(P, x, y, ic, title); var tot = sum(items.map(function (i) { return Math.max(0, i.v); })) || 1, cx = x + 56, cy = y + 24 + (h - 24) / 2, r = Math.min(50, (h - 30) / 2), a0 = -Math.PI / 2, c = P.c, th = r * .36;
    items.forEach(function (it, i) { var a1 = a0 + Math.max(0, it.v) / tot * Math.PI * 2; if (a1 - a0 > .012) { c.beginPath(); c.arc(cx, cy, r, a0, Math.max(a0 + .005, a1 - (items.length > 1 ? .025 : 0))); c.strokeStyle = PALX[i % PALX.length]; c.lineWidth = th; c.lineCap = 'butt'; c.stroke(); } a0 = a1; });
    P.t(jt(tot), cx, cy + 3, {size: 10.5, w: 700, align: 'center'}); P.t(L('total', 'total'), cx, cy + 14, {size: 7.5, color: MUT, align: 'center'});
    var lx = cx + r + 22, ly = y + 34, lh = Math.min(17, (h - 30) / Math.max(items.length, 1));
    items.forEach(function (it, i) { var yy = ly + i * lh; P.rr(lx, yy - 7, 8, 8, 2, PALX[i % PALX.length]); P.t(it.n, lx + 13, yy, {size: 8.5, w: 500, max: w - (lx - x) - 62}); P.t(pc(it.v, tot), x + w - 2, yy, {size: 8.5, w: 700, align: 'right'}); });
  }
  function lineChart(P, x, y, w, h, ic, title, pts, col) {
    ctitle(P, x, y, ic, title); var top = y + 34, bot = y + h - 16, n = pts.length, mn = Math.min(0, Math.min.apply(null, pts.map(function (q) { return q.v; }))), mx = Math.max(1, Math.max.apply(null, pts.map(function (q) { return q.v; }))), c = P.c, px = x + 14, pw = w - 28;
    function X2(i) { return px + pw * (i + .5) / n; } function Y2(v) { return bot - (v - mn) / (mx - mn || 1) * (bot - top); }
    c.setLineDash([3, 3]); [0, .5, 1].forEach(function (f) { var yy = bot - f * (bot - top); P.ln(x, yy, x + w, yy, LINE, .6); }); c.setLineDash([]);
    var g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '05'); c.beginPath(); c.moveTo(X2(0), Y2(mn)); pts.forEach(function (q, i) { c.lineTo(X2(i), Y2(q.v)); }); c.lineTo(X2(n - 1), Y2(mn)); c.closePath(); c.fillStyle = g; c.fill();
    c.beginPath(); pts.forEach(function (q, i) { i ? c.lineTo(X2(i), Y2(q.v)) : c.moveTo(X2(i), Y2(q.v)); }); c.strokeStyle = col; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke();
    pts.forEach(function (q, i) { var cx = X2(i), cy = Y2(q.v); c.beginPath(); c.arc(cx, cy, q.cur ? 4.6 : 3, 0, 7); c.fillStyle = q.cur ? col : '#fff'; c.fill(); c.strokeStyle = col; c.lineWidth = 1.8; c.stroke();
      P.t(jt(q.v), cx, cy - 8, {size: 7.8, w: q.cur ? 700 : 500, color: q.cur ? INK : MUT, align: 'center'}); P.t(q.l, cx, bot + 12, {size: 7.8, w: q.cur ? 700 : 500, color: q.cur ? INK : MUT, align: 'center'}); });
  }
  function charts(P, M, y, hh, left, right) { var w = P.w - 2 * M, hw = (w - 24) / 2; left(P, M, y, hw, hh); right(P, M + hw + 24, y, hw, hh); P.ln(M + hw + 12, y + 4, M + hw + 12, y + hh - 6, LINE, .8); }

  /* ---------- kartu catatan (kertas bergaris) & kartu TTD ---------- */
  var STY = {cat: {bg: '#fffbee', rule: '#efe5c4', bd: '#eadfb4', ear: '#efe3b0', ring: '#d9cfa6'}, ana: {bg: '#f3f8ff', rule: '#dce8f6', bd: '#cfdcef', ear: '#d9e6f7', ring: '#b9c9e0'}};
  function noteLines(P, w, notes) { var out = []; notes.forEach(function (n) { P.wrap(n.t, w - 50, 8.6, 500).forEach(function (q, i) { out.push({t: q, ic: i === 0 ? n.ic : null, c: n.c}); }); }); return out; }
  function noteNeed(P, w, notes) { return 50 + noteLines(P, w, notes).length * 12.6 + 8; }
  function noteCard(P, x, y, w, h, notes, title, icon, st) {
    var c = P.c; c.save(); c.shadowColor = 'rgba(40,50,80,.12)'; c.shadowBlur = 8; c.shadowOffsetY = 2; P.rr(x, y, w, h, 10, st.bg); c.restore(); P.rr(x, y, w, h, 10, null, st.bd, 1);
    c.save(); P.rr(x, y, w, h, 10); c.clip(); c.fillStyle = P.a; c.globalAlpha = .9; c.fillRect(x, y, w, 5); c.globalAlpha = 1;
    var ls = noteLines(P, w, notes), cap = Math.floor((h - 50) / 12.6), yy; for (yy = y + 50; yy < y + h - 4; yy += 12.6) P.ln(x + 10, yy + 3.4, x + w - 10, yy + 3.4, st.rule, .7);
    c.beginPath(); c.moveTo(x + w, y + h - 20); c.lineTo(x + w - 20, y + h); c.lineTo(x + w, y + h); c.closePath(); c.fillStyle = st.ear; c.fill(); c.restore();
    for (var i = 0; i < 2; i++) { var rx = x + w / 2 - 14 + i * 28; P.rr(rx - 3, y - 2, 6, 12, 3, st.ring); c.beginPath(); c.arc(rx, y + 4, 1.6, 0, 7); c.fillStyle = st.bg; c.fill(); }
    badge(P, icon, x + 20, y + 24, 9, P.a); P.t(title, x + 36, y + 27, {size: 8.6, w: 700, color: P.a, sp: 1.2});
    var yb = y + 50; ls.slice(0, cap).forEach(function (q, i) { var t = q.t; if (i === cap - 1 && ls.length > cap) t = t.replace(/\s*\S*$/, '') + '…'; if (q.ic) badge(P, q.ic, x + 17, yb - 3.2, 5.4, q.c || P.a); P.t(t, x + 30, yb, {size: 8.6, w: 500, color: INK}); yb += 12.6; });
  }
  function sigCard(P, d, sigs, x, y, w, h) {
    P.rr(x, y, w, h, 10, '#fff', '#dfe4ec', 1); var ppl = [[L('Pemilik', 'Owner'), d.owner, 'pen'], d.know ? [L('Mengetahui', 'Acknowledged by'), d.know, 'check'] : null].filter(Boolean), n = ppl.length, gap = 12, bw = (w - 20 - gap * (n - 1)) / n;
    ppl.forEach(function (q, i) { var bx = x + 10 + i * (bw + gap), cx = bx + bw / 2; badge(P, q[2], bx + 8, y + 17, 7, P.a); P.t(q[0], bx + 20, y + 20, {size: 7.8, w: 600, color: MUT, max: bw - 22});
      var im = sigs[q[1]], ay = y + 28, ah = h - 74; if (im) { var s = Math.min((bw - 24) / im.width, ah / im.height); P.c.drawImage(im, cx - im.width * s / 2, ay + (ah - im.height * s) / 2, im.width * s, im.height * s); }
      P.ln(bx + 6, y + h - 40, bx + bw - 6, y + h - 40, INK, .8); P.t(q[1], cx, y + h - 26, {size: 10, w: 700, align: 'center', max: bw - 8}); P.t(fds(d.today), cx, y + h - 14, {size: 7.8, w: 500, color: MUT, align: 'center'}); });
  }
  function footer(P, M, d, txt, pn, pt) {
    var y = P.h - 26; P.ln(M, y - 10, P.w - M, y - 10, LINE, .8); P.t(L('Dibuat dengan Do it · dicetak ', 'Made with Do it · printed ') + fds(d.today) + ' · ' + d.code, M, y + 3, {size: 8, w: 500, color: MUT});
    P.t(L('Hal. ', 'Page ') + (pn || 1) + '/' + (pt || 1), P.w - M, y + 3, {size: 8, w: 600, color: MUT, align: 'right'}); if (txt) { var ls = P.wrap(txt, P.w - 2 * M, 7.5, 400); ls.forEach(function (q, i) { P.t(q, M, y - 20 - (ls.length - 1 - i) * 10, {size: 7.5, w: 400, color: MUT}); }); }
  }

  /* ================= KOLOM ================= */
  function mCols(P, M, pct) { var w = P.w - 2 * M, vw = pct ? [58, 84, 84, 84, 50] : [88, 88, 88, 52], nw = w - 40 - sum(vw), c = [{x: M, w: 40, code: 1}, {x: M + 40, w: nw}], x = M + 40 + nw; vw.forEach(function (v) { c.push({x: x, w: v, al: 'r'}); x += v; }); return c; }
  function pcs(v, base) { return base && Math.abs(v) >= .5 ? dec(v / base * 100, 2) + '%' : '–'; }
  function yCols(P, M, n, pl) { var w = P.w - 2 * M, nw = 168, tw = 78, mw = (w - 44 - nw - tw - (pl ? 54 : 0)) / n, c = [{x: M, w: 44, code: 1}, {x: M + 44, w: nw}], i; for (i = 0; i < n; i++) c.push({x: M + 44 + nw + i * mw, w: mw, al: 'r'}); if (pl) c.push({x: M + 44 + nw + n * mw, w: 54, al: 'r'}); c.push({x: M + 44 + nw + n * mw + (pl ? 54 : 0), w: tw, al: 'r'}); return c; }
  function mMk(good, base) { return function (k, code, n, v) { var q = dlt(v[0], v[1], good); return base == null ? {k: k, c: [code, n, fv(v[0]), fv(v[1]), q[0], q[1]], col: [MUT, INK, INK, MUT, q[2], q[2]]} : {k: k, c: [code, n, pcs(v[0], base), fv(v[0]), fv(v[1]), q[0], q[1]], col: [MUT, INK, MUT, INK, MUT, q[2], q[2]]}; }; }
  function mRow(k, n, a, b, good, colA, base) { var q = dlt(a, b, good), bc = k === 'tot' || k === 'sub' ? INK : MUT; return base == null ? {k: k, c: ['', n, fv(a), fv(b), q[0], q[1]], col: [MUT, INK, colA || INK, bc, q[2], q[2]]} : {k: k, c: ['', n, pcs(a, base), fv(a), fv(b), q[0], q[1]], col: [MUT, INK, MUT, colA || INK, bc, q[2], q[2]]}; }
  function sec(t, ic, col) { return {k: 'sec', c: [t], ic: ic, color: col}; }
  function lbl2(d) { var a = MS[+d.p.key.substr(5, 2) - 1], b = MS[+M42.per(M42.R.o - 1).key.substr(5, 2) - 1]; return [a.toUpperCase(), b.toUpperCase()]; }
  function hdM(d, first, pl) { var l = lbl2(d); return {k: 'hd', c: pl ? [L('KODE', 'CODE'), first, '%', l[0], l[1], L('SELISIH', 'CHANGE'), L('% UBAH', '% CHG')] : [L('KODE', 'CODE'), first, l[0], l[1], L('SELISIH', 'CHANGE'), '%']}; }
  var CAT = 'ln';

  /* ================= BULANAN ================= */
  function monthlyRL(P, d, M, y) {
    var mR = function (k, n, a, b, g, c) { return mRow(k, n, a, b, g, c, ta); }, p = d.p, pp = M42.per(M42.R.o - 1), a = M42.IS(p), b = M42.IS(pp), ta = a.pendapatan.total, tb = a.beban.total, vs = ' vs ' + L('bln lalu', 'last mo.'), kd = function (x, y2, g) { var q = dlt(x, y2, g); return {s: q[0] + vs, sc: q[2]}; };
    y = kpis(P, M, y, [Object.assign({l: L('PENDAPATAN', 'INCOME'), v: rp(ta), c: IN, ic: 'inn'}, kd(ta, b.pendapatan.total, 'up')), Object.assign({l: L('BEBAN', 'EXPENSES'), v: rp(tb), c: OUT, ic: 'out'}, kd(tb, b.beban.total, 'down')),
      Object.assign({l: L('LABA BERSIH', 'NET PROFIT'), v: sgn(a.laba), c: a.laba < 0 ? OUT : IN, c2: a.laba < 0 ? OUT : INK, ic: 'trend'}, kd(a.laba, b.laba, 'up')), {l: L('MARGIN LABA', 'PROFIT MARGIN'), v: ta ? dec(a.laba / ta * 100) + '%' : '—', ic: 'pct', c: P.a, s: L('bln lalu ', 'last mo. ') + (b.pendapatan.total ? dec(b.laba / b.pendapatan.total * 100) + '%' : '—')}]);
    var cols = mCols(P, M, 1), inc = mergeTree([a.pendapatan.groups, b.pendapatan.groups]), exp = mergeTree([a.beban.groups, b.beban.groups]), avail = d.bottom - y;
    var pk = pick(function (lvl) {
      var rows = [hdM(d, L('URAIAN', 'DESCRIPTION'), L('% PEND.', '% INC.'))]; rows.push(sec(L('PENDAPATAN', 'INCOME'), 'inn', IN)); rows = rows.concat(treeRows(capTree(inc, 8, 6), lvl, mMk('up', ta))); rows.push(mR('tot', L('Total pendapatan', 'Total income'), ta, b.pendapatan.total, 'up')); rows.push({k: 'sp'});
      rows.push(sec(L('BEBAN', 'EXPENSES'), 'out', OUT)); rows = rows.concat(treeRows(capTree(exp, 10, 6), lvl, mMk('down', ta))); rows.push(mR('tot', L('Total beban', 'Total expenses'), tb, b.beban.total, 'down')); rows.push({k: 'sp'});
      rows.push(mR('grand', L('LABA (RUGI) BERSIH', 'NET PROFIT (LOSS)'), a.laba, b.laba, 'up')); return rows; }, avail);
    var rh = rhFor(pk.rows, avail, pk.chart), yy = tbl(d, P, M, y, cols, pk.rows, rh, 9.3) + 12;
    if (pk.chart && d.bottom - yy >= 140) {
      var tr = []; for (var i = -5; i <= 0; i++) { var q = M42.per(M42.R.o + i); tr.push({l: MS[+q.key.substr(5, 2) - 1], v: M42.IS(q).laba, cur: i === 0}); }
      var sl = exp.slice(0, 5).map(function (g) { return {n: g.n, v: g.v[0]}; }), rest = tb - sum(sl.map(function (s2) { return s2.v; })); if (rest > 0.5) sl.push({n: L('Lainnya', 'Others'), v: rest});
      charts(P, M, yy, Math.min(d.bottom - yy, 150), function (P2, x, y2, w2, h2) { donut(P2, x, y2, w2, h2, 'pie', L('KOMPOSISI BEBAN', 'EXPENSE MIX'), sl); }, function (P2, x, y2, w2, h2) { lineChart(P2, x, y2, w2, h2, 'act', L('LABA BERSIH 6 BULAN', 'NET PROFIT · 6 MONTHS'), tr, P.a); });
    }
    var topE = exp[0], ch = b.laba ? (a.laba - b.laba) / Math.abs(b.laba) * 100 : 0, ln = [];
    ln.push({ic: 'trend', c: IN, t: L('Laba bersih ' + p.lab + ' ' + rp(a.laba) + (b.laba ? ', ' + (a.laba >= b.laba ? 'naik ' : 'turun ') + Math.abs(Math.round(ch)) + '% dari bulan lalu' : '') + '. Margin ' + (ta ? dec(a.laba / ta * 100) + '%' : '—') + '.', 'Net profit ' + p.lab + ' ' + rp(a.laba) + (b.laba ? ', ' + (a.laba >= b.laba ? 'up ' : 'down ') + Math.abs(Math.round(ch)) + '% from last month' : '') + '. Margin ' + (ta ? dec(a.laba / ta * 100) + '%' : '—') + '.')});
    if (topE && tb) ln.push({ic: 'bulb', c: '#b7791f', t: L('Beban terbesar: ' + topE.n + ' (' + rp(topE.v[0]) + ', ' + pc(topE.v[0], tb) + ' dari total). Total beban ' + (tb >= b.beban.total ? 'naik' : 'turun') + ' ke ' + rp(tb) + '.', 'Largest expense: ' + topE.n + ' (' + rp(topE.v[0]) + ', ' + pc(topE.v[0], tb) + '). Total expenses ' + (tb >= b.beban.total ? 'rose' : 'fell') + ' to ' + rp(tb) + '.')});
    return {notes: ln, extra: {cat: [{ic: 'note', c: P.a, t: L('Persentase dihitung terhadap total pendapatan (' + rp(ta) + ' = 100%). Pembanding: ' + pp.lab + ' penuh.', 'Percentages are of total income (' + rp(ta) + ' = 100%). Comparison: full ' + pp.lab + '.')}], ana: [{ic: 'pct', c: P.a, t: L('Beban menyerap ' + dec(ta ? tb / ta * 100 : 0, 2) + '% dari pendapatan; margin laba ' + (ta ? dec(a.laba / ta * 100, 2) + '%' : '—') + '.', 'Expenses absorb ' + dec(ta ? tb / ta * 100 : 0, 2) + '% of income; profit margin ' + (ta ? dec(a.laba / ta * 100, 2) + '%' : '—') + '.')}]}, meth: L('Tidak termasuk transaksi di luar operasional (selisih saldo, nilai pasar, transfer antar akun). Selisih dibanding bulan sebelumnya penuh.', 'Excludes non-operating entries (balance adjustments, market value, transfers). Change vs the full previous month.')};
  }
  function monthlyAK(P, d, M, y) {
    var p = d.p, pp = M42.per(M42.R.o - 1), a = M42.tree(p), b = M42.tree(pp), net = a.net, netb = b.net, adj = a.close - (a.open + net), adjb = b.close - (b.open + netb), vs = ' vs ' + L('bln lalu', 'last mo.'), kd = function (x, y2, g) { var q = dlt(x, y2, g); return {s: q[0] + vs, sc: q[2]}; };
    y = kpis(P, M, y, [{l: L('SALDO AWAL KAS', 'OPENING CASH'), v: rp(a.open), ic: 'wallet', c: P.a}, Object.assign({l: L('KAS MASUK', 'CASH IN'), v: rp(a.inn.total), c: IN, ic: 'inn'}, kd(a.inn.total, b.inn.total, 'up')), Object.assign({l: L('KAS KELUAR', 'CASH OUT'), v: rp(a.out.total), c: OUT, ic: 'out'}, kd(a.out.total, b.out.total, 'down')), Object.assign({l: L('SALDO AKHIR KAS', 'CLOSING CASH'), v: rp(a.close), ic: 'bank', c: P.a}, kd(a.close, b.close, 'up'))]);
    var cols = mCols(P, M), inn = mergeTree([a.inn.groups, b.inn.groups]), out = mergeTree([a.out.groups, b.out.groups]), accs = a.accs.slice(), avail = d.bottom - y - (accs.length + 4) * 18.5 - 16;
    var pk = pick(function (lvl) {
      var rows = [hdM(d, L('PROSES ARUS KAS', 'CASH FLOW PROCESS'))]; rows.push(mRow('item', L('Saldo awal kas', 'Opening cash'), a.open, b.open, null)); rows[1].k = 'sub'; rows[1].c[0] = '';
      rows.push(sec(L('ARUS KAS MASUK', 'CASH INFLOWS'), 'inn', IN)); rows = rows.concat(treeRows(capTree(inn, 6, 5), lvl, mMk('up'))); rows.push(mRow('tot', L('Total kas masuk', 'Total inflows'), a.inn.total, b.inn.total, 'up'));
      rows.push(sec(L('ARUS KAS KELUAR', 'CASH OUTFLOWS'), 'out', OUT)); rows = rows.concat(treeRows(capTree(out, 9, 5), lvl, mMk('down'))); rows.push(mRow('tot', L('Total kas keluar', 'Total outflows'), a.out.total, b.out.total, 'down'));
      rows.push(mRow('sub', L('Arus kas bersih', 'Net cash flow'), net, netb, 'up', net < 0 ? OUT : IN)); if (Math.abs(adj) >= 1 || Math.abs(adjb) >= 1) rows.push(mRow('item', L('Penyesuaian saldo & lainnya', 'Balance adjustments & other'), adj, adjb, null));
      rows.push(mRow('grand', L('SALDO AKHIR KAS', 'CLOSING CASH'), a.close, b.close, 'up')); return rows; }, avail);
    var rh = rhFor(pk.rows, avail, 0), yy = tbl(d, P, M, y, cols, pk.rows, rh, 9.3) + 12, w = P.w - 2 * M, nw = w - 4 * 98, c2 = [{x: M, w: nw}], i2;
    for (i2 = 0; i2 < 4; i2++) c2.push({x: M + nw + i2 * 98, w: 98, al: 'r'});
    var r2 = [{k: 'hd', c: [L('PERUBAHAN PER AKUN KAS', 'CHANGE BY CASH ACCOUNT'), L('SALDO AWAL', 'OPENING'), L('MASUK', 'IN'), L('KELUAR', 'OUT'), L('SALDO AKHIR', 'CLOSING')]}];
    accs.forEach(function (x) { r2.push({k: 'gi', c: [x.n, fv(x.open), fv(x.i), x.o ? '(' + fn(x.o) + ')' : '–', fv(x.close)], col: [INK, MUT, IN, OUT, INK]}); });
    r2.push({k: 'tot', c: [L('Total kas', 'Total cash'), fv(a.open), fv(sum(a.accs.map(function (x) { return x.i; }))), '(' + fn(sum(a.accs.map(function (x) { return x.o; }))) + ')', fv(a.close)], col: [INK, INK, IN, OUT, INK]});
    tbl(d, P, M, yy, c2, r2, Math.min(rh, 20), 9.3);
    var ln = [{ic: 'flow', c: P.a, t: L('Kas masuk ' + rp(a.inn.total) + ' dan kas keluar ' + rp(a.out.total) + ' menghasilkan arus kas ' + (net >= 0 ? 'bersih positif ' : 'bersih negatif ') + rp(Math.abs(net)) + '. Saldo kas akhir ' + rp(a.close) + '.', 'Inflows ' + rp(a.inn.total) + ' and outflows ' + rp(a.out.total) + ' gave ' + (net >= 0 ? 'positive ' : 'negative ') + 'net cash flow of ' + rp(Math.abs(net)) + '. Closing cash ' + rp(a.close) + '.')}];
    var bo = out[0], bi = inn[0]; if (bi && a.inn.total) ln.push({ic: 'inn', c: IN, t: L('Sumber kas masuk terbesar: ' + bi.n + ' (' + pc(bi.v[0], a.inn.total) + ').' + (bo && a.out.total ? ' Kas keluar terbesar: ' + bo.n + ' (' + pc(bo.v[0], a.out.total) + ').' : ''), 'Largest inflow: ' + bi.n + ' (' + pc(bi.v[0], a.inn.total) + ').' + (bo && a.out.total ? ' Largest outflow: ' + bo.n + ' (' + pc(bo.v[0], a.out.total) + ').' : ''))});
    return {notes: ln, extra: {cat: [{ic: 'note', c: P.a, t: L('Transfer antar akun sendiri tidak dihitung pada proses; tampil pada perubahan per akun.', 'Internal transfers are excluded from the process; shown in the per-account changes.')}], ana: [{ic: 'pct', c: P.a, t: L('Kas keluar setara ' + dec(a.inn.total ? a.out.total / a.inn.total * 100 : 0, 2) + '% dari kas masuk periode ini.', 'Outflows equal ' + dec(a.inn.total ? a.out.total / a.inn.total * 100 : 0, 2) + '% of inflows this period.')}]}, meth: L('Mencakup akun Kas, Bank, tunai, dan e-wallet. Transfer antar akun sendiri tidak dihitung sebagai kas masuk/keluar pada proses, tetapi tampil di perubahan per akun.', 'Covers cash, bank and e-wallet accounts. Internal transfers are excluded from the process above but shown in the per-account changes.')};
  }
  function monthlyNR(P, d, M, y) {
    var mR = function (k, n, a, b, g, c) { return mRow(k, n, a, b, g, c, nw); }, p = d.p, a = bsAt(p.end, d.f), b = bsAt(C2.addDays(p.start, -1), d.f), ta = a.aset.total, tl = a.liabilitas.total, nw = ta - tl, nwb = b.aset.total - b.liabilitas.total, dta = ta ? tl / ta : 0, vs = ' vs ' + L('bln lalu', 'last mo.'), kd = function (x, y2, g) { var q = dlt(x, y2, g); return {s: q[0] + vs, sc: q[2]}; };
    y = kpis(P, M, y, [Object.assign({l: L('TOTAL ASET', 'TOTAL ASSETS'), v: rp(ta), c: IN, ic: 'wallet'}, kd(ta, b.aset.total, 'up')), Object.assign({l: L('LIABILITAS', 'LIABILITIES'), v: rp(tl), c: OUT, ic: 'card'}, kd(tl, b.liabilitas.total, 'down')), Object.assign({l: L('KEKAYAAN BERSIH', 'NET WORTH'), v: rp(nw), ic: 'gem', c: '#7a5aa8'}, kd(nw, nwb, 'up')),
      {l: L('RASIO UTANG/ASET', 'DEBT/ASSETS'), v: dec(dta * 100) + '%', ic: 'pct', c: dta < .3 ? IN : OUT, s: dta < .3 ? L('rendah', 'low') : L('perlu dipantau', 'watch'), sc: dta < .3 ? IN : OUT}]);
    var cols = mCols(P, M, 1), as = mergeTree([a.aset.groups, b.aset.groups]), li = mergeTree([a.liabilitas.groups, b.liabilitas.groups]), ea = eqOf(a), eb = eqOf(b), avail = d.bottom - y;
    var pk = pick(function (lvl) {
      var rows = [hdM(d, L('URAIAN', 'DESCRIPTION'), L('% KEKAYAAN', '% NET WORTH'))]; rows.push(sec(L('ASET', 'ASSETS'), 'wallet', P.a)); rows = rows.concat(treeRows(capTree(as, 8, 8), lvl, mMk('up', nw))); rows.push(mR('tot', L('Total aset', 'Total assets'), ta, b.aset.total, 'up')); rows.push({k: 'sp'});
      rows.push(sec(L('LIABILITAS', 'LIABILITIES'), 'card', OUT)); rows = rows.concat(treeRows(capTree(li, 5, 5), lvl, mMk('down', nw))); rows.push(mR('tot', L('Total liabilitas', 'Total liabilities'), tl, b.liabilitas.total, 'down')); rows.push({k: 'sp'});
      rows.push(sec(L('EKUITAS', 'EQUITY'), 'gem', '#7a5aa8')); ea.forEach(function (r, i) { if (Math.abs(r[1]) < .5 && Math.abs(eb[i][1]) < .5) return; rows.push(mR('gi', r[0], r[1], eb[i][1], 'up')); }); rows.push(mR('tot', L('Total ekuitas', 'Total equity'), a.ekuitas.total, b.ekuitas.total, 'up'));
      rows.push(mR('grand', L('LIABILITAS + EKUITAS', 'LIABILITIES + EQUITY'), tl + a.ekuitas.total, b.liabilitas.total + b.ekuitas.total, 'up')); return rows; }, avail);
    var rh = rhFor(pk.rows, avail, pk.chart), yy = tbl(d, P, M, y, cols, pk.rows, rh, 9.3) + 12;
    if (pk.chart && d.bottom - yy >= 140) {
      var tr = []; for (var i = -5; i <= 0; i++) { var q = M42.per(M42.R.o + i), b2 = bsAt(q.end, d.f); tr.push({l: MS[+q.key.substr(5, 2) - 1], v: b2.aset.total - b2.liabilitas.total, cur: i === 0}); }
      var sl = as.filter(function (g) { return g.v[0] > 0; }).slice(0, 5).map(function (g) { return {n: g.n, v: g.v[0]}; }), rest = ta - sum(sl.map(function (s2) { return s2.v; })); if (rest > 0.5) sl.push({n: L('Lainnya', 'Others'), v: rest});
      charts(P, M, yy, Math.min(d.bottom - yy, 150), function (P2, x, y2, w2, h2) { donut(P2, x, y2, w2, h2, 'pie', L('KOMPOSISI ASET', 'ASSET MIX'), sl); }, function (P2, x, y2, w2, h2) { lineChart(P2, x, y2, w2, h2, 'gem', L('KEKAYAAN BERSIH 6 BULAN', 'NET WORTH · 6 MONTHS'), tr, '#7a5aa8'); });
    }
    var posT = sum(as.map(function (g) { return Math.max(0, g.v[0]); })) || 1, ln = [{ic: 'gem', c: '#7a5aa8', t: L('Kekayaan bersih per ' + fds(d.pe) + ' sebesar ' + rp(nw) + (nwb ? ', ' + (nw >= nwb ? 'naik ' : 'turun ') + rp(Math.abs(nw - nwb)) + ' dari awal bulan' : '') + '. Aset ' + rp(ta) + ', liabilitas ' + rp(tl) + '.', 'Net worth as of ' + fds(d.pe) + ' ' + rp(nw) + (nwb ? ', ' + (nw >= nwb ? 'up ' : 'down ') + rp(Math.abs(nw - nwb)) + ' from start of month' : '') + '. Assets ' + rp(ta) + ', liabilities ' + rp(tl) + '.')}];
    if (as[0] && ta > 0) ln.push({ic: 'bulb', c: '#b7791f', t: L('Aset terbesar: ' + as[0].n + ' (' + pc(as[0].v[0], posT) + ' dari aset positif). Rasio utang terhadap aset ' + dec(dta * 100) + '%' + (dta < .3 ? ', tergolong rendah.' : ', perlu dipantau.'), 'Largest asset: ' + as[0].n + ' (' + pc(as[0].v[0], posT) + ' of positive assets). Debt-to-assets ' + dec(dta * 100) + '%' + (dta < .3 ? ', which is low.' : ', worth watching.'))});
    return {notes: ln, extra: {cat: [{ic: 'note', c: P.a, t: L('Persentase komposisi dihitung terhadap kekayaan bersih (' + rp(nw) + ' = 100%).', 'Composition percentages are of net worth (' + rp(nw) + ' = 100%).')}], ana: [{ic: 'pct', c: P.a, t: L('Liabilitas setara ' + dec(nw ? tl / nw * 100 : 0, 2) + '% dari kekayaan bersih; rasio utang/aset ' + dec(dta * 100, 2) + '%.', 'Liabilities equal ' + dec(nw ? tl / nw * 100 : 0, 2) + '% of net worth; debt/assets ' + dec(dta * 100, 2) + '%.')}]}, meth: L('Nilai aset mengikuti saldo buku, termasuk penyesuaian nilai pasar bila ada. Pembanding = saldo akhir bulan sebelumnya.' + (a.seimbang ? '' : ' Perhatian: neraca belum seimbang, periksa transaksi yang gagal.'), 'Asset values follow book balances, including market-value adjustments. Comparison = prior month-end.' + (a.seimbang ? '' : ' Note: balance sheet is out of balance.'))};
  }


  /* ================= BUDGET (bulanan, per pemilik) ================= */
  function bdCols(P, M) { var w = P.w - 2 * M, vw = [78, 78, 78, 78, 44], nw = w - sum(vw), c = [{x: M, w: nw}], x = M + nw; vw.forEach(function (v) { c.push({x: x, w: v, al: 'r'}); x += v; }); return c; }
  function bdHd(a, b, c, e) { return {k: 'hd', c: [a, L('AWAL', 'INITIAL'), L('REVISI', 'REVISED'), b, c, e]}; }
  function bdRow(k, n, aw, rv, us, inc) { var left = inc ? us - rv : rv - us, over = left < -.5, pcv = rv ? Math.round(us / rv * 100) : (us ? 100 : 0); return {k: k, c: [n, fv(aw), fv(rv), fv(us), over ? '(' + fn(left) + ')' : fv(left), pcv + '%'], col: [INK, MUT, INK, INK, over ? OUT : INK, !inc && over ? OUT : MUT]}; }
  function monthlyBD(P, d, M, y) {
    var k = d.p.key, own = d.owner, E = X.b5.eff(own, k), D = E.d, cols = bdCols(P, M), meth = L('Pagu revisi = pagu awal ± pindah/tambah dana. Realisasi = transaksi yang cocok dengan baris budget; belanja event tidak dihitung. Akurasi = 100% − selisih mutlak realisasi vs revisi.', 'Revised = initial ± moved/added funds. Actual = transactions matched to budget lines; event spending excluded. Accuracy = 100% − absolute gap of actual vs revised.');
    if (!D) { y = tbl(d, P, M, y, cols, [bdHd(L('URAIAN', 'DESCRIPTION'), L('TERPAKAI', 'USED'), L('SISA', 'LEFT'), '%'), {k: 'gi', c: [L('Tidak ada budget untuk bulan ini', 'No budget for this month')], col: [MUT]}], 20, 9.3);
      return {notes: [{ic: 'alert', c: OUT, t: L('Belum ada budget ' + own + ' pada ' + d.p.lab + '.', 'No budget for ' + own + ' in ' + d.p.lab + '.')}], extra: {cat: [], ana: []}, meth: meth}; }
    var Q = X.b5.calc(D, k), T = Q.T, R = Q.R, done = d.p.end < C.todayLocal(), awOf = function (l) { return D.awal && D.awal[l.id] != null ? +D.awal[l.id] : X.b5.base(l, k); }, rvOf = function (l) { return X.b5.pagu(l, k); }, usOf = function (l) { return R[l.id] ? R[l.id].used : 0; };
    var outs = D.lines.filter(function (l) { return l.k === 'out'; }), ins = D.lines.filter(function (l) { return l.k === 'in' && l.m !== 'pot'; }), pots = D.lines.filter(function (l) { return l.k === 'in' && l.m === 'pot'; }), savs = D.lines.filter(function (l) { return l.k === 'sav'; });
    var A0 = sum(outs.map(awOf)), R0 = sum(outs.map(rvOf)), E0 = sum(outs.map(usOf)), acc = R0 ? Math.max(0, Math.round(100 - sum(outs.map(function (l) { return Math.abs(usOf(l) - rvOf(l)); })) / R0 * 100)) : 0, left = R0 - E0, H0 = D.hist || [];
    y = kpis(P, M, y, [{l: L('PAGU AWAL', 'INITIAL'), v: rp(A0), ic: 'wallet', c: '#3f6aa8'}, {l: L('PAGU REVISI', 'REVISED'), v: rp(R0), ic: 'pen', c: '#7a5aa8', s: A0 === R0 ? (H0.length ? L('pindah antar baris', 'moved between lines') : L('tanpa revisi', 'no revision')) : (R0 > A0 ? '+' : '−') + fn(R0 - A0), sc: MUT}, {l: L('REALISASI', 'ACTUAL'), v: rp(E0), ic: 'out', c: OUT, s: pc(E0, R0) + L(' dari pagu', ' of budget'), sc: MUT}, {l: L('SISA', 'LEFT'), v: (left < 0 ? '−' : '') + rp(Math.abs(left)).replace('−', ''), ic: 'check', c: left < 0 ? OUT : IN, s: left < 0 ? L('melebihi pagu', 'over budget') : L('masih tersedia', 'available'), sc: left < 0 ? OUT : IN}, {l: L('AKURASI', 'ACCURACY'), v: done ? acc + '%' : '–', ic: 'pct', c: acc >= 80 ? IN : '#b7791f', s: done ? L('realisasi vs revisi', 'actual vs revised') : L('bulan berjalan', 'month in progress'), sc: MUT}]);
    var rows = [], gs = [], blk = function (title, ic, col, h1, fn2) { if (rows.length) rows.push({k: 'sp'}); rows.push(sec(title, ic, col), h1); fn2(); };
    outs.forEach(function (l) { if (gs.indexOf(l.g) < 0) gs.push(l.g); });
    var sec2 = function (title, ic, col, lbls, list, inc) { if (!list.length) return; blk(title, ic, col, bdHd(L('URAIAN', 'DESCRIPTION'), lbls[0], lbls[1], '%'), function () { list.forEach(function (l) { rows.push(bdRow('gi', nm(l.n), awOf(l), rvOf(l), usOf(l), inc)); }); rows.push(bdRow('tot', lbls[2], sum(list.map(awOf)), sum(list.map(rvOf)), sum(list.map(usOf)), inc)); }); };
    sec2(L('PEMASUKAN', 'INCOME'), 'inn', IN, [L('DITERIMA', 'RECEIVED'), L('SELISIH', 'GAP'), L('Total pemasukan', 'Total income')], ins, 1);
    sec2(L('POTENSI (BELUM PASTI)', 'POTENTIAL (UNCERTAIN)'), 'trend', '#b7791f', [L('CAIR', 'RECEIVED'), L('SELISIH', 'GAP'), L('Total potensi', 'Total potential')], pots, 1);
    blk(L('PENGELUARAN', 'SPENDING'), 'out', OUT, bdHd(L('URAIAN', 'DESCRIPTION'), L('TERPAKAI', 'USED'), L('SISA', 'LEFT'), '%'), function () {
      gs.forEach(function (g) { var gl = outs.filter(function (l) { return l.g === g; }), nmG = nm(g || L('Lainnya', 'Other'));
        if (gl.length === 1 && nm(gl[0].n) === nmG) { rows.push(bdRow('gi', nmG, awOf(gl[0]), rvOf(gl[0]), usOf(gl[0]))); return; }
        rows.push(bdRow('grp', nmG, sum(gl.map(awOf)), sum(gl.map(rvOf)), sum(gl.map(usOf)))); gl.forEach(function (l) { rows.push(bdRow('item', nm(l.n), awOf(l), rvOf(l), usOf(l))); }); });
      rows.push(bdRow('tot', L('Total pengeluaran', 'Total spending'), A0, R0, E0)); });
    sec2(L('TABUNGAN', 'SAVINGS'), 'gem', '#7a5aa8', [L('DISETOR', 'DEPOSITED'), L('SISA', 'LEFT'), L('Total tabungan', 'Total savings')], savs, 0);
    y = tbl(d, P, M, y, cols, rows, 18.5, 9.2) + 12;
    var H = (D.hist || []).slice().sort(function (a, b) { return String(a.tgl).localeCompare(String(b.tgl)); }), lb = function (id) { var l = D.lines.filter(function (x) { return x.id === id; })[0]; return l ? nm(l.n) : '?'; };
    if (H.length) { var w = P.w - 2 * M, c2 = [{x: M, w: 74}, {x: M + 74, w: w - 74 - 84}, {x: M + w - 84, w: 84, al: 'r'}], hr = [{k: 'sec', c: [L('RIWAYAT PINDAH & TAMBAH DANA', 'FUND MOVES & TOP-UPS')], ic: 'flow', color: P.a}, {k: 'hd', c: [L('TANGGAL', 'DATE'), L('KETERANGAN', 'DETAIL'), L('NOMINAL', 'AMOUNT')]}];
      H.forEach(function (r) { hr.push({k: 'gi', c: [fds(r.tgl), (r.t === 'td' ? L('Tambah dana → ', 'Add funds → ') + lb(r.to) : lb(r.f) + ' → ' + lb(r.to)) + (r.oleh ? ' · ' + r.oleh : '') + (r.why ? ' · ' + r.why : ''), fn(r.a)], col: [MUT, INK, INK]}); });
      y = tbl(d, P, M, y, c2, hr, 18.5, 9.2) + 8; }
    var over = outs.filter(function (l) { return usOf(l) > rvOf(l) + .5; }).sort(function (a, b) { return (usOf(b) - rvOf(b)) - (usOf(a) - rvOf(a)); }), under = outs.filter(function (l) { return rvOf(l) - usOf(l) > .5; }).sort(function (a, b) { return (rvOf(b) - usOf(b)) - (rvOf(a) - usOf(a)); });
    var moved = sum(H.filter(function (r) { return r.t === 'pd'; }).map(function (r) { return +r.a || 0; })), added = sum(H.filter(function (r) { return r.t === 'td'; }).map(function (r) { return +r.a || 0; }));
    var ln = [{ic: 'pie', c: P.a, t: L('Realisasi ' + rp(E0) + ' dari pagu revisi ' + rp(R0) + ' (' + pc(E0, R0) + '). ' + (left >= 0 ? 'Sisa ' + rp(left) + '.' : 'Melebihi pagu ' + rp(-left) + '.'), 'Actual ' + rp(E0) + ' of revised ' + rp(R0) + ' (' + pc(E0, R0) + '). ' + (left >= 0 ? 'Left ' + rp(left) + '.' : 'Over by ' + rp(-left) + '.'))}];
    if (over[0]) ln.push({ic: 'alert', c: OUT, t: L('Paling melebihi pagu: ' + nm(over[0].n) + ' (+' + rp(usOf(over[0]) - rvOf(over[0])) + ').', 'Most over budget: ' + nm(over[0].n) + ' (+' + rp(usOf(over[0]) - rvOf(over[0])) + ').')});
    else if (under[0]) ln.push({ic: 'bulb', c: '#b7791f', t: L('Semua baris dalam pagu. Sisa terbesar: ' + nm(under[0].n) + ' (' + rp(rvOf(under[0]) - usOf(under[0])) + ').', 'All lines within budget. Largest remainder: ' + nm(under[0].n) + ' (' + rp(rvOf(under[0]) - usOf(under[0])) + ').')});
    return {notes: ln, extra: {cat: [{ic: 'note', c: P.a, t: L('Pemasukan direncanakan ' + rp(sum(ins.map(rvOf))) + ', diterima ' + rp(sum(ins.map(usOf))) + '; potensi ' + rp(sum(pots.map(rvOf))) + ' (cair ' + rp(sum(pots.map(usOf))) + '). Tabungan terencana ' + rp(T.pSav) + ', disetor ' + rp(T.uSav) + '.', 'Planned income ' + rp(sum(ins.map(rvOf))) + ', received ' + rp(sum(ins.map(usOf))) + '; potential ' + rp(sum(pots.map(rvOf))) + ' (realised ' + rp(sum(pots.map(usOf))) + '). Planned savings ' + rp(T.pSav) + ', deposited ' + rp(T.uSav) + '.')}], ana: [{ic: 'flow', c: P.a, t: moved || added ? L('Pindah dana ' + rp(moved) + ', tambah dana ' + rp(added) + ' selama bulan ini (' + H.length + ' catatan).', 'Moved ' + rp(moved) + ', added ' + rp(added) + ' this month (' + H.length + ' entries).') : L('Tidak ada pindah atau tambah dana bulan ini.', 'No fund moves or top-ups this month.')}, {ic: 'pct', c: P.a, t: done ? L('Akurasi budget ' + acc + '%.', 'Budget accuracy ' + acc + '%.') : L('Akurasi dihitung setelah bulan selesai.', 'Accuracy is computed once the month closes.')}]}, meth: meth};
  }

  /* ================= TAHUNAN (landscape) ================= */
  function unitOf(vals) { var mx = Math.max.apply(null, vals.map(function (v) { return Math.abs(v); }).concat([0])); return mx >= 1e8 ? 1000 : 1; }
  function treeVals(gs) { return gs.reduce(function (a, g) { return a.concat(g.v, g.items.reduce(function (b, i) { return b.concat(i.v); }, [])); }, []); }
  function yFmt(u) { return function (v) { return Math.abs(v) < .5 ? '–' : v < 0 ? '(' + C.fmtNum(Math.round(Math.abs(v) / u)) + ')' : C.fmtNum(Math.round(v / u)); }; }
  function yMk(f, bal, red, base) { return function (k, code, n, v, col, tot) { var t = tot != null ? tot : bal ? v[v.length - 1] : sum(v); return {k: k, c: [code, n].concat(v.map(f)).concat(base != null ? [pcs(t, base)] : []).concat([f(t)]), col: [MUT, INK].concat(v.map(function (x) { return red && x < 0 ? OUT : col || INK; })).concat(base != null ? [MUT] : []).concat([col || INK])}; }; }
  function yHead(ms, last, pl) { return {k: 'hd', c: [L('KODE', 'CODE'), L('URAIAN', 'DESCRIPTION')].concat(ms.map(function (m) { return m.l.toUpperCase(); })).concat(pl ? ['%'] : []).concat([last])}; }
  function yRender(P, d, M, y, ms, buildFn, last, opt) {
    var cols = yCols(P, M, ms.length, d.pl), avail = d.bottom - y, r2 = buildFn(2), r1 = buildFn(1), rows = r2, rh = 17;
    return tbl(d, P, M, y, cols, rows, rh, 8.6, {tint: cols.length - 1}) + 6;
  }
  function yearlyRL(P, d, M, y) {
    d.pl = L('% PEND.', '% INC.'); var ms = monthsOf(d.p), iss = ms.map(function (m) { return M42.IS({start: m.st, end: m.en}); }), tp = iss.map(function (q) { return q.pendapatan.total; }), tb = iss.map(function (q) { return q.beban.total; }), lb = iss.map(function (q) { return q.laba; }),
      inc = mergeTree(iss.map(function (q) { return q.pendapatan.groups; })), exp = mergeTree(iss.map(function (q) { return q.beban.groups; })), u = unitOf(treeVals(inc).concat(treeVals(exp), tp, tb, lb)), f = yFmt(u), mk = yMk(f, false, false, sum(tp));
    var yy = yRender(P, d, M, y, ms, function (lvl) {
      var rows = [yHead(ms, 'TOTAL', d.pl)]; rows.push(sec(L('PENDAPATAN', 'INCOME'), 'inn', IN)); rows = rows.concat(treeRows(capTree(inc, 6, 6), lvl, mk)); rows.push(mk('tot', '', L('Total pendapatan', 'Total income'), tp, IN));
      rows.push(sec(L('BEBAN', 'EXPENSES'), 'out', OUT)); rows = rows.concat(treeRows(capTree(exp, 12, 6), lvl, mk)); rows.push(mk('tot', '', L('Total beban', 'Total expenses'), tb, OUT));
      var g = mk('grand', '', L('LABA (RUGI) BERSIH', 'NET PROFIT (LOSS)'), lb); rows.push(g);
      var mg = lb.map(function (v, i) { return tp[i] ? Math.round(v / tp[i] * 100) + '%' : '–'; }), tm = sum(tp) ? Math.round(sum(lb) / sum(tp) * 100) + '%' : '–'; rows.push({k: 'sub', c: ['', L('Margin laba', 'Profit margin')].concat(mg).concat(['', tm]), col: [MUT, MUT].concat(mg.map(function () { return MUT; })).concat([MUT, INK])}); return rows; });
    var bi = lb.indexOf(Math.max.apply(null, lb)), wi = lb.indexOf(Math.min.apply(null, lb)), tm2 = sum(tp) ? Math.round(sum(lb) / sum(tp) * 100) : 0, top = exp[0], ln = [];
    ln.push({ic: 'trend', c: IN, t: L('Sepanjang ' + d.p.lab + ': pendapatan ' + rp(sum(tp)) + ', beban ' + rp(sum(tb)) + ', laba bersih ' + sgn(sum(lb)) + ' (margin ' + tm2 + '%). Rata-rata laba ' + rp(sum(lb) / ms.length) + '/bulan.', 'During ' + d.p.lab + ': income ' + rp(sum(tp)) + ', expenses ' + rp(sum(tb)) + ', net profit ' + sgn(sum(lb)) + ' (margin ' + tm2 + '%). Average ' + rp(sum(lb) / ms.length) + '/month.')});
    ln.push({ic: 'bulb', c: '#b7791f', t: L('Laba tertinggi ' + ms[bi].l + ' (' + rp(lb[bi]) + '), terendah ' + ms[wi].l + ' (' + sgn(lb[wi]) + ').' + (top ? ' Beban terbesar: ' + top.n + ' (' + pc(top.t, sum(tb)) + ').' : ''), 'Best month ' + ms[bi].l + ' (' + rp(lb[bi]) + '), weakest ' + ms[wi].l + ' (' + sgn(lb[wi]) + ').' + (top ? ' Largest expense: ' + top.n + ' (' + pc(top.t, sum(tb)) + ').' : ''))});
    return {notes: ln, extra: {cat: [{ic: 'note', c: P.a, t: L('Persentase dihitung terhadap total pendapatan setahun (' + rp(sum(tp)) + ' = 100%).', 'Percentages are of full-year income (' + rp(sum(tp)) + ' = 100%).')}], ana: [{ic: 'pct', c: P.a, t: L('Beban menyerap ' + dec(sum(tp) ? sum(tb) / sum(tp) * 100 : 0, 2) + '% dari pendapatan; ' + lb.filter(function (v) { return v > 0; }).length + ' dari ' + ms.length + ' bulan mencatat laba.', 'Expenses absorb ' + dec(sum(tp) ? sum(tb) / sum(tp) * 100 : 0, 2) + '% of income; ' + lb.filter(function (v) { return v > 0; }).length + ' of ' + ms.length + ' months were profitable.')}]}, meth: L('Tidak termasuk transaksi di luar operasional. Angka dalam ' + (u === 1000 ? 'ribuan Rupiah' : 'Rupiah') + '; tanda kurung = negatif.', 'Excludes non-operating entries. Amounts in ' + (u === 1000 ? 'thousand Rupiah' : 'Rupiah') + '; parentheses = negative.')};
  }
  function yearlyAK(P, d, M, y) {
    var ms = monthsOf(d.p), ts = ms.map(function (m) { return M42.tree({start: m.st, end: m.en}); }), inn = mergeTree(ts.map(function (t) { return t.inn.groups; })), out = mergeTree(ts.map(function (t) { return t.out.groups; })),
      op = ts.map(function (t) { return t.open; }), cl = ts.map(function (t) { return t.close; }), ti = ts.map(function (t) { return t.inn.total; }), to = ts.map(function (t) { return t.out.total; }), net = ti.map(function (v, i) { return v - to[i]; }), adj = cl.map(function (v, i) { return v - (op[i] + net[i]); }),
      an = {}, ao = []; ts.forEach(function (t, i) { t.accs.forEach(function (x) { if (!an[x.n]) { an[x.n] = ms.map(z0); ao.push(x.n); } an[x.n][i] = x.close - x.open; }); });
    var arows = ao.map(function (n) { return {n: n, v: an[n], t: sum(an[n])}; }).filter(function (r) { return Math.abs(r.t) >= 1 || r.v.some(function (x) { return Math.abs(x) >= 1; }); }).sort(function (a, b) { return Math.abs(b.t) - Math.abs(a.t); });
    var u = unitOf(treeVals(inn).concat(treeVals(out), op, cl, ti, to, net)), f = yFmt(u), mk = yMk(f, false, false), mkB = yMk(f, true, false);
    var yy = yRender(P, d, M, y, ms, function (lvl) {
      var rows = [yHead(ms, L('TAHUN', 'YEAR'))]; rows.push(mkB('sub', '', L('Saldo awal kas', 'Opening cash'), op, INK, op[0])); rows.push(sec(L('ARUS KAS MASUK', 'CASH INFLOWS'), 'inn', IN)); rows = rows.concat(treeRows(capTree(inn, 5, 5), lvl, mk)); rows.push(mk('tot', '', L('Total kas masuk', 'Total inflows'), ti, IN));
      rows.push(sec(L('ARUS KAS KELUAR', 'CASH OUTFLOWS'), 'out', OUT)); rows = rows.concat(treeRows(capTree(out, 9, 4), lvl, mk)); rows.push(mk('tot', '', L('Total kas keluar', 'Total outflows'), to, OUT));
      rows.push(mk('sub', '', L('Arus kas bersih', 'Net cash flow'), net)); if (adj.some(function (v) { return Math.abs(v) >= 1; })) rows.push(mk('gi', '', L('Penyesuaian saldo & lainnya', 'Adjustments & other'), adj)); rows.push(mkB('grand', '', L('SALDO AKHIR KAS', 'CLOSING CASH'), cl));
      rows.push(sec(L('PERUBAHAN PER AKUN KAS', 'CHANGE BY CASH ACCOUNT'), 'wallet', P.a)); arows.forEach(function (r) { rows.push(yMk(f, false, true)('gi', '', r.n, r.v)); }); return rows; });
    var bi = net.indexOf(Math.max.apply(null, net)), wi = net.indexOf(Math.min.apply(null, net)), ln = [];
    ln.push({ic: 'flow', c: P.a, t: L('Selama ' + d.p.lab + ', kas masuk ' + rp(sum(ti)) + ' dan kas keluar ' + rp(sum(to)) + ' menghasilkan arus kas bersih ' + sgn(sum(net)) + '. Saldo kas ' + rp(op[0]) + ' → ' + rp(cl[cl.length - 1]) + '.', 'During ' + d.p.lab + ', inflows ' + rp(sum(ti)) + ' and outflows ' + rp(sum(to)) + ' gave net cash flow ' + sgn(sum(net)) + '. Cash ' + rp(op[0]) + ' → ' + rp(cl[cl.length - 1]) + '.')});
    ln.push({ic: 'bulb', c: '#b7791f', t: L('Terkuat ' + ms[bi].l + ' (' + sgn(net[bi]) + '), terlemah ' + ms[wi].l + ' (' + sgn(net[wi]) + '). Sumber kas masuk terbesar: ' + (inn[0] ? inn[0].n : '—') + '.', 'Strongest ' + ms[bi].l + ' (' + sgn(net[bi]) + '), weakest ' + ms[wi].l + ' (' + sgn(net[wi]) + '). Largest inflow: ' + (inn[0] ? inn[0].n : '—') + '.')});
    return {notes: ln, extra: {cat: [{ic: 'note', c: P.a, t: L('Transfer antar akun sendiri tidak dihitung pada proses arus kas.', 'Internal transfers are excluded from the cash flow process.')}], ana: [{ic: 'pct', c: P.a, t: L('Kas keluar setara ' + dec(sum(ti) ? sum(to) / sum(ti) * 100 : 0, 2) + '% dari kas masuk setahun.', 'Outflows equal ' + dec(sum(ti) ? sum(to) / sum(ti) * 100 : 0, 2) + '% of full-year inflows.')}]}, meth: L('Mencakup akun Kas, Bank, tunai, dan e-wallet; transfer antar akun sendiri tidak dihitung pada proses arus kas. Angka dalam ' + (u === 1000 ? 'ribuan Rupiah' : 'Rupiah') + '; tanda kurung = negatif.', 'Covers cash, bank and e-wallet accounts; internal transfers excluded from the flow. Amounts in ' + (u === 1000 ? 'thousand Rupiah' : 'Rupiah') + '; parentheses = negative.')};
  }
  function yearlyNR(P, d, M, y) {
    d.pl = L('% KEKAYAAN', '% NET WORTH'); var ms = monthsOf(d.p), f0 = d.f, bs = ms.map(function (m) { return bsAt(m.en, f0); }), open = bsAt(C2.addDays(ms[0].st, -1), f0), as = mergeTree(bs.map(function (b) { return b.aset.groups; })), li = mergeTree(bs.map(function (b) { return b.liabilitas.groups; })),
      ta = bs.map(function (b) { return b.aset.total; }), tl = bs.map(function (b) { return b.liabilitas.total; }), te = bs.map(function (b) { return b.ekuitas.total; }), nw = ta.map(function (v, i) { return v - tl[i]; }),
      u = unitOf(treeVals(as).concat(treeVals(li), ta, tl, te)), f = yFmt(u), mk = yMk(f, true, false, nw[nw.length - 1]), lastB = bs[bs.length - 1];
    var yy = yRender(P, d, M, y, ms, function (lvl) {
      var rows = [yHead(ms, L('AKHIR', 'END'), d.pl)]; rows.push(sec(L('ASET', 'ASSETS'), 'wallet', P.a)); rows = rows.concat(treeRows(capTree(as, 7, 7), lvl, mk)); rows.push(mk('tot', '', L('Total aset', 'Total assets'), ta, IN));
      rows.push(sec(L('LIABILITAS', 'LIABILITIES'), 'card', OUT)); rows = rows.concat(treeRows(capTree(li, 5, 4), lvl, mk)); if (!li.length) rows.push(mk('gi', '', L('Tidak ada liabilitas', 'No liabilities'), ms.map(z0))); rows.push(mk('tot', '', L('Total liabilitas', 'Total liabilities'), tl, OUT));
      rows.push(sec(L('EKUITAS', 'EQUITY'), 'gem', '#7a5aa8')); rows.push(mk('gi', '', L('Saldo awal ekuitas', 'Opening equity'), bs.map(function (b) { return b.ekuitas.saldoAwal || 0; }))); rows.push(mk('gi', '', L('Laba (rugi) ditahan', 'Retained earnings'), bs.map(function (b) { return b.ekuitas.laba || 0; })));
      var oth = bs.map(function (b) { return b.ekuitas.total - (b.ekuitas.saldoAwal || 0) - (b.ekuitas.laba || 0); }); if (oth.some(function (v) { return Math.abs(v) >= 1; })) rows.push(mk('gi', '', L('Penyesuaian & lainnya', 'Adjustments & other'), oth));
      rows.push(mk('tot', '', L('Total ekuitas', 'Total equity'), te)); rows.push(mk('grand', '', L('LIABILITAS + EKUITAS', 'LIABILITIES + EQUITY'), tl.map(function (v, i) { return v + te[i]; })));
      var rt = ta.map(function (v, i) { return v ? dec(tl[i] / v * 100) + '%' : '0%'; }); rows.push({k: 'sub', c: ['', L('Rasio utang/aset', 'Debt/assets')].concat(rt).concat(['', rt[rt.length - 1]]), col: [MUT, MUT].concat(rt.map(function () { return MUT; })).concat([MUT, INK])}); return rows; });
    var o0 = open.aset.total - open.liabilitas.total, g = nw[nw.length - 1] - o0, bi = nw.indexOf(Math.max.apply(null, nw)), dr = ta[ta.length - 1] ? tl[tl.length - 1] / ta[ta.length - 1] * 100 : 0, ln = [];
    ln.push({ic: 'gem', c: '#7a5aa8', t: L('Kekayaan bersih akhir ' + d.p.lab + ' sebesar ' + rp(nw[nw.length - 1]) + ', ' + (g >= 0 ? 'naik ' : 'turun ') + rp(Math.abs(g)) + ' dari awal tahun (' + rp(o0) + '). Aset ' + rp(ta[ta.length - 1]) + ', liabilitas ' + rp(tl[tl.length - 1]) + '.', 'Net worth at end of ' + d.p.lab + ' ' + rp(nw[nw.length - 1]) + ', ' + (g >= 0 ? 'up ' : 'down ') + rp(Math.abs(g)) + ' from start of year (' + rp(o0) + '). Assets ' + rp(ta[ta.length - 1]) + ', liabilities ' + rp(tl[tl.length - 1]) + '.')});
    ln.push({ic: 'bulb', c: '#b7791f', t: L('Posisi tertinggi pada akhir ' + ms[bi].l + ' (' + rp(nw[bi]) + '). Rasio utang terhadap aset ' + dec(dr) + '%. Aset terbesar: ' + (as[0] ? as[0].n : '—') + '.', 'Peak at end of ' + ms[bi].l + ' (' + rp(nw[bi]) + '). Debt-to-assets ' + dec(dr) + '%. Largest asset: ' + (as[0] ? as[0].n : '—') + '.')});
    return {notes: ln, extra: {cat: [{ic: 'note', c: P.a, t: L('Persentase komposisi dihitung terhadap kekayaan bersih akhir tahun (' + rp(nw[nw.length - 1]) + ').', 'Composition percentages are of year-end net worth (' + rp(nw[nw.length - 1]) + ').')}], ana: [{ic: 'pct', c: P.a, t: L('Liabilitas setara ' + dec(nw[nw.length - 1] ? tl[tl.length - 1] / nw[nw.length - 1] * 100 : 0, 2) + '% dari kekayaan bersih akhir tahun.', 'Liabilities equal ' + dec(nw[nw.length - 1] ? tl[tl.length - 1] / nw[nw.length - 1] * 100 : 0, 2) + '% of year-end net worth.')}]}, meth: L('Posisi akhir tiap bulan; nilai aset mengikuti saldo buku. Angka dalam ' + (u === 1000 ? 'ribuan Rupiah' : 'Rupiah') + '; tanda kurung = negatif.', 'Month-end positions; asset values follow book balances. Amounts in ' + (u === 1000 ? 'thousand Rupiah' : 'Rupiah') + '; parentheses = negative.')};
  }

  /* ================= RAKIT ================= */
  function loadImg(u) { return new Promise(function (ok) { if (!u) return ok(null); var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = u; }); }
  /* TTD per laporan & periode (hanya untuk periode yang sudah berakhir) */
  function pKey(kind, p) { return kind + '|' + p.key; }
  function closedP(p) { return !!p && p.end < C.todayLocal(); }
  function sigRec(kind, p, n) { try { return (X.rc.list('tampilan') || []).filter(function (r) { return r.jenis === 'lapttd' && r.key === pKey(kind, p) && r.nama === n; })[0] || null; } catch (e) { return null; } }
  function repSig(kind, p, n) { var r = closedP(p) ? sigRec(kind, p, n) : null; return r && r.img || ''; }
  function sigSrc(n) { var st = (X.e5pdf && X.e5pdf.sigs) || {}, rc = []; try { rc = X.rc.list('tampilan') || []; } catch (e) {} var f = rc.filter(function (r) { return r.jenis === 'ttd' && r.nama === n && r.img; })[0]; return st[n] || (f && f.img) || ''; }
  function draw(kind, logo, sigs) {
    var d = meta(kind), p = d.p; d.pe = p.end; var land = d.land, w = land ? PH : PW, h = land ? PW : PH, M = land ? 30 : 34; d.M = M;
    var cv = document.createElement('canvas'); cv.width = w * SC; cv.height = h * SC; var c = cv.getContext('2d'); c.scale(SC, SC); c.fillStyle = PAPER; c.fillRect(0, 0, w, h); var P = new Pen(cv, w, h);
    d.pages = [{cv: cv, P: P}]; d.cur = P;
    var y = header(P, d, M, logo); d.bottom = h - 30 - 20 - 22 - 158 - 10;
    var r = (land ? {rl: yearlyRL, ak: yearlyAK, nr: yearlyNR, bd: monthlyBD} : {rl: monthlyRL, ak: monthlyAK, nr: monthlyNR, bd: monthlyBD})[kind](P, d, M, y);
    var methN = P.wrap(r.meth, w - 2 * M, 7.5, 400).length, sw = land ? 300 : 244, nwid = (w - 2 * M - sw - 24) / 2, cat = [r.notes[0]].concat(r.extra.cat), ana = r.notes.slice(1).concat(r.extra.ana);
    var H = Math.max(112, Math.min(158, Math.max(noteNeed(P, nwid, cat), noteNeed(P, nwid, ana)))), ml = P.wrap(r.meth, w - 2 * M, 7.5, 400), sy = (d.endY || 0) + 14;
    if (sy + H + ml.length * 10 + 16 > h - 46) { var np = newPage(d); sy = np.y; }
    var PL = d.cur;
    noteCard(PL, M, sy, nwid, H, cat, L('CATATAN', 'NOTES'), 'note', STY.cat); noteCard(PL, M + nwid + 12, sy, nwid, H, ana, L('ANALISIS', 'ANALYSIS'), 'bulb', STY.ana); sigCard(PL, d, sigs, w - M - sw, sy, sw, H);
    ml.forEach(function (q, k) { PL.t(q, M, sy + H + 14 + k * 10, {size: 7.5, w: 400, color: MUT}); });
    d.pages.forEach(function (pg, i) { footer(pg.P, M, d, '', i + 1, d.pages.length); });
    return {cv: d.pages[0].cv, cvs: d.pages.map(function (pg) { return pg.cv; }), d: d};
  }
  function make(kind, o) {
    return (X.nota.fonts ? X.nota.fonts() : Promise.resolve()).then(function () { var us = users(); var pp = M42.per(o || 0); var own0 = M42.own(), lg = own0 && own0.pemilik ? [own0.pemilik] : us, ph = (X.x42 && X.x42.photoOf) || function () { return ''; }; return Promise.all([Promise.all(lg.map(function (n) { return loadImg(ph(n)).then(function (im) { return {name: n, img: im}; }); }))].concat(us.map(function (n) { return loadImg(repSig(kind, pp, n)); }))).then(function (r) { var sigs = {}; us.forEach(function (n, i) { if (r[i + 1]) sigs[n] = r[i + 1]; }); var so = M42.R.o; M42.R.o = o || 0; try { return draw(kind, r[0], sigs); } finally { M42.R.o = so; } }); });
  }

  /* ---------- PDF ---------- */
  function mkPdf(cvs, title) {
    if (!Array.isArray(cvs)) cvs = [cvs];
    var enc = new TextEncoder(), parts = [], off = 0, xr = [], n = cvs.length;
    function push(a) { parts.push(a); off += a.length; } function str(s2) { push(enc.encode(s2)); } function obj(k, fn2) { xr[k] = off; str(k + ' 0 obj\n'); fn2(); str('endobj\n'); }
    function jpg(cv) { var b = atob(cv.toDataURL('image/jpeg', 0.93).split(',')[1]), a = new Uint8Array(b.length), i2; for (i2 = 0; i2 < b.length; i2++) a[i2] = b.charCodeAt(i2); return a; }
    str('%PDF-1.4\n%âãÏÓ\n'); obj(1, function () { str('<</Type/Catalog/Pages 2 0 R>>\n'); });
    obj(2, function () { str('<</Type/Pages/Kids[' + cvs.map(function (z, i2) { return (4 + 3 * i2) + ' 0 R'; }).join(' ') + ']/Count ' + n + '>>\n'); });
    obj(3, function () { str('<</Title(' + title.replace(/[^A-Za-z0-9 .\-]/g, '') + ')/Producer(Do it)>>\n'); });
    cvs.forEach(function (cv, i2) {
      var land = cv.width > cv.height, pw = land ? 841.89 : 595.28, ph = land ? 595.28 : 841.89, u = jpg(cv), ct = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q', b0 = 4 + 3 * i2;
      obj(b0, function () { str('<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + pw + ' ' + ph + ']/Resources<</XObject<</Im0 ' + (b0 + 2) + ' 0 R>>>>/Contents ' + (b0 + 1) + ' 0 R>>\n'); });
      obj(b0 + 1, function () { str('<</Length ' + ct.length + '>>\nstream\n' + ct + '\nendstream\n'); });
      obj(b0 + 2, function () { str('<</Type/XObject/Subtype/Image/Width ' + cv.width + '/Height ' + cv.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + u.length + '>>\nstream\n'); push(u); str('\nendstream\n'); });
    });
    var tot = 4 + 3 * n, xo = off; str('xref\n0 ' + tot + '\n0000000000 65535 f \n'); for (var i = 1; i < tot; i++) str(('0000000000' + xr[i]).slice(-10) + ' 00000 n \n'); str('trailer\n<</Size ' + tot + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + xo + '\n%%EOF');
    var all = new Uint8Array(off), p0 = 0; parts.forEach(function (a) { all.set(a, p0); p0 += a.length; }); return new Blob([all], {type: 'application/pdf'});
  }
  function fname(d) { return ('Laporan ' + KIND[d.kind] + ' ' + (d.p.y ? 'Tahun ' + d.p.lab : d.p.lab) + (d.scope !== L('Gabungan', 'Combined') ? ' ' + d.scope : '')).replace(/[^A-Za-z0-9 ._-]/g, ''); }
  function dl(blob, f) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast(L('Tersimpan: ', 'Saved: ') + f); }
  function sharePdf(r) { var f = fname(r.d) + '.pdf', blob = mkPdf(r.cvs || r.cv, fname(r.d)), file; try { file = new File([blob], f, {type: 'application/pdf'}); } catch (e) { file = null; } if (file && navigator.canShare && navigator.canShare({files: [file]}) && navigator.share) navigator.share({files: [file], title: f}).catch(function (er) { if (!er || er.name !== 'AbortError') dl(blob, f); }); else dl(blob, f); }

  /* ---------- lembar pratinjau ---------- */
  var LAST = null, CURK = 'rl';
  var CURO = 0;
  function ttdHTML(kind) {
    var p = M42.per(CURO), pe = IC_PEN; if (!closedP(p)) return '<div class="rp7-ttd off"><b>' + L('Tanda tangan', 'Signatures') + '</b><span>' + L('Bisa ditambahkan setelah periode berakhir.', 'Available once the period has ended.') + '</span></div>';
    var us = users(), own = M42.own(), ow = own && own.pemilik ? own.pemilik : S.cfg.user, ls = [[L('Pemilik', 'Owner'), ow], [L('Mengetahui', 'Acknowledged by'), us.filter(function (u) { return u !== ow; })[0] || '']].filter(function (q) { return q[1]; });
    return '<div class="rp7-ttd"><b>' + L('Tanda tangan', 'Signatures') + '</b>' + ls.map(function (q) { var has = !!sigRec(kind, p, q[1]); return '<button class="rp7-tb' + (has ? ' ok' : '') + '" data-xr="ttd" data-n="' + esc(q[1]) + '">' + pe + '<span><small>' + q[0] + '</small>' + esc(q[1]) + '</span><i>' + (has ? L('Sudah', 'Signed') : L('Tambah', 'Add')) + '</i></button>'; }).join('') + '</div>';
  }
  function padHTML(kind, n) {
    var p = M42.per(CURO), r = sigRec(kind, p, n), mine = sigSrc(n), im = r && r.img || mine;
    return '<h3 class="x-sh-t">' + L('Tanda tangan · ', 'Signature · ') + esc(n) + '</h3><div class="x-sh-s">' + L(KIND[kind], KIND_EN[kind]) + ' · ' + esc(p.lab) + '</div>' +
      (im ? '<div class="rp7-sg"><img src="' + esc(im) + '" alt=""></div>' : '<div class="rp7-sg none">' + L('Tanda tangan ' + n + ' belum didaftarkan. Daftarkan di Pengaturan › Tanda tangan saya.', n + "'s signature is not registered. Set it in Settings › My signature.") + '</div>') +
      '<div class="rp7-row">' + (r ? '<button class="x-b2" data-xr="ttddel" data-n="' + esc(n) + '">' + L('Hapus dari laporan', 'Remove from report') + '</button>' : '') + (!r && mine ? '<button class="x-b1" data-xr="ttduse" data-n="' + esc(n) + '">' + L('Pakai tanda tangan ini', 'Use this signature') + '</button>' : '') + '<button class="x-b2" data-xr="prev">' + L('Kembali', 'Back') + '</button></div>';
  }
  function ttdSave(kind, n, img) {
    var p = M42.per(CURO), r = sigRec(kind, p, n), body = {jenis: 'lapttd', key: pKey(kind, p), nama: n, img: img};
    var pr = img ? X.rc.save('tampilan', body, r ? r.id : undefined) : (r ? X.rc.remove(r.id) : Promise.resolve());
    return pr.then(function () { if (X.m42 && X.m42.bust) X.m42.bust(); open(kind, CURO); toast(img ? L('Tanda tangan tersimpan', 'Signature saved') : L('Tanda tangan dihapus', 'Signature removed')); }).catch(function (er) { toast(X.srvErr ? X.srvErr(er) : String(er)); });
  }
  function stitch(r) {
    var cs = r.cvs || [r.cv]; if (cs.length < 2) return cs[0]; var W = cs[0].width, H = cs.reduce(function (a, c) { return a + c.height; }, 0), cv = document.createElement('canvas'), y = 0; cv.width = W; cv.height = H;
    var x = cv.getContext('2d'); cs.forEach(function (c) { x.drawImage(c, 0, y); y += c.height; }); return cv;
  }
  var PD = {drawn: 0, down: 0};
  function pPt(ev, cv) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height]; }
  document.addEventListener('pointerdown', function (ev) { var cv = ev.target; if (!cv || cv.id !== 'rppad') return; ev.preventDefault(); PD.down = 1; PD.drawn = 1; var c = cv.getContext('2d'), p = pPt(ev, cv); c.strokeStyle = '#1c3d7a'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + .1, p[1] + .1); c.stroke(); try { cv.setPointerCapture(ev.pointerId); } catch (e) {} });
  document.addEventListener('pointermove', function (ev) { var cv = ev.target; if (!PD.down || !cv || cv.id !== 'rppad') return; var c = cv.getContext('2d'), p = pPt(ev, cv); c.lineTo(p[0], p[1]); c.stroke(); });
  document.addEventListener('pointerup', function () { PD.down = 0; });
  function sheetHTML(url, kind, np) {
    var land = M42.R.m === 'tahun', urls = Array.isArray(url) ? url : (url ? [url] : []); np = np || urls.length || 1;
    return '<h3 class="x-sh-t">' + L('Laporan ', 'Report · ') + L(KIND[kind], KIND_EN[kind]) + '</h3><div class="x-sh-s">' + (land ? L('Tahunan · A4 landscape · ' + np + ' halaman', 'Annual · A4 landscape · ' + np + ' page(s)') : L('Bulanan · A4 portrait · ' + np + ' halaman', 'Monthly · A4 portrait · ' + np + ' page(s)')) + '</div>' +
      '<div class="rp5-pv' + (land ? ' land' : '') + (urls.length > 1 ? ' multi' : '') + '">' + (urls.length ? urls.map(function (u2) { return '<img src="' + u2 + '" alt="">'; }).join('') : '<div class="rp5-ld">' + L('Menyiapkan laporan…', 'Preparing report…') + '</div>') + '</div>' +
      ttdHTML(kind) +
      Z.foot('<button class="x-b2" data-xr="png"' + (url ? '' : ' disabled') + '>PNG</button>', '<button class="x-b1" data-xr="pdf"' + (url ? '' : ' disabled') + '>PDF</button>');
  }
  function open(kind, o) {
    CURK = kind || CURK; CURO = o || 0; LAST = null; Z.sheet('rp5', sheetHTML('', CURK));
    make(CURK, o).then(function (r) { LAST = r; Z.resheet(sheetHTML((r.cvs || [r.cv]).map(function (c2) { return c2.toDataURL('image/jpeg', 0.72); }), CURK)); }).catch(function (e) { toast(L('Gagal membuat laporan: ', 'Report failed: ') + (e && e.message || e)); });
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-xr]'); if (!el) return; var k = el.dataset.xr; if (!/^(prev|png|pdf|ttd|ttdclr|ttdsave|ttduse|ttddel)$/.test(k)) return; e.stopPropagation(); e.preventDefault();
    var nm = el.dataset.n;
    if (k === 'ttd') { if (!sigRec(CURK, M42.per(CURO), nm) && sigSrc(nm)) return ttdSave(CURK, nm, sigSrc(nm)); return Z.resheet(padHTML(CURK, nm)); }
    if (k === 'ttdclr') { var cv = document.getElementById('rppad'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); PD.drawn = 0; return; }
    if (k === 'ttdsave') { var cv2 = document.getElementById('rppad'); if (!cv2 || !PD.drawn) return toast(L('Gambar tanda tangan dulu', 'Draw the signature first')); return ttdSave(CURK, nm, cv2.toDataURL('image/png')); }
    if (k === 'ttduse') return ttdSave(CURK, nm, sigSrc(nm));
    if (k === 'ttddel') return ttdSave(CURK, nm, '');
    if (k === 'prev') return open(el.dataset.v || CURK, CURO);
    if (!LAST) return; if (k === 'png') X.nota.share(stitch(LAST), fname(LAST.d), L('Laporan keuangan', 'Financial report')); else sharePdf(LAST);
  }, true);
  var IC_PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>';
  function pend(kind, o) { var p = M42.per(o || 0); return closedP(p) ? users().filter(function (n) { return !sigRec(kind, p, n); }).length : 0; }
  X.lap5 = {pend: pend, make: make, open: open, mkPdf: mkPdf, KIND: KIND};
})();
