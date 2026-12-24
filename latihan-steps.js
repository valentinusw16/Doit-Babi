/* Do it - langkah panduan modul Event. Berjalan di dalam bingkai latihan. */
(function () {
  var B = window.__LAT, mem = B.mem || {}, idx = B.step || 0, last = '', ring = null, booted = false;
  var X, E5, C, S;
  var TAB = ['[data-g4=tab][data-v=event]', '.m-tab[data-g4t=laporan]'];
  var CARD = ['[data-g4=evd]'].concat(TAB);
  function ev() {
    if (mem.eid && E5.get(mem.eid)) return E5.get(mem.eid);
    var e = E5.all().filter(function (x) { return (x.nama || '').trim() && x.aktif !== false; })[0]; if (e) mem.eid = e.id; return e || null;
  }
  function add(d, n) { var t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function diff(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function upd(fn) { var e = ev(); if (!e) return; var x = JSON.parse(JSON.stringify(e)); fn(x); E5.put(x, true); }
  function txEv() { var e = ev(); if (!e) return false; var t = E5.tagOf ? E5.tagOf(e) : X.e5.tagOf(e); return Object.keys(S.tx).some(function (k) { var x = S.tx[k]; return x.Status === 'Aktif' && x.Jenis === 'Expense' && t && String(x.Tag || '').replace(/#/g, '').split(/[\s,]+/).indexOf(t) >= 0; }); }
  function hasDok() { var e = ev(); if (!e) return false; if ((e.rv && e.rv.c) || (e.ag || []).some(function (a) { return a.rv && (a.rv.r || a.rv.c); })) return true; try { return (X.rc.list('tampilan') || []).some(function (r) { return r.ev === e.id && (r.jenis === 'foto5' || r.jenis === 'evlink'); }); } catch (x) { return false; } }
  function reload(user, offset) {
    try { X.b5.flush(); } catch (e) {}
    setTimeout(function () { parent.postMessage({pd: 1, type: 'reload', state: {mod: B.mod, user: user, offset: offset, step: idx, mem: mem, snap: window.__LATSNAP()}}, '*'); }, 900);
  }
  function jump(n, pick) { var e = ev(); if (!e) return; mem.j = n; idx++; reload('Mukijo', (B.offset || 0) + diff(C.todayLocal(), pick(e))); }

  var EVENT = [
    {t: 'Buat event baru', x: 'Buka Rencana, tab Event, lalu ketuk Event baru. Isi nama, jenis, tanggal, peserta, dan sumber dana. Simpan sampai nama event tampil.', sel: ['[data-g4s=ewn]', '[data-g4=ewz]', '[data-g4=enew]'].concat(TAB), done: function () { return !!ev(); },
      auto: function () { var e = E5.blank(), m = add(C.todayLocal(), 14); e.nama = 'Liburan Bandung'; e.tag = 'liburan-bandung'; e.mulai = m; e.selesai = add(m, 2); e.lokasi = 'Bandung'; mem.eid = E5.put(e, true); }},
    {t: 'Isi biaya', x: 'Ketuk + Biaya, isi nama dan nominal perkiraan, lalu simpan. Jumlah semua biaya menjadi pagu event.', sel: ['[data-g4=ibx]', '[data-g4=evp]', '[data-g4=eg]'].concat(TAB), done: function () { var e = ev(); return e && (e.pos || []).length > 0; },
      auto: function () { upd(function (x) { x.pos = [['Penginapan', 'Penginapan', 1500000], ['Makan bersama', 'Makan', 900000], ['Bensin dan tol', 'Transport', 600000]].map(function (p, i) { return {id: 'lp' + i, n: p[0], g: p[1], m: 't', a: p[2]}; }); }); }},
    {t: 'Susun agenda', x: 'Ketuk + Agenda. Pilih per hari atau sepanjang event, lalu tambahkan minimal satu kegiatan.', sel: ['[data-g4=itn]', '[data-g4=evp]', '[data-g4=eg]'].concat(TAB), done: function () { var e = ev(); return e && (e.ag || []).length > 0; },
      auto: function () { upd(function (x) { x.ag = [{id: 'la1', d: x.mulai, t: '07:00', n: 'Berangkat', l: 'Tol Cipularang'}, {id: 'la2', d: add(x.mulai, 1), t: '10:00', n: 'Wisata keluarga', l: 'Lembang'}]; }); }},
    {t: 'Siapkan daftar persiapan', x: 'Ketuk + Persiapan. Tulis yang harus beres sebelum berangkat dan pilih tenggatnya.', sel: ['[data-g4=ipx]', '[data-g4=evp]', '[data-g4=eg]'].concat(TAB), done: function () { var e = ev(); return e && (e.cl || []).length > 0; },
      auto: function () { upd(function (x) { x.cl = [['Booking penginapan', -7], ['Cek kondisi mobil', -3], ['Siapkan uang tunai', -1]].map(function (c, i) { return {id: 'lc' + i, n: c[0], d: add(x.mulai, c[1]), ok: 0}; }); }); }},
    {t: 'Ajukan persetujuan', x: 'Ketuk Ajukan persetujuan Manjiro di bagian bawah. Event bersama baru aktif setelah pasangan setuju.', sel: ['[data-g4=esend]', '[data-g4=evp]', '[data-g4=eg]'].concat(TAB), done: function () { var e = ev(); return e && (e.status === 'wait' || e.status === 'aktif'); },
      auto: function () { upd(function (x) { x.status = 'wait'; x.kirim = {oleh: 'Mukijo', tgl: C.todayLocal()}; }); }},
    {t: 'Manjiro menyetujui', x: function () { return S.cfg.user === 'Mukijo' ? 'Pengajuan sudah terkirim. Sekarang lihat dari ponsel Manjiro.' : 'Kamu sekarang Manjiro. Buka event yang menunggu, periksa, lalu setujui.'; }, action: function () { return S.cfg.user === 'Mukijo' ? 'Ganti ke Manjiro' : ''; }, act: function () { reload('Manjiro', B.offset || 0); },
      sel: ['[data-e5=aprok]', '[data-e5=appr]', '[data-g4=evp]', '[data-g4=eg]'].concat(TAB), done: function () { var e = ev(); return e && e.status === 'aktif'; },
      auto: function () { upd(function (x) { x.status = 'aktif'; x.ap = {oleh: 'Manjiro', tgl: C.todayLocal()}; }); }},
    {t: 'Maju ke 3 hari sebelum berangkat', x: 'Event sudah aktif. Tanggal simulasi dimajukan dan kamu kembali menjadi Mukijo.', action: function () { return 'Loncat ke H-3'; }, act: function () { jump(1, function (e) { return add(e.mulai, -3); }); }, done: function () { return mem.j >= 1; }},
    {t: 'Centang persiapan', x: 'Buka event, lalu ketuk persiapan yang sudah beres.', sel: ['.g4-ckr:not(.ok)'].concat(CARD), done: function () { var e = ev(); return e && (e.cl || []).some(function (c) { return c.ok; }); },
      auto: function () { upd(function (x) { if (x.cl[0]) x.cl[0].ok = 1; }); }},
    {t: 'Ubah rencana', x: 'Masih sebelum berangkat, rencana boleh diubah. Ketuk Ubah rencana, tambah satu biaya atau agenda, lalu Selesai. Sejak hari pertama rencana terkunci.', sel: ['[data-e5=epsave]', '[data-e5=easave]', '[data-e5=pe][data-v=""]', '[data-g4=evpl]'].concat(CARD), done: function () { var e = ev(); if (!e) return false; var now = JSON.stringify([e.ag, e.pos, e.cl]); if (!mem.sig) mem.sig = now; return mem.sig !== now; },
      auto: function () { upd(function (x) { x.pos = (x.pos || []).concat([{id: 'lp9', n: 'Tiket wisata', g: 'Hiburan', m: 'p', a: 200000}]); }); }},
    {t: 'Maju ke hari pertama', x: 'Saatnya berangkat. Lihat kartu event berubah menjadi berjalan.', action: function () { return 'Loncat ke hari H'; }, act: function () { jump(2, function (e) { return e.mulai; }); }, done: function () { return mem.j >= 2; }},
    {t: 'Catat pengeluaran event', x: 'Buka event, ketuk Catat, lalu jawab pertanyaannya. Saat ditanya bagian dari event, pilih nama event-mu dan kegiatannya, lalu Simpan. Yang tidak direncanakan pilih Di luar rencana.', sel: ['[data-g4=evcat]'].concat(CARD), done: txEv,
      auto: function () { var e = ev(), w = S.M.dompetAktif.filter(function (d) { return d.Pemilik === S.cfg.user; })[0]; var f = X.newForm({waktu: C.todayLocal() + 'T12:00', jenis: 'Expense', dompet: w.Nama, kodeAkun: '5101', jumlah: 185000, barang: 'Makan siang keluarga', tag: X.e5.tagOf(e)}); var t = C.makeTx(f, S.cfg.user, S.M, S.tx, {}); t._pending = true; S.tx[t.ID] = t; X.enqueue({action: 'tambah', body: {tx: C.toPayload(f)}}); X.syncNow(); }},
    {t: 'Maju ke sesudah acara', x: 'Acara selesai. Event masuk masa tutup: waktunya mencatat yang telat dan melengkapi dokumentasi.', action: function () { return 'Loncat ke sehari sesudah'; }, act: function () { jump(3, function (e) { return add(e.selesai || e.mulai, 1); }); }, done: function () { return mem.j >= 3; }},
    {t: 'Lengkapi dokumentasi', x: 'Buka event. Pilih salah satu: beri bintang pada satu agenda, tulis kesan, atau tambah foto atau tautan.', sel: ['[data-e5=agsave]', '[data-ev6=eds]', '[data-ev6=ls]', '[data-ev6=ed]'].concat(CARD), done: hasDok,
      auto: function () { upd(function (x) { x.rv = {r: (x.rv || {}).r || 0, c: 'Seru. Lain kali berangkat lebih pagi.'}; }); }},
    {t: 'Finalisasi laporan', x: 'Buka event, ketuk Finalisasi, periksa daftar kelengkapan, lalu Tanda tangani dan kirim.', sel: ['[data-e5=finok]', '[data-e5=fin]'].concat(CARD), done: function () { var e = ev(); return e && (e.fp || e.fin); },
      auto: function () { upd(function (x) { x.fp = {oleh: 'Mukijo', tgl: C.todayLocal(), r: 2}; }); }},
    {t: 'Baca laporan draf', x: 'Di halaman event ketuk Laporan draf. Laporan hanya untuk dibaca dan bercap DRAF sampai pasangan tanda tangan.', sel: ['[data-g4=evrep]'].concat(CARD), done: function () { return !!mem.draf; },
      auto: function () { mem.draf = 1; }},
    {t: 'Manjiro tanda tangan', x: function () { return S.cfg.user === 'Mukijo' ? 'Laporan menunggu tanda tangan pasangan.' : 'Buka event, baca Laporan draf, kembali, lalu ketuk Tanda tangani. Bila ada yang keliru, pilih Minta ubah.'; }, action: function () { return S.cfg.user === 'Mukijo' ? 'Ganti ke Manjiro' : ''; }, act: function () { reload('Manjiro', B.offset || 0); },
      sel: ['[data-e5=fsign]'].concat(CARD), done: function () { var e = ev(); return e && e.fin; },
      auto: function () { upd(function (x) { x.fin = {oleh: 'Mukijo', tgl: C.todayLocal(), ok2: {oleh: 'Manjiro', tgl: C.todayLocal()}}; x.fp = null; }); }},
    {t: 'Laporan disahkan', x: 'Cap DRAF sudah hilang. Buka Laporan, lalu ketuk Bagikan PDF.', sel: ['[data-ev6=share]', '[data-g4=evrep]'].concat(CARD), done: function () { return !!mem.rep; },
      auto: function () { mem.rep = 1; }}
  ];

  /* ---------- Budget ---------- */
  var BTAB = ['[data-g4=tab][data-v=budget]', '.m-tab[data-g4t=laporan]'];
  var SUS = ['[data-b5=sus]'].concat(BTAB);
  function bk() { return C.todayLocal().substr(0, 7); }
  function bd() { return X.b5.doc('Mukijo', bk()); }
  function has(f) { var d = bd(); return !!d && d.lines.some(f); }
  function bput(fn) { var d = JSON.parse(JSON.stringify(bd() || X.b5.draft('Mukijo', bk()))); delete d.id; fn(d); X.b5.put(d, true); }
  function line(o) { bput(function (d) { d.lines.push(Object.assign({id: 'll' + Math.random().toString(36).slice(2, 7), rev: 0, d: 25, w: 0, items: null, acct: ''}, o)); }); }
  function akun() { return S.M.dompetAktif.filter(function (d) { return d.Pemilik === 'Mukijo'; }); }
  function addTx(o) { var f = X.newForm(Object.assign({waktu: C.todayLocal() + 'T12:00', jenis: 'Expense', dompet: akun()[0].Nama}, o)); var t = C.makeTx(f, S.cfg.user, S.M, S.tx, {}); t._pending = true; S.tx[t.ID] = t; X.enqueue({action: 'tambah', body: {tx: C.toPayload(f)}}); X.syncNow(); }
  function newTx() { return Object.keys(S.tx).filter(function (k) { var x = S.tx[k]; return x.Status === 'Aktif' && x.Jenis === 'Expense' && x.PemilikDompet === 'Mukijo'; }).length; }
  var BUDGET = [
    {t: 'Buka penyusun budget', x: 'Buka Rencana, tab Budget, lalu ketuk Susun budget.', sel: SUS, done: function () { return !!document.querySelector('.g4s') || !!bd(); }, auto: function () { bput(function () {}); }},
    {t: 'Isi pemasukan', x: 'Di bagian Pemasukan ketuk + Tambah. Pilih kategori, isi nama, nominal, dan tanggal, lalu Simpan.', sel: ['[data-g4s=psave]', '[data-g4=sn][data-v=in]'].concat(SUS), done: function () { return has(function (l) { return l.k === 'in'; }); },
      auto: function () { line({k: 'in', m: 't', kode: '', g: 'Gaji', n: 'Gaji bulanan', a: 9000000, d: 1}); }},
    {t: 'Isi pengeluaran tetap', x: 'Di Pengeluaran tetap ketuk + Tambah. Masukkan tagihan yang nominal dan tanggalnya pasti, misalnya listrik.', sel: ['[data-g4s=psave]', '[data-g4=sn][data-v=out-t]'].concat(SUS), done: function () { return has(function (l) { return l.k === 'out' && l.m === 't'; }); },
      auto: function () { line({k: 'out', m: 't', kode: '', g: 'Tagihan', n: 'Listrik', a: 450000, d: 20}); }},
    {t: 'Isi pengeluaran fleksibel', x: 'Di Pengeluaran fleksibel ketuk + Tambah. Pilih Perkiraan untuk pagu sebulan, misalnya makan.', sel: ['[data-g4s=psave]', '[data-g4=sn][data-v=out-p]'].concat(SUS), done: function () { return has(function (l) { return l.k === 'out' && l.m !== 't'; }); },
      auto: function () { var q = S.M.katByKode['5101'] || {}; line({k: 'out', m: 'p', kode: '5101', g: q.Kategori || 'Makanan', n: 'Makan harian', a: 2500000}); }},
    {t: 'Sisihkan tabungan', x: 'Di Tabungan ketuk + Tambah. Pilih akun penampung, isi nominal setoran, lalu Simpan.', sel: ['[data-g4s=psave]', '[data-g4=sn][data-v=sav]'].concat(SUS), done: function () { return has(function (l) { return l.k === 'sav'; }); },
      auto: function () { var a = akun(); line({k: 'sav', m: 't', kode: '', g: 'Tabungan', n: 'Tabungan bulanan', a: 1000000, acct: (a[1] || a[0]).Nama}); }},
    {t: 'Ajukan persetujuan', x: 'Cek angka Belum dialokasikan di atas. Lalu di bagian bawah ketuk Ajukan persetujuan Manjiro dan pilih Kirim di aplikasi saja.', sel: ['[data-b5=sendapp]', '[data-b5=send]'].concat(SUS), done: function () { var d = bd(); return !!d && (d.status === 'wait' || d.status === 'aktif'); },
      auto: function () { bput(function (d) { d.status = 'wait'; d.kirim = {oleh: 'Mukijo', tgl: C.todayLocal()}; }); }},
    {t: 'Manjiro menyetujui', x: function () { return S.cfg.user === 'Mukijo' ? 'Draf terkunci sampai pasangan menyetujui. Lihat dari ponsel Manjiro.' : 'Kamu sekarang Manjiro. Buka pengajuan, periksa angkanya, lalu ketuk Setujui.'; },
      action: function () { return S.cfg.user === 'Mukijo' ? 'Ganti ke Manjiro' : document.querySelector('[data-b5=aprok]') ? '' : 'Buka pengajuan'; },
      act: function () { if (S.cfg.user === 'Mukijo') reload('Manjiro', B.offset || 0); else X.b5.openRem({appr: bd().id}); },
      sel: ['[data-b5=aprok]'], done: function () { var d = bd(); return !!d && d.status === 'aktif'; },
      auto: function () { bput(function (d) { d.status = 'aktif'; d.ap = {oleh: 'Manjiro', tgl: C.todayLocal()}; }); }},
    {t: 'Kembali ke Mukijo', x: 'Budget sudah berlaku. Kembali ke akun Mukijo untuk memakainya.', action: function () { return 'Kembali ke Mukijo'; }, act: function () { mem.back = 1; idx++; reload('Mukijo', B.offset || 0); }, done: function () { return !!mem.back; }},
    {t: 'Catat satu pengeluaran', x: 'Ketuk tombol + di bawah, pilih Pengeluaran, jawab pertanyaannya, lalu Simpan. Sisa budget akan berkurang.', sel: ['.m-tab[data-m=catat]'], done: function () { if (mem.n0 == null) mem.n0 = newTx(); return newTx() > mem.n0; },
      auto: function () { addTx({kodeAkun: '5101', jumlah: 85000, barang: 'Makan siang'}); }},
    {t: 'Atur dana', x: 'Kalau satu pos kurang, geser dari pos lain. Di Rencana, Budget, ketuk Atur dana, pilih asal dan tujuan, isi jumlah.', sel: ['[data-g4s=adok]', '[data-b5=pd]'].concat(BTAB), done: function () { return has(function (l) { return +l.rev; }); },
      auto: function () { bput(function (d) { var o = d.lines.filter(function (l) { return l.k === 'out'; }); if (o.length > 1) { o[0].rev = (+o[0].rev || 0) - 50000; o[o.length - 1].rev = (+o[o.length - 1].rev || 0) + 50000; } }); }}
  ];

  /* ---------- Dana Tujuan ---------- */
  var GTAB = ['[data-g4=tab][data-v=goal]', '.m-tab[data-g4t=laporan]'];
  function goal() { return (X.rc.list('tujuan') || []).filter(function (r) { return r.aktif !== false; })[0] || null; }
  function wiz(n) { var b = document.querySelector('#g4-sbody'); return !!b && b.textContent.indexOf('LANGKAH ' + n + ' DARI 3') >= 0 && visible(b); }
  function mkGoal() { var a = akun()[1] || akun()[0], m = add(C.todayLocal(), 300); X.rc.save('tujuan', {v: 6, nama: 'Dana Liburan', target: 6000000, tenggat: m, foto: '', alk: [{a: a.Nama, n: 500000}], pen: [a.Nama], hist: [{d: C.todayLocal(), n: 500000, a: a.Nama, s: 'alok'}], bud: null, used: false, aktif: true, dompet: [], setoran: [], awal: 500000, t: Date.now()}, 'GTLATIHAN'); }
  function setor(s, from) { var g = JSON.parse(JSON.stringify(goal())), id = g.id; delete g.id; var a = g.pen[0]; g.alk[0].n += 250000; g.hist.unshift({d: C.todayLocal(), n: 250000, a: a, s: s, from: from}); X.rc.save('tujuan', g, id); }
  var GOAL = [
    {t: 'Beri nama dan target', x: 'Buka Rencana, tab Dana Tujuan, ketuk Tujuan baru. Isi nama dan target, lalu Lanjut.', sel: ['[data-g4s=gln]', '[data-g4=gnew]'].concat(GTAB), done: function () { return !!goal() || wiz(2) || wiz(3); }, auto: mkGoal},
    {t: 'Tentukan tenggat', x: 'Pilih kapan target harus tercapai, lalu Lanjut. Foto boleh ditambahkan sebagai latar.', sel: ['[data-g4s=gln]', '[data-g4=gnew]'].concat(GTAB), done: function () { return !!goal() || wiz(3); }, auto: mkGoal},
    {t: 'Pilih akun penampung', x: 'Isi jumlah yang ditandai dari saldo satu akun, misalnya 500.000, lalu Simpan. Akun yang diisi menjadi penampung tujuan ini.', sel: ['[data-g4s=gln]', '[data-g4=gnew]'].concat(GTAB), done: function () { return !!goal(); }, auto: mkGoal},
    {t: 'Setor tanpa transaksi', x: 'Ketuk Setor, pilih Tandai saldo, pilih akunnya, isi jumlah, lalu Alokasikan. Uang tidak berpindah.', sel: ['[data-g4s=gsok]', '[data-g4=gsetor]', '[data-g4=gp]', '[data-g4=eg]'].concat(GTAB), done: function () { var g = goal(); if (!g) return false; if (mem.h0 == null) mem.h0 = (g.hist || []).length; return (g.hist || []).length > mem.h0; }, auto: function () { if (!goal()) mkGoal(); setor('alok'); }},
    {t: 'Setor dengan memindahkan uang', x: 'Ketuk Setor lagi, pilih Pindahkan uang, tentukan akun asal dan penampung, isi jumlah. Ini tercatat sebagai Transfer.', sel: ['[data-g4s=gsok]', '[data-g4s=gsm][data-v=t]:not(.on)', '[data-g4=gsetor]', '[data-g4=gp]', '[data-g4=eg]'].concat(GTAB), done: function () { var g = goal(); return !!g && (g.hist || []).some(function (h) { return h.s === 'trf'; }); },
      auto: function () { if (!goal()) mkGoal(); var p = goal().pen[0], f = akun().filter(function (d) { return d.Nama !== p; })[0].Nama; addTx({jenis: 'Transfer', dompet: f, dompetTujuan: p, jumlah: 250000, catatan: 'Dana Tujuan'}); setor('trf', f); }}
  ];

  var MODS = {
    event: {steps: EVENT, end: 'Kamu sudah menjalankan satu event dari awal sampai laporan.'},
    budget: {steps: BUDGET, tab: 'budget', end: 'Kamu sudah menyusun budget, disetujui pasangan, memakainya, dan menggeser dana.'},
    goal: {steps: GOAL, tab: 'goal', end: 'Kamu sudah membuat dana tujuan dan menyetor dengan dua cara. Riwayatnya ada di halaman tujuan.'}
  };
  var MOD = MODS[B.mod] || MODS.event, STEPS = MOD.steps;

  function visible(el) { if (!el || el.hidden) return false; var r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; var s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; }
  function sheetOpen() { return [].some.call(document.querySelectorAll('#m-ovl .m-sheet, .g4-ov .g4-sheet, [data-g4s]'), function (el) { var r = el.getBoundingClientRect(); return r.height > 40 || (el.hasAttribute('data-g4s') && r.height > 0); }); }
  function target() {
    var s = STEPS[idx]; if (!s || !s.sel || document.querySelector('#g2')) return null; var sh = sheetOpen();
    for (var i = 0; i < s.sel.length; i++) { var all = document.querySelectorAll(s.sel[i]); for (var j = 0; j < all.length; j++) { var el = all[j]; if (!visible(el)) continue; if (sh && !el.closest('#m-ovl, .g4-ov')) continue; if (el.dataset.g4 === 'eg' && el.textContent.indexOf('Tidak ada') >= 0) continue; return el; } }
    return null;
  }
  function draw() {
    var el = mem.ring === idx ? target() : null;
    if (!ring) { ring = document.createElement('div'); ring.setAttribute('aria-hidden', 'true'); ring.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;border:3px solid #E8890C;border-radius:16px;box-shadow:0 0 0 4px rgba(232,137,12,.28);display:none'; document.body.appendChild(ring); }
    if (!el) { ring.style.display = 'none'; return; }
    var r = el.getBoundingClientRect(); ring.style.display = 'block'; ring.style.left = (r.left - 4) + 'px'; ring.style.top = (r.top - 4) + 'px'; ring.style.width = (r.width + 8) + 'px'; ring.style.height = (r.height + 8) + 'px';
  }
  function report() {
    var s = STEPS[idx], o = s ? {i: idx, n: STEPS.length, title: s.t, text: typeof s.x === 'function' ? s.x() : s.x, action: s.action ? s.action() : ''} : {i: STEPS.length, n: STEPS.length, done: true, title: 'Panduan selesai', text: MOD.end + ' Ketuk Keluar untuk kembali ke data aslimu.', action: ''};
    var k = JSON.stringify(o); if (k === last) return; last = k;
    o.pd = 1; o.type = 'step'; o.mem = mem; parent.postMessage(o, '*');
  }
  function home() {
    if (MOD.tab) {
      var tb = document.querySelector('.m-tab[data-g4t=laporan]'); if (tb) tb.click();
      setTimeout(function () { var x = document.querySelector('[data-g4=tab][data-v=' + MOD.tab + ']'); if (x) x.click(); if (MOD === MODS.budget && idx >= 1 && idx <= 5) setTimeout(function () { var su = document.querySelector('[data-b5=sus]'); if (su) su.click(); }, 350); }, 350); return;
    }
    var e = mem.eid && E5.get(mem.eid); if (!e) return;
    if (e.status === 'aktif') { X.g4evd(e.id); return; }
    var t = document.querySelector('.m-tab[data-g4t=laporan]'); if (t) t.click();
    setTimeout(function () { var et = document.querySelector('[data-g4=tab][data-v=event]'); if (et) et.click(); setTimeout(function () { var q = '[data-g4=evp][data-id="' + e.id + '"]', r = document.querySelector(q), h = [].filter.call(document.querySelectorAll('[data-g4=eg]'), function (g) { return g.textContent.indexOf('Tidak ada') < 0; })[0]; if (!r && h) { h.click(); setTimeout(function () { var r2 = document.querySelector(q); if (r2 && S.cfg.user === 'Mukijo') r2.click(); }, 350); } else if (r && S.cfg.user === 'Mukijo') r.click(); }, 350); }, 350);
  }
  function tick() {
    try {
      if (mem.eid && !E5.get(mem.eid)) { delete mem.eid; idx = 0; }
      var g = 0; while (STEPS[idx] && STEPS[idx].done() && !document.querySelector('#g2') && g++ < 20) idx++;
      report(); draw();
    } catch (e) {}
  }
  window.addEventListener('message', function (m) {
    if (m.source !== parent || !m.data || m.data.pd !== 1 || !booted) return; var s = STEPS[idx]; if (!s) return;
    if (m.data.type === 'act' && s.act) s.act();
    else if (m.data.type === 'hl') { mem.ring = idx; var el = target(); if (el) el.scrollIntoView({block: 'center', behavior: 'smooth'}); else if (!document.querySelector('#g2')) home(); setTimeout(draw, 400); }
    else if (m.data.type === 'skip') { if (s.act && s.action && /Loncat/.test(s.action())) s.act(); else if (s.auto) { var chat = !!document.querySelector('#g2') || sheetOpen(); s.auto(); setTimeout(function () { if (chat) { reload(S.cfg.user, B.offset || 0); return; } X.render(); tick(); setTimeout(home, 300); }, 500); } }
  });
  window.addEventListener('click', function (e) { if (!booted || !e.target.closest) return; var v = ev(); if (!v) return; if (v.fp && !v.fin && e.target.closest('[data-g4=evrep]')) mem.draf = 1; if (v.fin && e.target.closest('[data-ev6=share]')) mem.rep = 1; }, true);
  var tries = 0, t = setInterval(function () {
    X = window.DoIt; if (++tries > 80) clearInterval(t);
    if (!X || !X.e5 || !X.S || !X.S.cfg || !X.S.M || !X.g4evd || !X.S.lastSync) return; clearInterval(t);
    E5 = X.e5.g4; C = X.C; S = X.S; if (X.m4 && X.m4.state) X.m4.state.hide = false;
    setTimeout(function () { booted = true; if (idx > 0) home(); else X.render(); setTimeout(function () { tick(); setInterval(tick, 600); }, 900); }, 300);
  }, 200);
})();
