if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v50'] = '5.3.1';
/* Do it v5.2.9 - Beranda baru (HP): blok duotone mengikuti tema; carousel kartu Net Worth / Aset / Liabilitas
   (rasio kartu, aksen sendiri, "Valid from", foto per kartu); Menu Cepat; Pengingat dan Transaksi terbaru dalam kartu;
   bottom pill 3 modul. Data dan jalur simpan tidak berubah. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.m4.home || !X.m4w || !X.m4w.int || !X.x42) return;
  var S = X.S, C = X.C, I = X.m4.int, W = X.m4w.int, M = X.m4.state, IC = I.IC, esc = X.esc, Z = X.x42;
  function $(s, r) { return (r || document).querySelector(s); }
  function en() { return S.pref && S.pref.lang === 'en'; }
  function L(a, b) { return en() ? b : a; }
  var h0 = X.m4.home;

  /* ---------- data kartu ---------- */
  function short(n) { var a = Math.abs(n), s = n < 0 ? '−' : ''; return a >= 1e9 ? s + (a / 1e9).toFixed(1).replace('.', L(',', '.')) + L(' M', ' B') : a >= 1e6 ? s + Math.round(a / 1e5) / 10 + L('jt', 'M') : a >= 1e3 ? s + Math.round(a / 1e3) + L('rb', 'K') : s + Math.round(a); }
  function ytd(d) {
    try {
      var yr = +C.todayLocal().substr(0, 4), pv = C.balanceSheet(X.getLines(), S.M, (yr - 1) + '-12-31', d.f);
      if (!pv.aset.total && !pv.liabilitas.total) return null;
      var nw0 = pv.aset.total - pv.liabilitas.total, nw = d.aset - d.utang;
      return {d: nw - nw0, p: nw0 > 0 ? (nw - nw0) / nw0 * 100 : null};
    } catch (e) { return null; }
  }
  function firstDate(liab) {
    var m = '';
    Object.keys(S.tx).forEach(function (k) {
      var x = S.tx[k]; if (x.Status !== 'Aktif') return;
      if (liab && !(x.Jenis === 'Utang/Piutang' && /^Pinjam$/.test(x.SubJenis || ''))) return;
      var d = x.Waktu.substr(0, 10); if (!m || d < m) m = d;
    });
    if (!m && liab) return firstDate(false);
    return m ? m.substr(8, 2) + '/' + m.substr(5, 2) + '/' + m.substr(0, 4) : '–';
  }
  function nAkun(cat) { try { return I.items(W.wsByCat(cat)); } catch (e) { return 0; } }
  function nSub(cat) { try { return W.wsByCat(cat).length; } catch (e) { return 0; } }
  var ICON = {
    img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>'
  };

  /* ---------- foto kartu (per perangkat) ---------- */
  function bgKey(id) { return 'doit_cbg2_' + ((S.cfg && S.cfg.user) || '') + '_' + id; }
  /* v5.4.22: foto kartu & wallpaper disinkron lewat rc 'tampilan' (lokal hanya cache) */
  function rcId(kind, id) { return (kind === 'bg' ? 'BGK-' : 'WPP-') + ((S.cfg && S.cfg.user) || '') + (id ? '-' + id : ''); }
  function rcRec(key) { try { return X.rc.list('tampilan').filter(function (x) { return x.id === key; })[0] || null; } catch (e) { return null; } }
  function rcLoaded() { try { return !!(S.rencana && S.rencana.length); } catch (e) { return false; } }
  function fitImg(u, maxChars) {
    return new Promise(function (ok) { if (!u || u.length <= maxChars) return ok(u); var im = new Image(); im.onerror = function () { ok(u); };
      im.onload = function () { var q = .7, mx = Math.max(im.width, im.height), r; do { var sc = Math.min(1, mx / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); r = cv.toDataURL('image/jpeg', q); q -= .06; mx = Math.round(mx * .88); } while (r.length > maxChars && q > .25); ok(r); }; im.src = u; });
  }
  function rcPut(key, data) { try { if (data && data.jenis === 'wallpaper' && !data.img) return X.rc.save('tampilan', data, key); if (data && data.img) return fitImg(data.img, 32000).then(function (im) { var d = Object.assign({}, data, {img: im}); return X.rc.save('tampilan', d, key); }); var r = rcRec(key); if (r) return X.rc.remove(key); } catch (e) {} return Promise.resolve(); }
  function bgGet(id) {
    var r = rcRec(rcId('bg', id)); if (r && r.img) return {img: r.img, dim: r.dim, pos: r.pos};
    try { var o = JSON.parse(localStorage.getItem(bgKey(id)) || 'null'); return o && o.img ? o : null; } catch (e) { return null; }
  }
  function bgSet(id, o) { try { if (o && o.img) localStorage.setItem(bgKey(id), JSON.stringify(o)); else localStorage.removeItem(bgKey(id)); } catch (e) { if (o && o.img) { /* lokal penuh: tetap coba sinkron */ } }
    rcPut(rcId('bg', id), o && o.img ? {jenis: 'kartubg', img: o.img, dim: o.dim, pos: o.pos} : null).catch(function () {}); return true; }
  var SYN = 0;
  function syncUp() {
    if (SYN || !rcLoaded()) return; SYN = 1;
    ['nw', 'aset', 'liab'].forEach(function (k) { if (rcRec(rcId('bg', k))) return; try { var o = JSON.parse(localStorage.getItem(bgKey(k)) || 'null'); if (o && o.img) rcPut(rcId('bg', k), {jenis: 'kartubg', img: o.img, dim: o.dim, pos: o.pos}).catch(function () {}); } catch (e) {} });
  }
  function bgCss(o) {
    if (!o) return '';
    var dm = Math.max(0, Math.min(.85, (o.dim == null ? 30 : o.dim) / 100)), pos = {top: '0%', center: '50%', bottom: '100%'}[o.pos] || '50%';
    return 'background-image:linear-gradient(rgba(0,0,0,' + (dm * .7).toFixed(2) + '),rgba(0,0,0,' + dm.toFixed(2) + ')),url(\'' + o.img + '\');background-size:cover;background-position:50% ' + pos + ';';
  }

  /* v5.8.13: posisi data = waktu sinkron terakhir (atau sekarang) */
  function posData() { try { var t = S.lastSync ? new Date(S.lastSync) : new Date(), b = L(['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
    return ' · ' + L('posisi ', 'as of ') + t.getDate() + ' ' + b[t.getMonth()] + ' ' + t.getFullYear() + ', ' + ('0' + t.getHours()).slice(-2) + '.' + ('0' + t.getMinutes()).slice(-2); } catch (e) { return ''; } }
  /* ---------- kartu ---------- */
  function card(c, d) {
    if (!SYN) setTimeout(syncUp, 2500);
    var id = c.id, hide = !!M.hide, v = c.tot, subj, label, l, r2 = [L('Valid from', 'Valid from'), '01/11/2025'], pos = posData(), ph = bgGet(id), ic, title = c.n;
    if (id === 'nw') {
      var y = ytd(d), up = y && y.d >= 0;
      subj = esc(S.owner && S.owner !== 'Semua' ? S.owner : ((S.M && S.M.users) || [S.cfg.user]).slice(0, 2).reverse().join(' & '));
      label = L('Total kekayaan bersih', 'Total net worth') + pos; ic = 'NW';
      l = [L('Kenaikan sejak 1 Jan', 'Growth since 1 Jan'), y ? (hide ? '••••' : (up ? '+' : '−') + 'Rp ' + short(Math.abs(y.d)) + (y.p == null ? '' : ' · ' + Math.abs(y.p).toFixed(1).replace('.', L(',', '.')) + '%')) : '–'];
    } else if (id === 'aset') {
      subj = nSub('aset') + L(' kelompok', ' groups'); label = L('Total aset', 'Total assets') + pos; ic = IC.trend || '▲'; l = [L('Jumlah akun', 'Accounts'), nAkun('aset') + L(' akun', '')];
    } else if (id === 'bud') {
      subj = esc(c.s); label = c.lbl; ic = c.ic; l = c.l; r2 = c.r; if (hide) v = 'Rp ••••';
    } else if (id === 'inc' || id === 'exp') {
      subj = esc(c.s); label = id === 'inc' ? L('Total pemasukan', 'Total income') : L('Total pengeluaran', 'Total expenses'); ic = c.ic;
      var up2 = c.ch != null && c.ch >= 0, good = id === 'inc' ? up2 : !up2;
      l = [L('vs ', 'vs ') + c.prevName + (c.now ? L(' (tgl sama)', ' (same day)') : ''), c.ch == null ? '–' : (hide ? '••••' : (up2 ? '▲ +' : '▼ ') + Math.abs(c.ch).toFixed(1).replace('.', L(',', '.')) + '%')]; r2 = [L('Periode', 'Period'), c.s];
    } else {
      subj = L('Utang & cicilan', 'Debts & loans'); label = L('Total liabilitas', 'Total liabilities') + pos; ic = IC.loan || '▼'; l = [L('Jumlah akun', 'Accounts'), nAkun('liab') + L(' akun', '')];
    }
    var eye = '<button class="v5b v50-eye" data-m="eye" aria-label="' + L('Sembunyikan saldo', 'Hide balance') + '">' + (hide ? IC.eyeoff : IC.eye) + '</button>';
    return '<div class="v50-cd k-' + id + (ph ? ' hasph' : '') + '" data-v50="' + id + '"' + (id === 'nw' ? '' : ' role="button" tabindex="0"') + ' style="' + bgCss(ph) + '">' +
      '<div class="v5t"><span class="v5g">' + ic + '</span><span class="v5n"><b>' + esc(title) + '</b><small>' + subj + '</small></span><button class="v5b" data-v50x="photo" data-id="' + id + '" aria-label="' + L('Foto kartu', 'Card photo') + '">' + ICON.img + '</button>' + eye + '</div>' +
      '<div class="v5a"><small>' + label + '</small><div class="v5m">' + v + '</div></div>' +
      '<div class="v5w"></div><div class="v5f"><div><small>' + esc(l[0]) + '</small><b>' + esc(l[1]) + '</b></div><div class="r"><small>' + esc(r2[0]) + '</small><b>' + esc(r2[1]) + '</b></div></div></div>';
  }


  /* ---------- v5.5.70: kartu Pemasukan & Pengeluaran + hero modul ---------- */
  var MONN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function ymNow() { return C.todayLocal().substr(0, 7); }
  function ymOf(y, m) { var D = new Date(y, m, 1); return D.getFullYear() + '-' + (D.getMonth() < 9 ? '0' : '') + (D.getMonth() + 1); }
  function mtot(j, ym, maxDay) {
    var t = 0; Object.keys(S.tx).forEach(function (id) { var x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== j || x.Waktu.substr(0, 7) !== ym) return; if (X.a5 && X.a5.owned && !X.a5.owned(x)) return; if (maxDay && +x.Waktu.substr(8, 2) > maxDay) return; t += +x.Jumlah || 0; });
    return t;
  }
  function flowItem(id, o) {
    o = o || {}; var j = id === 'inc' ? 'Income' : 'Expense', ym = o.ym || ymNow(), now = ym === ymNow(), y = +ym.substr(0, 4), m = +ym.substr(5, 2) - 1;
    var last = now ? +C.todayLocal().substr(8, 2) : new Date(y, m + 1, 0).getDate(), T = mtot(j, ym), pym = ymOf(y, m - 1), P = mtot(j, pym, last), ch = P ? (T - P) / P * 100 : null;
    return {id: id, kind: id, w: ['var(--wal1)', 'var(--wal2)'], ic: id === 'inc' ? (IC['in'] || '▲') : (IC.out || '▼'), n: id === 'inc' ? L('Pemasukan', 'Income') : L('Pengeluaran', 'Expenses'), s: MONN[m] + ' ' + y, tot: I.rp(T), ch: ch, now: now, prevName: MONN[(m + 11) % 12], T: T};
  }
  function heroHTML(id, o) {
    var d = I.data(), c = id === 'inc' || id === 'exp' ? flowItem(id, o) : W.itemsHome().filter(function (x) { return x.id === id; })[0];
    return c ? '<div class="v50-hero" data-hero="' + id + '">' + card(c, d) + '</div>' : '';
  }

  /* ---------- Transaksi terbaru ---------- */
  function dayLbl(d) {
    var t = C.todayLocal(); if (d === t) return L('Hari ini', 'Today');
    try { if (X.C2 && X.C2.addDays(t, -1) === d) return L('Kemarin', 'Yesterday'); } catch (e) {}
    return C.fmtTgl ? C.fmtTgl(d) : d;
  }
  function recentCard() {
    var f = I.data().f, rows = C.recent(S.tx, function (x) { return !f || !x.PemilikDompet || x.PemilikDompet === f.pemilik; }, 300).slice(0, 10), groups = [], gi = {}, tot = {};
    rows.forEach(function (x) { var d = x.Waktu.substr(0, 10); if (gi[d] == null) { gi[d] = groups.length; groups.push({d: d, r: []}); tot[d] = {i: 0, o: 0}; } groups[gi[d]].r.push(x); });
    Object.keys(S.tx).forEach(function (id) {
      var x = S.tx[id]; if (x.Status !== 'Aktif') return; var o = tot[x.Waktu.substr(0, 10)]; if (!o || X.isNonOp(x.KodeAkun)) return;
      if (x.Jenis === 'Income') o.i += +x.Jumlah; else if (x.Jenis === 'Expense') o.o += +x.Jumlah; else if (x.Jenis === 'Transfer' && +x.BiayaAdmin) o.o += +x.BiayaAdmin;
    });
    var K = X.t5k, h = '', nfm = function (n) { return C.fmtNum(Math.round(Math.abs(+n))); };
    groups.forEach(function (g) {
      var o = tot[g.d], net = o.i - o.o;
      h += '<div class="v5ndh"><span>' + esc(dayLbl(g.d)).toUpperCase() + '</span><span>' + (o.i || o.o ? (M.hide ? '••••' : (net < 0 ? '−' : '+') + 'Rp ' + nfm(net)) : '') + '</span></div>';
      g.r.forEach(function (x) {
        var v = K ? K.vw(x) : X.txView(x), k = K ? K.kind(x) : 'other', sg = v.sign > 0 ? '+' : v.sign < 0 ? '−' : '';
        var meta = [x.Waktu.substr(11, 5), v.cat && v.cat !== v.title ? v.cat : '', x.Jenis === 'Transfer' ? '' : (x.Dompet || '')].filter(Boolean);
        h += '<div class="v5nr k-' + k + '" data-act="tx-open" data-id="' + esc(x.ID) + '"><span class="v5ni">' + (K ? (K.TI[k] || K.TI.other) : '') + '</span><span class="v5nt"><b>' + esc(v.title) + '</b><small>' + esc(meta.join(' · ')) + '</small></span><span class="v5na">' + (M.hide ? '••••' : sg + 'Rp ' + nfm(x.Jumlah)) + '</span></div>';
      });
    });
    if (!rows.length) h = '<div class="m-empty">' + L('Belum ada transaksi.', 'No transactions yet.') + '</div>';
    return '<div class="v5c v5tx v5nota"><div class="v5nh"><div class="v5nrh">' + L('NOTA TERAKHIR', 'LATEST RECEIPT') + '<b>' + L('Transaksi terbaru', 'Recent transactions') + '</b><span>' + rows.length + L(' transaksi', ' transactions') + '</span></div><button class="v5nsa" data-act="tab" data-v="transaksi">' + L('Lihat semua', 'See all') + ' ›</button></div><div class="v5nds"></div>' + h + '<div class="v5nbc"></div><div class="v5nty">' + L('TERIMA KASIH · DO IT', 'THANK YOU · DO IT') + '</div></div>';
  }
  function remCard(r) {
    if (!r) return '';
    var cnt = (r.match(/<span class="x-mut">([^<]*)<\/span>/) || [])[1] || '', g = r.indexOf('<div class="rm-grid">'), tiles = g >= 0 ? r.slice(g) : '';
    var n = (tiles.match(/class="m-panel rm-t/g) || []).length;
    return '<div class="v5c v5rem"><div class="v5h"><b>' + L('Pengingat', 'Reminders') + '</b><span>' + esc(cnt) + (n > 1 ? L(' · geser ›', ' · swipe ›') : '') + '</span></div>' + tiles + (n > 1 ? '<div class="v50-dots v5rd" id="v5rd">' + new Array(n + 1).join('<i></i>').replace('<i>', '<i class="on">') + '</div>' : '') + '</div>';
  }

  /* ---------- susun Beranda ---------- */
  X.m4.home = function () {
    var h = h0.apply(this, arguments);
    try {
      var g = h.match(/<div class="m-gr">[\s\S]*?<\/div>/), a = h.indexOf('<div class="w4home"'), q = h.indexOf('<div class="m-panel x-qk');
      if (!g || a < 0 || q < a) return h;
      var rr = h.search(/<div class="m-sh"><h2>(Pengingat|Reminders)</), last = h.lastIndexOf('<div class="m-sh">');
      var quick = h.slice(q, rr >= 0 ? rr : last), rem = rr >= 0 ? h.slice(rr, last) : '', items = W.itemsHome().concat([flowItem('inc'), flowItem('exp')]), d = I.data();
      var top = '<section class="v50-top">' + g[0] + '<div class="v50-car" id="v50car">' + items.map(function (c) { return card(c, d); }).join('') + '</div><div class="v50-dots" id="v50dots">' + items.map(function (c, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div></section>';
      return h.slice(0, h.indexOf(g[0])) + top + quick + remCard(rem) + recentCard();
    } catch (e) { return h; }
  };

  /* ---------- interaksi ---------- */
  function openPort(id) { M.wk = id === 'liab' ? 'liab' : 'aset'; M.wl2 = null; M.wal = null; M.q = ''; S.anim = 'fwd'; X.setTab('dompet'); }
  var TMP = null, CUR = 'nw', DIRTY = {};
  var CK = ['nw', 'aset', 'liab', 'bud', 'inc', 'exp'];
  function photoHTML() {
    var id = CUR, o = TMP[id] || {}, names = {nw: 'Net Worth', aset: L('Aset', 'Assets'), liab: L('Liabilitas', 'Liabilities'), bud: 'Budget', inc: L('Pemasukan', 'Income'), exp: L('Pengeluaran', 'Spending')};
    var tabs = CK.map(function (k) { return '<button class="v5pt' + (k === id ? ' on' : '') + '" data-v50x="ptab" data-id="' + k + '">' + names[k] + '</button>'; }).join('');
    var pos = ['top', 'center', 'bottom'].map(function (p) { return '<button class="v5pt' + ((o.pos || 'center') === p ? ' on' : '') + '" data-v50x="ppos" data-id="' + p + '">' + ({top: L('Atas', 'Top'), center: L('Tengah', 'Center'), bottom: L('Bawah', 'Bottom')})[p] + '</button>'; }).join('');
    var prev = '<div class="v50-cd v5pv k-' + id + '" style="' + bgCss(o.img ? o : null) + '"><div class="v5t"><span class="v5g">' + ({nw: 'NW', aset: '▲', liab: '▼', bud: '◔', inc: '▲', exp: '▼'}[id] || '•') + '</span><span class="v5n"><b>' + names[id] + '</b></span></div><div class="v5a"><div class="v5m">Rp 123.456.789</div></div><div class="v5w"></div><div class="v5f"><div></div><div class="r"><small>Valid from</small><b>01/01/2026</b></div></div></div>';
    return '<h3>' + L('Foto kartu', 'Card photo') + '</h3><div class="m-sub">' + L('Foto hanya tersimpan di HP ini. Teks tetap terbaca karena latar digelapkan.', 'Saved on this phone only. Text stays readable because the photo is darkened.') + '</div>' +
      '<div class="v5ptabs">' + tabs + '</div>' + prev +
      '<div class="v5prow"><label class="v5pb">' + ICON.img + ' ' + L('Pilih dari galeri', 'Choose from gallery') + '<input type="file" accept="image/*" hidden data-v50f="1"></label>' + (o.img ? '<button class="v5pb dn" data-v50x="pdel">' + L('Hapus', 'Remove') + '</button>' : '') + '</div>' +
      (o.img ? '<div class="x-fld"><label>' + L('Gelapkan latar', 'Darken') + ' · <span id="v5dv">' + (o.dim == null ? 30 : o.dim) + '</span>%</label><input type="range" min="10" max="80" value="' + (o.dim == null ? 45 : o.dim) + '" data-v50x="pdim" class="x-rng"></div><div class="v5ptabs">' + pos + '</div>' : '') +
      Z.foot('<button class="x-b2" data-v50x="pcancel">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-v50x="psave">' + L('Simpan', 'Save') + '</button>');
  }
  function openPhoto(id) {
    TMP = {}; CK.forEach(function (k) { var o = bgGet(k); TMP[k] = o ? {img: o.img, dim: o.dim, pos: o.pos} : {}; }); CUR = id || 'nw'; DIRTY = {};
    Z.sheet('v50p', photoHTML());
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-v50x]');
    if (b) {
      e.stopPropagation(); var a = b.getAttribute('data-v50x'), id = b.getAttribute('data-id');
      if (a === 'hap') { var on = !hapOn(); try { localStorage.setItem('doit_hap', on ? '1' : '0'); } catch (x) {} b.classList.toggle('on', on); b.setAttribute('aria-checked', on); try { on && navigator.vibrate && navigator.vibrate(12); } catch (x) {} return; }
      if (a === 'photo') return openPhoto(id);
      if (!TMP) return;
      if (a === 'ptab') { CUR = id; Z.resheet(photoHTML()); }
      else if (a === 'ppos') { TMP[CUR].pos = id; DIRTY[CUR] = 1; Z.resheet(photoHTML()); }
      else if (a === 'pdel') { TMP[CUR] = {}; DIRTY[CUR] = 1; Z.resheet(photoHTML()); }
      else if (a === 'pcancel') { TMP = null; Z.close(); }
      else if (a === 'psave') {
        var ok = true; CK.forEach(function (k) { if (DIRTY[k]) ok = bgSet(k, TMP[k] && TMP[k].img ? TMP[k] : null) && ok; });
        TMP = null; if (!ok) X.toast(L('Foto terlalu besar untuk disimpan', 'Photo too large to save'));
        Z.close(function () { X.render(); });
      }
      return;
    }
    /* v5.2.9: kartu hanya digeser; ketuk kartu tidak membuka halaman lain */
  }, true);
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-v50x="pdim"]') || !TMP) return;
    TMP[CUR].dim = +el.value; DIRTY[CUR] = 1; var s = $('#v5dv'); if (s) s.textContent = el.value; var pv = $('.v5pv'); if (pv) pv.setAttribute('style', bgCss(TMP[CUR]));
  });
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-v50f]') || !el.files || !el.files[0] || !TMP) return;
    Z.shrinkImg(el.files[0], 800, .72).then(function (u) { return fitImg(u, 32000); }).then(function (img) { var o = TMP[CUR]; o.img = img; if (o.dim == null) o.dim = 28; if (!o.pos) o.pos = 'center'; DIRTY[CUR] = 1; Z.resheet(photoHTML()); }).catch(function () { X.toast(L('Foto tidak bisa dibaca', 'Could not read the photo')); });
  });
  



  /* v5.5.70: ketuk kartu Beranda = masuk modulnya; Net Worth = kartu melayang dengan latar buram */
  function flClose() { var o = document.getElementById('v50fl'); if (!o) return; o.classList.remove('on'); var c = o.firstChild; if (c) c.style.transform = 'none'; setTimeout(function () { o.remove(); }, 320); }
  function flOpen(el) {
    flClose(); var r = el.getBoundingClientRect(), o = document.createElement('div'); o.id = 'v50fl'; o.className = 'v50-fl';
    var c = el.cloneNode(true); c.classList.add('fl'); c.removeAttribute('role'); c.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;margin:0;z-index:2;';
    o.appendChild(c); document.body.appendChild(o);
    requestAnimationFrame(function () { requestAnimationFrame(function () { o.classList.add('on'); var sc = Math.min(1.1, (window.innerWidth - 16) / r.width), dy = window.innerHeight * .42 - (r.top + r.height / 2); c.style.transform = 'translateY(' + dy + 'px) scale(' + sc + ')'; }); });
    o.addEventListener('click', function (e) { if (e.target.closest('[data-m],[data-v50x]')) return; flClose(); });
  }
  document.addEventListener('click', function (e) {
    var cd = e.target.closest && e.target.closest('.v50-car .v50-cd[data-v50]'); if (!cd || e.target.closest('[data-m],[data-v50x]')) return;
    var id = cd.getAttribute('data-v50'); e.stopPropagation();
    if (id === 'nw') flOpen(cd); else if (id === 'aset') openPort('aset'); else if (id === 'liab') Z.go('l5'); else if (id === 'inc') Z.go('f5inc'); else if (id === 'exp') Z.go('f5exp');
  }, true);
  var HERO = {card: card, hero: heroHTML, flow: flowItem, ym: ymOf};

  /* ---------- v5.2.9 wallpaper latar lengkung (per perangkat) ---------- */
  var WPS = ['cahaya', 'garis', 'gelombang', 'foto'];
  function wpKey() { return 'doit_wp_' + ((S.cfg && S.cfg.user) || ''); }
  function wpGet() {
    try { var o = JSON.parse(localStorage.getItem(wpKey()) || 'null'); return o && WPS.indexOf(o.t) >= 0 ? o : {t: 'cahaya'}; } catch (e) { return {t: 'cahaya'}; } }
  function wpSet(o) { try { localStorage.setItem(wpKey(), JSON.stringify(o)); } catch (e) {} return true; }
  var WAVE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 470 360' preserveAspectRatio='none'%3E%3Cpath d='M0 200C80 150 160 250 250 200S400 140 470 190V360H0Z' fill='%23fff' fill-opacity='.07'/%3E%3Cpath d='M0 250C90 210 170 300 260 250S410 200 470 240V360H0Z' fill='%23fff' fill-opacity='.07'/%3E%3Cpath d='M0 120C100 70 180 170 270 120S410 60 470 110V0H0Z' fill='%23fff' fill-opacity='.05'/%3E%3C/svg%3E\") 0 0/100% 100% no-repeat";
  function wpLayers(o) {
    var t = (o && o.t) || 'cahaya';
    if (t === 'garis') return 'repeating-linear-gradient(135deg,rgba(255,255,255,.06) 0 2px,transparent 2px 16px),radial-gradient(230px 230px at 78% 12%,rgba(255,255,255,.14),transparent 68%)';
    if (t === 'gelombang') return WAVE;
    if (t === 'foto' && o.img) { var dm = (o.dim == null ? 38 : +o.dim) / 100, im = (+o.blur ? BLR[blk(o)] : '') || o.img; if (+o.blur && !BLR[blk(o)]) blurImg(o); return 'linear-gradient(180deg,rgba(0,0,0,' + dm.toFixed(2) + '),rgba(0,0,0,' + (dm * .55).toFixed(2) + ') 55%,rgba(0,0,0,' + (dm * .3).toFixed(2) + ')),url("' + im + '") center/cover no-repeat'; }
    return 'radial-gradient(260px 260px at 78% 14%,rgba(255,255,255,.2),transparent 68%),radial-gradient(220px 220px at 0% 0%,rgba(255,255,255,.15),transparent 70%)';
  }
  /* v5.2.9: blur foto wallpaper dihitung sekali lewat canvas (cache di memori) */
  var BLR = {}, BLQ = {};
  function blk(o) { return (o.img || '').length + ':' + (o.img || '').slice(-24) + ':' + o.blur; }
  function blurImg(o) {
    var k = blk(o); if (BLQ[k]) return; BLQ[k] = 1; var im = new Image();
    im.onload = function () { try { var c = document.createElement('canvas'), w = im.width, h = im.height, px = +o.blur, x = c.getContext('2d'); c.width = w; c.height = h;
      if (typeof x.filter === 'string') { x.filter = 'blur(' + px + 'px)'; x.drawImage(im, -px * 2, -px * 2, w + px * 4, h + px * 4); }
      else { var s = Math.max(1, Math.round(px / 2)), t = document.createElement('canvas'); t.width = Math.max(8, Math.round(w / (s * 2))); t.height = Math.max(8, Math.round(h / (s * 2))); t.getContext('2d').drawImage(im, 0, 0, t.width, t.height); x.imageSmoothingEnabled = true; x.drawImage(t, 0, 0, w, h); }
      BLR[k] = c.toDataURL('image/jpeg', .8); } catch (e) { BLR[k] = o.img; }
      wpApply(); if (WT && WT.t === 'foto') { var g = document.querySelector('.v5wg'); if (g) Z.resheet(wpHTML()); } };
    im.src = o.img;
  }
  function wpApply() { document.documentElement.style.setProperty('--wpl', wpLayers(wpGet())); }
  var WT = null;
  function wpHTML() {
    var names = {cahaya: L('Cahaya', 'Glow'), garis: L('Garis', 'Lines'), gelombang: L('Gelombang', 'Waves'), foto: L('Foto', 'Photo')};
    var tiles = WPS.map(function (k) { return '<button class="v5wt' + (WT.t === k ? ' on' : '') + '" data-v50x="wpsel" data-id="' + k + '"><span style="background:' + wpLayers(k === 'foto' ? WT : {t: k}) + ',linear-gradient(160deg,var(--wal1),var(--wal2))"></span>' + names[k] + '</button>'; }).join('');
    return '<h3 class="x-sh-t">' + L('Latar & wallpaper', 'Background & wallpaper') + '</h3><div class="x-sh-s">' + (X.gl && X.gl.on() ? L('Dengan gaya kaca, foto menjadi latar seluruh aplikasi (HP & desktop) dengan blur dan gelap yang bisa diatur. Pilihan lain = campuran navy-maroon. Tersimpan di perangkat ini.', 'With the glass style the photo becomes the whole-app background, with adjustable blur and darkness. Other options = navy-maroon mix. Saved on this device.') : L('Lengkung tetap; isinya bisa diganti. Berlaku di Beranda dan Transaksi, tersimpan di perangkat ini.', 'The curve stays; its fill can change. Applies to Home and Transactions, saved on this device.')) + '</div><div class="v5wg">' + tiles + '</div>' +
      '<div class="v5prow"><label class="v5pb">' + ICON.img + ' ' + L('Pilih foto sendiri', 'Choose own photo') + '<input type="file" accept="image/*" hidden data-v50w="1"></label></div>' +
      (WT.t === 'foto' && WT.img ? '<div class="x-fld"><label>' + L('Kegelapan', 'Darkness') + ' · <span id="v5wd">' + (WT.dim == null ? 38 : WT.dim) + '</span>%</label><input type="range" min="0" max="80" value="' + (WT.dim == null ? 38 : WT.dim) + '" data-v50y="dim" class="x-rng"></div><div class="x-fld"><label>Blur · <span id="v5wb">' + (+WT.blur || 0) + '</span>px</label><input type="range" min="0" max="20" value="' + (+WT.blur || 0) + '" data-v50y="blur" class="x-rng"></div>' : '') +
      Z.foot('<button class="x-b2" data-v50x="wpcancel">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-v50x="wpsave">' + L('Terapkan', 'Apply') + '</button>');
  }
  function openWp() { var o = wpGet(); WT = {t: o.t, img: o.img, dim: o.dim, blur: o.blur}; Z.sheet('v50w', wpHTML()); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-v50x^="wp"]'); if (!b) return; e.stopPropagation(); var a = b.getAttribute('data-v50x'), id = b.getAttribute('data-id');
    if (a === 'wp') return openWp(); if (!WT) return;
    if (a === 'wpsel') { if (id === 'foto' && !WT.img) { var f = document.querySelector('[data-v50w]'); if (f) f.click(); return; } WT.t = id; Z.resheet(wpHTML()); }
    else if (a === 'wpcancel') { WT = null; Z.close(); }
    else if (a === 'wpsave') { var ok = wpSet(WT.t === 'foto' && !WT.img ? {t: 'cahaya'} : {t: WT.t, img: WT.img, dim: WT.dim, blur: WT.blur}); WT = null; if (!ok) X.toast(L('Foto terlalu besar untuk disimpan', 'Photo too large to save')); wpApply(); Z.close(); }
  }, true);
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-v50w]') || !el.files || !el.files[0] || !WT) return;
    Z.shrinkImg(el.files[0], 1000, .74).then(function (u) { return fitImg(u, 32000); }).then(function (img) { WT.t = 'foto'; WT.img = img; Z.resheet(wpHTML()); }).catch(function () { X.toast(L('Foto tidak bisa dibaca', 'Could not read the photo')); });
  });
  wpApply();
  /* v5.2.9: geser kegelapan & blur -> pratinjau langsung di lengkung */
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-v50y]') || !WT) return; var k = el.getAttribute('data-v50y'); WT[k] = +el.value;
    var sp = document.getElementById(k === 'dim' ? 'v5wd' : 'v5wb'); if (sp) sp.textContent = el.value;
    document.documentElement.style.setProperty('--wpl', wpLayers(WT));
    var tl = document.querySelector('.v5wt[data-id="foto"] span'); if (tl) tl.style.background = wpLayers(WT) + ',linear-gradient(160deg,var(--wal1),var(--wal2))';
  });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-v50x="wpcancel"]'); if (b) setTimeout(wpApply, 0); }, true);

  /* v5.2.9: pill bawah mengikuti area yang benar-benar terlihat (bilah browser/navigasi) sejak awal */
  function vvFix() {
    var v = window.visualViewport, d = v ? Math.round(window.innerHeight - v.height - v.offsetTop) : 0;
    if (d < 0 || d > 200) d = 0;
    var cur = document.documentElement.style.getPropertyValue('--vvb'); if (cur !== d + 'px') document.documentElement.style.setProperty('--vvb', d + 'px');
  }
  vvFix(); [150, 500, 1200, 2500].forEach(function (t) { setTimeout(vvFix, t); });
  window.addEventListener('resize', vvFix); window.addEventListener('pageshow', vvFix); window.addEventListener('orientationchange', vvFix);
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', vvFix); window.visualViewport.addEventListener('scroll', vvFix); }
  window.addEventListener('scroll', vvFix, {passive: true});

  /* ---------- indikator, batas duotone, label bar ---------- */
  function dotsOf(sc, dots, w) {
    var cs = sc.children, step = w || (cs.length > 1 ? cs[1].offsetLeft - cs[0].offsetLeft : sc.clientWidth), n = Math.max(0, Math.min(cs.length - 1, Math.round(sc.scrollLeft / (step || 1))));
    [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === n); });
  }
  function sync() {
    var top = $('.v50-top'), tx2 = !top && $('#t5.v52 .t5sheet'), tx = !top && !tx2 && $('#t5.v51 .t5sheet'), mt = $('.m-top') || $('.app > header.top'), mob = !!(X.m4 && X.m4.on && X.m4.on());
    /* v5.2.9: semua halaman lain (HP) memakai lengkung lebar yang sama di belakang header */
    var gen = !top && !tx2 && !tx && mob && !!mt && !document.querySelector('#m5c.on');
    document.body.classList.toggle('v50h', !!top || !!tx || !!tx2 || gen); document.body.classList.toggle('v51t', !!tx); document.body.classList.toggle('v52t', !!tx2); document.body.classList.toggle('v52g', gen);
    var a5h = gen && ($('.a5hero') || $('.h5cal')), a5s = gen && $('.a5sheet'); document.body.classList.toggle('v55', !!a5h); document.documentElement.classList.toggle('v52lock', !!tx2 || !!a5s);
    if (tx2) { var ty2 = $('#t5tkt'); if (ty2) document.documentElement.style.setProperty('--v50-h', (ty2.getBoundingClientRect().bottom + (window.pageYOffset || 0) + 26).toFixed(1) + 'px'); }
    if (gen && a5h) { var a5b = a5h.classList.contains('h5cal') ? a5h : ($('#a5acts') || a5h); document.documentElement.style.setProperty('--v50-h', (a5b.getBoundingClientRect().bottom + (window.pageYOffset || 0) + (a5s ? 30 : 46)).toFixed(1) + 'px'); }
    else if (gen && ((window.pageYOffset || 0) < 4 || mt.classList.contains('m-top'))) document.documentElement.style.setProperty('--v50-h', (mt.getBoundingClientRect().bottom + (window.pageYOffset || 0) + 50).toFixed(1) + 'px');
    if (!tx) { document.body.classList.remove('v51c'); var ob0 = document.querySelector('body > #t5cb'); if (ob0) ob0.remove(); }
    if (tx) {
      var tb = $('#t5cb'), mt = $('.m-top'), hb = mt ? mt.getBoundingClientRect().bottom + (window.pageYOffset || 0) : 70, F = 120, rt = tx.getBoundingClientRect().top, ys = window.pageYOffset || 0;
      var cmp = !!tb && rt <= F;
      document.body.classList.toggle('v51c', cmp);
      var ob = document.querySelector('body > #t5cb'); if (ob && tb && ob !== tb) ob.remove();
      if (cmp && tb && tb.parentNode !== document.body) document.body.appendChild(tb);
      if (cmp) { tb.style.top = '14px'; document.documentElement.style.setProperty('--v50-h', F + 'px'); }
      else document.documentElement.style.setProperty('--v50-h', (rt + ys).toFixed(1) + 'px');
    }
    if (top) {
      var c0 = top.querySelector('.v50-cd'), r = c0 ? c0.getBoundingClientRect() : top.getBoundingClientRect(), y = (window.pageYOffset || 0);
      document.documentElement.style.setProperty('--v50-h', (c0 ? top.getBoundingClientRect().bottom + y : r.top + y).toFixed(1) + 'px');
      [['#v50car', '#v50dots'], ['.v5rem .rm-grid', '#v5rd']].forEach(function (p) {
        var sc = $(p[0]), dots = $(p[1]); if (!sc || !dots || sc._v50) return; sc._v50 = 1; sc.addEventListener('scroll', function () { dotsOf(sc, dots); }, {passive: true});
      });
    }
    /* v5.2.9: label tab ke-4 diatur f526.js (Pengaturan) */
  }
  var app = document.getElementById('app') || document.body, q = false;
  if (window.MutationObserver) {
    new MutationObserver(function () { if (!q) { q = true; requestAnimationFrame(function () { q = false; sync(); }); } }).observe(app, {childList: true, subtree: true});
    var bi = setInterval(function () { var b = $('#m-bar'); if (!b) return; clearInterval(bi); new MutationObserver(function () { sync(); }).observe(b, {childList: true, subtree: true, characterData: true}); sync(); }, 300);
  }
  window.addEventListener('resize', sync); window.addEventListener('scroll', function () { if (!q2) { q2 = true; requestAnimationFrame(function () { q2 = false; if (document.body.classList.contains('v51t')) sync(); }); } }, {passive: true}); var q2 = false; setTimeout(sync, 300);
  /* v5.2.9: sakelar getar tombol (Pengaturan) */
  function hapOn() { try { return localStorage.getItem('doit_hap') !== '0'; } catch (e) { return true; } }
  var prevSet = X.hooks.settingsTop;
  X.hooks.settingsTop = function () {
    return (prevSet ? prevSet() : '') + '<div class="card"><button class="v5hap v5wrow" data-v50x="wp"><div class="grow"><b>' + L('Latar & wallpaper', 'Background & wallpaper') + '</b><small>' + L('Ganti isi lengkung di Beranda dan Transaksi', 'Change the curve fill on Home and Transactions') + '</small></div><span class="v5ch">›</span></button></div>' + '<div class="card"><div class="v5hap"><div class="grow"><b>' + L('Getar tombol', 'Key vibration') + '</b><small>' + L('Getar saat mengetik di keypad Catat (Android)', 'Vibrate on Record keypad (Android)') + '</small></div><button class="v5sw' + (hapOn() ? ' on' : '') + '" data-v50x="hap" role="switch" aria-checked="' + hapOn() + '"><i></i></button></div></div>';
  };
  X.v50 = {wp: {get: wpGet, apply: wpApply}, sync: sync, bg: {get: bgGet, set: bgSet}, short: short, card: card, hero: heroHTML, flow: flowItem, ym: ymOf};
})();
