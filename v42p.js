if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v42p'] = '4.2.0';
/* Do it v4.2.0 - halaman: Utang & Piutang (+ foto orang), Masuk & Keluar, Orang, Ekspor, Budget, Goals, Events, Rutin.
   Data dari pembukuan dan sheet Rencana; formulir simpan memakai jalur lama (plan.js, pinjaman). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.x42) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, L = Z.L, rp = Z.rp, sr = Z.sr, IX = Z.IX, PAL = Z.PAL, IC = X.m4.int.IC, I = X.m4.int, M = X.m4.state;
  function $(s, r) { return (r || document).querySelector(s); }
  var A = X.A;
  function pbar(p, c) { return '<span class="x-cb"><i style="width:' + Math.min(100, Math.max(0, p * 100)) + '%;background:' + c + '"></i></span>'; }
  function colP(p) { return p > 1 ? 'var(--out)' : p >= .85 ? '#c98a1c' : 'var(--in)'; }
  function monthNav(key, k) { var cur = C.todayLocal().substr(0, 7); return '<div class="x-mnav"><button class="m-rb m-panel" data-xp="mon" data-k="' + key + '" data-v="-1">' + IC.back + '</button><b>' + esc(C.namaBulan(+k.substr(5, 2)) + ' ' + k.substr(0, 4)) + '</b><button class="m-rb m-panel ' + (k >= cur ? 'dis' : '') + '" data-xp="mon" data-k="' + key + '" data-v="1" style="transform:scaleX(-1)">' + IC.back + '</button></div>'; }
  var MK = {io: null, bud: null};
  function mk(key) { return MK[key] || C.todayLocal().substr(0, 7); }
  function mRange(k) { return {start: k + '-01', end: C2.addDays(C2.addMonthKey(k, 1) + '-01', -1)}; }

  /* ---------- foto orang (rc 'tampilan', tersinkron) ---------- */
  function photoRec(nama) { return X.rc.list('tampilan').filter(function (r) { return r.jenis === 'pihak' && r.nama === nama; })[0]; }
  function photoOf(nama) { var r = photoRec(nama); return r && r.img || ''; }
  function pav(nama, big) { var img = photoOf(nama); return '<span class="m-pav x-pav' + (big ? ' big' : '') + '">' + (img ? '<img src="' + esc(img) + '" alt="">' : esc(I.initial(nama))) + '</span>'; }
  function savePhoto(nama, img) {
    var r = photoRec(nama), p = img ? X.rc.save('tampilan', {jenis: 'pihak', nama: nama, img: img}, r ? r.id : undefined) : (r ? X.rc.remove(r.id) : Promise.resolve());
    return p.then(function () { X.toast(img ? L('Foto disimpan', 'Photo saved') : L('Foto dihapus', 'Photo removed')); X.render(); }).catch(function (e) { X.toast(X.srvErr ? X.srvErr(e) : String(e)); });
  }

  /* ---------- Utang & Piutang ---------- */
  var DPS = 'pi';
  function people() { return X.debtPeople(X.fObj(S.owner)); }
  function dpSeg() { var D = people(); return '<div class="x-seg big"><button class="' + (DPS === 'pi' ? 'on' : '') + '" data-xp="dps" data-v="pi"><span>' + L('Piutang', 'Receivables') + '</span><b class="in">' + rp(D.tp) + '</b></button><button class="' + (DPS === 'ut' ? 'on' : '') + '" data-xp="dps" data-v="ut"><span>' + L('Utang', 'Debts') + '</span><b class="out">' + rp(D.tu) + '</b></button><button class="' + (DPS === 'ls' ? 'on' : '') + '" data-xp="dps" data-v="ls"><span>' + L('Lunas', 'Settled') + '</span><b class="x-mut">' + L('riwayat', 'history') + '</b></button></div>'; }
  Z.page('dp', {title: function () { return L('Utang & Piutang', 'Debts & Loans'); },
    render: function () {
      if (DPS === 'ls') {
        var Dm = people(), op = {}; Dm.people.forEach(function (p) { if (p.tu > 0 || p.tp > 0) op[p.nama] = 1; });
        var nm = {}; Object.keys(S.tx).forEach(function (k) { var x = S.tx[k]; if (x.Status === 'Aktif' && x.Jenis === 'Utang/Piutang' && x.Pihak && !op[x.Pihak]) nm[x.Pihak] = (nm[x.Pihak] || 0) + 1; });
        var ln = Object.keys(nm).sort();
        return dpSeg() + (ln.length ? '<div class="m-panel x-list">' + ln.map(function (n) { var last = pihakTx(n).slice(-1)[0]; return '<div class="x-row" role="button" data-x="person" data-v="' + esc(n) + '">' + pav(n) + '<span class="x-rm"><b>' + esc(n) + '</b><small>' + nm[n] + ' ' + L('catatan', 'entries') + (last ? ' · ' + L('terakhir ', 'last ') + esc(C.fmtTgl(last.Waktu.substr(0, 10))) : '') + '</small></span><b class="x-mut">' + L('Lunas', 'Settled') + '</b></div>'; }).join('') + '</div>' : '<div class="m-panel"><div class="m-empty">' + L('Belum ada yang lunas', 'Nothing settled yet') + '</div></div>');
      }
      var D = people(), ut = DPS === 'ut', list = D.people.filter(function (p) { return ut ? p.tu > 0 : p.tp > 0; }).sort(function (a, b) { return (ut ? b.tu - a.tu : b.tp - a.tp); }), today = C.todayLocal();
      var h = dpSeg();
      if (!list.length) return h + '<div class="m-panel"><div class="m-empty">' + L('Tidak ada yang terbuka', 'Nothing open') + '</div></div>';
      return h + '<div class="m-panel x-list">' + list.map(function (p) {
        var ls = ut ? p.utang : p.piutang, due = ls.map(function (l) { return l.jatuhTempo; }).filter(Boolean).sort()[0], other = ut ? p.tp : p.tu;
        return '<div class="x-row" role="button" data-x="person" data-v="' + esc(p.nama) + '">' + pav(p.nama) + '<span class="x-rm"><b>' + esc(p.nama) + '</b><small>' + ls.length + ' ' + L('catatan', 'entries') + (due ? ' · ' + (due < today ? '<span class="out">' + L('lewat ', 'overdue ') : L('jatuh tempo ', 'due ')) + esc(C.fmtTgl(due)) + (due < today ? '</span>' : '') : '') + '</small>' +
          (other ? '<span class="x-peer" data-xp="dps" data-v="' + (ut ? 'pi' : 'ut') + '">' + (ut ? L('Dia juga berutang ' + rp(other) + ' kepadamu', 'They also owe you ' + rp(other)) : L('Kamu juga berutang ' + rp(other), 'You also owe ' + rp(other))) + IC.chev + '</span>' : '') + '</span><b class="' + (ut ? 'out' : 'in') + '">' + rp(ut ? p.tu : p.tp) + '</b></div>';
      }).join('') + '</div>';
    },
    action: function () { return '<button class="m-rb m-panel" data-xp="dpadd" style="color:var(--accent)" aria-label="+">' + IC.plus + '</button>'; }
  });
  /* v4.9.1: riwayat satu pihak, semua jenis dalam satu daftar */
  function pihakTx(nama) { return Object.keys(S.tx).map(function (k) { return S.tx[k]; }).filter(function (x) { return x.Status === 'Aktif' && x.Jenis === 'Utang/Piutang' && x.Pihak === nama; }).sort(function (a, b) { return a.Waktu < b.Waktu ? -1 : a.Waktu > b.Waktu ? 1 : 0; }); }
  function histHTML(nama) {
    var ut = 0, pi = 0, rowsA = [];
    pihakTx(nama).forEach(function (x) {
      var sj = x.SubJenis, a = +x.Jumlah || 0, lbl, sisa, inn;
      if (sj === 'Pinjam') { ut += a; lbl = L('Terima pinjaman', 'Borrowed'); sisa = ut; inn = 1; }
      else if (sj === 'Bayar utang') { ut -= a; lbl = L('Pelunasan utang', 'Repaid debt'); sisa = ut; inn = 0; }
      else if (sj === 'Beri pinjaman') { pi += a; lbl = L('Pemberian pinjaman', 'Lent'); sisa = pi; inn = 0; }
      else { pi -= a; lbl = L('Terima pelunasan', 'Repayment received'); sisa = pi; inn = 1; }
      rowsA.push('<div class="x-row" role="button" data-xp="txo" data-v="' + esc(x.ID) + '"><span class="x-rm"><b>' + esc(lbl) + '</b><small>' + esc(C.fmtTgl(x.Waktu.substr(0, 10))) + (x.Dompet ? ' · ' + esc(x.Dompet) : '') + '</small></span><span class="x-ra"><b class="' + (inn ? 'in' : 'out') + '">' + (inn ? '+' : '−') + C.fmtNum(a) + '</b><small>' + L('sisa ', 'left ') + C.fmtNum(Math.max(0, sisa)) + '</small></span></div>');
    });
    if (!rowsA.length) return '';
    return '<div class="m-sh x-sm"><h2>' + L('Riwayat', 'History') + '</h2><span class="x-mut">' + rowsA.length + '</span></div><div class="m-panel x-list">' + rowsA.reverse().join('') + '</div><button class="x-b2 sm" style="margin:8px auto 0;display:block" data-xp="pfilter" data-v="' + esc(nama) + '">' + L('Lihat di Transaksi', 'Show in Transactions') + '</button>';
  }
  function person(nama) {
    var D = people(), p = D.people.filter(function (x) { return x.nama === nama; })[0] || {nama: nama, piutang: [], utang: [], tp: 0, tu: 0}, ut = DPS === 'ut' ? p.tu > 0 || !p.tp : !p.tp && p.tu > 0, ls = ut ? p.utang : p.piutang, img = photoOf(nama), today = C.todayLocal();
    var h = '<div class="x-pp"><label class="x-pfu">' + pav(nama, true) + '<span class="cam">' + IC.edit + '</span><input type="file" accept="image/*" data-xp="pf" data-v="' + esc(nama) + '" hidden></label><h3>' + esc(nama) + '</h3>' +
      '<div class="x-ppa ' + (ut ? 'out' : 'in') + '">' + (ut ? rp(p.tu) : rp(p.tp)) + '</div><small class="x-mut">' + (ut ? L('Utang', 'Debt') : L('Piutang', 'Receivable')) + ' · ' + L('sisa', 'remaining') + '</small>' +
      '<div class="x-pfa"><label class="x-b2 sm">' + (img ? L('Ganti foto', 'Change photo') : L('Tambah foto', 'Add photo')) + '<input type="file" accept="image/*" data-xp="pf" data-v="' + esc(nama) + '" hidden></label>' + (img ? '<button class="x-b2 sm" data-xp="pfdel" data-v="' + esc(nama) + '">' + L('Hapus foto', 'Remove photo') + '</button>' : '') + '</div>' +
      ((ut ? p.tp : p.tu) ? '<div class="x-chips"><span class="x-peer" data-xp="pside" data-v="' + esc(nama) + '">' + (ut ? L('Dia juga berutang ' + rp(p.tp) + ' kepadamu', 'They also owe you ' + rp(p.tp)) : L('Kamu juga berutang ' + rp(p.tu), 'You also owe ' + rp(p.tu))) + IC.chev + '</span></div>' : '') + '</div>';
    h += '<div class="m-sh x-sm"><h2>' + L('Catatan terbuka', 'Open entries') + '</h2></div><div class="m-panel x-list">' + (ls.length ? ls.map(function (l) {
      var od = l.jatuhTempo && l.jatuhTempo < today;
      return '<div class="x-row" data-xp="loanpay" data-v="' + esc(l.id) + '" role="button"><span class="x-rm"><b>' + rp(l.sisa) + (l.sisa !== l.jumlah ? ' <span class="x-mut">' + L('dari ', 'of ') + C.fmtNum(l.jumlah) + '</span>' : '') + '</b><small>' + esc(C.fmtTgl(l.tanggal)) + (l.jatuhTempo ? ' · ' + (od ? '<span class="out">' + L('lewat ', 'overdue ') : L('jatuh tempo ', 'due ')) + esc(C.fmtTgl(l.jatuhTempo)) + (od ? '</span>' : '') : '') + '</small></span><span class="x-ok">' + IC.check + (l.kind === 'Piutang' ? L('Terima', 'Receive') : L('Bayar', 'Pay')) + '</span></div>';
    }).join('') : '<div class="m-empty">' + L('Lunas', 'Settled') + '</div>') + '</div>';
    h += histHTML(nama);
    h += Z.foot('<button class="x-b2" data-xp="loannew" data-v="' + esc(nama) + '" data-k="' + (ut ? 'ut' : 'pi') + '">' + (ut ? L('Tambah utang', 'Borrow more') : L('Tambah pinjaman', 'Lend more')) + '</button>', ls.length ? '<button class="x-b1" data-xp="loanpay" data-v="' + esc(ls[0].id) + '">' + IC.check + L('Catat pelunasan', 'Record repayment') + '</button>' : '<button class="x-b1" data-x="sclose">' + L('Tutup', 'Close') + '</button>');
    Z.sheet('person', h, {cls: 'x-psh'}); Z.SH.nama = nama;
  }
  X.x42.person = person;

  /* ---------- Masuk & Keluar ---------- */
  var IOS = 'out';
  function ioData(k) {
    var r = mRange(k), is = C.incomeStatement(X.getOpLines(), S.M, r.start, r.end, X.fObj(S.owner)), cnt = {};
    for (var id in S.tx) { var x = S.tx[id]; if (x.Status === 'Aktif' && x.Waktu.substr(0, 7) === k) cnt[x.KodeAkun] = (cnt[x.KodeAkun] || 0) + 1; }
    function grp(g) { return g.groups.map(function (q) { return {n: q.nama, v: q.total, c: q.rows.reduce(function (a, r) { return a + (cnt[r.kode] || 0); }, 0), rows: q.rows}; }); }
    return {ti: is.pendapatan.total, to: is.beban.total, I: grp(is.pendapatan), O: grp(is.beban)};
  }
  Z.page('io', {title: function () { return L('Masuk & Keluar', 'Cash flow'); },
    render: function () {
      var k = mk('io'), d = ioData(k), cur = IOS === 'in' ? d.I : d.O, tc = IOS === 'in' ? d.ti : d.to, mx = cur.length ? cur[0].v : 1, net = d.ti - d.to;
      return monthNav('io', k) + '<div class="m-panel x-io"><div><small>' + L('Masuk', 'In') + '</small><b class="in">' + rp(d.ti) + '</b></div><div><small>' + L('Keluar', 'Out') + '</small><b class="out">' + rp(d.to) + '</b></div><div><small>' + L('Selisih', 'Net') + '</small><b>' + (Z.hide() ? '••••' : (net >= 0 ? '+' : '−') + C.fmtNum(Math.abs(net))) + '</b></div><div class="iob"><i style="flex:' + (d.ti || 1) + ';background:var(--in)"></i><i style="flex:' + (d.to || 1) + ';background:var(--out)"></i></div></div>' +
        '<div class="x-seg"><button class="' + (IOS === 'out' ? 'on' : '') + '" data-xp="ios" data-v="out">' + L('Pengeluaran', 'Expenses') + '</button><button class="' + (IOS === 'in' ? 'on' : '') + '" data-xp="ios" data-v="in">' + L('Pendapatan', 'Income') + '</button></div>' +
        (cur.length ? '<div class="m-panel x-list">' + cur.map(function (x, j) { var c = IOS === 'in' ? 'var(--in)' : PAL[j % PAL.length]; return '<button class="x-row" data-xp="ioc" data-v="' + esc(x.n) + '"><span class="x-dot" style="--c:' + c + '">' + X.catIcon(x.n) + '</span><span class="x-rm"><b>' + esc(Z.dn(x.n)) + '</b><small>' + x.c + ' ' + L('transaksi', 'transactions') + '</small>' + pbar(x.v / mx, c) + '</span><span class="x-ca"><b>' + rp(x.v) + '</b><small>' + (tc ? Math.round(x.v / tc * 100) : 0) + '%</small></span></button>'; }).join('') + '</div>' : '<div class="m-panel"><div class="m-empty">' + L('Belum ada transaksi bulan ini', 'No transactions this month') + '</div></div>');
    }
  });
  function iocSheet(g) {
    var k = mk('io'), jen = IOS === 'in' ? 'Income' : 'Expense', rows = Object.keys(S.tx).map(function (i) { return S.tx[i]; }).filter(function (x) { return x.Status === 'Aktif' && x.Jenis === jen && x.Kategori === g && x.Waktu.substr(0, 7) === k && (!S.owner || S.owner === 'Semua' || x.PemilikDompet === S.owner); }).sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
    var tot = rows.reduce(function (a, x) { return a + (+x.Jumlah || 0); }, 0);
    Z.sheet('ioc', '<h3>' + esc(Z.dn(g)) + '</h3><div class="m-sub">' + esc(C.namaBulan(+k.substr(5, 2)) + ' ' + k.substr(0, 4)) + ' · ' + rows.length + ' ' + L('transaksi', 'transactions') + ' · ' + rp(tot) + '</div><div class="m-panel x-list">' + rows.slice(0, 80).map(function (x) {
      return '<div class="x-row" data-act="tx-open" data-id="' + esc(x.ID) + '"><span class="x-rm"><b>' + esc(Z.dn(x.SubKategori || x.Kategori) + (x.Barang ? ' · ' + x.Barang : '')) + '</b><small>' + esc(C.fmtTgl(x.Waktu.substr(0, 10)) + (x.Toko ? ' · ' + x.Toko : '') + ' · ' + x.Dompet) + '</small></span><b class="' + (IOS === 'in' ? 'in' : 'out') + '">' + (IOS === 'in' ? '+' : '−') + (Z.hide() ? '••••' : C.fmtNum(+x.Jumlah)) + '</b></div>';
    }).join('') + '</div>');
  }

  /* ---------- Orang ---------- */
  Z.page('ppl', {title: function () { return L('Orang', 'People'); },
    render: function () {
      var D = people(), by = {}; D.people.forEach(function (p) { by[p.nama] = p; });
      var names = (S.M.pihak || []).map(function (p) { return p.Nama || p.nama || p; }).filter(Boolean); D.people.forEach(function (p) { if (names.indexOf(p.nama) < 0) names.push(p.nama); });
      names.sort(function (a, b) { var A2 = by[a], B2 = by[b]; return ((B2 ? B2.tp + B2.tu : 0) - (A2 ? A2.tp + A2.tu : 0)) || String(a).localeCompare(String(b)); });
      return '<div class="m-panel x-list">' + (names.map(function (n) { var p = by[n]; return '<div class="x-row" role="button" data-x="person" data-v="' + esc(n) + '">' + pav(n) + '<span class="x-rm"><b>' + esc(n) + '</b><small>' + (p ? [p.tp ? L('Piutang ', 'Owes you ') + rp(p.tp) : '', p.tu ? L('Utang ', 'You owe ') + rp(p.tu) : ''].filter(Boolean).join(' · ') : L('Tidak ada saldo', 'No balance')) + '</small></span>' + IC.chev + '</div>'; }).join('') || '<div class="m-empty">' + L('Belum ada orang', 'No people yet') + '</div>') + '</div>';
    },
    action: function () { return '<button class="w4ubah m-panel" data-act="page" data-v="parties">' + IC.edit + L('Kelola', 'Manage') + '</button>'; }
  });

  /* ---------- Ekspor ---------- */
  var EX = {p: 'bulan', f: 'xlsx', tx: true, acc: true, cat: true};
  Z.page('exp', {title: function () { return L('Ekspor data', 'Export data'); },
    render: function () {
      var c = function (k, n) { return '<button class="x-ck ' + (EX[k] ? 'on' : '') + '" data-xp="exi" data-v="' + k + '"><i>' + IC.check + '</i>' + n + '</button>'; };
      return '<div class="x-fld"><label>' + L('Periode', 'Period') + '</label><div class="x-seg">' + [['bulan', L('Bulan ini', 'This month')], ['tahun', L('Tahun ini', 'This year')], ['semua', L('Semua', 'All')]].map(function (o) { return '<button class="' + (EX.p === o[0] ? 'on' : '') + '" data-xp="exp" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="x-fld"><label>Format</label><div class="x-seg"><button class="' + (EX.f === 'xlsx' ? 'on' : '') + '" data-xp="exf" data-v="xlsx">Excel (.xlsx)</button><button class="' + (EX.f === 'csv' ? 'on' : '') + '" data-xp="exf" data-v="csv">CSV</button></div></div>' +
        '<div class="x-fld"><label>' + L('Isi', 'Include') + '</label><div class="m-panel x-ckl">' + c('tx', L('Transaksi', 'Transactions')) + c('acc', L('Akun & saldo', 'Accounts & balances')) + c('cat', L('Kategori', 'Categories')) + '</div></div>' +
        '<p class="x-note">' + L('Data mengikuti mode di avatar: ', 'Data follows the avatar mode: ') + '<b>' + esc(!S.owner || S.owner === 'Semua' ? L('Bersama', 'Shared') : S.owner) + '</b>.' + (EX.f === 'xlsx' ? L(' Excel berisi satu sheet per bagian.', ' Excel has one sheet per part.') : L(' CSV berisi satu file per bagian.', ' CSV has one file per part.')) + '</p>';
    },
    action: function () { return '<button class="w4ubah m-panel x-pri" data-xp="doexp">' + IX.dl + '<span>' + L('Unduh', 'Download') + '</span></button>'; }
  });
  function exportRows() {
    var today = C.todayLocal(), start = EX.p === 'bulan' ? today.substr(0, 7) + '-01' : EX.p === 'tahun' ? today.substr(0, 4) + '-01-01' : '0000', own = S.owner && S.owner !== 'Semua' ? S.owner : null, out = {};
    if (EX.tx) out[L('Transaksi', 'Transactions')] = [['ID', 'Waktu', 'Jenis', 'SubJenis', 'Kategori', 'SubKategori', 'Jumlah', 'Dompet', 'DompetTujuan', 'Toko', 'Barang', 'Lokasi', 'Pihak', 'Tag', 'Catatan', 'Pemilik', 'Pencatat']].concat(
      Object.keys(S.tx).map(function (i) { return S.tx[i]; }).filter(function (x) { return x.Status === 'Aktif' && x.Waktu.substr(0, 10) >= start && (!own || x.PemilikDompet === own); }).sort(function (a, b) { return a.Waktu < b.Waktu ? -1 : 1; })
        .map(function (x) { return [x.ID, x.Waktu, x.Jenis, x.SubJenis || '', x.Kategori || '', x.SubKategori || '', +x.Jumlah || 0, x.Dompet || '', x.DompetTujuan || '', x.Toko || '', x.Barang || '', x.Lokasi || '', x.Pihak || '', x.Tag || '', x.Catatan || '', x.PemilikDompet || '', x.DicatatOleh || '']; }));
    if (EX.acc) out[L('Akun', 'Accounts')] = [['Akun', 'Kelompok', 'Pemilik', 'Saldo']].concat(C.walletBalances(X.getLines(), S.M, null).filter(function (w) { return !own || ((S.M.dompet[w.nama] || {}).Pemilik === own); }).map(function (w) { var d = S.M.dompet[w.nama] || {}, a = S.M.akun[d.KodeAkun] || {}; return [w.nama, a.Kelompok || '', d.Pemilik || '', w.saldo]; }));
    if (EX.cat) out[L('Kategori', 'Categories')] = [['Kode', 'Jenis', 'Kategori', 'SubKategori']].concat(S.M.kategori.map(function (k) { return [k.KodeAkun, k.Jenis, k.Kategori, k.SubKategori]; }));
    return out;
  }
  function dl(name, blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  function csvOf(rows) { return rows.map(function (r) { return r.map(function (v) { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n'); }
  /* xlsx minimal (tanpa pustaka): SpreadsheetML 2003 yang dibuka Excel/Sheets */
  function xmlEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function xlsOf(parts) {
    return '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style></Styles>' +
      Object.keys(parts).map(function (n) { return '<Worksheet ss:Name="' + xmlEsc(n.substr(0, 30)) + '"><Table>' + parts[n].map(function (r, i) { return '<Row>' + r.map(function (v) { var num = typeof v === 'number'; return '<Cell' + (i === 0 ? ' ss:StyleID="h"' : '') + '><Data ss:Type="' + (num ? 'Number' : 'String') + '">' + xmlEsc(v) + '</Data></Cell>'; }).join('') + '</Row>'; }).join('') + '</Table></Worksheet>'; }).join('') + '</Workbook>';
  }
  function doExport() {
    if (!EX.tx && !EX.acc && !EX.cat) { X.toast(L('Pilih minimal satu isi', 'Choose at least one part')); return; }
    var parts = exportRows(), tag = 'DoIt-' + C.todayLocal();
    if (EX.f === 'xlsx') dl(tag + '.xls', new Blob([xlsOf(parts)], {type: 'application/vnd.ms-excel'}));
    else Object.keys(parts).forEach(function (n, i) { setTimeout(function () { dl(tag + '-' + n + '.csv', new Blob(['﻿' + csvOf(parts[n])], {type: 'text/csv;charset=utf-8'})); }, i * 400); });
    X.toast(L('File diunduh', 'File downloaded'));
  }

  /* ---------- Budget: Pendapatan → Pengeluaran → Sisa untuk ditabung ---------- */
  var BX = {};
  function budSec(J, k) {
    var P = X.plan, lines = P.allBudgetLines().filter(function (l) { return P.bud.lineJenis(l) === J; }), bm = C2.budgetMonth(lines, S.tx, k, S.owner), act = P.bud.actualMaps(J, k, S.owner), byId = {};
    bm.rows.forEach(function (r) { byId[r.line.id] = r; });
    var inc = J === 'Income', tPlan = 0, tAct = 0;
    var html = P.bud.groupsOf(J).map(function (g, gi) {
      var gl = lines.filter(function (l) { return l.scope === 'grup' && l.key === g.nama; }), sl = lines.filter(function (l) { return l.scope === 'sub' && P.bud.lineGroup(l) === g.nama; });
      var plan = gl.concat(sl).reduce(function (a, l) { return a + ((byId[l.id] || {}).tersedia || 0); }, 0), spent = act.g[g.nama] || 0, p = plan ? spent / plan : 0, open = BX[J + g.nama], nb = g.subs.filter(function (s) { return !sl.some(function (l) { return l.key === s.KodeAkun; }); }).length;
      var bawa = gl.concat(sl).reduce(function (a, l) { return a + ((byId[l.id] || {}).bawa || 0); }, 0);
      tPlan += plan; tAct += spent;
      if (!plan && !spent && !open && !gl.length && !sl.length) { /* tetap tampil agar bisa dianggarkan */ }
      var c = inc ? 'var(--in)' : colP(p);
      var row = '<div class="x-bc ' + (open ? 'op' : '') + '"><button class="x-row" data-xp="bxt" data-v="' + esc(J + g.nama) + '"><span class="x-dot" style="--c:' + (plan ? c : 'var(--muted)') + '">' + X.catIcon(g.nama) + '</span><span class="x-rm"><b>' + esc(Z.dn(g.nama)) + '</b><small>' +
        (plan ? (inc ? (spent >= plan ? L('Sudah diterima ✓', 'Received ✓') : L('Diterima ', 'Received ') + sr(spent)) : (spent > plan ? '<span class="out">' + L('Lewat ', 'Over by ') + rp(spent - plan) + '</span>' : L('Sisa ', 'Left ') + rp(plan - spent))) : (spent ? (inc ? L('Diterima ', 'Received ') : L('Terpakai ', 'Spent ')) + sr(spent) + ' · ' : '') + L('Belum dianggarkan', 'Not budgeted')) +
        (nb && plan ? ' · ' + nb + ' ' + L('belum dianggarkan', 'not budgeted') : '') + (bawa ? ' · <span class="x-ro">+' + sr(bawa) + ' ' + L('bawaan', 'rolled') + '</span>' : '') + '</small>' + (plan ? pbar(p, c) : '') + '</span><span class="x-ca"><b>' + (plan ? sr(plan) : '—') + '</b><small>' + (plan ? Math.round(p * 100) + '%' : '') + '</small></span><span class="x-cv">' + IC.chev + '</span></button>';
      if (open) {
        row += '<div class="x-subs">' + (gl.length ? gl.map(function (l) { var r = byId[l.id] || {}; return '<button class="x-srw" data-xp="blopen" data-v="' + esc(l.id) + '"><span class="x-rm"><b>' + L('Seluruh kategori', 'Whole category') + (l.pemilik && (!S.owner || S.owner === 'Semua') ? ' · ' + esc(l.pemilik) : '') + '</b><small>' + esc((l.rincian || []).map(function (x) { return x.n; }).filter(Boolean).join(', ') || L('tanpa rincian', 'no items')) + '</small></span><span class="x-ca"><b>' + sr(r.tersedia || 0) + '</b><small>' + Math.round((r.pct || 0) * 100) + '%</small></span></button>'; }).join('') : '') +
          g.subs.map(function (s) {
            var ls = sl.filter(function (l) { return l.key === s.KodeAkun; }), sp = act.s[s.KodeAkun] || 0;
            if (!ls.length) return '<button class="x-srw nb" data-xp="blsub" data-j="' + J + '" data-g="' + esc(g.nama) + '" data-v="' + esc(s.KodeAkun) + '"><span class="x-rm"><b>' + esc(Z.dn(s.SubKategori)) + '</b><small>' + (sp ? (inc ? L('Diterima ', 'Received ') : L('Terpakai ', 'Spent ')) + sr(sp) + ' · ' : '') + L('Belum dianggarkan', 'Not budgeted') + '</small></span><span class="x-atur">' + IC.plus + L('Atur', 'Set') + '</span></button>';
            return ls.map(function (l) { var r = byId[l.id] || {}, q = r.tersedia ? r.terpakai / r.tersedia : 0; return '<button class="x-srw" data-xp="blopen" data-v="' + esc(l.id) + '"><span class="x-rm"><b>' + esc(Z.dn(s.SubKategori)) + (l.pemilik && (!S.owner || S.owner === 'Semua') && S.M.users.length > 1 ? ' · ' + esc(l.pemilik) : '') + '</b><small>' + esc((l.rincian || []).map(function (x) { return x.n + (x.k > 1 ? ' ×' + x.k : ''); }).filter(Boolean).join(', ') || L('tanpa rincian', 'no items')) + '</small>' + pbar(q, inc ? 'var(--in)' : colP(q)) + '</span><span class="x-ca"><b>' + sr(r.tersedia || 0) + '</b><small>' + sr(r.terpakai || 0) + ' ' + (inc ? L('diterima', 'received') : L('terpakai', 'spent')) + '</small></span></button>'; }).join('');
          }).join('') + '<div class="x-sact"><button data-xp="blcat" data-j="' + J + '" data-v="' + esc(g.nama) + '">' + IC.plus + L('Anggaran seluruh kategori', 'Whole-category budget') + '</button></div></div>';
      }
      return row + '</div>';
    }).join('');
    return {html: html, plan: tPlan, act: tAct};
  }
  Z.page('bud', {title: function () { return 'Budget'; },
    render: function () {
      if (X.bu && X.bu.render) return X.bu.render();
      var k = mk('bud'); S.bm = k;
      var I2 = budSec('Income', k), E = budSec('Expense', k), sv = I2.plan - E.plan;
      return monthNav('bud', k) + '<div class="m-panel x-pl"><div class="fl"><div><small>' + L('Pendapatan', 'Income') + '</small><b class="in">' + sr(I2.plan) + '</b></div><span>−</span><div><small>' + L('Pengeluaran', 'Expenses') + '</small><b class="out">' + sr(E.plan) + '</b></div><span>=</span><div><small>' + L('Untuk ditabung', 'To save') + '</small><b>' + sr(sv) + '</b></div></div>' +
        '<div class="ab"><i style="flex:' + (E.plan || 0) + ';background:var(--out)"></i><i style="flex:' + Math.max(0, sv) + ';background:var(--in)"></i></div><small class="x-mut">' + (I2.plan ? Math.round(E.plan / I2.plan * 100) + '% ' + L('pendapatan dialokasikan ke pengeluaran', 'of income goes to expenses') : L('Mulai dari rencana pendapatan, lalu pengeluaran.', 'Start with planned income, then expenses.')) + '</small></div>' +
        '<div class="m-sh x-sm"><h2>1 · ' + L('Pendapatan', 'Income') + '</h2><span class="x-mut">' + L('diterima ', 'received ') + sr(I2.act) + '</span></div><div class="m-panel x-list x-bx">' + I2.html + '</div>' +
        '<div class="m-sh x-sm"><h2>2 · ' + L('Pengeluaran', 'Expenses') + '</h2><span class="x-mut">' + L('terpakai ', 'spent ') + sr(E.act) + '</span></div><div class="m-panel x-list x-bx">' + E.html + '</div>' +
        '<div class="m-sh x-sm"><h2>3 · ' + L('Sisa untuk ditabung', 'Left to save') + '</h2></div><div class="m-panel x-sv"><b class="' + (sv >= 0 ? 'in' : 'out') + '">' + rp(sv) + '</b><small class="x-mut">' + (sv >= 0 ? L('Bisa diarahkan ke Goals, mis. Dana darurat.', 'Can go to Goals, e.g. Emergency fund.') : L('Pengeluaran melebihi pendapatan.', 'Expenses exceed income.')) + '</small></div>' +
        '<p class="x-note">' + L('Kategori dan subkategori diambil dari menu Kategori. Rincian anggaran (harga × berapa kali) diisi di formulir tiap baris.', 'Categories come from the Categories menu. Budget items (price × times) are filled in each line\'s form.') + '</p>';
    },
    action: function () { if (X.bu && X.bu.render) return ''; return '<button class="w4ubah m-panel" data-act="bl-realok">' + IC.swap + L('Realokasi', 'Reallocate') + '</button>'; }
  });

  /* ---------- Goals ---------- */
  function ring(p, c, sz) { var r = 26, Cc = 2 * Math.PI * r; return '<svg viewBox="0 0 64 64" class="x-ring" style="width:' + (sz || 64) + 'px;height:' + (sz || 64) + 'px"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="var(--soft)" stroke-width="7"/><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (Math.max(0, Math.min(1, p)) * Cc) + ' ' + Cc + '" transform="rotate(-90 32 32)"/></svg>'; }
  Z.ring = ring;
  Z.page('goal', {title: function () { return 'Goals'; },
    render: function () {
      var P = X.plan.planState(S.owner);
      if (!P.gl.length) return '<div class="m-panel"><div class="m-empty">' + esc(X.t('gl.empty')) + '</div></div>';
      return P.gl.map(function (G, i) { var g = G.g, p = G.p;
        return '<button class="m-panel x-gl" data-xp="glopen" data-v="' + esc(g.id) + '"><div class="gw">' + ring(p.pct, p.selesai ? 'var(--in)' : PAL[i % PAL.length], 64) + '<b>' + Math.round(p.pct * 100) + '%</b></div><div class="x-rm"><b>' + esc(g.nama) + '</b><small>' + rp(p.terkumpul) + ' ' + L('dari', 'of') + ' ' + rp(p.target) + '</small><span class="gc">' + (g.dompet && g.dompet.length ? '<span>' + IC.wal + esc(g.dompet.join(', ')) + '</span>' : '') + (g.tenggat ? '<span>' + IC.cal + esc(C.fmtTgl(g.tenggat)) + '</span>' : '') + '</span>' +
          (p.selesai ? '<small class="in">' + L('Tercapai ✓', 'Reached ✓') + '</small>' : p.perBulan != null ? '<small class="nd">' + L('Perlu ', 'Need ') + rp(p.perBulan) + L('/bulan', '/month') + '</small>' : '') + '</div></button>'; }).join('');
    },
    action: function () { return '<button class="m-rb m-panel" data-act="gl-new" style="color:var(--accent)" aria-label="+">' + IC.plus + '</button>'; }
  });

  /* ---------- Events ---------- */
  Z.page('ev', {title: function () { return 'Events'; },
    render: function () {
      var P = X.plan.planState(S.owner);
      if (!P.ev.length) return '<div class="m-panel"><div class="m-empty">' + esc(X.t('ev.empty')) + '</div></div>';
      return P.ev.map(function (E) { var e = E.e, a = E.a, bud = E.bud, p = bud ? a.total / bud : 0;
        return '<button class="m-panel x-ev" data-xp="evd" data-v="' + esc(e.id) + '"><div class="r1"><div><b>' + esc(e.nama) + '</b><small>' + IC.cal + esc((e.mulai ? C.fmtTgl(e.mulai) : '') + (e.selesai ? ' – ' + C.fmtTgl(e.selesai) : '')) + ' · #' + esc(X.plan.h.norm(e.tag)) + '</small></div>' + (E.phase === 1 ? '<span class="x-tg ok">' + L('Akan datang', 'Upcoming') + '</span>' : E.phase === 2 ? '<span class="x-tg">' + L('Selesai', 'Done') + '</span>' : '') + '</div>' +
          (bud ? '<div class="x-pb"><i style="width:' + Math.min(100, p * 100) + '%;background:' + (p > 1 ? 'var(--out)' : 'var(--accent)') + '"></i></div>' : '') + '<div class="r2"><span>' + rp(a.total) + (bud ? ' ' + L('dari', 'of') + ' ' + rp(bud) : ' ' + L('terpakai', 'spent')) + '</span>' + (bud ? '<b class="' + (p > 1 ? 'out' : '') + '">' + (p > 1 ? L('Lewat ', 'Over ') + sr(a.total - bud) : L('Sisa ', 'Left ') + sr(bud - a.total)) + '</b>' : '') + '</div></button>'; }).join('');
    },
    action: function () { return '<button class="m-rb m-panel" data-act="ev-new" style="color:var(--accent)" aria-label="+">' + IC.plus + '</button>'; }
  });
  function evDetail(id) {
    var e = X.rc.list('event').filter(function (x) { return x.id === id; })[0]; if (!e) return; var a = C2.eventActual(e, S.tx), bud = +e.anggaran || 0, ib = {}, sb = {};
    (e.items || []).forEach(function (i) { ib[i.g] = (ib[i.g] || 0) + (+i.j || 0); if (i.k) sb[i.k] = (sb[i.k] || 0) + (+i.j || 0); });
    var gs = Object.keys(a.byGrup); Object.keys(ib).forEach(function (g) { if (gs.indexOf(g) < 0) gs.push(g); });
    var h = '<h3>' + esc(e.nama) + '</h3><div class="m-sub">' + esc((e.mulai ? C.fmtTgl(e.mulai) : '') + (e.selesai ? ' – ' + C.fmtTgl(e.selesai) : '')) + ' · #' + esc(X.plan.h.norm(e.tag)) + '</div>' +
      '<div class="m-panel x-pl"><div class="fl"><div><small>' + L('Realisasi', 'Spent') + '</small><b>' + rp(a.total) + '</b></div><div style="text-align:right"><small>' + L('Anggaran', 'Budget') + '</small><b>' + rp(bud) + '</b></div></div>' + (bud ? '<div class="x-pb"><i style="width:' + Math.min(100, a.total / bud * 100) + '%;background:' + (a.total > bud ? 'var(--out)' : 'var(--accent)') + '"></i></div>' : '') + '</div>' +
      '<div class="m-sh x-sm"><h2>' + L('Per kategori', 'By category') + '</h2></div><div class="m-panel x-list">' + (gs.length ? gs.map(function (g, j) {
        var v = a.byGrup[g] || 0, b = ib[g] || 0, subs = S.M.kategori.filter(function (k) { return k.Jenis === 'Expense' && k.Kategori === g && ((a.bySub && a.bySub[k.KodeAkun]) || sb[k.KodeAkun]); });
        return '<div class="x-row"><span class="x-dot" style="--c:' + PAL[j % PAL.length] + '">' + X.catIcon(g) + '</span><span class="x-rm"><b>' + esc(Z.dn(g)) + '</b><small>' + esc(subs.map(function (k) { return Z.dn(k.SubKategori); }).join(', ')) + '</small>' + (b ? pbar(v / b, colP(v / b)) : '') + '</span><span class="x-ca"><b>' + sr(v) + '</b><small>' + (b ? L('dari ', 'of ') + sr(b) : '') + '</small></span></div>';
      }).join('') : '<div class="m-empty">' + L('Belum ada transaksi bertag ini', 'No tagged transactions yet') + '</div>') + '</div>' +
      '<p class="x-note">' + L('Anggaran acara disusun per kategori dan subkategori di formulir Ubah. Transaksi bertag ', 'Build the event budget per category in Edit. Transactions tagged ') + '#' + esc(X.plan.h.norm(e.tag)) + L(' dalam rentang tanggal acara dihitung otomatis.', ' within the event dates are counted automatically.') + '</p>' +
      Z.foot('<button class="x-b2" data-xp="evedit" data-v="' + esc(e.id) + '">' + IC.edit + L('Ubah', 'Edit') + '</button>', '<button class="x-b1" data-xp="evlog" data-v="' + esc(e.id) + '">' + IC.plus + L('Catat untuk acara ini', 'Log for this event') + '</button>');
    Z.sheet('evd', h);
  }

  /* ---------- Rutin ---------- */
  Z.page('rut', {title: function () { return L('Rutin', 'Recurring'); },
    render: function () {
      var P = X.plan, recs = P.recs().filter(function (r) { return r.aktif !== false; }), due = {}, today = C.todayLocal();
      try { P.dueList().forEach(function (d) { due[d.rec.id] = d; }); } catch (e) {}
      if (!recs.length) return '<div class="m-panel"><div class="m-empty">' + L('Belum ada transaksi rutin. Buat dari detail transaksi ("Jadikan rutin") atau tombol +.', 'No recurring items yet. Create one from a transaction ("Make recurring") or the + button.') + '</div></div>';
      var out = recs.filter(function (r) { return !(r.p && r.p.jenis === 'Income'); }).reduce(function (a, r) { return a + (+r.jumlah || 0); }, 0), inn = recs.filter(function (r) { return r.p && r.p.jenis === 'Income'; }).reduce(function (a, r) { return a + (+r.jumlah || 0); }, 0);
      recs.sort(function (a, b) { var da = due[a.id] ? due[a.id].due : (a.mulai || '9999'), db = due[b.id] ? due[b.id].due : (b.mulai || '9999'); return da < db ? -1 : 1; });
      return '<div class="m-panel x-pl"><div class="fl"><div><small>' + L('Tagihan rutin', 'Recurring bills') + '</small><b class="out">' + rp(out) + '</b></div><div style="text-align:right"><small>' + L('Pemasukan rutin', 'Recurring income') + '</small><b class="in">' + rp(inn) + '</b></div></div></div>' +
        '<div class="m-panel x-list">' + recs.map(function (r) {
          var inc = r.p && r.p.jenis === 'Income', d = due[r.id], nx = d ? d.due : r.mulai;
          return '<div class="x-row" role="button" data-xp="rtopen" data-v="' + esc(r.id) + '"><span class="x-dot" style="--c:' + (inc ? 'var(--in)' : 'var(--out)') + '">' + IC.repeat + '</span><span class="x-rm"><b>' + esc(P.recName(r)) + '</b><small>' + esc(X.t('rt.f.' + (r.frek === 'mingguan' ? 'w' + (r.interval || 1) : (r.frek === 'tahunan' ? 'y1' : 'm1')))) + (r.p && r.p.dompet ? ' · ' + esc(r.p.dompet) : '') + '</small></span><span class="x-ca"><b class="' + (inc ? 'in' : 'out') + '">' + (inc ? '+' : '−') + (Z.hide() ? '••••' : C.fmtNum(+r.jumlah || 0)) + '</b>' +
            (d && d.due <= today ? '<span class="x-ok" data-x="rutok" data-v="' + esc(r.id) + '">' + IC.check + L('Catat', 'Log') + '</span>' : '<small>' + (nx ? esc(C.fmtTgl(nx)) : '') + '</small>') + '</span></div>';
        }).join('') + '</div><p class="x-note">' + L('Saat jatuh tempo, rutin muncul di Pengingat Beranda; ketuk Catat untuk mencatatnya. Ketuk baris untuk mengubah nominal atau jadwal.', 'When due, it shows in Home Reminders; tap Log to record it. Tap a row to change the amount or schedule.') + '</p>';
    }
  });

  /* ---------- klik ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-xp]'); if (!el) return; var a = el.dataset.xp, v = el.dataset.v, stop = function () { e.stopPropagation(); e.preventDefault(); };
    if (a === 'pf' || (el.tagName === 'LABEL')) return;
    stop();
    if (a === 'dps') { DPS = v; if (Z.SH.k === 'person') person(Z.SH.nama); X.render(); }
    else if (a === 'txo') { Z.close(function () { if (X.openDetail) X.openDetail(v); }); }
    else if (a === 'pfilter') { Z.close(function () { if (X.m5t && X.m5t.filterPihak) X.m5t.filterPihak(v); }); }
    else if (a === 'pside') { DPS = DPS === 'ut' ? 'pi' : 'ut'; person(v); }
    else if (a === 'dpadd') X.A['loan-new']({dataset: {v: DPS === 'ut' ? 'Utang' : 'Piutang'}});
    else if (a === 'loanpay') { var l = X.C.openLoans(S.tx).filter(function (x) { return x.id === v; })[0]; Z.close(function () { if (X.m5c && l) X.m5c.open({jenis: 'Utang/Piutang', subJenis: l.kind === 'Piutang' ? 'Terima pelunasan' : 'Bayar utang', pihak: l.pihak, referensi: l.id}); else X.A['loan-pay']({dataset: {id: v}}); }); }
    else if (a === 'loannew') { var k2 = el.dataset.k; Z.close(function () { if (X.m5c) X.m5c.open({jenis: 'Utang/Piutang', side: k2, subJenis: k2 === 'ut' ? 'Pinjam' : 'Beri pinjaman', pihak: v}); }); }
    else if (a === 'pfdel') savePhoto(v, '').then(function () { person(v); });
    else if (a === 'ios') { IOS = v; X.render(); }
    else if (a === 'mon') { var key = el.dataset.k, cur = mk(key); if (el.classList.contains('dis')) return; MK[key] = C2.addMonthKey(cur, +v); X.render(); }
    else if (a === 'ioc') iocSheet(v);
    else if (a === 'exi') { EX[v] = !EX[v]; X.render(); } else if (a === 'exp') { EX.p = v; X.render(); } else if (a === 'exf') { EX.f = v; X.render(); }
    else if (a === 'doexp') doExport();
    else if (a === 'bxt') { BX[v] = !BX[v]; X.render(); }
    else if (a === 'blopen') { S.bm = mk('bud'); X.A['bl-open']({dataset: {id: v}}); }
    else if (a === 'blsub') { S.bm = mk('bud'); S.bjenis = el.dataset.j; X.A['bl-sub']({dataset: {k: v, g: el.dataset.g}}); }
    else if (a === 'blcat') { S.bm = mk('bud'); S.bjenis = el.dataset.j; var J = el.dataset.j, g = v, P = X.plan, own = P.allBudgetLines().filter(function (l) { return l.scope === 'grup' && P.bud.lineJenis(l) === J && l.key === g && l.pemilik === P.bud.ownerNow(); })[0]; if (own) X.A['bl-open']({dataset: {id: own.id}}); else X.plan.bud.openForm('bl', null, {scope: 'grup', key: g, jenis: J, pemilik: P.bud.ownerNow(), rincian: [], jumlah: 0, rollover: false, mulai: P.bud.curMonth(), ov: {}, ovm: 0}); }
    else if (a === 'glopen') X.A['gl-open']({dataset: {id: v}});
    else if (a === 'evd') evDetail(v);
    else if (a === 'evedit') Z.close(function () { X.A['ev-open']({dataset: {id: v}}); });
    else if (a === 'evlog') { var ev = X.rc.list('event').filter(function (x) { return x.id === v; })[0]; Z.close(function () { if (X.m5c) X.m5c.open({jenis: 'Expense', tag: ev ? X.plan.h.norm(ev.tag) : ''}); }); }
    else if (a === 'rtopen') { var r = X.plan.recs().filter(function (x) { return x.id === v; })[0]; if (r) X.plan.bud.openForm('rt', r.id, JSON.parse(JSON.stringify(r))); }
  }, true);
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-xp="pf"]') || !el.files || !el.files[0]) return; var nama = el.dataset.v;
    Z.squareImg(el.files[0], 160).then(function (img) { return savePhoto(nama, img); }).then(function () { person(nama); }).catch(function () { X.toast(L('Foto tidak bisa dibaca', 'Could not read the photo')); });
  });
  X.x42.pav = pav; X.x42.photoOf = photoOf;
})();
