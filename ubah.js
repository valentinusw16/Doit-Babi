if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['ubah'] = '4.4.0';
/* Do it v3.5 - ubah nama dan pindah kategori: dompet, kategori (grup), subkategori. Perlu server v3.5.
   Ditolak bila masih ada antrean sinkron yang belum terkirim (nama lama masih dipakai antrean itu). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.C) return;
  var S = X.S, I = window.I18N, t = X.t, esc = X.esc, A = X.A, $ = X.$, ICON = X.ICON;
  I.add('id', {'ub.ren': 'Ubah nama', 'ub.move': 'Pindah ke kategori', 'ub.name': 'Nama baru', 'ub.save': 'Simpan nama', 'ub.q': 'Masih ada {0} catatan yang belum terkirim. Tunggu sampai tersinkron dulu, lalu ubah nama.',
    'ub.note': 'Nama diubah di semua transaksi, jurnal, anggaran, dan rencana. HP lain memuat ulang datanya otomatis. Pastikan HP lain tidak punya catatan yang belum terkirim.', 'ub.sub': 'Atur subkategori', 'ub.grp': 'Ubah nama kategori', 'ub.wal': 'Ubah nama dompet', 'ub.ok': 'Tersimpan', 'ub.ico': 'Ubah ikon', 'ub.grp.l': 'Grup', 'ub.grp.new': 'Grup baru', 'ub.grp.nm': 'Nama grup baru', 'ub.kel.Kas': 'Seperti kas', 'ub.kel.Investasi': 'Seperti investasi', 'ub.nomove': 'Akun jenis ini tidak bisa dipindah grup.', 'ub.hide': 'Sembunyikan', 'ub.show': 'Tampilkan', 'ub.del': 'Hapus', 'ub.used': 'Dipakai {0} transaksi, jadi hanya bisa disembunyikan.', 'ub.hidden': 'Tersembunyi: tidak muncul di form Catat, riwayat tetap utuh.', 'ub.del.q': 'Yakin hapus? Ketuk lagi.', 'ub.wnote': 'Ganti nama berlaku di semua transaksi lama. Server menyalin cadangan sheet dulu.', 'ub.busy': 'Menyimpan...', 'ub.same': 'Nama belum berubah'});
  I.add('en', {'ub.ren': 'Rename', 'ub.move': 'Move to category', 'ub.name': 'New name', 'ub.save': 'Save name', 'ub.q': '{0} entries have not been sent yet. Wait until they sync, then rename.',
    'ub.note': 'The name changes in every transaction, journal line, budget and plan. Other phones reload their data automatically. Make sure other phones have no unsent entries.', 'ub.sub': 'Subcategory settings', 'ub.grp': 'Rename category', 'ub.wal': 'Rename wallet', 'ub.ok': 'Saved', 'ub.ico': 'Change icon', 'ub.grp.l': 'Group', 'ub.grp.new': 'New group', 'ub.grp.nm': 'New group name', 'ub.kel.Kas': 'Cash-like', 'ub.kel.Investasi': 'Investment-like', 'ub.nomove': 'This kind of account cannot change group.', 'ub.hide': 'Hide', 'ub.show': 'Show', 'ub.del': 'Delete', 'ub.used': 'Used by {0} transactions, so it can only be hidden.', 'ub.hidden': 'Hidden: not shown in the Add form, history stays intact.', 'ub.del.q': 'Sure? Tap again.', 'ub.wnote': 'Renaming applies to every past transaction. The server copies a sheet backup first.', 'ub.busy': 'Saving...', 'ub.same': 'Name is unchanged'});
  var U = null;
  function render() {
    if (!U) { $('#overlay2').innerHTML = ''; return; }
    var h = '<div class="scrim" data-act="ub-close"></div><div class="sheet"><div class="sheet-h"><div class="sh-t">' + esc(U.title) + '</div><button class="x" data-act="ub-close" aria-label="' + t('close') + '">' + ICON.x + '</button></div><div class="sheet-b">' +
      '<label class="lbl2">' + t('ub.name') + '</label><input class="input" id="ub-nama" value="' + esc(U.nama) + '" autocomplete="off" maxlength="40">';
    if (U.kind === 'sub') {
      h += '<label class="lbl2">' + t('ub.move') + '</label><div class="chips">' + U.groups.map(function (g) { return '<button class="chip' + (g === U.kategori ? ' on' : '') + '" data-act="ub-move" data-v="' + esc(g) + '">' + esc(X.dn(g)) + '</button>'; }).join('') + '</div>' +
        (X.A['ik-open'] && U.ik ? '<div class="btnrow2" style="margin-top:12px"><button class="btn sm" data-act="ub-ico">' + t('ub.ico') + '</button></div>' : '');
    }
    if (U.kind === 'dompet' && U.grpOk !== undefined) {
      if (!U.grpOk) h += '<div class="note">' + t('ub.nomove') + '</div>';
      else {
        h += '<label class="lbl2">' + t('ub.grp.l') + '</label><div class="chips">' + X.grp.list().map(function (g) { return '<button class="chip' + (g.id === U.grp ? ' on' : '') + '" data-act="ub-grp-pick" data-v="' + esc(g.id) + '">' + esc(g.n) + '</button>'; }).join('') +
          '<button class="chip' + (U.grp === '+' ? ' on' : '') + '" data-act="ub-grp-pick" data-v="+">+ ' + t('ub.grp.new') + '</button></div>';
        if (U.grp === '+') h += '<label class="lbl2">' + t('ub.grp.nm') + '</label><input class="input" id="ub-gnew" value="' + esc(U.gnew || '') + '" autocomplete="off" maxlength="30">' +
          '<div class="chips">' + ['Kas', 'Investasi'].map(function (k) { return '<button class="chip' + (U.gkel === k ? ' on' : '') + '" data-act="ub-gkel" data-v="' + k + '">' + t('ub.kel.' + k) + '</button>'; }).join('') + '</div>';
      }
    }
    if (U.kind === 'sub') {
      var nUse = U.used || 0;
      h += '<div class="btnrow2" style="margin-top:12px"><button class="btn sm" data-act="ub-aktif">' + t(U.aktif ? 'ub.hide' : 'ub.show') + '</button>' + (nUse ? '' : '<button class="btn sm" data-act="ub-hapus">' + t(U.cdel ? 'ub.del.q' : 'ub.del') + '</button>') + '</div>' +
        (nUse ? '<div class="note">' + t('ub.used', nUse) + '</div>' : '') + (U.aktif ? '' : '<div class="note">' + t('ub.hidden') + '</div>');
    }
    if ((U.kind === 'sub' || U.kind === 'kategori') && X.v361) h += X.v361.trBlock(U.lama);
    h += '<div class="note">' + t(U.kind === 'dompet' ? 'ub.wnote' : 'ub.note') + '</div></div><div class="sheet-f">' + (U.err ? '<div class="err">' + esc(U.err) + '</div>' : '') +
      '<button class="btn primary" data-act="ub-save"' + (U.busy ? ' disabled' : '') + '>' + t(U.busy ? 'ub.busy' : 'ub.save') + '</button></div></div>';
    $('#overlay2').innerHTML = h;
  }
  function guard() { if (S.queue && S.queue.length) { U.err = t('ub.q', S.queue.length); render(); return false; } return true; }
  function call(req, okMsg) {
    if (!guard()) return;
    U.busy = true; U.err = ''; render();
    X.api('ubahNama', req).then(function (r) {
      if (r.tetap) { U.busy = false; U.err = t('ub.same'); render(); return; }
      var lp = S.prefs && S.prefs.lastDompet; if (lp && req.kind === 'dompet') Object.keys(lp).forEach(function (k) { if (lp[k] === req.lama) lp[k] = req.baru; });
      return X.syncNow({full: true, master: true}).then(function () { U = null; render(); X.toast(okMsg || t('ub.ok')); X.render(); });
    }).catch(function (e) { U.busy = false; U.err = X.srvErr(e); render(); });
  }
  function saveDompet(nama) {
    if (!guard()) return;
    var cur = U.lama, tgt = null, kodeD = U.kode;
    if (U.grpOk && U.grp) {
      if (U.grp === '+') {
        var gn = X.C.clean(U.gnew || ''); if (gn.length < 2) { U.err = X.t('w.short'); render(); return; }
        tgt = {nw: true, n: gn, kel: U.gkel || 'Kas'};
      } else { var gg = X.grp.list().filter(function (x) { return x.id === U.grp; })[0]; tgt = gg ? {id: gg.id, kel: gg.kel} : null; }
    }
    var rename = nama !== U.lama, move = tgt && tgt.kel !== U.kel0, regrp = tgt && (tgt.nw || tgt.id !== U.grp0);
    if (!rename && !move && !regrp) { U.err = t('ub.same'); render(); return; }
    U.busy = true; U.err = ''; render();
    var p = Promise.resolve();
    if (rename) p = p.then(function () { return X.api('ubahNama', {kind: 'dompet', lama: cur, baru: nama}); }).then(function (r) { if (r.tetap) return; var lp = S.prefs && S.prefs.lastDompet; if (lp) Object.keys(lp).forEach(function (k) { if (lp[k] === cur) lp[k] = nama; }); cur = nama; });
    if (move) p = p.then(function () { return X.api('ubahNama', {kind: 'dompetKel', lama: cur, baru: tgt.kel}); });
    p.then(function () { return X.syncNow({full: true, master: true}); }).then(function () {
      if (!regrp) return;
      return (tgt.nw ? X.grp.add(tgt.n, tgt.kel) : Promise.resolve(tgt.id)).then(function (gid) { return X.grp.assign(kodeD, gid); });
    }).then(function () { U = null; render(); X.toast(t('ub.ok')); X.render(); }).catch(function (e) { U.busy = false; U.err = X.srvErr(e); render(); });
  }
  X.openUbahAkun = function (nama) {
    var d = S.M.dompet[nama]; if (!d) return; var a = S.M.akun[String(d.KodeAkun)] || {}, kel = a.Kelompok, ok = kel === 'Kas' || kel === 'Investasi';
    open({kind: 'dompet', title: t('ub.wal'), lama: nama, nama: nama, kode: String(d.KodeAkun), kel0: kel, grpOk: ok, grp: ok ? X.grp.of(d.KodeAkun, kel, nama) : '', grp0: ok ? X.grp.of(d.KodeAkun, kel, nama) : '', gkel: 'Kas'});
  };
  function open(o) { U = Object.assign({err: '', busy: false}, o); render(); var i = $('#ub-nama'); if (i) { i.focus(); i.select(); } }
  X.openUbah = open;
  document.addEventListener('input', function (e) { if (U && e.target && e.target.id === 'ub-nama') U.nama = e.target.value; if (U && e.target && e.target.id === 'ub-gnew') U.gnew = e.target.value; });
  Object.assign(A, {
    'ub-close': function () { U = null; render(); },
    'ub-save': function () {
      var nama = X.C.clean(U.nama); if (nama.length < 2) { U.err = X.t('w.short'); render(); return; }
      if (U.kind === 'dompet') { saveDompet(nama); return; }
      else if (U.kind === 'kategori') call({kind: 'kategori', jenis: U.jenis, lama: U.lama, baru: nama});
      else call({kind: 'sub', kode: U.kode, baru: nama});
    },
    'ub-move': function (el) { var g = el.dataset.v; if (g === U.kategori) return; call({kind: 'pindah', kode: U.kode, baru: g}); },
    'ub-ico': function () { var k = U.kode; U = null; render(); A['ik-open']({dataset: {k: k}}); },
    'ub-grp-pick': function (el) { U.grp = el.dataset.v; render(); },
    'ub-gkel': function (el) { U.gkel = el.dataset.v; render(); },
    'ub-aktif': function () { call({kind: 'subAktif', kode: U.kode, aktif: !U.aktif}); },
    'ub-hapus': function () { if (!U.cdel) { U.cdel = 1; render(); return; } call({kind: 'subHapus', kode: U.kode}); },
    'ub-grp': function (el) { open({kind: 'kategori', title: t('ub.grp'), jenis: S.katJenis, lama: el.dataset.g, nama: el.dataset.g}); },
    'ub-wal': function (el) { open({kind: 'dompet', title: t('ub.wal'), lama: el.dataset.n, nama: el.dataset.n}); }
  });
  var origIk = A['ik-open'];
  A['ik-open'] = function (el) {
    var kode = el.dataset.k, k = S.M.katByKode[kode]; if (!k) return origIk && origIk(el);
    var groups = []; S.M.kategori.forEach(function (x) { if (x.Jenis === k.Jenis && x.Kategori !== X.NONOP_G && groups.indexOf(x.Kategori) < 0) groups.push(x.Kategori); });
    open({kind: 'sub', title: t('ub.sub') + ' · ' + X.dn(k.SubKategori), kode: kode, lama: k.SubKategori, nama: k.SubKategori, kategori: k.Kategori, groups: groups, ik: true, aktif: !!k.Aktif, used: Object.keys(S.tx).reduce(function (n, id) { return n + (S.tx[id].KodeAkun === kode ? 1 : 0); }, 0)});
    A['ub-ico'] = function () { var kk = kode; U = null; render(); origIk({dataset: {k: kk}}); };
  };
  var prevAsset = X.hooks.assetTop;
  X.hooks.assetTop = function (kode, d, book) {
    var h = prevAsset ? prevAsset(kode, d, book) : '';
    if (d) h += '<div style="margin:0 0 10px"><button class="link" data-act="ub-wal" data-n="' + esc(d.Nama) + '">' + t('ub.ren') + '</button></div>';
    return h;
  };
})();
