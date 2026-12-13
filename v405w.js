if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v405w'] = '4.0.5';
/* Do it v4.0.5 - Beranda satu tumpukan kartu, modul Aset/Liabilitas (SubKategori > Akun > Detail akun), kartu realistis + objek 3D,
   daftar orang untuk Piutang/Utang, bar atas per menu dengan breadcrumb, dan dok bawah (pill + bilah melayang tidak saling menimpa).
   Hanya tampilan HP; data dan jalur simpan tetap yang lama. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.S || !X.m4 || !X.m4.int || !window.OBJ4) return;
  var S = X.S, C = X.C, esc = X.esc, I = X.m4.int, M = X.m4.state, T = I.T, IC = I.IC, rp = I.rp, OBJ = window.OBJ4, OB = {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function LG() { return S.pref && S.pref.lang === 'en' ? 'en' : 'id'; }
  function L(a, b) { return LG() === 'en' ? b : a; }
  function D() { return I.data(); }
  function on() { return !!I.barUpdate; }
  var CHIPW = ['bank', 'ew'], SK = {}, SKC = {ch: 184, p: 34, h: 76}, skMoved = false;
  function pair(c) { return [c, 'color-mix(in srgb,' + c + ' 55%,#000)']; }
  function wsByCat(c) { return D().ws.filter(function (w) { return I.inCat(w, c); }); }
  function wById(id) { return D().ws.filter(function (w) { return w.id === id; })[0]; }
  function catOf(w) { return w.sec === 'liab' ? 'liab' : 'aset'; }
  function sty(c) { return I.CSTY[c.id] || {}; }

  /* ---------- objek 3D per akun ---------- */
  function objFor(c, w) {
    var n = String(c.n + ' ' + (c.kel || '')).toLowerCase(), id = w.id, st = sty(c);
    if (st.ob === 'none') return null; if (st.ob && OBJ.M[st.ob]) return st.ob;
    if (id === 'prop') return /apartemen|apartment|rusun|kost/.test(n) ? 'apartemen' : /tanah|kavling|lahan|kebun|sawah/.test(n) ? 'tanah' : 'rumah';
    if (id === 'veh') return /sepeda|bike|polygon|united/.test(n) ? 'sepeda' : /mobil|avanza|innova|brio|xpander|civic|rush|agya|jazz|ayla|sigra|calya|xenia|fortuner|pajero/.test(n) ? 'mobil' : 'motor';
    if (id === 'ele') return /earphone|airpods|earbuds|\bbuds\b|tws|ear ?pod/.test(n) ? 'earphone' : /headphone|headset|wh-1000|\bwh\b|over-?ear/.test(n) ? 'headphone' : /\bwatch\b|jam tangan|\bjam\b|seiko|casio|garmin|fitbit|g-shock|rolex|tissot/.test(n) ? 'jam' : /kamera|camera|sony|canon|nikon|fuji|gopro/.test(n) ? 'kamera' : /laptop|macbook|notebook|loq|thinkpad|asus|lenovo|acer|\bpc\b|komputer|monitor/.test(n) ? 'laptop' : /iphone|\bios\b|apple|ipad|\bip\d{2}/.test(n) ? 'iphone' : /\bhp\b|samsung|galaxy|android|s2\d|ultra|tab|xiaomi|oppo|vivo|realme|phone|ponsel|redmi/.test(n) ? 'hp' : 'laptop';
    if ((id === 'inv' || id === 'oth') && /emas|antam|logam mulia|\bgold\b|dinar|perhiasan|cincin|kalung|gelang/.test(n)) return /koin|dinar/.test(n) ? 'koin' : /cincin|perhiasan|kalung|gelang/.test(n) ? 'cincin' : 'batang';
    return null;
  }
  function obBase(m) { var d = OBJ.M[m].d; return OBJ.M[m].g === 'Emas' ? d.b : d.a; }
  function obCols(m) { var b = obBase(m); return [OBJ.mix(b, '#000000', .3), OBJ.mix(b, '#000000', .52)]; }
  var OBMODE = (function () { try { return localStorage.getItem('doit_ob') || '3d'; } catch (e) { return '3d'; } })();

  /* ---------- data kartu ---------- */
  function catInfo(c) {
    var l = c === 'liab', ws = wsByCat(c), n = I.items(ws), tot = ws.reduce(function (a, w) { return a + w.total; }, 0);
    return {id: c, kind: 'cat', w: l ? ['#6a3043', '#3d1a27'] : ['#2f7a62', '#1b4a3b'], ic: l ? IC.loan : IC.trend, n: l ? T('catL') : T('catA'), s: T('nsub', ws.length) + ' · ' + T('nitem', n), tl: l ? T('totu') : T('tot'), tot: rp(Math.abs(tot))};
  }
  function itemsHome() {
    var d = D();
    return [{id: 'nw', kind: 'nw', w: ['var(--wal1)', 'var(--wal2)'], ic: IC.wal, n: T('nw'), s: '', tot: rp(d.aset - d.utang)}, catInfo('aset'), catInfo('liab')];
  }
  function itemsL1(cat) {
    return wsByCat(cat).map(function (w) {
      var cs = w.cards, o = cs.length && w.type !== 'people' && OBMODE !== 'card' && cs.every(function (c) { return objFor(c, w); }) ? objFor(cs[0], w) : null;
      var it = {id: w.id, kind: 'sub', w: pair(w.col), ic: IC[w.ic] || IC.wal, n: I.wname(w), s: T('sec')[w.sec] + ' · ' + (w.type === 'people' ? T('npl', cs.length) : T('ncard', cs.length)), tl: w.sec === 'liab' ? T('totu') : T('tot'), tot: rp(w.total), chip: CHIPW.indexOf(w.id) >= 0, ppl: w.type === 'people', own: '', num: ''};
      if (o) { it.w = obCols(o); it.om = o; } return it;
    });
  }
  function accItem(c, w) {
    var o = w.type !== 'people' && OBMODE !== 'card' ? objFor(c, w) : null, st = sty(c);
    return {cc: c, ww: w, op: o && st.pal != null && OBJ.PALS[st.pal] ? (function (P) { return {a: P.a, b: P.b, c: P.c, d: P.d}; })(OBJ.PALS[st.pal]) : null, id: c.id, kind: 'acc', w: o ? (st.pal != null && OBJ.PALS[st.pal] ? [OBJ.mix(OBJ.M[o].g === 'Emas' ? OBJ.PALS[st.pal].b : OBJ.PALS[st.pal].a, '#000000', .3), OBJ.mix(OBJ.M[o].g === 'Emas' ? OBJ.PALS[st.pal].b : OBJ.PALS[st.pal].a, '#000000', .52)] : obCols(o)) : [st.col || c.col || w.col, st.col || c.col || w.col], ic: I.cardIco(c), n: c.n, s: I.wname(w), tl: w.sec === 'liab' ? T('totu') : T('tot'), tot: rp(c.b), num: CHIPW.indexOf(w.id) >= 0 && st.num ? st.num : '', own: w.type === 'people' ? '' : (c.o || ''), chip: CHIPW.indexOf(w.id) >= 0, ppl: w.type === 'people', om: o || ''};
  }
  function itemsL2(w) { return w.cards.map(function (c) { return accItem(c, w); }); }
  function itemsFor(key) { return key === 'home' ? itemsHome() : key.indexOf('L1:') === 0 ? itemsL1(key.slice(3)) : itemsL2(wById(key.slice(3))); }

  /* ---------- tumpukan ---------- */
  function skPos(r, n, x) {
    var p = SKC.p, h = SKC.h, k = Math.min(n - 1, 2), ct = r === 0 ? k * p : (r <= k ? (k - r) * p : 0), et = (n - 1 - r) * h, top = ct + (et - ct) * x, ins = (r === 0 ? 0 : Math.min(r, k) * 12) * (1 - x), op = r <= k ? 1 : x;
    return {top: top, ins: ins, op: op, z: 50 - r, fl: r === 0 ? 1 : 1 - .1 * (1 - x)};
  }
  function skH(n, x) { var p = SKC.p, h = SKC.h, ch = SKC.ch, k = Math.min(n - 1, 2), c = k * p + ch, e = (n - 1) * h + ch; return c + (e - c) * x; }
  function chFor(key) { var m = $('#m-scr'), w = (m ? m.clientWidth : 360) - 32; return Math.round(w / (key === 'home' ? 1.75 : 1.586)); }
  var CLS = '<svg class="w4cl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M8.5 8.5a5 5 0 0 1 0 7M12 6a8.5 8.5 0 0 1 0 12M15.5 3.5a12 12 0 0 1 0 17"/></svg>';
  function face(c) {
    if (X.m4w && X.m4w.faceX) { var fx = X.m4w.faceX(c); if (fx) return fx; }
    if (c.kind === 'nw') return '<div class="hfc"><div class="hr"><div class="ht"><div class="w4lb">' + c.n + '</div></div><button class="eye" data-m="eye" aria-label="Mata">' + (M.hide ? IC.eyeoff : IC.eye) + '</button></div><div class="w4big">' + c.tot + '</div>' + I.ytdPill() + '</div>';
    if (c.om) { var v = OBMODE === 'flat' ? '<div class="obv fl">' + OBJ.flat(c.om) + '</div>' : '<div class="obv">' + OBJ.svg(c.om, c.op || undefined) + '</div>'; return '<div class="hfc ob"><div class="obt"><div class="w4pn">' + esc(c.n) + '</div><div class="w4ps">' + esc(c.s) + '</div></div>' + v + '<div class="rb2"><div><small>' + c.tl + '</small><b>' + c.tot + '</b></div></div></div>'; }
    if (c.kind === 'cat' || c.kind === 'sub' && !c.chip && !c.ppl) return '<div class="hfc"><div class="hr"><span class="hgi">' + c.ic + '</span><div class="ht"><div class="w4pn">' + esc(c.n) + '</div><div class="w4ps">' + esc(c.s) + '</div></div><span class="w4pe">' + IC.chev + '</span></div><div class="w4hb"><small>' + c.tl + '</small><b>' + c.tot + '</b></div></div>';
    return '<div class="hfc rc ' + (c.ppl ? 'pl' : '') + '"><div class="w4rt"><span class="hgi">' + c.ic + '</span><div class="ht"><div class="w4pn">' + esc(c.n) + '</div><div class="w4ps">' + esc(c.s) + '</div></div>' + (c.chip ? CLS : '<span class="w4pe">' + IC.chev + '</span>') + '</div><div class="rm">' + (c.chip ? '<i class="chp"></i>' : '') + (c.num ? '<div class="rn">•••• •••• •••• ' + esc(c.num) + '</div>' : '') + '</div><div class="rb2"><div><small>' + c.tl + '</small><b>' + c.tot + '</b></div>' + (c.own ? '<div class="rh"><small>' + L('Pemilik', 'Owner') + '</small>' + esc(c.own) + '</div>' : '') + '</div></div>';
  }
  function skHTML(key, items) {
    var n = items.length, ids = items.map(function (i) { return i.id; }), st = SK[key], ch = chFor(key); SKC.ch = ch;
    if (!st || st.ord.length !== n || st.ord.some(function (i) { return ids.indexOf(i) < 0; })) st = SK[key] = {ord: ids.slice(), x: 0};
    var x = st.x;
    var cards = items.map(function (c) {
      var r = st.ord.indexOf(c.id), q = skPos(r, n, x);
      return '<div class="hcd ' + (r === 0 ? 'w4f' : 'w4b') + (c.om ? ' ob' : '') + '" data-skc="' + esc(c.id) + '" data-kind="' + c.kind + '" style="--w1:' + c.w[0] + ';--w2:' + c.w[1] + ';top:' + q.top + 'px;left:' + q.ins + 'px;right:' + q.ins + 'px;opacity:' + q.op + ';z-index:' + q.z + ';filter:brightness(' + q.fl + ')"><div class="hhd"><span class="hi">' + c.ic + '</span><b>' + esc(c.n) + '</b><em>' + c.tot + '</em><span class="hsub">' + esc(c.s) + '</span></div>' + face(c) + '</div>';
    }).join('');
    var hint = n > 1 ? '<button class="skh" data-skh="' + key + '"><span class="a1">' + IC.chev + L('Tarik ke bawah untuk melihat semua', 'Pull down to see all') + '</span><span class="a2">' + IC.chev + L('Tutup', 'Close') + '</span></button>' : '';
    var hint2 = key !== 'home' && n > 1 ? '<div class="skh2"><span>' + L('Geser kartu ke bawah untuk berganti', 'Swipe a card down to switch') + '</span><b data-skn="' + key + '">' + (ids.indexOf(st.ord[0]) + 1) + ' / ' + n + '</b></div>' : '';
    return '<div class="skw ' + (x ? 'w4ex' : '') + '" data-sk="' + key + '" style="--ch:' + ch + 'px;--x:' + x + '"><div class="hcw" style="height:' + skH(n, x) + 'px">' + cards + '</div></div>' + (key === 'home' ? hint : hint2);
  }
  function skApply(key, x, anim, skip) {
    var w = $('[data-sk="' + key + '"]'); if (!w) return; SKC.ch = chFor(key);
    var st = SK[key], n = st.ord.length, box = w.firstElementChild;
    w.classList.toggle('w4dr', !anim); w.classList.toggle('w4ex', x >= 1); w.style.setProperty('--x', x); box.style.height = skH(n, x) + 'px';
    $$('.hcd', w).forEach(function (c) {
      if (c === skip) return; var r = st.ord.indexOf(c.dataset.skc), q = skPos(r, n, x);
      c.style.top = q.top + 'px'; c.style.left = c.style.right = q.ins + 'px'; c.style.opacity = q.op; c.style.zIndex = q.z; c.style.filter = 'brightness(' + q.fl + ')'; c.classList.toggle('w4f', r === 0); c.classList.toggle('w4b', r !== 0);
    });
    var h = $('[data-skh="' + key + '"]'); if (h) h.classList.toggle('w4ex', x >= 1);
  }
  function skCnt(key) { var e = $('[data-skn="' + key + '"]'), st = SK[key]; if (!e) return; var its = itemsFor(key); e.textContent = (its.map(function (i) { return i.id; }).indexOf(st.ord[0]) + 1) + ' / ' + st.ord.length; }
  function skOpen(key, id) {
    if (key === 'home') { M.wk = id; M.wl2 = null; M.wal = null; M.q = ''; S.anim = 'fwd'; X.setTab('dompet'); return; }
    if (key.indexOf('L1:') === 0) { M.wl2 = id; M.wal = null; S.anim = 'fwd'; X.render(); window.scrollTo(0, 0); return; }
    if (key.indexOf('L2:') === 0) { var w = wById(key.slice(3)); M.wal = w.id; M.di = Math.max(0, w.cards.map(function (c) { return c.id; }).indexOf(id)); S.anim = 'fwd'; X.render(); window.scrollTo(0, 0); }
  }
  document.addEventListener('pointerdown', function (e) {
    if (!on()) return; var w = e.target.closest && e.target.closest('[data-sk]'); if (!w || e.target.closest('[data-m]')) return;
    var key = w.dataset.sk, st = SK[key]; if (!st) return; var y0 = e.clientY, mv = false, x = st.x, dy = 0; skMoved = false;
    var flip = key !== 'home' && st.ord.length > 1, fc = $('.hcd.w4f', w), nx = flip ? $('.hcd[data-skc="' + st.ord[1] + '"]', w) : null;
    var mm = function (ev) {
      dy = ev.clientY - y0; if (Math.abs(dy) > 8) mv = true; if (!mv) return;
      if (flip) { fc.style.transition = 'none'; fc.style.transform = 'translateY(' + Math.max(-40, Math.min(170, dy)) + 'px) rotateX(' + (Math.max(0, dy) / 9) + 'deg)'; if (nx && dy > 0) { var p = Math.min(dy / 110, 1); nx.style.transition = 'none'; nx.style.transform = 'translateY(' + (SKC.p * p) + 'px)'; } }
      else { x = Math.max(0, Math.min(1, st.x + dy / 120)); skApply(key, x, false); }
    };
    var up = function () {
      document.removeEventListener('pointermove', mm); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      if (!mv) return; skMoved = true;
      if (!flip) { st.x = st.x ? (x < .6 ? 0 : 1) : (x > .4 ? 1 : 0); skApply(key, st.x, true); return; }
      var n = st.ord.length;
      if (dy > 55) {
        fc.style.transition = 'transform .34s cubic-bezier(.4,0,.8,.6),opacity .3s'; fc.style.transform = 'translateY(230px) rotateX(-34deg)'; fc.style.opacity = 0;
        if (nx) { nx.style.transition = ''; nx.style.transform = ''; }
        st.ord = st.ord.slice(1).concat([st.ord[0]]); skApply(key, 0, true, fc); skCnt(key);
        setTimeout(function () { fc.style.transition = 'none'; fc.style.transform = ''; fc.style.opacity = 0; void fc.offsetWidth; fc.style.transition = ''; skApply(key, 0, true); }, 340);
      } else if (dy < -55) {
        var id = st.ord[n - 1], nf = $('.hcd[data-skc="' + id + '"]', w);
        st.ord = [id].concat(st.ord.slice(0, -1)); fc.style.transition = ''; fc.style.transform = ''; if (nx) { nx.style.transition = ''; nx.style.transform = ''; }
        skApply(key, 0, true, nf); skCnt(key);
        nf.style.transition = 'none'; var q = skPos(0, n, 0); nf.style.top = q.top + 'px'; nf.style.left = nf.style.right = '0px'; nf.style.zIndex = q.z; nf.style.filter = 'none'; nf.classList.add('w4f'); nf.classList.remove('w4b'); nf.style.transform = 'translateY(230px) rotateX(-34deg)'; nf.style.opacity = 0; void nf.offsetWidth;
        nf.style.transition = ''; nf.style.transform = ''; nf.style.opacity = 1;
      } else { fc.style.transition = ''; fc.style.transform = ''; if (nx) { nx.style.transition = ''; nx.style.transform = ''; } }
    };
    document.addEventListener('pointermove', mm); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  });
  document.addEventListener('click', function (e) {
    if (!on()) return; var hb = e.target.closest && e.target.closest('[data-skh]');
    if (hb) { var k = hb.dataset.skh, st0 = SK[k]; st0.x = st0.x ? 0 : 1; skApply(k, st0.x, true); return; }
    if (e.target.closest('[data-m]')) return; var c = e.target.closest && e.target.closest('[data-skc]'); if (!c) return; if (skMoved) { skMoved = false; return; }
    var w = c.closest('[data-sk]'), key = w.dataset.sk, st = SK[key], id = c.dataset.skc, r = st.ord.indexOf(id);
    if (key === 'home') { if (id === 'nw') { st.x = st.x ? 0 : 1; skApply(key, st.x, true); } else skOpen(key, id); return; }
    if (st.x) { if (r > 0) st.ord = st.ord.slice(r).concat(st.ord.slice(0, r)); st.x = 0; skApply(key, 0, true); skCnt(key); return; }
    if (r !== 0) return;
    if (c.dataset.kind === 'nw') { st.x = 1; skApply(key, 1, true); return; }
    skOpen(key, id);
  });

  /* ---------- daftar orang (Piutang / Utang) ---------- */
  function peerTag(w, c) {
    var o = null, ws = D().ws; ws.forEach(function (x) { if (x.type === 'people' && (x.sec === 'liab') !== (w.sec === 'liab')) x.cards.forEach(function (k) { if (k.n === c.n && k.b > 0) o = {w: x, c: k}; }); });
    if (!o) return ''; var amt = rp(o.c.b), liab = w.sec === 'liab';
    return '<span class="peer" data-w4peer="' + o.w.id + '">' + (liab ? L('Dia juga berutang ' + amt + ' kepadamu', 'They also owe you ' + amt) : L('Kamu juga berutang ' + amt, 'You also owe ' + amt)) + IC.chev + '</span>';
  }
  function peopleList(w) {
    var liab = w.sec === 'liab', cs = w.cards.slice().sort(function (a, b) { return (a.b === 0) - (b.b === 0) || b.b - a.b; }), tot = cs.reduce(function (a, c) { return a + c.b; }, 0);
    return '<div class="m-panel w4sum"><div><small>' + (liab ? T('totu') : T('tot')) + '</small><b>' + rp(tot) + '</b></div><span>' + T('npl', cs.length) + '</span></div>' +
      '<div class="m-panel m-plist w4pl">' + (cs.map(function (c) {
        var z = !(c.b > 0), sub = c.both ? T('both') : I.wname(w);
        return '<div class="m-prow' + (z ? ' z' : '') + '" role="button" tabindex="0" data-m="person" data-v="' + esc(c.n) + '"><span class="m-pav">' + esc(I.initial(c.n)) + '</span><span class="pm"><div class="pn2">' + esc(c.n) + '</div><div class="ps2">' + esc(sub) + '</div>' + peerTag(w, c) + '</span><span class="pa" style="color:' + (z ? 'var(--muted)' : liab ? 'var(--out)' : 'var(--in)') + '">' + (z ? '<span class="m-chip">' + T('lunas') + '</span>' : rp(c.b)) + '</span></div>';
      }).join('') || '<div class="m-empty">' + T('empty') + '</div>') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('[data-w4peer]'); if (!p) return; e.stopPropagation(); e.preventDefault();
    var w = wById(p.dataset.w4peer); if (!w) return; M.wk = catOf(w); M.wl2 = w.id; M.wal = null; S.anim = 'fwd'; X.render(); window.scrollTo(0, 0);
  }, true);

  /* ---------- level: dompet() ---------- */
  function crumbOf() {
    var w = M.wal || M.wl2 ? wById(M.wal || M.wl2) : null, ci = catInfo(M.wk || 'aset');
    return {lvl: M.wal ? 4 : M.wl2 ? 3 : 2, cat: ci.n, sub: w ? I.wname(w) : '', acc: M.wal && w ? (w.cards[Math.min(M.di || 0, w.cards.length - 1)] || {}).n || '' : '', ws: w};
  }
  function accRows(c, w) {
    var rows = Object.keys(S.tx).map(function (k) { return S.tx[k]; }).filter(function (x) { return x.Status === 'Aktif' && (x.Dompet === c.n || x.DompetTujuan === c.n); }).sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; }).slice(0, 30);
    if (!rows.length) return '<div class="m-empty">' + T('empty') + '</div>';
    var groups = [], gi = {}, dn = X.L && X.L.dn ? X.L.dn : function (q) { return q; };
    rows.forEach(function (x) { var d = x.Waktu.substr(0, 10); if (gi[d] == null) { gi[d] = groups.length; groups.push({d: d, r: []}); } groups[gi[d]].r.push(x); });
    var h = '';
    groups.forEach(function (g) {
      h += '<div class="m-dg"><span>' + esc(I.dayLabel(g.d)) + '</span><span></span></div>';
      g.r.forEach(function (x, i) {
        var v = X.txView(x), item = (x.Jenis === 'Income' || x.Jenis === 'Expense') ? [x.Barang || x.Catatan, x.Toko].filter(Boolean).join(' · ') : '', meta = v.sub || '';
        h += '<div class="m-tx' + (i === 0 ? ' fi' : '') + (i === g.r.length - 1 ? ' la' : '') + '" data-act="tx-open" data-id="' + esc(x.ID) + '"><span class="m-tt">' + esc(x.Waktu.substr(11, 5)) + '</span><span class="m-tl2"></span><div class="m-ti">' + v.ico + '</div>' +
          '<div class="m-tm"><div class="m-tn">' + esc(v.title) + '</div>' + (item ? '<div class="m-tk">' + esc(item) + '</div>' : '') + (meta && !item ? '<div class="m-tc">' + esc(meta) + '</div>' : '') + '</div>' +
          '<div class="m-ta ' + (v.sign > 0 ? 'in' : (v.sign < 0 ? 'out' : '')) + '">' + (M.hide ? '••••' : esc(X.signAmt(v, x.Jumlah))) + '</div></div>';
      });
    });
    return h;
  }
  function detail(w) {
    var c = w.cards[Math.min(M.di || 0, w.cards.length - 1)]; if (!c) return '<div class="m-empty">' + T('empty') + '</div>';
    var it = accItem(c, w), ch = chFor('L2:x');
    return '<div class="a4"><div class="hcd st w4f' + (it.om ? ' ob' : '') + '" style="--w1:' + it.w[0] + ';--w2:' + it.w[1] + ';--ch:' + ch + 'px">' + face(it) + '</div><div class="m-sh a4h"><h2>' + L('Transaksi akun', 'Account transactions') + '</h2></div><div class="m-panel m-txp">' + accRows(c, w) + '</div></div>';
  }
  function dompet() {
    I.setData(I.build()); var d = D();
    if (M.wal && !wById(M.wal)) M.wal = null; if (M.wl2 && !wById(M.wl2)) M.wl2 = null;
    var cw = wById(M.wal || M.wl2); if (cw && !M.wk) M.wk = catOf(cw); if (cw && M.wk !== catOf(cw)) M.wk = catOf(cw);
    if (!M.wk) M.wk = 'aset'; if (!wsByCat(M.wk).length) { M.wk = M.wk === 'aset' ? 'liab' : 'aset'; }
    var tl, tot, info, key, w2 = M.wl2 && wById(M.wl2);
    if (M.wal) { var w4 = wById(M.wal); return '<div class="w4pg">' + detail(w4) + '</div>'; }
    if (w2) {
      if (w2.type === 'people') return '<div class="w4pg"><div class="w4cap"><div><small>' + (w2.sec === 'liab' ? T('totu') : T('tot')) + '</small><b>' + rp(w2.total) + '</b></div><div class="w4mi">' + T('npl', w2.cards.length) + '</div></div>' + peopleList(w2).replace(/<div class="m-panel w4sum">[\s\S]*?<\/span><\/div>/, '') + '<div class="m-brow">' + brk() + '</div></div>';
      key = 'L2:' + w2.id; tl = w2.sec === 'liab' ? T('totu') : T('tot'); tot = rp(w2.total); info = T('ncard', w2.cards.length);
    } else { key = 'L1:' + M.wk; var i = catInfo(M.wk); tl = i.tl; tot = i.tot; info = i.s.split(' · ').join('<br>'); }
    return '<div class="w4pg w4mod"><div class="w4cap"><div><small>' + tl + '</small><b>' + tot + '</b></div><div class="w4mi">' + info + '</div></div>' + skHTML(key, itemsFor(key)) + '<div class="m-brow">' + brk() + '</div></div>';
  }
  function brk() { return '<button class="m-rb m-panel" data-w4="back" aria-label="' + esc(T('back')) + '">' + IC.back + '</button><button class="m-rb m-panel" data-m="add" style="color:var(--accent)" aria-label="+">' + IC.plus + '</button>'; }

  /* ---------- Beranda: ganti blok dompet Net Worth dengan satu tumpukan ---------- */
  function home() {
    var h = X.m4.home0(), a = h.indexOf('<div class="m-wal m-hm" id="m-nwal">'), b = h.indexOf('<div class="m-qk m-panel">');
    if (a < 0 || b < 0 || b < a) return h;
    return h.slice(0, a) + '<div class="w4home" id="m-nwal">' + skHTML('home', itemsHome()) + '</div>' + h.slice(b);
  }

  /* ---------- bar atas per menu ---------- */
  function who() { var us = (S.M && S.M.users) || [S.cfg.user], all = (!S.owner || S.owner === 'Semua') && us.length > 1; return all ? us.slice(0, 2).reverse() : [I.curUser()]; }
  function topbar() {
    var tl = '<button class="m-avs" data-m="user" aria-label="' + esc(T('usr')) + '">' + who().map(function (u) { return I.avp(u); }).join('') + '</button>', tr = '', tt = '';
    /* v5.2.4: foto profil hanya di Beranda; menu lain memakai tombol kembali ke Beranda */
    if (S.tab !== 'beranda') tl = '<button class="m-bk" data-v52="home" aria-label="' + esc(T('back')) + '">' + IC.back + '</button>';
    if (S.tab === 'dompet' && (M.wl2 || M.wal)) tl = '<button class="m-bk" data-w4="back" aria-label="' + esc(T('back')) + '">' + IC.back + '</button>';
    if (S.tab === 'transaksi') { tt = '<div class="w4t"><b>' + esc(X.t('nav.tx')) + '</b></div>'; var q = X.m5t ? X.m5t.title() : '', m = /<div class="t5i">([\s\S]*)<\/div><\/div>\s*$/.exec(q); tr = m ? m[1] : ''; }
    else if (S.tab === 'laporan') tt = '<div class="w4t"><b>' + esc(X.t('nav.report')) + '</b></div>';
    else if (S.tab === 'dompet') { var cr = crumbOf(); tt = '<div class="w4t tcrm" data-w4crm="1"><b>' + esc(cr.lvl === 4 ? cr.acc : cr.lvl === 3 ? cr.sub : cr.cat) + '</b><span class="cv">' + IC.chev + '</span></div>'; tr = '<button class="m-ib" data-m="eye" style="color:var(--muted)" aria-label="Mata">' + (M.hide ? IC.eyeoff : IC.eye) + '</button>'; }
    return '<div class="m-top w4top"><div class="m-tl">' + tl + tt + '</div><div class="m-tr">' + tr + '</div></div>';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-v52="home"]'); if (!b) return; e.stopPropagation(); X.setTab('beranda'); window.scrollTo(0, 0); }, true);
  function crmClose() { var e = $('#w4crm'); if (e) e.remove(); }
  function crmOpen() {
    crmClose(); var cr = crumbOf(), it = [['home', T('tabs')[0]]]; if (cr.lvl >= 3) it.push(['cat', cr.cat]); if (cr.lvl >= 4) it.push(['sub', cr.sub]);
    var cur = cr.lvl === 2 ? cr.cat : cr.lvl === 3 ? cr.sub : cr.acc;
    document.body.insertAdjacentHTML('beforeend', '<div id="w4crm" class="w4crm m-panel">' + it.map(function (x, i) { return '<button data-w4go="' + x[0] + '" style="padding-left:' + (14 + i * 14) + 'px"><span>' + esc(x[1]) + '</span>' + IC.chev + '</button>'; }).join('') + '<div class="w4cur" style="padding-left:' + (14 + it.length * 14) + 'px"><b>' + esc(cur) + '</b></div></div>');
  }

  /* ---------- navigasi naik ---------- */
  function up() {
    if (S.tab !== 'dompet' || S.page) return false;
    if (M.wal) { M.wal = null; S.anim = 'back'; X.render(); window.scrollTo(0, 0); return true; }
    if (M.wl2) { M.wl2 = null; S.anim = 'back'; X.render(); window.scrollTo(0, 0); return true; }
    M.wk = null; X.setTab('beranda'); return true;
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-w4go]');
    if (g) { var v = g.dataset.w4go; crmClose(); if (v === 'home') { M.wk = null; M.wl2 = null; M.wal = null; X.setTab('beranda'); } else if (v === 'cat') { M.wl2 = null; M.wal = null; S.anim = 'back'; X.render(); } else { M.wal = null; S.anim = 'back'; X.render(); } return; }
    if (e.target.closest && e.target.closest('[data-w4crm]')) { $('#w4crm') ? crmClose() : crmOpen(); return; }
    var b = e.target.closest && e.target.closest('[data-w4="back"]'); if (b) { up(); return; }
    if (!(e.target.closest && e.target.closest('#w4crm'))) crmClose();
  }, true);


  /* ---------- dok bawah: pill + bar draf + bar aksi akun (+ bilah cari Transaksi) ---------- */
  var DKG = 10, DKB = 14, DKP = 68, probe = null;
  function sab() { if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:0;padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none'; document.body.appendChild(probe); } return (parseFloat(getComputedStyle(probe).paddingBottom) || 0) + (parseFloat(document.documentElement.style.getPropertyValue('--vvb')) || 0); }
  function dkLayout() {
    var bar = document.getElementById('m-bar'); if (!bar) return; var sb = sab(), away = bar.classList.contains('away'), mob = true;
    var yi = DKB + sb + DKP + DKG, y = away ? 20 + sb : yi;
    ['w4dft', 'w4a4'].forEach(function (id) { var e = document.getElementById(id); if (!e) return; var h = e.offsetHeight || 54; e.style.bottom = y + 'px'; y += h + DKG; yi += h + DKG; });
    var onTx = S.tab === 'transaksi' && !S.page, fb = 46;
    var r = document.documentElement; r.style.setProperty('--w4dock', (onTx ? yi + fb : yi) + 'px'); r.style.setProperty('--w4fb', y + 'px');
    var th = document.getElementById('t5h'); if (th) th.style.setProperty('--w4fb', y + 'px');
  }
  function a4barHTML() {
    var w = wById(M.wal), c = w && w.cards[Math.min(M.di || 0, w.cards.length - 1)]; if (!c) return '';
    return '<div class="w4a4" id="w4a4"><div></div><div class="w4a4r"><button class="w4ubah m-panel" data-m="edit">' + IC.edit + L('Ubah', 'Edit') + '</button><button class="m-rb m-panel" data-w4="log" style="color:var(--accent)" aria-label="+">' + IC.plus + '</button></div></div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-w4="log"]'); if (!b) return; var w = wById(M.wal), c = w && w.cards[Math.min(M.di || 0, w.cards.length - 1)];
    var ini = {jenis: 'Expense'}; if (c && w.type !== 'people') ini.dompet = c.n; if (X.m5c) X.m5c.open(ini); else X.openForm(ini);
  });
  /* draf (satu saja): bar di atas pill; isinya diatur oleh modul Catat */
  var DFT = null;
  function dftHTML(conf) {
    if (!DFT) return '';
    if (conf) return '<div class="w4dft cf" id="w4dft"><span>' + L('Buang draf ini?', 'Discard this draft?') + '</span><button data-w4d="yes">' + L('Buang', 'Discard') + '</button><button data-w4d="no">' + L('Batal', 'Cancel') + '</button></div>';
    return '<div class="w4dft" id="w4dft"><button class="dm" data-w4d="open"><i style="background:' + DFT.c + '"></i><span class="dtx"><b>' + L('Draf', 'Draft') + ' · ' + esc(DFT.n) + '</b><small>' + esc(DFT.s) + '</small></span><span class="dup">' + IC.chev + '</span></button><button class="dxb" data-w4d="x" aria-label="' + esc(L('Buang draf', 'Discard draft')) + '">×</button></div>';
  }
  function dftShow(conf) { var o = document.getElementById('w4dft'); if (o) o.remove(); var h = dftHTML(conf); if (h) document.body.insertAdjacentHTML('beforeend', h); dkLayout(); }
  function dftSet(d) { DFT = d || null; dftShow(); }
  document.addEventListener('click', function (e) {
    var x = e.target.closest && e.target.closest('[data-w4d]'); if (!x) return; e.stopPropagation(); var a = x.dataset.w4d;
    if (a === 'open') { if (X.m5c && X.m5c.resume) X.m5c.resume(); } else if (a === 'x') dftShow(true); else if (a === 'no') dftShow();
    else if (a === 'yes') { if (X.m5c && X.m5c.discard) X.m5c.discard(); dftSet(null); X.toast(L('Draf dibuang', 'Draft discarded')); }
  }, true);
  document.addEventListener('pointerdown', function (e) {
    var m = e.target.closest && e.target.closest('.w4dft .dm'); if (!m) return; var y0 = e.clientY;
    var up = function (ev) { document.removeEventListener('pointerup', up); if (y0 - ev.clientY > 28 && X.m5c && X.m5c.resume) { ev.preventDefault(); X.m5c.resume(); } };
    document.addEventListener('pointerup', up);
  });

  /* ---------- pasang ke v400 ---------- */
  X.m4.home0 = X.m4.home; X.m4.home = home;
  X.m4.dompet = dompet;
  var hd0 = X.m4.header; X.m4.header = function (t) { return S.tab === 'beranda' ? hd0.apply(this, arguments) : topbar(); };
  var nv0 = X.m4.nav; X.m4.nav = function (cur) { return nv0.call(this, cur); };
  var af0 = X.m4.after; X.m4.after = function () { var r = af0.apply(this, arguments); try { afterW(); } catch (e) {} return r; };
  var bk0 = X.m4.back; X.m4.back = function () { if (M.sheet || M.nw) return bk0.apply(this, arguments); if (up()) return true; return bk0.apply(this, arguments); };
  
  /* ---------- kunci gulir latar belakang saat ada overlay (form Catat, sheet) ---------- */
  var LK = false;
  function ovlOpen() {
    return !!((X.m5c && X.m5c.isOpen && X.m5c.isOpen()) || document.querySelector('#m-ovl .m-ov') || (X.m5t && X.m5t.state && X.m5t.state.sheet) || (X.pilih && X.pilih.isOn && X.pilih.isOn()));
  }
  function lock() {
    var on = ovlOpen(); if (on === LK) return; LK = on; document.documentElement.classList.toggle('w4lock', on);
    if (X.m5t && X.m5t.ext) X.m5t.ext(on);
  }
  function canScroll(el) { for (; el && el !== document.body && el.nodeType === 1; el = el.parentNode || el.host) { var cs = getComputedStyle(el), o = cs.overflowY, ox = cs.overflowX; if (((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) || ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 1)) return true; } return false; }
  document.addEventListener('touchmove', function (e) { if (!LK || e.touches.length > 1) return; var path = e.composedPath ? e.composedPath() : [e.target]; for (var i = 0; i < path.length; i++) { var el = path[i]; if (el === document.body || el === document) break; if (el.nodeType === 1 && canScroll(el)) return; } if (e.cancelable) e.preventDefault(); }, {passive: false, capture: true});
  new MutationObserver(function () { lock(); }).observe(document.body, {childList: true, subtree: true});
  setInterval(lock, 400);
  X.m4w = {int: {skHTML: skHTML, itemsFor: itemsFor, itemsHome: itemsHome, accItem: accItem, face: face, wById: wById, wsByCat: wsByCat, catInfo: catInfo, peopleList: peopleList, objFor: objFor, chFor: chFor, detail: detail, dkLayout: dkLayout, up: up, sty: sty}, lock: lock, dock: {layout: dkLayout, sab: sab}, draft: {set: dftSet}, back: up, topbar: topbar, state: SK, setObjMode: function (m) { OBMODE = m; try { localStorage.setItem('doit_ob', m); } catch (e) {} X.render(); }, objFor: objFor};
  function afterW() {
    crmClose(); var o = document.getElementById('w4a4'); if (o) o.remove();
    if (S.tab === 'dompet' && M.wal && !S.page && on()) document.body.insertAdjacentHTML('beforeend', a4barHTML());
    dkLayout();
  }
  (function () { var b = document.getElementById('m-bar'); var hook = function () { b = document.getElementById('m-bar'); if (!b) return false; new MutationObserver(dkLayout).observe(b, {attributes: true, attributeFilter: ['class']}); return true; }; if (!hook()) { var t = setInterval(function () { if (hook()) clearInterval(t); }, 300); } })();
  window.addEventListener('resize', dkLayout);
  /* v4.9.1: warna kartu akun (sesuai pengaturan palet/objek akun) untuk layar Tinjau */
  X.accCol = function (nama) { try { var ws = D().ws; for (var i = 0; i < ws.length; i++) for (var j = 0; j < ws[i].cards.length; j++) { var c = ws[i].cards[j]; if (c.n === nama) { var it = accItem(c, ws[i]); if (it && it.w) return it.w; } } } catch (e) {} return null; };
})();
