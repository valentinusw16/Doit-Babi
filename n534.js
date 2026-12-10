if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['n534'] = '5.3.4';
/* Do it v5.3.4 - Laporan keuangan event A4 (PDF): gaya tiket + sentuhan nota, warna mengikuti pemilik event.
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

  function Doc(d) { this.d = d; this.col = OC[d.oc % OC.length]; this.pages = []; this.inAg = false; this.page(true); }
  Doc.prototype.page = function (first) {
    var cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC; var c = cv.getContext('2d'); c.scale(SC, SC); c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    this.cv = cv; this.c = c; this.pages.push(cv);
    if (!first) {
      c.fillStyle = this.col; c.fillRect(0, 0, W, 30); this.t(this.d.nama.toUpperCase(), M, 19.5, {size: 9, w: 700, color: '#fff', sp: 1}); this.t(L('LAPORAN KEUANGAN EVENT', 'EVENT FINANCIAL REPORT'), W - M, 19.5, {size: 8, w: 500, color: 'rgba(255,255,255,.8)', align: 'right', sp: 1.2});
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
  Doc.prototype.av = function (x, y, r, name, idx) { this.dot(x, y, r, OC[idx % OC.length]); this.t(String(name).slice(0, 2).toUpperCase(), x, y + r * 0.36, {size: r * 0.95, w: 700, color: '#fff', align: 'center'}); };
  Doc.prototype.sec = function (title, right) {
    this.need(40); this.y += 8; this.t(title, M, this.y + 10, {size: 10.5, w: 700, color: this.col, sp: 1.3}); if (right) this.t(right, W - M, this.y + 10, {size: 8.5, color: MUT, align: 'right'}); this.ln(M, this.y + 17, W - M, this.y + 17, this.col, null, 1.4); this.y += 28;
  };

  /* ---------- kepala ---------- */
  Doc.prototype.header = function () {
    var d = this.d, c = this.c, col = this.col, BH = 92, g = c.createLinearGradient(0, 0, W, BH); g.addColorStop(0, col); g.addColorStop(1, mix(col, '#000000', .4));
    c.fillStyle = g; c.fillRect(0, 0, W, BH);
    c.save(); c.beginPath(); c.rect(0, 0, W, BH); c.clip(); c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.arc(W - 60, -10, 130, 0, 7); c.fill(); c.restore();
    this.t(L('LAPORAN KEUANGAN EVENT', 'EVENT FINANCIAL REPORT'), M, 28, {size: 8, w: 600, color: 'rgba(255,255,255,.8)', sp: 2});
    this.t(d.nama, M, 56, {size: 24, w: 700, color: '#fff', max: CW - 190});
    this.t(d.range + '  ·  ' + d.n + L(' hari', ' days'), M, 76, {size: 10, color: 'rgba(255,255,255,.9)'});
    c.save(); c.translate(W - M - 72, 46); c.rotate(-0.1); var sw = Math.max(this.wd(d.fase, 12, 700) + 26, 108); this.rr(-sw / 2, -20, sw, 44, 8, null, 'rgba(255,255,255,.92)', 2);
    this.t(d.fase, 0, 0, {size: 12, w: 700, color: '#fff', align: 'center', sp: 1}); this.t((d.ph === 'run' || d.ph === 'close' ? L('per ', 'as of ') : L('dibuat ', 'made ')) + fds(d.asof), 0, 14, {size: 7.5, color: 'rgba(255,255,255,.9)', align: 'center'}); c.restore();
    c.fillStyle = PAPER; for (var k = 0; k < 2; k++) { c.beginPath(); c.arc(k ? W : 0, BH, 9, 0, 7); c.fill(); }
    this.y = BH + 20;
  };

  /* ---------- ringkasan: 4 kartu ---------- */
  function sh(n) { n = Math.round(n); var a = Math.abs(n); if (a >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + 'jt'; if (a >= 1e3) return Math.round(n / 1e3) + 'rb'; return String(n); }
  function addD(s, n) { var t = new Date(s + 'T00:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  Doc.prototype.link = function (x, y, w, h, u) { (this.links = this.links || []).push({p: this.pages.length - 1, x: x, y: y, w: w, h: h, u: u}); };
  Doc.prototype.card = function (x, y, w, h, title) { this.rr(x, y, w, h, 10, '#fff', LINE, 1); this.t(title, x + 14, y + 20, {size: 7.5, w: 700, color: this.col, sp: 1.3}); };
  Doc.prototype.summary = function () {
    var d = this.d, pre = d.pre, self = this, w = (CW - 12) / 2, x1 = M, x2 = M + w + 12, y = this.y, i;
    var U = pre ? 0 : d.Uu, pct = d.T ? U / d.T : 0, nAg = d.days.reduce(function (s, x) { return s + x.rows.length; }, 0);
    /* kartu 1: informasi */
    var inf = [[L('Pemilik', 'Owner'), d.own + (d.shared ? L('  ·  bersama', '  ·  shared') : L('  ·  pribadi', '  ·  personal'))], [L('Peserta', 'People'), d.who.join(', ')], [L('Sumber dana', 'Funds'), d.src || L('Uang bulanan', 'Monthly money')], [L('Kegiatan', 'Activities'), nAg + L(' agenda · ', ' items · ') + d.n + L(' hari', ' days')], [L('Lokasi', 'Place'), d.lokasi || '—'], [L('Jenis', 'Type'), (d.jenis || '—') + (d.tag ? '  ·  ' + d.tag : '')]];
    var lk = (d.lnk || []).slice(0, 4), h1 = Math.max(124, 40 + inf.length * 16 + (lk.length ? 6 + lk.length * 13 : 0) + 8); this.card(x1, y, w, h1, L('INFORMASI EVENT', 'EVENT INFO'));
    inf.forEach(function (r, k) { var yy = y + 40 + k * 16; self.t(r[0], x1 + 14, yy, {size: 8.5, color: MUT}); self.t(r[1], x1 + 92, yy, {size: 9, w: 600, max: w - 106}); });
    lk.forEach(function (l, k) { var yy = y + 40 + inf.length * 16 + 6 + k * 13, lab = (l.k === 'dok' ? L('Dokumentasi', 'Documentation') : L('Folder', 'Folder')) + ' · ' + l.l; self.t(k ? '' : L('Tautan', 'Links'), x1 + 14, yy, {size: 8.5, color: MUT}); self.t(lab + '  ↗', x1 + 92, yy, {size: 8.8, w: 600, color: '#1a5fb4', max: w - 106}); self.ln(x1 + 92, yy + 2, x1 + 92 + Math.min(w - 106, self.wd(lab + '  ↗', 8.8, 600)), yy + 2, '#1a5fb4', null, .6); self.link(x1 + 92, yy - 9, Math.min(w - 106, self.wd(lab + '  ↗', 8.8, 600)), 12, l.u); });
    /* kartu 2: realisasi vs pagu */
    this.card(x2, y, w, h1, L('REALISASI vs PAGU', 'ACTUAL vs BUDGET'));
    this.t(Math.round(pct * 100) + '%', x2 + 14, y + 62, {size: 30, w: 700, color: pct > 1 ? RED : this.col}); this.t(L('terpakai', 'used'), x2 + 14, y + 76, {size: 8, color: MUT});
    this.t(L('Realisasi', 'Actual'), x2 + 120, y + 42, {size: 8, color: MUT}); this.t(rp(U), W - M - 14, y + 42, {size: 10.5, w: 700, mono: true, align: 'right'});
    this.t(L('Pagu', 'Budget'), x2 + 120, y + 58, {size: 8, color: MUT}); this.t(rp(d.T), W - M - 14, y + 58, {size: 10.5, w: 700, mono: true, align: 'right'});
    var bl = U > d.T ? [L('Lebih', 'Over'), rp(U - d.T), RED] : [L('Sisa', 'Left'), rp(d.T - U), GRN];
    this.t(bl[0], x2 + 120, y + 74, {size: 8, color: MUT}); this.t(bl[1], W - M - 14, y + 74, {size: 10.5, w: 700, mono: true, align: 'right', color: bl[2]});
    var bx = x2 + 14, bw = w - 28; this.rr(bx, y + 92, bw, 7, 3.5, '#ece6db'); if (U > 0) this.rr(bx, y + 92, Math.max(7, bw * Math.min(1, pct)), 7, 3.5, pct > 1 ? RED : this.col);
    if (d.ph === 'run') { var mx = bx + bw * Math.min(1, d.dn / d.n); this.ln(mx, y + 88, mx, y + 103, '#d99a1e', null, 2); }
    this.t(d.ph === 'run' ? L('Hari ke-', 'Day ') + d.dn + '/' + d.n : pre ? L('Belum ada pengeluaran', 'No spending yet') : L('Event selesai', 'Event finished'), bx, y + 116, {size: 8, color: MUT});
    y += h1 + 12;
    /* kartu 3: per kategori */
    var cats = d.cats, h3 = 36 + Math.max(1, cats.length) * 18 + 4;
    /* kartu 4: info tambahan */
    var items = [], soon = addD(d.asof, 7), cl = d.cl.filter(function (c) { return !c.ok && c.d; });
    cl.filter(function (c) { return c.d < d.asof; }).forEach(function (c) { items.push([RED, L('Terlambat: ', 'Overdue: ') + c.n + ' (' + fds(c.d).slice(0, -5) + (c.pic ? ', ' + c.pic : '') + ')']); });
    cl.filter(function (c) { return c.d >= d.asof && c.d <= soon; }).forEach(function (c) { items.push(['#d99a1e', L('Mendekati tenggat: ', 'Due soon: ') + c.n + ' (' + fds(c.d).slice(0, -5) + ')']); });
    if (d.off) items.push([RED, d.off + L(' transaksi di luar rencana · ', ' off-plan transactions · ') + rp(d.offAmt)]);
    cats.forEach(function (k) { if (!k.off && !pre && k.plan && k.act > k.plan) items.push([RED, k.g + L(' melebihi pagu ', ' over budget ') + rp(k.act - k.plan)]); });
    if (d.ph === 'run') items.push([d.proj > d.T ? RED : GRN, L('Proyeksi akhir ≈ ', 'Projected ≈ ') + rp(d.proj) + (d.proj > d.T ? L(' (melebihi pagu)', ' (over budget)') : L(' (masih di bawah pagu)', ' (within budget)'))]);
    if (d.sb != null && d.sb < d.T) items.push([RED, L('Dana ', 'Funds ') + (d.src || '') + L(' kurang ', ' short ') + rp(d.T - d.sb)]);
    if (d.bal) items.push([GRN, d.bal]);
    var undone = d.cl.filter(function (c) { return !c.ok; }).length; if (d.cl.length) items.push([MUT, L('Checklist: ', 'Checklist: ') + (d.cl.length - undone) + '/' + d.cl.length + L(' selesai', ' done')]);
    if (!items.length) items.push([GRN, L('Tidak ada peringatan', 'No warnings')]);
    var lay = items.map(function (it) { return self.wrap(it[1], w - 40, 8.5, 500); }), h4 = 36 + lay.reduce(function (s, l) { return s + l.length * 11.5 + 6; }, 0) + 2, hh = Math.max(h3, h4);
    this.need(hh + 6); y = Math.max(y, this.y); if (this.y > y) y = this.y;
    this.card(x1, y, w, hh, L('PER KATEGORI', 'BY CATEGORY'));
    cats.forEach(function (k, j) { var yy = y + 42 + j * 18; self.dot(x1 + 18, yy - 3, 3.5, k.c); self.t(k.g, x1 + 27, yy, {size: 8.8, w: k.off ? 700 : 500, color: k.off ? RED : INK, max: 82});
      if (k.off) { self.t('+' + sh(k.act), x1 + w - 14, yy, {size: 8.5, mono: true, align: 'right', color: RED, w: 700}); return; }
      var p = k.plan ? (pre ? 0 : k.act / k.plan) : 0, bx2 = x1 + 118, bw2 = 88; self.rr(bx2, yy - 7, bw2, 6, 3, '#ece6db'); if (p > 0) self.rr(bx2, yy - 7, Math.max(6, bw2 * Math.min(1, p)), 6, 3, p > 1 ? RED : k.c);
      self.t(Math.round(p * 100) + '%', bx2 + bw2 + 28, yy, {size: 8.5, w: 700, align: 'right', color: p > 1 ? RED : INK}); self.t(sh(pre ? 0 : k.act) + ' / ' + sh(k.plan), x1 + w - 14, yy, {size: 8.5, mono: true, align: 'right', color: MUT}); });
    this.card(x2, y, w, hh, L('INFO TAMBAHAN', 'NOTES & ALERTS')); var yy = y + 40;
    items.forEach(function (it, j) { self.dot(x2 + 18, yy - 2.5, 3.2, it[0]); lay[j].forEach(function (s, k) { self.t(s, x2 + 28, yy + k * 11.5, {size: 8.5, w: 500, color: it[0] === MUT ? MUT : INK}); }); yy += lay[j].length * 11.5 + 6; });
    this.y = y + hh + 8;
  };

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
    var d = this.d, self = this, pre = d.pre; this.sec(L('RINCIAN AGENDA', 'AGENDA DETAIL'), ''); this.thead(); this.inAg = true;
    var ids = {}; d.days.forEach(function (dy) { dy.rows.forEach(function (r) { if (r.id) ids[r.id] = 1; }); });
    var loose = d.cl.filter(function (c) { return !c.ak || !ids[c.ak]; }), pre0 = loose.filter(function (c) { return !c.d || c.d < d.mulai; }), post = loose.filter(function (c) { return c.d && c.d > d.selesai; });
    var flat = function (p) { return p.plan != null ? {n: p.n, sub: p.g, plan: p.plan, act: p.act, pos: [{n: p.g, c: p.c}]} : {t: p.t || '', n: p.name, sub: p.pos || '', tag: p.pos ? '' : L('DI LUAR RENCANA', 'OFF-PLAN'), plan: null, act: p.amt, off: !p.pos}; };
    var tot = function (l) { return l.reduce(function (s, x) { return s + (x.plan != null ? x.plan : 0); }, 0); }, tact = function (l) { return l.reduce(function (s, x) { return s + (x.plan != null ? (x.act || 0) : x.amt); }, 0); };
    if (pre0.length || d.before.length) { this.drowHead(L('PERSIAPAN SEBELUM HARI H', 'BEFORE THE EVENT'), tot(d.before) || null, d.before.length ? tact(d.before) : null, .06); if (pre0.length) this.drow({n: L('Persiapan umum', 'General preparation'), cls: pre0, money: false}); d.before.forEach(function (p) { self.drow(flat(p)); }); }
    d.days.forEach(function (dy) {
      self.drowHead(L('HARI ', 'DAY ') + dy.k + '  ·  ' + dy.label + (dy.today ? L('  ·  HARI INI', '  ·  TODAY') : ''), dy.plan || null, dy.rec || null);
      var items = [], seen = {}, past = dy.d <= d.asof;
      dy.rows.forEach(function (r) { var ps = r.pos || [], act = ps.reduce(function (s, p) { return s + (p.act || 0); }, 0), plan = ps.reduce(function (s, p) { return s + (p.plan || 0); }, 0); ps.forEach(function (p) { seen[p.n] = 1; }); items.push({t: r.t || '', n: r.n, lok: r.l || '', pos: ps, act: ps.length ? act : null, plan: plan || null, cls: r.cl, rv: r.rv, rvAble: past, k: r.t || '99'}); });
      if (!pre) dy.tx.forEach(function (x) { if (x.off) items.push({t: x.t, n: x.name, lok: L('oleh ', 'by ') + x.who, tag: L('DI LUAR RENCANA', 'OFF-PLAN'), act: x.amt, plan: null, off: true, rv: x.rv, rvAble: true, k: x.t}); else if (!seen[x.pos]) items.push({t: x.t, n: x.name, sub: x.pos, lok: L('oleh ', 'by ') + x.who, act: x.amt, plan: null, k: x.t}); });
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
  Doc.prototype.tail = function () {
    var d = this.d, self = this, pre = d.pre, sg = this.sigs || {};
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
    /* nota pengesahan selebar kertas */
    var H0 = 232; this.need(H0 + 20); this.y += 12; var y0 = this.y, bx = M, bw = CW, ap = d.ap, U = pre ? 0 : d.Uu;
    this.rr(bx, y0, bw, H0, 6, '#fbf6ea', '#e0d3b8', 1);
    this.t(L('NOTA PENGESAHAN', 'APPROVAL RECEIPT'), bx + bw / 2, y0 + 24, {size: 11, w: 700, align: 'center', sp: 3, mono: true}); this.t(d.nama + '  ·  ' + d.range, bx + bw / 2, y0 + 38, {size: 8, mono: true, color: MUT, align: 'center'});
    this.ln(bx + 16, y0 + 48, bx + bw - 16, y0 + 48, MUT, [3, 3]);
    var cols = [[L('PAGU RENCANA', 'BUDGET'), rp(d.T), INK], [L('REALISASI', 'ACTUAL'), rp(U), INK], [L('DI LUAR RENCANA', 'OFF-PLAN'), d.off ? rp(d.offAmt) : '—', INK], [U > d.T ? L('LEBIH', 'OVER') : L('SISA', 'LEFT'), rp(Math.abs(d.T - U)), U > d.T ? RED : GRN]], cw = (bw - 32) / 4;
    cols.forEach(function (c, k) { var x = bx + 16 + k * cw; self.t(c[0], x, y0 + 68, {size: 7, w: 600, mono: true, color: MUT, sp: 1}); self.t(c[1], x, y0 + 86, {size: k === 3 ? 12 : 10.5, w: 700, mono: true, color: c[2]}); });
    this.ln(bx + 16, y0 + 100, bx + bw - 16, y0 + 100, MUT, [3, 3]);
    var sw = (bw - 32 - 60) / 2, sy = y0 + 112, sig = [[L('Dibuat & diketahui oleh', 'Prepared & acknowledged by'), d.own, fds(d.asof)], [L('Disetujui oleh', 'Approved by'), ap ? ap.oleh : (d.who.filter(function (n) { return n !== d.own; })[0] || ''), ap ? fds(ap.tgl) : '']];
    sig.forEach(function (b, k) { var x0 = bx + 16 + k * (sw + 60); self.t(b[0].toUpperCase(), x0, sy + 8, {size: 7, w: 600, color: MUT, sp: 1, mono: true});
      var im = sg[b[1]]; if (im && (k === 0 || ap)) { var ih = 46, iw = Math.min(sw - 20, im.width * ih / im.height); self.c.drawImage(im, x0 + 8, sy + 14, iw, ih); }
      self.ln(x0, sy + 64, x0 + sw, sy + 64, INK, null, .8); if (b[1]) self.t(b[1], x0, sy + 77, {size: 10, w: 700, max: sw}); if (b[1] && (k === 0 || ap)) self.t(b[2], x0 + sw, sy + 77, {size: 7.5, mono: true, color: MUT, align: 'right'}); else if (k) self.t(L('menunggu tanda tangan', 'awaiting signature'), x0 + sw, sy + 77, {size: 7.5, mono: true, color: MUT, align: 'right'}); });
    var code = 'EVT-' + String(hsh(d.id + d.asof)).slice(0, 8), h0 = hsh(code), x = bx + bw / 2 - 70, i2 = 0; this.c.fillStyle = INK;
    while (x < bx + bw / 2 + 70) { var w2 = 1 + ((h0 >> (i2 % 24)) & 3) % 3; this.c.fillRect(x, y0 + 202, w2, 14); x += w2 + 1 + ((h0 >> ((i2 + 5) % 24)) & 1) * 2; i2++; }
    this.t(code, bx + bw / 2, y0 + 227, {size: 7, mono: true, color: MUT, align: 'center', sp: 2});
    this.y = y0 + H0 + 8;
  };
  Doc.prototype.footers = function () {
    var N = this.pages.length, self = this, d = this.d; this.pages.forEach(function (cv, i) { self.c = cv.getContext('2d'); self.ln(M, H - 38, W - M, H - 38, LINE); self.t(L('Dibuat dengan Do it  ·  dicetak ', 'Made with Do it  ·  printed ') + fds(d.asof), M, H - 22, {size: 8, color: MUT}); self.t(L('Halaman ', 'Page ') + (i + 1) + ' / ' + N, W - M, H - 22, {size: 8, color: MUT, align: 'right'}); });
  };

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
  function loadPhotos(d) { return Promise.all((d.fo || []).map(function (u) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = u; }); })); }
  function build(d) {
    return (X.nota && X.nota.fonts ? X.nota.fonts() : Promise.resolve()).then(function () {
      return Promise.all([loadSigs(d), loadPhotos(d)]).then(function (r) { var sg = r[0], doc = new Doc(d); doc.sigs = sg; doc.phs = r[1]; doc.header(); doc.summary(); doc.agenda(); doc.tail(); doc.footers();
      return mkPdf(doc.pages.map(function (cv) { return b64u8(cv.toDataURL('image/jpeg', 0.9)); }), 'Laporan Event ' + d.nama, doc.links); });
    });
  }
  function share(e) {
    if (!e) return; toast(L('Menyiapkan PDF…', 'Preparing PDF…'));
    build(X.e5.pdfData(e)).then(function (blob) {
      var fn = ('Laporan Event ' + e.nama).replace(/[^A-Za-z0-9 ._-]/g, '') + '.pdf', f; try { f = new File([blob], fn, {type: 'application/pdf'}); } catch (x) { f = null; }
      if (f && navigator.canShare && navigator.canShare({files: [f]}) && navigator.share) navigator.share({files: [f], title: fn}).catch(function (er) { if (!er || er.name !== 'AbortError') dl(blob, fn); }); else dl(blob, fn);
    }).catch(function (er) { toast(L('Gagal membuat PDF: ', 'PDF failed: ') + (er && er.message || er)); });
  }
  function dl(blob, fn) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast(L('PDF diunduh', 'PDF saved')); }
  X.e5pdf = {build: build, share: share, sigs: {}};
})();
