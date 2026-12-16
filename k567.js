if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['k567'] = '5.5.70';
/* Do it v5.5.70 - Kategori: halaman baru (hero, pilih Pengeluaran/Pendapatan, kisi notes per kategori, ikon cepat),
   sheet kategori bergaya notes. Ubah nama, ubah subkategori, dan tambah subkategori memakai sheet lama (logika tidak berubah). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.x42 || !X.info || !X.catIcon) return;
  var S = X.S, esc = X.esc, Z = X.x42, L = Z.L, A = X.A, dn = X.dn;
  function $(s) { return document.querySelector(s); }
  var COL = ['#f6d98a', '#f2b6a0', '#b9d9c0', '#b7cdea', '#d9c0e6', '#f0c6d4', '#c9dca0', '#e8cfa6'], ROT = [-1.2, .8, -.6, 1, -.9, .6];
  X.info.add('k6', L('Cara memakai Kategori', 'Using Categories'), [L('Kategori dibagi dua: Pengeluaran dan Pendapatan. Pilih di bagian atas.', 'Expense and Income categories.'), L('Ketuk satu notes untuk melihat subkategorinya.', 'Tap a note to see its subcategories.'), L('Ketuk subkategori untuk ubah nama, pindah kategori, ganti ikon, sembunyikan, atau hapus. Subkategori yang sudah dipakai transaksi hanya bisa disembunyikan.', 'Tap a subcategory to edit it.'), L('Mengubah nama ikut mengubah semua transaksi, anggaran, dan rencana lama.', 'Renaming updates old records too.')]);
  function data() {
    var j = S.katJenis || 'Expense', g = {}, ord = [], hid = [];
    Object.keys(S.M.katByKode).map(function (c) { return S.M.katByKode[c]; }).filter(function (k) { return k.Jenis === j; }).forEach(function (k) { if (!g[k.Kategori]) { g[k.Kategori] = []; ord.push(k.Kategori); } g[k.Kategori].push(k); if (!k.Aktif) hid.push(k); });
    return {j: j, g: g, ord: ord, hid: hid, n: ord.reduce(function (a, k) { return a + g[k].length; }, 0)};
  }
  function qa(d) {
    var IC = X.a5.IC, inc = d.j === 'Income';
    return '<div class="a5acts b5acts h5qa k5qa k6qa"><button data-k6="jen" data-v="Expense" class="' + (!inc ? 'on' : '') + '"><i>' + (IC.out || X.ICON.plus) + '</i>' + L('Pengeluaran', 'Expense') + '</button><button data-k6="jen" data-v="Income" class="' + (inc ? 'on' : '') + '"><i>' + (IC['in'] || X.ICON.plus) + '</i>' + L('Pendapatan', 'Income') + '</button><button data-k6="add"><i>' + X.ICON.plus + '</i>' + L('Tambah', 'Add') + '</button><button data-k6="hid"><i>' + X.ICON.eye + (d.hid.length ? '<u>' + d.hid.length + '</u>' : '') + '</i>' + L('Tersembunyi', 'Hidden') + '</button></div>';
  }
  function pageHTML() {
    var d = data(), inc = d.j === 'Income';
    var h = '<div class="a5 k6"><div class="a5hero k5hr">' + X.info.btn('k6', 'hi') + '<i class="tp"></i><small>' + (inc ? L('Kategori pendapatan', 'Income categories') : L('Kategori pengeluaran', 'Expense categories')) + '</small><div class="k5big"><b>' + d.ord.length + '</b><span>' + L('kategori', 'categories') + '</span></div><div class="k5hl">' + d.n + L(' subkategori', ' subcategories') + (d.hid.length ? ' · ' + d.hid.length + L(' tersembunyi', ' hidden') : '') + '</div></div>' +
      '' + qa(d) + '<div class="k6grid">';
    d.ord.forEach(function (g, i) {
      var subs = d.g[g], act = subs.filter(function (k) { return k.Aktif; });
      h += '<button class="k6t" data-k6="grp" data-v="' + esc(g) + '" style="--c:' + COL[i % COL.length] + ';--r:' + ROT[i % ROT.length] + 'deg"><i class="tp"></i><span class="ic">' + X.catIcon(g) + '</span><b>' + esc(dn(g)) + '</b><small>' + subs.length + L(' subkategori', ' subcategories') + '</small><em>' + act.slice(0, 2).map(function (k) { return esc(dn(k.SubKategori)); }).join(' · ') + (act.length > 2 ? ' +' + (act.length - 2) : '') + '</em></button>';
    });
    return h + '</div>' + (d.ord.length ? '' : '<div class="m-empty">' + L('Belum ada kategori.', 'No categories.') + '</div>') + '</div>';
  }
  Z.page('kat', {title: function () { return L('Kategori', 'Categories'); }, render: pageHTML});
  function grpSheet(g) {
    var d = data(), subs = d.g[g] || [], i = d.ord.indexOf(g), sys = g === X.NONOP_G;
    return '<div class="k5sh k6gs" style="--c:' + COL[Math.max(i, 0) % COL.length] + '"><i class="tp"></i><div class="k6n1"><span class="ic">' + X.catIcon(g) + '</span><div><h3>' + esc(dn(g)) + '</h3><small>' + subs.length + L(' subkategori', ' subcategories') + '</small></div>' + X.info.btn('k6') + '</div>' +
      '<div class="k6chips">' + subs.map(function (k) { return '<button class="k6ch' + (k.Aktif ? '' : ' dim') + '" data-k6="sub" data-v="' + esc(k.KodeAkun) + '"><i>' + X.catIcon(g, k.SubKategori, k.KodeAkun) + '</i>' + esc(dn(k.SubKategori)) + '</button>'; }).join('') + '</div>' +
      (sys ? '<div class="k6sys">' + L('Kategori sistem untuk selisih saldo dan penyesuaian. Namanya tidak bisa diubah.', 'System category.') + '</div>' : '<button class="k5opt" data-k6="addsub" data-v="' + esc(g) + '"><b>+ ' + L('Tambah subkategori', 'Add subcategory') + '</b><small>' + L('Masuk ke kategori ' + dn(g) + '.', 'Goes into this category.') + '</small></button><button class="k5opt" data-k6="ren" data-v="' + esc(g) + '"><b>' + L('Ubah nama kategori', 'Rename category') + '</b><small>' + L('Nama berubah di semua transaksi, anggaran, dan rencana.', 'Updates every record.') + '</small></button>') + '</div>' + Z.foot('<span></span>', '<button class="x-b2" data-k6="x">' + L('Tutup', 'Close') + '</button>');
  }
  function hidSheet() {
    var d = data();
    return '<h3>' + L('Subkategori tersembunyi', 'Hidden subcategories') + '</h3><div class="m-sub">' + L('Tidak muncul di form Catat. Ketuk untuk menampilkan lagi.', 'Not shown in the Record form.') + '</div>' + (d.hid.length ? '<div class="k6chips">' + d.hid.map(function (k) { return '<button class="k6ch dim" data-k6="sub" data-v="' + esc(k.KodeAkun) + '"><i>' + X.catIcon(k.Kategori, k.SubKategori, k.KodeAkun) + '</i>' + esc(dn(k.SubKategori)) + '<small>' + esc(dn(k.Kategori)) + '</small></button>'; }).join('') + '</div>' : '<div class="m-empty">' + L('Tidak ada yang tersembunyi.', 'None hidden.') + '</div>') + Z.foot('<span></span>', '<button class="x-b2" data-k6="x">' + L('Tutup', 'Close') + '</button>');
  }

  /* ---------- form: tambah subkategori, ubah nama kategori, atur subkategori ---------- */
  var E = null, C = X.C;
  function nm(key) { var r = (S.rencana || []).filter(function (x) { return x.Tipe === 'tampilan' && x.ID === 'NAMA-KATEGORI'; })[0]; return (r && r.Data && r.Data.nm && r.Data.nm[key]) || {}; }
  function groupsOf(j) { var g = []; S.M.kategori.forEach(function (k) { if (k.Jenis === j && k.Kategori !== X.NONOP_G && g.indexOf(k.Kategori) < 0) g.push(k.Kategori); }); return g; }
  function colOf(g) { var i = data().ord.indexOf(g); return i < 0 ? '#fff3b8' : COL[i % COL.length]; }
  function showE() { var h = formHTML(); if ($('#m-ovl .m-sheet.x-sh')) Z.resheet(h); else Z.sheet('k6f', h); }
  function valid() { var n = C.clean(E.nama || ''); return E.mode === 'add' ? (n || C.clean(E.en || '')).length >= 2 : n.length >= 2; }
  function trBox() {
    if (E.mode === 'add') return '<div class="k6fl"><label>' + L('Nama bahasa Inggris (opsional)', 'English name (optional)') + '</label><input id="k6te" value="' + esc(E.en || '') + '" placeholder="' + L('mis. Coffee', 'e.g. Coffee') + '" maxlength="40" autocomplete="off"></div>';
    return '<button class="k6tg" data-k6="tr">' + L('Terjemahan nama', 'Name translation') + '<i>' + (E.tr ? '−' : '+') + '</i></button>' + (E.tr ? '<div class="k6fl2"><input id="k6ti" value="' + esc(E.id || '') + '" placeholder="Indonesia" maxlength="40" autocomplete="off"><input id="k6te" value="' + esc(E.en || '') + '" placeholder="English" maxlength="40" autocomplete="off"></div>' : '');
  }
  function chips(sel, act) { return '<div class="k6chips">' + groupsOf(E.jenis).map(function (g) { return '<button class="k6ch' + (g === sel ? ' on' : '') + '" data-k6="' + act + '" data-v="' + esc(g) + '"><i>' + X.catIcon(g) + '</i>' + esc(dn(g)) + '</button>'; }).join('') + '</div>'; }
  function formHTML() {
    var add = E.mode === 'add', ren = E.mode === 'ren', sub = E.mode === 'sub', inc = E.jenis === 'Income';
    var h = '<div class="k5sh k6gs k6f" style="--c:' + (add ? '#fff3b8' : colOf(sub ? E.kat0 : E.lama)) + '"><i class="tp"></i><h3>' + (add ? L('Subkategori baru', 'New subcategory') : ren ? L('Ubah nama kategori', 'Rename category') : L('Atur subkategori', 'Edit subcategory')) + X.info.btn('k6') + '</h3>';
    if (add) h += '<div class="k6st"><u>1</u>' + L('Masuk ke kategori mana?', 'Which category?') + '</div>' + chips(E.kat, 'fg') + '<div class="k6st"><u>2</u>' + L('Namanya apa?', 'What is it called?') + '</div>';
    else h += '<div class="k6n1"><span class="ic">' + (sub ? X.catIcon(E.kat0, E.lama, E.kode) : X.catIcon(E.lama)) + '</span><div><small>' + L('Nama sekarang', 'Current name') + '</small><b>' + esc(dn(E.lama)) + '</b></div></div><div class="k6st">' + L('Nama baru', 'New name') + '</div>';
    h += '<input class="k6in" id="k6n" value="' + esc(E.nama) + '" placeholder="' + (add ? L('mis. Kopi dan camilan', 'e.g. Coffee') : '') + '" maxlength="40" autocomplete="off">';
    if (sub) {
      h += '<div class="k6st">' + L('Pindah ke kategori', 'Move to category') + '</div>' + chips(E.kat, 'fg') + '<div class="k6act"><button data-k6="ico">' + L('Ubah ikon', 'Change icon') + '</button><button data-k6="akt">' + (E.aktif ? L('Sembunyikan', 'Hide') : L('Tampilkan', 'Show')) + '</button>' + (E.used ? '' : '<button class="red" data-k6="del">' + (E.del ? L('Yakin hapus?', 'Sure?') : L('Hapus', 'Delete')) + '</button>') + '</div>' +
        (E.used ? '<div class="k6sys">' + L('Dipakai ' + E.used + ' transaksi, jadi hanya bisa disembunyikan.', 'Used by ' + E.used + ' transactions: can only be hidden.') + '</div>' : '') + (E.aktif ? '' : '<div class="k6sys">' + L('Sedang tersembunyi: tidak muncul di form Catat.', 'Hidden from the Record form.') + '</div>');
    }
    h += trBox() + (add ? '' : '<div class="k6sys">' + L('Nama berubah di semua transaksi, jurnal, anggaran, dan rencana. HP lain memuat ulang otomatis.', 'Renames every record.') + '</div>') + '<div class="b5wn k6er" id="k6err"' + (E.err ? '' : ' style="display:none"') + '>' + esc(E.err || '') + '</div></div>';
    return h + Z.foot('<button class="x-b2" data-k6="x">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1' + (valid() && !E.busy ? '' : ' dis') + '" id="k6go" data-k6="save">' + (E.busy ? L('Menyimpan…', 'Saving…') : add ? L('Simpan subkategori', 'Save') : L('Simpan nama', 'Save')) + '</button>');
  }
  function openAdd(g) { var j = S.katJenis || 'Expense', gs = groupsOf(j); E = {mode: 'add', jenis: j, kat: g && gs.indexOf(g) >= 0 ? g : gs[0] || '', nama: '', en: '', err: '', busy: 0}; showE(); }
  function openRen(g) { var m = nm(g); E = {mode: 'ren', jenis: S.katJenis || 'Expense', lama: g, nama: g, id: m.id || '', en: m.en || '', tr: 0, err: '', busy: 0}; showE(); }
  function openSub(k) {
    var x = S.M.katByKode[k]; if (!x) return; var m = nm(x.SubKategori), used = Object.keys(S.tx).reduce(function (n, id) { return n + (S.tx[id].KodeAkun === k ? 1 : 0); }, 0);
    E = {mode: 'sub', jenis: x.Jenis, kode: k, lama: x.SubKategori, nama: x.SubKategori, kat0: x.Kategori, kat: x.Kategori, aktif: !!x.Aktif, used: used, del: 0, id: m.id || '', en: m.en || '', tr: 0, err: '', busy: 0}; showE();
  }
  function fail(msg) { E.err = msg; E.busy = 0; showE(); }
  function done(msg) { return X.syncNow({full: true, master: true}).then(function () { Z.close(function () { X.toast(msg); X.render(); }); }); }
  function ucall(req) { return X.api('ubahNama', req); }
  function save() {
    if (!valid() || E.busy) return; if (S.queue && S.queue.length) return fail(X.t('ub.q', S.queue.length));
    var nama = C.clean(E.nama || ''), nid = C.clean(E.id || ''), nen = C.clean(E.en || ''); E.busy = 1; E.err = ''; showE();
    if (E.mode === 'add') {
      var an = nama || nen; X.api('kategoriBaru', {jenis: E.jenis, kategori: E.kat, sub: an}).then(function (r) {
        var p = nen && nen !== an && X.v361 ? X.v361.setNM(an, an, nen) : Promise.resolve(); return p.then(function () { return done(r.dup ? X.t('k.dup') : X.t('k.ok')); });
      }).catch(function (e) { fail(X.srvErr(e)); }); return;
    }
    var p = Promise.resolve(), nmKey = E.lama;
    if (E.mode === 'ren') { if (nama !== E.lama) p = p.then(function () { return ucall({kind: 'kategori', jenis: E.jenis, lama: E.lama, baru: nama}); }); }
    else {
      if (nama !== E.lama) p = p.then(function () { return ucall({kind: 'sub', kode: E.kode, baru: nama}); });
      if (E.kat !== E.kat0) p = p.then(function () { return ucall({kind: 'pindah', kode: E.kode, baru: E.kat}); });
    }
    p.then(function () {
      var had = nm(E.lama), chg = nid !== (had.id || '') || nen !== (had.en || '') || nama !== E.lama; if (!chg || !X.v361) return;
      return (nama !== E.lama ? X.v361.setNM(E.lama, '', '') : Promise.resolve()).then(function () { return X.v361.setNM(nama, nid, nen); });
    }).then(function () { return done(X.t('ub.ok')); }).catch(function (e) { fail(X.srvErr(e)); });
  }
  function subCall(req, msg) { if (S.queue && S.queue.length) return fail(X.t('ub.q', S.queue.length)); E.busy = 1; showE(); ucall(req).then(function () { return done(msg); }).catch(function (e) { fail(X.srvErr(e)); }); }
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!E || !t || !t.id) return;
    if (t.id === 'k6n') E.nama = t.value; else if (t.id === 'k6ti') E.id = t.value; else if (t.id === 'k6te') E.en = t.value; else return;
    var g = $('#k6go'); if (g) g.classList.toggle('dis', !valid());
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-k6]'); if (!b) return; ev.stopPropagation();
    var a = b.getAttribute('data-k6'), v = b.getAttribute('data-v') || '';
    if (a === 'jen') { S.katJenis = v; X.render(); return; }
    if (a === 'grp') { Z.sheet('k6', grpSheet(v)); return; }
    if (a === 'hid') { Z.sheet('k6h', hidSheet()); return; }
    if (a === 'x') { E = null; Z.close(); return; }
    if (a === 'add') { openAdd(); return; }
    if (a === 'sub') { Z.close(function () { openSub(v); }); return; }
    if (a === 'addsub') { Z.close(function () { openAdd(v); }); return; }
    if (a === 'ren') { Z.close(function () { openRen(v); }); return; }
    if (a === 'fg') { E.kat = v; showE(); return; }
    if (a === 'tr') { E.tr = E.tr ? 0 : 1; showE(); return; }
    if (a === 'save') { save(); return; }
    if (a === 'akt') { subCall({kind: 'subAktif', kode: E.kode, aktif: !E.aktif}, X.t('ub.ok')); return; }
    if (a === 'del') { if (!E.del) { E.del = 1; showE(); return; } subCall({kind: 'subHapus', kode: E.kode}, X.t('ub.ok')); return; }
    if (a === 'ico') { var kk = E.kode; Z.close(function () { A['ik-open']({dataset: {k: kk}}); A['ub-ico'](); }); return; }
  }, true);
  var op = X.openPage; X.openPage = function (name) { if (name === 'categories' && X.m4 && X.m4.on && X.m4.on()) return Z.go('kat'); return op.apply(this, arguments); };
})();
