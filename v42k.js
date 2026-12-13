if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v42k'] = '4.2.0';
/* Do it v4.2.0 - tampilan kartu mengikuti jenis akun (Tunai, Kartu bank, E-wallet, Saham & reksa dana, Emas, Properti,
   Kendaraan, Elektronik, Lainnya), logo kiri atas kotak rounded terisi penuh. Gaya tersinkron lewat Rencana tipe "akun". */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.x42 || !window.OBJ4) return;
  var S = X.S, C = X.C, esc = X.esc, Z = X.x42, L = Z.L, I = X.m4.int, W = X.m4w.int, M = X.m4.state, IC = I.IC, OBJ = window.OBJ4, CSTY = I.CSTY;
  function $(s, r) { return (r || document).querySelector(s); }
  var KJ = {
    tunai: {id: 'Tunai', en: 'Cash', ic: 'wal', g: [['dompet', 'Dompet', 'Wallet'], ['uang', 'Uang rupiah', 'Rupiah note'], ['dolar', 'Uang dolar', 'US dollar'], ['amplop', 'Amplop', 'Envelope']]},
    bank: {id: 'Kartu bank', en: 'Bank card', ic: 'bank', num: 1, g: [['debit', 'Kartu debit', 'Debit card'], ['kredit', 'Kartu kredit', 'Credit card'], ['polos', 'Polos', 'Plain']]},
    ew: {id: 'E-wallet', en: 'E-wallet', ic: 'phone', num: 1, g: [['ewk', 'Kartu e-wallet', 'E-wallet card'], ['layar', 'Layar aplikasi', 'App screen']]},
    saham: {id: 'Saham & reksa dana', en: 'Stocks & funds', ic: 'trend', kode: 1, g: [['tiker', 'Papan tiker', 'Ticker'], ['grafik', 'Grafik', 'Chart'], ['lembar', 'Lembar saham', 'Certificate'], ['polos', 'Polos', 'Plain']]},
    sbn: {id: 'Surat berharga', en: 'Securities', ic: 'trend', g: [['sertifikat', 'Sertifikat mendatar', 'Landscape certificate'], ['sertifikatp', 'Sertifikat tegak', 'Portrait certificate'], ['polos', 'Polos', 'Plain']]},
    emas: {id: 'Emas', en: 'Gold', ic: 'coin', o: 1, g: [['batang', 'Batangan', 'Bar'], ['koin', 'Koin', 'Coin'], ['cincin', 'Perhiasan', 'Jewelry']]},
    prop: {id: 'Properti', en: 'Property', ic: 'house', o: 1, g: [['rumah', 'Rumah', 'House'], ['apartemen', 'Apartemen', 'Apartment'], ['tanah', 'Tanah', 'Land']]},
    veh: {id: 'Kendaraan', en: 'Vehicle', ic: 'moto', o: 1, g: [['motor', 'Motor', 'Motorbike'], ['mobil', 'Mobil', 'Car'], ['sepeda', 'Sepeda', 'Bicycle']]},
    ele: {id: 'Elektronik', en: 'Electronics', ic: 'phone', o: 1, g: [['hp', 'Samsung S24 Ultra', 'Samsung S24 Ultra'], ['iphone', 'iPhone 18', 'iPhone 18'], ['laptop', 'Laptop', 'Laptop'], ['kamera', 'Kamera', 'Camera'], ['headphone', 'Headphone', 'Headphones'], ['jam', 'Jam tangan', 'Watch'], ['earphone', 'Earphone', 'Earbuds']]},
    lain: {id: 'Lainnya', en: 'Other', ic: 'wal', g: [['polos', 'Polos', 'Plain']]}
  };
  var COLS = ['#35609a', '#2d7a67', '#8a4658', '#5b4a86', '#a1583f', '#4a5568', '#a08545', '#1f2937', '#0e7490', '#b45309'];
  function kjn(k) { return KJ[k][Z.en() ? 'en' : 'id']; }
  /* ---------- gaya per akun: Rencana "akun" (tersinkron) + cadangan lokal ---------- */
  function rec(nama) { return X.rc.list('akun').filter(function (r) { return r.dompet === nama; })[0]; }
  function hydrate() { X.rc.list('akun').forEach(function (r) { if (!r.gaya) return; var id = (S.M.dompet[r.dompet] || {}).KodeAkun; if (id) CSTY[String(id)] = Object.assign({}, CSTY[String(id)] || {}, r.gaya); }); }
  function kjDefault(c, w) {
    var st = CSTY[c.id] || {}; if (st.k && KJ[st.k]) return st.k; var o = W.objFor(c, w);
    if (o) { for (var k in KJ) if (KJ[k].o && KJ[k].g.some(function (g) { return g[0] === o; })) return k; }
    if (w.id === 'cash') return 'tunai'; if (w.id === 'bank') return 'bank'; if (w.id === 'ew') return 'ew'; if (w.id === 'inv') return /emas|antam|gold|logam/i.test(c.n) ? 'emas' : /sbn|\bori\d|\bsbr|\bsr\d|sukuk|obligasi|\bfr\d|surat berharga/i.test(c.n) ? 'sbn' : 'saham';
    if (w.id === 'prop') return 'prop'; if (w.id === 'veh') return 'veh'; if (w.id === 'ele') return 'ele'; return 'lain';
  }
  function styleOf(c, w) {
    var st = CSTY[c.id] || {}, k = kjDefault(c, w), gs = KJ[k].g.map(function (g) { return g[0]; }), o = W.objFor(c, w), g = st.g && gs.indexOf(st.g) >= 0 ? st.g : (o && gs.indexOf(o) >= 0 ? o : gs[0]);
    return {k: k, g: g, obj: !!KJ[k].o, lg: st.lg || (logoOf(c) ? 'logo' : 'ikon'), col: st.col || c.col || w.col, pal: st.pal != null ? st.pal : null, num: st.num || '', kode: st.kode || ''};
  }
  function logoOf(c) { var r = rec(c.n); return r && r.logo || ''; }
  function dk(c, t) { return OBJ.mix(c.charAt(0) === '#' && c.length === 7 ? c : '#4a5568', '#000000', t); }
  function hsh(s) { return String(s).split('').reduce(function (a, ch) { return (a * 31 + ch.charCodeAt(0)) >>> 0; }, 7); }
  function tile(c, st) {
    var lg = logoOf(c);
    if (st.lg === 'logo' && lg) return '<span class="t41 im"><img src="' + esc(lg) + '" alt=""></span>';
    if (st.lg === 'ins') return '<span class="t41 in">' + esc(String(c.n).split(/\s+/).map(function (x) { return x.charAt(0); }).join('').slice(0, 2).toUpperCase()) + '</span>';
    return '<span class="t41">' + (IC[KJ[st.k].ic] || IC.wal) + '</span>';
  }
  var CLS = '<svg class="w4cl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M8.5 8.5a5 5 0 0 1 0 7M12 6a8.5 8.5 0 0 1 0 12M15.5 3.5a12 12 0 0 1 0 17"/></svg>';
  function face41(c, w, st) {
    var liab = w.sec === 'liab', num = st.num || '0000', hid = M.hide, T = I.T;
    var top = function (r) { return '<div class="ft"><span class="tw">' + tile(c, st) + '<span class="ht"><b class="pn">' + esc(c.n) + '</b><small class="ps">' + esc(I.wname(w)) + '</small></span></span>' + (r || '') + '</div>'; };
    var bot = function (x) { return '<div class="rb2"><div><small>' + (liab ? T('totu') : T('tot')) + '</small><b>' + I.rp(c.b) + '</b></div>' + (x != null ? x : (c.o ? '<div class="rh"><small>' + L('Pemilik', 'Owner') + '</small>' + esc(c.o) + '</div>' : '')) + '</div>'; };
    var g = st.g, body = '', cls = '';
    if (g === 'debit') body = top(CLS) + '<div class="rm"><i class="chp"></i><div class="rn">•••• •••• •••• ' + esc(num) + '</div></div>' + bot();
    else if (g === 'kredit') body = top('<span class="net"><i></i><i></i></span>') + '<div class="rm"><i class="chp"></i><div class="rn emb">5241 •••• •••• ' + esc(num) + '</div></div>' + bot();
    else if (g === 'dompet') { cls = 'lea'; body = '<i class="clasp"></i>' + top() + '<div></div>' + bot(); }
    else if (g === 'uang') { cls = 'note'; body = '<i class="wm">Rp</i>' + top('<span class="den">IDR</span>') + '<div class="ser">DT ' + (hsh(c.id) % 900000 + 100000) + '</div>' + bot(); }
    else if (g === 'amplop') { cls = 'env'; body = '<i class="flap"></i><i class="seal">' + IC.wal + '</i><div class="envb">' + top() + bot() + '</div>'; }
    else if (g === 'ewk') { cls = 'ewk'; var lg = logoOf(c); body = '<span class="wmk">' + (lg ? '<img src="' + esc(lg) + '" alt="">' : IC.phone) + '</span>' + top() + '<div class="rn sm">•••• •••• ' + esc(num) + '</div>' + bot(); }
    else if (g === 'layar') { cls = 'scr'; body = '<div class="scrn"><div class="sh1">' + tile(c, st) + '<b>' + esc(c.n) + '</b><span class="dots"><i></i><i></i><i></i></span></div><small>' + L('Saldo', 'Balance') + '</small><b class="sb">' + I.rp(c.b) + '</b><div class="acts"><span>' + IC.up + L('Bayar', 'Pay') + '</span><span>' + IC.plus + L('Isi', 'Top up') + '</span><span>' + IC.trf + L('Kirim', 'Send') + '</span></div></div>'; }
    else if (g === 'grafik') { cls = 'grf'; var sd = hsh(c.id) % 7, pts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return (i * 36) + ',' + (62 - i * 4.2 - 13 * Math.sin(i * 1.35 + sd) - 6 * Math.cos(i * 2.7 + sd)).toFixed(1); }).join(' ');
      body = top() + '<svg class="spk" viewBox="0 0 324 80" preserveAspectRatio="none"><polyline points="' + pts + '" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2.4"/><polygon points="0,80 ' + pts + ' 324,80" fill="rgba(255,255,255,.12)"/></svg>' + bot(); }
    else if (g === 'lembar') { cls = 'cert'; var fund = /reksa|bibit|fund|bareksa/i.test(c.n); body = '<i class="orn"></i><div class="ctt">' + (fund ? L('SURAT UNIT PENYERTAAN', 'FUND UNIT CERTIFICATE') : L('SERTIFIKAT SAHAM', 'STOCK CERTIFICATE')) + '</div>' + top('<span class="seal2"><i>' + IC.check + '</i></span>') + '<div class="cu">No. ' + (hsh(c.n) % 9000 + 1000) + '</div>' + bot(); }
    else body = top() + '<div></div>' + bot();
    return '<div class="hfc f41 ' + cls + ' g-' + g + '" style="--c1:' + st.col + ';--c2:' + dk(st.col, .35) + '">' + body + '</div>';
  }
  X.m4w.styleOf = styleOf;
  X.m4w.faceX = function (it) {
    if (!it || it.kind !== 'acc' || !it.cc || !it.ww || it.ww.type === 'people' || it.ppl) return null;
    var st = styleOf(it.cc, it.ww); if (st.obj) return null; return face41(it.cc, it.ww, st);
  };
  /* ---------- sheet Tampilan kartu ---------- */
  var F = null;
  function objSt(f) { return {k: f.k, g: f.g, obj: !!KJ[f.k].o, lg: f.lg, col: f.col, pal: f.pal, num: f.num}; }
  function objFace(c, w, f) {
    var P = f.pal != null ? OBJ.PALS[f.pal] : null, p = P ? {a: P.a, b: P.b, c: P.c, d: P.d} : undefined, b = P ? (OBJ.M[f.g].g === 'Emas' ? P.b : P.a) : (OBJ.M[f.g].g === 'Emas' ? OBJ.M[f.g].d.b : OBJ.M[f.g].d.a);
    return '<div class="hfc f41 obj" style="--c1:' + OBJ.mix(b, '#000000', .28) + ';--c2:' + OBJ.mix(b, '#000000', .55) + '"><div class="ft"><span class="tw"><span class="ht"><b class="pn">' + esc(c.n) + '</b><small class="ps">' + esc(I.wname(w)) + '</small></span></span></div><div class="obv">' + OBJ.svg(f.g, p) + '</div><div class="rb2"><div><small>' + I.T('tot') + '</small><b>' + I.rp(c.b) + '</b></div></div></div>';
  }
  var MGI = {ed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>', mv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 13h6M13 11l2 2-2 2"/></svg>', hd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 8.5 4 9.5 6a12.6 12.6 0 0 1-2.6 3.3M6.3 7.7A12.5 12.5 0 0 0 2.5 12c1 2 4.5 6 9.5 6a9.6 9.6 0 0 0 3.7-.8"/><path d="M9.9 10a3 3 0 0 0 4.1 4.1"/></svg>'};
  function sf(c, w, f) { var h = ''; try { h = X.a5shp ? X.a5shp(f, c, w) : ''; } catch (e) {} return h || faceFor(c, w, f); }
  function faceFor(c, w, f) { return KJ[f.k].o ? objFace(c, w, f) : face41(c, w, objSt(f)); }
  function cfHTML() {
    var c = F.c, w = F.w, gs = KJ[F.k].g, obj = !!KJ[F.k].o, cc = Object.assign({}, c, {n: F.n || c.n}), ch = Math.round((($('#m-scr') || {}).clientWidth || 380) * .86 / 1.586);
    var mini = function (g) { var f2 = Object.assign({}, F, {g: g}); return '<button class="gt ' + (g === F.g ? 'on' : '') + '" data-xk="g" data-v="' + g + '"><span class="mw"><span class="hcd st w4f mn" style="--ch:204px">' + sf(cc, w, f2) + '</span></span><b>' + esc(gs.filter(function (x) { return x[0] === g; })[0][Z.en() ? 2 : 1]) + '</b></button>'; };
    var cols = obj ? OBJ.PALS.map(function (P, i) { return '<button data-xk="pal" data-v="' + i + '" class="' + (F.pal === i ? 'on' : '') + '" style="background:linear-gradient(135deg,' + P.a + ' 50%,' + P.b + ' 50%)" aria-label="' + esc(P.n) + '"></button>'; }).join('')
      : COLS.map(function (cl) { return '<button data-xk="col" data-v="' + cl + '" class="' + (F.col === cl ? 'on' : '') + '" style="background:' + cl + '" aria-label="' + cl + '"></button>'; }).join('');
    var lgs = [['logo', 'Logo'], ['ins', L('Inisial', 'Initials')], ['ikon', L('Ikon', 'Icon')]], has = !!logoOf(c);
    return '<h3>' + L('Tampilan kartu', 'Card appearance') + '</h3><div class="m-sub">' + esc(cc.n) + ' · ' + esc(I.wname(w)) + '</div>' +
      (w.type !== 'people' && X.openUbahAkun ? '<div class="mg41"><button data-xk="ren">' + MGI.ed + '<span>' + L('Ubah nama', 'Rename') + '</span></button><button data-xk="ren">' + MGI.mv + '<span>' + L('Pindah kategori', 'Move') + '</span></button>' + (X.a5hide ? '<button data-xk="hide" class="dg">' + MGI.hd + '<span>' + L('Sembunyikan', 'Hide') + '</span></button>' : '') + '</div>' : '') +
      '<div class="pv41"><span class="hcd st w4f" style="--ch:' + ch + 'px">' + sf(cc, w, F) + '</span></div>' +
      '<div class="x-fld"><label>' + L('Jenis akun', 'Account type') + ' <small class="x-mut">' + L('menentukan pilihan gaya', 'sets the style options') + '</small></label><div class="kj41">' + Object.keys(KJ).map(function (k) { return '<button class="' + (k === F.k ? 'on' : '') + '" data-xk="k" data-v="' + k + '">' + (IC[KJ[k].ic] || IC.wal) + '<span>' + esc(kjn(k)) + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="x-fld"><label>' + L('Gaya', 'Style') + '</label><div class="gt41">' + gs.map(function (g) { return mini(g[0]); }).join('') + '</div></div>' +
      '<div class="x-fld"><label>' + (obj ? L('Warna objek', 'Object colors') : L('Warna kartu', 'Card color')) + '</label><div class="sw41b">' + cols + '</div></div>' +
      (obj ? '' : '<div class="x-fld"><label>' + L('Logo di kiri atas', 'Top-left logo') + '</label><div class="lg41b">' + lgs.map(function (l) { var dis = l[0] === 'logo' && !has; return '<button class="' + (F.lg === l[0] ? 'on' : '') + '" data-xk="lg" data-v="' + l[0] + '" ' + (dis ? 'disabled' : '') + '>' + tile(cc, Object.assign(objSt(F), {lg: l[0]})) + '<span>' + l[1] + '</span></button>'; }).join('') +
        '<label class="lgup"><span class="t41 up">' + IC.plus + '</span><span>' + (has ? L('Ganti', 'Change') : L('Unggah', 'Upload')) + '</span><input type="file" accept="image/*" data-xk="up" hidden></label></div></div>') +
      (KJ[F.k].kode ? '<div class="x-fld"><label>' + L('Kode saham (4 huruf)', 'Ticker code (4 letters)') + '</label><input id="x-kode" data-nocalc="1" maxlength="4" autocapitalize="characters" value="' + esc(F.kode || '') + '" placeholder="BBCA"></div>' : '') +
      (KJ[F.k].num ? '<div class="x-fld"><label>' + L('4 digit terakhir', 'Last 4 digits') + '</label><input id="x-num" inputmode="numeric" data-nocalc="1" maxlength="4" value="' + esc(F.num === '0000' ? '' : F.num) + '" placeholder="1234"></div>' : '') +
      Z.foot('<button class="x-b2" data-xk="data">' + IC.edit + L('Data akun', 'Account data') + '</button>', '<button class="x-b1" data-xk="save">' + IC.check + L('Simpan', 'Save') + '</button>');
  }
  function open(c, w) {
    var st = styleOf(c, w); F = {c: c, w: w, k: st.k, g: st.g, col: st.col, pal: st.pal, lg: st.lg, num: st.num || '', kode: st.kode || '', n: c.n};
    Z.sheet('cf', cfHTML(), {cls: 'cf41'}); scaleMini();
  }
  function re() { Z.resheet(cfHTML()); scaleMini(); }
  function scaleMini() { setTimeout(function () { [].forEach.call(document.querySelectorAll('.gt41 .mw'), function (m) { var w = m.clientWidth, n = m.querySelector('.mn'); if (w && n) n.style.transform = 'scale(' + (w / 324) + ')'; }); }, 30); }
  function save() {
    var c = F.c, gaya = {k: F.k, g: F.g, lg: F.lg, col: F.col, pal: F.pal, num: F.num, kode: F.kode || '', ob: KJ[F.k].o ? F.g : 'none'};
    CSTY[c.id] = Object.assign({}, CSTY[c.id] || {}, gaya, {face: 'auto'}); try { localStorage.setItem('doit_cstyle', JSON.stringify(CSTY)); } catch (e) {}
    var r = rec(c.n), data = Object.assign({}, r || {}, {dompet: c.n, gaya: gaya}); delete data.id; delete data._oleh;
    Z.close(function () { X.render(); X.toast(L('Tampilan kartu disimpan', 'Card appearance saved')); });
    X.rc.save('akun', data, r ? r.id : undefined).catch(function () { /* tetap tersimpan di HP ini */ });
  }
  function upLogo(file) {
    Z.squareImg(file, 160).then(function (img) { var c = F.c, r = rec(c.n), data = Object.assign({}, r || {}, {dompet: c.n, logo: img}); delete data.id; delete data._oleh; return X.rc.save('akun', data, r ? r.id : undefined); })
      .then(function () { F.lg = 'logo'; re(); }).catch(function (e) { X.toast(X.srvErr ? X.srvErr(e) : L('Logo gagal disimpan', 'Could not save logo')); });
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-xk],[data-m="edit"]'); if (!el) return;
    if (el.dataset.m === 'edit') { var w = W.wById(M.wal), c = w && w.cards[Math.min(M.di || 0, w.cards.length - 1)]; if (!c || w.type === 'people') return; e.stopPropagation(); e.preventDefault(); open(c, w); return; }
    var a = el.dataset.xk, v = el.dataset.v; if (a === 'up' || el.tagName === 'LABEL') return; e.stopPropagation(); e.preventDefault(); if (!F) return;
    var ne = $('#x-num'); if (ne) F.num = ne.value.replace(/\D/g, '').slice(-4); var ke = $('#x-kode'); if (ke) F.kode = ke.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (a === 'k') { F.k = v; F.g = KJ[v].g[0][0]; if (KJ[v].o && F.pal == null) F.pal = 0; re(); }
    else if (a === 'g') { F.g = v; re(); } else if (a === 'col') { F.col = v; re(); } else if (a === 'pal') { F.pal = +v; re(); } else if (a === 'lg') { F.lg = v; re(); }
    else if (a === 'ren') { var rn = F.c.n; Z.close(function () { X.openUbahAkun(rn); }); }
    else if (a === 'hide') { var hn = F.c.n; Z.close(function () { X.a5hide(hn); X.toast(L('Akun disembunyikan. Tampilkan lagi lewat Pengaturan Aset.', 'Account hidden. Show it again in Asset settings.')); if (X.goBack) X.goBack(); }); }
    else if (a === 'save') save();
    else if (a === 'data') { var kd = F.c.kode; Z.close(function () { if (kd) X.openPage('asset', kd); }); }
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'x-kode' && F) { F.kode = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); var p2 = $('.pv41 .hcd'); if (p2) p2.innerHTML = sf(Object.assign({}, F.c, {n: F.n}), F.w, F); } if (e.target && e.target.id === 'x-num' && F) { F.num = e.target.value.replace(/\D/g, '').slice(-4); var p = $('.pv41 .hcd'); if (p) p.innerHTML = faceFor(Object.assign({}, F.c, {n: F.n}), F.w, F); } });
  document.addEventListener('change', function (e) { var el = e.target; if (el && el.matches && el.matches('[data-xk="up"]') && el.files && el.files[0]) upLogo(el.files[0]); });
  var dp0 = X.m4.dompet; X.m4.dompet = function () { hydrate(); return dp0.apply(this, arguments); };
  var hm0 = X.m4.home; X.m4.home = function () { hydrate(); return hm0.apply(this, arguments); };
  X.x42.cardFace = face41; X.x42.styleOf = styleOf;
})();
