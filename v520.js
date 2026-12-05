if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v520'] = '5.2.4';
/* Do it v5.2.4 - Nota PNG: nota transaksi dan Nota Utang Piutang (per pihak), dibagikan lewat Share / WhatsApp.
   Digambar di canvas (tanpa library), lalu dibagikan sebagai file PNG; bila Share file tidak didukung, PNG diunduh. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.C) return;
  var S = X.S, C = X.C, esc = X.esc;
  var W = 360, PAD = 22, M = 24, FONT = 'Poppins, "Plus Jakarta Sans", system-ui, sans-serif', BG = '#d9d3cc';
  function L(a, b) { return S.pref && S.pref.lang === 'en' ? b : a; }
  function toast(m) { try { X.toast(m); } catch (e) {} }

  /* ---------- penggambar ---------- */
  function Pen(ctx, dry) { this.c = ctx; this.dry = dry; this.y = 0; }
  Pen.prototype.font = function (w, s) { this.c.font = (w || 400) + ' ' + s + 'px ' + FONT; };
  Pen.prototype.wrap = function (text, maxW) {
    var words = String(text).split(/\s+/), lines = [], cur = '', c = this.c;
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (c.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur); return lines.length ? lines : [''];
  };
  Pen.prototype.text = function (t, x, y, o) {
    if (this.dry) return; var c = this.c; o = o || {}; c.fillStyle = o.color || '#1f2b3a'; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, x, y);
  };
  Pen.prototype.center = function (t, size, w, color, gap) {
    this.font(w, size); var ls = this.wrap(t, W - 2 * PAD - 4), i;
    for (i = 0; i < ls.length; i++) { this.y += size * 1.3; this.text(ls[i], W / 2, this.y, {align: 'center', color: color}); }
    this.y += gap || 0;
  };
  Pen.prototype.kv = function (l, v, o) {
    o = o || {}; var sz = o.size || 12, c = this.c; this.font(400, sz); var lw = c.measureText(l).width + 14, maxW = W - 2 * PAD - lw; this.font(o.bold ? 700 : 600, sz);
    var ls = this.wrap(v, Math.max(80, maxW)), i;
    this.y += 5;
    for (i = 0; i < ls.length; i++) {
      this.y += sz * 1.35;
      if (i === 0) { this.font(400, sz); this.text(l, PAD, this.y, {color: '#7a7f87'}); }
      this.font(o.bold ? 700 : 600, sz); this.text(ls[i], W - PAD, this.y, {align: 'right', color: o.color});
    }
    this.y += 5;
  };
  Pen.prototype.dash = function () {
    this.y += 14; if (!this.dry) { var c = this.c; c.save(); c.strokeStyle = '#ddd6ce'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(0, this.y); c.lineTo(W, this.y); c.stroke(); c.restore(); c.fillStyle = BG; c.beginPath(); c.arc(0, this.y, 8, 0, 7); c.arc(W, this.y, 8, 0, 7); c.fill(); }
    this.y += 14;
  };
  Pen.prototype.gap = function (n) { this.y += n; };

  /* spesifikasi: {band:{title,sub,c1,c2}|null, head:{ty,title,amount,color,idl}|null, ops:[fn(pen)], footer} */
  function render(spec, pxr) {
    pxr = pxr || 2;
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    function paint(pen) {
      pen.y = 0;
      if (spec.band) {
        var b = spec.band; pen.y = 0;
        if (!pen.dry) { var g = pen.c.createLinearGradient(0, 0, W, 90); g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); pen.c.fillStyle = g; pen.c.fillRect(0, 0, W, 86); }
        pen.font(700, 15); pen.y = 36; pen.text(b.title, W / 2, pen.y, {align: 'center', color: '#fff'});
        pen.font(400, 10.5); pen.y = 56; pen.text(b.sub, W / 2, pen.y, {align: 'center', color: 'rgba(255,255,255,.78)'});
        pen.y = 86 + 6;
      } else pen.y = 20;
      spec.ops(pen);
      pen.gap(10); pen.font(400, 9.5); pen.y += 10; pen.text(spec.footer || L('Dibuat dengan Do it', 'Made with Do it'), W / 2, pen.y, {align: 'center', color: '#9a9fa7'});
      pen.y += 24; return pen.y;
    }
    var dry = new Pen(ctx, true), H = Math.ceil(paint(dry));
    cv.width = (W + 2 * M) * pxr; cv.height = (H + 2 * M) * pxr; ctx = cv.getContext('2d');
    ctx.scale(pxr, pxr); ctx.fillStyle = BG; ctx.fillRect(0, 0, W + 2 * M, H + 2 * M);
    ctx.save(); ctx.translate(M, M);
    ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.shadowColor = 'transparent';
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    paint(new Pen(ctx, false));
    ctx.restore();
    /* tepi bergerigi atas & bawah */
    ctx.fillStyle = BG; var i; for (i = 0; i * 14 < W + 14; i++) { ctx.beginPath(); ctx.arc(i * 14 + 7, 0, 7, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(i * 14 + 7, H, 7, 0, 7); ctx.fill(); }
    ctx.restore();
    return cv;
  }

  /* ---------- bagikan ---------- */
  function share(cv, name, title) {
    cv.toBlob(function (blob) {
      if (!blob) { toast(L('Gagal membuat gambar', 'Could not create image')); return; }
      var fn = name.replace(/[^A-Za-z0-9 ._-]/g, '') + '.png', f; try { f = new File([blob], fn, {type: 'image/png'}); } catch (e) { f = null; }
      if (f && navigator.canShare && navigator.canShare({files: [f]}) && navigator.share) {
        navigator.share({files: [f], title: title}).catch(function (er) { if (er && er.name === 'AbortError') return; dl(blob, fn); });
      } else dl(blob, fn);
    }, 'image/png');
  }
  function dl(blob, fn) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast(L('Nota diunduh sebagai PNG', 'Receipt saved as PNG'));
  }
  function fonts() { try { return Promise.race([document.fonts.load('600 12px Poppins'), new Promise(function (r) { setTimeout(r, 800); })]); } catch (e) { return Promise.resolve(); } }

  /* v5.2.4: barcode hiasan + kode transaksi */
  function bars(p, code) {
    if (!code) return; p.gap(12); var x = 60, i = 0, h = hash(code);
    if (!p.dry) { p.c.fillStyle = '#1f2b3a'; while (x < W - 60) { var w = 1 + ((h >> (i % 24)) & 3) % 3; p.c.fillRect(x, p.y, w, 30); x += w + 1 + ((h >> ((i + 5) % 24)) & 1) * 2; i++; } }
    p.y += 30; p.font(600, 10.5); p.y += 16; p.text(code, W / 2, p.y, {align: 'center', color: '#1f2b3a'});
  }
  /* ---------- nota transaksi ---------- */
  function txSpec(id) {
    var x = S.tx[id]; if (!x || !X.notaSpec) return null; var n = X.notaSpec(x);
    return {band: null, footer: L('Dibuat dengan Do it', 'Made with Do it'), ops: function (p) {
      p.center('● ' + n.ty, 13, 700, n.color, 2); p.center(n.title, 16, 700, '#1f2b3a', 4); p.center(n.amount, 28, 700, n.color, 2); p.center(n.idline, 10.5, 400, '#7a7f87', 0);
      p.dash(); n.rows.forEach(function (r) { p.kv(r[0], r[1]); }); p.dash(); p.kv(n.tl, n.tv, {size: 13, bold: true, color: n.color}); bars(p, n.code);
    }};
  }
  function shareTx(id) {
    var sp = txSpec(id); if (!sp) return; var x = S.tx[id];
    fonts().then(function () { share(render(sp), 'Nota ' + (x.Pihak || x.Barang || x.Jenis) + ' ' + x.Waktu.substr(0, 10), 'Nota transaksi'); });
  }

  /* ---------- Nota Utang Piutang (per pihak) ---------- */
  function noteOf(l) { var x = S.tx[l.id] || {}; return x.Catatan || x.Barang || x.Toko || x.Tag || (l.kind === 'Piutang' ? L('Piutang', 'Receivable') : L('Utang', 'Debt')); }
  function rpx(n) { return 'Rp ' + C.fmtNum(Math.round(n)); }
  function dpSpec(nama) {
    var D = X.debtPeople(X.fObj(S.owner)), p = D.people.filter(function (q) { return q.nama === nama; })[0]; if (!p || !(p.tp > 0 || p.tu > 0)) return null;
    var me = (S.owner && S.owner !== 'Semua') ? S.owner : S.cfg.user, theme = document.documentElement.getAttribute('data-theme') || 'navy';
    var cols = {navy: ['#34495f', '#1c2937'], rose: ['#8c1d40', '#5c1229'], mono: ['#2b2b2b', '#0e0e0e']}[theme] || ['#34495f', '#1c2937'];
    var today = C.todayLocal(), no = 'DP-' + today.replace(/-/g, '') + '-' + String(Math.abs(hash(nama + today)) % 900 + 100);
    return {band: {title: L('NOTA UTANG PIUTANG', 'DEBT STATEMENT'), sub: me + ' ↔ ' + nama + ' · ' + C.fmtTgl(today), c1: cols[0], c2: cols[1]},
      footer: L('Dibuat dengan Do it · transaksi aktif per ', 'Made with Do it · active entries as of ') + C.fmtTgl(today),
      ops: function (pen) {
        pen.kv(L('Dari', 'From'), me); pen.kv(L('Untuk', 'To'), nama); pen.kv(L('No. nota', 'Ref'), no);
        function sec(title, ls, tot, totL) {
          pen.dash(); pen.font(700, 10.5); pen.y += 12; pen.text(title, PAD, pen.y, {color: cols[0]}); pen.y += 4;
          ls.forEach(function (l) {
            pen.font(600, 12); var ln = pen.wrap(noteOf(l), W - 2 * PAD - 100), i; pen.y += 6;
            for (i = 0; i < ln.length; i++) { pen.y += 16; pen.font(600, 12); pen.text(ln[i], PAD, pen.y); if (i === 0) pen.text(rpx(l.jumlah), W - PAD, pen.y, {align: 'right'}); }
            pen.y += 13; pen.font(400, 10); var d = C.fmtTgl(l.tanggal) + (l.jumlah - l.sisa > 0.5 ? ' · ' + L('dibayar ', 'paid ') + rpx(l.jumlah - l.sisa) : '') + (l.jatuhTempo ? ' · ' + L('jatuh tempo ', 'due ') + C.fmtTgl(l.jatuhTempo) : '');
            pen.text(d, PAD, pen.y, {color: '#7a7f87'}); pen.text(L('sisa ', 'left ') + C.fmtNum(Math.round(l.sisa)), W - PAD, pen.y, {align: 'right', color: '#7a7f87'});
            pen.y += 6; if (!pen.dry) { pen.c.save(); pen.c.strokeStyle = '#ddd6ce'; pen.c.setLineDash([1, 3]); pen.c.beginPath(); pen.c.moveTo(PAD, pen.y); pen.c.lineTo(W - PAD, pen.y); pen.c.stroke(); pen.c.restore(); }
          });
          pen.kv(totL, rpx(tot), {size: 12.5, bold: true});
        }
        if (p.piutang.length) sec(L('PIUTANG · ', 'RECEIVABLE · ') + nama + L(' ke ', ' owes ') + me, p.piutang.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; }), p.tp, L('Total piutang', 'Total receivable'));
        if (p.utang.length) sec(L('UTANG · ', 'DEBT · ') + me + L(' ke ', ' owes ') + nama, p.utang.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; }), p.tu, L('Total utang', 'Total debt'));
        pen.dash(); var net = p.tp - p.tu;
        pen.font(400, 10.5); pen.y += 12; pen.text(L('NILAI BERSIH', 'NET AMOUNT'), W / 2, pen.y, {align: 'center', color: '#7a7f87'});
        pen.font(700, 26); pen.y += 32; pen.text(rpx(Math.abs(net)), W / 2, pen.y, {align: 'center'});
        pen.font(600, 11.5); pen.y += 20;
        pen.text(net > 0 ? nama + L(' masih berutang ke ', ' still owes ') + me : net < 0 ? me + L(' masih berutang ke ', ' still owes ') + nama : L('Impas — tidak ada selisih', 'Even — nothing left'), W / 2, pen.y, {align: 'center', color: net === 0 ? '#2f7a58' : cols[0]});
      }};
  }
  function hash(s) { var h = 0, i; for (i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return h; }
  function shareDP(nama) {
    var sp = dpSpec(nama); if (!sp) { toast(L('Tidak ada utang/piutang aktif', 'No active debts')); return; }
    fonts().then(function () { share(render(sp), 'Nota Utang Piutang ' + nama, L('Nota Utang Piutang', 'Debt statement')); });
  }
  X.nota = {bars: bars, render: render, share: share, fonts: fonts, shareTx: shareTx, shareDP: shareDP, txSpec: txSpec, dpSpec: dpSpec, W: W, PAD: PAD};
})();
