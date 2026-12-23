/* Do it G2: Catat gaya percakapan, mengikuti "Arahan: Gaya Catat Do it". Lapisan tampilan di atas app dasar. */
(function () {
  'use strict';
  var X = window.DoIt;
  if (!X || !X.S || !X.C) { document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { if (window.DoIt && !window.__G2) init(); }, 400); }); } else init();
  function init() {
    if (window.__G2) return; X = window.DoIt;
    var S = X.S, C = X.C, G = null, root = null, phT = 0, phT2 = 0, dkT = 0, undoT = 0, syncT = 0, lastSaved = null, gseq = 0, balCache = null;
    window.__G2 = {open: function () { openG(); }, state: function () { return G; }};
    var OPS = '+\u2212\u00D7\u00F7';
    var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    var DEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 6H9l-6 6 6 6h12z"/><path d="M13 10l4 4M17 10l-4 4"/></svg>';
    var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

    /* ---------- bantu ---------- */
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
    function nf(n) { return Math.round(n).toLocaleString('id-ID'); }
    function rp(n) { return 'Rp ' + nf(n); }
    function hide() { return !!(X.m4 && X.m4.state && X.m4.state.hide); }
    function mk(n) { return hide() ? 'Rp \u2022\u2022\u2022\u2022\u2022\u2022' : rp(n); }
    function rm() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    function user() { return (S.cfg && S.cfg.user) || ''; }
    function isM() { return user() === 'Manjiro'; }
    function pad2(n) { return ('0' + n).slice(-2); }
    function today() { return C.todayLocal(); }
    function ymd(dt) { return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate()); }
    function pd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function plus(n, base) { var t = base ? pd(base) : new Date(); t.setDate(t.getDate() + n); return ymd(t); }
    function addM(base, n) { var t = pd(base); var d = t.getDate(); t.setDate(1); t.setMonth(t.getMonth() + n); var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); t.setDate(Math.min(d, last)); return ymd(t); }
    function eom() { var t = new Date(); return ymd(new Date(t.getFullYear(), t.getMonth() + 1, 0)); }
    function fmtD(s) { return s ? pd(s).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'}) : ''; }
    function fmtDL(s) { return s ? pd(s).toLocaleDateString('id-ID', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) : ''; }
    function nowHM() { var n = new Date(); return pad2(n.getHours()) + ':' + pad2(n.getMinutes()); }
    function jangka(tgl, tempo) { if (!tempo) return ''; return tempo < addM(tgl, 1) ? 'Pendek' : (tempo <= addM(tgl, 12) ? 'Menengah' : 'Panjang'); }
    function own() { return S.M.dompetAktif.filter(function (d) { return d.Pemilik === user(); }); }
    function mine(t) { return t.Status === 'Aktif' && (t.PemilikDompet === user() || t.DicatatOleh === user()); }
    function kats(j) { return S.M.kategori.filter(function (k) { return k.Jenis === j && k.Aktif !== false; }); }
    function kObj(code) { return S.M.katByKode[code] || null; }
    function katName(code) { var k = kObj(code); return k ? (!k.SubKategori || k.Kategori === k.SubKategori ? k.Kategori : k.Kategori + ' \u00B7 ' + k.SubKategori) : ''; }
    function grupOf(code) { var k = kObj(code); return k ? k.Kategori : ''; }
    function saldoMap() { if (!balCache) { balCache = {}; C.walletBalances(X.getLines(), S.M, null).forEach(function (w) { balCache[w.nama] = w.saldo; }); } return balCache; }
    function kelompok(w) { var a = S.M.akun && S.M.akun[w.KodeAkun]; return a ? a.Kelompok : ''; }
    var KEL = {Cash: 'Tunai', Bank: 'Bank', 'E-Wallet': 'Dompet digital', Investasi: 'Investasi'}, KELO = ['Cash', 'Bank', 'E-Wallet', 'Investasi'];
    function wKind() { return G.jenis === 'masuk' ? 'Income' : 'Expense'; }
    function evs() {
      try {
        var E5 = X.e5 && X.e5.formEvents ? X.e5 : null;
        if (E5) return E5.formEvents().map(function (e) { var t = E5.tagOf(e); return t ? {id: e.id, nama: e.nama, tag: t, ag: e.ag || [], mulai: e.mulai, selesai: e.selesai} : null; }).filter(Boolean);
      } catch (x) {}
      return rcl('event').filter(function (e) { return e.aktif !== false && e.tag && e.mulai && e.selesai && e.mulai <= (G.d.tgl || today()) && (G.d.tgl || today()) <= e.selesai; });
    }
    function rcl(t) { try { return X.rc.list(t); } catch (e) { return []; } }
    function goals() { return rcl('tujuan').filter(function (g) { return g.aktif !== false; }); }
    function defW() { var l = S.prefs && S.prefs.lastDompet && S.prefs.lastDompet[wKind()]; if (l && S.M.dompet[l] && S.M.dompet[l].Pemilik === user()) return l; var o = own()[0]; return o ? o.Nama : ''; }

    /* riwayat untuk saran */
    function hist(j, n, key) {
      var lim = plus(-90), map = {}, arr = [];
      C.recent(S.tx, function (t) { return t.Jenis === j && mine(t) && String(t.Waktu).substr(0, 10) >= lim; }, 400).forEach(function (t) {
        var k = key(t); if (!k) return; if (!map[k]) { map[k] = {k: k, n: 0, t: t}; arr.push(map[k]); } map[k].n++;
      });
      arr.sort(function (a, b) { return b.n - a.n; }); return arr.slice(0, n);
    }
    /* 6.0.3 saran kebiasaan per langkah: tiap jawaban hanya mengisi langkahnya sendiri. Urutan saran memakai jawaban sebelumnya, jam, dan nominal. */
    var HJ = {keluar: 'Expense', masuk: 'Income', transfer: 'Transfer'};
    var HCH = {keluar: ['untuk', 'toko', 'lokasi', 'kat', 'sub', 'akun'], masuk: ['untuk', 'dari', 'kat', 'sub', 'akun'], transfer: ['akun', 'akun2', 'admin']};
    var HGEN = {untuk: 1, kat: 1, sub: 1, akun: 1};
    function jamB(h) { return h < 4 ? 'malam' : h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam'; }
    function habVal(f, t) { switch (f) { case 'untuk': return t.Barang || ''; case 'toko': case 'dari': return t.Toko || ''; case 'lokasi': return t.Lokasi || ''; case 'kat': return grupOf(t.KodeAkun) || ''; case 'sub': return t.KodeAkun || ''; case 'akun': return t.Dompet || ''; case 'akun2': return t.DompetTujuan || ''; case 'admin': return String(Number(t.BiayaAdmin) || 0); } return ''; }
    function habAns(f) { var d = G.d; if (f === 'kat') return d.grup || ''; if (f === 'sub') return d.kode || ''; if (f === 'admin') return String(d.admin || 0); return String(d[f] || ''); }
    function habRank(field, min) {
      var r0 = {list: [], lv: 0, nb: jamB(new Date().getHours())};
      if (!G || !HJ[G.jenis]) return r0;
      var ch0 = HCH[G.jenis], ix = ch0.indexOf(field); if (ix < 0) return r0;
      var ctx = ch0.slice(0, ix).filter(function (f) { return G.done[f] && !G.skip[f] && habAns(f) !== ''; });
      var lim = plus(-90), jj = HJ[G.jenis], jm = G.d.jml || 0, mn = min || 2;
      var rows = C.recent(S.tx, function (t) { return t.Jenis === jj && mine(t) && String(t.Waktu).substr(0, 10) >= lim; }, 600);
      for (var k = ctx.length; k >= 0; k--) {
        if (k === 0 && !HGEN[field]) break;
        var cs = ctx.slice(0, k), map = {}, arr = [];
        rows.forEach(function (t) {
          for (var i = 0; i < cs.length; i++) { if (habVal(cs[i], t).toLowerCase() !== habAns(cs[i]).toLowerCase()) return; }
          var v = habVal(field, t); if (!v && field !== 'admin') return;
          var key = v.toLowerCase(), o = map[key]; if (!o) { o = map[key] = {v: v, n: 0, s: 0, b: 0, t: t}; arr.push(o); }
          var w = 1; if (jamB(parseInt(String(t.Waktu).substr(11, 2), 10) || 0) === r0.nb) { w += 1.5; o.b++; }
          if (jm && field !== 'admin' && field !== 'akun2') { var rr = Math.abs(Number(t.Jumlah) - jm) / jm; if (rr <= 0.25) w += 1.5; else if (rr <= 0.5) w += 0.5; }
          o.n++; o.s += w;
        });
        arr = arr.filter(function (o) { return o.n >= mn; }).sort(function (a, b) { return b.s - a.s || b.n - a.n; });
        if (arr.length) return {list: arr, lv: k, nb: r0.nb};
      }
      return r0;
    }
    function habWhy(o, r) { return o.n + '\u00D7' + (o.b / o.n >= 0.5 ? ' \u00B7 ' + r.nb : ''); }
    function habChips(step) {
      var r = habRank(step); if (!r.list.length) return '';
      return '<div class="g2-sc g2-hab"><p class="g2-lb">' + (r.lv ? 'Biasanya setelah jawabanmu tadi' : 'Biasanya saat ' + r.nb) + '</p><div class="g2-ch">' + r.list.slice(0, 3).map(function (o) { return ch('hab', o.v, o.v, habWhy(o, r), false, ' data-s="' + step + '"'); }).join('') + '</div></div>';
    }
    function barangSaran(q) {
      q = (q || '').toLowerCase(); var r = habRank('untuk', q ? 1 : 2);
      return r.list.map(function (o) { return {nama: o.v, jml: Number(o.t.Jumlah), why: habWhy(o, r)}; }).filter(function (x) { return !q || x.nama.toLowerCase().indexOf(q) >= 0; }).slice(0, 8);
    }
    function sinceM() { return today().substr(0, 7) + '-01'; }

    /* ---------- model alur ---------- */
    var NAMA = {keluar: 'Pengeluaran', masuk: 'Pemasukan', transfer: 'Transfer', utang: 'Utang', piutang: 'Piutang'};
    var MODE = {sendiri: ['Aku sendiri', 'Tercatat sebagai pengeluaran saja'], bayarin: ['Aku, sekalian bayarin orang lain', 'Bagianmu jadi pengeluaran, sisanya jadi piutang'], dibayarin: ['Orang lain, nanti aku ganti', 'Seluruhnya jadi pengeluaran, plus utang ke dia']};
    var OPT = {toko: 'Tanpa toko', lokasi: 'Tanpa lokasi', dari: 'Tanpa nama', tgl: 'Hari ini', jam: 'Sekarang', tag: 'Tanpa event', cat: 'Tanpa catatan', dana: 'Tanpa dana tujuan', admin: 'Tanpa biaya'};
    var TXT = {untuk: 1, toko: 1, lokasi: 1, dari: 1, cat: 1};
    function newD() { return {tipe: '', mode: '', jml: 0, expr: '', untuk: '', toko: '', lokasi: '', dari: '', kode: '', grup: '', akun: '', akun2: '', admin: 0, dana: '', tgl: '', jam: '', tag: '', agenda: '', cat: '', pihak: '', pihaks: [], bagi: {}, loan: '', loans: [], tempo: '', sug: ''}; }
    function newG() { var cm = false; try { cm = localStorage.getItem('g2.calc') === '1'; } catch (x) {} return {calc: cm, id: ++gseq, jenis: '', d: newD(), done: {}, skip: {}, asked: {}, cur: '', dockStep: '', edit: null, busy: false, full: 0, pasangan: false, cal: null, calFor: '', wh: null, saved: null, tj: false, pos: null, editId: null, init: null, g5: null}; }
    function seq() {
      var j = G.jenis, d = G.d, s = ['jenis']; if (!j) return s;
      if (j === 'keluar') { s.push('jml', 'mode', 'untuk', 'toko', 'lokasi', 'kat', 'sub'); if (tal()) s.push('pihak', 'bagi'); if (d.mode !== 'dibayarin') s.push('akun'); s.push('tgl', 'jam'); if (tal()) s.push('tempo'); if (evs().length) { s.push('tag'); if (d.tag) s.push('agenda'); } s.push('cat'); }
      else if (j === 'masuk') s.push('jml', 'untuk', 'dari', 'kat', 'sub', 'akun', 'tgl', 'jam', 'cat');
      else if (j === 'transfer') { s.push('jml', 'akun', 'akun2', 'admin'); if (danaAda()) s.push('dana'); s.push('tgl', 'jam', 'cat'); }
      else if (j === 'utang' || j === 'piutang') { s.push('tipe'); if (d.tipe === 'baru') s.push('jml', 'untuk', 'pihak', 'akun', 'tgl', 'jam', 'tempo', 'cat'); else if (d.tipe) s.push('pihak', 'loan', 'jml', 'akun', 'tgl', 'jam', 'cat'); }
      return s;
    }
    function danaAda() { var d = G.d; return !!(d.akun2 && goals().some(function (g) { return (g.dompet || []).indexOf(d.akun2) >= 0; })); }
    function nextStep() { var s = seq(); for (var i = 0; i < s.length; i++) if (!G.done[s[i]]) return s[i]; return null; }
    function tal() { return G.jenis === 'keluar' && (G.d.mode === 'bayarin' || G.d.mode === 'dibayarin'); }
    function multi() { return tal(); }
    function myAmt() { return G.d.mode === 'bayarin' ? bagianSaya() : G.d.jml; }
    function loanKind() { return G.jenis === 'utang' ? 'Utang' : 'Piutang'; }
    function loanSel() { var ids = G.d.loans || []; return C.openLoans(S.tx).filter(function (l) { return ids.indexOf(l.id) >= 0; }).sort(function (a, b) { return (a.jatuhTempo || '') < (b.jatuhTempo || '') ? -1 : 1; }); }
    function loanTotal() { return loanSel().reduce(function (s, l) { return s + l.sisa; }, 0); }
    function loanObj() { return loanSel()[0]; }
    function sisaTxt() { var ls = loanSel(); if (hide() || !ls.length) return '.'; if (ls.length === 1) return ', sisa ' + rp(Math.max(0, ls[0].sisa - G.d.jml)) + '.'; return ', sisa total ' + rp(Math.max(0, loanTotal() - G.d.jml)) + ' dari ' + ls.length + ' ' + loanKind().toLowerCase() + '.'; }
    function subOpts(g) { return kats(G.jenis === 'masuk' ? 'Income' : 'Expense').filter(function (k) { return k.Kategori === g; }); }

    function qText(s) {
      var j = G.jenis, d = G.d, t = d.tipe, m = d.mode;
      switch (s) {
        case 'jenis': return 'Mau catat apa?';
        case 'tipe': return j === 'utang' ? 'Utang yang bagaimana?' : 'Piutang yang bagaimana?';
        case 'mode': return 'Siapa yang bayar?';
        case 'jml':
          if (j === 'masuk') return 'Berapa yang masuk?'; if (j === 'transfer') return 'Berapa yang dipindahkan?';
          if (j === 'utang') return t === 'baru' ? 'Berapa yang dipinjam?' : 'Berapa yang dibayar?'; if (j === 'piutang') return t === 'baru' ? 'Berapa yang dipinjamkan?' : 'Berapa yang diterima?';
          return 'Berapa yang keluar?';
        case 'untuk': return j === 'masuk' ? 'Pemasukan apa?' : (j === 'keluar' ? 'Beli apa?' : 'Untuk apa?');
        case 'toko': return 'Belinya di mana?'; case 'lokasi': return 'Lokasinya di mana?'; case 'dari': return 'Dari siapa?';
        case 'kat': return 'Masuk kategori apa?'; case 'sub': return 'Subkategorinya?';
        case 'akun':
          if (j === 'transfer') return 'Dari akun mana?'; if (j === 'masuk') return 'Masuk ke akun mana?';
          if (j === 'utang') return t === 'baru' ? 'Uangnya masuk ke akun mana?' : 'Dibayar dari akun mana?';
          if (j === 'piutang') return t === 'baru' ? 'Uangnya keluar dari akun mana?' : 'Pelunasan masuk ke akun mana?';
          return 'Dibayar dari akun mana?';
        case 'akun2': return 'Ke akun mana?'; case 'admin': return 'Ada biaya admin?'; case 'dana': return 'Untuk dana tujuan yang mana?';
        case 'tgl': return 'Tanggal berapa?';
        case 'jam': return 'Jam berapa?';
        case 'tag': return 'Bagian dari event?'; case 'agenda': return 'Untuk kegiatan yang mana?';
        case 'cat': return 'Ada catatan? Boleh dikosongkan.'; case 'tempo': return 'Jatuh tempo kapan?';
        case 'pihak':
          if (j === 'utang') return t === 'baru' ? 'Pinjam dari siapa?' : 'Utang ke siapa?'; if (j === 'piutang') return t === 'baru' ? 'Dipinjamkan ke siapa?' : 'Pelunasan dari siapa?';
          return m === 'bayarin' ? 'Siapa yang ikut dibayarin?' : 'Siapa yang membayarkan?';
        case 'loan': return j === 'utang' ? 'Utang yang mana saja?' : 'Piutang yang mana saja?';
        case 'bagi': return m === 'bayarin' ? 'Bagian mereka masing-masing berapa?' : 'Masing-masing membayarkan berapa?';
      }
      return '';
    }
    function sgn() { return ''; }
    function aText(s) {
      var d = G.d;
      switch (s) {
        case 'jenis': return NAMA[G.jenis];
        case 'tipe': return G.jenis === 'utang' ? (d.tipe === 'baru' ? 'Utang baru' : 'Bayar utang') : (d.tipe === 'baru' ? 'Piutang baru' : 'Terima pelunasan');
        case 'mode': return MODE[d.mode] ? MODE[d.mode][0] : '';
        case 'jml': return sgn() + rp(d.jml);
        case 'untuk': return d.untuk; case 'toko': return d.toko || OPT.toko; case 'lokasi': return d.lokasi || OPT.lokasi; case 'dari': return d.dari || OPT.dari;
        case 'kat': return d.grup; case 'sub': var k = kObj(d.kode); return k ? (k.SubKategori || k.Kategori) : '';
        case 'akun': return d.akun; case 'akun2': return d.akun2;
        case 'admin': return d.admin ? rp(d.admin) : OPT.admin; case 'dana': return d.dana || OPT.dana;
        case 'tgl': var tt = d.tgl || today(); return fmtD(tt) + (tt === today() ? ' \u00B7 hari ini' : ''); case 'jam': return d.jam || OPT.jam;
        case 'tag': return d.tag ? evByTag(d.tag).nama : OPT.tag; case 'agenda': return d.agenda;
        case 'cat': return d.cat || OPT.cat; case 'tempo': return fmtD(d.tempo) + ' \u00B7 ' + jangka(d.tgl || today(), d.tempo);
        case 'pihak': return multi() ? d.pihaks.join(', ') : d.pihak;
        case 'loan': var ls = loanSel(); return ls.length ? (ls.length > 1 ? ls.length + ' ' + loanKind().toLowerCase() + ' \u00B7 sisa ' + rp(loanTotal()) : ls[0].pihak + ' \u00B7 sisa ' + rp(ls[0].sisa)) : '';
        case 'bagi': return d.pihaks.map(function (p) { return p + ' ' + rp(d.bagi[p] || 0); }).join(' \u00B7 ');
      }
      return '';
    }
    function evSub(e) { var t = today(); try { var f = function (x) { return x ? x.substr(8, 2) + '/' + x.substr(5, 2) : ''; }; return e.mulai && t < e.mulai ? 'Mulai ' + f(e.mulai) : e.selesai && t > e.selesai ? 'Selesai ' + f(e.selesai) : e.mulai ? 'Berjalan' : ''; } catch (x) { return ''; } }
    function evByTag(tag) { return evs().filter(function (e) { return e.tag === tag; })[0] || rcl('event').filter(function (e) { return e.tag === tag; })[0] || {nama: tag, tag: tag, ag: []}; }
    function lbl(s) {
      var j = G.jenis, m = {jenis: 'Jenis', tipe: 'Tipe', mode: 'Siapa yang bayar', jml: 'Jumlah', toko: 'Toko', lokasi: 'Lokasi', dari: 'Dari siapa', kat: 'Kategori', sub: 'Subkategori', akun2: 'Ke akun', admin: 'Biaya admin', dana: 'Dana tujuan', tgl: 'Tanggal', jam: 'Jam', tag: 'Event', agenda: 'Agenda', cat: 'Catatan', tempo: 'Jatuh tempo', pihak: 'Pihak', loan: j === 'utang' ? 'Utang' : 'Piutang', bagi: 'Pembagian'};
      if (s === 'untuk') return j === 'masuk' ? 'Pemasukan' : (j === 'keluar' ? 'Beli apa' : 'Untuk apa');
      if (s === 'akun') return j === 'transfer' ? 'Dari akun' : 'Akun'; return m[s] || s;
    }

    /* ---------- elemen & bubble ---------- */
    function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
    function q1(sel) { return root && root.querySelector(sel); }
    function chatEl() { return q1('.g2-chat'); }
    function msgsEl() { return q1('.g2-msgs'); }
    function dockEl() { return q1('.g2-dock'); }
    function scrollEnd() { var c = chatEl(); if (!c) return; requestAnimationFrame(function () { if (c.scrollTo && !rm()) c.scrollTo({top: c.scrollHeight, behavior: 'smooth'}); else c.scrollTop = c.scrollHeight; }); }
    function hideDock() { var dk = dockEl(); if (dk) dk.classList.add('off'); }
    function say(step, cb) {
      var gid = G.id, text = qText(step); G.busy = true; hideDock();
      var b = el('div', 'g2-b q'); b.setAttribute('data-step', step); var fast = rm();
      if (!fast) { b.classList.add('typing', 'pop'); b.innerHTML = '<span class="g2-dots" aria-hidden="true"><i></i><i></i><i></i></span>'; } else { b.textContent = text; b.classList.add('pop'); }
      msgsEl().appendChild(b); scrollEnd();
      function fin() {
        if (!root || !G || G.id !== gid || !b.parentNode) return;
        var w0 = b.offsetWidth, h0 = b.offsetHeight; b.classList.remove('typing', 'pop'); b.style.animation = 'none'; b.innerHTML = '<span class="g2-tx">' + esc(text) + '</span>';
        var w1 = b.offsetWidth, h1 = b.offsetHeight; b.style.width = w0 + 'px'; b.style.height = h0 + 'px'; b.style.overflow = 'hidden'; b.style.whiteSpace = 'nowrap'; void b.offsetWidth;
        b.style.transition = 'width .32s cubic-bezier(.22,1,.36,1),height .32s cubic-bezier(.22,1,.36,1)'; b.style.width = w1 + 'px'; b.style.height = h1 + 'px';
        setTimeout(function () { b.style.cssText = ''; }, 360); G.busy = false; scrollEnd(); setTimeout(function () { if (root && G && G.id === gid) cb(); }, 120);
      }
      if (fast) { G.busy = false; setTimeout(function () { if (root && G && G.id === gid) cb(); }, 0); } else setTimeout(fin, 520);
    }
    function ansHTML(s) { var t = aText(s), x = ''; if (s === 'jml' && G.d.expr) x = '<small>' + esc(fmtExpr(G.d.expr)) + '</small>'; return '<span>' + esc(t) + '</span>' + x; }
    function putAns(step, instant) {
      if (!G.done[step]) return; var m = msgsEl(), b = m.querySelector('.g2-b.a[data-step="' + step + '"]');
      var qb = m.querySelector('.g2-b.q[data-step="' + step + '"]'), qt = qb ? qb.textContent : qText(step);
      if (!b) { b = el('button', 'g2-b a' + (instant ? '' : ' pop')); b.type = 'button'; b.setAttribute('data-step', step); b.setAttribute('data-g2', 'edit'); b.setAttribute('data-v', step); m.appendChild(b); }
      else if (!instant) { b.classList.remove('pop', 'upd'); void b.offsetWidth; b.classList.add('upd'); }
      b.classList.toggle('skp', !!G.skip[step]); b.innerHTML = ansHTML(step); b.setAttribute('aria-label', 'Ubah jawaban. ' + qt + ' ' + aText(step));
      if (!instant) scrollEnd();
    }
    function removeStep(step) { if (!root) return; [].slice.call(msgsEl().querySelectorAll('[data-step="' + step + '"]')).forEach(function (b) { b.parentNode.removeChild(b); }); delete G.done[step]; delete G.asked[step]; delete G.skip[step]; }
    function replay() {
      msgsEl().innerHTML = '';
      seq().forEach(function (s) { if (G.done[s]) { var q = el('div', 'g2-b q'); q.setAttribute('data-step', s); q.textContent = qText(s); msgsEl().appendChild(q); G.asked[s] = true; putAns(s, true); } });
      scrollEnd();
    }
    function reconcile() {
      var ok = {}; seq().forEach(function (s) { ok[s] = 1; });
      [].slice.call(msgsEl().querySelectorAll('[data-step]')).forEach(function (b) { var s = b.getAttribute('data-step'); if (!ok[s]) b.parentNode.removeChild(b); });
      Object.keys(G.done).forEach(function (s) { if (!ok[s]) { delete G.done[s]; delete G.asked[s]; delete G.skip[s]; } });
    }

    /* ---------- kalkulator ---------- */
    function fmtExpr(e) { return e.replace(/\d+/g, function (n) { return nf(Number(n)); }).replace(/([+\u2212\u00D7\u00F7])/g, ' $1 '); }
    function evalE(s) {
      s = s.replace(/[+\u2212\u00D7\u00F7(]+$/, ''); if (!s) return 0;
      var o = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length; while (o-- > 0) s += ')';
      var i = 0, bad = false;
      function num() { var m = /^\d+/.exec(s.slice(i)); if (!m) { bad = true; return 0; } i += m[0].length; return Number(m[0]); }
      function prim() { var v; if (s[i] === '(') { i++; v = ex(); if (s[i] === ')') i++; else bad = true; } else v = num(); while (s[i] === '(') { i++; var w = ex(); if (s[i] === ')') i++; else bad = true; v *= w; } return v; }
      function un() { if (s[i] === '\u2212') { i++; return -un(); } if (s[i] === '+') { i++; return un(); } return prim(); }
      function term() { var v = un(); while (s[i] === '\u00D7' || s[i] === '\u00F7') { var op = s[i++], r = un(); if (op === '\u00F7') { if (r === 0) { bad = 'nol'; return 0; } v /= r; } else v *= r; } return v; }
      function ex() { var v = term(); while (s[i] === '+' || s[i] === '\u2212') { var op = s[i++], r = term(); v = op === '+' ? v + r : v - r; } return v; }
      var v = ex(); if (i < s.length) bad = bad || true; if (bad === 'nol') return NaN; if (bad) return NaN; return v;
    }
    function hasOp() { return /[+\u2212\u00D7\u00F7()]/.test(G.expr.replace(/^\u2212/, '')); }
    function calcDisp() {
      var e1 = q1('#g2-ex'), e2 = q1('#g2-rs'); if (!e2) return; var v = evalE(G.expr), op = hasOp(), big = op ? fmtExpr(G.expr) : (G.expr ? rp(Number(G.expr)) : 'Rp 0');
      e1.textContent = big; e1.classList.toggle('mut', !G.expr); e1.style.fontSize = big.length > 24 ? '18px' : (big.length > 17 ? '22px' : (big.length > 12 ? '28px' : '36px'));
      e2.hidden = !op; e2.classList.remove('err');
      if (op) { if (isNaN(v)) { e2.textContent = 'Cek lagi hitungannya'; e2.classList.add('err'); } else e2.textContent = '= ' + rp(Math.round(v)); }
      var eq = q1('[data-v="="]'); if (eq) eq.classList.toggle('hot', op);
    }
    function kp(k) {
      var e = G.expr, last = e.slice(-1), open = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length;
      if (k === 'del') e = e.slice(0, -1);
      else if (k === 'C') e = '';
      else if (k === '=') { var v = evalE(e); if (isNaN(v)) { setErr('Cek lagi hitungannya.'); return; } if (hasOp()) { G.exprKeep = e; G.expr = v > 0 ? String(Math.round(v)) : ''; setErr(v > 0 ? '' : 'Hasilnya harus lebih dari 0.'); calcDisp(); return; } return; }
      else if (k === '(') { if (/[\d)]$/.test(e)) e += '\u00D7'; e += '('; }
      else if (k === ')') { if (open > 0 && /[\d)]$/.test(e)) e += ')'; else return; }
      else if (OPS.indexOf(k) >= 0) { if (!e || last === '(') { if (k !== '\u2212') return; e += k; } else if (OPS.indexOf(last) >= 0) { if (e.length === 1 || /\($/.test(e.slice(0, -1))) { if (k === '\u2212') return; e = e.slice(0, -1); if (!e) return; } e = e.slice(0, -1) + k; } else e += k; }
      else { var cur = (e.match(/(\d*)$/) || ['', ''])[1]; if (last === ')') e += '\u00D7'; if (cur.length + k.length > 11) return; if (k === '000' && (cur === '' || cur === '0')) return; if (cur === '0') e = e.slice(0, -1); e += k; }
      G.expr = e; G.exprKeep = ''; setErr(''); calcDisp();
    }
    function calcSend() {
      var raw = G.exprKeep || G.expr, v = evalE(G.expr), op = hasOp();
      if (isNaN(v)) { setErr('Cek lagi hitungannya.'); return; }
      if (!(v > 0)) { setErr(G.expr ? 'Hasilnya harus lebih dari 0.' : 'Isi jumlahnya dulu dengan angka di bawah.'); return; }
      var old = G.d.jml; G.d.jml = Math.round(v); G.d.expr = (op || G.exprKeep) && /[+\u2212\u00D7\u00F7()]/.test(raw.replace(/^\u2212/, '')) ? raw : '';
      if (old !== G.d.jml) { removeStep('bagi'); G.d.bagi = {}; }
      var lt = G.d.tipe === 'pelunasan' ? loanTotal() : 0;
      if (lt && G.d.jml > lt) { setErr('Melebihi sisa ' + rp(lt) + '.', '<button type="button" class="g2-lk" data-g2="pakaisisa">Pakai sisa</button>'); G.d.jml = old; return; }
      ans('jml');
    }
    function calcHTML() {
      var on = !!G.calc, keys = on ? ['(', ')', 'C', '\u00F7', '1', '2', '3', '\u00D7', '4', '5', '6', '\u2212', '7', '8', '9', '+', '000', '0', 'del', '='] : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del'];
      var nm = {'(': 'kurung buka', ')': 'kurung tutup', del: 'hapus angka terakhir', '\u00F7': 'bagi', '\u00D7': 'kali', '\u2212': 'kurang', '+': 'tambah', C: 'kosongkan', '=': 'hitung'};
      return '<div class="g2-disp"><button type="button" class="g2-fx' + (on ? ' on' : '') + '" data-g2="calctoggle" aria-pressed="' + on + '" aria-label="Fungsi hitung">fx</button><div class="g2-dv" role="group" aria-label="Jumlah"><span id="g2-ex" class="g2-ex mut">Rp 0</span><output id="g2-rs" class="g2-rs" aria-live="polite" hidden></output></div><button type="button" class="g2-send" data-g2="calcsend" aria-label="Lanjut">' + ARROW + '</button></div>' +
        '<div class="g2-kp' + (on ? '' : ' s') + '" role="group" aria-label="' + (on ? 'Papan angka dan hitung' : 'Papan angka') + '">' + keys.map(function (k) { var o = OPS.indexOf(k) >= 0 || k === '(' || k === ')' || k === 'C' || k === '='; return '<button type="button" class="g2-k' + (o ? ' op' : '') + '" data-g2="kp" data-v="' + k + '"' + (nm[k] ? ' aria-label="' + nm[k] + '"' : '') + '>' + (k === 'del' ? DEL : esc(k)) + '</button>'; }).join('') + '</div>';
    }

    /* ---------- komponen dock ---------- */
    function tg(w) { return '<span class="g2-tg ' + (w ? 'w' : 'o') + '">' + (w ? 'Wajib' : 'Opsional') + '</span>'; }
    function head(w, hint) { return hint && /^(Boleh dicicil|Total |Akun )/.test(hint) ? '<div class="g2-dh"><span class="g2-hl">' + esc(hint) + '</span></div>' : ''; }
    function editCap() { return G.edit ? '<div class="g2-ec"><span>Mengubah jawaban</span><button type="button" class="g2-lk" data-g2="cancel-edit">Batal</button></div>' : ''; }
    var ER = '<div id="g2-er" class="g2-er" role="alert" hidden></div>';
    function ch(act, v, l, s, on, x) { return '<button type="button" class="g2-c' + (on ? ' on' : '') + '" data-g2="' + act + '" data-v="' + esc(v) + '"' + (on !== undefined ? ' aria-pressed="' + (!!on) + '"' : '') + (x || '') + '>' + esc(l) + (s ? '<small>' + esc(s) + '</small>' : '') + '</button>'; }
    function skipBtn(step) { return '<button type="button" class="g2-skip" data-g2="skip">' + (G.edit && G.done[step] && !G.skip[step] && TXT[step] ? 'Hapus isian ini' : OPT[step]) + '</button>'; }
    function barHTML(label, numeric) {
      return '<form class="g2-bar" data-g2form="1" novalidate><div class="g2-fw"><input id="g2-in" class="g2-inp" type="text"' + (numeric ? ' inputmode="numeric"' : '') + ' enterkeyhint="send" autocomplete="off" autocapitalize="sentences" aria-label="' + esc(label) + '"><span class="g2-ph" aria-hidden="true"><span class="g2-pt"></span></span></div>' +
        '<button type="submit" class="g2-send" aria-label="Kirim jawaban">' + ARROW + '</button></form>';
    }
    function PH(step) {
      var m = {untuk: G.jenis === 'masuk' ? ['Mis. Gaji bulanan', 'Mis. Bonus proyek', 'Mis. Hasil jual barang'] : (G.jenis === 'keluar' ? ['Mis. Bensin motor', 'Mis. Kopi susu', 'Mis. Makan siang', 'Mis. Parkir'] : ['Mis. Makan bersama', 'Mis. Modal usaha', 'Mis. Tiket nonton']),
        toko: ['Mis. Indomaret', 'Mis. Warung Bu Sri', 'Mis. Shopee'], lokasi: ['Mis. Bekasi', 'Mis. Dekat kantor'], dari: ['Mis. Kantor', 'Mis. Pembeli online'], cat: ['Mis. Dibayar dulu pakai uang pribadi', 'Mis. Titipan teman'],
        akun: ['Cari akun, mis. BCA', 'Cari akun, mis. Tunai'], pihak: ['Cari nama, mis. Rani', 'Cari nama, mis. Budi'], admin: ['Mis. 7.500', 'Mis. 10.000']}[step] || ['Mis. ...'];
      if (step === 'untuk') { var h = hist(G.jenis === 'masuk' ? 'Income' : 'Expense', 4, function (t) { return t.Barang; }).map(function (x) { return 'Mis. ' + x.t.Barang; }); if (G.jenis === 'keluar' || G.jenis === 'masuk') return (h.length >= 2 ? h : h.concat(m)).slice(0, 5); }
      return m;
    }
    function sugHTML(q) {
      var l = barangSaran(q).slice(0, 3); if (!l.length) return '<p class="g2-hl">Belum ada saran yang cocok</p>';
      return l.map(function (x, i) { return '<button type="button" class="g2-sg" data-g2="sug" data-i="' + i + '"><b>' + esc(x.nama) + '</b><span>' + rp(x.jml) + '</span><small>' + esc(x.why) + '</small></button>'; }).join('');
    }
    /* akun */
    function need() { var d = G.d, j = G.jenis, t = d.tipe; if (j === 'keluar') return d.mode === 'dibayarin' ? 0 : d.jml; if (j === 'transfer') return d.jml + d.admin; if (j === 'utang' && t !== 'baru') return d.jml; if (j === 'piutang' && t === 'baru') return d.jml; return 0; }
    function akunList(step, q) {
      var d = G.d, sm = saldoMap(), cur = step === 'akun2' ? d.akun2 : d.akun, inv = (G.jenis === 'transfer' || G.jenis === 'masuk'), isSrc = step === 'akun' && need() > 0;
      var ws = S.M.dompetAktif.filter(function (w) { return (w.Pemilik === user() || G.pasangan) && (inv || kelompok(w) !== 'Investasi') && !(step === 'akun2' && w.Nama === d.akun) && (!q || w.Nama.toLowerCase().indexOf(q.toLowerCase()) >= 0); });
      if (!ws.length) return '<p class="g2-em">Tidak ada akun yang cocok.</p>';
      function logo(w) { var im = X.akunImg ? X.akunImg(w.Nama) : ''; if (im) return '<i class="g2-lg im" aria-hidden="true"><img src="' + esc(im) + '" alt=""></i>'; var k = kelompok(w), f = (w.Nama.split(' ')[0] || ''), t = (/^[A-Z]{2,4}$/.test(f) ? f : f.charAt(0).toUpperCase() + (w.Nama.split(' ')[1] || '').charAt(0).toUpperCase()).slice(0, 3); return '<i class="g2-lg k-' + esc(String(k).replace(/[^A-Za-z]/g, '')) + '" aria-hidden="true">' + esc(t) + '</i>'; }
      function row(w) { var kur = isSrc && (sm[w.Nama] || 0) < need(); return '<button type="button" class="g2-r g2-ar' + (w.Nama === cur ? ' on' : '') + '" data-g2="pick" data-v="' + esc(w.Nama) + '">' + logo(w) + '<span class="g2-an"><b>' + esc(w.Nama) + '</b>' + (w.Pemilik !== user() ? '<small>' + esc(w.Pemilik) + '</small>' : (kur ? '<small><em class="g2-lo">Saldo kurang</em></small>' : '')) + '</span><span class="g2-am">' + mk(sm[w.Nama] || 0) + (w.Pemilik !== user() && kur ? '<small><em class="g2-lo">Saldo kurang</em></small>' : '') + '</span></button>'; }
      var h = '';
      if (!q) { var hr = habRank(step === 'akun2' ? 'akun2' : 'akun'), top = hr.list.map(function (o) { return ws.filter(function (w) { return w.Nama === o.v; })[0]; }).filter(Boolean).slice(0, 3), tl = hr.lv ? 'Biasanya setelah jawabanmu tadi' : 'Biasanya saat ' + hr.nb;
        if (!top.length && step !== 'akun2') { top = hist(G.jenis === 'transfer' ? 'Transfer' : (G.jenis === 'masuk' ? 'Income' : 'Expense'), 6, function (t) { return t.Dompet; }).map(function (x) { return ws.filter(function (w) { return w.Nama === x.k; })[0]; }).filter(Boolean).slice(0, 3); tl = 'Paling sering dipakai'; }
        if (top.length) h += '<p class="g2-lb">' + tl + '</p><div class="g2-lst">' + top.map(row).join('') + '</div>'; }
      KELO.forEach(function (k) { var l = ws.filter(function (w) { return kelompok(w) === k; }); if (l.length) h += '<p class="g2-lb">' + KEL[k] + '</p><div class="g2-lst">' + l.map(row).join('') + '</div>'; });
      var other = ws.filter(function (w) { return KELO.indexOf(kelompok(w)) < 0; }); if (other.length) h += '<p class="g2-lb">Lainnya</p><div class="g2-lst">' + other.map(row).join('') + '</div>';
      return h;
    }
    function pasBtn() { var pn = S.M.dompetAktif.some(function (w) { return w.Pemilik !== user(); }); return pn ? '<button type="button" class="g2-lk g2-pas" data-g2="pasangan">' + (G.pasangan ? 'Sembunyikan akun pasangan' : 'Tampilkan akun pasangan') + '</button>' : ''; }

    /* pihak */
    function pihakPool() { var l = S.M.pihak.filter(function (p) { return p.Aktif !== false; }); if (G.d.tipe && G.d.tipe !== 'baru' && !tal()) { var ok = {}; C.openLoans(S.tx).filter(function (x) { return x.kind === loanKind() && x.pemilik === user(); }).forEach(function (x) { ok[x.pihak] = 1; }); l = l.filter(function (p) { return ok[p.Nama]; }); } return l; }
    function pihakHTML(q) {
      var l = pihakPool().filter(function (p) { return !q || p.Nama.toLowerCase().indexOf(q.toLowerCase()) >= 0; }), d = G.d;
      if (!l.length) return '<p class="g2-em">' + (q ? 'Nama tidak ditemukan. Nama baru ditambah dari Daftar, bukan di Catat.' : (d.tipe && d.tipe !== 'baru' ? 'Belum ada ' + loanKind().toLowerCase() + ' yang berjalan.' : 'Belum ada nama di Daftar.')) + '</p>';
      function c(p) { var on = multi() ? d.pihaks.indexOf(p.Nama) >= 0 : d.pihak === p.Nama; return ch(multi() ? 'ptog' : 'pihak', p.Nama, p.Nama, '', on); }
      var top = []; if (!q) { var fr = {}; C.recent(S.tx, function (t) { return t.Jenis === 'Utang/Piutang' && mine(t) && t.Pihak; }, 200).forEach(function (t) { fr[t.Pihak] = (fr[t.Pihak] || 0) + 1; }); top = l.filter(function (p) { return fr[p.Nama]; }).sort(function (a, b) { return fr[b.Nama] - fr[a.Nama]; }).slice(0, 3); }
      return (top.length && l.length > 5 ? '<p class="g2-lb">Paling sering</p><div class="g2-ch">' + top.map(c).join('') + '</div><p class="g2-lb">Semua</p>' : '') + '<div class="g2-ch">' + l.map(c).join('') + '</div>';
    }
    function loanRows() {
      var pk = G.d.pihak, ls = C.openLoans(S.tx).filter(function (x) { return x.kind === loanKind() && x.pihak === pk && x.pemilik === user(); }).sort(function (a, b) { return (a.jatuhTempo || '') < (b.jatuhTempo || '') ? -1 : 1; });
      if (!ls.length) return '<p class="g2-em">Tidak ada ' + loanKind().toLowerCase() + ' berjalan untuk ' + esc(pk) + '.</p>';
      var sel = G.d.loans || [];
      return '<div class="g2-lst">' + ls.map(function (x) { var on = sel.indexOf(x.id) >= 0; return '<button type="button" class="g2-r g2-lr' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" data-g2="loan" data-v="' + x.id + '"><i class="g2-cb" aria-hidden="true">' + (on ? CHECK : '') + '</i><span class="g2-an"><b>Jatuh tempo ' + fmtD(x.jatuhTempo) + '</b><small>Dipinjam ' + rp(x.jumlah) + '</small></span><span class="g2-am">' + rp(x.sisa) + '</span></button>'; }).join('') + '</div>';
    }
    function bagiRows() {
      var d = G.d, s = 0; d.pihaks.forEach(function (p) { s += d.bagi[p] || 0; });
      var info = d.mode === 'bayarin' ? 'Bagian Anda: ' + rp(Math.max(0, d.jml - s)) : 'Terbagi ' + rp(s) + ' dari ' + rp(d.jml);
      return '<div class="g2-bgl">' + d.pihaks.map(function (p, i) { return '<label class="g2-bg"><span>' + esc(p) + '</span><input class="g2-bi" inputmode="numeric" autocomplete="off" data-p="' + i + '" value="' + (d.bagi[p] ? nf(d.bagi[p]) : '') + '" placeholder="0" aria-label="Bagian ' + esc(p) + '"></label>'; }).join('') + '</div><p class="g2-hl g2-bsum" id="g2-bs">' + info + '</p>';
    }
    function bagiSum() { var el2 = q1('#g2-bs'); if (!el2) return; var d = G.d, s = 0; d.pihaks.forEach(function (p) { s += d.bagi[p] || 0; }); el2.textContent = d.mode === 'bayarin' ? 'Bagian Anda: ' + rp(Math.max(0, d.jml - s)) : 'Terbagi ' + rp(s) + ' dari ' + rp(d.jml); el2.classList.toggle('bad', d.mode === 'bayarin' ? s > d.jml : s > d.jml); }
    function bagiRata() { var d = G.d, n = d.pihaks.length, per = Math.floor(d.jml / (d.mode === 'bayarin' ? n + 1 : n)); d.bagi = {}; d.pihaks.forEach(function (p) { d.bagi[p] = per; }); if (d.mode !== 'bayarin') d.bagi[d.pihaks[n - 1]] += d.jml - per * n; }

    /* kalender dan roda jam */
    var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    function calHTML(kind, sel, minD) {
      var c = G.cal; if (!c) { var b = pd(sel || (kind === 'fwd' ? (minD || today()) : today())); c = G.cal = {y: b.getFullYear(), m: b.getMonth()}; }
      var first = new Date(c.y, c.m, 1), off = (first.getDay() + 6) % 7, dim = new Date(c.y, c.m + 1, 0).getDate(), t = today(), h = '';
      var minM = (minD || t).substr(0, 7), curM = c.y + '-' + pad2(c.m + 1), prevOff = kind === 'fwd' ? curM <= minM : false, nextOff = kind === 'back' ? curM >= t.substr(0, 7) : false;
      h += '<div class="g2-cal"><div class="g2-ch2"><button type="button" class="g2-ib2" data-g2="calm" data-v="-1" aria-label="Bulan sebelumnya"' + (prevOff ? ' disabled' : '') + '><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><b>' + BLN[c.m] + ' ' + c.y + '</b><button type="button" class="g2-ib2" data-g2="calm" data-v="1" aria-label="Bulan berikutnya"' + (nextOff ? ' disabled' : '') + '><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="g2-cg">';
      ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach(function (n) { h += '<i class="g2-wd">' + n + '</i>'; });
      for (var i = 0; i < off; i++) h += '<i></i>';
      for (var d = 1; d <= dim; d++) { var s = c.y + '-' + pad2(c.m + 1) + '-' + pad2(d), dis = kind === 'back' ? s > t : s < (minD || t); h += '<button type="button" class="g2-cd' + (s === sel ? ' on' : '') + (s === t ? ' td' : '') + '" data-g2="cald" data-v="' + s + '"' + (dis ? ' disabled' : '') + ' aria-label="' + fmtDL(s) + '">' + d + '</button>'; }
      return h + '</div></div>';
    }
    function whHTML() {
      var hm = (G.d.jam || nowHM()).split(':'); G.wh = {h: +hm[0], m: +hm[1]};
      function col(n, k, v) { var h = ''; for (var i = 0; i < n; i++) h += '<div class="g2-wi' + (i === v ? ' on' : '') + '" role="option">' + pad2(i) + '</div>'; return '<div class="g2-wc" data-wh="' + k + '" tabindex="0" role="listbox" aria-label="' + (k === 'h' ? 'Jam' : 'Menit') + '">' + h + '</div>'; }
      return '<div class="g2-wh">' + col(24, 'h', G.wh.h) + '<b>:</b>' + col(60, 'm', G.wh.m) + '<span class="g2-wm" aria-hidden="true"></span></div><button type="button" class="g2-pr" data-g2="jampakai">Lanjut \u00B7 ' + pad2(G.wh.h) + ':' + pad2(G.wh.m) + '</button>';
    }
    function initWheel() { [].forEach.call(root.querySelectorAll('.g2-wc'), function (c) { var v = G.wh[c.getAttribute('data-wh')]; c.scrollTop = v * 44; var tm = 0; c.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(function () { var i = Math.max(0, Math.min(c.children.length - 1, Math.round(c.scrollTop / 44))); G.wh[c.getAttribute('data-wh')] = i; [].forEach.call(c.children, function (x, k) { x.classList.toggle('on', k === i); }); var bt = q1('[data-g2="jampakai"]'); if (bt) bt.textContent = 'Lanjut \u00B7 ' + pad2(G.wh.h) + ':' + pad2(G.wh.m); }, 70); }); c.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); c.scrollBy({top: e.key === 'ArrowDown' ? 44 : -44}); } }); }); }

    /* ---------- dock per langkah ---------- */
    function draftGet() { try { return JSON.parse(localStorage.getItem('g2.draft.' + user()) || 'null'); } catch (e) { return null; } }
    function dock(step) {
      var d = G.d, j = G.jenis, h = editCap();
      switch (step) {
        case 'jenis':
          var dr = (!G.edit && !G.done.jenis) ? draftGet() : null;
          return h + (dr ? '<div class="g2-draf"><div><b>Lanjutkan draf</b><small>' + esc(NAMA[dr.jenis] || '') + (dr.d && dr.d.jml ? ' \u00B7 ' + mk(dr.d.jml) : '') + '</small></div><button type="button" class="g2-lk" data-g2="draftbuang">Buang</button><button type="button" class="g2-mini" data-g2="draftlanjut">Lanjutkan</button></div>' : '') +
            '<div class="g2-ch">' + [['keluar', 'Pengeluaran'], ['masuk', 'Pemasukan'], ['transfer', 'Transfer'], ['utang', 'Utang'], ['piutang', 'Piutang']].map(function (x) { return ch('jenis', x[0], x[1], '', G.jenis === x[0] ? true : undefined); }).join('') + '</div>';
        case 'tipe': var o = j === 'utang' ? [['baru', 'Utang baru', 'Saya meminjam uang dari orang'], ['pelunasan', 'Bayar utang', 'Mencicil atau melunasi utang saya']] : [['baru', 'Piutang baru', 'Saya meminjamkan uang ke orang'], ['pelunasan', 'Terima pelunasan', 'Orang membayar kembali pinjamannya']];
          return h + ER + head(true, 'Pilih satu') + '<div class="g2-lst">' + o.map(function (x) { return '<button type="button" class="g2-r' + (d.tipe === x[0] ? ' on' : '') + '" data-g2="tipe" data-v="' + x[0] + '"><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></button>'; }).join('') + '</div>';
        case 'mode': return h + ER + '<div class="g2-lst">' + ['sendiri', 'bayarin', 'dibayarin'].map(function (k) { return '<button type="button" class="g2-r' + (d.mode === k ? ' on' : '') + '" data-g2="mode" data-v="' + k + '"><span><b>' + MODE[k][0] + '</b><small>' + MODE[k][1] + '</small></span></button>'; }).join('') + '</div>';
        case 'jml':
          var l = (j === 'utang' || j === 'piutang') && d.tipe === 'pelunasan' ? {sisa: loanTotal()} : null;
          return h + ER + (l ? head(true, 'Boleh dicicil, sisa ' + rp(l.sisa)) : '') + (l ? '<div class="g2-row">' + ch('semua', String(l.sisa), 'Lunasi semua', rp(l.sisa), false) + '</div>' : '') + calcHTML();
        case 'untuk': return h + ER + barHTML(qText('untuk')) + (((j === 'keluar' || j === 'masuk') && barangSaran('').length) ? '<div class="g2-sc g2-sgw"><p class="g2-lb">Biasanya saat ' + habRank('untuk').nb + (G.d.jml ? ' dengan nominal sekitar ini' : '') + '</p><div id="g2-sug" class="g2-cards">' + sugHTML('') + '</div></div>' : '');
        case 'toko': case 'lokasi': case 'dari': case 'cat': return h + ER + barHTML(qText(step)) + ((step === 'toko' || step === 'lokasi' || step === 'dari') ? habChips(step) : skipBtn(step));
        case 'kat':
          var gs = [], seen = {}, kk = kats(j === 'masuk' ? 'Income' : 'Expense'); kk.forEach(function (k) { if (!seen[k.Kategori]) { seen[k.Kategori] = 1; gs.push(k.Kategori); } });
          var hk = habRank('kat'), hs = '';
          var top = [], tt = '';
          if (hk.list.length) { tt = hk.lv ? 'Biasanya setelah jawabanmu tadi' : 'Biasanya saat ' + hk.nb; top = hk.list.slice(0, 3).map(function (o) { return {v: o.v, w: habWhy(o, hk)}; }); }
          else { tt = 'Paling sering'; top = hist(j === 'masuk' ? 'Income' : 'Expense', 40, function (t) { return grupOf(t.KodeAkun); }).map(function (x) { return {v: x.k, w: ''}; }).slice(0, 3); }
          top = top.filter(function (o) { return gs.indexOf(o.v) >= 0; }); var tk = top.map(function (o) { return o.v; }), rest = gs.filter(function (g) { return tk.indexOf(g) < 0; });
          var kr = function (g, w) { return bgRow('kat', g, g, w, d.grup === g, bgKat(g)); };
          if (top.length) hs = '<p class="g2-lb">' + tt + '</p><div class="g2-bl">' + top.map(function (o) { return kr(o.v, o.w); }).join('') + '</div>';
          return h + ER + head(true, 'Pilih kelompoknya') + '<div class="g2-sc">' + bgNote() + hs + (rest.length ? '<p class="g2-lb">' + (top.length ? 'Lainnya' : 'Semua') + '</p><div class="g2-bl">' + rest.map(function (g) { return kr(g, ''); }).join('') + '</div>' : '') + '</div>';
        case 'sub': var so = subOpts(d.grup), hb = habRank('sub'), hm = {}; hb.list.forEach(function (o) { hm[o.v] = habWhy(o, hb); });
          so = so.filter(function (k) { return hm[k.KodeAkun]; }).sort(function (a, b) { return hb.list.map(function (o) { return o.v; }).indexOf(a.KodeAkun) - hb.list.map(function (o) { return o.v; }).indexOf(b.KodeAkun); }).concat(so.filter(function (k) { return !hm[k.KodeAkun]; }));
          return h + ER + head(true, d.grup) + '<div class="g2-sc">' + bgNote() + '<div class="g2-bl">' + so.map(function (k) { return bgRow('sub', k.KodeAkun, k.SubKategori || k.Kategori, hm[k.KodeAkun] ? 'biasanya ' + hm[k.KodeAkun] : '', d.kode === k.KodeAkun, bgSub(k.KodeAkun)); }).join('') + '</div></div>';
        case 'akun': case 'akun2': return h + ER + head(true, 'Saldo ditampilkan di tiap akun') + '<div id="g2-al" class="g2-sc">' + akunList(step, '') + '</div>' + pasBtn() + barHTML('Cari akun');
        case 'admin': return h + ER + head(false, 'Pilih, atau ketik angka lain') + '<div class="g2-row">' + (function () { var hr = habRank('admin'), seen = {}, out = []; hr.list.slice(0, 3).forEach(function (o) { var n = Number(o.v); seen[n] = 1; out.push([n, n ? rp(n) : 'Tanpa biaya', habWhy(o, hr)]); }); [[0, 'Tanpa biaya'], [2500, 'Rp 2.500'], [6500, 'Rp 6.500']].forEach(function (x) { if (!seen[x[0]] && out.length < 4) out.push([x[0], x[1], '']); }); return out; })().map(function (x) { return ch('admin', String(x[0]), x[1], x[2], d.admin === x[0] && G.done.admin); }).join('') + '</div>' + barHTML('Biaya admin lain', true);
        case 'dana': var gl = goals().filter(function (g) { return (g.dompet || []).indexOf(d.akun2) >= 0; });
          return h + ER + head(false, 'Akun ' + d.akun2 + ' terhubung ke') + '<div class="g2-row">' + gl.map(function (g) { return ch('dana', g.nama, g.nama, '', d.dana === g.nama); }).join('') + '</div>' + skipBtn('dana');
        case 'tgl': return h + ER + '<div class="g2-sc">' + calHTML('back', d.tgl || today()) + '</div>';
        case 'jam': return h + ER + whHTML();
        case 'tag': return h + ER + head(false, 'Pilih event') + '<div class="g2-row">' + evs().map(function (e) { return ch('tag', e.tag, e.nama, evSub(e), d.tag === e.tag); }).join('') + '</div>' + skipBtn('tag');
        case 'agenda': var e = evByTag(d.tag), ag = (e.ag || []).slice().sort(function (a, b) { return (a.d + (a.t || '')) < (b.d + (b.t || '')) ? -1 : 1; });
          return h + ER + head(true, e.nama) + '<div class="g2-sc"><div class="g2-lst">' + ag.map(function (a) { var lb = 'Hari ' + (Math.round((pd(a.d) - pd(e.mulai)) / 864e5) + 1) + ': ' + a.n; return '<button type="button" class="g2-r' + (d.agenda === lb ? ' on' : '') + '" data-g2="agenda" data-v="' + esc(lb) + '"><span><b>' + esc(lb) + '</b><small>' + fmtD(a.d) + (a.t ? ' \u00B7 ' + a.t : '') + (a.l ? ' \u00B7 ' + esc(a.l) : '') + '</small></span></button>'; }).join('') + '<button type="button" class="g2-r' + (d.agenda === 'Di luar rencana' ? ' on' : '') + '" data-g2="agenda" data-v="Di luar rencana"><span><b>Di luar rencana</b><small>Tidak ada di agenda event</small></span></button></div></div>';
        case 'pihak':
          return h + ER + head(true, multi() ? 'Boleh lebih dari satu' : 'Pilih nama') + '<div id="g2-pl" class="g2-sc">' + pihakHTML('') + '</div>' + (multi() ? '<button type="button" class="g2-pr" data-g2="pdone"' + (d.pihaks.length ? '' : ' disabled') + '>Lanjut</button>' : barHTML('Cari nama'));
        case 'loan': var nl = (d.loans || []).length; return h + ER + '<div class="g2-row">' + ch('loanall', '1', 'Pilih semua', '', false) + '</div><div class="g2-sc">' + loanRows() + '</div><button type="button" class="g2-pr" data-g2="ldone"' + (nl ? '' : ' disabled') + '>' + (nl ? 'Lanjut, ' + nl + ' dipilih \u00B7 ' + rp(loanTotal()) : 'Pilih minimal satu') + '</button>';
        case 'bagi': return h + ER + head(true, d.mode === 'bayarin' ? 'Total ' + rp(d.jml) + ', sisanya bagian Anda' : 'Total ' + rp(d.jml) + ', harus pas') + '<div class="g2-row">' + ch('rata', '', 'Bagi rata', '', false) + '</div><div class="g2-sc">' + bagiRows() + '</div><button type="button" class="g2-pr" data-g2="bagidone">Lanjut</button>';
        case 'tempo': var tg0 = d.tgl || today(), tp0 = pd(tg0), tY = tp0.getFullYear(), tM = tp0.getMonth(), tc = [[ymd(new Date(tY, tM + 1, 0)), 'Akhir bulan ini'], [ymd(new Date(tY, tM + 1, 1)), 'Awal bulan depan'], [ymd(new Date(tY, tM + 2, 0)), 'Akhir bulan depan']];
          return h + ER + '<div class="g2-ch">' + tc.map(function (x) { return ch('tempo', x[0], x[1], fmtD(x[0]), d.tempo === x[0] && G.done.tempo, x[0] < tg0 ? ' disabled' : ''); }).join('') + ch('calo', 'tempo', 'Tanggal lain', '', G.calFor === 'tempo') + '</div>' + (G.calFor === 'tempo' ? '<div class="g2-sc">' + calHTML('fwd', d.tempo || plus(1, tg0), plus(1, tg0)) + '</div>' : '');
      }
      return '';
    }
    function setErr(msg, html) { var e = q1('#g2-er'); if (!e) return; if (!msg) { e.hidden = true; e.innerHTML = ''; return; } e.hidden = false; e.innerHTML = '<span>' + esc(msg) + '</span>' + (html || ''); }
    function startPh(step) {
      var pt = q1('.g2-pt'); if (!pt) return; var list = PH(step), i = 0, n = 0, dir = 1; clearTimeout(phT2);
      if (rm() || !list.length) { pt.textContent = list[0] || ''; return; }
      function tick() {
        if (!root || !pt.parentNode) return; var t = list[i];
        if (dir > 0) { n++; pt.textContent = t.slice(0, n); if (n >= t.length) { dir = -1; phT2 = setTimeout(tick, 1600); return; } phT2 = setTimeout(tick, 60 + Math.random() * 55); }
        else { n -= 2; if (n <= 0) { n = 0; pt.textContent = ''; dir = 1; i = (i + 1) % list.length; phT2 = setTimeout(tick, 380); return; } pt.textContent = t.slice(0, n); phT2 = setTimeout(tick, 22); }
      }
      phT2 = setTimeout(tick, 450);
    }
    function renderDock(step) {
      G.dockStep = step; var dk = dockEl(); clearInterval(phT); clearTimeout(phT2); dk.classList.remove('off');
      var oldH = dk.offsetHeight; clearTimeout(dkT); dk.style.cssText = '';
      var hadKb = isTxt(document.activeElement);
      dk.innerHTML = '<div class="g2-di g2-up">' + dock(step) + '</div>';
      if (hadKb && !q1('#g2-in, .g2-bi')) { kbNotify(false); setTimeout(fit, 60); }
      if (!rm() && oldH > 40) { var nh = dk.offsetHeight; if (Math.abs(nh - oldH) > 2) { dk.style.height = oldH + 'px'; dk.style.overflow = 'hidden'; void dk.offsetHeight; dk.style.transition = 'height .3s cubic-bezier(.22,1,.36,1)'; dk.style.height = nh + 'px'; dkT = setTimeout(function () { dk.style.cssText = ''; }, 340); } }
      var inp = q1('#g2-in'), pf = {untuk: 'untuk', toko: 'toko', lokasi: 'lokasi', dari: 'dari', cat: 'cat'}[step];
      if (inp) { startPh(step); if (G.edit && pf && G.d[pf]) { inp.value = G.d[pf]; inp.parentNode.classList.add('has'); } if (TXT[step]) { try { inp.focus({preventScroll: true}); } catch (e) {} } }
      if (step === 'jml') { G.expr = G.d.expr ? G.d.expr : (G.d.jml ? String(G.d.jml) : ''); G.exprKeep = ''; calcDisp(); }
      if (step === 'jam') initWheel();
      topUpdate(); scrollEnd(); sideUpdate();
    }
    function topUpdate() {
      if (!root) return; var s = seq(), n = s.length, i = s.indexOf(G.cur), txt;
      if (G.tj) txt = 'Tinjau'; else if (i >= 0) txt = (i + 1) + ' dari ' + n; else txt = '';
      var p = q1('.g2-pg'); if (p) p.textContent = txt;
    }

    /* ---------- alur percakapan ---------- */
    var PRE = null;
    function ask(step) { if (PRE && preApply(step)) return; G.cur = step; topUpdate(); var gid = G.id; setTimeout(function () { if (!root || !G || G.id !== gid) return; say(step, function () { G.asked[step] = true; renderDock(step); }); }, rm() ? 0 : 240); }
    function proceed() {
      G.edit = null; [].forEach.call(msgsEl().querySelectorAll('.editing'), function (b) { b.classList.remove('editing'); });
      reconcile(); var ns = nextStep();
      if (!ns) { showTinjau(); return; }
      hideTinjau(); if (G.asked[ns]) { G.cur = ns; renderDock(ns); return; } ask(ns);
    }
    function ans(step, skip) { G.done[step] = true; if (skip) G.skip[step] = true; else delete G.skip[step]; invalidate(step); putAns(step); sideUpdate(); proceed(); }
    function invalidate(step) {
      var d = G.d;
      if (step === 'kat') { if (d.kode && grupOf(d.kode) !== d.grup) { d.kode = ''; } removeStep('sub'); if (d.sug && grupOf(d.sug) === d.grup && !d.kode) { /* saran sub tetap */ } }
      else if (step === 'tag') { if (!d.tag) { d.agenda = ''; } removeStep('agenda'); d.agenda = ''; }
      else if (step === 'akun') { if (d.akun2 === d.akun) { d.akun2 = ''; removeStep('akun2'); removeStep('dana'); } }
      else if (step === 'akun2') { d.dana = ''; removeStep('dana'); }
      else if (step === 'jml') { }
      else if (step === 'pihak') { d.loan = ''; d.loans = []; removeStep('loan'); d.bagi = {}; removeStep('bagi'); }
      else if (step === 'loan') { var lt = loanTotal(); if (lt && d.jml > lt) { d.jml = 0; d.expr = ''; removeStep('jml'); } }
      else if (step === 'tgl') { if (d.tag && !evs().some(function (e) { return e.tag === d.tag; })) { d.tag = ''; d.agenda = ''; removeStep('tag'); removeStep('agenda'); } if (d.tempo && d.tempo < plus(1, d.tgl || today())) { d.tempo = ''; removeStep('tempo'); } }
    }
    function pickJenis(v) { if (G.done.jenis && G.jenis !== v) { restartKeep(v); return; } G.jenis = v; ans('jenis'); }
    function restartKeep(v) {
      var jml = G.d.jml, ex = G.d.expr; G.d = newD(); G.d.jml = jml; G.d.expr = ex; G.done = {}; G.skip = {}; G.asked = {}; G.edit = null; G.jenis = v; G.done.jenis = true;
      if (v !== 'utang' && v !== 'piutang' && jml > 0) { G.done.jml = true; } else if (jml > 0) { /* jumlah ditanya setelah tipe */ }
      replay(); proceed();
    }
    function restartTipe(key, v) { var jml = G.d.jml, ex = G.d.expr; G.d = newD(); G.d.jml = jml; G.d.expr = ex; G[key] = v; G.d[key] = v; G.done = {jenis: true}; G.skip = {}; G.asked = {}; G.edit = null; G.d[key] = v; G.done[key] = true; if (jml > 0 && v !== 'pelunasan') G.done.jml = true; replay(); proceed(); }
    function quick(i) {
      var s = hist('Expense', 3, function (t) { return t.Barang; })[i]; if (!s) return; var t = s.t, d = G.d;
      G.jenis = 'keluar'; d.mode = 'sendiri'; d.jml = Number(t.Jumlah); d.untuk = t.Barang; d.kode = t.KodeAkun; d.grup = grupOf(t.KodeAkun); d.akun = (S.M.dompet[t.Dompet] && S.M.dompet[t.Dompet].Pemilik === user()) ? t.Dompet : defW();
      d.toko = ''; ['jenis', 'jml', 'mode', 'untuk', 'kat', 'sub', 'akun'].forEach(function (k) { G.done[k] = true; }); ['toko', 'lokasi', 'tgl', 'jam', 'cat'].forEach(function (k) { G.done[k] = true; G.skip[k] = true; });
      if (evs().length) G.done.tag = G.skip.tag = true; replay(); proceed();
    }
    function edit(step) {
      if (!root || G.busy || !step) return; if (G.tj) hideTinjau(); G.edit = step; [].forEach.call(msgsEl().querySelectorAll('.editing'), function (b) { b.classList.remove('editing'); });
      var b = msgsEl().querySelector('.g2-b.a[data-step="' + step + '"]'); if (b) { b.classList.add('editing'); try { b.scrollIntoView({block: 'nearest'}); } catch (e) {} }
      G.cal = null; G.calFor = ''; G.cur = step; renderDock(step);
    }
    function back() {
      if (G.saved || G.cur === 'saved') { closeG(true); return; }
      if (G.tj) { var l = seq().filter(function (x) { return G.done[x] && x !== 'jenis'; }).pop(); if (l) edit(l); else tryClose(); return; }
      var as = [].slice.call(msgsEl().querySelectorAll('.g2-b.a')).map(function (b) { return b.getAttribute('data-step'); }).filter(function (x) { return x !== 'jenis'; });
      if (!as.length) { tryClose(); return; }
      var i = G.edit ? as.indexOf(G.edit) - 1 : as.length - 1; if (i < 0) { tryClose(); return; } edit(as[i]);
    }

    /* ---------- tinjau, efek, simpan ---------- */
    function spent(grup) { var m = sinceM(), s = 0; for (var id in S.tx) { var t = S.tx[id]; if (t.Status === 'Aktif' && t.Jenis === 'Expense' && t.Kategori === grup && mine(t) && String(t.Waktu).substr(0, 10) >= m && !t.Tag) s += Number(t.Jumlah); } return s; }
    function budgetInfo() {
      var d = G.d; if (G.jenis !== 'keluar' || !d.grup || d.tag) return '';
      var ln = rcl('anggaran').filter(function (l) { return l.aktif !== false && l.scope === 'grup' && l.key === d.grup && l.pemilik === user(); })[0]; if (!ln) return '';
      var sp = spent(d.grup), sisa = (+ln.jumlah || 0) - sp - myAmt();
      return hide() ? 'Terhitung di Budget ' + d.grup + ' bulan ini.' : 'Terhitung di Budget ' + d.grup + ' bulan ini. ' + (sisa >= 0 ? 'Sisa setelah ini ' + rp(sisa) + '.' : 'Melebihi budget ' + rp(-sisa) + '.');
    }
    function budgetRowOld() {
      var d = G.d, ln = rcl('anggaran').filter(function (l) { return l.aktif !== false && l.scope === 'grup' && l.key === d.grup && l.pemilik === user(); })[0];
      if (d.tag) return {v: 'Masuk event, di luar budget bulanan', c: '', m: true};
      if (!ln) return {v: 'Belum ada budget ' + d.grup, c: '', m: true};
      var sp = spent(d.grup), sisa = (+ln.jumlah || 0) - sp - myAmt();
      if (hide()) return {v: 'Budget ' + d.grup + (sisa >= 0 ? ', masih aman' : ', terlampaui'), c: sisa >= 0 ? '' : 'g2-neg', m: false};
      return {v: d.grup + ' \u00B7 ' + (sisa >= 0 ? 'sisa ' + rp(sisa) : 'lebih ' + rp(-sisa)), c: sisa >= 0 ? '' : 'g2-neg', m: false};
    }
    function bagianSaya() { var d = G.d, s = 0; d.pihaks.forEach(function (p) { s += d.bagi[p] || 0; }); return Math.max(0, d.jml - s); }
    function efek() {
      var d = G.d, j = G.jenis, a = d.akun, m = function (n) { return hide() ? '' : ' ' + rp(n); }, sub = (kObj(d.kode) || {}).SubKategori || d.grup;
      if (j === 'keluar' && !tal()) return 'Saldo ' + a + ' berkurang' + m(d.jml) + '. Beban ' + sub + ' bertambah.';
      if (j === 'masuk') return 'Saldo ' + a + ' bertambah' + m(d.jml) + '. Pendapatan ' + sub + ' bertambah.';
      if (j === 'transfer') return 'Saldo ' + a + ' berkurang' + m(d.jml + d.admin) + ', saldo ' + d.akun2 + ' bertambah' + m(d.jml) + '.' + (d.admin ? ' Biaya admin dicatat sebagai beban.' : '') + (d.dana ? ' Terhitung untuk dana ' + d.dana + '.' : '');
      if (j === 'utang') return d.tipe === 'baru' ? 'Saldo ' + a + ' bertambah' + m(d.jml) + '. Utang ke ' + d.pihak + ' bertambah.' : 'Saldo ' + a + ' berkurang' + m(d.jml) + '. Utang ke ' + d.pihak + ' berkurang' + sisaTxt();
      if (j === 'piutang') return d.tipe === 'baru' ? 'Saldo ' + a + ' berkurang' + m(d.jml) + '. Piutang ke ' + d.pihak + ' bertambah.' : 'Saldo ' + a + ' bertambah' + m(d.jml) + '. Piutang dari ' + d.pihak + ' berkurang' + sisaTxt();
      if (d.mode === 'bayarin') return 'Saldo ' + a + ' berkurang' + m(d.jml) + '. Beban ' + sub + ' bertambah' + m(bagianSaya()) + '. Piutang ke ' + d.pihaks.join(', ') + ' bertambah' + m(d.jml - bagianSaya()) + '.';
      return 'Beban ' + sub + ' bertambah' + m(d.jml) + '. Utang ke ' + d.pihaks.join(', ') + ' bertambah. Saldo akun tidak berubah.';
    }
    function warn() { var d = G.d, n = need(); if (!n || !d.akun) return ''; var s = saldoMap()[d.akun] || 0; if (s >= n) return ''; return hide() ? 'Saldo ' + d.akun + ' tidak cukup untuk jumlah ini.' : 'Saldo ' + d.akun + ' ' + rp(s) + ' tidak cukup untuk ' + rp(n) + '. Tetap bisa disimpan, saldonya jadi minus.'; }
    function rows() {
      var o = [], d = G.d, s = seq();
      s.forEach(function (st) {
        if (!G.done[st] && st !== 'jenis') return; var v = aText(st), cls = '';
        if (st === 'jenis') { var x = d.tipe ? aText('tipe') : ''; v = NAMA[G.jenis] + (x ? ' \u00B7 ' + x : ''); }
        if (st === 'tipe') return;
        if (st === 'jml') cls = G.jenis === 'keluar' ? 'g2-neg' : (G.jenis === 'masuk' ? 'g2-pos' : '');
        if (st === 'jml') v = (G.jenis === 'keluar' ? '\u2212' : '') + rp(d.jml);
        if (st === 'kat') { return; }
        if (st === 'sub') { st = 'kat'; v = katName(d.kode); }
        if (!v && G.skip[st] && (st === 'untuk' || st === 'agenda')) v = 'Tidak diisi';
        o.push({s: st, l: st === 'kat' ? 'Kategori' : lbl(st), v: v, c: cls, m: !!G.skip[st]});
      });
      var bkey = (G.jenis === 'keluar' || G.jenis === 'masuk') ? (d.grup ? 'kat' : '') : (G.jenis === 'transfer' && d.akun2 && G.done.akun2 ? 'akun2' : '');
      if (bkey) { var bb = budgetRow(); if (bb) { var ix = -1; o.forEach(function (x, i) { if (x.s === bkey) ix = i; }); if (ix >= 0) o.splice(ix + 1, 0, {s: bb.s || 'pos', l: 'Budget', v: bb.v, c: bb.c || '', m: !!bb.m}); } }
      return {rows: o, bi: ''};
    }
    function showTinjau() {
      G.tj = true; G.cur = 'tinjau'; topUpdate(); var hk = isTxt(document.activeElement); hideDock(); if (hk) { try { document.activeElement.blur(); } catch (x) {} } kbNotify(false); setTimeout(fit, 60); var L = q1('.g2-tj'); if (!L) return; var r = rows(), w = warn();
      L.innerHTML = '<div class="g2-top g2-tjt"><button type="button" class="g2-ib" data-g2="back" aria-label="Kembali"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h1 class="g2-ti">Tinjau</h1><span class="g2-pg"></span></div><div class="g2-tjs"><h2 class="g2-h2">' + (G.editId ? 'Periksa perubahan' : 'Periksa dulu sebelum disimpan') + '</h2>' + (G.d.tag ? '<button type="button" class="g2-evp" data-g2="edit" data-v="tag" aria-label="Ubah event"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z"/></svg><span>Bagian dari event <b>' + esc(evByTag(G.d.tag).nama) + '</b></span></button>' : '') + '<div class="g2-card">' + r.rows.map(function (x) { return '<button type="button" class="g2-rw" data-g2="edit" data-v="' + x.s + '"><span>' + esc(x.l) + '</span><b class="' + x.c + (x.m ? ' mut' : '') + '">' + esc(x.v) + '</b><i class="g2-cv">' + CHEV + '</i></button>'; }).join('') + '</div>' +
        '<p class="g2-ef">' + esc(efek()) + '</p>' + (r.bi ? '<p class="g2-ef g2-bi2">' + esc(r.bi) + '</p>' : '') + (w ? '<p class="g2-wr" role="alert">' + esc(w) + '</p>' : '') + ((X.g4a && X.g4a.catat) ? X.g4a.catat(G.jenis, G.d) : '') + '<div id="g2-er" class="g2-er" role="alert" hidden></div></div>' +
        '<div class="g2-tjb g2-act"><button type="button" class="g2-x g2-xr" data-g2="tclose">Batal</button><button type="button" class="g2-x g2-xp" data-g2="simpan">' + (G.editId ? 'Simpan perubahan' : 'Simpan') + '</button></div>';
      root.classList.add('tjon'); L.hidden = false; L.classList.remove('up'); void L.offsetWidth; L.classList.add('up'); sideUpdate();
    }
    function hideTinjau() { G.tj = false; var L = q1('.g2-tj'); if (L) L.hidden = true; root.classList.remove('tjon'); topUpdate(); }
    function sideUpdate() {
      var sd = q1('.g2-side'); if (!sd || !G) return; var r = rows().rows;
      sd.innerHTML = '<h2 class="g2-h2">Ringkasan</h2>' + (r.length && G.jenis ? '<div class="g2-card">' + r.map(function (x) { return '<div class="g2-rw2"><span>' + esc(x.l) + '</span><b class="' + x.c + '">' + esc(x.v) + '</b></div>'; }).join('') + '</div>' : '<p class="g2-hl">Jawaban Anda muncul di sini.</p>') + '<p class="g2-kc">Pintasan: <kbd>1</kbd>\u2013<kbd>9</kbd> pilih, <kbd>C</kbd> kosongkan, <kbd>/</kbd> cari, <kbd>?</kbd> bantuan, <kbd>Esc</kbd> tutup</p>';
    }
    function F(init) { return X.newForm(Object.assign({waktu: wkSimpan()}, init)); }
    function wkSimpan() { var d = G.d; return (d.tgl || today()) + 'T' + (d.jam || nowHM()); }
    function catF() { var d = G.d; return [d.cat, d.dana ? 'Dana tujuan: ' + d.dana : ''].filter(Boolean).join(' \u00B7 '); }
    function build() {
      var j = G.jenis, d = G.d, out = [], tp = d.tempo, tag = d.tag ? '#' + d.tag : '';
      if (j === 'keluar' && !tal()) out.push(F({jenis: 'Expense', dompet: d.akun, kodeAkun: d.kode, jumlah: d.jml, barang: d.untuk.trim(), toko: d.toko, lokasi: d.lokasi, tag: tag, agenda: d.agenda, catatan: d.cat}));
      else if (j === 'masuk') out.push(F({jenis: 'Income', dompet: d.akun, kodeAkun: d.kode, jumlah: d.jml, barang: d.untuk.trim(), toko: d.dari, catatan: d.cat}));
      else if (j === 'transfer') out.push(F({jenis: 'Transfer', dompet: d.akun, dompetTujuan: d.akun2, jumlah: d.jml, biayaAdmin: d.admin || '', barang: d.untuk || '', catatan: catF()}));
      else if (j === 'utang' || j === 'piutang') {
        if (d.tipe === 'baru') out.push(F({jenis: 'Utang/Piutang', subJenis: j === 'utang' ? 'Pinjam' : 'Beri pinjaman', dompet: d.akun, pihak: d.pihak, jumlah: d.jml, jatuhTempo: tp, barang: d.untuk.trim(), catatan: d.cat}));
        else { var rem = d.jml; loanSel().forEach(function (l) { if (rem <= 0) return; var pay = Math.min(rem, l.sisa); rem -= pay; out.push(F({jenis: 'Utang/Piutang', subJenis: j === 'utang' ? 'Bayar utang' : 'Terima pelunasan', dompet: d.akun, referensi: l.id, pihak: l.pihak, jumlah: pay, catatan: d.cat})); }); }
      } else if (j === 'keluar') {
        var w = d.mode === 'bayarin' ? d.akun : defW(), mine2 = d.mode === 'bayarin' ? bagianSaya() : d.jml;
        if (mine2 > 0) out.push(F({jenis: 'Expense', dompet: w, kodeAkun: d.kode, jumlah: mine2, barang: d.untuk.trim(), toko: d.toko, lokasi: d.lokasi, tag: tag, agenda: d.agenda, catatan: d.cat || (d.mode === 'dibayarin' ? 'Dibayar dulu oleh ' + d.pihaks.join(', ') : 'Bagianku, sekalian bayarin ' + d.pihaks.join(', '))}));
        d.pihaks.forEach(function (p) { if (d.bagi[p] > 0) out.push(F({jenis: 'Utang/Piutang', subJenis: d.mode === 'bayarin' ? 'Beri pinjaman' : 'Pinjam', dompet: w, pihak: p, jumlah: d.bagi[p], jatuhTempo: tp, barang: d.untuk.trim(), catatan: (d.mode === 'bayarin' ? 'Dibayarin dulu: ' : 'Diganti nanti: ') + d.untuk.trim()})); });
      }
      return out;
    }
    function validate() {
      var d = G.d; if (!tal()) return '';
      var s = 0; d.pihaks.forEach(function (p) { s += d.bagi[p] || 0; });
      if (d.mode === 'dibayarin' && s !== d.jml) return 'Pembagian harus pas ' + rp(d.jml) + '. Sekarang ' + rp(s) + '.'; if (s > d.jml) return 'Pembagian melebihi total ' + rp(d.jml) + '.'; if (s <= 0) return 'Isi bagian minimal satu orang.'; return '';
    }
    function simpan(again) {
      var fs, xs = [], v = validate(); if (v) { setErr(v); return; }
      var ef0 = efek(), rows0 = rows().rows;
      try { fs = build(); fs.forEach(function (f) { xs.push(C.makeTx(f, user(), S.M, S.tx, G.editId ? {ignoreId: G.editId} : {})); }); } catch (e) { setErr(e.message || 'Belum bisa disimpan'); return; }
      try { if (X.g4a) X.g4a.apply(G.jenis, G.d); } catch (e) {}
      if (G.editId) {
        var old = S.tx[G.editId]; if (!old || old.Status !== 'Aktif') { setErr('Transaksi yang dikoreksi sudah dibatalkan'); return; }
        old.Status = 'Dibatalkan'; old._pendingBatal = true; var oldKid = S.tx[old.ID + '-F']; if (oldKid && oldKid.Status === 'Aktif') { oldKid.Status = 'Dibatalkan'; oldKid._pendingBatal = true; }
        var x0 = xs[0]; x0._pending = true; S.tx[x0.ID] = x0; X.enqueue({action: 'koreksi', body: {id: G.editId, tx: C.toPayload(fs[0])}}); applyPos(x0);
        var kid0 = C.feeTx(x0, S.M); if (kid0) { kid0._pending = true; S.tx[kid0.ID] = kid0; }
        balCache = null; clearDraft(); try { X.touch && X.touch(); } catch (e) {} closeG(true); X.render(); toastMsg('Perubahan disimpan'); try { X.syncNow && X.syncNow(); } catch (e) {} return;
      }
      window.__G2TX = window.__G2TX || {}; var ids = [];
      fs.forEach(function (f, i) { var x = xs[i]; x._pending = true; S.tx[x.ID] = x; window.__G2TX[x.ID] = x; X.enqueue({action: 'tambah', body: {tx: C.toPayload(f)}}); ids.push(x.ID); if (i === 0) applyPos(x); });
      try { S.prefs.lastDompet = S.prefs.lastDompet || {}; fs.forEach(function (f) { if (f.dompet && f.jenis !== 'Utang/Piutang') S.prefs.lastDompet[f.jenis] = f.dompet; }); } catch (e) {}
      balCache = null; clearDraft(); var info = {ids: ids, n: fs.length, snap: {jenis: G.jenis, d: JSON.parse(JSON.stringify(G.d)), ef: ef0, rows: rows0}};
      clearTimeout(undoT); clearTimeout(syncT); lastSaved = info; X.render();
      if (again) { toastUndo(info); fresh(); return; }
      showSaved(info);
      syncT = setTimeout(function () { if (lastSaved === info) { lastSaved = null; } try { window.__KK && window.__KK.syncNow(); } catch (e) {} }, 5200);
    }
    function showSaved(info) {
      G.tj = false; G.cur = 'saved'; var L = q1('.g2-tj'); var sn = info.snap; var main = sn.rows.filter(function (x) { return ['jml', 'untuk', 'akun', 'akun2', 'tgl', 'pihak'].indexOf(x.s) >= 0; });
      L.innerHTML = '<div class="g2-tjs g2-ok"><div class="g2-chk">' + CHECK + '</div><h2 class="g2-h2">Tersimpan</h2>' + (info.n > 1 ? '<p class="g2-hl">Dicatat sebagai ' + info.n + ' baris yang saling terkait.</p>' : '') + '<div class="g2-card">' + main.map(function (x) { return '<div class="g2-rw2"><span>' + esc(x.l) + '</span><b class="' + x.c + '">' + esc(x.v) + '</b></div>'; }).join('') + '</div><p class="g2-ef">' + esc(sn.ef) + '</p></div>' +
        '<div class="g2-tjb g2-act g2-act4"><button type="button" class="g2-x g2-xr" data-g2="batal" aria-live="polite">Batalkan</button><button type="button" class="g2-x" data-g2="dup">Duplikat</button><button type="button" class="g2-x" data-g2="lagi">Catat lagi</button><button type="button" class="g2-x g2-xp" data-g2="selesai">Selesai</button></div>';
      root.classList.add('tjon'); L.hidden = false; L.classList.remove('up'); void L.offsetWidth; L.classList.add('up'); hideDock(); var p = q1('.g2-pg'); if (p) p.textContent = 'Selesai'; var b = q1('.g2-pb i'); if (b) b.style.width = '100%'; G.saved = info; sideUpdate();
    }
    function toastUndo(info) {
      var t = document.getElementById('g2t'); if (!t) { t = document.createElement('div'); t.id = 'g2t'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
      t.innerHTML = '<span>Tersimpan' + (info.n > 1 ? ' (' + info.n + ' baris)' : '') + '</span><button type="button" data-g2="batal">Batal</button>'; t.className = 'show';
      undoT = setTimeout(function () { t.className = ''; }, 5000); syncT = setTimeout(function () { lastSaved = null; try { window.__KK && window.__KK.syncNow(); } catch (e) {} }, 5200);
    }
    function batal() {
      var sv = root && G && G.cur === 'saved' ? G.saved : null, sb = sv && q1('.g2-act4 [data-g2="batal"]');
      if (sb && !sb.classList.contains('sure')) { sb.classList.add('sure'); sb.textContent = 'Yakin batalkan?'; setTimeout(function () { if (sb.isConnected) { sb.classList.remove('sure'); sb.textContent = 'Batalkan'; } }, 4000); return; }
      if (!lastSaved && sv) { G.saved = null; sv.ids.forEach(function (id) { if (S.tx[id] && S.tx[id].Status === 'Aktif') X.cancelTx(id); }); balCache = null; closeG(true); toastMsg('Transaksi dibatalkan'); return; }
      if (!lastSaved) return; var info = lastSaved; lastSaved = null; clearTimeout(syncT); clearTimeout(undoT);
      info.ids.forEach(function (id) { delete S.tx[id]; if (window.__G2TX) delete window.__G2TX[id]; });
      S.queue = S.queue.filter(function (o) { return !(o.body && o.body.tx && info.ids.indexOf(o.body.tx.id) >= 0); }); balCache = null;
      var t = document.getElementById('g2t'); if (t && t.className) { t.innerHTML = '<span>Dibatalkan</span>'; setTimeout(function () { t.className = ''; }, 1400); }
      X.render(); if (root && G && G.saved === info) { closeG(true); toastMsg('Transaksi dibatalkan'); try { X.syncNow && X.syncNow(); } catch (e) {} }
    }
    function fresh() { var gs = G; G = newG(); G.full = gs.full; G.pasangan = gs.pasangan; var L = q1('.g2-tj'); if (L) L.hidden = true; root.classList.remove('tjon'); msgsEl().innerHTML = ''; fit(); setTimeout(function () { if (root && G) ask('jenis'); }, rm() ? 0 : 160); sideUpdate(); }
    function duplikat() { var sn = G.saved && G.saved.snap; if (!sn) return; var gs = G; G = newG(); G.full = gs.full; G.pasangan = gs.pasangan; G.jenis = sn.jenis; G.d = JSON.parse(JSON.stringify(sn.d)); G.d.tgl = ''; G.d.jam = ''; seq().forEach(function (s) { G.done[s] = true; }); G.skip = {tgl: true, jam: true}; if (!G.d.tgl) G.done.tgl = true; replay(); balCache = null; proceed(); }

    /* ---------- draf ---------- */
    function draftSave() { try { localStorage.setItem('g2.draft.' + user(), JSON.stringify({jenis: G.jenis, d: G.d, done: G.done, skip: G.skip})); } catch (e) {} pill(); }
    function clearDraft() { try { localStorage.removeItem('g2.draft.' + user()); } catch (e) {} pill(); }
    /* pil draf di atas bilah bawah: tampil selama ada draf dan Catat tertutup */
    var PASK = false, PSIG = '';
    function pill() {
      var bar = document.getElementById('m-bar'), e = document.getElementById('g2p'), dr = root || window.innerWidth >= 1100 || document.getElementById('lg') || !bar || !bar.getClientRects().length ? null : draftGet();
      document.documentElement.classList.toggle('g2p-on', !!dr);
      if (!dr) { if (e) e.remove(); PSIG = ''; PASK = false; return; }
      document.documentElement.style.setProperty('--g2p-b', Math.round(window.innerHeight - bar.offsetTop + 12) + 'px');
      var d = dr.d || {}, what = d.untuk || d.dari || d.pihak || '', sub = [d.jml ? mk(d.jml) : '', what].filter(Boolean).join(' \u00B7 ') || 'Belum ada nominal', sig = [dr.jenis, sub, PASK].join('|');
      if (e && sig === PSIG) return; PSIG = sig;
      if (!e) { e = el('div'); e.id = 'g2p'; e.setAttribute('role', 'region'); e.setAttribute('aria-label', 'Draf transaksi'); document.body.appendChild(e); }
      e.innerHTML = PASK ? '<span class="g2p-t"><b>Buang draf ini?</b><small>' + esc(sub) + '</small></span><button type="button" class="g2p-b" data-g2p="no">Tidak</button><button type="button" class="g2p-b red" data-g2p="del">Buang</button>'
        : '<button type="button" class="g2p-t" data-g2p="go"><b>Draf ' + esc(NAMA[dr.jenis] || 'transaksi') + '</b><small>' + esc(sub) + '</small></button><button type="button" class="g2p-b pri" data-g2p="go">Lanjutkan</button><button type="button" class="g2p-x" data-g2p="ask" aria-label="Buang draf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>';
    }
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-g2p]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); var a = b.getAttribute('data-g2p');
      if (a === 'go') { if (root) return; PRE = null; openG(); G.init = draftLanjut; pill(); return; }
      PASK = a === 'ask'; if (a === 'del') clearDraft(); else pill();
    }, true);
    setInterval(pill, 600);
    function draftLanjut() { var dr = draftGet(); if (!dr) return; G.jenis = dr.jenis; G.d = dr.d; G.done = dr.done; G.skip = dr.skip || {}; replay(); proceed(); }
    function tryClose() {
      if (!G) return closeG(); if (G.saved || G.cur === 'saved') return closeG(true);
      var any = Object.keys(G.done).filter(function (k) { return k !== 'jenis'; }).length > 0 || (G.expr && G.cur === 'jml'); if (!any) return closeG();
      if (q1('.g2-sheet')) return; var sh = el('div', 'g2-sheet'); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', 'Keluar dari Catat');
      var ed = !!G.editId;
      sh.innerHTML = '<div class="g2-shb" data-g2="shx"></div><div class="g2-shc"><h2 class="g2-h2">' + (ed ? 'Keluar tanpa menyimpan perubahan?' : 'Keluar sebelum simpan?') + '</h2><p class="g2-shp">' + (ed ? 'Transaksi aslinya tidak berubah.' : 'Draf bisa dilanjutkan saat membuka Catat lagi.') + '</p>' +
        (ed ? '<div class="g2-act"><button type="button" class="g2-x g2-xr" data-g2="shbuang">Keluar</button><button type="button" class="g2-x g2-xp" data-g2="shx">Lanjut mengubah</button></div>'
          : '<div class="g2-act"><button type="button" class="g2-x g2-xr" data-g2="shbuang">Buang</button><button type="button" class="g2-x g2-xp" data-g2="shdraf">Simpan draf</button></div><button type="button" class="g2-x" data-g2="shx">Lanjut mengisi</button>') + '</div>';
      root.appendChild(sh); requestAnimationFrame(function () { sh.classList.add('on'); }); try { sh.querySelector('.g2-xp').focus({preventScroll: true}); } catch (e) {}
    }
    function shClose() { var s = q1('.g2-sheet'); if (s) s.parentNode.removeChild(s); }

    /* ---------- keyboard dan viewport ---------- */
    function kbNotify(open) { try { if (window.parent && window.parent !== window && window.parent.__G1DEV && window.parent.__G1DEV.kb) window.parent.__G1DEV.kb(open); } catch (e) {} }
    function fit() {
      if (!root) return; var vv = window.visualViewport, h = vv ? vv.height : window.innerHeight;
      root.style.height = h + 'px'; root.style.top = (vv ? vv.offsetTop : 0) + 'px'; root.style.setProperty('--g2h', h + 'px');
      if (G && (!G.full || h > G.full)) G.full = h;
      scrollEnd();
    }
    function isTxt(e) { return e && e.tagName === 'INPUT' && e.type !== 'date'; }

    /* ---------- buka, tutup ---------- */
    /* ---------- v6.1.2: sisa budget saat memilih kategori ---------- */
    var BGC = {k: '', v: null};
    function bgAmt() { var d = G.d; if (G.jenis === 'keluar' && d.mode === 'bayarin' && !G.done.bagi) return 0; return myAmt() || 0; }
    /* satu kali hitung per layar: semua pos bulan ini dengan pemakaiannya, tanpa transaksi yang sedang diubah */
    function bgLines() {
      var sp = posSpec(); if (!sp || !X.b5 || !X.b5.posFor || G.jenis === 'transfer') return null;
      var k = [G.jenis, sp.Waktu.substr(0, 7), user(), S.rev || 0, Object.keys(S.tx).length, G.editId || ''].join('|') + '|' + Math.floor(Date.now() / 1500); if (BGC.k === k) return BGC.v;
      var v = null; try {
        var inf = X.b5.posFor(sp, {ignoreId: G.editId}), D = X.b5.eff(inf.own, inf.k).d, by = {}; if (D && inf.state !== 'nodoc') { D.lines.forEach(function (l) { by[l.id] = l; });
          v = inf.lines.map(function (c) { var l = by[c.id] || {}; return {id: c.id, n: c.n, g: l.kode ? grupOf(l.kode) : l.cat, kode: l.kode || '', pagu: c.pagu, used: c.used}; }); }
      } catch (e) { v = null; }
      BGC = {k: k, v: v}; return v;
    }
    function bgState(L) {
      if (!L.length) return {st: 'none'};
      var p = 0, u = 0, amt = bgAmt(); L.forEach(function (l) { p += l.pagu; u += l.used; });
      var sisa = p - u, w = 80; try { w = X.bu.cfg().warn || 80; } catch (e) {}
      if (G.jenis === 'masuk') return {st: sisa <= 0 ? 'done' : 'goal', sisa: sisa};
      return {st: sisa < 0 ? 'over' : sisa === 0 ? 'zero' : amt > sisa ? 'short' : p > 0 && (u + amt) / p * 100 >= w ? 'warn' : 'ok', sisa: sisa, kur: amt - sisa};
    }
    function bgKat(g) { var L = bgLines(); return L ? bgState(L.filter(function (l) { return l.g === g; })) : null; }
    /* subkategori: pos yang akan dipakai app untuk kode itu, sama dengan yang tampil di Tinjau */
    function bgSub(code) {
      var L = bgLines(); if (!L) return null; var g = grupOf(code); if (!L.some(function (l) { return l.g === g; })) return {st: 'none'};
      try { var sp = posSpec(); sp.KodeAkun = code; sp.Kategori = g; sp.Tag = ''; var f = X.b5.posFor(sp, {ignoreId: G.editId}); return f.line ? Object.assign(bgState([{pagu: f.line.pagu, used: f.line.used}]), {n: f.line.n, id: f.line.id}) : {st: 'none'}; } catch (e) { return null; }
    }
    function bgTxt(b) {
      if (!b) return {a: '', b: '', c: ''};
      switch (b.st) {
        case 'none': return {a: '', b: 'Belum ada budget', c: ''};
        case 'done': return {a: 'Tercapai', b: b.sisa < 0 && !hide() ? 'lebih ' + rp(-b.sisa) : 'target bulan ini', c: 'pos'};
        case 'goal': return {a: 'Kurang ' + mk(b.sisa), b: 'dari target', c: ''};
        case 'over': return {a: hide() ? 'Sudah lewat' : 'Lewat ' + rp(-b.sisa), b: 'budget sudah habis', c: 'neg'};
        case 'zero': return {a: 'Sisa ' + mk(0), b: 'budget sudah habis', c: 'neg'};
        case 'short': return {a: 'Sisa ' + mk(b.sisa), b: hide() ? 'tidak cukup' : 'kurang ' + rp(b.kur), c: 'neg'};
        case 'warn': return {a: 'Sisa ' + mk(b.sisa), b: 'hampir habis', c: 'wrn'};
      }
      return {a: 'Sisa ' + mk(b.sisa), b: '', c: ''};
    }
    function bgRow(act, v, l, why, on, b) {
      var t = bgTxt(b); return '<button type="button" class="g2-r g2-ar g2-br' + (on ? ' on' : '') + '" data-g2="' + act + '" data-v="' + esc(v) + '" aria-pressed="' + (!!on) + '"><span class="g2-an"><b>' + esc(l) + '</b>' + (why ? '<small>' + esc(why) + '</small>' : '') + '</span><span class="g2-am ' + t.c + '">' + (t.a ? '<b>' + esc(t.a) + '</b>' : '') + (t.b ? '<small>' + esc(t.b) + '</small>' : '') + '</span></button>';
    }
    function bgNote() { return bgLines() ? '' : '<p class="g2-hl g2-bn">Budget bulan ini belum dibuat, jadi sisanya belum bisa ditampilkan.</p>'; }
    function bgBad(b) { return !!b && (b.st === 'over' || b.st === 'zero' || b.st === 'short'); }
    /* tanya dulu bila tidak cukup. act: kat, sub, atau simpan */
    function bgAsk(act, v, nm, b) {
      if (q1('.g2-sheet')) return; var sv = act === 'simpan', h = b.st === 'short' ? 'Budget ' + nm + ' tidak cukup' : 'Budget ' + nm + ' sudah habis', am = bgAmt();
      var rows = hide() ? '' : '<div class="g2-bgq">' + [['Sisa budget', (b.sisa < 0 ? '\u2212' : '') + rp(Math.abs(b.sisa))]].concat(am ? [[G.d.mode === 'bayarin' ? 'Bagianmu' : 'Pengeluaran ini', rp(am)], ['Setelah dicatat', '\u2212' + rp(Math.abs(b.sisa - am))]] : []).map(function (x, i) { return '<div class="g2-rw2"><span>' + x[0] + '</span><b' + (i === 2 ? ' class="g2-neg"' : '') + '>' + x[1] + '</b></div>'; }).join('') + '</div>';
      var sh = el('div', 'g2-sheet'); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', h);
      sh.innerHTML = '<div class="g2-shb" data-g2="shx"></div><div class="g2-shc"><h2 class="g2-h2">' + esc(h) + '</h2>' + rows + '<p class="g2-shp">' + (sv ? 'Tetap simpan dengan kategori ini?' : 'Tetap pakai ' + (act === 'kat' ? 'kategori' : 'subkategori') + ' ini?') + '</p><div class="g2-act"><button type="button" class="g2-x" data-g2="' + (sv ? 'bgedit' : 'shx') + '">' + (sv ? 'Ganti kategori' : 'Pilih yang lain') + '</button><button type="button" class="g2-x g2-xp" data-g2="bgok" data-a="' + act + '" data-v="' + esc(v) + '">' + (sv ? 'Tetap simpan' : 'Tetap pakai') + '</button></div></div>';
      root.appendChild(sh); requestAnimationFrame(function () { sh.classList.add('on'); }); try { sh.querySelector('.g2-x').focus({preventScroll: true}); } catch (e) {}
    }
    /* sudah dijawab "tetap" untuk kategori ini dengan nominal yang sama atau lebih besar */
    function bgSaid(g) { return !!(G.bgOk && G.bgOk.g === g && bgAmt() <= G.bgOk.a); }
    function bgSay(g) { G.bgOk = {g: g, a: bgAmt()}; }
    function bgPick(act, v) {
      var d = G.d, g = act === 'kat' ? v : grupOf(v), b = G.jenis !== 'keluar' || d.tag ? null : act === 'kat' ? bgKat(v) : bgSub(v), k = kObj(v) || {};
      if (bgBad(b) && !bgSaid(g)) { bgAsk(act, v, act === 'kat' ? v : (k.SubKategori || k.Kategori), b); return; }
      if (act === 'kat') { d.grup = v; ans('kat'); } else { d.kode = v; ans('sub'); }
    }
    function bgSave() {
      if (G.jenis !== 'keluar' || G.editId || G.d.tag || bgSaid(G.d.grup)) return false;
      var f = posOf(); if (!f || !f.line) return false; var b = bgState([{pagu: f.line.pagu, used: f.line.used}]); if (!bgBad(b)) return false;
      bgAsk('simpan', '', f.line.n, b); return true;
    }

    /* ---------- v6.0.3: pos budget di Tinjau ---------- */
    function posSig() { var d = G.d; return [G.jenis, d.kode || d.grup || '', d.akun2 || '', (d.tgl || today()).substr(0, 7)].join('|'); }
    function posSpec() {
      var j = G.jenis, d = G.d, wk = (d.tgl || today()) + 'T' + (d.jam || nowHM());
      if (j === 'keluar') return {Jenis: 'Expense', KodeAkun: d.kode, Kategori: d.grup, Jumlah: myAmt(), Barang: d.untuk, Toko: d.toko, Catatan: d.cat, Tag: d.tag ? '#' + d.tag : '', Waktu: wk, PemilikDompet: user()};
      if (j === 'masuk') return {Jenis: 'Income', KodeAkun: d.kode, Kategori: d.grup, Jumlah: d.jml, Barang: d.untuk, Toko: d.dari, Catatan: d.cat, Waktu: wk, PemilikDompet: user()};
      if (j === 'transfer') return {Jenis: 'Transfer', Dompet: d.akun, DompetTujuan: d.akun2, Jumlah: d.jml, Waktu: wk, PemilikDompet: user()};
      return null;
    }
    function posOf(auto) {
      var sp = posSpec(); if (!sp || !X.b5 || !X.b5.posFor) return null;
      var link = !auto && G.pos && G.pos.sig === posSig() ? (G.pos.l === 'none' ? 'none' : {l: G.pos.l, i: null, q: 0}) : null;
      try { return X.b5.posFor(sp, {ignoreId: G.editId, link: link}); } catch (e) { return null; }
    }
    function goalName() { try { var g = G.g5 && X.g5 && X.g5.get(G.g5); return g ? g.nama : ''; } catch (e) { return ''; } }
    function budgetRow() {
      var d = G.d, j = G.jenis;
      if (j === 'keluar' && d.tag) return {v: 'Masuk event, di luar budget bulanan', m: true};
      if (j === 'transfer' && (G.g5 || d.dana)) return {s: 'akun2', v: 'Dana tujuan ' + (goalName() || d.dana), m: false};
      var inf = posOf();
      if (!inf || inf.state === 'nodoc') { if (j === 'keluar' && !(X.b5 && X.b5.posFor)) return budgetRowOld(); return {v: 'Belum ada budget bulan ini', m: true}; }
      if (inf.state === 'none') return {v: 'Tanpa pos, di luar budget', m: true};
      if (inf.state === 'nopos') return {v: j === 'transfer' ? 'Bukan setoran ke pos tabungan' : 'Belum ada pos untuk ' + (katName(d.kode) || d.grup) + ', di luar budget', m: true};
      var l = inf.line;
      if (j === 'keluar') { var sisa = l.pagu - l.used - inf.amt, ok = sisa >= 0; return {v: hide() ? l.n + (ok ? ', masih aman' : ', terlampaui') : l.n + ' \u00B7 ' + (ok ? 'sisa ' + rp(sisa) : 'lebih ' + rp(-sisa)), c: ok ? '' : 'g2-neg'}; }
      return {v: l.n + (j === 'transfer' ? ' \u00B7 setoran' : ''), m: false};
    }
    function posNote(h, t) {
      var s0 = el('div', 'g2-sheet'); s0.setAttribute('role', 'dialog'); s0.setAttribute('aria-label', h);
      s0.innerHTML = '<div class="g2-shb" data-g2="shx"></div><div class="g2-shc"><h2 class="g2-h2">' + esc(h) + '</h2><p class="g2-hl">' + esc(t) + '</p><button type="button" class="g2-skip" data-g2="shx">Mengerti</button></div>';
      root.appendChild(s0); requestAnimationFrame(function () { s0.classList.add('on'); }); try { s0.querySelector('.g2-skip').focus(); } catch (e) {}
    }
    function posSheet() {
      var inf = posOf(); if (!inf || q1('.g2-sheet')) return;
      if (inf.state === 'nodoc') { posNote('Belum ada budget', 'Budget bulan ini belum dibuat. Buat dulu di tab Rencana, lalu pos bisa dipilih di sini.'); return; }
      if (inf.tmp) { posNote('Pos dipilih otomatis', 'Budget bulan ini belum diaktifkan, jadi pos mengikuti kategori yang kamu pilih. Setelah budget aktif, pos bisa kamu ganti di sini.'); return; }
      if (!inf.lines.length) { posNote('Belum ada pos', G.jenis === 'masuk' ? 'Budget bulan ini belum punya pos pemasukan. Tambahkan di tab Rencana kalau mau pemasukan ini dihitung.' : G.jenis === 'transfer' ? 'Budget bulan ini belum punya pos tabungan. Tambahkan di tab Rencana kalau mau setoran ini dihitung.' : 'Budget bulan ini belum punya pos pengeluaran.'); return; }
      var au = posOf(true), aid = au && au.line ? au.line.id : '', cur = G.pos && G.pos.sig === posSig() ? G.pos.l : 'auto', j = G.jenis;
      var li = inf.lines.map(function (c) {
        var dt = j === 'keluar' ? (hide() ? '' : 'sisa sekarang ' + rp(Math.max(0, c.pagu - c.used))) : '', on = (cur === c.id) || (cur === 'auto' && aid === c.id);
        return '<button type="button" class="g2-rw g2-pl' + (on ? ' on' : '') + '" data-g2="pospick" data-v="' + esc(c.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span>' + esc(c.n) + (aid === c.id ? ' <em>(otomatis)</em>' : '') + '</span><b>' + esc(dt) + '</b></button>';
      }).join('');
      var sh = el('div', 'g2-sheet'); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', 'Pilih pos budget');
      sh.innerHTML = '<div class="g2-shb" data-g2="shx"></div><div class="g2-shc"><h2 class="g2-h2">Masuk pos budget mana?</h2><div class="g2-plw">' + li + '<button type="button" class="g2-rw g2-pl' + (cur === 'none' ? ' on' : '') + '" data-g2="pospick" data-v="none" aria-pressed="' + (cur === 'none' ? 'true' : 'false') + '"><span>Tanpa pos, di luar budget</span><b></b></button></div><button type="button" class="g2-skip" data-g2="pospick" data-v="auto">Kembali ke otomatis</button><button type="button" class="g2-skip" data-g2="shx">Tutup</button></div>';
      root.appendChild(sh); requestAnimationFrame(function () { sh.classList.add('on'); }); try { sh.querySelector('.g2-pl').focus(); } catch (e) {}
    }
    function applyPos(x) {
      try {
        if (G.g5 && G.jenis === 'transfer' && X.g5 && X.g5.fSaved) { X.g5.fSaved(x, {t: 'trf', g5: {g: G.g5}}); return; }
        var p = G.pos; if (!p || p.sig !== posSig() || !X.b5 || !X.b5.linkTx) return;
        X.b5.linkTx(x, p.l === 'none' ? 'none' : {l: p.l, i: null, q: 0});
      } catch (e) {}
    }
    function toastMsg(m) {
      var t = document.getElementById('g2t'); if (!t) { t = document.createElement('div'); t.id = 'g2t'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
      t.innerHTML = '<span>' + esc(m) + '</span>'; t.className = 'show'; clearTimeout(undoT); undoT = setTimeout(function () { t.className = ''; }, 2400);
    }

    /* ---------- v6.0.3: semua pintu masuk transaksi memakai mode chat ---------- */
    function autoQ(step) { var q = el('div', 'g2-b q'); q.setAttribute('data-step', step); q.textContent = qText(step); msgsEl().appendChild(q); G.asked[step] = true; }
    function preApply(step) {
      if (!PRE || !G || G.done[step]) return false; var d = G.d, v = PRE;
      function fire() { autoQ(step); G.cur = step; ans(step); return true; }
      switch (step) {
        case 'tipe': if (v.tipe) { d.tipe = v.tipe; return fire(); } break;
        case 'jml': if (v.jml > 0) { d.jml = v.jml; d.expr = ''; return fire(); } break;
        case 'untuk': if (v.untuk) { d.untuk = v.untuk; return fire(); } break;
        case 'toko': if (v.toko) { d.toko = v.toko; return fire(); } break;
        case 'lokasi': if (v.lokasi) { d.lokasi = v.lokasi; return fire(); } break;
        case 'dari': if (v.dari) { d.dari = v.dari; return fire(); } break;
        case 'kat': if (v.grup) { d.grup = v.grup; return fire(); } break;
        case 'sub': if (v.kode && grupOf(v.kode) === d.grup) { d.kode = v.kode; return fire(); } break;
        case 'akun': if (v.akun) { d.akun = v.akun; return fire(); } break;
        case 'akun2': if (v.akun2 && v.akun2 !== d.akun) { d.akun2 = v.akun2; return fire(); } break;
        case 'dana': if (G.g5) { d.dana = goalName() || d.dana; if (d.dana) return fire(); } break;
        case 'pihak': if (v.pihak) { d.pihak = v.pihak; return fire(); } break;
        case 'loan': if (v.loan && C.openLoans(S.tx).some(function (l) { return l.id === v.loan; })) { d.loans = [v.loan]; return fire(); } break;
        case 'tgl': if (v.tgl) { d.tgl = v.tgl; return fire(); } break;
        case 'jam': if (v.jam) { d.jam = v.jam; return fire(); } break;
        case 'cat': if (v.cat) { d.cat = v.cat; return fire(); } break;
      }
      return false;
    }
    function parseInit(init) {
      var jn = init.jenis, sj = init.subJenis, j = '', tipe = '';
      if (jn === 'Expense') j = 'keluar'; else if (jn === 'Income') j = 'masuk'; else if (jn === 'Transfer') j = 'transfer';
      else if (jn === 'Utang/Piutang') { if (sj === 'Pinjam') { j = 'utang'; tipe = 'baru'; } else if (sj === 'Beri pinjaman') { j = 'piutang'; tipe = 'baru'; } else if (sj === 'Bayar utang') { j = 'utang'; tipe = 'pelunasan'; } else if (sj === 'Terima pelunasan') { j = 'piutang'; tipe = 'pelunasan'; } }
      var w = String(init.waktu || ''), v = {jml: Math.round(+init.jumlah) || 0, untuk: String(init.barang || ''), toko: String(init.toko || ''), lokasi: String(init.lokasi || ''), cat: String(init.catatan || ''), agenda: String(init.agenda || ''), tempo: String(init.jatuhTempo || '').substr(0, 10), pihak: String(init.pihak || ''), admin: Math.round(+init.biayaAdmin) || 0, tgl: w.substr(0, 10), jam: w.substr(11, 5), loan: String(init.referensi || ''), tipe: tipe, dari: '', kode: '', grup: '', akun: '', akun2: ''};
      var kd = init.kodeAkun || init.kode || ''; if (kd && kObj(kd)) { v.kode = kd; v.grup = grupOf(kd); }
      var dm = init.dompet; if (dm && S.M.dompet[dm] && S.M.dompet[dm].Pemilik === user()) v.akun = dm;
      var d2 = init.dompetTujuan; if (d2 && S.M.dompet[d2] && d2 !== v.akun) v.akun2 = d2;
      v.tag = (String(init.tag || '').split(/[\s,]+/).filter(Boolean)[0] || '').replace(/^#/, '');
      if (j === 'masuk') { v.dari = v.toko; v.toko = ''; }
      return {j: j, tipe: tipe, v: v};
    }
    function chatOk(init, ex) {
      if (!init || typeof init !== 'object') return false;
      if (ex && (ex.planCb || ex.rec || ex.pd || ex.replaceOp || ex.planTitle || ex.after || ex.planBack)) return false;
      if (init.e5 || init.g5w || init.g5 === 'none' || init.jenis === 'Saldo awal') return false;
      return true;
    }
    function openChat(init, ex) {
      init = init || {}; ex = ex || {}; if (!chatOk(init, ex)) return false;
      var P = parseInit(init), edit = ex.copy ? '' : (ex.edit || ''), copy = !!ex.copy;
      if ((edit || copy) && !P.j) return false;
      if (edit && P.tipe === 'pelunasan') return false;
      if (root) closeG(true);
      PRE = null; openG();
      if (edit || copy) G.init = function () { fillFull(P, edit, copy); };
      else G.init = function () {
        if (typeof init.g5 === 'string' && init.g5 !== 'none') G.g5 = init.g5;
        if (!P.j) { ask('jenis'); return; }
        PRE = P.v; autoQ('jenis'); G.jenis = P.j; ans('jenis');
      };
      return true;
    }
    function fillFull(P, edit, copy) {
      var v = P.v, d = G.d; G.jenis = P.j; d.tipe = P.tipe; if (P.j === 'keluar') d.mode = 'sendiri';
      d.jml = v.jml; d.expr = ''; d.untuk = v.untuk; d.toko = v.toko; d.lokasi = v.lokasi; d.dari = v.dari; d.kode = v.kode; d.grup = v.grup; d.akun = v.akun; d.akun2 = v.akun2; d.admin = v.admin; d.cat = v.cat; d.tag = v.tag; d.agenda = v.agenda; d.pihak = v.pihak; d.tempo = v.tempo;
      if (P.tipe === 'pelunasan' && v.loan && !copy) d.loans = [v.loan];
      if (copy) { G.copy = true; d.tgl = ''; d.jam = ''; if (d.tag && !evs().some(function (e) { return e.tag === d.tag; })) { d.tag = ''; d.agenda = ''; } } else { d.tgl = v.tgl; d.jam = v.jam; }
      G.editId = edit || null;
      if (edit) { try { var old = S.tx[edit], lk = old && X.b5 && X.b5.linkFor && X.b5.linkFor(old); if (lk) G.pos = {l: lk === 'none' ? 'none' : lk.l, sig: posSig()}; } catch (e) {} }
      var HV = {jml: d.jml > 0, mode: !!d.mode, untuk: !!d.untuk, toko: !!d.toko, lokasi: !!d.lokasi, dari: !!d.dari, kat: !!d.grup, sub: !!d.kode, akun: !!d.akun, akun2: !!d.akun2, admin: true, cat: !!d.cat, tag: !!d.tag, agenda: !!d.agenda, tempo: !!d.tempo, tipe: !!d.tipe, pihak: !!d.pihak, loan: d.loans.length > 0, tgl: !!d.tgl, jam: !!d.jam};
      var SK = {toko: 1, lokasi: 1, dari: 1, cat: 1, tag: 1, agenda: 1, tempo: 1, dana: 1, tgl: 1, jam: 1, untuk: 1};
      seq().forEach(function (st) {
        if (st === 'jenis') { G.done.jenis = true; return; }
        if (HV[st]) { G.done[st] = true; if (st === 'admin' && !d.admin) G.skip.admin = true; }
        else if (SK[st]) { G.done[st] = true; G.skip[st] = true; }
      });
      replay(); balCache = null; proceed();
    }
    X.g2pre = function (j, akun) { openChat({jenis: j === 'keluar' ? 'Expense' : j === 'masuk' ? 'Income' : 'Transfer', dompet: akun}, {}); };
    X.g2open = openChat;
    X.g2back = function () { if (!root) return false; if (q1('.g2-sheet')) shClose(); else tryClose(); return true; };
    if (X.m5c && X.m5c.open) { var mo0 = X.m5c.open; X.m5c.open = function (init, ex) { if (openChat(init, ex)) return; return mo0.apply(this, arguments); }; }
    var of1 = X.openForm; X.openForm = function (init, ex) { ex = ex || {}; if (init && init.jenis && (ex.edit || ex.copy || (!ex.planCb && !ex.rec && !ex.pd && !ex.replaceOp)) && openChat(init, ex.copy ? {copy: 1} : ex.edit ? {edit: ex.edit} : ex)) { try { X.closeOverlays && X.closeOverlays(); } catch (e) {} return; } return of1.apply(this, arguments); };
    (function () {
      var A = X.A; if (!A) return;
      function wr(k, fn) { var o = A[k]; if (!o) return; A[k] = function (el) { if (fn(el)) { try { X.closeOverlays && X.closeOverlays(); } catch (e) {} return; } return o.apply(this, arguments); }; }
      wr('add', function () { return openChat({jenis: 'Expense'}, {}); });
      wr('loan-new', function (el) { return openChat({jenis: 'Utang/Piutang', subJenis: el.dataset.v === 'Piutang' ? 'Beri pinjaman' : 'Pinjam'}, {}); });
      wr('loan-pay', function (el) { var l = C.openLoans(S.tx).filter(function (x) { return x.id === el.dataset.id; })[0]; if (!l) return false; return openChat({jenis: 'Utang/Piutang', subJenis: l.kind === 'Piutang' ? 'Terima pelunasan' : 'Bayar utang', referensi: l.id, pihak: l.pihak, jumlah: l.sisa}, {}); });
    })();
    function openG() {
      if (root) return; G = newG(); balCache = null;
      root = el('div'); root.id = 'g2'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Catat'); root.setAttribute('data-user', isM() ? 'manjiro' : 'mukijo');
      root.innerHTML = '<div class="g2-tp"><div class="g2-top"><button type="button" class="g2-ib" data-g2="back" aria-label="Pertanyaan sebelumnya"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h1 class="g2-ti">Catat</h1><span class="g2-pg" aria-live="polite"></span><button type="button" class="g2-ib g2-cl" data-g2="keluar" aria-label="Keluar dari Catat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div></div>' +
        '<div class="g2-main"><div class="g2-col"><div class="g2-chat" role="log" aria-live="polite" aria-label="Percakapan Catat"><div class="g2-msgs"></div></div><div class="g2-dock off"></div><div class="g2-tj" hidden></div></div><aside class="g2-side" aria-label="Ringkasan"></aside></div>';
      document.body.appendChild(root); document.documentElement.classList.add('g2-open');
      requestAnimationFrame(function () { root.classList.add('on'); }); fit(); sideUpdate();
      var ch0 = chatEl(), stick = true; ch0.addEventListener('scroll', function () { stick = ch0.scrollHeight - ch0.scrollTop - ch0.clientHeight < 60; });
      if (window.ResizeObserver) new ResizeObserver(function () { if (stick) ch0.scrollTop = ch0.scrollHeight; }).observe(ch0);
      var g0 = G; setTimeout(function () { if (root && G && G === g0) { if (G.init) { var f0 = G.init; G.init = null; f0(); } else ask('jenis'); } }, rm() ? 0 : 220);
    }
    function closeG(done) {
      if (!root) return; var r = root; root = null; G = null; PRE = null; clearInterval(phT); clearTimeout(phT2); setTimeout(pill, 60); r.classList.remove('on'); document.documentElement.classList.remove('g2-open'); kbNotify(false);
      setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 200);
      var b = document.querySelector('#m-bar .m-tab[data-m="catat"]'); if (b && !done) try { b.focus({preventScroll: true}); } catch (e) {}
    }

    /* ---------- peristiwa ---------- */
    document.addEventListener('click', function (e) {
      var cb = e.target.closest && e.target.closest('#m-bar .m-tab[data-m="catat"]');
      if (cb) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!root) openG(); return; }
      var ex = e.target.closest && e.target.closest('[data-g2]'); if (!ex) return; var a = ex.getAttribute('data-g2'), v = ex.getAttribute('data-v');
      if (a === 'batal') { batal(); return; }
      if (!root || !G) return; var d = G.d;
      if (a === 'shx') { shClose(); return; } if (a === 'shdraf') { draftSave(); shClose(); closeG(); return; } if (a === 'shbuang') { if (!(G && G.editId)) clearDraft(); shClose(); closeG(); return; }
      if (G.busy && a !== 'close') return;
      if (a === 'close') tryClose();
      else if (a === 'back') back();
      else if (a === 'keluar') tryClose();
      else if (a === 'cancel-edit') { G.edit = null; [].forEach.call(msgsEl().querySelectorAll('.editing'), function (b) { b.classList.remove('editing'); }); proceed(); }
      else if (a === 'edit' && v === 'pos') { posSheet(); }
      else if (a === 'pospick') { G.pos = v === 'auto' ? null : {l: v, sig: posSig()}; shClose(); if (G.tj) showTinjau(); }
      else if (a === 'edit') { if (v === 'jenis') { edit('jenis'); } else edit(v); }
      else if (a === 'jenis') pickJenis(v);
      else if (a === 'tipe') { if (G.done.tipe && d.tipe !== v) restartTipe('tipe', v); else { d.tipe = v; ans('tipe'); } }
      else if (a === 'mode') { if (G.done.mode && d.mode !== v) { d.mode = v; d.pihaks = []; d.bagi = {}; d.tempo = ''; removeStep('pihak'); removeStep('bagi'); removeStep('tempo'); } else d.mode = v; ans('mode'); }
      else if (a === 'quick') quick(+ex.getAttribute('data-i'));
      else if (a === 'kp') kp(v);
      else if (a === 'calcsend') calcSend();
      else if (a === 'calctoggle') { G.calc = !G.calc; try { localStorage.setItem('g2.calc', G.calc ? '1' : '0'); } catch (x) {} if (!G.calc && hasOp()) { var cv = evalE(G.expr); G.expr = (!isNaN(cv) && cv > 0) ? String(Math.round(cv)) : ''; G.exprKeep = ''; } setErr(''); var keepE = G.expr; renderDock('jml'); G.expr = keepE; calcDisp(); }
      else if (a === 'semua') { G.expr = v; G.exprKeep = ''; setErr(''); calcDisp(); }
      else if (a === 'sug') { var bs = barangSaran((q1('#g2-in') || {}).value || '')[+ex.getAttribute('data-i')]; if (bs) { d.untuk = bs.nama; ans('untuk'); } }
      else if (a === 'hab') { var hs = ex.getAttribute('data-s'); if (hs && v) { d[hs] = v; ans(hs); } }
      else if (a === 'kat') bgPick('kat', v);
      else if (a === 'sub') bgPick('sub', v);
      else if (a === 'bgok') { var ba = ex.getAttribute('data-a'); bgSay(ba === 'kat' ? v : ba === 'sub' ? grupOf(v) : d.grup); shClose(); if (ba === 'simpan') simpan(false); else bgPick(ba, v); }
      else if (a === 'bgedit') { shClose(); edit('kat'); }
      else if (a === 'pick') { if (G.dockStep === 'akun2') d.akun2 = v; else d.akun = v; ans(G.dockStep); }
      else if (a === 'pasangan') { G.pasangan = !G.pasangan; renderDock(G.dockStep); }
      else if (a === 'pihak') { d.pihak = v; ans('pihak'); }
      else if (a === 'ptog') { var i = d.pihaks.indexOf(v); if (i >= 0) d.pihaks.splice(i, 1); else d.pihaks.push(v); renderDock('pihak'); }
      else if (a === 'pdone') { if (!d.pihaks.length) return; d.bagi = {}; removeStep('bagi'); ans('pihak'); }
      else if (a === 'rata') { bagiRata(); renderDock('bagi'); }
      else if (a === 'bagidone') { var er = validate(); if (er) { setErr(er); return; } ans('bagi'); }
      else if (a === 'loan') { var ix = d.loans.indexOf(v); if (ix >= 0) d.loans.splice(ix, 1); else d.loans.push(v); renderDock('loan'); }
      else if (a === 'loanall') { var al = C.openLoans(S.tx).filter(function (x) { return x.kind === loanKind() && x.pihak === d.pihak && x.pemilik === user(); }); d.loans = al.length === d.loans.length ? [] : al.map(function (x) { return x.id; }); renderDock('loan'); }
      else if (a === 'ldone') { if (d.loans.length) ans('loan'); }
      else if (a === 'pakaisisa') { var lt2 = loanTotal(); if (lt2) { d.jml = lt2; d.expr = ''; ans('jml'); } }
      else if (a === 'admin') { d.admin = Number(v); ans('admin', !d.admin); }
      else if (a === 'dana') { d.dana = v; ans('dana'); }
      else if (a === 'tag') { d.tag = v; d.agenda = ''; removeStep('agenda'); ans('tag'); }
      else if (a === 'agenda') { d.agenda = v; ans('agenda'); }
      else if (a === 'tgl') { d.tgl = v; G.calFor = ''; G.cal = null; ans('tgl', !v); }
      else if (a === 'jam') { d.jam = ''; ans('jam', true); }
      else if (a === 'jampakai') { d.jam = pad2(G.wh.h) + ':' + pad2(G.wh.m); ans('jam'); }
      else if (a === 'tempo') { d.tempo = v; G.calFor = ''; G.cal = null; ans('tempo'); }
      else if (a === 'calo') { G.calFor = G.calFor === v ? '' : v; G.cal = null; renderDock(G.dockStep); }
      else if (a === 'calm') { var c = G.cal; c.m += Number(v); if (c.m < 0) { c.m = 11; c.y--; } if (c.m > 11) { c.m = 0; c.y++; } renderDock(G.dockStep); }
      else if (a === 'cald') { if (G.dockStep === 'tgl') { d.tgl = v; G.calFor = ''; G.cal = null; ans('tgl'); } else { d.tempo = v; G.calFor = ''; G.cal = null; ans('tempo'); } }
      else if (a === 'skip') skipOpt();
      else if (a === 'tclose') { if (G.editId || G.copy) closeG(true); else tryClose(); }
      else if (a === 'simpan') { if (!bgSave()) simpan(false); }
      else if (a === 'simpan2') simpan(true);
      else if (a === 'lagi') fresh();
      else if (a === 'dup') duplikat();
      else if (a === 'selesai') closeG(true);
      else if (a === 'draftlanjut') draftLanjut();
      else if (a === 'draftbuang') { clearDraft(); renderDock('jenis'); }
    }, true);
    function skipOpt() {
      var st = G.dockStep, d = G.d, mp = {toko: 'toko', lokasi: 'lokasi', dari: 'dari', cat: 'cat'};
      if (mp[st]) d[mp[st]] = ''; if (st === 'tag') { d.tag = ''; d.agenda = ''; } if (st === 'dana') d.dana = ''; ans(st, true);
    }
    document.addEventListener('mousedown', function (e) { if (!root) return; var b = e.target.closest && e.target.closest('.g2-dock button, .g2-dock .g2-c'); if (b && isTxt(document.activeElement)) e.preventDefault(); }, true);
    var lastSub = 0;
    function doSubmit() { var n = Date.now(); if (n - lastSub < 60) return; lastSub = n; submitText(); }
    document.addEventListener('submit', function (e) { if (!root || !e.target.getAttribute || !e.target.getAttribute('data-g2form')) return; e.preventDefault(); doSubmit(); }, true);
    document.addEventListener('keydown', function (e) { if (!root || !G || !e.target || e.target.id !== 'g2-in') return; if ((e.key === 'Enter' || e.keyCode === 13) && !e.isComposing) { e.preventDefault(); e.stopPropagation(); doSubmit(); } }, true);
    document.addEventListener('click', function (e) { if (!root || !G || !e.target.closest) return; var b = e.target.closest('#g2 .g2-send'); if (b && b.form && b.form.getAttribute('data-g2form')) { e.preventDefault(); doSubmit(); } }, true);
    function submitText() {
      var st = G.dockStep, d = G.d, inp = q1('#g2-in'), v = inp ? inp.value.trim() : '';
      if (st === 'untuk') { if (!v) { setErr('Isi dulu. Ketik, atau pilih saran di atas.'); return; } d.untuk = v; ans('untuk'); }
      else if (st === 'toko' || st === 'lokasi' || st === 'dari' || st === 'cat') { if (!v) { if (st === 'toko' || st === 'lokasi' || st === 'dari') { setErr('Isi dulu, tidak boleh kosong.'); return; } skipOpt(); return; } d[st] = v; ans(st); }
      else if (st === 'akun' || st === 'akun2') { var l = S.M.dompetAktif.filter(function (w) { return w.Nama.toLowerCase().indexOf(v.toLowerCase()) >= 0 && (w.Pemilik === user() || G.pasangan); }); if (!v || !l.length) { setErr(v ? 'Tidak ada akun yang cocok.' : 'Ketik nama akun, atau pilih dari daftar.'); return; } var pick = l[0].Nama; if (st === 'akun2') d.akun2 = pick; else d.akun = pick; ans(st); }
      else if (st === 'pihak') { var p = pihakPool().filter(function (x) { return x.Nama.toLowerCase().indexOf(v.toLowerCase()) >= 0; }); if (!v || !p.length) { setErr('Nama tidak ditemukan. Nama baru ditambah dari Daftar.'); return; } d.pihak = p[0].Nama; ans('pihak'); }
      else if (st === 'admin') { var n = Number(v.replace(/\D/g, '')) || 0; if (!n) { setErr('Isi angkanya, atau pilih salah satu di atas.'); return; } d.admin = n; ans('admin'); }
    }
    document.addEventListener('input', function (e) {
      if (!root || !G) return; var t = e.target;
      if (t.id === 'g2-in') {
        t.parentNode.classList.toggle('has', !!t.value); setErr(''); var q = t.value.trim();
        if (G.dockStep === 'untuk') { var s = q1('#g2-sug'); if (s) s.innerHTML = sugHTML(q); }
        else if (G.dockStep === 'akun' || G.dockStep === 'akun2') { var a = q1('#g2-al'); if (a) a.innerHTML = akunList(G.dockStep, q); }
        else if (G.dockStep === 'pihak') { var p = q1('#g2-pl'); if (p && !multi()) p.innerHTML = pihakHTML(q); }
        else if (G.dockStep === 'admin') { var n = Number(t.value.replace(/\D/g, '')) || 0; t.value = n ? nf(n) : ''; }
      } else if (t.classList && t.classList.contains('g2-bi')) { var n2 = Number(t.value.replace(/\D/g, '')) || 0; t.value = n2 ? nf(n2) : ''; G.d.bagi[G.d.pihaks[+t.getAttribute('data-p')]] = n2; bagiSum(); }
    }, true);
    document.addEventListener('mousedown', function (e) { if (!root || !G) return; var t = e.target; if (t.closest && t.closest('#g2 button') && isTxt(document.activeElement)) e.preventDefault(); }, true);
    document.addEventListener('focusin', function (e) { if (root && isTxt(e.target)) { kbNotify(true); setTimeout(fit, 60); } });
    document.addEventListener('focusout', function (e) { if (root && isTxt(e.target)) setTimeout(function () { if (!isTxt(document.activeElement)) { kbNotify(false); fit(); } }, 80); });
    document.addEventListener('keydown', function (e) {
      if (!root || !G) return;
      if (e.key === 'Escape') { if (q1('.g2-sheet')) shClose(); else tryClose(); e.preventDefault(); return; }
      if (e.key === 'Tab') { var f = [].slice.call(root.querySelectorAll('button:not([disabled]),input,[tabindex="0"]')).filter(function (x) { return x.offsetParent !== null && x.tabIndex >= 0; }); if (f.length) { var i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); } } return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return; var inField = isTxt(document.activeElement) || (document.activeElement && document.activeElement.classList.contains('g2-wc'));
      if (G.dockStep === 'jml' && !G.tj && !inField) {
        var map = G.calc ? {'*': '\u00D7', x: '\u00D7', X: '\u00D7', '/': '\u00F7', '-': '\u2212', '+': '+', '(': '(', ')': ')'} : {};
        if (/^\d$/.test(e.key)) { kp(e.key); e.preventDefault(); } else if (map[e.key]) { kp(map[e.key]); e.preventDefault(); } else if (e.key === 'Backspace') { kp('del'); e.preventDefault(); } else if (e.key === 'Enter') { calcSend(); e.preventDefault(); } else if (e.key === '=' && G.calc) { kp('='); e.preventDefault(); } else if (e.key === 'c' || e.key === 'C') { kp('C'); e.preventDefault(); }
        return;
      }
      if (inField || G.busy) return;
      if (e.key === '/') { var i2 = q1('#g2-in'); if (i2) { i2.focus(); e.preventDefault(); } }
      else if (e.key === '?') { var hp = q1('.g2-help'); if (hp) hp.parentNode.removeChild(hp); else { var hh = el('div', 'g2-help'); hh.setAttribute('role', 'status'); hh.innerHTML = '<b>Pintasan papan ketik</b><span><kbd>1</kbd>\u2013<kbd>9</kbd> pilih pilihan ke-n</span><span><kbd>/</kbd> ke kolom cari atau ketik</span><span><kbd>C</kbd> kosongkan kalkulator</span><span><kbd>Esc</kbd> tutup Catat</span>'; root.appendChild(hh); } e.preventDefault(); }
      else if (/^[1-9]$/.test(e.key) && !G.tj) { var opts = [].slice.call(dockEl().querySelectorAll('.g2-di button[data-g2="jenis"],.g2-di button.g2-r,.g2-di .g2-c')).filter(function (x) { return x.offsetParent !== null; }); var o = opts[+e.key - 1]; if (o) { o.click(); e.preventDefault(); } }
      else if (e.key === 'Enter' && G.tj) { var sv = q1('[data-g2="simpan"]'); if (sv) { sv.click(); e.preventDefault(); } }
    });
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', fit); window.visualViewport.addEventListener('scroll', fit); }
    window.addEventListener('resize', fit);
  }
})();
