if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['n534'] = '5.9.6';
/* Do it v5.4.4 - Laporan event A4 (PDF) dan itinerary bertema e-ticket / boarding pass, warna mengikuti tiket event.
   Digambar di canvas (Poppins/Courier), lalu dirakit menjadi PDF tanpa pustaka luar. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.e5 || !X.x42) return;
  var C = X.C, L = X.x42.L, toast = X.toast || function () {};
  var W = 794, H = 1123, M = 38, SC = 2, CW = W - 2 * M, SANS = 'Poppins, "Plus Jakarta Sans", system-ui, sans-serif', MONO = '"Courier New", ui-monospace, Menlo, monospace';
  var OC = ['#2f6f9f', '#a65f3a', '#6b5b95', '#2f7a58'], INK = '#1f2b3a', MUT = '#7b8494', LINE = '#e4ddd2', PAPER = '#fffdf9', RED = '#b5452f', GRN = '#2f7a58';
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function rp(n) { return 'Rp ' + C.fmtNum(Math.round(n)); }
  function fds(s) { if (!s) return '-'; var p = s.split('-'); return +p[2] + ' ' + MS[+p[1] - 1] + ' ' + p[0]; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')'; }
  function alpha(h, a) { var x = hex(h); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; }
  function hsh(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return Math.abs(h); }

  function Doc(d) { this.d = d; this.col = d.tc || OC[d.oc % OC.length]; this.pages = []; this.inAg = false; this.page(true); }
  Doc.prototype.page = function (first) {
    var cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC; var c = cv.getContext('2d'); c.scale(SC, SC); c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    this.cv = cv; this.c = c; this.pages.push(cv);
    if (!first) {
      c.fillStyle = this.col; c.fillRect(0, 0, W, 30); this.t(this.d.nama.toUpperCase(), M, 19.5, {size: 9, w: 700, color: '#fff', sp: 1}); this.t(this.lab || L('LAPORAN KEUANGAN EVENT', 'EVENT FINANCIAL REPORT'), W - M, 19.5, {size: 8, w: 500, color: 'rgba(255,255,255,.8)', align: 'right', sp: 1.2});
      this.y = 54; if (this.inAg) this.thead();
    }
  };
  Doc.prototype.t = function (s, x, y, o) {
    o = o || {}; var c = this.c; c.font = (o.w || 400) + ' ' + (o.size || 10) + 'px ' + (o.mono ? MONO : SANS); c.fillStyle = o.color || INK; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    if (o.sp) { try { c.letterSpacing = o.sp + 'px'; } catch (e) {} } else { try { c.letterSpacing = '0px'; } catch (e) {} }
    if (o.max) { var t = String(s); while (c.measureText(t).width > o.max && t.length > 1) t = t.slice(0, -1); if (t !== String(s)) t = t.slice(0, -1) + '…'; s = t; }
    c.fillText(String(s), x, y); try { c.letterSpacing = '0px'; } catch (e) {}
  };
  Doc.prototype.wd = function (s, size, w, mono) { this.c.font = (w || 400) + ' ' + size + 'px ' + (mono ? MONO : SANS); return this.c.measureText(String(s)).width; };
  Doc.prototype.wrap = function (s, max, size, w) {
    var words = String(s || '').split(/\s+/), lines = [], cur = '', self = this; words.forEach(function (wd) { var tt = cur ? cur + ' ' + wd : wd; if (self.wd(tt, size, w) > max && cur) { lines.push(cur); cur = wd; } else cur = tt; }); if (cur) lines.push(cur); return lines.length ? lines : [''];
  };
  Doc.prototype.rr = function (x, y, w, h, r, fill, stroke, lw) {
    var c = this.c; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  };
  Doc.prototype.ln = function (x1, y1, x2, y2, col, dash, lw) { var c = this.c; c.beginPath(); c.setLineDash(dash || []); c.strokeStyle = col || LINE; c.lineWidth = lw || 1; c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); };
  Doc.prototype.dot = function (x, y, r, col) { var c = this.c; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); };
  Doc.prototype.need = function (h) { if (this.y + h > H - 54) this.page(false); };
  Doc.prototype.av = function (x, y, r, name, idx) { var im = this.avm && this.avm[name]; if (im) { var c = this.c; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); var sc = Math.max(2 * r / im.width, 2 * r / im.height); c.drawImage(im, x - im.width * sc / 2, y - im.height * sc / 2, im.width * sc, im.height * sc); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 1.2; c.strokeStyle = '#fff'; c.stroke(); return; } this.dot(x, y, r, OC[idx % OC.length]); this.t(String(name).slice(0, 2).toUpperCase(), x, y + r * 0.36, {size: r * 0.95, w: 700, color: '#fff', align: 'center'}); };
  Doc.prototype.sec = function (title, right) {
    this.need(40); this.y += 8; this.t(title, M, this.y + 10, {size: 10.5, w: 700, color: this.col, sp: 1.3}); if (right) this.t(right, W - M, this.y + 10, {size: 8.5, color: MUT, align: 'right'}); this.ln(M, this.y + 17, W - M, this.y + 17, this.col, null, 1.4); this.y += 28;
  };

  /* ---------- kepala ---------- */

  /* ---------- ringkasan: 4 kartu ---------- */
  function sh(n) { n = Math.round(n); var a = Math.abs(n); if (a >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + 'jt'; if (a >= 1e3) return Math.round(n / 1e3) + 'rb'; return String(n); }
  function addD(s, n) { var t = new Date(s + 'T00:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  Doc.prototype.link = function (x, y, w, h, u) { (this.links = this.links || []).push({p: this.pages.length - 1, x: x, y: y, w: w, h: h, u: u}); };
  Doc.prototype.card = function (x, y, w, h, title) { this.rr(x, y, w, h, 10, '#fff', LINE, 1); this.t(title, x + 14, y + 20, {size: 7.5, w: 700, color: this.col, sp: 1.3}); };

  /* ---------- tabel agenda ---------- */
  var E = [M, M + 38, M + 180, M + 244, M + 308, M + 366, M + 486, W - M], TL = '#e7e0d2';
  Doc.prototype.thead = function () {
    var self = this, hs = [L('JAM', 'TIME'), L('AGENDA', 'AGENDA'), L('PAGU', 'BUDGET'), L('REALISASI', 'ACTUAL'), L('SELISIH', 'VARIANCE'), 'CHECKLIST', L('KETERANGAN & REVIEW', 'NOTES & REVIEW')], y = this.y;
    this.c.fillStyle = alpha(this.col, .12); this.c.fillRect(M, y, CW, 20); this.c.strokeStyle = TL; this.c.lineWidth = 1; this.c.strokeRect(M + .5, y + .5, CW - 1, 20);
    hs.forEach(function (h, i) { var al = i >= 2 && i <= 4 ? 'right' : 'left'; self.t(h, al === 'right' ? E[i + 1] - 5 : E[i] + 6, y + 13.5, {size: 6.8, w: 700, color: self.col, sp: .7, align: al}); if (i) self.ln(E[i], y, E[i], y + 20, TL); });
    this.y += 20;
  };
  Doc.prototype.vl = function (y, h) { for (var i = 0; i < E.length; i++) this.ln(E[i], y, E[i], y + h, TL); this.ln(M, y + h, W - M, y + h, TL); };
  function vs(pre, plan, act, off) {
    if (pre) return [plan ? rp(plan) : '—', '—', '—', INK, INK];
    var df = (act || 0) - (plan || 0); return [plan ? rp(plan) : '—', act != null ? rp(act) : '—', (!plan && !act) || (plan == null && !off) || (df === 0 && !off) ? '—' : (df > 0 ? '+' : df < 0 ? '−' : '') + rp(Math.abs(df)), off || df > 0 ? RED : df < 0 ? GRN : MUT, off || (plan && act > plan * 1.001) ? RED : INK];
  }
  Doc.prototype.stars = function (x, y, r, size, col) { var i, st = ''; for (i = 0; i < 5; i++) st += i < Math.round(r) ? '★' : '☆'; this.t(st, x, y, {size: size, color: col || '#d99a1e'}); return this.wd(st, size); };
  Doc.prototype.drow = function (o) {
    var d = this.d, pre = d.pre, self = this, asof = d.asof, soon = addD(asof, 7), NW = E[2] - E[1] - 10;
    var nm = this.wrap(o.n, NW, 8.6, 600), lk = o.lok ? this.wrap(o.lok, NW, 7.3, 400) : [], tg = o.tag ? 1 : 0, ps = o.pos && o.pos.length ? 1 : (o.sub ? 1 : 0);
    var cl = (o.cls || []).map(function (c) { var late = !c.ok && c.d && c.d < asof, near = !c.ok && c.d && c.d >= asof && c.d <= soon, ls = self.wrap(c.n, E[6] - E[5] - 24, 7.3, c.ok ? 400 : 500); return {c: c, ls: ls, late: late, near: near, h: ls.length * 9 + 10}; });
    var clH = cl.reduce(function (s, x) { return s + x.h; }, 0) + (cl.length ? 3 : 0), rv = o.rv, ket = rv && rv.c ? this.wrap(rv.c, E[7] - E[6] - 12, 7.5, 400) : [], rvH = (rv && rv.r || (!pre && o.rvAble) ? 12 : 0) + ket.length * 9.5 + (ket.length || rv && rv.r ? 6 : 0);
    var h = Math.max(nm.length * 10.8 + lk.length * 9 + tg * 12 + ps * 10 + 9, clH + 4, rvH + 6, 24); this.need(h + 2); var y0 = this.y;
    if (o.t) this.t(o.t, E[0] + 4, y0 + 13, {size: 7.8, w: 600, mono: true, color: this.col});
    nm.forEach(function (s, i) { self.t(s, E[1] + 5, y0 + 12 + i * 10.8, {size: 8.6, w: 600, color: o.ok ? MUT : INK}); });
    var yy = y0 + 12 + (nm.length - 1) * 10.8;
    lk.forEach(function (s, i) { self.t(s, E[1] + 5, yy + 9 + i * 9, {size: 7.3, color: MUT}); }); yy += lk.length * 9;
    if (o.tag) { var tw = this.wd(o.tag, 5.8, 700) + 10; this.rr(E[1] + 5, yy + 3, tw, 10.5, 5, alpha(RED, .13)); this.t(o.tag, E[1] + 10, yy + 10.8, {size: 5.8, w: 700, color: RED, sp: .5}); yy += 12; }
    if (o.pos && o.pos.length) { var x = E[1] + 5; o.pos.forEach(function (p) { if (x > E[2] - 30) return; self.dot(x + 2.3, yy + 6.5, 2.3, p.c); self.t(p.n, x + 7, yy + 9, {size: 7, color: MUT, max: E[2] - x - 12}); x += 11 + self.wd(p.n, 7) + 5; }); } else if (o.sub) self.t(o.sub, E[1] + 5, yy + 9, {size: 7, color: MUT, max: NW});
    if (o.money !== false) { var m = vs(pre, o.plan, o.act, o.off); self.t(m[0], E[3] - 5, y0 + 13, {size: 7.6, mono: true, align: 'right'}); self.t(m[1], E[4] - 5, y0 + 13, {size: 7.6, mono: true, w: 700, align: 'right', color: m[4]}); self.t(m[2], E[5] - 5, y0 + 13, {size: 7.6, mono: true, align: 'right', color: m[3]}); }
    var cy = y0 + 4; cl.forEach(function (q) { self.rr(E[5] + 6, cy + 1.5, 8, 8, 2, q.c.ok ? GRN : null, q.c.ok ? null : (q.late ? RED : MUT), 1); if (q.c.ok) self.t('✓', E[5] + 10, cy + 8, {size: 6.5, w: 700, color: '#fff', align: 'center'});
      q.ls.forEach(function (s, i) { self.t(s, E[5] + 19, cy + 8 + i * 9, {size: 7.3, w: q.c.ok ? 400 : 500, color: q.c.ok ? MUT : INK}); });
      var st = q.c.ok ? '' : (q.late ? L('terlambat ', 'overdue ') : L('tenggat ', 'due ')) + fds(q.c.d).slice(0, -5); if (st) self.t(st + (q.c.pic ? ' · ' + q.c.pic : ''), E[5] + 19, cy + 8 + q.ls.length * 9 - 0.5 + 0, {size: 6.5, w: 600, color: q.late ? RED : q.near ? '#c98512' : MUT}), cy += 0; cy += q.h - (st ? 0 : 3); });
    var ry = y0 + 12; if (rv && rv.r) { this.stars(E[6] + 6, ry, rv.r, 9.5); ry += 11; } else if (!pre && o.rvAble) { this.stars(E[6] + 6, ry, 0, 9.5, '#d8d1c3'); ry += 11; }
    ket.forEach(function (s, i) { self.t(s, E[6] + 6, ry + 0.5 + i * 9.5, {size: 7.5, color: INK}); });
    this.vl(y0, h); this.y = y0 + h;
  };
  Doc.prototype.drowHead = function (title, plan, rec, tint) {
    var d = this.d, pre = d.pre; this.need(70); var y = this.y, h = 21; this.c.fillStyle = alpha(this.col, tint || .08); this.c.fillRect(M, y, CW, h);
    this.t(title, M + 8, y + 14, {size: 8.8, w: 700}); if (plan != null || rec != null) { var m = vs(pre, plan, rec); this.t(m[0], E[3] - 5, y + 14, {size: 7.6, mono: true, w: 700, align: 'right'}); if (!pre) this.t(rec ? rp(rec) : '—', E[4] - 5, y + 14, {size: 7.6, mono: true, w: 700, align: 'right'}); }
    this.vl(y, h); this.y += h;
  };
  Doc.prototype.agenda = function () {
    var d = this.d, self = this, pre = d.pre; this.sec(L('Agenda, biaya & checklist', 'Agenda, costs & checklist'), d.days.length + L(' hari', ' days')); this.thead(); this.inAg = true;
    var ids = {}; d.days.forEach(function (dy) { dy.rows.forEach(function (r) { if (r.id) ids[r.id] = 1; }); });
    var loose = d.cl.filter(function (c) { return !c.ak || !ids[c.ak]; }), pre0 = loose.filter(function (c) { return !c.d || c.d < d.mulai; }), post = loose.filter(function (c) { return c.d && c.d > d.selesai; });
    var flat = function (p) { return p.plan != null ? {n: p.n, sub: p.g, plan: p.plan, act: p.act, pos: [{n: p.g, c: p.c}]} : {t: p.t || '', n: p.name, sub: p.pos || '', tag: p.pos ? '' : L('DI LUAR RENCANA', 'OFF-PLAN'), plan: null, act: p.amt, off: !p.pos}; };
    var tot = function (l) { return l.reduce(function (s, x) { return s + (x.plan != null ? x.plan : 0); }, 0); }, tact = function (l) { return l.reduce(function (s, x) { return s + (x.plan != null ? (x.act || 0) : x.amt); }, 0); };
    if (pre0.length || d.before.length) { this.drowHead(L('PERSIAPAN SEBELUM HARI H', 'BEFORE THE EVENT'), tot(d.before) || null, d.before.length ? tact(d.before) : null, .06); if (pre0.length) this.drow({n: L('Persiapan umum', 'General preparation'), cls: pre0, money: false}); d.before.forEach(function (p) { self.drow(flat(p)); }); }
    d.days.forEach(function (dy) {
      self.drowHead(L('HARI ', 'DAY ') + dy.k + '  ·  ' + dy.label + (dy.today ? L('  ·  HARI INI', '  ·  TODAY') : ''), dy.plan || null, dy.rec || null);
      var items = [], seen = {}, past = dy.d <= d.asof;
      dy.rows.forEach(function (r) { var ps = r.pos || [], act = ps.reduce(function (s, p) { return s + (p.act || 0); }, 0), plan = ps.reduce(function (s, p) { return s + (p.plan || 0); }, 0); ps.forEach(function (p) { seen[p.n] = 1; }); items.push({t: r.t || '', n: r.n, lok: r.l || '', pos: ps, tag: r.xp ? L('DI LUAR RENCANA', 'OFF-PLAN') : '', off: !!r.xp, act: ps.length || r.xp ? r.act : null, plan: plan || null, cls: r.cl, rv: r.rv, rvAble: past, k: r.t || '99'}); });
      if (!pre) dy.tx.forEach(function (x) { if (x.noag) items.push({t: x.t, n: x.name, lok: L('oleh ', 'by ') + x.who, tag: L('TANPA AGENDA', 'NO AGENDA'), act: x.amt, plan: null, off: true, rv: x.rv, rvAble: true, k: x.t}); });
      var lc = loose.filter(function (c) { return c.d === dy.d; }); if (lc.length) items.push({n: L('Persiapan', 'Preparation'), cls: lc, money: false, k: '98'});
      items.sort(function (a, b) { return String(a.k).localeCompare(String(b.k)); });
      if (!items.length) self.drow({n: L('Belum ada kegiatan', 'Nothing scheduled'), money: false});
      items.forEach(function (it) { self.drow(it); });
      if (dy.note) self.drow({n: L('Catatan hari ini: ', 'Day note: ') + dy.note, money: false, ok: true});
    });
    if (d.un.length) { this.drowHead(L('SEPANJANG EVENT', 'WHOLE EVENT'), tot(d.un) || null, tact(d.un), .06); d.un.forEach(function (p) { self.drow(flat(p)); }); }
    if (post.length || d.after.length) { this.drowHead(L('SETELAH EVENT', 'AFTER THE EVENT'), tot(d.after) || null, d.after.length ? tact(d.after) : null, .06); if (post.length) this.drow({n: L('Tindak lanjut', 'Follow-up'), cls: post, money: false}); d.after.forEach(function (p) { self.drow(flat(p)); }); }
    this.inAg = false;
  };

  /* ---------- review + nota pengesahan ---------- */
  Doc.prototype.tail = function (only) {
    var d = this.d, self = this, pre = d.pre, sg = this.sigs || {};
    if (!only) {
    var rvd = d.rv || {}, ph = (d.fo || []).length;
    this.sec(L('REVIEW KESELURUHAN', 'OVERALL REVIEW'), rvd.n ? L('rata-rata ', 'average ') + rvd.r.toFixed(1).replace('.', ',') + L(' dari ', ' of ') + rvd.n + L(' review agenda', ' agenda reviews') : ''); this.need(60);
    var sw0 = this.stars(M, this.y + 14, rvd.r || 0, 17, rvd.r ? '#d99a1e' : '#cfc7b8'); if (rvd.r) this.t(rvd.r.toFixed(1).replace('.', ','), M + sw0 + 8, this.y + 14, {size: 13, w: 700, color: '#d99a1e'});
    var txt = rvd.c; if (txt) { var tl = this.wrap(txt, CW - 150, 9.5, 400); tl.forEach(function (s, k) { self.t(s, M + 140, self.y + 12 + k * 13, {size: 9.5}); }); this.y += Math.max(30, tl.length * 13 + 8); }
    else { this.t(pre ? L('Diisi setelah event selesai', 'Filled in after the event') : L('Belum ada review keseluruhan', 'No overall review yet'), M + 140, this.y + 12, {size: 9, color: MUT}); this.ln(M + 140, this.y + 28, W - M, this.y + 28, LINE, [2, 3]); this.ln(M + 140, this.y + 44, W - M, this.y + 44, LINE, [2, 3]); this.y += 52; }
    if (ph) { this.need(120); this.t(L('FOTO', 'PHOTOS'), M, this.y + 10, {size: 7, w: 700, color: MUT, sp: 1.2}); this.y += 16; var pw = (CW - 16) / 3, phh = 104, rows = Math.ceil(ph / 3), k0;
      this.need(rows * (phh + 8) + 4);
      for (k0 = 0; k0 < ph; k0++) { var im = this.phs && this.phs[k0], px = M + (k0 % 3) * (pw + 8), py = this.y + Math.floor(k0 / 3) * (phh + 8); this.rr(px, py, pw, phh, 6, '#eee7da');
        if (im) { this.c.save(); this.c.beginPath(); this.c.moveTo(px + 6, py); this.c.arcTo(px + pw, py, px + pw, py + phh, 6); this.c.arcTo(px + pw, py + phh, px, py + phh, 6); this.c.arcTo(px, py + phh, px, py, 6); this.c.arcTo(px, py, px + pw, py, 6); this.c.closePath(); this.c.clip(); var sc = Math.max(pw / im.width, phh / im.height), dw = im.width * sc, dh = im.height * sc; this.c.drawImage(im, px + (pw - dw) / 2, py + (phh - dh) / 2, dw, dh); this.c.restore(); } }
      this.y += rows * (phh + 8); }
    }
    /* nota pengesahan selebar kertas */
    var H0 = 232; this.need(H0 + 20); this.y += only ? 0 : 12; var y0 = this.y, bx = M, bw = CW, ap = d.ok2, U = pre ? 0 : d.Uu;
    this.rr(bx, y0, bw, H0, 6, '#fbf6ea', '#e0d3b8', 1);
    this.t(L('NOTA PENGESAHAN', 'APPROVAL RECEIPT'), bx + bw / 2, y0 + 24, {size: 11, w: 700, align: 'center', sp: 3, mono: true}); this.t(d.nama + '  ·  ' + d.range, bx + bw / 2, y0 + 38, {size: 8, mono: true, color: MUT, align: 'center'});
    this.ln(bx + 16, y0 + 48, bx + bw - 16, y0 + 48, MUT, [3, 3]);
    var cols = [[L('PAGU RENCANA', 'BUDGET'), rp(d.T), INK], [L('REALISASI', 'ACTUAL'), rp(U), INK], [L('DI LUAR RENCANA', 'OFF-PLAN'), d.off ? rp(d.offAmt) : '—', INK], [U > d.T ? L('LEBIH', 'OVER') : L('SISA', 'LEFT'), rp(Math.abs(d.T - U)), U > d.T ? RED : GRN]], cw = (bw - 32) / 4;
    cols.forEach(function (c, k) { var x = bx + 16 + k * cw; self.t(c[0], x, y0 + 68, {size: 7, w: 600, mono: true, color: MUT, sp: 1}); self.t(c[1], x, y0 + 86, {size: k === 3 ? 12 : 10.5, w: 700, mono: true, color: c[2]}); });
    this.ln(bx + 16, y0 + 100, bx + bw - 16, y0 + 100, MUT, [3, 3]);
    var sw = (bw - 32 - 60) / 2, sy = y0 + 112, sig = [[L('Dibuat & diketahui oleh', 'Prepared & acknowledged by'), d.own, d.okc ? fds(d.okc) : ''], [L('Disetujui oleh', 'Approved by'), ap ? ap.oleh : (d.who.filter(function (n) { return n !== d.own; })[0] || ''), ap ? fds(ap.tgl) : '']];
    sig.forEach(function (b, k) { var x0 = bx + 16 + k * (sw + 60); self.t(b[0].toUpperCase(), x0, sy + 8, {size: 7, w: 600, color: MUT, sp: 1, mono: true});
      var im = sg[b[1]]; if (im && (k === 0 ? d.okc : ap)) { var ih = 46, iw = Math.min(sw - 20, im.width * ih / im.height); self.c.drawImage(im, x0 + 8, sy + 14, iw, ih); }
      self.ln(x0, sy + 64, x0 + sw, sy + 64, INK, null, .8); if (b[1]) self.t(b[1], x0, sy + 77, {size: 10, w: 700, max: sw}); if (b[1] && (k === 0 ? d.okc : ap)) self.t(b[2], x0 + sw, sy + 77, {size: 7.5, mono: true, color: MUT, align: 'right'}); else if (k) self.t(L('menunggu tanda tangan', 'awaiting signature'), x0 + sw, sy + 77, {size: 7.5, mono: true, color: MUT, align: 'right'}); });
    var code = 'EVT-' + String(hsh(d.id + d.asof)).slice(0, 8), h0 = hsh(code), x = bx + bw / 2 - 70, i2 = 0; this.c.fillStyle = INK;
    while (x < bx + bw / 2 + 70) { var w2 = 1 + ((h0 >> (i2 % 24)) & 3) % 3; this.c.fillRect(x, y0 + 202, w2, 14); x += w2 + 1 + ((h0 >> ((i2 + 5) % 24)) & 1) * 2; i2++; }
    this.t(code, bx + bw / 2, y0 + 227, {size: 7, mono: true, color: MUT, align: 'center', sp: 2});
    this.y = y0 + H0 + 8;
  };
  Doc.prototype.footers = function () {
    var N = this.pages.length, self = this, d = this.d; this.pages.forEach(function (cv, i) { self.c = cv.getContext('2d'); self.ln(M, H - 38, W - M, H - 38, LINE); self.t(L('Dibuat dengan Do it  ·  dicetak ', 'Made with Do it  ·  printed ') + fds(d.asof), M, H - 22, {size: 8, color: MUT}); self.t(L('Halaman ', 'Page ') + (i + 1) + ' / ' + N, W - M, H - 22, {size: 8, color: MUT, align: 'right'}); });
  };

  /* ---------- v5.4.4: tema e-ticket / boarding pass ---------- */
  var TKF = '#fbf4e6', PERF = '#cdbf9f';
  Doc.prototype.sec = function (title, right) {
    this.need(58); this.y += 10; this.no = (this.no || 0) + 1; var y = this.y, col = this.col, no = ('0' + this.no).slice(-2);
    this.ln(M + 8, y, W - M - 8, y, PERF, [6, 4], 1.2); this.dot(M, y, 5, PERF); this.dot(W - M, y, 5, PERF);
    this.rr(M, y + 13, 32, 21, 5, col); this.t(no, M + 16, y + 28, {size: 10, w: 700, mono: true, color: '#fff', align: 'center'});
    this.t(String(title).toUpperCase(), M + 42, y + 28.5, {size: 11, w: 700, color: INK, sp: 1.8});
    if (right) this.t(right, W - M, y + 28, {size: 8.5, color: MUT, align: 'right', mono: true});
    this.y = y + 48;
  };
  Doc.prototype.bars = function (x, y, w, h) { var h0 = hsh(this.d.id || this.d.nama), xx = x, i = 0; this.c.fillStyle = INK; while (xx < x + w - 3) { var w2 = 1 + ((h0 >> (i % 24)) & 3) % 3; this.c.fillRect(xx, y, w2, h); xx += w2 + 1 + ((h0 >> ((i + 5) % 24)) & 1) * 2; i++; } };
  Doc.prototype.ticket = function (kind) {
    var d = this.d, c = this.c, col = this.col, x = M, y = 30, w = CW, h = 268, sw = 172, mw = w - sw, ph = 122, self = this, it = kind === 'itin';
    c.save(); c.shadowColor = 'rgba(70,50,20,.16)'; c.shadowBlur = 16; c.shadowOffsetY = 5; this.rr(x, y, w, h, 16, TKF); c.restore(); this.rr(x, y, w, h, 16, null, '#e4d6b8', 1);
    c.save(); this.rr(x, y, w, h, 16); c.clip();
    var im = this.cov; if (im) { var sc = Math.max(mw / im.width, ph / im.height), dw = im.width * sc, dh = im.height * sc; c.save(); c.beginPath(); c.rect(x, y, mw, ph); c.clip(); c.drawImage(im, x + (mw - dw) / 2, y + (ph - dh) / 2, dw, dh); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y, mw, ph); c.restore(); }
    else { var g = c.createLinearGradient(x, y, x + mw, y + ph); g.addColorStop(0, col); g.addColorStop(1, mix(col, '#000000', .45)); c.fillStyle = g; c.fillRect(x, y, mw, ph); c.fillStyle = 'rgba(255,255,255,.09)'; c.beginPath(); c.arc(x + mw - 70, y + 10, 90, 0, 7); c.fill(); }
    var gg = c.createLinearGradient(0, y, 0, y + ph); gg.addColorStop(0, 'rgba(0,0,0,.5)'); gg.addColorStop(.45, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x, y, mw, ph);
    c.fillStyle = col; c.fillRect(x + mw, y, sw, 12); c.restore();
    var lab = it ? 'ITINERARY' : L('LAPORAN EVENT', 'EVENT REPORT'), lw = this.wd(lab, 8, 700) + 24; this.rr(x + 16, y + 14, lw + 2, 20, 10, 'rgba(255,255,255,.94)'); this.t(lab, x + 17 + lw / 2 + 1, y + 27.5, {size: 8, w: 700, color: col, align: 'center', sp: 1.4});
    this.t(L('E-TIKET · ', 'E-TICKET · ') + String(d.id || '').slice(-6).toUpperCase(), x + mw - 16, y + 27.5, {size: 7.5, mono: true, color: 'rgba(255,255,255,.9)', align: 'right', sp: 1});
    var py = y + ph; this.t(d.nama, x + 20, py + 34, {size: 21, w: 700, max: mw - 40});
    var f = [[L('MULAI', 'FROM'), fds(d.mulai)], [L('SELESAI', 'TO'), fds(d.selesai)], [L('LOKASI', 'PLACE'), d.lokasi || d.lok || '—'], [L('DURASI', 'LENGTH'), d.n + L(' hari', ' days')]], fx = [x + 20, x + 150, x + 280, x + mw - 90];
    f.forEach(function (q, k) { self.t(q[0], fx[k], py + 60, {size: 7, w: 700, color: MUT, sp: 1.4, mono: true}); self.t(q[1], fx[k], py + 77, {size: 11.5, w: 700, max: (fx[k + 1] || x + mw - 14) - fx[k] - 12}); });
    this.t('→', x + 128, py + 77, {size: 13, w: 700, color: col});
    this.ln(x + 20, py + 92, x + mw - 20, py + 92, '#e4d6b8', [2, 3]);
    var ppl = d.who || d.ppl || []; this.t(L('PESERTA', 'PEOPLE'), x + 20, py + 112, {size: 7, w: 700, color: MUT, sp: 1.4, mono: true});
    ppl.slice(0, 6).forEach(function (n, k) { self.av(x + 30 + k * 22, py + 131, 9.5, n, k); }); this.t(ppl.join(', '), x + 30 + Math.min(6, ppl.length) * 22 + 2, py + 135, {size: 9.5, w: 600, max: mw - 70 - Math.min(6, ppl.length) * 22});
    if (!it && d.src) { this.t(L('SUMBER DANA', 'FUNDS'), x + mw - 20, py + 112, {size: 7, w: 700, color: MUT, sp: 1.4, mono: true, align: 'right'}); }
    /* sobekan */
    var sx = x + mw; this.ln(sx, y + 16, sx, y + h - 16, PERF, [5, 4], 1.4); c.fillStyle = PAPER; [y, y + h].forEach(function (yy) { c.beginPath(); c.arc(sx, yy, 11, 0, 7); c.fill(); });
    var cx = sx + sw / 2; this.t(L('STATUS', 'STATUS'), cx, y + 40, {size: 7, w: 700, color: MUT, sp: 2, mono: true, align: 'center'});
    this.t(d.stubT || d.fase || '', cx, y + 72, {size: (d.stubT || '').length > 8 ? 19 : 26, w: 700, color: d.batal ? MUT : col, align: 'center', max: sw - 20});
    if (it) { var nAg = (d.days || []).reduce(function (s, q) { return s + q.rows.length; }, 0); this.t(nAg + L(' agenda', ' items') + ' · ' + d.n + L(' hari', ' days'), cx, y + 92, {size: 8.5, color: MUT, align: 'center'}); this.t(L('tanpa nominal', 'no amounts'), cx, y + 106, {size: 8, color: MUT, align: 'center'}); }
    else { var U = d.pre ? 0 : d.Uu, pct = d.T ? U / d.T : 0; this.t(Math.round(pct * 100) + L('% terpakai', '% used'), cx, y + 92, {size: 9, w: 600, color: pct > 1 ? RED : MUT, align: 'center'}); this.rr(sx + 22, y + 102, sw - 44, 6, 3, '#e8dcc3'); if (U > 0) this.rr(sx + 22, y + 102, Math.max(6, (sw - 44) * Math.min(1, pct)), 6, 3, pct > 1 ? RED : col);
      [[L('PAGU', 'BUDGET'), rp(d.T)], [L('TERPAKAI', 'USED'), rp(U)], [U > d.T ? L('LEBIH', 'OVER') : L('SISA', 'LEFT'), rp(Math.abs(d.T - U))]].forEach(function (q, k) { self.t(q[0], sx + 22, y + 132 + k * 22, {size: 6.8, w: 700, color: MUT, sp: 1, mono: true}); self.t(q[1], sx + sw - 22, y + 132 + k * 22, {size: 9.5, w: 700, mono: true, align: 'right', color: k === 2 ? (U > d.T ? RED : GRN) : INK}); }); }
    this.bars(sx + 22, y + h - 58, sw - 44, 28); this.t(('EVT-' + String(hsh(String(d.id) + d.asof)).slice(0, 8)), cx, y + h - 18, {size: 7, mono: true, color: MUT, align: 'center', sp: 2});
    if (!it && d.src) this.t(d.src, x + mw - 20, py + 129, {size: 9.5, w: 600, align: 'right', max: 160});
    if (d.batal || d.stubT === 'FINAL') { c.save(); c.translate(x + mw - 90, y + ph + 30); c.rotate(-0.16); var st = d.batal ? L('DIBATALKAN', 'CANCELLED') : L('FINAL', 'FINAL'), stc = d.batal ? RED : GRN, sw2 = this.wd(st, 13, 700) + 26; this.rr(-sw2 / 2, -16, sw2, 28, 6, null, alpha(stc, .75), 2); this.t(st, 0, 3, {size: 13, w: 700, color: alpha(stc, .8), align: 'center', sp: 2}); c.restore(); }
    this.t(L('dicetak ', 'printed ') + fds(d.asof), W - M, y + h + 16, {size: 7.5, mono: true, color: MUT, align: 'right'});
    this.y = y + h + 20;
  };
  Doc.prototype.kv3 = function (rows) {
    var self = this, cw = CW / 3; for (var i = 0; i < rows.length; i += 3) { var line = rows.slice(i, i + 3), lay = line.map(function (r) { return self.wrap(r[1], cw - 18, 10.5, 600).slice(0, 2); }), hh = 22 + Math.max.apply(null, lay.map(function (l) { return l.length; })) * 13 + 8; this.need(hh);
      line.forEach(function (r, k) { var x = M + k * cw; self.t(r[0].toUpperCase(), x, self.y + 10, {size: 7, w: 700, color: MUT, sp: 1.3, mono: true}); lay[k].forEach(function (s, j) { self.t(s, x, self.y + 26 + j * 13, {size: 10.5, w: 600}); }); }); this.y += hh; }
  };
  Doc.prototype.info = function () {
    var d = this.d, self = this, nAg = d.days.reduce(function (s, x) { return s + x.rows.length; }, 0); this.sec(L('Informasi event', 'Event info'), d.tag || '');
    this.kv3([[L('Pemilik', 'Owner'), d.own + (d.shared ? L(' · bersama', ' · shared') : L(' · pribadi', ' · personal'))], [L('Peserta', 'People'), d.who.join(', ')], [L('Sumber dana', 'Funds'), d.src || L('Uang bulanan', 'Monthly money')], [L('Kegiatan', 'Activities'), nAg + L(' agenda · ', ' items · ') + d.n + L(' hari', ' days')], [L('Lokasi', 'Place'), d.lokasi || '—'], [L('Jenis', 'Type'), d.jenis || '—']]);
    var lk = d.lnk || []; if (lk.length) { this.need(22 + lk.length * 16); this.t(L('TAUTAN', 'LINKS'), M, this.y + 10, {size: 7, w: 700, color: MUT, sp: 1.3, mono: true}); this.y += 16; lk.forEach(function (l) { var lab = l.l + '  ↗', w0 = self.wd(lab, 9.5, 600); self.t(lab, M, self.y + 10, {size: 9.5, w: 600, color: '#1a5fb4'}); self.t(l.u, M + w0 + 10, self.y + 10, {size: 8, color: MUT, max: CW - w0 - 10}); self.link(M, self.y, CW, 14, l.u); self.y += 16; }); this.y += 6; }
    var items = this.alerts(); this.need(24); this.t(L('INFO TAMBAHAN', 'NOTES & ALERTS'), M, this.y + 10, {size: 7, w: 700, color: MUT, sp: 1.3, mono: true}); this.y += 18;
    items.forEach(function (it) { var ls = self.wrap(it[1], CW - 20, 9.5, 500); self.need(ls.length * 13 + 4); self.dot(M + 4, self.y + 6, 3.2, it[0]); ls.forEach(function (s, k) { self.t(s, M + 14, self.y + 10 + k * 13, {size: 9.5, w: 500, color: it[0] === MUT ? MUT : INK}); }); self.y += ls.length * 13 + 4; });
  };
  Doc.prototype.alerts = function () {
    var d = this.d, pre = d.pre, items = [], soon = addD(d.asof, 7), cl = d.cl.filter(function (c) { return !c.ok && c.d; });
    cl.filter(function (c) { return c.d < d.asof; }).forEach(function (c) { items.push([RED, L('Terlambat: ', 'Overdue: ') + c.n + ' (' + fds(c.d).slice(0, -5) + (c.pic ? ', ' + c.pic : '') + ')']); });
    cl.filter(function (c) { return c.d >= d.asof && c.d <= soon; }).forEach(function (c) { items.push(['#d99a1e', L('Mendekati tenggat: ', 'Due soon: ') + c.n + ' (' + fds(c.d).slice(0, -5) + ')']); });
    if (d.off) items.push([RED, d.off + L(' transaksi di luar rencana · ', ' off-plan transactions · ') + rp(d.offAmt)]);
    d.cats.forEach(function (k) { if (!k.off && !pre && k.plan && k.act > k.plan) items.push([RED, k.g + L(' melebihi pagu ', ' over budget ') + rp(k.act - k.plan)]); });
    if (d.ph === 'run') items.push([d.proj > d.T ? RED : GRN, L('Proyeksi akhir ≈ ', 'Projected ≈ ') + rp(d.proj)]);
    if (d.fn && d.fn.gap > 0 && d.ph !== 'final' && d.ph !== 'close') items.push([RED, L('Dana ', 'Funds ') + (d.src || '') + L(' kurang ', ' short ') + rp(d.fn.gap) + L(' untuk sisa kebutuhan', ' for remaining needs')]);
    if (d.bal) items.push([GRN, d.bal]);
    if (d.cl.length) { var un = d.cl.filter(function (c) { return !c.ok; }).length; items.push([MUT, 'Checklist: ' + (d.cl.length - un) + '/' + d.cl.length + L(' selesai', ' done')]); }
    if (!items.length) items.push([GRN, L('Tidak ada peringatan', 'No warnings')]); return items;
  };
  Doc.prototype.budget = function () {
    var d = this.d, self = this, pre = d.pre, U = pre ? 0 : d.Uu, pct = d.T ? U / d.T : 0, col = this.col; this.sec(L('Keterpakaian anggaran', 'Budget use'), Math.round(pct * 100) + L('% terpakai', '% used'));
    this.need(70); var cw = CW / 3; [[L('TERPAKAI', 'USED'), rp(U), INK], [L('PAGU', 'BUDGET'), rp(d.T), INK], [U > d.T ? L('LEBIH', 'OVER') : L('SISA', 'LEFT'), rp(Math.abs(d.T - U)), U > d.T ? RED : GRN]].forEach(function (q, k) { var x = M + k * cw; self.t(q[0], x, self.y + 10, {size: 7, w: 700, color: MUT, sp: 1.3, mono: true}); self.t(q[1], x, self.y + 30, {size: 15, w: 700, mono: true, color: q[2]}); });
    this.rr(M, this.y + 42, CW, 8, 4, '#ece6db'); if (U > 0) this.rr(M, this.y + 42, Math.max(8, CW * Math.min(1, pct)), 8, 4, pct > 1 ? RED : col);
    if (d.ph === 'run') { var mx = M + CW * Math.min(1, d.dn / d.n); this.ln(mx, this.y + 38, mx, this.y + 54, '#d99a1e', null, 2); this.t(L('hari ke-', 'day ') + d.dn + '/' + d.n, mx, this.y + 66, {size: 7.5, color: '#b07a10', align: 'center'}); }
    this.y += 74;
    d.cats.forEach(function (k) {
      var ps = k.off ? [] : (d.posl || []).filter(function (p) { return p.g === k.g; }), hh = 26 + ps.length * 17 + 6; self.need(hh);
      self.rr(M, self.y, CW, hh - 6, 8, k.off ? alpha(RED, .06) : '#fbf8f2', '#ece3d2', 1); var y0 = self.y + 18;
      self.dot(M + 14, y0 - 3.5, 4, k.c); self.t(k.g, M + 24, y0, {size: 10, w: 700, color: k.off ? RED : INK, max: 170});
      if (k.off) self.t('+' + rp(k.act), W - M - 12, y0, {size: 10, w: 700, mono: true, align: 'right', color: RED});
      else { var p = k.plan ? (pre ? 0 : k.act / k.plan) : 0, bx = M + 210, bw = 150; self.rr(bx, y0 - 7, bw, 6, 3, '#ece6db'); if (p > 0) self.rr(bx, y0 - 7, Math.max(6, bw * Math.min(1, p)), 6, 3, p > 1 ? RED : k.c); self.t(Math.round(p * 100) + '%', bx + bw + 30, y0, {size: 9, w: 700, align: 'right', color: p > 1 ? RED : INK}); self.t(rp(pre ? 0 : k.act) + ' / ' + rp(k.plan), W - M - 12, y0, {size: 9, w: 700, mono: true, align: 'right'}); }
      ps.forEach(function (p, j) { var yy = y0 + 18 + j * 17, ov = !pre && p.plan && p.act > p.plan; self.t('·  ' + p.n + (p.t ? L('  (terjadwal)', '  (scheduled)') : ''), M + 24, yy, {size: 8.8, color: INK, max: 260}); self.t(pre ? '' : rp(p.act), W - M - 140, yy, {size: 8.5, mono: true, align: 'right', color: ov ? RED : INK}); self.t('/ ' + rp(p.plan), W - M - 12, yy, {size: 8.5, mono: true, align: 'right', color: MUT}); });
      self.y += hh;
    });
  };
  Doc.prototype.review = function () {
    var d = this.d, self = this, pre = d.pre, rvd = d.rv || {}, ph = (d.fo || []).length;
    this.sec(L('Review & dokumentasi', 'Review & photos'), rvd.n ? L('rata-rata ', 'average ') + rvd.r.toFixed(1).replace('.', ',') + L(' dari ', ' of ') + rvd.n + L(' review agenda', ' reviews') : ''); this.need(60);
    var sw0 = this.stars(M, this.y + 14, rvd.r || 0, 17, rvd.r ? '#d99a1e' : '#cfc7b8'); if (rvd.r) this.t(rvd.r.toFixed(1).replace('.', ','), M + sw0 + 8, this.y + 14, {size: 13, w: 700, color: '#d99a1e'});
    var txt = rvd.c; if (txt) { var tl = this.wrap(txt, CW - 150, 9.5, 400); tl.forEach(function (s, k) { self.t(s, M + 140, self.y + 12 + k * 13, {size: 9.5}); }); this.y += Math.max(30, tl.length * 13 + 8); }
    else { this.t(pre ? L('Diisi setelah event selesai', 'Filled in after the event') : L('Belum ada review keseluruhan', 'No overall review yet'), M + 140, this.y + 12, {size: 9, color: MUT}); this.y += 30; }
    if (ph) { var pw = (CW - 16) / 3, phh = 120, rows = Math.ceil(ph / 3), k0; this.need(24 + phh + 8); this.t(L('DOKUMENTASI', 'PHOTOS'), M, this.y + 10, {size: 7, w: 700, color: MUT, sp: 1.2, mono: true}); this.y += 18;
      for (k0 = 0; k0 < ph; k0++) { if (k0 % 3 === 0) { this.need(phh + 10); } var im = this.phs && this.phs[k0], px = M + (k0 % 3) * (pw + 8), py = this.y; this.rr(px - 3, py - 3, pw + 6, phh + 6, 6, '#fff', '#e4d6b8', 1); this.rr(px, py, pw, phh, 4, '#eee7da');
        if (im) { this.c.save(); this.rr(px, py, pw, phh, 4); this.c.clip(); var sc = Math.max(pw / im.width, phh / im.height), dw = im.width * sc, dh = im.height * sc; this.c.drawImage(im, px + (pw - dw) / 2, py + (phh - dh) / 2, dw, dh); this.c.restore(); }
        if (k0 % 3 === 2 || k0 === ph - 1) this.y += phh + 12; } }
    else { this.t(L('Belum ada foto dokumentasi', 'No photos yet'), M, this.y + 10, {size: 9, color: MUT}); this.y += 20; }
  };
  Doc.prototype.trans = function () {
    var d = this.d, self = this, l = d.txl || [], col = this.col; this.sec(L('Transaksi', 'Transactions'), l.length + L(' transaksi · ', ' entries · ') + rp(d.Uu));
    var X0 = [M, M + 62, M + 102, M + 300, M + 420, W - M]; this.need(40);
    var head = function () { self.c.fillStyle = alpha(col, .12); self.c.fillRect(M, self.y, CW, 20); [L('TANGGAL', 'DATE'), L('JAM', 'TIME'), 'ITEM', 'POS', L('OLEH', 'BY'), L('JUMLAH', 'AMOUNT')].forEach(function (h, i) { self.t(h, i === 5 ? W - M - 6 : X0[i] + 6, self.y + 13.5, {size: 6.8, w: 700, color: col, sp: .7, align: i === 5 ? 'right' : 'left'}); }); self.y += 20; };
    head(); if (!l.length) { this.t(L('Belum ada transaksi', 'No transactions yet'), M + 6, this.y + 16, {size: 9, color: MUT}); this.y += 26; }
    l.forEach(function (x, i) { if (self.y + 18 > H - 54) { self.page(false); head(); } if (i % 2) { self.c.fillStyle = '#f7f2e8'; self.c.fillRect(M, self.y, CW, 18); }
      var yy = self.y + 12.5; self.t(fds(x.d).slice(0, -5), X0[0] + 6, yy, {size: 8.5}); self.t(x.t, X0[1] + 6, yy, {size: 8.5, mono: true, color: MUT}); self.t(x.name, X0[2] + 6, yy, {size: 8.5, w: 600, max: X0[3] - X0[2] - 12}); self.t(x.off ? L('di luar rencana', 'off-plan') : x.pos, X0[3] + 6, yy, {size: 8, color: x.off ? RED : MUT, max: X0[4] - X0[3] - 12}); self.t(x.who, X0[4] + 6, yy, {size: 8.5, max: 70}); self.t(rp(x.amt), W - M - 6, yy, {size: 8.5, mono: true, w: 600, align: 'right'}); self.y += 18; });
    this.ln(M, this.y, W - M, this.y, INK, null, .8); this.t(L('TOTAL', 'TOTAL'), M + 6, this.y + 15, {size: 8, w: 700, sp: 1}); this.t(rp(d.Uu), W - M - 6, this.y + 15, {size: 10, w: 700, mono: true, align: 'right'}); this.y += 26;
    var bw = d.byWho || []; if (bw.length) { var cw = (CW - 12 * (bw.length - 1)) / bw.length; this.need(70); bw.forEach(function (o, k) { var x = M + k * (cw + 12); self.rr(x, self.y, cw, 48, 8, '#fbf8f2', '#ece3d2', 1); self.av(x + 22, self.y + 24, 11, o.n, k); self.t(o.n, x + 40, self.y + 21, {size: 10, w: 700}); self.t(o.c + L(' transaksi', ' entries') + ' · ' + Math.round(o.pct * 100) + '%', x + 40, self.y + 35, {size: 8, color: MUT}); self.t(rp(o.a), x + cw - 12, self.y + 28, {size: 10.5, w: 700, mono: true, align: 'right'}); }); this.y += 56;
      if (d.bal) { var bl = this.wrap(d.bal, CW - 20, 9, 500); this.need(bl.length * 12 + 8); bl.forEach(function (s, k) { self.t(s, M + 4, self.y + 10 + k * 12, {size: 9, w: 500, color: GRN}); }); this.y += bl.length * 12 + 6; } }
  };
  Doc.prototype.sah = function () { this.sec(L('Pengesahan', 'Approval'), ''); var y = this.y; this.tail(true); };
  /* ---------- rakit PDF ---------- */
  function b64u8(url) { var b = atob(url.split(',')[1]), u = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function mkPdf(pages, title, links) {
    links = links || [];
    var enc = new TextEncoder(), parts = [], off = 0, xr = [], N = pages.length, i;
    function push(u) { parts.push(u); off += u.length; } function str(s) { push(enc.encode(s)); }
    str('%PDF-1.4\n%âãÏÓ\n'); function obj(n, fn) { xr[n] = off; str(n + ' 0 obj\n'); fn(); str('endobj\n'); }
    obj(1, function () { str('<</Type/Catalog/Pages 2 0 R>>\n'); }); var kids = [], base = 4 + 3 * N, an = {}; links.forEach(function (l, j) { (an[l.p] = an[l.p] || []).push(base + j); }); for (i = 0; i < N; i++) kids.push((4 + 3 * i) + ' 0 R');
    obj(2, function () { str('<</Type/Pages/Kids[' + kids.join(' ') + ']/Count ' + N + '>>\n'); }); obj(3, function () { str('<</Title(' + title.replace(/[()\\]/g, '') + ')/Producer(Do it)>>\n'); });
    pages.forEach(function (u, k) { var p = 4 + 3 * k, ct = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
      obj(p, function () { str('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</Im0 ' + (p + 2) + ' 0 R>>>>' + (an[k] ? '/Annots[' + an[k].map(function (n) { return n + ' 0 R'; }).join(' ') + ']' : '') + '/Contents ' + (p + 1) + ' 0 R>>\n'); });
      obj(p + 1, function () { str('<</Length ' + ct.length + '>>\nstream\n' + ct + '\nendstream\n'); });
      obj(p + 2, function () { str('<</Type/XObject/Subtype/Image/Width ' + W * SC + '/Height ' + H * SC + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + u.length + '>>\nstream\n'); push(u); str('\nendstream\n'); }); });
    links.forEach(function (l, j) { var k = 595.28 / W, x1 = l.x * k, x2 = (l.x + l.w) * k, y1 = (H - l.y - l.h) * k, y2 = (H - l.y) * k; obj(base + j, function () { str('<</Type/Annot/Subtype/Link/Rect[' + [x1, y1, x2, y2].map(function (v) { return v.toFixed(2); }).join(' ') + ']/Border[0 0 0]/A<</S/URI/URI(' + l.u.replace(/[^\x20-\x7e]/g, '').replace(/([()\\])/g, '\\$1') + ')>>>>\n'); }); });
    var xo = off, total = base + links.length; str('xref\n0 ' + total + '\n0000000000 65535 f \n'); for (i = 1; i < total; i++) str(('0000000000' + xr[i]).slice(-10) + ' 00000 n \n'); str('trailer\n<</Size ' + total + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + xo + '\n%%EOF');
    var all = new Uint8Array(off), p0 = 0; parts.forEach(function (u) { all.set(u, p0); p0 += u.length; }); return new Blob([all], {type: 'application/pdf'});
  }
  function loadSigs(d) {
    var names = [d.own].concat(d.ap && d.ap.oleh ? [d.ap.oleh] : []), out = {}, st = (X.e5pdf && X.e5pdf.sigs) || {}, rc = [];
    try { rc = X.rc.list('tampilan') || []; } catch (e) {}
    return Promise.all(names.map(function (n) { return new Promise(function (ok) { var src = st[n]; if (!src) { var f = rc.filter(function (r) { return r.jenis === 'ttd' && r.nama === n && r.img; })[0]; src = f && f.img; } if (!src) return ok(); var im = new Image(); im.onload = function () { out[n] = im; ok(); }; im.onerror = ok; im.src = src; }); })).then(function () { return out; });
  }
  function loadAvs(d) { var ns = (d.who || d.ppl || []).slice(0, 6), o = {}; return Promise.all(ns.map(function (n) { var u = ''; try { u = X.foto && X.foto.avImg ? X.foto.avImg(n) : ''; } catch (e) {} return loadImg(u).then(function (im) { if (im) o[n] = im; }); })).then(function () { return o; }); }
  function loadImg(u) { return new Promise(function (ok) { if (!u) return ok(null); var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = u; }); }
  function loadPhotos(d) { return Promise.all((d.fo || []).map(function (u) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = u; }); })); }
  function render(d, o, r) { o = o || {inf: 1, ang: 1, ag: 1, rv: 1, tx: 1, sah: 1}; var doc = new Doc(d); doc.sigs = r[0]; doc.phs = r[1]; doc.cov = r[2]; doc.avm = r[3]; doc.ticket('rep');
    if (o.inf) doc.info(); if (o.ang) doc.budget(); if (o.ag) { doc.need(150); doc.agenda(); } if (o.rv) doc.review(); if (o.tx) doc.trans(); if (o.sah) doc.sah(); doc.footers(); return doc; }
  function build(d, o, asUrls) {
    return (X.nota && X.nota.fonts ? X.nota.fonts() : Promise.resolve()).then(function () {
      return Promise.all([loadSigs(d), loadPhotos(d), loadImg(d.cov), loadAvs(d)]).then(function (r) { var doc = render(d, o, r);
      return asUrls ? doc.pages.map(function (cv) { return cv.toDataURL('image/jpeg', 0.82); }) : mkPdf(doc.pages.map(function (cv) { return b64u8(cv.toDataURL('image/jpeg', 0.9)); }), 'Laporan Event ' + d.nama, doc.links); });
    });
  }
  function share(e, o) {
    if (!e) return; toast(L('Menyiapkan PDF…', 'Preparing PDF…'));
    build(X.e5.pdfData(e), o).then(function (blob) {
      var fn = ('Laporan Event ' + e.nama).replace(/[^A-Za-z0-9 ._-]/g, '') + '.pdf', f; try { f = new File([blob], fn, {type: 'application/pdf'}); } catch (x) { f = null; }
      if (f && navigator.canShare && navigator.canShare({files: [f]}) && navigator.share) navigator.share({files: [f], title: fn}).catch(function (er) { if (!er || er.name !== 'AbortError') dl(blob, fn); }); else dl(blob, fn);
    }).catch(function (er) { toast(L('Gagal membuat PDF: ', 'PDF failed: ') + (er && er.message || er)); });
  }
  function dl(blob, fn) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast(L('PDF diunduh', 'PDF saved')); }

  /* ---------- v5.3.5: itinerary A4 (tanpa nominal) ---------- */
  function itin(d) {
    toast(L('Menyiapkan PDF…', 'Preparing PDF…'));
    return (X.nota && X.nota.fonts ? X.nota.fonts() : Promise.resolve()).then(function () {
      return Promise.all([loadImg(d.cov), loadAvs(d)]).then(function (rr) { var cov = rr[0];
      var doc = new Doc(d), col = doc.col; doc.lab = 'ITINERARY'; doc.cov = cov; doc.avm = rr[1]; doc.ticket('itin');
      if (!d.days.length) { doc.t(L('Agenda belum diisi.', 'No agenda yet.'), M, doc.y + 10, {size: 11, color: MUT}); doc.y += 30; }
      d.days.forEach(function (dy, di) {
        doc.sec(L('Hari ', 'Day ') + (di + 1) + ' · ' + dy.label, dy.rows.length + L(' agenda', ' items'));
        if (!dy.rows.length) { doc.t(L('Bebas / belum ada agenda', 'Free / nothing planned'), M + 4, doc.y + 6, {size: 9.5, color: MUT}); doc.y += 20; }
        dy.rows.forEach(function (r) {
          var nl = doc.wrap(r.n, CW - 200, 12, 600).slice(0, 2), sub = []; if (r.l) sub.push(L('Lokasi: ', 'Place: ') + r.l); if (r.cl && r.cl.length) sub.push(L('Persiapan: ', 'Prep: ') + r.cl.join(', '));
          var sl = sub.length ? doc.wrap(sub.join('   ·   '), CW - 200, 9) : [], hh = Math.max(58, 20 + nl.length * 15 + sl.length * 12 + 8); doc.need(hh + 8);
          var y = doc.y, c = doc.c; doc.rr(M, y, CW, hh, 10, TKF, '#e4d6b8', 1); c.save(); doc.rr(M, y, CW, hh, 10); c.clip(); c.fillStyle = col; c.fillRect(M, y, 86, hh); c.restore();
          doc.t(L('JAM', 'TIME'), M + 43, y + 20, {size: 6.8, w: 700, color: 'rgba(255,255,255,.8)', align: 'center', sp: 1.4, mono: true}); doc.t(r.t || '—', M + 43, y + 40, {size: 15, w: 700, color: '#fff', align: 'center', mono: true});
          nl.forEach(function (s, i) { doc.t(s, M + 102, y + 22 + i * 15, {size: 12, w: 700}); }); sl.forEach(function (s, i) { doc.t(s, M + 102, y + 22 + nl.length * 15 + i * 12, {size: 9, color: MUT}); });
          var sx = W - M - 84; doc.ln(sx, y + 6, sx, y + hh - 6, PERF, [4, 3], 1.2); c.fillStyle = PAPER; [y, y + hh].forEach(function (yy) { c.beginPath(); c.arc(sx, yy, 6, 0, 7); c.fill(); });
          doc.t(L('HARI', 'DAY'), sx + 42, y + 20, {size: 6.8, w: 700, color: MUT, align: 'center', sp: 1.4, mono: true}); doc.t(String(di + 1), sx + 42, y + 42, {size: 17, w: 700, color: col, align: 'center'});
          doc.y += hh + 8;
        });
      });
      if (d.um && d.um.length) { doc.sec(L('Persiapan', 'Preparation'), d.um.length + L(' hal', ' items')); d.um.forEach(function (u) { doc.need(18); doc.rr(M + 2, doc.y + 1, 9, 9, 2, null, MUT, 1); doc.t(u, M + 18, doc.y + 10, {size: 10.5}); doc.y += 18; }); }
      if (d.lnk && d.lnk.length) { doc.sec(L('Tautan', 'Links'), ''); d.lnk.forEach(function (l) { doc.need(20); var w0 = doc.wd(l.l + '  ↗', 10.5, 600); doc.t(l.l + '  ↗', M, doc.y + 10, {size: 10.5, w: 600, color: '#1a5fb4'}); doc.t(l.u, M + w0 + 10, doc.y + 10, {size: 9, color: MUT, max: CW - w0 - 10}); doc.link(M, doc.y - 2, CW, 16, l.u); doc.y += 20; }); }
      doc.pages.forEach(function (cv) { var cc = cv.getContext('2d'); doc.c = cc; doc.ln(M, H - 38, W - M, H - 38, LINE); });
      var N = doc.pages.length; doc.pages.forEach(function (cv, i) { doc.c = cv.getContext('2d'); doc.t(L('Itinerary tanpa nominal  ·  Do it  ·  ', 'Itinerary, no amounts  ·  Do it  ·  ') + fds(d.asof), M, H - 22, {size: 8, color: MUT}); doc.t(L('Halaman ', 'Page ') + (i + 1) + ' / ' + N, W - M, H - 22, {size: 8, color: MUT, align: 'right'}); });
      return mkPdf(doc.pages.map(function (cv) { return b64u8(cv.toDataURL('image/jpeg', 0.9)); }), 'Itinerary ' + d.nama, doc.links); });
    }).then(function (blob) {
      var fn = ('Itinerary ' + d.nama).replace(/[^A-Za-z0-9 ._-]/g, '') + '.pdf', f; try { f = new File([blob], fn, {type: 'application/pdf'}); } catch (x) { f = null; }
      if (d.noShare) return blob;
      if (f && navigator.canShare && navigator.canShare({files: [f]}) && navigator.share) navigator.share({files: [f], title: fn}).catch(function (er) { if (!er || er.name !== 'AbortError') dl(blob, fn); }); else dl(blob, fn);
      return blob;
    }).catch(function (er) { toast(L('Gagal membuat PDF: ', 'PDF failed: ') + (er && er.message || er)); });
  }
  X.e5pdf = {mk: function (cvs, t, l) { return mkPdf(cvs.map(function (cv) { return b64u8(cv.toDataURL('image/jpeg', 0.9)); }), t, l); }, dl: dl, build: build, share: share, itin: itin, pages: function (d, o) { return build(d, o, true); }, sigs: {}};
})();
