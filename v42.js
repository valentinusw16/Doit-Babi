if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v42'] = '4.2.0';
/* Do it v4.2.0 - tampilan baru menyeluruh (HP; di layar lebar tampil sebagai kolom tengah).
   Bar atas Beranda (jam + lonceng), Beranda (tumpukan, ikon cepat, Pengingat), Portofolio (ringkasan + tumpukan),
   latar kartu Net Worth, sheet seragam, More, dan kerangka halaman v4.2.0 (data & jalur simpan tetap yang lama). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.m4.int || !X.m4w || !X.m4w.int) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, I = X.m4.int, W = X.m4w.int, M = X.m4.state, IC = I.IC, T = I.T;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function en() { return S.pref && S.pref.lang === 'en'; }
  function L(a, b) { return en() ? b : a; }
  function rp(n) { return I.rp(n); }
  function hide() { return !!M.hide; }
  function sr(n) { if (hide()) return '••••'; var a = Math.abs(n), s = n < 0 ? '−' : ''; return a >= 1e9 ? s + (a / 1e9).toFixed(1).replace('.', L(',', '.')) + L(' M', ' B') : a >= 1e6 ? s + (a / 1e6).toFixed(1).replace('.', L(',', '.')) + L(' jt', ' M') : a >= 1e3 ? s + Math.round(a / 1e3) + L(' rb', 'K') : s + Math.round(a); }
  var dn = function (q) { return X.dn ? X.dn(q) : q; };
  var P = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var IX = {
    bud: P('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="m3.5 8 8.5 6 8.5-6"/><path d="M8 3.5h8"/>'),
    scale: P('<path d="M12 4v16M7 20h10M5 8h14M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z"/>'),
    out: P('<path d="M12 20V7"/><path d="M6.5 12.5 12 7l5.5 5.5"/><path d="M5 4h14"/>'),
    inn: P('<path d="M12 4v13"/><path d="M6.5 11.5 12 17l5.5-5.5"/><path d="M5 20h14"/>'),
    trf: P('<path d="M4 8h14"/><path d="m14 4 4 4-4 4"/><path d="M20 16H6"/><path d="m10 12-4 4 4 4"/>'),
    pi: P('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="18" cy="15" r="3.6"/><path d="M18 13.2v3.6M16.2 15h3.6"/>'),
    ut: P('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="18" cy="15" r="3.6"/><path d="M16.2 15h3.6"/>'),
    file: IC.file, gear: IC.gear, users: IC.users, tag: IC.tag, target: IC.target, cal: IC.cal, repeat: IC.repeat, pie: IC.pie, flow: IC.flow, hand: IC.hand, grid: IC.grid,
    img: P('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
    dl: P('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>'),
    chart: IC.chart, x: P('<path d="M6 6l12 12M18 6 6 18"/>')
  };
  var PAL = ['#3f7a63', '#35609a', '#a08545', '#a1583f', '#5b4a86', '#3e6a96', '#7a6a5a', '#8a6a2f', '#4f5f78'];

  /* ---------- sheet seragam (pakai lapisan #m-ovl milik v400 supaya pill menyingkir & latar terkunci) ---------- */
  var SH = {k: null, on: null};
  function sheet(k, html, opt) {
    opt = opt || {}; SH.k = k; SH.on = opt.on || null;
    I.openSheet('x42');
    var s = $('#m-ovl .m-sheet'); if (!s) return; s.className = 'm-sheet x-sh ' + (opt.cls || ''); s.innerHTML = '<div class="m-grip"></div>' + html;
    if (opt.after) opt.after(s);
  }
  function resheet(html) { var s = $('#m-ovl .m-sheet.x-sh'); if (!s) return; var y = s.scrollTop; s.innerHTML = '<div class="m-grip"></div>' + html; s.scrollTop = y; }
  function close(after) { SH.k = null; I.closeSheet(after); }
  function foot(a, b) { return '<div class="x-sft">' + a + b + '</div>'; }

  /* ---------- halaman v4.2.0 (S.page = {name:'x42', arg:kunci}) ---------- */
  var PG = {};
  function page(key, def) { PG[key] = def; }
  var GONE = {io: 1, ev: 1, goal: 1, ppl: 1, exp: 1, plan: 1};
  function go(key, arg2) { if (GONE[key]) return; if (M.sheet) close(function () { X.openPage('x42', key, arg2); }); else X.openPage('x42', key, arg2); window.scrollTo(0, 0); }
  function parentTitle() { var st = S.stack || [], q = st.length ? st[st.length - 1] : null; if (!q || q.name !== 'x42') return ''; var d = PG[q.arg]; return d ? d.title(q) : ''; }
  function topbarFor(title, right) {
    var par = parentTitle();
    return '<div class="m-top w4top x-top"><div class="m-tl"><button class="m-bk" data-x="back" aria-label="' + esc(T('back')) + '">' + IC.back + '</button><div class="w4t">' + (par ? '<small class="w4par">' + esc(par) + '</small>' : '') + '<b>' + esc(title) + '</b></div></div><div class="m-tr">' + (right || '') + '</div></div>';
  }
  X.pages = X.pages || {};
  X.pages.x42 = {
    title: function (p) { var d = PG[p.arg]; return d ? d.title(p) : ''; },
    render: function (p) { var d = PG[p.arg]; if (!d) return ''; return topbarFor(d.title(p), d.right ? d.right(p) : '') + '<div class="x-pg x-pg-' + p.arg + '">' + d.render(p) + '</div>'; }
  };
  function curPg() { return S.page && S.page.name === 'x42' ? S.page : null; }
  function dockBar() {
    var o = $('#w4a4.x42bar'); if (o) o.remove(); var p = curPg(); if (!p) return; o = $('#w4a4'); if (o) o.remove(); var d = PG[p.arg]; if (!d) return;
    var act = d.action ? d.action(p) : ''; if (!act) return;
    document.body.insertAdjacentHTML('beforeend', '<div class="w4a4 x42bar" id="w4a4"><div></div><div class="w4a4r">' + act + '</div></div>');
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-x="back"]'); if (b) { e.stopPropagation(); X.goBack(); } }, true);

  /* ---------- bar atas Beranda: avatar + sinkron | kapsul jam (detik berjalan) + lonceng ---------- */
  function clk() { var d = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; }; return '<b>' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()) + '</b><small>' + esc(d.toLocaleDateString(en() ? 'en-GB' : 'id-ID', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'})) + '</small>'; }
  setInterval(function () { $$('.x-clk').forEach(function (e) { e.innerHTML = clk(); }); }, 1000);
  var hd0 = X.m4.header;
  X.m4.header = function (title) {
    if (S.tab !== 'beranda' || S.page) return hd0.apply(this, arguments);
    var h = hd0.apply(this, arguments), us = (S.M && S.M.users) || [S.cfg.user], all = (!S.owner || S.owner === 'Semua') && us.length > 1, who = all ? us.slice(0, 2).reverse() : [I.curUser()], un = X.unreadCount() + (X.rem ? X.rem.count() : 0);
    var me = (S.cfg && S.cfg.user) || '', hid = false, sh = !S.owner || S.owner === 'Semua', img = X.foto && X.foto.avImg ? X.foto.avImg(me) : '';
    try { hid = localStorage.getItem('doit_hide') === '1'; } catch (e) {}
    var ICU = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16.5 14c2.6.1 4.5 1.8 4.5 4.5"/></svg>',
      ICE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' + (hid ? '<path d="M4 4l16 16"/>' : '') + '</svg>';
    return '<div class="m-top x-top cr-has"><div class="m-tl"><button class="m-avs" data-x="ganti" aria-label="Ganti akun. Masuk sebagai ' + esc(me) + '"><span class="m-avp">' + (img ? '<img src="' + esc(img) + '" alt="">' : esc(String(me).slice(0, 2))) + '</span></button><div class="cr-hi"><span>' + (X.g1greet ? X.g1greet() : 'Halo') + ',</span><b>' + esc(me) + '</b></div><button id="sync" class="m-sync" data-act="sync"><i></i></button></div>' +
      '<div class="m-tr"><div class="x-cap mk-cap m-panel">' +
      '<button type="button" class="mk-ib" data-x="bers" aria-pressed="' + sh + '" aria-label="' + (sh ? 'Data bersama. Ketuk untuk data pribadi' : 'Data pribadi. Ketuk untuk data bersama') + '" title="' + (sh ? 'Data bersama' : 'Data pribadi') + '">' + ICU + '</button>' +
      '<button type="button" class="mk-ib" data-m="eye" aria-pressed="' + hid + '" aria-label="' + (hid ? 'Nominal disembunyikan. Ketuk untuk menampilkan' : 'Nominal tampil. Ketuk untuk menyembunyikan') + '" title="' + (hid ? 'Tampilkan nominal' : 'Sembunyikan nominal') + '">' + ICE + '</button>' +
      '<button class="x-bell' + (un ? ' has' : '') + '" id="m-bell" data-x="ling" aria-label="' + esc(X.t('pg.notif')) + (un ? ', ' + un + ' belum dibaca' : '') + '">' + IC.bell + (un ? '<b class="m-bd">' + (un > 99 ? '99+' : un) + '</b>' : '') + '</button></div></div></div>';
  };

  var hdW = X.m4.header;
  X.m4.header = function (t) { var h = hdW.apply(this, arguments); if (S.page) return h; if (S.tab === 'laporan') return h.replace(/<div class="w4t"><b>[^<]*<\/b><\/div>/, '<div class="w4t"><b>' + L('Laporan', 'Reports') + '</b></div>'); if (S.tab === 'dompet' && !M.wl2 && !M.wal) return h.replace(/<div class="w4t tcrm" data-w4crm="1"><b>[^<]*<\/b><span class="cv">[\s\S]*?<\/span><\/div>/, '<div class="w4t"><b>' + L('Portofolio', 'Portfolio') + '</b></div>'); return h; };

  /* ---------- latar kartu Net Worth (foto/warna; di HP ini saja) ---------- */
  var NWP = [['Senja', 'Sunset', 'linear-gradient(160deg,#f6a86b,#b3476a 55%,#3b2457)'], ['Laut', 'Ocean', 'linear-gradient(160deg,#7fd1e8,#1f6f9e 55%,#0d2b45)'], ['Hutan', 'Forest', 'linear-gradient(160deg,#a6c48a,#3f7a52 55%,#173226)']];
  var NB = {bg: null, dim: 45}; try { NB.bg = localStorage.getItem('doit_nwbg') || null; NB.dim = +(localStorage.getItem('doit_nwdim') || 45); } catch (e) {}
  function nbCss(bg, dim) { if (!bg) return ''; var ov = 'linear-gradient(160deg,rgba(0,0,0,' + (dim / 100 * .6) + '),rgba(0,0,0,' + (dim / 100) + '))'; return bg.indexOf('linear') === 0 ? ov + ',' + bg : ov + ",url('" + bg + "') center/cover"; }
  function nbApply() { $$('.hcd[data-skc="nw"]').forEach(function (e) { e.style.background = NB.bg ? nbCss(NB.bg, NB.dim) : ''; }); }
  function nbHTML(tmp) {
    var bg = tmp.bg, ch = W.chFor('home');
    return '<h3>' + L('Latar kartu Net Worth', 'Net Worth card background') + '</h3><div class="m-sub">' + L('Foto atau warna, bentuk tetap kartu', 'Photo or color, still card-shaped') + '</div>' +
      '<div class="x-nwpv" style="height:' + ch + 'px;background:' + (bg ? nbCss(bg, tmp.dim) : 'linear-gradient(150deg,var(--wal1),var(--wal2))') + '"><small>Net Worth</small><b>' + rp(I.data().aset - I.data().utang) + '</b></div>' +
      '<div class="x-fld"><label>' + L('Pilih latar', 'Choose background') + '</label><div class="x-nwop"><button class="' + (!bg ? 'on' : '') + '" data-x="nbset" data-v="" style="background:linear-gradient(150deg,var(--wal1),var(--wal2))"><span>' + L('Bawaan', 'Default') + '</span></button>' +
      NWP.map(function (p) { return '<button class="' + (bg === p[2] ? 'on' : '') + '" data-x="nbset" data-v="' + p[2] + '" style="background:' + p[2] + '"><span>' + L(p[0], p[1]) + '</span></button>'; }).join('') +
      '<label class="up ' + (bg && bg.indexOf('linear') ? 'on' : '') + '"' + (bg && bg.indexOf('linear') ? " style=\"background:url('" + bg + "') center/cover\"" : '') + '>' + IC.plus + '<span>' + L('Foto', 'Photo') + '</span><input type="file" accept="image/*" data-x="nbf" hidden></label></div></div>' +
      (bg ? '<div class="x-fld"><label>' + L('Gelapkan latar', 'Darken') + ' · <span id="x-nbd">' + tmp.dim + '</span>%</label><input type="range" min="10" max="80" value="' + tmp.dim + '" data-x="nbdim" class="x-rng"></div>' : '') +
      '<p class="x-note">' + L('Latar hanya tersimpan di HP ini. Teks tetap terbaca karena latar digelapkan.', 'Saved on this phone only. Text stays readable because the background is darkened.') + '</p>' +
      foot('<button class="x-b2" data-x="sclose">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-x="nbsave">' + IC.check + L('Simpan', 'Save') + '</button>');
  }
  var NBT = null;
  function nbOpen() { NBT = {bg: NB.bg, dim: NB.dim}; sheet('nb', nbHTML(NBT)); }
  function shrinkImg(file, max, q) {
    return new Promise(function (res, rej) {
      var r = new FileReader(); r.onerror = rej; r.onload = function () { var im = new Image(); im.onerror = rej; im.onload = function () { var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q || .82)); }; im.src = r.result; }; r.readAsDataURL(file);
    });
  }
  function squareImg(file, size) {
    return new Promise(function (res, rej) {
      var r = new FileReader(); r.onerror = rej; r.onload = function () { var im = new Image(); im.onerror = rej; im.onload = function () { var s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, size, size); res(c.toDataURL('image/jpeg', .8)); }; im.src = r.result; }; r.readAsDataURL(file);
    });
  }

  /* ---------- Beranda ---------- */
  /* ---------- v4.9.3: Menu Favorit (kartu ikon + keterangan, bisa diatur) ---------- */
  var FAVMAX = 7, FAVLS = 'doit_fav_';
  function fsv(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  function favCat() { return favCat0().filter(function (c) { return c.k !== 'aset' && c.k !== 'trx'; }); }
  function favCat0() {
    var id = S.pref && S.pref.lang !== 'en';
    return [
      {k: 'aset', t: id ? 'Aset' : 'Assets', a: 'qtab', v: 'dompet', c: '#3f6aa8', b: '#dfe8f4', i: fsv('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>')},
      {k: 'liab', t: id ? 'Liabilitas' : 'Liabilities', a: 'go', v: 'l5', c: '#b5452f', b: '#f6e1da', i: fsv('<path d="M4 7h16v12H4z"/><path d="M8 7V5h8v2M12 11v4M10 13h4"/>')},
      {k: 'inc', t: id ? 'Pemasukan' : 'Income', a: 'go', v: 'f5inc', c: '#2f7a58', b: '#dcefe5', i: fsv('<path d="M12 20V6M6 12l6-6 6 6"/><path d="M4 20h16"/>')},
      {k: 'exp', t: id ? 'Pengeluaran' : 'Expenses', a: 'go', v: 'f5exp', c: '#c0533b', b: '#f6e1da', i: fsv('<path d="M12 4v14M6 12l6 6 6-6"/><path d="M4 4h16"/>')},
      {k: 'out', t: L('Keluar', 'Expense'), a: 'log', v: 'Expense', c: '#b5452f', b: '#f6e1da', i: fsv('<path d="M12 20V7"/><path d="M6.5 12.5 12 7l5.5 5.5"/><path d="M5 4h14"/>')},
      {k: 'in', t: L('Masuk', 'Income'), a: 'log', v: 'Income', c: '#2f7a58', b: '#dcefe5', i: fsv('<path d="M12 4v13"/><path d="M6.5 11.5 12 17l5.5-5.5"/><path d="M5 20h14"/>')},
      {k: 'trf', t: 'Transfer', a: 'log', v: 'Transfer', c: '#2a62b0', b: '#dde8f6', i: fsv('<path d="M4 8h14"/><path d="m14 4 4 4-4 4"/><path d="M20 16H6"/><path d="m10 12-4 4 4 4"/>')},
      {k: 'dp', t: id ? 'Utang Piutang' : 'Debts', a: 'go', v: 'dp', c: '#8a6a2f', b: '#f3e8cf', i: fsv('<circle cx="12" cy="8" r="5"/><path d="M12 6v4"/><path d="M5 17h13l-2.5-2.5M19 21H6l2.5 2.5"/>')},
      {k: 'bud', t: 'Budget', a: 'go', v: 'bud', c: '#5b4a86', b: '#e7e1f2', i: IX.bud},
      {k: 'evt', t: 'Event', a: 'go', v: 'e5', c: '#c0533b', b: '#f6e1da', i: fsv('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M9 14l2 2 4-4"/>')},
      {k: 'tuj', t: id ? 'Dana Tujuan' : 'Goals', a: 'go', v: 'g5', c: '#2f7a58', b: '#dcefe5', i: fsv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>')},
      {k: 'eb', t: 'Cocokkan saldo', a: 'go', v: 'eb', c: '#7a6a5a', b: '#ece6df', i: IX.scale},
      {k: 'kat', t: id ? 'Kategori' : 'Categories', a: 'mgo', v: 'kat', c: '#a08545', b: '#f1ead7', i: IX.tag},
      {k: 'trx', t: id ? 'Transaksi' : 'Transactions', a: 'qtab', v: 'transaksi', c: '#4f5f78', b: '#e1e5ec', i: IC.rec},
      {k: 'lap', t: id ? 'Laporan' : 'Reports', a: 'qtab', v: 'laporan', c: '#4f5f78', b: '#e1e5ec', i: IX.chart},
      {k: 'set', t: id ? 'Pengaturan' : 'Settings', a: 'mgo', v: 'set', c: '#1f2b3a', b: '#e6e8ec', i: IX.gear}
    ];
  }
  var FAVDEF = ['bud', 'evt', 'tuj', 'eb', 'kat', 'dp'];
  function favKey() { return FAVLS + ((S.cfg && S.cfg.user) || ''); }
  function favGet() {
    var cat = favCat(), ok = {}; cat.forEach(function (c) { ok[c.k] = 1; });
    var a = null; try { a = JSON.parse(localStorage.getItem(favKey()) || 'null'); } catch (e) {}
    if (!Array.isArray(a)) { a = FAVDEF; try { localStorage.setItem('doit_fav526_' + ((S.cfg && S.cfg.user) || ''), '1'); } catch (e) {} }
    /* v5.2.6: sekali saja, modul baru ditaruh di depan Menu Cepat yang sudah diatur */
    else { var mg = 'doit_fav526_' + ((S.cfg && S.cfg.user) || ''); try { if (!localStorage.getItem(mg)) { var nw = ['aset', 'liab', 'inc', 'exp']; a = nw.concat(a.filter(function (k) { return nw.indexOf(k) < 0; })).slice(0, FAVMAX); localStorage.setItem(favKey(), JSON.stringify(a)); localStorage.setItem(mg, '1'); } } catch (e) {} }
    /* v5.2.9: sekali saja, Event ditaruh setelah Budget */
    var mg9 = 'doit_fav529_' + ((S.cfg && S.cfg.user) || ''); try { if (!localStorage.getItem(mg9)) { if (a.indexOf('evt') < 0) { a = a.slice(); var bi = a.indexOf('bud'); a.splice(bi >= 0 ? bi + 1 : a.length, 0, 'evt'); a = a.slice(0, FAVMAX); localStorage.setItem(favKey(), JSON.stringify(a)); } localStorage.setItem(mg9, '1'); } } catch (e) {}
    /* v5.3.0: sekali saja, Dana Tujuan setelah Event; Utang Piutang pindah ke More */
    var mg0 = 'doit_fav530_' + ((S.cfg && S.cfg.user) || ''); try { if (!localStorage.getItem(mg0)) { if (a.indexOf('tuj') < 0) { a = a.filter(function (k) { return k !== 'dp'; }); var ei = a.indexOf('evt'); a.splice(ei >= 0 ? ei + 1 : a.length, 0, 'tuj'); a = a.slice(0, FAVMAX); localStorage.setItem(favKey(), JSON.stringify(a)); } localStorage.setItem(mg0, '1'); } } catch (e) {}
    /* v5.5.70: sekali saja, Liabilitas/Pemasukan/Pengeluaran cukup di More (kartu Beranda jadi jalurnya) */
    var mg7 = 'doit_fav570_' + ((S.cfg && S.cfg.user) || ''); try { if (!localStorage.getItem(mg7)) { a = a.filter(function (k) { return k !== 'liab' && k !== 'inc' && k !== 'exp'; }); localStorage.setItem(favKey(), JSON.stringify(a)); localStorage.setItem(mg7, '1'); } } catch (e) {}
    return a.filter(function (k, i) { return ok[k] && a.indexOf(k) === i; }).slice(0, FAVMAX);
  }
  function favSet(a) { try { localStorage.setItem(favKey(), JSON.stringify(a)); } catch (e) {} }
  function quick() {
    var cat = favCat(), by = {}; cat.forEach(function (c) { by[c.k] = c; });
    var nb = 0; try { nb = X.rem ? X.rem.items().filter(function (i) { return i.g === 'piutang' || i.g === 'utang'; }).length : 0; } catch (e) {}
    function it(c, bd) { return '<button class="fv-it" data-x="' + c.a + '" data-v="' + c.v + '" aria-label="' + esc(c.t) + '"><span class="fv-ic" style="background:' + c.b + ';color:' + c.c + '">' + c.i + (bd ? '<i class="qbd">' + bd + '</i>' : '') + '</span><b>' + esc(c.t) + '</b></button>'; }
    var h = favGet().map(function (k) { return it(by[k], k === 'dp' ? nb : 0); }).join('') + '<button class="fv-it" data-x="more" data-v="more" aria-label="' + L('Lihat semua', 'See all') + '"><span class="fv-ic" style="background:#e6e8ec;color:#1f2b3a">' + fsv('<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>') + '</span><b>More</b></button>';
    return '<div class="m-panel x-qk q422 fv"><div class="fv-h"><b>' + L('Menu Cepat', 'Quick menu') + '</b><button class="fv-at" data-x="favset" data-v="1">' + L('Atur', 'Edit') + ' ' + IC.gear + '</button></div><div class="fv-g">' + h + '</div></div>';
  }
  function favSheet() {
    var cat = favCat(), cur = favGet();
    var on = cur.map(function (k, n) { var c = cat.filter(function (x) { return x.k === k; })[0]; return '<div class="fv-r"><span class="fv-ic s" style="background:' + c.b + ';color:' + c.c + '">' + c.i + '</span><b>' + esc(c.t) + '</b><span class="fv-mv"><button data-x="favup" data-v="' + k + '"' + (n ? '' : ' disabled') + ' aria-label="Naik">▲</button><button data-x="favdn" data-v="' + k + '"' + (n < cur.length - 1 ? '' : ' disabled') + ' aria-label="Turun">▼</button><button data-x="favtog" data-v="' + k + '" aria-label="Hapus">✕</button></span></div>'; }).join('');
    var off = cat.filter(function (c) { return cur.indexOf(c.k) < 0; }).map(function (c) { return '<div class="fv-r"><span class="fv-ic s" style="background:' + c.b + ';color:' + c.c + '">' + c.i + '</span><b>' + esc(c.t) + '</b><span class="fv-mv"><button data-x="favtog" data-v="' + c.k + '"' + (cur.length >= FAVMAX ? ' disabled' : '') + '>+ ' + L('Tambah', 'Add') + '</button></span></div>'; }).join('');
    return '<h3>' + L('Atur Menu Cepat', 'Edit quick menu') + '</h3><p class="x-note">' + L('Pilih sampai ' + FAVMAX + ' menu dan atur urutannya. “More” selalu ada di ujung, berisi menu lainnya.', 'Pick up to ' + FAVMAX + ' menus and set their order. “More” always stays last.') + '</p><div class="m-sh x-sm"><h2>' + L('Menu Cepat', 'Quick menu') + '</h2><span class="x-mut">' + cur.length + '/' + FAVMAX + '</span></div><div class="m-panel x-list">' + (on || '<div class="m-empty">' + L('Belum ada', 'None') + '</div>') + '</div>' +
      (off ? '<div class="m-sh x-sm"><h2>' + L('Menu lain', 'Other menus') + '</h2></div><div class="m-panel x-list">' + off + '</div>' : '') +
      foot('<button class="x-b2" data-x="favreset" data-v="1">' + L('Atur ulang', 'Reset') + '</button>', '<button class="x-b1" data-x="favdone" data-v="1">' + L('Selesai', 'Done') + '</button>');
  }
  function favAct(a, v) {
    var cur = favGet(), i = cur.indexOf(v);
    if (a === 'favtog') { if (i >= 0) cur.splice(i, 1); else if (cur.length < FAVMAX) cur.push(v); favSet(cur); resheet(favSheet()); }
    else if (a === 'favup' && i > 0) { cur.splice(i - 1, 0, cur.splice(i, 1)[0]); favSet(cur); resheet(favSheet()); }
    else if (a === 'favdn' && i >= 0 && i < cur.length - 1) { cur.splice(i + 1, 0, cur.splice(i, 1)[0]); favSet(cur); resheet(favSheet()); }
    else if (a === 'favreset') { favSet(FAVDEF); resheet(favSheet()); }
    else if (a === 'favdone') { close(function () { X.render(); }); }
  }
  function lastAdjust() {
    var last = {}, kat = {}; S.M.kategori.forEach(function (k) { if (k.SubKategori === 'Adjust Gain' || k.SubKategori === 'Adjust Loss') kat[k.KodeAkun] = 1; });
    for (var id in S.tx) { var x = S.tx[id]; if (x.Status !== 'Aktif') continue; if (kat[x.KodeAkun] || /^Edit saldo|^Balance edit/.test(x.Catatan || '')) { var d = x.Waktu.substr(0, 10); if (!last[x.Dompet] || last[x.Dompet] < d) last[x.Dompet] = d; } }
    try { var mk = X.rem && X.rem.marks(); if (mk) for (var q in mk) if (!last[q] || last[q] < mk[q]) last[q] = mk[q]; } catch (er) {}
    return last;
  }
  function staleAccounts() {
    var last = lastAdjust(), today = C.todayLocal(), cnt = {}, out = [];
    for (var id in S.tx) { var x = S.tx[id]; if (x.Status === 'Aktif') cnt[x.Dompet] = (cnt[x.Dompet] || 0) + 1; }
    S.M.dompetAktif.forEach(function (d) { var a = S.M.akun[d.KodeAkun]; if (!a || a.Kelompok !== 'Kas' || d.Pemilik !== S.cfg.user || (cnt[d.Nama] || 0) < 8) return; var l = last[d.Nama], k = l ? C2.daysBetween(l, today) : null; if (k == null || k >= 30) out.push({nama: d.Nama, k: k}); });
    return out.sort(function (a, b) { return (b.k == null ? 9999 : b.k) - (a.k == null ? 9999 : a.k); });
  }
  function reminders() {
    var r = [], today = C.todayLocal();
    try { [].forEach(function (d) { var rec = d.rec, inc = rec.p && rec.p.jenis === 'Income'; r.push({ic: IC.repeat, c: inc ? 'var(--in)' : 'var(--out)', n: X.plan.recName(rec) + ' · ' + (d.due <= today ? L('jatuh tempo', 'due') + (d.due < today ? ' ' + C.fmtTgl(d.due) : L(' hari ini', ' today')) : C.fmtTgl(d.due)), s: (inc ? '+' : '−') + rp(+rec.jumlah || (rec.p && rec.p.jumlah) || 0) + (rec.p && rec.p.dompet ? ' · ' + rec.p.dompet : '') + (d.more ? ' · +' + d.more : ''), x: 'rut', v: rec.id, btn: d.due <= today}); }); } catch (e) {}
    if (X.m5c && X.m5c.draft && X.m5c.draft()) { var dr = X.m5c.draft(); r.push({ic: IC.edit, c: 'var(--accent)', n: L('Draf Catat belum disimpan', 'Unsaved Record draft'), s: (dr.s && (dr.s.n + (dr.s.s ? ' · ' + dr.s.s : ''))) || '', x: 'draft'}); }
    try { X.plan.planAlerts().filter(function (a) { return a.kode === 'pl.bud.near' || a.kode === 'pl.bud.over'; }).slice(0, 2).forEach(function (a) { r.push({ic: IX.bud, c: a.kode === 'pl.bud.over' ? 'var(--out)' : '#c98a1c', n: a.kode === 'pl.bud.over' ? L('Anggaran ' + a.args[0] + ' terlewati', a.args[0] + ' budget exceeded') : L('Anggaran ' + a.args[0] + ' terpakai ' + a.args[1] + '%', a.args[0] + ' budget ' + a.args[1] + '% used'), s: a.args[2] != null ? L('Sisa ', 'Left ') + rp(Math.max(0, a.args[2])) : '', x: 'go', v: 'bud'}); }); } catch (e) {}
    try {
      var D = X.debtPeople(X.fObj(S.owner)), soon = C2.addDays(today, 7);
      var ln = [];
      D.people.forEach(function (p) { p.piutang.concat(p.utang).forEach(function (l) { if (l.jatuhTempo && l.jatuhTempo <= soon) ln.push({l: l, p: p}); }); });
      ln.sort(function (a, b) { return a.l.jatuhTempo < b.l.jatuhTempo ? 1 : -1; }); var nl = ln.length;
      ln.slice(0, 2).forEach(function (q) { var l = q.l, p = q.p; r.push({ic: IC.clock, c: l.kind === 'Piutang' ? 'var(--in)' : 'var(--out)', n: (l.kind === 'Piutang' ? L('Piutang ', '') + p.nama + L('', ' owes you') : L('Utang ke ', 'Debt to ') + p.nama) + ' · ' + (l.jatuhTempo < today ? L('lewat ', 'overdue ') : L('jatuh tempo ', 'due ')) + C.fmtTgl(l.jatuhTempo), s: rp(l.sisa), x: 'person', v: p.nama}); });
      if (nl > 2) r.push({ic: IX.hand, c: 'var(--muted)', n: L((nl - 2) + ' utang/piutang lain jatuh tempo', (nl - 2) + ' more debts/loans due'), s: L('Buka Utang & Piutang', 'Open Debts & Loans'), x: 'go', v: 'dp'});
    } catch (e) {}
    staleAccounts().slice(0, 1).forEach(function (a) { r.push({ic: IX.scale, c: '#a08545', n: a.k == null ? L('Saldo ' + a.nama + ' belum pernah dicocokkan', a.nama + ' balance never checked') : L('Saldo ' + a.nama + ' belum dicocokkan ' + a.k + ' hari', a.nama + ' balance not checked for ' + a.k + ' days'), s: L('Ketuk untuk Edit balance', 'Tap to edit balance'), x: 'eb1', v: a.nama}); });
    return r;
  }
  function remHTML() {
    var r = reminders(); if (!r.length) return '';
    return '<div class="m-sh"><h2>' + L('Pengingat', 'Reminders') + '</h2><span class="x-mut">' + r.length + '</span></div><div class="m-panel x-list">' + r.slice(0, 6).map(function (x) {
      return '<div class="x-row" role="button" tabindex="0" data-x="' + x.x + '"' + (x.v != null ? ' data-v="' + esc(x.v) + '"' : '') + '><span class="x-dot" style="--c:' + x.c + '">' + x.ic + '</span><span class="x-rm"><b>' + esc(x.n) + '</b><small>' + esc(x.s) + '</small></span>' + (x.btn ? '<span class="x-ok" data-x="rutok" data-v="' + esc(x.v) + '">' + IC.check + L('Catat', 'Log') + '</span>' : IC.chev) + '</div>';
    }).join('') + '</div>';
  }
  function home() {
    I.setData(I.build()); var d = I.data(), k = I.tod(), us = (S.M && S.M.users) || [S.cfg.user], all = (!S.owner || S.owner === 'Semua') && us.length > 1, who = all ? us.slice(0, 2).reverse().join(' & ') : I.curUser();
    var r = X.rangeOf('bulan'), is = C.incomeStatement(X.getOpLines(), S.M, r.start, r.end, d.f);
    var h = '<div class="m-gr"><h1>' + esc(T(k) + ', ' + who + '!') + '</h1><p>' + esc(T({pagi: 'sp', siang: 'ss', sore: 'so', malam: 'sm'}[k])) + '</p></div>';
    h += '<div class="w4home" id="m-nwal">' + W.skHTML('home', W.itemsHome()) + '</div>' + quick() + (X.rem ? X.rem.tiles() : remHTML());
    h += '<div class="m-sh"><h2>' + T('rec') + '</h2><button data-act="tab" data-v="transaksi">' + T('all') + IC.chev + '</button></div>';
    h += '<div class="m-io"><div class="m-panel i1">' + IC.down + '<div><small>' + T('min') + '</small><b>' + rp(is.pendapatan.total) + '</b></div></div><div class="m-panel i2">' + IC.up + '<div><small>' + T('mout') + '</small><b>' + rp(is.beban.total) + '</b></div></div></div>';
    h += '<div class="m-panel m-txp">' + I.recent() + '</div>';
    return h;
  }
  X.m4.home = home;
  /* tombol latar di kartu Net Worth */
  var fc0 = W.face;
  function nwBtnPatch() { $$('.hcd[data-skc="nw"] .eye').forEach(function (b) { if (b.previousElementSibling && b.previousElementSibling.classList.contains('x-pbt')) return; b.insertAdjacentHTML('beforebegin', '<button class="eye x-pbt" data-x="nbopen" aria-label="' + L('Latar kartu', 'Card background') + '">' + IX.img + '</button>'); }); }

  /* ---------- Portofolio: ringkasan ringkas + Aset|Liabilitas di atas tumpukan ---------- */
  var PFX = false, dp0 = X.m4.dompet;
  function pfSummary() {
    var liab = M.wk === 'liab', ws = W.wsByCat(liab ? 'liab' : 'aset'), parts = ws.map(function (w, i) { return {n: I.wname(w), v: Math.abs(w.total), col: PAL[i % PAL.length]}; }).filter(function (p) { return p.v; }).sort(function (a, b) { return b.v - a.v; }), tot = parts.reduce(function (a, p) { return a + p.v; }, 0);
    var pct = function (v) { return (tot ? Math.round(v / tot * 100) : 0) + '%'; }, d = I.data(), y = null;
    try { var yr = +C.todayLocal().substr(0, 4), pv = C.balanceSheet(X.getLines(), S.M, (yr - 1) + '-12-31', d.f), base = liab ? pv.liabilitas.total : pv.aset.total, now = liab ? d.utang : d.aset; y = base ? (now - base) / base * 100 : null; } catch (e) {}
    return '<div class="x-seg"><button class="' + (!liab ? 'on' : '') + '" data-x="pseg" data-v="aset">' + L('Aset', 'Assets') + '</button><button class="' + (liab ? 'on' : '') + '" data-x="pseg" data-v="liab">' + L('Liabilitas', 'Liabilities') + '</button></div>' +
      '<button class="m-panel x-pf ' + (PFX ? 'x' : '') + '" data-x="pfx"><div class="r1"><div><small>' + (liab ? L('Total liabilitas', 'Total liabilities') : L('Total aset', 'Total assets')) + '</small><b>' + rp(liab ? d.utang : d.aset) + '</b></div>' + (y != null ? '<span class="ytd ' + ((y >= 0) !== liab ? 'up' : 'dn') + '">' + (hide() ? '••' : (y >= 0 ? '+' : '−') + Math.abs(y).toFixed(1).replace('.', L(',', '.')) + '%') + '<i>' + L('sejak 1 Jan', 'YTD') + '</i></span>' : '') + '</div>' +
      '<div class="bar2">' + parts.map(function (p) { return '<i style="flex:' + p.v + ';background:' + p.col + '"></i>'; }).join('') + '</div>' +
      (PFX ? '<div class="lgx">' + parts.map(function (p) { return '<div><i style="background:' + p.col + '"></i><span>' + esc(p.n) + '</span><b>' + rp(p.v) + '</b><em>' + pct(p.v) + '</em></div>'; }).join('') + '</div>'
        : '<div class="lg2">' + parts.slice(0, 3).map(function (p) { return '<span><i style="background:' + p.col + '"></i>' + esc(p.n) + ' ' + pct(p.v) + '</span>'; }).join('') + (parts.length > 3 ? '<span class="x-mut">+' + (parts.length - 3) + '</span>' : '') + '<span class="chv">' + IC.chev + '</span></div>') + '</button>';
  }
  X.m4.dompet = function () {
    var h = dp0.apply(this, arguments);
    if (M.wal) return h.replace('<div class="m-sh a4h">', ebRow() + '<div class="m-sh a4h">');
    if (M.wl2) return h;
    h = h.replace(/<div class="w4cap">[\s\S]*?<div class="w4mi">[\s\S]*?<\/div><\/div>/, '').replace(/<button class="m-rb m-panel" data-w4="back"[^>]*>[\s\S]*?<\/button>/, '<span></span>');
    return '<div class="x-pfw">' + pfSummary() + '</div>' + h;
  };
  /* naik dari level 1 Portofolio tidak lagi ke Beranda (Portofolio adalah tab) */
  var up0 = W.up;
  X.m4w.back = function () { if (S.tab === 'dompet' && !S.page && !M.wal && !M.wl2) return false; return up0(); };
  function curAcc() { var w = W.wById(M.wal); return w ? {w: w, c: w.cards[Math.min(M.di || 0, w.cards.length - 1)]} : null; }
  function ebRow() {
    var a = curAcc(); if (!a || !a.c || a.w.type === 'people') return ''; var l = lastAdjust()[a.c.n], k = l ? C2.daysBetween(l, C.todayLocal()) : null;
    return '<button class="m-panel x-row x-ebrow" data-x="eb1" data-v="' + esc(a.c.n) + '"><span class="x-dot" style="--c:#a08545">' + IX.scale + '</span><span class="x-rm"><b>' + L('Cocokkan saldo', 'Check balance') + '</b><small>' + (k == null ? L('Belum pernah dicocokkan', 'Never checked') : k === 0 ? L('Dicocokkan hari ini', 'Checked today') : L('Dicocokkan ' + k + ' hari lalu', 'Checked ' + k + ' days ago')) + '</small></span>' + IC.chev + '</button>';
  }

  /* ---------- Edit balance: satu akun (sheet) ---------- */
  function myWallets() { var bal = {}; C.walletBalances(X.getLines(), S.M, null).forEach(function (w) { bal[w.nama] = w.saldo; }); return S.M.dompetAktif.filter(function (d) { return d.Pemilik === S.cfg.user; }).map(function (d) { return {nama: d.Nama, kode: d.KodeAkun, saldo: bal[d.Nama] || 0, kel: (S.M.akun[d.KodeAkun] || {}).Kelompok || ''}; }); }
  function adjKat(up) { var j = up ? 'Income' : 'Expense', sub = up ? 'Adjust Gain' : 'Adjust Loss'; return S.M.kategori.filter(function (k) { return k.Jenis === j && k.SubKategori === sub; })[0] || S.M.kategori.filter(function (k) { return k.Jenis === j && k.Kategori === X.NONOP_G; })[0]; }
  function postAdjust(w, real, note) {
    var diff = real - w.saldo; if (!diff) return 0; var k = adjKat(diff > 0); if (!k) throw new Error(L('Kategori Selisih Saldo belum ada', 'Balance adjustment category is missing'));
    var F = X.newForm({waktu: C.nowLocal(), jenis: diff > 0 ? 'Income' : 'Expense', dompet: w.nama, kodeAkun: k.KodeAkun, jumlah: Math.abs(diff), catatan: note || X.t('sd.memo', 'Rp ' + C.fmtNum(w.saldo), 'Rp ' + C.fmtNum(real))});
    var x = C.makeTx(F, S.cfg.user, S.M, S.tx, {}); x._pending = true; S.tx[x.ID] = x; X.enqueue({action: 'tambah', body: {tx: C.toPayload(F)}}); return 1;
  }
  function diffTag(w, v) { if (v == null || isNaN(v)) return ''; var d = v - w.saldo; return d === 0 ? '<span class="x-df z">' + L('Sudah cocok', 'Matches') + '</span>' : '<span class="x-df ' + (d > 0 ? 'p' : 'm') + '">' + (d > 0 ? '+' : '−') + C.fmtNum(Math.abs(d)) + ' · ' + (d > 0 ? L('Selisih lebih', 'Surplus') : L('Selisih kurang', 'Shortfall')) + '</span>'; }
  function eb1(nama) {
    var w = myWallets().filter(function (x) { return x.nama === nama; })[0];
    if (!w) { X.toast(L('Saldo hanya bisa dicocokkan oleh pemilik akun', 'Only the account owner can edit its balance')); return; }
    sheet('eb1', '<h3>' + L('Edit balance', 'Edit balance') + '</h3><div class="m-sub">' + esc(w.nama) + '</div><div class="m-panel x-ebb"><small>' + L('Saldo buku', 'Book balance') + '</small><b>' + rp(w.saldo) + '</b></div>' +
      '<div class="x-fld"><label>' + L('Saldo sebenarnya', 'Actual balance') + '</label><input id="x-eb1" inputmode="numeric" data-nocalc="1" placeholder="' + C.fmtNum(w.saldo) + '" autocomplete="off"></div><div id="x-eb1d"></div><button class="x-b2 rm-cek" data-x="cek1" data-v="' + esc(w.nama) + '">' + IC.check + L('Saldo masih cocok', 'Balance still matches') + '</button><p class="x-note">' + esc(X.t('sd.note')) + '</p>' +
      foot('<button class="x-b2" data-x="sclose">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-x="eb1save" data-v="' + esc(w.nama) + '">' + IC.check + L('Simpan', 'Save') + '</button>'));
  }
  function numVal(el) { var v = String(el.value || '').replace(/\D/g, ''); return v ? +v : NaN; }
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.matches) return;
    if (el.matches('#x-eb1') || el.matches('[data-ebi]')) { var raw = el.value.replace(/\D/g, ''); el.value = raw ? C.fmtNum(+raw) : ''; var nama = el.id === 'x-eb1' ? ($('[data-x="eb1save"]') || {dataset: {}}).dataset.v : el.dataset.ebi, w = myWallets().filter(function (x) { return x.nama === nama; })[0]; if (!w) return;
      var box = el.id === 'x-eb1' ? $('#x-eb1d') : $('[data-ebd="' + CSS.escape(nama) + '"]'); if (box) box.innerHTML = diffTag(w, raw ? +raw : null); EBV[nama] = raw ? +raw : undefined; var sb = $('[data-x="ebsave"] span'); if (sb) sb.textContent = ebLabel(); }
    if (el.matches('[data-x="nbdim"]')) { NBT.dim = +el.value; var pv = $('.x-nwpv'); if (pv) pv.style.background = nbCss(NBT.bg, NBT.dim); var t2 = $('#x-nbd'); if (t2) t2.textContent = NBT.dim; }
  });

  /* ---------- Edit balance: semua akun (halaman) ---------- */
  var EBV = {};
  function ebLabel() { var n = Object.keys(EBV).filter(function (k) { return EBV[k] != null; }).length; return n ? L('Simpan ' + n + ' perubahan', 'Save ' + n + ' changes') : L('Simpan', 'Save'); }
  page('eb', {title: function () { return 'Edit balance'; },
    render: function () {
      var ws = myWallets(), last = lastAdjust(), today = C.todayLocal(), g = {};
      if (!ws.length) return '<div class="m-empty">' + esc(X.t('sd.empty')) + '</div>';
      ws.forEach(function (w) { (g[w.kel] = g[w.kel] || []).push(w); });
      return '<p class="x-note">' + L('Cocokkan saldo semua akun sekaligus. Kosongkan yang tidak berubah.', 'Check every account at once. Leave unchanged ones empty.') + '</p>' + Object.keys(g).map(function (k) {
        return '<div class="m-sh x-sm"><h2>' + esc(dn(k)) + '</h2></div><div class="m-panel x-list">' + g[k].map(function (w) {
          var l = last[w.nama], dd = l ? C2.daysBetween(l, today) : null;
          return '<div class="x-row x-er"><span class="x-rm"><b>' + esc(w.nama) + '</b><small>' + L('Saldo buku ', 'Book ') + rp(w.saldo) + ' · <span class="' + (dd == null || dd > 30 ? 'x-old' : '') + '">' + (dd == null ? L('belum pernah', 'never') : dd === 0 ? L('hari ini', 'today') : L(dd + ' hari lalu', dd + ' days ago')) + '</span></small><span data-ebd="' + esc(w.nama) + '">' + diffTag(w, EBV[w.nama]) + '</span></span><button class="rm-ck' + (dd === 0 ? ' on' : '') + '" data-x="cekt" data-v="' + esc(w.nama) + '" aria-label="' + L('Saldo masih cocok', 'Still matches') + '">' + IC.check + '</button><input class="x-ein" data-ebi="' + esc(w.nama) + '" inputmode="numeric" data-nocalc="1" placeholder="' + C.fmtNum(w.saldo) + '" value="' + (EBV[w.nama] != null ? C.fmtNum(EBV[w.nama]) : '') + '"></div>';
        }).join('') + '</div>';
      }).join('');
    },
    action: function () { return '<button class="w4ubah m-panel x-pri" data-x="ebsave">' + IC.check + '<span>' + ebLabel() + '</span></button>'; }
  });

  /* ---------- More ---------- */
  function moreOpen() {
    var fv = favGet(), x = favCat().filter(function (c) { return fv.indexOf(c.k) < 0 && ['out', 'in', 'trf'].indexOf(c.k) < 0; });
    sheet('more', '<h3>More</h3><p class="x-note">' + L('Menu lain. Ikon di Menu Cepat bisa diatur lewat Atur.', 'Other menus. Edit the quick menu with Edit.') + '</p><div class="x-mg">' + x.map(function (c) { return '<button data-x="' + c.a + '" data-v="' + c.v + '"><span class="x-mi m-panel" style="color:' + c.c + '">' + c.i + '</span>' + esc(c.t) + '</button>'; }).join('') + '</div>');
  }
  function mgo(v) {
    if (v === 'kat') { close(function () { X.openPage('categories'); }); return; }
    if (v === 'set') { if (M.sheet) close(function () { X.openPage('settings'); }); else X.openPage('settings'); return; }
    go(v);
  }

  /* ---------- pilihan Catat: lima ikon sama besar ---------- */
  /* v5.4.27: pilihan Catat melayang di atas bottom bar (tanpa sheet penutup) */
  function fabClose(now) {
    var f = document.getElementById('fabc'), bar = document.getElementById('m-bar'); if (bar) bar.classList.remove('fabon');
    if (!f) return; if (now) { f.remove(); return; } f.classList.add('out'); setTimeout(function () { if (f.parentNode) f.remove(); }, 200);
  }
  function catatOpen() {
    if (document.getElementById('fabc')) { fabClose(); return; }
    var o = [['Expense', IX.out, 'var(--out)', L('Keluar', 'Expense')], ['Income', IX.inn, 'var(--in)', L('Masuk', 'Income')], ['Transfer', IX.trf, 'var(--trf,#2a62b0)', 'Transfer'], ['pi', IX.pi, '#2f8f6a', L('Piutang', 'Receivable')], ['ut', IX.ut, '#b7791f', L('Utang', 'Debt')]];
    var bar = document.getElementById('m-bar'); if (!bar) return; var tabs = bar.querySelectorAll('.m-tab'), tr = (tabs[2] || bar).getBoundingClientRect(), br = bar.getBoundingClientRect();
    var f = document.createElement('div'); f.id = 'fabc'; f.setAttribute('role', 'menu'); f.style.bottom = (window.innerHeight - br.top + 10) + 'px'; f.style.left = (tr.left + tr.width / 2) + 'px';
    f.innerHTML = o.map(function (x, i) { return '<button data-x="log" data-v="' + x[0] + '" role="menuitem" style="--k:' + x[2] + ';--i:' + (o.length - 1 - i) + '"><span class="fc-i">' + x[1] + '</span><b>' + esc(x[3]) + '</b></button>'; }).join('');
    document.body.appendChild(f); bar.classList.add('fabon');
  }
  document.addEventListener('click', function (e) { if (!document.getElementById('fabc')) return; var t = e.target; if (t.closest && (t.closest('#fabc') || t.closest('[data-m="catat"]'))) return; fabClose(); }, true);
  function logOpen(v) {
    var ini = v === 'pi' ? {jenis: 'Utang/Piutang', side: 'pi', subJenis: 'Beri pinjaman'} : v === 'ut' ? {jenis: 'Utang/Piutang', side: 'ut', subJenis: 'Pinjam'} : {jenis: v};
    fabClose(1); close(function () { if (X.m5c) X.m5c.open(ini); else X.openForm(ini); });
  }

  /* ---------- klik ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-x],[data-m="catat"]'); if (!el) return;
    if (el.dataset.m === 'catat') { e.stopPropagation(); e.preventDefault(); if (M.sheet === 'catat') close(); else catatOpen(); return; }
    var a = el.dataset.x, v = el.dataset.v, stop = function () { e.stopPropagation(); e.preventDefault(); };
    if (a === 'go') { stop(); go(v); }
    else if (a === 'more') { stop(); moreOpen(); }
    else if (a === 'favset') { stop(); sheet('favset', favSheet()); }
    else if (/^fav(tog|up|dn|reset|done)$/.test(a)) { stop(); favAct(a, v); }
    else if (a === 'qtab') { stop(); if (M.sheet) close(function () { X.setTab(v); }); else X.setTab(v); }
    else if (a === 'mgo') { stop(); mgo(v); }
    else if (a === 'log') { stop(); logOpen(v); }
    else if (a === 'sclose') { stop(); close(); }
    else if (a === 'pseg') { stop(); M.wk = v; M.wl2 = null; M.wal = null; X.render(); }
    else if (a === 'pfx') { stop(); PFX = !PFX; X.render(); }
    else if (a === 'nbopen') { stop(); nbOpen(); }
    else if (a === 'nbset') { stop(); NBT.bg = v || null; resheet(nbHTML(NBT)); }
    else if (a === 'nbsave') { stop(); NB.bg = NBT.bg; NB.dim = NBT.dim; try { if (NB.bg) localStorage.setItem('doit_nwbg', NB.bg); else localStorage.removeItem('doit_nwbg'); localStorage.setItem('doit_nwdim', NB.dim); } catch (er) { X.toast(L('Foto terlalu besar untuk disimpan', 'Photo too large to save')); } close(function () { nbApply(); }); }
    else if (a === 'eb1') { stop(); if (X.k5) X.k5.sheet(v); else eb1(v); }
    else if (a === 'eb1save') { stop(); var w = myWallets().filter(function (x) { return x.nama === v; })[0], n = numVal($('#x-eb1')); if (!w || isNaN(n)) { close(); return; } if (n === w.saldo) { close(function () { if (X.rem) X.rem.cek(w.nama); }); return; } try { var k = postAdjust(w, n); close(function () { X.touch(); X.render(); X.toast(k ? X.t('sd.done', 1) : X.t('sd.none')); X.syncNow(); }); } catch (er) { X.toast(er.message); } }
    else if (a === 'ebsave') { stop(); var ws = myWallets(), cnt = 0; try { ws.forEach(function (w) { if (EBV[w.nama] != null) { if (EBV[w.nama] === w.saldo) { if (X.rem) X.rem.cek(w.nama); } else cnt += postAdjust(w, EBV[w.nama]); } }); EBV = {}; X.touch(); X.render(); X.toast(cnt ? X.t('sd.done', cnt) : X.t('sd.none')); if (cnt) X.syncNow(); } catch (er) { X.toast(er.message); } }
    else if (a === 'rutok') { stop(); try { X.plan.logAll(v); } catch (er) { X.toast(String(er.message || er)); } }
    else if (a === 'rut') { stop(); go('rut'); }
    else if (a === 'draft') { stop(); if (X.m5c && X.m5c.resume) X.m5c.resume(); }
    else if (a === 'person') { stop(); if (X.x42 && X.x42.person) X.x42.person(v); }
  }, true);
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-x="nbf"]') || !el.files || !el.files[0]) return;
    shrinkImg(el.files[0], 900, .8).then(function (img) { NBT.bg = img; resheet(nbHTML(NBT)); }).catch(function () { X.toast(L('Foto tidak bisa dibaca', 'Could not read the photo')); });
  });

  /* ---------- setelah render ---------- */
  var af0 = X.m4.after;
  X.m4.after = function () {
    var r = af0.apply(this, arguments);
    try { nbApply(); nwBtnPatch(); dockBar(); W.dkLayout(); document.documentElement.classList.toggle('x42pg', !!curPg()); } catch (er) {}
    return r;
  };
  /* tab aktif di pill untuk halaman v4.2.0 */
  var nv0 = X.m4.nav;
  X.m4.nav = function (cur) { var p = curPg(); if (p && PG[p.arg] && PG[p.arg].tab) cur = PG[p.arg].tab; return nv0.call(this, cur); };

  X.x42 = {L: L, en: en, IX: IX, PAL: PAL, sr: sr, rp: rp, dn: dn, sheet: sheet, resheet: resheet, close: close, foot: foot, page: page, go: go, PG: PG, shrinkImg: shrinkImg, squareImg: squareImg, myWallets: myWallets, curPg: curPg, hide: hide, lastAdjust: lastAdjust, postAdjust: postAdjust, SH: SH};
})();
