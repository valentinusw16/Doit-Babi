/* Do it G3: Transaksi sederhana. Data, login, dan sinkron tidak diubah. Lapisan tampilan di atas modul asli, versi 6.0.0. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m5t || !X.m4 || !X.t5k) return;
  var S = X.S, C = X.C, esc = X.esc, K = X.t5k, T0 = X.m5t.state;
  var MON = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var DAYN = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var now0 = C.todayLocal();
  var G = {y: +now0.substr(0, 4), m: +now0.substr(5, 2) - 1, dr: null, type: 'all', q: '', own: 'all', cats: [], subs: [], accs: [], pihak: [], tags: [], vd: false, pick: null, pq: '', peek: false, sheet: null, fdr: null, conf: false};
  var MASK = 'Rp \u2022\u2022\u2022\u2022\u2022\u2022';

  function hide() { return !!(X.m4 && X.m4.state && X.m4.state.hide); }
  function nf(n) { return C.fmtNum(Math.round(Math.abs(+n))); }
  function rp(n) { return hide() ? MASK : 'Rp ' + nf(n); }
  function sgn(n, s) { return (s > 0 ? '+' : s < 0 ? '\u2212' : '') + rp(n); }
  function p2(n) { return String(n).padStart(2, '0'); }
  function isM() { return /manjiro/i.test((S.cfg && S.cfg.user) || ''); }
  function ymKey() { return G.y + '-' + p2(G.m + 1); }
  function curM() { return G.y === +now0.substr(0, 4) && G.m === +now0.substr(5, 2) - 1; }
  function dn(s) { return X.dn ? X.dn(s) : s; }
  function users() { return (S.M && S.M.users) || [S.cfg.user]; }

  /* ---------- data ---------- */
  var DQ = [['m3', '3 bulan terakhir'], ['y0', 'Tahun ini'], ['all', 'Semua waktu']];
  function drRange(d) {
    var y = +now0.substr(0, 4), m = +now0.substr(5, 2) - 1, f = function (yy, mm) { var D = new Date(yy, mm, 1); return D.getFullYear() + '-' + p2(D.getMonth() + 1) + '-01'; };
    if (d.m === 'm0') return [f(y, m), f(y, m + 1)]; if (d.m === 'm1') return [f(y, m - 1), f(y, m)]; if (d.m === 'm3') return [f(y, m - 2), f(y, m + 1)]; if (d.m === 'y0') return [y + '-01-01', (y + 1) + '-01-01'];
    if (d.m === 'rg') { var e = new Date(d.t + 'T00:00'); e.setDate(e.getDate() + 1); return [d.f, e.getFullYear() + '-' + p2(e.getMonth() + 1) + '-' + p2(e.getDate())]; }
    return ['0000', '9999'];
  }
  function shortD(s) { var D = new Date(s + 'T00:00'); return D.getDate() + ' ' + MS[D.getMonth()] + ' ' + D.getFullYear(); }
  function drLabel(d) { if (!d) return MON[G.m] + ' ' + G.y; if (d.m !== 'rg') return DQ.filter(function (q) { return q[0] === d.m; })[0][1]; return shortD(d.f) + ' \u2013 ' + shortD(d.t); }
  function matchQ(x, q) {
    if (!q) return true; q = q.toLowerCase(); var v = K.vw(x);
    return [v.title, v.cat, x.Toko, x.Barang, x.Lokasi, x.Catatan, x.Tag, x.Pihak, x.Dompet, x.DompetTujuan, x.Kategori, x.SubKategori].join(' ').toLowerCase().indexOf(q) >= 0;
  }
  function typeOk(x) {
    var k = K.kind(x);
    if (G.type === 'all') return true; if (G.type === 'out') return k === 'out'; if (G.type === 'in') return k === 'in'; if (G.type === 'trf') return k === 'trf'; if (G.type === 'debt') return k === 'ut' || k === 'piu'; return true;
  }
  function rows(noType) {
    var k = ymKey(), L = [], R0 = G.dr ? drRange(G.dr) : null;
    Object.keys(S.tx).forEach(function (id) {
      var x = S.tx[id]; if (R0 ? (x.Waktu < R0[0] || x.Waktu >= R0[1]) : x.Waktu.substr(0, 7) !== k) return;
      if (x.Status !== 'Aktif' && !G.vd) return;
      if (S.owner !== 'Semua' && x.PemilikDompet !== S.owner) return;
      if (!noType && !typeOk(x)) return;
      if (G.own !== 'all' && (x.DicatatOleh || '') !== G.own) return;
      if (G.cats.length && G.cats.indexOf(x.Kategori) < 0) return;
      if (G.subs.length && G.subs.indexOf(x.SubKategori) < 0) return;
      if (G.accs.length && G.accs.indexOf(x.Dompet) < 0 && G.accs.indexOf(x.DompetTujuan) < 0) return;
      if (G.pihak.length && G.pihak.indexOf(x.Pihak) < 0) return;
      if (G.tags.length) { var tg = String(x.Tag || '').split(/[\s,]+/).map(function (t) { return t.replace(/^#/, ''); }); if (!G.tags.some(function (t) { return tg.indexOf(t) >= 0; })) return; }
      if (!matchQ(x, G.q)) return; L.push(x);
    });
    return L.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : a.Waktu > b.Waktu ? -1 : 0; });
  }
  function nfilter() { return (G.dr ? 1 : 0) + (G.own !== 'all' ? 1 : 0) + G.cats.length + G.subs.length + G.accs.length + G.pihak.length + G.tags.length + (G.vd ? 1 : 0); }
  function clearF() { G.dr = null; G.own = 'all'; G.cats = []; G.subs = []; G.accs = []; G.pihak = []; G.tags = []; G.vd = false; }

  /* Masuk dan Keluar: pinjaman dan pelunasan ikut dihitung, tapi dipisah di catatan kecil */
  function totals(L) {
    var t = {inc: 0, loanIn: 0, repIn: 0, exp: 0, repOut: 0, loanOut: 0};
    L.forEach(function (x) {
      if (x.Status !== 'Aktif') return; var j = x.Jenis, sj = x.SubJenis || '', n = +x.Jumlah || 0;
      if (j === 'Income') t.inc += n; else if (j === 'Expense') t.exp += n;
      else if (j === 'Transfer') { if (+x.BiayaAdmin) t.exp += +x.BiayaAdmin; }
      else if (j === 'Utang/Piutang') { if (sj === 'Pinjam') t.loanIn += n; else if (sj === 'Terima pelunasan') t.repIn += n; else if (sj === 'Bayar utang') t.repOut += n; else if (sj === 'Beri pinjaman') t.loanOut += n; }
    });
    t.i = t.inc + t.loanIn + t.repIn; t.o = t.exp + t.repOut + t.loanOut; return t;
  }
  function amt(n) { return hide() ? '' : ' ' + rp(n).replace(' ', '\u00a0'); }
  function noteIn(t) { var a = []; if (t.loanIn) a.push('pinjaman' + amt(t.loanIn)); if (t.repIn) a.push('pelunasan piutang' + amt(t.repIn)); return a.length ? 'termasuk ' + a.join(', ') : ''; }
  function noteOut(t) { var a = []; if (t.repOut) a.push('bayar utang' + amt(t.repOut)); if (t.loanOut) a.push('pinjaman diberikan' + amt(t.loanOut)); return a.length ? 'termasuk ' + a.join(', ') : ''; }
  function fdate(d) { var D = new Date(d + 'T00:00'), t = C.todayLocal(), y = X.C2 ? X.C2.addDays(t, -1) : ''; return d === t ? 'Hari ini' : d === y ? 'Kemarin' : DAYN[D.getDay()] + ', ' + D.getDate() + ' ' + MS[D.getMonth()]; }

  /* ---------- tampilan ---------- */
  var IX = {
    sr: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    fl: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    ch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    cr: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    cl: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    sh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6a1 1 0 001 1h12a1 1 0 001-1v-6"/></svg>',
    dn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>'
  };
  var TYP = [['all', 'Semua'], ['out', 'Pengeluaran'], ['in', 'Pemasukan'], ['trf', 'Transfer'], ['debt', 'Utang piutang']];
  var LOANL = {'Pinjam': 'Utang baru', 'Bayar utang': 'Bayar utang', 'Beri pinjaman': 'Piutang baru', 'Terima pelunasan': 'Terima pelunasan'};

  function sumHTML(L) {
    var L0 = rows(true), t = totals(L0), n = t.i - t.o, a = noteIn(t), b = noteOut(t), emp = !L0.length;
    var nav = G.dr
      ? '<div class="g3-mn"><button class="g3-ib" data-g3="flt" aria-label="Ubah rentang waktu">' + IX.cl + '</button><button class="g3-ml" data-g3="flt">' + esc(drLabel(G.dr)) + '</button><button class="g3-ib" data-g3="drx" aria-label="Kembali ke per bulan">' + IX.x + '</button></div>'
      : '<div class="g3-mn"><button class="g3-ib" data-g3="prev" aria-label="Bulan sebelumnya">' + IX.ch + '</button><button class="g3-ml" data-g3="mpick" aria-label="Pilih bulan">' + esc(MON[G.m] + ' ' + G.y) + IX.dn + '</button><button class="g3-ib" data-g3="next" aria-label="Bulan berikutnya"' + (curM() ? ' disabled' : '') + '>' + IX.cr + '</button></div>';
    var ph = X.g1foto ? '<img class="g3-pi0" src="' + esc(X.g1foto()) + '" alt=""><div class="g3-ov"></div>' : '';
    return '<div class="g3-c g3-sum' + (ph ? ' g3-hasph' : '') + '">' + ph + '<div class="g3-sx">' + nav + '<button class="g3-two" data-g3="brk" aria-label="Lihat rincian masuk dan keluar">' +
      '<span class="g3-col"><small>Masuk</small><b class="g3-in">' + (emp ? rp(0) : rp(t.i)) + '</b><em>' + esc(a) + '</em></span>' +
      '<span class="g3-col"><small>Keluar</small><b class="g3-out">' + (emp ? rp(0) : rp(t.o)) + '</b><em>' + esc(b) + '</em></span></button>' +
      '<div class="g3-sel"><span>Selisih kas</span><b class="' + (n > 0 ? 'g3-in' : n < 0 ? 'g3-out' : '') + '">' + (n > 0 ? '+' : n < 0 ? '\u2212' : '') + rp(n) + '</b></div></div></div>';
  }
  function qkHTML() {
    var o = fopts(), q = (G.q || '').toLowerCase().trim(), h = '';
    if (q.length >= 2) {
      var m = [];
      o.cats.forEach(function (v) { if (dn(v).toLowerCase().indexOf(q) >= 0 && G.cats.indexOf(v) < 0) m.push(['cats', v, dn(v), 'kategori']); });
      o.subs.forEach(function (s2) { if (dn(s2.v).toLowerCase().indexOf(q) >= 0 && G.subs.indexOf(s2.v) < 0) m.push(['subs', s2.v, dn(s2.v), 'subkategori']); });
      o.accs.forEach(function (v) { if (v.toLowerCase().indexOf(q) >= 0 && G.accs.indexOf(v) < 0) m.push(['accs', v, v, 'akun']); });
      o.pihak.forEach(function (v) { if (v.toLowerCase().indexOf(q) >= 0 && G.pihak.indexOf(v) < 0) m.push(['pihak', v, v, 'orang']); });
      return m.slice(0, 5).map(function (r) { return '<button class="g3-qc sg" data-g3="sg" data-k="' + r[0] + '" data-v="' + esc(r[1]) + '">Filter ' + esc(r[2]) + '<small>' + r[3] + '</small></button>'; }).join('');
    }
    o.accs.slice(0, 2).forEach(function (v) { h += '<button class="g3-qc' + (G.accs.indexOf(v) >= 0 ? ' on' : '') + '" data-g3="qk" data-k="accs" data-v="' + esc(v) + '" aria-pressed="' + (G.accs.indexOf(v) >= 0) + '">' + esc(v) + '</button>'; });
    o.cats.slice(0, 3).forEach(function (v) { h += '<button class="g3-qc' + (G.cats.indexOf(v) >= 0 ? ' on' : '') + '" data-g3="qk" data-k="cats" data-v="' + esc(v) + '" aria-pressed="' + (G.cats.indexOf(v) >= 0) + '">' + esc(dn(v)) + '</button>'; });
    return h;
  }
  function chipsHTML() {
    return TYP.map(function (t) { return '<button class="g3-ty' + (G.type === t[0] ? ' on' : '') + '" data-g3="type" data-v="' + t[0] + '" aria-pressed="' + (G.type === t[0]) + '">' + t[1] + '</button>'; }).join('');
  }
  function activeHTML() {
    var h = '';
    if (G.dr) h += '<button class="g3-af" data-g3="drx">' + esc(drLabel(G.dr)) + IX.x + '</button>';
    if (G.own !== 'all') h += '<button class="g3-af" data-g3="frm" data-k="own" data-v="">Dicatat ' + esc(G.own) + IX.x + '</button>';
    ['accs', 'cats', 'subs', 'pihak', 'tags'].forEach(function (k) { G[k].forEach(function (v) { h += '<button class="g3-af" data-g3="frm" data-k="' + k + '" data-v="' + esc(v) + '">' + esc(k === 'tags' ? '#' + v : (k === 'cats' || k === 'subs') ? dn(v) : v) + IX.x + '</button>'; }); });
    if (G.vd) h += '<button class="g3-af" data-g3="frm" data-k="vd" data-v="">Termasuk dibatalkan' + IX.x + '</button>';
    return h ? h + '<button class="g3-af clr" data-g3="clr">Hapus semua</button>' : '';
  }
  function rowHTML(x) {
    var v = K.vw(x), k = K.kind(x), sj = x.SubJenis || '', sg = v.sign > 0 ? 'in' : v.sign < 0 ? 'out' : 'tf', title, sub;
    if (x.Jenis === 'Utang/Piutang') { title = x.Pihak || v.title; sub = [LOANL[sj] || sj, x.Dompet].filter(Boolean).join(' \u00b7 '); }
    else if (x.Jenis === 'Transfer') { title = (x.Dompet || '') + ' ke ' + (x.DompetTujuan || ''); sub = 'Transfer' + (+x.BiayaAdmin ? ' \u00b7 biaya admin ' + rp(+x.BiayaAdmin) : ''); }
    else if (x.Jenis === 'Income') { title = x.Toko ? x.Toko : v.title; sub = [v.cat !== title ? v.cat : '', x.Dompet].filter(Boolean).join(' \u00b7 '); }
    else { title = v.title; sub = [v.cat && v.cat !== v.title ? v.cat : '', x.Dompet].filter(Boolean).join(' \u00b7 '); }
    var off = x.Status !== 'Aktif';
    return '<button class="g3-r' + (off ? ' off' : '') + '" data-g3="open" data-id="' + esc(x.ID) + '"><span class="g3-ic ' + sg + '">' + (x.Jenis === 'Utang/Piutang' ? K.TI.piu || K.TI.ut || v.ico : x.Jenis === 'Transfer' ? K.TI.trf || v.ico : v.ico) + '</span>' +
      '<span class="g3-tx"><b>' + esc(title) + '</b><small>' + esc(sub) + (off ? ' \u00b7 dibatalkan' : '') + (x._pending ? ' \u00b7 menunggu sinkron' : '') + '</small></span>' +
      '<span class="g3-am"><b class="' + sg + '">' + (x.Jenis === 'Transfer' ? rp(x.Jumlah) : sgn(x.Jumlah, v.sign)) + '</b><small>' + esc(x.Waktu.substr(11, 5)) + '</small></span></button>';
  }
  function listHTML(L) {
    if (!L.length) {
      var f = G.q || nfilter() || G.type !== 'all';
      return '<div class="g3-c g3-em"><b>' + (f ? 'Tidak ada yang cocok' : 'Belum ada transaksi di ' + MON[G.m]) + '</b><small>' + (f ? 'Coba ubah kata kunci, jenis, atau filter.' : 'Mulai catat, atau lihat bulan sebelumnya.') + '</small><div class="g3-eb">' + (f ? '<button class="g3-bt" data-g3="clr0">Hapus pencarian dan filter</button>' : '<button class="g3-bt" data-g3="prev">Lihat ' + MON[(G.m + 11) % 12] + '</button><button class="g3-bt p" data-g3="catat">Catat sekarang</button>') + '</div></div>';
    }
    var h = '', i = 0;
    while (i < L.length) {
      var d = L[i].Waktu.substr(0, 10), grp = []; while (i < L.length && L[i].Waktu.substr(0, 10) === d) grp.push(L[i++]);
      var t = totals(grp), n = t.i - t.o;
      h += '<section class="g3-dg" data-d="' + d + '"><header><span>' + esc(fdate(d)) + '</span>' + (grp.some(function (x) { return x.Status === 'Aktif'; }) ? '<span class="' + (n > 0 ? 'g3-in' : n < 0 ? 'g3-out' : '') + '">' + (n > 0 ? '+' : n < 0 ? '\u2212' : '') + rp(n) + '</span>' : '') + '</header><div class="g3-c g3-rs">' + grp.map(rowHTML).join('') + '</div></section>';
    }
    return h;
  }
  function view() {
    if (T0.pihak && T0.pihak.length) { G.pihak = T0.pihak.slice(); T0.pihak = []; G.type = 'all'; }
    T0.types = []; T0.q = ''; T0.so = false;
    var L = rows();
    return '<div class="g3" id="g3" data-user="' + (isM() ? 'manjiro' : 'mukijo') + '"><div id="g3-sum">' + sumHTML(L) + '</div>' +
      '<div class="g3-sr"><label class="g3-sb">' + IX.sr + '<input id="g3-q" type="search" inputmode="search" enterkeyhint="search" placeholder="Cari toko, barang, orang, catatan" autocomplete="off" value="' + esc(G.q) + '" aria-label="Cari transaksi"><button class="g3-qx" data-g3="qx" aria-label="Hapus pencarian"' + (G.q ? '' : ' hidden') + '>' + IX.x + '</button></label>' +
      '<button class="g3-fb' + (nfilter() ? ' on' : '') + '" data-g3="flt" aria-label="Filter">' + IX.fl + (nfilter() ? '<i>' + nfilter() + '</i>' : '') + '</button></div>' +
      '<div class="g3-tys" id="g3-ty" role="group" aria-label="Jenis transaksi">' + chipsHTML() + '</div><div class="g3-qks" id="g3-qk" aria-label="Pintasan filter">' + qkHTML() + '</div><div class="g3-acs" id="g3-ac">' + activeHTML() + '</div><div id="g3-ls">' + listHTML(L) + '</div></div>';
  }
  function title() {
    return '<div class="t5h g3h"><h1 class="m-pt">Transaksi</h1><div class="t5i"><button class="g3-ib" data-g3="shl" aria-label="Bagikan daftar">' + IX.sh + '</button><button class="g3-ib" data-g3="cal" aria-label="Kalender">' + IX.cl + '</button></div></div>';
  }
  function paint() {
    var L = rows(), s = document.getElementById('g3-sum'); if (!s) return;
    s.innerHTML = sumHTML(L); document.getElementById('g3-ty').innerHTML = chipsHTML(); document.getElementById('g3-ac').innerHTML = activeHTML(); document.getElementById('g3-qk').innerHTML = qkHTML(); document.getElementById('g3-ls').innerHTML = listHTML(L);
    var fb = document.querySelector('.g3-fb'); var fc = document.getElementById('g3-fcnt'); if (fc) fc.textContent = L.length + ' transaksi';
    var fp = document.getElementById('g3-fap'); if (fp) fp.textContent = fapply(L.length);
    if (fb) { var n = nfilter(); fb.classList.toggle('on', !!n); fb.innerHTML = IX.fl + (n ? '<i>' + n + '</i>' : ''); }
    var qx = document.querySelector('.g3-qx'); if (qx) qx.hidden = !G.q;
  }

  /* ---------- lapisan (sheet) ---------- */
  var OV = null;
  function ovl() {
    if (OV && document.body.contains(OV)) return OV;
    OV = document.createElement('div'); OV.id = 'g3o'; OV.innerHTML = '<div class="g3-sc" data-g3="shx"></div><div class="g3-sh" role="dialog" aria-modal="true"><div class="g3-gr"></div><div class="g3-sb2" id="g3-body"></div></div><div class="g3-ts" id="g3-ts" role="status"></div>';
    document.body.appendChild(OV); OV.addEventListener('click', onClick); OV.addEventListener('input', onInput); OV.addEventListener('change', onInput); return OV;
  }
  function openSheet(name, html) {
    var o = ovl(); o.dataset.user = isM() ? 'manjiro' : 'mukijo'; G.sheet = name; G.peek = false; o.classList.remove('peek'); document.getElementById('g3-body').innerHTML = html;
    o.classList.add('on'); document.getElementById('g3-body').scrollTop = 0; if (X.m4away) X.m4away();
  }
  function closeSheet() { if (!OV) return; OV.classList.remove('on', 'peek'); G.sheet = null; G.peek = false; G.conf = false; if (X.m4away) X.m4away(); }
  function setPeek(on) { G.peek = !!on; if (OV) OV.classList.toggle('peek', !!on); }
  function toast(t) { var e = ovl().querySelector('#g3-ts'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 2400); }
  function body(h) { var b = document.getElementById('g3-body'); if (b) { var st = b.scrollTop; b.innerHTML = h; b.scrollTop = st; } }

  /* rincian masuk dan keluar */
  function brkHTML() {
    var t = totals(rows(true)), n = t.i - t.o;
    function r(l, v, c) { return v ? '<div class="g3-kv"><span>' + l + '</span><b' + (c ? ' class="' + c + '"' : '') + '>' + rp(v) + '</b></div>' : ''; }
    return '<h3>Rincian ' + esc(drLabel(G.dr)) + '</h3><p class="g3-hint">Pinjaman dan pelunasan ikut dihitung sebagai uang masuk atau keluar, tapi dipisah di sini.</p>' +
      '<div class="g3-bx"><div class="g3-bh"><span>Masuk</span><b class="g3-in">' + rp(t.i) + '</b></div>' + r('Pemasukan', t.inc) + r('Pinjaman diterima', t.loanIn) + r('Pelunasan piutang diterima', t.repIn) + (t.i ? '' : '<div class="g3-kv"><span>Belum ada uang masuk</span></div>') + '</div>' +
      '<div class="g3-bx"><div class="g3-bh"><span>Keluar</span><b class="g3-out">' + rp(t.o) + '</b></div>' + r('Pengeluaran', t.exp) + r('Bayar utang', t.repOut) + r('Pinjaman diberikan', t.loanOut) + (t.o ? '' : '<div class="g3-kv"><span>Belum ada uang keluar</span></div>') + '</div>' +
      '<div class="g3-bx"><div class="g3-bh"><span>Selisih kas</span><b class="' + (n > 0 ? 'g3-in' : n < 0 ? 'g3-out' : '') + '">' + (n > 0 ? '+' : n < 0 ? '\u2212' : '') + rp(n) + '</b></div></div>' +
      '<button class="g3-bt wide" data-g3="shx">Tutup</button>';
  }

  /* filter */
  function fopts() {
    var cs = {}, ac = {}, ph = {}, tg = {}, sb = {};
    Object.keys(S.tx).forEach(function (k) {
      var x = S.tx[k]; if (x.Status !== 'Aktif') return;
      if (x.Kategori && (x.Jenis === 'Expense' || x.Jenis === 'Income')) { cs[x.Kategori] = (cs[x.Kategori] || 0) + 1; if (x.SubKategori && x.SubKategori !== x.Kategori) { var kk = x.Kategori + '\u0001' + x.SubKategori; sb[kk] = (sb[kk] || 0) + 1; } }
      if (x.Dompet) ac[x.Dompet] = (ac[x.Dompet] || 0) + 1; if (x.DompetTujuan) ac[x.DompetTujuan] = (ac[x.DompetTujuan] || 0) + 1;
      if (x.Pihak && x.Jenis === 'Utang/Piutang') ph[x.Pihak] = (ph[x.Pihak] || 0) + 1;
      String(x.Tag || '').split(/[\s,]+/).forEach(function (t) { t = t.replace(/^#/, ''); if (t) tg[t] = (tg[t] || 0) + 1; });
    });
    try { (S.M.dompetAktif || []).forEach(function (d) { if (ac[d.Nama] == null) ac[d.Nama] = 0; }); } catch (e) {}
    function top(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a] || (a < b ? -1 : 1); }); }
    var subs = top(sb).map(function (kk) { var q = kk.split('\u0001'); return {p: q[0], v: q[1], n: sb[kk]}; });
    return {cats: top(cs), accs: top(ac), pihak: top(ph), tags: top(tg), subs: subs, cn: {cats: cs, accs: ac, pihak: ph, tags: tg}};
  }
  function chip(k, v, lab) { var on = G[k].indexOf(v) >= 0; return '<button class="g3-fc' + (on ? ' on' : '') + '" data-g3="ftg" data-k="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + on + '">' + esc(lab == null ? v : lab) + '</button>'; }
  function selNames(k) { var a = k === 'cats' ? G.cats.concat(G.subs) : G[k]; return a.map(function (v) { return k === 'cats' ? dn(v) : v; }); }
  function frow(k, lab) {
    var n = selNames(k), sm = !n.length ? 'Semua' : n.length <= 2 ? n.join(', ') : n.slice(0, 2).join(', ') + ' +' + (n.length - 2);
    return '<button class="g3-fr' + (n.length ? ' on' : '') + '" data-g3="pk" data-v="' + k + '"><span>' + lab + '</span><em>' + esc(sm) + '</em>' + IX.cr + '</button>';
  }
  var PKT = {accs: 'Akun', cats: 'Kategori', pihak: 'Orang'};
  function pitem(it) { var on = G[it.k].indexOf(it.v) >= 0; return '<button class="g3-pi' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" data-g3="ftg" data-k="' + it.k + '" data-v="' + esc(it.v) + '"><i></i><span>' + esc(it.l) + '</span><small>' + it.n + '</small></button>'; }
  function plist() {
    var k = G.pick, o = fopts(), q = (G.pq || '').toLowerCase().trim();
    var items = o[k].map(function (v) { return {k: k, v: v, l: k === 'cats' ? dn(v) : v, n: o.cn[k][v]}; });
    if (k === 'cats' && q) items = items.concat(o.subs.map(function (s2) { return {k: 'subs', v: s2.v, l: dn(s2.p) + ' \u203a ' + dn(s2.v), n: s2.n}; }));
    if (q) items = items.filter(function (it) { return it.l.toLowerCase().indexOf(q) >= 0; });
    if (!items.length) return '<p class="g3-hint">Tidak ditemukan.</p>';
    var h = '';
    if (!q && o[k].length > 7) { h += '<h4>Paling sering dipakai</h4><div class="g3-pls">' + items.slice(0, 5).map(pitem).join('') + '</div><h4>Semua</h4>'; }
    var all = items.slice().sort(function (a, b) { return a.l < b.l ? -1 : 1; });
    return h + '<div class="g3-pls">' + all.map(pitem).join('') + '</div>';
  }
  function pkHTML() {
    var n = selNames(G.pick).length;
    return '<div class="g3-ph"><button class="g3-ib" data-g3="pkx" aria-label="Kembali ke filter">' + IX.ch + '</button><h3>' + PKT[G.pick] + '</h3>' + (n ? '<button class="g3-lk" data-g3="pkc">Kosongkan</button>' : '<span></span>') + '</div>' +
      '<label class="g3-sb g3-psb">' + IX.sr + '<input id="g3-pq" type="search" placeholder="Cari ' + PKT[G.pick].toLowerCase() + (G.pick === 'cats' ? ' atau subkategori' : '') + '" autocomplete="off" value="' + esc(G.pq) + '" aria-label="Cari"></label>' +
      '<div id="g3-pl">' + plist() + '</div><div class="g3-fa"><button class="g3-bt p wide" data-g3="pkx">Selesai</button></div>';
  }
  function fHTML() {
    var o = fopts(), cnt = rows().length, wk = G.dr ? G.dr.m : 'mo';
    var wchips = '<button class="g3-fc' + (wk === 'mo' ? ' on' : '') + '" data-g3="dr" data-v="mo" aria-pressed="' + (wk === 'mo') + '">Per bulan</button>' + DQ.map(function (q) { return '<button class="g3-fc' + (wk === q[0] ? ' on' : '') + '" data-g3="dr" data-v="' + q[0] + '" aria-pressed="' + (wk === q[0]) + '">' + q[1] + '</button>'; }).join('') +
      '<button class="g3-fc' + (wk === 'rg' ? ' on' : '') + '" data-g3="drg" aria-pressed="' + (wk === 'rg') + '">Pilih tanggal</button>';
    var rg = G.fdr ? '<div class="g3-rg"><label>Dari<input type="date" id="g3-df" value="' + esc(G.fdr.f) + '" max="' + now0 + '"></label><label>Sampai<input type="date" id="g3-dt" value="' + esc(G.fdr.t) + '" max="' + now0 + '"></label></div>' : '';
    var h = '<div class="g3-fh"><h3>Filter<small id="g3-fcnt">' + cnt + ' transaksi</small></h3><button class="g3-lk" data-g3="clr"' + (nfilter() ? '' : ' disabled') + '>Hapus semua</button></div>' +
      '<div class="g3-fg"><h4>Waktu</h4><div class="g3-fcs">' + wchips + '</div>' + rg + '</div>' +
      '<div class="g3-frs">' + frow('accs', 'Akun') + frow('cats', 'Kategori') + frow('pihak', 'Orang') + '</div>';
    h += '<details class="g3-more"' + (G.own !== 'all' || G.tags.length || G.vd ? ' open' : '') + '><summary>Lainnya</summary>' +
      '<h4>Dicatat oleh</h4><div class="g3-fcs"><button class="g3-fc' + (G.own === 'all' ? ' on' : '') + '" data-g3="own" data-v="all" aria-pressed="' + (G.own === 'all') + '">Semua</button>' + users().map(function (u) { return '<button class="g3-fc' + (G.own === u ? ' on' : '') + '" data-g3="own" data-v="' + esc(u) + '" aria-pressed="' + (G.own === u) + '">' + esc(u) + '</button>'; }).join('') + '</div>' +
      (o.tags.length ? '<h4>Tag</h4><div class="g3-fcs">' + o.tags.map(function (v) { return chip('tags', v, '#' + v); }).join('') + '</div>' : '') +
      '<h4>Status</h4><div class="g3-fcs"><button class="g3-fc' + (G.vd ? ' on' : '') + '" data-g3="vd" aria-pressed="' + G.vd + '">Tampilkan yang dibatalkan</button></div></details>' +
      '<div class="g3-fa g3-far"><button class="g3-bt p" data-g3="shx" id="g3-fap">' + fapply(cnt) + '</button><button class="g3-bt g3-dwn" data-g3="peek" aria-label="Turunkan filter sementara untuk melihat daftar">' + IX.dn + '</button></div>';
    return h;
  }
  function fapply(n) { return n === 0 ? 'Tidak ada transaksi' : 'Tampilkan ' + n + ' transaksi'; }
  function fupd() { body(G.pick ? pkHTML() : fHTML()); paint(); }

  /* kalender */
  function calHTML() {
    var first = new Date(G.y, G.m, 1), nd = new Date(G.y, G.m + 1, 0).getDate(), off = (first.getDay() + 6) % 7, by = {}, td = C.todayLocal();
    rows(true).filter(function (x) { return x.Status === 'Aktif'; }).forEach(function (x) { var k = +x.Waktu.substr(8, 2), s = K.vw(x).sign, e = by[k] || (by[k] = {i: 0, o: 0, n: 0}); e.n++; if (s > 0) e.i++; else if (s < 0) e.o++; });
    var c = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (d) { return '<b class="g3-cw">' + d + '</b>'; }).join(''), i;
    for (i = 0; i < off; i++) c += '<span></span>';
    for (i = 1; i <= nd; i++) { var e = by[i], ds = ymKey() + '-' + p2(i), fut = ds > td; c += '<button class="g3-cd' + (e ? ' has' : '') + (ds === td ? ' now' : '') + '" ' + (e ? 'data-g3="calgo" data-v="' + ds + '" aria-label="' + i + ' ' + MON[G.m] + ', ' + e.n + ' transaksi"' : 'disabled aria-hidden="true"') + '>' + i + '<span>' + (e && e.o ? '<i class="o"></i>' : '') + (e && e.i ? '<i class="n"></i>' : '') + '</span></button>'; }
    return '<h3>' + MON[G.m] + ' ' + G.y + '</h3><p class="g3-hint"><i class="o"></i> keluar <i class="n"></i> masuk. Ketuk tanggal untuk lompat ke sana.</p><div class="g3-cg">' + c + '</div>';
  }
  function mpickHTML() {
    var cm = +now0.substr(5, 2) - 1, cy = +now0.substr(0, 4);
    return '<div class="g3-yr"><button class="g3-ib" data-g3="yp" aria-label="Tahun sebelumnya">' + IX.ch + '</button><h3>' + G.y + '</h3><button class="g3-ib" data-g3="yn" aria-label="Tahun berikutnya"' + (G.y >= cy ? ' disabled' : '') + '>' + IX.cr + '</button></div><div class="g3-mg">' +
      MON.map(function (m, i) { var dis = G.y > cy || (G.y === cy && i > cm); return '<button class="g3-fc' + (i === G.m ? ' on' : '') + '" ' + (dis ? 'disabled' : '') + ' data-g3="mset" data-v="' + i + '">' + m.slice(0, 3) + '</button>'; }).join('') + '</div>';
  }

  /* rincian satu transaksi */
  function detailHTML(id) {
    var x = S.tx[id]; if (!x) return '';
    var v = K.vw(x), ns = X.notaSpec(x), j = x.Jenis, sj = x.SubJenis || '', act = x.Status === 'Aktif' && !x._pendingBatal, blocked = false, loan = '';
    var kindL = j === 'Utang/Piutang' ? (LOANL[sj] || sj) : j === 'Expense' ? 'Pengeluaran' : j === 'Income' ? 'Pemasukan' : j === 'Transfer' ? 'Transfer' : 'Saldo awal';
    var ttl = j === 'Utang/Piutang' ? (x.Pihak || v.title) : j === 'Transfer' ? (x.Dompet + ' ke ' + x.DompetTujuan) : v.title;
    var sg = v.sign > 0 ? 'in' : v.sign < 0 ? 'out' : 'tf';
    if (C.loanKind && C.loanKind(x)) {
      var reps = Object.keys(S.tx).map(function (k) { return S.tx[k]; }).filter(function (r) { return r.Referensi === x.ID && r.Status === 'Aktif' && C.isRepay(r); }).sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; });
      blocked = reps.length > 0; var left = +x.Jumlah - reps.reduce(function (a, r) { return a + (+r.Jumlah); }, 0);
      loan = '<div class="g3-bx"><div class="g3-bh"><span>Sisa</span><b>' + rp(left) + '</b></div>' + (reps.length ? reps.map(function (r) { return '<div class="g3-kv"><span>Dibayar ' + esc(C.fmtTgl(r.Waktu.substr(0, 10))) + '</span><b>' + rp(+r.Jumlah) + '</b></div>'; }).join('') : '<div class="g3-kv"><span>Belum ada pelunasan</span></div>') + '</div>';
    }
    var kv = ns.rows.filter(function (r) { return r[0] !== 'Kode'; }).map(function (r) { return '<div class="g3-kv"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('');
    var lines = []; try { lines = C.deriveLines(x, S.M, j === 'Transfer' && !S.tx[x.ID + '-F']); } catch (e) {}
    var acc = '<details class="g3-jr"><summary>Detail akuntansi</summary>' + (lines.length ? '<div class="g3-bx">' + lines.map(function (l) { var nm = dn(S.M.akun[l.kode] ? S.M.akun[l.kode].Nama : l.kode); return '<div class="g3-kv"><span>' + esc(nm) + (l.debit ? '' : ' (kredit)') + '</span><b>' + rp(l.debit || l.kredit) + '</b></div>'; }).join('') + '</div>' : '') +
      '<div class="g3-bx">' + [['Pemilik akun', x.PemilikDompet], ['Mengoreksi', x.Mengoreksi]].filter(function (r) { return r[1]; }).map(function (r) { return '<div class="g3-kv"><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div></details>';
    var can = j !== 'Saldo awal' && act && !blocked;
    return '<div class="g3-dh"><small>' + esc(kindL) + (x.Status !== 'Aktif' ? ' \u00b7 dibatalkan' : '') + (x._pending ? ' \u00b7 menunggu sinkron' : '') + '</small><h3>' + esc(ttl) + '</h3><b class="g3-big ' + sg + '">' + (j === 'Transfer' ? rp(x.Jumlah) : sgn(x.Jumlah, v.sign)) + '</b></div>' +
      '<div class="g3-bx">' + kv + '</div>' + loan + (blocked && act ? '<p class="g3-note">Pinjaman ini sudah punya pelunasan. Batalkan pelunasannya dulu.</p>' : '') + acc +
      '<p class="g3-by">Dicatat oleh ' + esc(v.who) + ' \u00b7 ' + esc(x.ID) + '</p>' +
      (j !== 'Saldo awal' ? '<div class="g3-ac3">' + (can ? '<button class="g3-bt p" data-g3="edit" data-id="' + esc(id) + '">Ubah</button>' : '') + '<button class="g3-bt" data-g3="dup" data-id="' + esc(id) + '">Duplikat</button><button class="g3-bt" data-g3="share" data-id="' + esc(id) + '">Bagikan</button></div>' : '') +
      (can ? (G.conf ? '<div class="g3-cf" role="alertdialog"><p><b>Batalkan transaksi ini?</b> Saldo akun dikembalikan dan transaksi tetap tercatat sebagai dibatalkan.</p><div><button class="g3-bt" data-g3="cfx">Kembali</button><button class="g3-bt d" data-g3="void" data-id="' + esc(id) + '">Ya, batalkan</button></div></div>' : '<button class="g3-dz" data-g3="cf" data-id="' + esc(id) + '">Batalkan transaksi</button>') : '') +
      '<button class="g3-bt wide g3-cl" data-g3="shx">Tutup</button>';
  }
  var curId = null;
  function openDetail(id) { if (!S.tx[id]) return; curId = id; G.conf = false; openSheet('detail', detailHTML(id)); }

  /* ---------- aksi ---------- */
  function go(d) { if (G.dr) return; var m = G.m + d, y = G.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } if (y > +now0.substr(0, 4) || (y === +now0.substr(0, 4) && m > +now0.substr(5, 2) - 1)) return; G.m = m; G.y = y; paint(); }
  function shareList() {
    var h = document.getElementById('t5h'), sr = h && h.shadowRoot; if (!sr) { toast('Berbagi daftar belum tersedia di tampilan ini'); return; }
    var save = {y: T0.y, m: T0.m, dr: T0.dr, types: T0.types, q: T0.q, own: T0.own, cats: T0.cats, accs: T0.accs, tags: T0.tags, pihak: T0.pihak, vd: T0.vd, subs: T0.subs};
    T0.y = G.y; T0.m = G.m; T0.dr = G.dr; T0.types = G.type === 'all' ? [] : G.type === 'debt' ? ['ut', 'piu'] : [G.type]; T0.q = G.q; T0.own = G.own; T0.cats = G.cats.slice(); T0.accs = G.accs.slice(); T0.tags = G.tags.slice(); T0.pihak = G.pihak.slice(); T0.vd = G.vd; T0.subs = [];
    var b = document.createElement('button'); b.dataset.t5 = 'shl'; sr.appendChild(b); b.click(); b.remove();
    setTimeout(function () { for (var k in save) T0[k] = save[k]; }, 400);
  }
  function onInput(e) {
    var t = e.target; if (!t || !t.id) return;
    if (t.id === 'g3-pq') { if (!G.pick || e.type !== 'input') return; G.pq = t.value; var pl = document.getElementById('g3-pl'); if (pl) pl.innerHTML = plist(); return; }
    if (t.id === 'g3-df' || t.id === 'g3-dt') { if (!G.fdr) return; if (t.id === 'g3-df') G.fdr.f = t.value; else G.fdr.t = t.value; if (G.fdr.f && G.fdr.t) { if (G.fdr.f > G.fdr.t) { var z = G.fdr.f; G.fdr.f = G.fdr.t; G.fdr.t = z; } G.dr = {m: 'rg', f: G.fdr.f, t: G.fdr.t}; var a = document.getElementById('g3-fap'); paint(); if (a) a.textContent = fapply(rows().length); } }
  }
  function onClick(e) {
    if (Date.now() - swallow < 350) return;
    if (G.peek && e.target.closest('.g3-sh')) { var c0 = e.target.closest('[data-g3]'); if (!(c0 && c0.dataset.g3 === 'clr')) { setPeek(false); return; } }
    var el = e.target.closest('[data-g3]'); if (!el || (e.currentTarget === document && !el.closest('#app'))) return; var a = el.dataset.g3, v = el.dataset.v, id = el.dataset.id;
    if (a === 'prev') go(-1); else if (a === 'next') go(1);
    else if (a === 'type') { G.type = v; paint(); }
    else if (a === 'open') openDetail(id);
    else if (a === 'brk') openSheet('brk', brkHTML());
    else if (a === 'flt') { G.pick = null; G.pq = ''; G.fdr = G.dr && G.dr.m === 'rg' ? {f: G.dr.f, t: G.dr.t} : null; openSheet('flt', fHTML()); }
    else if (a === 'cal') openSheet('cal', calHTML());
    else if (a === 'mpick') openSheet('mp', mpickHTML());
    else if (a === 'yp') { G.y--; body(mpickHTML()); } else if (a === 'yn') { G.y++; body(mpickHTML()); }
    else if (a === 'mset') { G.m = +v; G.dr = null; closeSheet(); paint(); }
    else if (a === 'calgo') { closeSheet(); setTimeout(function () { var h = document.querySelector('.g3-dg[data-d="' + v + '"]'); if (h) { h.scrollIntoView({behavior: 'smooth', block: 'start'}); h.classList.add('hl'); setTimeout(function () { h.classList.remove('hl'); }, 1500); } }, 200); }
    else if (a === 'shx') closeSheet();
    else if (a === 'peek') setPeek(true);
    else if (a === 'drx') { G.dr = null; paint(); if (G.sheet === 'flt') fupd(); }
    else if (a === 'dr') { G.dr = v === 'mo' ? null : {m: v}; G.fdr = null; fupd(); }
    else if (a === 'drg') { G.fdr = G.fdr || {f: now0.substr(0, 8) + '01', t: now0}; G.dr = {m: 'rg', f: G.fdr.f, t: G.fdr.t}; fupd(); }
    else if (a === 'pk') { G.pick = v; G.pq = ''; body(pkHTML()); document.getElementById('g3-body').scrollTop = 0; }
    else if (a === 'pkx') { G.pick = null; G.pq = ''; body(fHTML()); paint(); }
    else if (a === 'pkc') { if (G.pick === 'cats') { G.cats = []; G.subs = []; } else G[G.pick] = []; fupd(); }
    else if (a === 'qk') { var qa = G[el.dataset.k], qi = qa.indexOf(v); if (qi >= 0) qa.splice(qi, 1); else qa.push(v); paint(); }
    else if (a === 'sg') { G[el.dataset.k].push(v); G.q = ''; var q3 = document.getElementById('g3-q'); if (q3) q3.value = ''; paint(); }
    else if (a === 'ftg') { var k = el.dataset.k, i = G[k].indexOf(v); if (i >= 0) G[k].splice(i, 1); else G[k].push(v); fupd(); }
    else if (a === 'own') { G.own = v; fupd(); }
    else if (a === 'vd') { G.vd = !G.vd; fupd(); }
    else if (a === 'frm') { var kk = el.dataset.k; if (kk === 'own') G.own = 'all'; else if (kk === 'vd') G.vd = false; else { var j = G[kk].indexOf(v); if (j >= 0) G[kk].splice(j, 1); } paint(); }
    else if (a === 'clr') { clearF(); G.fdr = null; if (G.sheet === 'flt') fupd(); else paint(); }
    else if (a === 'clr0') { clearF(); G.q = ''; G.type = 'all'; var q = document.getElementById('g3-q'); if (q) q.value = ''; paint(); }
    else if (a === 'qx') { G.q = ''; var q2 = document.getElementById('g3-q'); if (q2) { q2.value = ''; q2.focus(); } paint(); }
    else if (a === 'shl') shareList();
    else if (a === 'catat') { if (X.m5c) X.m5c.open({jenis: 'Expense'}); else if (X.setTab) X.setTab('catat'); }
    else if (a === 'edit') { var x = S.tx[id]; closeSheet(); if (x) X.openForm(X.txRowToForm(x), {edit: x.ID}); }
    else if (a === 'dup') { var x2 = S.tx[id]; closeSheet(); if (x2) X.copyTx(x2); }
    else if (a === 'share') { if (X.nota) X.nota.shareTx(id); }
    else if (a === 'cf') { G.conf = true; body(detailHTML(id)); }
    else if (a === 'cfx') { G.conf = false; body(detailHTML(curId)); }
    else if (a === 'void') { closeSheet(); X.cancelTx(id); setTimeout(paint, 300); }
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#app [data-g3]')) onClick(e); });
  document.addEventListener('input', function (e) { var t = e.target; if (t && t.id === 'g3-q') { G.q = t.value; paint(); } });
  var dg = null, swallow = 0;
  document.addEventListener('pointerdown', function (e) {
    var sh = e.target.closest && e.target.closest('.g3-sh'); if (!sh || !G.sheet || e.button) return;
    if (e.target.closest('button,input,label,a,summary,select')) return;
    var r = sh.getBoundingClientRect(); if (!G.peek && e.clientY - r.top > 84) return;
    dg = {y: e.clientY, sh: sh, base: G.peek ? Math.max(0, sh.offsetHeight - 84) : 0, dy: 0, id: e.pointerId};
    sh.style.transition = 'none'; try { sh.setPointerCapture(e.pointerId); } catch (x) {}
  });
  document.addEventListener('pointermove', function (e) {
    if (!dg) return; dg.dy = e.clientY - dg.y; var y = Math.max(0, dg.base + dg.dy); dg.sh.style.transform = 'translateY(' + y + 'px)';
  });
  function dend(e) {
    if (!dg) return; var d = dg; dg = null; d.sh.style.transition = ''; d.sh.style.transform = '';
    if (Math.abs(d.dy) < 6) return;
    swallow = Date.now();
    if (G.peek) { if (d.dy < -40) setPeek(false); else if (d.dy > 70) closeSheet(); }
    else if (d.dy > 70) { if (G.sheet === 'flt') setPeek(true); else closeSheet(); }
  }
  document.addEventListener('pointerup', dend); document.addEventListener('pointercancel', dend);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && G.sheet) closeSheet(); });

  /* ---------- sambungan ke aplikasi ---------- */
  X.m5t.view = view; X.m5t.title = title;
  var h0 = X.m5t.hold; X.m5t.hold = function () { return !!G.sheet || (h0 ? h0() : false); };
  if (X.A) X.A['tx-open'] = function (el) { var id = el && el.dataset && el.dataset.id; if (id) openDetail(id); };
  X.m5t.listHTML = function () { return listHTML(rows()); };
  var ob = X.m4.back; X.m4.back = function () { if (G.peek) { closeSheet(); return true; } if (G.sheet === 'flt' && G.pick) { G.pick = null; G.pq = ''; body(fHTML()); return true; } if (G.sheet) { closeSheet(); return true; } return ob ? ob.apply(this, arguments) : false; };
  X.g3 = {state: G, rows: rows, totals: totals, open: openDetail, paint: paint, rowHTML: rowHTML};
  document.documentElement.setAttribute('data-g3', '1');
  /* tampilan segar bila sudah di tab Transaksi */
  try { if (S.tab === 'transaksi' && X.render) X.render(); } catch (e) {}
})();

/* scroll reveal: kartu Beranda dan grup hari Transaksi muncul halus saat digulir ke layar */
(function () {
  'use strict';
  var SEL = '.g1 .g1-s, .g1 .g1-pl, .g1 .g1-pt, .g3 .g3-dg, .g4 .g4-rv', io = null, q = 0;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) return;
  io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var el = e.target, st = el.getAttribute('data-rv');
      if (st === '1') { /* pengamatan pertama: sudah terlihat tampil langsung, yang di bawah layar disembunyikan dulu */
        if (e.isIntersecting) { el.setAttribute('data-rv', '3'); io.unobserve(el); }
        else { el.classList.add('rv'); el.setAttribute('data-rv', '2'); }
      } else if (st === '2' && e.isIntersecting) { el.classList.add('rv-on'); el.setAttribute('data-rv', '3'); io.unobserve(el); }
    });
  }, {threshold: 0.06, rootMargin: '0px 0px -24px 0px'});
  function scan() {
    q = 0;
    [].forEach.call(document.querySelectorAll(SEL), function (el) {
      if (el.hasAttribute('data-rv')) return;
      el.setAttribute('data-rv', '1'); io.observe(el);
    });
  }
  /* masuk dari login: isi Beranda muncul satu per satu */
  var introAt = 0;
  function stagger() {
    var g = document.querySelector('.g1'); if (!g || g.getAttribute('data-intro')) return false;
    g.setAttribute('data-intro', '1');
    var list = [].filter.call(g.children, function (el) { var r = el.getBoundingClientRect(); return r.height > 0 && r.top < window.innerHeight - 20; });
    list.forEach(function (el) { el.setAttribute('data-rv', '3'); try { io.unobserve(el); } catch (x) {} el.classList.remove('rv', 'rv-on'); el.classList.add('rs'); });
    void g.offsetWidth;
    list.forEach(function (el, i) {
      el.style.setProperty('transition-delay', (260 + i * 110) + 'ms', 'important'); el.classList.add('rs-go');
    });
    setTimeout(function () { list.forEach(function (el) { el.classList.remove('rs', 'rs-go'); el.style.removeProperty('transition-delay'); }); }, 260 + list.length * 110 + 900);
    return true;
  }
  try { var nv = performance.getEntriesByType('navigation')[0]; if (nv && nv.type === 'reload') introAt = Date.now(); } catch (x) {}
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.type === 'attributes' && m.target.id === 'lg' && m.target.classList.contains('out')) { introAt = Date.now(); stagger(); } });
    if (introAt && Date.now() - introAt < 2500) stagger();
    if (!q) q = requestAnimationFrame(scan);
  }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  scan();
})();
