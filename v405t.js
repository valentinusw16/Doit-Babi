if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v405t'] = '4.0.5';
/* Do it v4.0.5 - tab Transaksi (HP): linimasa jam + ikon kategori (warna = pencatat), navigasi bulan (geser/pilih), chip jenis berikon,
   ringkasan satu baris, rincian bentuk kalimat, pilih banyak (tahan), cari + filter di bawah (ikut hilang saat menggulir), kalender, pratinjau Rutin.
   Hanya tampilan: ubah/duplikat/batalkan memakai jalur lama (openForm, copyTx, cancelTx). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.S || !X.C || !X.m4) return;
  var S = X.S, C = X.C, esc = X.esc, SH = null, sx = null, scT = 0;
  var MON = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], DAY = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var P = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var IC = {
    cl: P('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'), all: P('<path d="M5 7h14M5 12h14M5 17h14"/>', 2.2), out: P('<path d="M7 17L17 7M9 7h8v8"/>', 2.2), 'in': P('<path d="M17 7L7 17M15 17H7V9"/>', 2.2),
    trf: P('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>', 2.2), debt: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1-1.6 2.5-1.6s2.5.6 2.5 1.6-1 1.5-2.5 2-2.5 1-2.5 2 1 1.6 2.5 1.6 2.5-.6 2.5-1.6"/>'),
    sr: P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'), fl: P('<path d="M4 6h16M7 12h10M10 18h4"/>'), x: P('<path d="M6 6l12 12M18 6L6 18"/>', 2.2), ch: P('<path d="M15 6l-6 6 6 6"/>', 2.2), cr: P('<path d="M9 6l6 6-6 6"/>', 2.2),
    ok: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 3), rp: P('<path d="M20 12a8 8 0 10-3 6.2M20 5v5h-5"/>'), flag: P('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>')
  };
  var now0 = C.todayLocal(), T = {y: +now0.substr(0, 4), m: +now0.substr(5, 2) - 1, type: 'all', q: '', own: 'all', cats: [], accs: [], tags: [], vd: false, sheet: null, dir: ''};
  function nf(n) { return C.fmtNum(Math.round(+n)); }
  function dn(s) { return X.dn ? X.dn(s) : s; }
  function p2(n) { return String(n).padStart(2, '0'); }
  function isMob() { return !!(X.m4 && X.m4.on()); }
  function users() { return (S.M && S.M.users) || [S.cfg.user]; }
  var UCOL = ['#22344f', '#7a2438', '#3f7568', '#5b4a86'];
  function ucol(u) { var i = users().indexOf(u); return UCOL[i < 0 ? 0 : i % UCOL.length]; }
  function cur() { return T.y === +now0.substr(0, 4) && T.m === +now0.substr(5, 2) - 1; }
  function ymKey() { return T.y + '-' + p2(T.m + 1); }

  /* ---------- data ---------- */
  function vw(x) {
    var sub = dn(x.SubKategori || ''), v = {title: '', cat: '', sign: 0, ico: IC.trf, tf: false, who: x.DicatatOleh || S.cfg.user};
    if (x.Jenis === 'Expense' || x.Jenis === 'Income') { v.title = x.Barang || (x.Jenis === 'Income' && x.Toko) || sub || x.Jenis; v.cat = sub; v.sign = x.Jenis === 'Income' ? 1 : -1; v.ico = X.catIcon ? X.catIcon(x.Kategori, x.SubKategori, x.KodeAkun) : IC.out; }
    else if (x.Jenis === 'Transfer') { v.title = (x.Dompet || '') + ' → ' + (x.DompetTujuan || ''); v.cat = 'Transfer'; v.tf = true; }
    else if (x.Jenis === 'Utang/Piutang') { v.title = (x.SubJenis || 'Utang') + (x.Pihak ? ' · ' + x.Pihak : ''); v.cat = 'Utang / Piutang'; v.ico = IC.debt; v.sign = (x.SubJenis === 'Pinjam' || x.SubJenis === 'Terima pelunasan') ? 1 : -1; }
    else { v.title = 'Saldo awal ' + (x.Dompet || x.Pihak || ''); v.cat = 'Saldo awal'; v.ico = IC.flag; v.sign = x.SubJenis === 'Dompet' ? 1 : 0; v.tf = !v.sign; }
    return v;
  }
  var TYPEJ = {out: 'Expense', 'in': 'Income', trf: 'Transfer', debt: 'Utang/Piutang'};
  function matchQ(x, q) {
    if (!q) return true; q = q.toLowerCase(); var v = vw(x);
    return [v.title, v.cat, x.Toko, x.Barang, x.Lokasi, x.Catatan, x.Tag, x.Pihak, x.Dompet, x.DompetTujuan, x.Kategori].join(' ').toLowerCase().indexOf(q) >= 0;
  }
  function rows() {
    var k = ymKey(), L = [];
    Object.keys(S.tx).forEach(function (id) {
      var x = S.tx[id]; if (x.Waktu.substr(0, 7) !== k) return;
      if (x.Status !== 'Aktif' && !T.vd) return;
      if (S.owner !== 'Semua' && x.PemilikDompet !== S.owner) return;
      if (T.type !== 'all' && x.Jenis !== TYPEJ[T.type]) return;
      if (T.own !== 'all' && (x.DicatatOleh || '') !== T.own) return;
      if (T.cats.length && T.cats.indexOf(x.Kategori) < 0) return;
      if (T.accs.length && T.accs.indexOf(x.Dompet) < 0 && T.accs.indexOf(x.DompetTujuan) < 0) return;
      if (T.tags.length) { var tg = String(x.Tag || '').split(/[\s,]+/).map(function (t) { return t.replace(/^#/, ''); }); if (!T.tags.some(function (t) { return tg.indexOf(t) >= 0; })) return; }
      if (!matchQ(x, T.q)) return; L.push(x);
    });
    return L.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : a.Waktu > b.Waktu ? -1 : 0; });
  }
  function nflt() { return (T.own !== 'all' ? 1 : 0) + T.cats.length + T.accs.length + T.tags.length + (T.vd ? 1 : 0); }
  function fdate(d) { var D = new Date(d + 'T00:00'), t = C.todayLocal(), y = X.C2.addDays(t, -1); return d === t ? 'Hari ini' : d === y ? 'Kemarin' : DAY[D.getDay()] + ', ' + D.getDate() + ' ' + MS[D.getMonth()]; }
  function t12(tm) { var h = +tm.substr(0, 2); return (h % 12 || 12) + ':' + tm.substr(3, 2) + ' ' + (h >= 12 ? 'PM' : 'AM'); }

  /* ---------- tampilan daftar ---------- */
  function sums(L) {
    var i = 0, o = 0; L.forEach(function (x) { if (x.Status !== 'Aktif') return; var s = vw(x).sign; if (x.Jenis === 'Income') i += +x.Jumlah; else if (x.Jenis === 'Expense') o += +x.Jumlah; else if (x.Jenis === 'Transfer' && +x.BiayaAdmin) o += +x.BiayaAdmin; else if (s > 0 && x.Jenis === 'Utang/Piutang') i += +x.Jumlah; else if (s < 0 && x.Jenis === 'Utang/Piutang') o += +x.Jumlah; });
    return {i: i, o: o};
  }
  function row(x, f, l) {
    var v = vw(x), sg = v.sign > 0 ? 'in' : v.sign < 0 ? 'out' : 'tf', sub = x.Toko || '';
    return '<div class="t5r' + (x.Status !== 'Aktif' ? ' void' : '') + '" data-act="tx-open" data-t5="row" data-id="' + esc(x.ID) + '"><span class="tm"><b>' + esc(x.Waktu.substr(11, 5)) + '</b></span><span class="rl' + (f ? ' f' : '') + (l ? ' l' : '') + '"><span class="t5ti" style="background:' + ucol(v.who) + '">' + v.ico + '</span></span>' +
      '<div class="t5tc"><div class="t5tt"><b>' + esc(v.title) + '</b><small>' + [v.cat && v.cat !== v.title ? '<i>' + esc(v.cat) + '</i>' : '', sub ? esc(sub) : ''].filter(Boolean).join(' · ') + (x.Status !== 'Aktif' ? ' · dibatalkan' : '') + (x._pending ? ' · menunggu' : '') + '</small></div>' +
      '<div class="t5ta ' + sg + '">' + (v.sign > 0 ? '+' : v.sign < 0 ? '−' : '') + nf(x.Jumlah) + '<small>' + esc(x.Dompet || '') + '</small></div></div></div>';
  }
  function listHTML(L) {
    if (!L.length) { var f = T.q || nflt() || T.type !== 'all'; return '<div class="t5em">' + IC.rp.replace('<svg', '<svg width="34" height="34"') + '<b>Belum ada transaksi di ' + MON[T.m] + '</b><small>' + (f ? 'Coba ubah atau hapus filter.' : 'Mulai catat, atau lihat bulan sebelumnya.') + '</small><div class="eb"><button class="t5bt" data-t5="prev">Lihat ' + MON[(T.m + 11) % 12] + '</button><button class="t5bt p" data-t5="catat">Catat sekarang</button></div></div>'; }
    var h = '', last = '';
    L.forEach(function (x, i) {
      var d = x.Waktu.substr(0, 10);
      if (d !== last) { last = d; var s = sums(L.filter(function (y) { return y.Waktu.substr(0, 10) === d; })); h += '<div class="t5dh" data-d="' + d + '"><span>' + esc(fdate(d)) + '</span><span>' + (s.i ? '<b class="in">+' + nf(s.i) + '</b>' : '') + (s.o ? '<b class="out">−' + nf(s.o) + '</b>' : '') + '</span></div>'; }
      h += row(x, !L[i - 1] || L[i - 1].Waktu.substr(0, 10) !== d, !L[i + 1] || L[i + 1].Waktu.substr(0, 10) !== d);
    });
    return h;
  }
  function body() {
    var L = rows(), s = sums(L), net = s.i - s.o, fl = T.q || nflt() || T.type !== 'all';
    return '<div class="t5sm"><div><small>Masuk</small><b class="in">' + nf(s.i) + '</b></div><div><small>Keluar</small><b class="out">' + nf(s.o) + '</b></div><div><small>Selisih</small><b>' + (net >= 0 ? '+' : '−') + nf(Math.abs(net)) + '</b></div></div>' +
      (fl ? '<div class="t5afl">' + L.length + ' hasil <u data-t5="clr">Hapus filter</u></div>' : '') + listHTML(L);
  }
  function view() {
    var types = [['all', 'Semua', IC.all, 'var(--ink)'], ['out', 'Keluar', IC.out, 'var(--out)'], ['in', 'Masuk', IC['in'], 'var(--in)'], ['trf', 'Transfer', IC.trf, 'var(--trf,#2a62b0)'], ['debt', 'Utang / Piutang', IC.debt, 'var(--warn)']];
    return '<div class="t5' + (T.dir ? ' ' + T.dir : '') + '" id="t5"><div class="t5mn"><button class="t5ib" data-t5="prev" aria-label="Bulan sebelumnya">' + IC.ch + '</button><button class="t5ml" data-t5="mpick">' + MON[T.m] + ' ' + T.y + '</button><button class="t5ib" data-t5="next" aria-label="Bulan berikutnya"' + (cur() ? ' disabled' : '') + '>' + IC.cr + '</button></div>' +
      '<div class="t5ty">' + types.map(function (t) { return '<button class="t5c' + (T.type === t[0] ? ' on' : '') + '" style="--c:' + t[3] + '" data-t5="type" data-v="' + t[0] + '" aria-label="' + t[1] + '">' + t[2] + '</button>'; }).join('') + '</div><div id="t5l">' + body() + '</div></div>';
  }
  function title() {
    return '<div class="t5h"><h1 class="m-pt">' + esc(X.t('nav.tx')) + '</h1><div class="t5i"><button class="t5ib" data-t5="cal" aria-label="Kalender">' + IC.cl + '</button><button class="t5ib" data-t5="rut" aria-label="Rutin">' + IC.rp + '</button></div></div>';
  }
  function upd() { var l = document.getElementById('t5l'); if (l) l.innerHTML = body(); }
  function rerender() { X.render(); }

  /* ---------- shadow: bar bawah, sheet, toast ---------- */
  function ensure() {
    if (SH) return;
    var h = document.createElement('div'); h.id = 't5h'; h.style.cssText = 'position:fixed;inset:0;z-index:55;pointer-events:none;color:var(--ink)'; SH = h.attachShadow({mode: 'open'});
    SH.innerHTML = '<link rel="stylesheet" href="v405t.css?v=4.0.5"><div id="t5f"><div class="sbx">' + IC.sr + '<input id="t5q" placeholder="Cari transaksi…" autocomplete="off"><button class="xq" id="t5x" aria-label="Hapus">' + IC.x + '</button></div><button class="fb" id="t5fb" data-t5="flt" aria-label="Filter">' + IC.fl + '<i></i></button></div><div id="t5sc" data-t5="shx"></div><div id="t5s"></div><div id="t5t"></div>';
    document.body.appendChild(h);
    SH.addEventListener('click', onClick);
    var q = SH.getElementById('t5q'); q.addEventListener('input', function () { T.q = q.value; SH.getElementById('t5x').style.display = T.q ? 'grid' : 'none'; upd(); });
  }
  function $s(id) { return SH && SH.getElementById(id); }
  function sheet(h) { ensure(); $s('t5s').innerHTML = '<div class="gr"></div>' + h; $s('t5s').classList.add('on'); $s('t5sc').classList.add('on'); T.sheet = 1; sync(); }
  function shx() { if (!SH) return; $s('t5s').classList.remove('on'); $s('t5sc').classList.remove('on'); T.sheet = null; sync(); }
  function toast(t) { ensure(); var e = $s('t5t'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 2600); }
  function sync() {
    ensure(); var on = S.tab === 'transaksi' && !S.page && isMob(), f = $s('t5f');
    f.classList.toggle('on', on); f.classList.toggle('fd', !!(psOn() || T.sheet || T.ext));
    var n = nflt(), fb = $s('t5fb'); fb.classList.toggle('on', !!n); var i = fb.querySelector('i'); i.textContent = n || ''; i.style.display = n ? 'block' : 'none';
    var q = $s('t5q'); if (q.value !== T.q) q.value = T.q; $s('t5x').style.display = T.q ? 'grid' : 'none';
    if (X.m4away) X.m4away();
  }
  function psOn() { return !!(X.pilih && X.pilih.isOn()); }
  function hold() { return !!(S.tab === 'transaksi' && !S.page && (psOn() || T.sheet)); }

  /* ---------- sheet isi ---------- */
  function tk(t, c) { return '<span class="t5tk' + (c ? ' ' + c : '') + '">' + esc(t) + '</span>'; }
  function openDetail(id) {
    var x = S.tx[id]; if (!x) return; var v = vw(x), D = new Date(x.Waktu.substr(0, 10) + 'T00:00'), am = tk(C.fmtRp(+x.Jumlah), 'am'), acc = tk(x.Dompet || '—'), s;
    var dt = 'pada tgl ' + tk(DAY[D.getDay()] + ', ' + D.getDate() + ' ' + MS[D.getMonth()] + ' ' + D.getFullYear()) + ' jam ' + tk(t12(x.Waktu.substr(11, 5)));
    var tg = String(x.Tag || '').split(/[\s,]+/).filter(Boolean).map(function (t) { return '#' + t.replace(/^#/, ''); }).join(' '), nt = x.Catatan ? ', dengan catatan ' + tk(x.Catatan) + (tg ? ' dan tag ' + tk(tg) : '') : (tg ? ', dengan tag ' + tk(tg) : '');
    if (x.Jenis === 'Expense') s = 'Aku mengeluarkan ' + am + (x.Barang ? ' untuk ' + tk(x.Barang) : '') + (x.Toko ? ' di ' + tk(x.Toko) : '') + (x.Lokasi ? ', ' + tk(x.Lokasi) : '') + ', kategori ' + tk(v.cat) + ', dibayar dari ' + acc + ' ' + dt + nt + '.';
    else if (x.Jenis === 'Income') s = 'Aku menerima ' + am + (x.Toko ? ' dari ' + tk(x.Toko) : '') + ' sebagai ' + tk(v.cat) + ', masuk ke ' + acc + ' ' + dt + nt + '.';
    else if (x.Jenis === 'Transfer') s = 'Aku transfer ' + am + ' dari ' + acc + ' ke ' + tk(x.DompetTujuan || '—') + (+x.BiayaAdmin ? ', biaya admin ' + tk(C.fmtRp(+x.BiayaAdmin)) : '') + ' ' + dt + nt + '.';
    else if (x.Jenis === 'Utang/Piutang') {
      var sj = x.SubJenis; s = sj === 'Beri pinjaman' ? 'Aku meminjamkan ' + am + ' kepada ' + tk(x.Pihak) + ' dari ' + acc : sj === 'Pinjam' ? 'Aku meminjam ' + am + ' dari ' + tk(x.Pihak) + ', masuk ke ' + acc : sj === 'Terima pelunasan' ? 'Aku menerima pelunasan ' + am + ' dari ' + tk(x.Pihak) + ', masuk ke ' + acc : 'Aku membayar utang ' + am + ' kepada ' + tk(x.Pihak) + ', dari ' + acc;
      s += ' ' + dt + (x.JatuhTempo ? ', jatuh tempo ' + tk(x.JatuhTempo) : '') + nt + '.';
    } else s = 'Saldo awal ' + am + ' untuk ' + acc + ' ' + dt + '.';
    var jl = {Expense: 'Pengeluaran', Income: 'Pendapatan', Transfer: 'Transfer', 'Utang/Piutang': 'Utang / Piutang'}[x.Jenis] || x.Jenis, can = x.Jenis !== 'Saldo awal' && x.Status === 'Aktif';
    sheet('<div class="t5dty"><span class="t5ti" style="background:' + ucol(v.who) + '">' + v.ico + '</span><span>' + jl + (x.Status !== 'Aktif' ? ' · dibatalkan' : '') + '</span><span class="who">dicatat ' + esc(v.who) + '</span></div><div class="t5stn">' + s + '</div>' +
      (can ? '<div class="t5ac"><button class="t5bt p" data-t5="edit" data-id="' + esc(id) + '">Ubah</button><button class="t5bt" data-t5="dup" data-id="' + esc(id) + '">Duplikat</button><button class="t5bt d" data-t5="void" data-id="' + esc(id) + '">Batalkan</button></div>' : ''));
  }
  function openCal() {
    var first = new Date(T.y, T.m, 1), nd = new Date(T.y, T.m + 1, 0).getDate(), off = (first.getDay() + 6) % 7, by = {}, td = C.todayLocal();
    rows().filter(function (x) { return x.Status === 'Aktif'; }).forEach(function (x) { var k = +x.Waktu.substr(8, 2), s = vw(x).sign, e = by[k] || (by[k] = {i: 0, o: 0, n: 0}); e.n++; if (s > 0) e.i++; else if (s < 0) e.o++; });
    var c = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (d) { return '<b class="cwd">' + d + '</b>'; }).join(''), i;
    for (i = 0; i < off; i++) c += '<span></span>';
    for (i = 1; i <= nd; i++) { var e = by[i], ds = ymKey() + '-' + p2(i); c += '<button class="cd' + (e ? ' has' : '') + (ds === td ? ' now' : '') + '" ' + (e ? 'data-t5="calgo" data-v="' + ds + '"' : 'disabled') + '>' + i + (e && e.n > 1 ? '<em class="cn">' + e.n + '</em>' : '') + '<span class="dots">' + (e && e.o ? '<i class="o"></i>' : '') + (e && e.i ? '<i class="n"></i>' : '') + '</span></button>'; }
    sheet('<h4>' + MON[T.m] + ' ' + T.y + '<span class="cleg"><i class="o"></i>Keluar <i class="n"></i>Masuk</span></h4><div class="cg7">' + c + '</div><small class="chint">Angka di pojok = jumlah transaksi (muncul bila lebih dari 1). Ketuk tanggal untuk lompat.</small>');
  }
  function openMonths() {
    var cm = +now0.substr(5, 2) - 1, cy = +now0.substr(0, 4);
    sheet('<h4><button class="tx2" data-t5="yp">‹</button>' + T.y + '<button class="tx2" data-t5="yn"' + (T.y >= cy ? ' disabled style="opacity:.3"' : '') + '>›</button></h4><div class="mg">' + MON.map(function (m, i) { var dis = T.y > cy || (T.y === cy && i > cm); return '<button class="ch' + (i === T.m ? ' on' : '') + '" ' + (dis ? 'disabled style="opacity:.35"' : '') + ' data-t5="mset" data-v="' + i + '">' + m.slice(0, 3) + '</button>'; }).join('') + '</div>');
  }
  function openFilter() {
    var cs = {}, tg = {}; Object.keys(S.tx).forEach(function (k) { var x = S.tx[k]; if (x.Kategori && (x.Jenis === 'Expense' || x.Jenis === 'Income')) cs[x.Kategori] = (cs[x.Kategori] || 0) + 1; String(x.Tag || '').split(/[\s,]+/).forEach(function (t) { t = t.replace(/^#/, ''); if (t) tg[t] = (tg[t] || 0) + 1; }); });
    var cl = Object.keys(cs).sort(function (a, b) { return cs[b] - cs[a]; }).slice(0, 14), tl = Object.keys(tg).sort(function (a, b) { return tg[b] - tg[a]; }).slice(0, 12), ac = S.M.dompetAktif.map(function (d) { return d.Nama; });
    function chip(k, v, on, lbl) { return '<button class="ch' + (on ? ' on' : '') + '" data-t5="f' + k + '" data-v="' + esc(v) + '">' + esc(lbl || v) + '</button>'; }
    sheet('<h4>Filter <button class="tx2" data-t5="freset">Atur ulang</button></h4><small class="l">Pencatat</small><div class="chs">' + ['all'].concat(users()).map(function (u) { return chip('o', u, T.own === u, u === 'all' ? 'Semua' : u); }).join('') + '</div>' +
      '<small class="l">Kategori</small><div class="chs">' + cl.map(function (c) { return chip('c', c, T.cats.indexOf(c) >= 0, dn(c)); }).join('') + '</div><small class="l">Akun</small><div class="chs">' + ac.map(function (c) { return chip('a', c, T.accs.indexOf(c) >= 0); }).join('') + '</div>' +
      (tl.length ? '<small class="l">Tag</small><div class="chs">' + tl.map(function (c) { return chip('t', c, T.tags.indexOf(c) >= 0, '#' + c); }).join('') + '</div>' : '') +
      '<div class="chs"><button class="ch' + (T.vd ? ' on' : '') + '" data-t5="fvd">Tampilkan yang dibatalkan</button></div><button class="t5bt p" style="width:100%" data-t5="fapply">Tampilkan ' + rows().length + ' transaksi</button>');
  }
  function openRut() { sheet('<h4>Rutin <button class="tx2" data-t5="shx">Tutup</button></h4><div class="t5stn" style="font-size:14px;line-height:1.6">Transaksi rutin (gaji, tagihan, iuran) dan saran dari kebiasaanmu akan hadir sebagai modul sendiri. Ikon ini sudah disiapkan di sini.</div>'); }

  /* ---------- aksi ---------- */
  function go(d) { var m = T.m + d, y = T.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } if (y > +now0.substr(0, 4) || (y === +now0.substr(0, 4) && m > +now0.substr(5, 2) - 1)) return; T.m = m; T.y = y; T.dir = d > 0 ? 't5sl' : 't5sr'; rerender(); T.dir = ''; }
  function onClick(e) {
    var el = e.target.closest('[data-t5]'); if (!el) return; var a = el.dataset.t5, v = el.dataset.v, id = el.dataset.id;
    if (e.currentTarget === document && !el.closest('#app')) return;
    if (a === 'prev') go(-1); else if (a === 'next') go(1);
    else if (a === 'type') { T.type = v; rerender(); }
    else if (a === 'cal') openCal(); else if (a === 'rut') openRut(); else if (a === 'mpick') openMonths(); else if (a === 'flt') openFilter();
    else if (a === 'shx') shx();
    else if (a === 'yp') { T.y--; openMonths(); } else if (a === 'yn') { if (T.y < +now0.substr(0, 4)) { T.y++; openMonths(); } }
    else if (a === 'mset') { T.m = +v; shx(); rerender(); }
    else if (a === 'calgo') { shx(); var h = document.querySelector('.t5dh[data-d="' + v + '"]'); if (h) window.scrollTo({top: h.getBoundingClientRect().top + window.scrollY - 8, behavior: 'smooth'}); }
    else if (a === 'fo') { T.own = v; openFilter(); }
    else if (a === 'fc' || a === 'fa' || a === 'ft') { var k = a === 'fc' ? 'cats' : a === 'fa' ? 'accs' : 'tags'; var i = T[k].indexOf(v); if (i >= 0) T[k].splice(i, 1); else T[k].push(v); openFilter(); }
    else if (a === 'fvd') { T.vd = !T.vd; openFilter(); }
    else if (a === 'freset') { T.own = 'all'; T.cats = []; T.accs = []; T.tags = []; T.vd = false; openFilter(); upd(); sync(); }
    else if (a === 'fapply') { shx(); rerender(); }
    else if (a === 'clr') { T.own = 'all'; T.cats = []; T.accs = []; T.tags = []; T.vd = false; T.q = ''; T.type = 'all'; rerender(); sync(); }
    else if (a === 'edit') { var x = S.tx[id]; shx(); if (x) X.openForm(X.txRowToForm(x), {edit: x.ID}); }
    else if (a === 'dup') { var x2 = S.tx[id]; shx(); if (x2) X.copyTx(x2); }
    else if (a === 'void') { shx(); X.cancelTx(id); }
    else if (a === 'catat') { if (X.m5c) X.m5c.open({jenis: 'Expense'}); }
  }
  document.addEventListener('click', function (e) { if (e.target.closest('#app [data-t5]')) onClick(e); });

  /* ---------- geser = ganti bulan; tahan = pilih (ditangani pilih.js) ---------- */
  document.addEventListener('click', function (e) { var r = e.target.closest && e.target.closest('#app .t5r'); if (!r || psOn()) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); openDetail(r.dataset.id); }, true);
  document.addEventListener('pointerdown', function (e) { sx = S.tab === 'transaksi' && !S.page && isMob() && !psOn() && e.target.closest('#app .t5') && !e.target.closest('.t5ty') ? {x: e.clientX, y: e.clientY, t: Date.now()} : null; });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (sx && n === 'pointerup') { var dx = e.clientX - sx.x, dy = e.clientY - sx.y; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2 && Date.now() - sx.t < 700) go(dx > 0 ? -1 : 1); }
      sx = null; setTimeout(function () { if (SH) sync(); }, 80);
    });
  });
  window.addEventListener('scroll', function () {
    if (S.tab !== 'transaksi' || !SH || psOn() || T.sheet) return; var f = $s('t5f'); if (!f) return;
    if (SH.activeElement !== $s('t5q')) f.classList.add('sc'); clearTimeout(scT); scT = setTimeout(function () { f.classList.remove('sc'); }, 260);
  }, {passive: true});

  /* ---------- sambungan ke aplikasi ---------- */
  new MutationObserver(function () { var on = psOn(); if (on !== T._ps) { T._ps = on; if (SH) sync(); } }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  var oa = X.m4.after; X.m4.after = function () { var r = oa.apply(this, arguments); try { sync(); } catch (e) { } return r; };
  var ob = X.m4.back; X.m4.back = function () { if (T.sheet) { shx(); return true; } if (psOn() && S.tab === 'transaksi') { X.pilih.exit(); sync(); return true; } return ob ? ob.apply(this, arguments) : false; };
  X.m5t = {view: view, title: title, hold: hold, state: T, ext: function (on) { T.ext = !!on; if (SH) sync(); }};
})();
