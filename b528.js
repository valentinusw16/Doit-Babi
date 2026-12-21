if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['b528'] = '5.3.0';
/* Do it v5.2.8 - modul Budget baru (HP): budget bulanan PER PEMILIK, disimpan sebagai rekam 'budget5' (satu per pemilik-bulan,
   server tidak berubah). Baris: Terjadwal (nominal + tanggal; bulanan/mingguan; nominal tetap/perkiraan), Rincian (item × jumlah × satuan
   × harga × kali/bulan), Perkiraan, Potensi (pemasukan tidak pasti), Tabungan (transfer ke akun penampung Goals). Status Draf → Menunggu
   persetujuan → Aktif; belum disetujui saat bulan mulai → Sementara (salinan bulan aktif terakhir, atau dari budget lama).
   Pindah dana / Tambah dana (riwayat + notifikasi pasangan), arus kas, Penyusunan 6 langkah, persetujuan (+ WhatsApp), Laporan,
   field "Masuk budget" di Form Catat (hubungan transaksi disimpan di dokumen budget, bukan di kolom transaksi). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.x42 || !X.a5 || !X.rc) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, A = X.a5, rc = X.rc, IC = A.IC, M4 = X.m4.state;
  var T5 = 'tampilan', JB = 'budget5';   /* server hanya menerima tipe rencana yang dikenal: simpan sebagai 'tampilan' ber-jenis budget5 */
  function L(a, b) { return S.pref && S.pref.lang === 'en' ? b : a; }
  function $(s) { return document.querySelector(s); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function P(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var I = {swap: P('<path d="M4 8h14l-3-3M20 16H6l3 3"/>'), chart: P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), lock: P('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    ok: P('<path d="M5 12l5 5 9-10"/>'), x: P('<path d="M6 6l12 12M18 6 6 18"/>'), warn: P('<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>'), cal: P('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    wallet: P('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 9h15"/>'), piggy: P('<path d="M5 11a7 6 0 0 1 13-2h2v4l-2 1-1 3h-2l-1-2H9l-1 2H6l-1-3a4 4 0 0 1 0-3zM15 9h.01"/>'),
    wand: P('<path d="M5 19 17 7M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>'), wa: P('<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2 2.5 4.2 4.5 4.5l1.2-1.2 2 1-.6 1.6c-3.6.4-8-4-7.6-7.6l1.6-.6 1 2z"/>'),
    send: P('<path d="M4 12 20 4l-6 16-3-7z"/>'), user: P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'), list: P('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>')};
  var MF = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var DY = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'], WDN = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  var COL = ['#2a62b0', '#c0533b', '#2f8f8a', '#7c4d96', '#6d8a4f', '#a04a6a', '#8a6a2f', '#3f6aa8', '#b5452f', '#5b4a86'];
  function colOf(n) { var h = 0, i; n = String(n || ''); for (i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 997; return COL[h % COL.length]; }
  var rp = A.rp, hid = A.hid;
  function rpn(n) { return (n < 0 ? '−' : '') + rp(n); }
  function jt(n) { n = +n || 0; return n < 0 ? '−' + rp(-n) : rp(n); }
  function jn(n) { if (hid()) return '•••'; var t = String(Math.round(Math.abs(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '−' : '') + t; }
  function nq(n) { return String(Math.round(n * 100) / 100).replace('.', ','); }
  function num(v) { return Math.max(0, Math.round(+String(v == null ? '' : v).replace(/[^\d]/g, '')) || 0); }
  function dec(v) { return Math.max(0, +String(v == null ? '' : v).replace(',', '.').replace(/[^\d.]/g, '') || 0); }
  function sum(a, f) { return a.reduce(function (t, x) { return t + (f(x) || 0); }, 0); }
  function today() { return C.todayLocal(); }
  function curK() { return today().substr(0, 7); }
  function addM(k, n) { var d = new Date(+k.substr(0, 4), +k.substr(5, 2) - 1 + n, 1); return d.getFullYear() + '-' + p2(d.getMonth() + 1); }
  function dim(k) { return new Date(+k.substr(0, 4), +k.substr(5, 2), 0).getDate(); }
  function mLab(k) { return MF[+k.substr(5, 2) - 1] + ' ' + k.substr(0, 4); }
  function wdOf(k, d) { var g = new Date(+k.substr(0, 4), +k.substr(5, 2) - 1, d).getDay(); return g === 0 ? 7 : g; }
  function wDays(k, w) { var o = [], n = dim(k), d; for (d = 1; d <= n; d++) if (wdOf(k, d) === +w) o.push(d); return o; }
  function dayIn(k) { var c = curK(); return k < c ? dim(k) : k > c ? 0 : +today().substr(8, 2); }
  function me() { return S.cfg && S.cfg.user || ''; }
  function users() { return (S.M && S.M.users && S.M.users.length ? S.M.users : [me()]); }
  function partner(own) { return users().filter(function (u) { return u !== own; })[0] || ''; }
  function rid() { return 'l' + Math.random().toString(36).slice(2, 8); }
  function did(own, k) { return 'B5' + k.replace('-', '') + '-' + (String(own).replace(/[^A-Za-z0-9]/g, '').slice(0, 24) || 'x'); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function nz(s) { return String(s || '').trim().toLowerCase(); }
  function kat(kode) { return S.M.katByKode[kode] || null; }
  function dn(s) { return X.dn ? X.dn(s) : s; }

  /* ===================== penyimpanan ===================== */
  var PK = 'doit_b5p', PEND = lsGet(PK, {}), BUSY = {}, FT = null, LK = 'doit_b5l';
  function docs() { var o = {}; rc.list(T5).forEach(function (d) { if (d.jenis === JB) o[d.id] = d; }); Object.keys(PEND).forEach(function (id) { o[id] = Object.assign({}, PEND[id], {id: id}); }); return o; }
  function doc(own, k) { return docs()[did(own, k)] || null; }
  function put(d, now) {
    var id = did(d.pemilik, d.bulan), x = clone(d); delete x.id; delete x._oleh; if (x.lines) x.lines = x.lines.filter(function (l) { return !l.g5; }); x.t = Date.now(); x.oleh = me(); x.jenis = JB; PEND[id] = x; lsSet(PK, PEND); MC = {};
    clearTimeout(FT); FT = setTimeout(flush, now ? 10 : 1200);
  }
  function flush() {
    Object.keys(PEND).forEach(function (id) {
      if (BUSY[id]) return; var data = PEND[id]; BUSY[id] = 1;
      rc.save(T5, data, id).then(function () { if (PEND[id] === data) { delete PEND[id]; lsSet(PK, PEND); } }, function () {}).then(function () { delete BUSY[id]; });
    });
  }
  setInterval(function () { if (Object.keys(PEND).length && navigator.onLine !== false) flush(); }, 30000);
  window.addEventListener('online', function () { flush(); });
  function hasDocs(own) { var p = 'B5'; return Object.keys(docs()).some(function (id) { return id.indexOf(p) === 0 && (!own || docs()[id].pemilik === own); }); }

  /* ===================== dari budget lama ===================== */
  function importOld(own, k) {
    var out = []; if (!X.plan || !X.plan.allBudgetLines) return out;
    var B = X.plan.bud, lines = X.plan.allBudgetLines().filter(function (l) { return !l.pemilik || l.pemilik === own; }), bm;
    try { bm = C2.budgetMonth(lines, S.tx, k, own); } catch (e) { return out; }
    bm.rows.forEach(function (r) {
      var l = r.line, inc = B.lineJenis(l) === 'Income', kode = l.scope === 'sub' ? l.key : '', g = B.lineGroup(l), name = B.lineName(l), tot = Math.round(+r.tersedia || 0);
      var base = {k: inc ? 'in' : 'out', kode: kode, cat: kode ? '' : l.key, g: g, rev: 0}, rows = l.rincian || [], sch = rows.filter(function (q) { return q.fr === 'w' ? +q.hw > 0 : +q.hr > 0; }), rest = rows.filter(function (q) { return sch.indexOf(q) < 0; });
      sch.forEach(function (q) { out.push(Object.assign({}, base, {id: rid(), n: (q.n || '').trim() || name, m: 't', a: +q.j || 0, d: q.fr === 'w' ? 0 : Math.min(99, +q.hr), w: q.fr === 'w' ? +q.hw : 0})); });
      var left = tot - sum(sch, function (q) { return q.fr === 'w' ? (+q.j || 0) * wDays(k, q.hw).length : +q.j || 0; });
      if (inc) { if (!sch.length) out.push(Object.assign({}, base, {id: rid(), n: name, m: +l.hari > 0 ? 't' : 'pot', a: tot, d: +l.hari || 0})); return; }
      if (rest.length) { out.push(Object.assign({}, base, {id: rid(), n: name, m: 'r', items: rest.map(function (q) { return {n: (q.n || '').trim() || name, q: +q.k || 1, u: '', h: +q.j || 0, f: 1}; })})); return; }
      if (!sch.length && +l.hari > 0) out.push(Object.assign({}, base, {id: rid(), n: name, m: 't', a: tot, d: +l.hari}));
      else if (left > 0 || !sch.length) out.push(Object.assign({}, base, {id: rid(), n: name, m: 'p', a: Math.max(0, sch.length ? left : tot)}));
    });
    return out;
  }
  function blank(own, k, lines, from) { return {bulan: k, pemilik: own, status: 'draf', langkah: [0, 0, 0, 0, 0, 0], lines: lines || [], links: {}, hist: [], tdUsed: 0, from: from || ''}; }
  function latestAktif(own, k) { var D = docs(), best = null; Object.keys(D).forEach(function (id) { var d = D[id]; if (d.pemilik === own && d.status === 'aktif' && d.bulan < k && (!best || d.bulan > best.bulan)) best = d; }); return best; }
  function template(own, k) {
    var b = latestAktif(own, k); if (b) { var ls = clone(b.lines); ls.forEach(function (l) { l.rev = 0; }); return {lines: ls, from: b.bulan}; }
    return {lines: importOld(own, k), from: 'lama'};
  }
  /* budget yang berlaku untuk pemilik & bulan: aktif, atau sementara */
  function eff(own, k) { var r = eff0(own, k), gl = X.g5 ? X.g5.budLines(own, k) : []; if (r.d && gl.length) r.d = Object.assign({}, r.d, {lines: r.d.lines.filter(function (l) { return !l.g5; }).concat(gl)}); return r; }
  function eff0(own, k) {
    var d = doc(own, k); if (d && d.status === 'aktif') return {d: d, st: 'aktif'};
    var t = template(own, k); if (!t.lines.length) return {d: null, st: 'none', draft: d};
    var x = blank(own, k, t.lines, t.from); x.status = 'tmp'; x.links = (d && d.links) || {}; return {d: x, st: 'tmp', from: t.from, draft: d};
  }
  /* bulan target Penyusunan */
  function target(own) { var c = curK(), d = doc(own, c); return d && d.status === 'aktif' ? addM(c, 1) : c; }
  var DRC = {};
  function draft(own, k) {
    var d = doc(own, k); if (d && d.status !== 'aktif') return d; if (d) return d;
    var key = own + '|' + k; if (DRC[key]) return DRC[key];
    var t = template(own, k); return (DRC[key] = blank(own, k, t.lines, t.from));
  }
  function saveDraft(d) { DRC = {}; put(d); }

  /* ===================== perhitungan ===================== */
  function base(l, k) { if (l.m === 'r') return sum(l.items || [], function (i) { return (+i.q || 0) * (+i.h || 0) * (+i.f || 1); }); if (l.m === 't' && +l.w > 0) return (+l.a || 0) * wDays(k, l.w).length; return +l.a || 0; }
  function pagu(l, k) { return Math.max(0, base(l, k) + (+l.rev || 0)); }
  function occDays(l, k) { if (l.m !== 't') return []; if (+l.w > 0) return wDays(k, l.w); var d = +l.d || 1; return [d >= 99 ? dim(k) : Math.min(d, dim(k))]; }
  function linkOf(d, id) { var a = d && d.links && d.links[id]; if (a) return a; var loc = lsGet(LK, {}); return loc[id] || null; }
  function monthTx(own, k) {
    var o = [], id, x; for (id in S.tx) { x = S.tx[id]; if (x.Status !== 'Aktif' || C2.monthKey(x.Waktu) !== k) continue; if (own && x.PemilikDompet !== own) continue; if (x.Jenis === 'Expense' || x.Jenis === 'Income' || x.Jenis === 'Transfer') o.push(x); }
    return o.sort(function (a, b) { return a.Waktu < b.Waktu ? -1 : 1; });
  }
  function word(n) { var w = nz(n).split(/[\s&,/]+/).filter(function (z) { return z.length >= 3; }); return w[0] || nz(n); }
  function qtyOf(s) { var m = String(s || '').match(/(\d+(?:[.,]\d+)?)\s*([a-zA-Z]+)?/); return m ? +m[1].replace(',', '.') : 0; }
  var MC = {};
  function calc(D, k) {
    if (!D) return null; var key = k + '|' + D.pemilik + '|' + (D.t || 0) + '|' + Object.keys(S.tx).length + '|' + (S.rev || 0) + '|' + JSON.stringify(D.links || {}).length + '|' + D.lines.length + '|' + sum(D.lines, function (l) { return +l.rev || 0; });
    if (MC[key]) return MC[key];
    var R = {}, unb = [], unbI = [], ln = D.lines, byId = {};
    ln.forEach(function (l) { byId[l.id] = l; R[l.id] = {used: 0, tx: [], items: (l.items || []).map(function () { return {q: 0, a: 0, tx: []}; }), luar: [], occ: occDays(l, k), paid: 0}; });
    function match(x) {
      if (x.Jenis === 'Transfer' && X.g5) { var gi = X.g5.txGoal(x.ID); if (gi) return byId['g5:' + gi] ? {l: byId['g5:' + gi]} : 'none'; }
      var lk = linkOf(D, x.ID); if (lk === 'none') return 'none';
      if (lk && byId[lk.l]) return {l: byId[lk.l], i: lk.i != null ? lk.i : null, q: +lk.q || 0, man: 1};
      if (x.Jenis === 'Transfer') { var sv = ln.filter(function (l) { return l.k === 'sav' && !l.g5 && l.acct && l.acct === x.DompetTujuan; })[0]; return sv ? {l: sv} : null; }
      var kk = x.Jenis === 'Income' ? 'in' : 'out', c = ln.filter(function (l) { return l.k === kk && (l.kode ? l.kode === x.KodeAkun : l.cat && l.cat === x.Kategori); }); if (!c.length) return null;
      var txt = nz((x.Barang || '') + ' ' + (x.Toko || '') + ' ' + (x.Catatan || ''));
      var t = c.filter(function (l) { return l.m === 't' && R[l.id].paid < R[l.id].occ.length && (txt.indexOf(word(l.n)) >= 0 || Math.round(+x.Jumlah) === Math.round(+l.a)); })[0]; if (t) return {l: t};
      var rr = c.filter(function (l) { return l.m === 'r'; });
      for (var j = 0; j < rr.length; j++) { var it = (rr[j].items || []).map(function (i, n) { return {i: i, n: n}; }).filter(function (q) { return txt.indexOf(word(q.i.n)) >= 0; })[0]; if (it) return {l: rr[j], i: it.n, q: qtyOf(x.Barang)}; }
      var p = c.filter(function (l) { return l.m === 'p' || l.m === 'pot'; })[0]; if (p) return {l: p};
      if (kk === 'in') { var t2 = c.filter(function (l) { return l.m === 't' && R[l.id].paid < R[l.id].occ.length; })[0]; if (t2) return {l: t2}; }
      if (rr.length) return {l: rr[0], luar: 1};
      return {l: c[0], extra: 1};
    }
    var EI = X.e5 ? X.e5.index() : null;
    monthTx(D.pemilik, k).forEach(function (x) {
      if (x.Jenis === 'Expense' && X.g5 && X.g5.txOut(x.ID)) return;
      if (EI && x.Jenis === 'Expense' && (EI.l[x.ID] || String(x.Tag || '').split(/[\s,]+/).some(function (t) { return EI.t[nz(t).replace(/^#/, '')]; }))) return;
      var m = match(x); if (m === 'none') return; if (!m) { if (x.Jenis === 'Expense') unb.push(x); else if (x.Jenis === 'Income') unbI.push(x); return; }
      var r = R[m.l.id], v = +x.Jumlah || 0; r.used += v; r.tx.push(x);
      if (m.l.m === 'r') { if (m.i != null && r.items[m.i]) { r.items[m.i].q += m.q || 0; r.items[m.i].a += v; r.items[m.i].tx.push({x: x, q: m.q || 0}); } else r.luar.push(x); }
      if (m.l.m === 't' && !m.extra) r.paid++;
    });
    var td = dayIn(k), o = ln.filter(function (l) { return l.k === 'out'; }), s = ln.filter(function (l) { return l.k === 'sav'; }), i = ln.filter(function (l) { return l.k === 'in'; });
    var T = {pOut: sum(o, function (l) { return pagu(l, k); }), uOut: sum(o, function (l) { return R[l.id].used; }), pSav: sum(s, function (l) { return pagu(l, k); }), uSav: sum(s, function (l) { return R[l.id].used; }),
      inPasti: sum(i.filter(function (l) { return l.m === 't'; }), function (l) { return pagu(l, k); }), inPot: sum(i.filter(function (l) { return l.m === 'pot'; }), function (l) { return pagu(l, k); }),
      inGot: sum(i.filter(function (l) { return l.m === 't'; }), function (l) { return R[l.id].used; }), potCair: sum(i.filter(function (l) { return l.m === 'pot'; }), function (l) { return R[l.id].used; }), unb: sum(unb, function (x) { return +x.Jumlah || 0; })};
    T.tdAvail = Math.max(0, T.potCair - (+D.tdUsed || 0));
    return (MC[key] = {R: R, T: T, unb: unb, unbI: unbI, td: td, k: k, mk: D.marks || {}});
  }
  function lst(l, Q) {
    var r = Q.R[l.id], p = pagu(l, Q.k), u = r.used, td = Q.td, df = td / dim(Q.k);
    if (l.k === 'in') { if (l.m === 'pot') return u > 0 ? ['g', L('CAIR', 'RECEIVED')] : ['a', L('POTENSI', 'POTENTIAL')]; return r.paid >= r.occ.length ? ['g', L('DITERIMA', 'RECEIVED')] : ['a', L('TGL ', 'DAY ') + r.occ[r.paid]]; }
    if (l.m === 't') { if (r.paid >= r.occ.length) return ['g', l.k === 'sav' ? L('DISETOR', 'SAVED') : L('LUNAS', 'PAID')]; var nd = r.occ[r.paid]; if (nd < td) return ['l', L('LEWAT', 'LATE')]; if (nd - td <= 3) return ['w', L('SEGERA', 'SOON')]; return ['a', nd + ' ' + MS[+Q.k.substr(5, 2) - 1].toUpperCase()]; }
    var q = p ? u / p : (u ? 2 : 0); if (q > 1) return ['l', L('LEWAT', 'OVER')]; if (q >= (X.bu && X.bu.cfg ? X.bu.cfg().warn / 100 : 0.85) || (q > df + 0.3 && q > 0.4)) return ['w', L('WASPADA', 'WATCH')]; return ['g', L('AMAN', 'OK')];
  }
  /* arus kas: saldo siap pakai (kas + bank, bukan akun penampung) */
  function cashAccs(own, D) { var sav = {}; (D ? D.lines : []).forEach(function (l) { if (l.k === 'sav' && l.acct) sav[l.acct] = 1; }); return S.M.dompetAktif.filter(function (d) { return d.Pemilik === own && !sav[d.Nama] && ((S.M.akun[d.KodeAkun] || {}).Kelompok || '') === 'Kas'; }); }
  function saldo0(own, k, D) {
    var acc = cashAccs(own, D), kode = {}; acc.forEach(function (d) { kode[d.KodeAkun] = 1; }); var lines = X.getLines(), end = k <= curK() ? addM(k, 0) + '-01' : null, s = 0;
    try { var m = C.saldoMap(lines, k <= curK() ? (function () { var d = new Date(+k.substr(0, 4), +k.substr(5, 2) - 1, 0); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); })() : '9999-12-31', null); Object.keys(kode).forEach(function (c) { var r = m[c]; if (r) s += r.d - r.k; }); } catch (e) {}
    return Math.round(s);
  }
  function flow(D, k) {
    var Q = calc(D, k), ev = [], bal = saldo0(D.pemilik, k, D), s0 = bal, n = dim(k), td = Q.td, pts = [], min = {v: 1e18, d: 0};
    var vr = D.lines.filter(function (l) { return l.k === 'out' && (l.m === 'p' || l.m === 'r'); }), daily = Math.round(sum(vr, function (l) { return pagu(l, k); }) / n / 1000) * 1000;
    D.lines.forEach(function (l) { if (l.m !== 't') return; var a = +l.w > 0 ? +l.a || 0 : pagu(l, k); occDays(l, k).forEach(function (d) { ev.push({d: d, l: l, a: a, s: l.k === 'in' ? 1 : -1}); }); });
    if (X.e5) X.e5.cashEvents(D.pemilik, k).forEach(function (c) { ev.push({d: c.d, l: {id: c.e.id, n: 'Event: ' + c.e.nama, k: 'out', ev: 1}, a: c.a, s: -1}); });
    ev.sort(function (a, b) { return a.d - b.d || b.s - a.s; });
    for (var d = 1; d <= n; d++) { bal -= daily; ev.filter(function (e) { return e.d === d; }).forEach(function (e) { bal += e.s * e.a; e.bal = bal; }); pts.push(bal); if (bal < min.v) min = {v: bal, d: d}; }
    var neg = []; pts.forEach(function (v, i) { if (v < 0) neg.push(i + 1); });
    return {ev: ev, pts: pts, min: min, neg: neg, daily: daily, end: pts[n - 1], s0: s0, n: n, td: td};
  }
  function chart(F, pj) {
    var W = 340, H = 150, Pd = 8, n = F.n, mx = Math.max.apply(null, F.pts.concat([F.s0, 1])) * 1.08, mn = Math.min.apply(null, F.pts.concat([0])) * 1.15, y = function (v) { return Pd + (mx - v) / ((mx - mn) || 1) * (H - 2 * Pd); }, x = function (d) { return Pd + (d - 1) / (n - 1) * (W - 2 * Pd); };
    var td = pj ? 1 : Math.max(1, F.td), pth = function (a, b) { return F.pts.slice(a - 1, b).map(function (v, i) { return (i ? 'L' : 'M') + x(a + i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' '); };
    var s = '<svg class="b5cg" viewBox="0 0 ' + W + ' ' + (H + 14) + '" preserveAspectRatio="none"><rect x="0" y="' + y(0) + '" width="' + W + '" height="' + Math.max(0, H - y(0) + 2) + '" fill="color-mix(in srgb,var(--rc-out) 10%,transparent)"/><line x1="0" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="var(--rc-out)" stroke-dasharray="3 3" opacity=".6"/>';
    if (!pj && td > 1) s += '<path d="' + pth(1, td) + '" fill="none" stroke="var(--wal1)" stroke-width="2.6" stroke-linecap="round"/>';
    s += '<path d="' + pth(td, n) + '" fill="none" stroke="var(--wal1)" stroke-width="2" stroke-dasharray="5 4" opacity=".75"/>';
    if (!pj && F.td) s += '<line x1="' + x(td) + '" x2="' + x(td) + '" y1="' + Pd + '" y2="' + H + '" stroke="#c08a2a" stroke-width="1.5"/>';
    F.ev.forEach(function (e) { s += '<circle cx="' + x(e.d) + '" cy="' + y(F.pts[e.d - 1]) + '" r="3.2" fill="' + (e.s > 0 ? 'var(--rc-in)' : 'var(--rc-out)') + '"/>'; });
    if (F.min.v < 0) s += '<circle cx="' + x(F.min.d) + '" cy="' + y(F.min.v) + '" r="5" fill="none" stroke="var(--rc-out)" stroke-width="2"/>';
    [1, 8, 15, 22, 29].forEach(function (d) { if (d <= n) s += '<text x="' + x(d) + '" y="' + (H + 12) + '" font-size="9" fill="currentColor" opacity=".55" text-anchor="middle">' + d + '</text>'; });
    return s + '</svg>';
  }

  /* ===================== tampilan umum ===================== */
  var U = {own: '', k: '', tab: 'out', hr: false};
  function own() { if (!U.own || users().indexOf(U.own) < 0) U.own = (S.owner && S.owner !== 'Semua' && users().indexOf(S.owner) >= 0) ? S.owner : me(); return U.own; }
  function mt(l) { return l.m === 't' ? '<span class="b5mt t">' + L('TERJADWAL', 'SCHEDULED') + '</span>' : l.m === 'r' ? '<span class="b5mt r">' + L('RINCIAN', 'ITEMIZED') + '</span>' : l.m === 'p' ? '<span class="b5mt p">' + L('PERKIRAAN', 'ESTIMATE') + '</span>' : '<span class="b5mt pot">' + L('POTENSI', 'POTENTIAL') + '</span>'; }
  function icOf(l) { if (l.k === 'sav') return I.piggy; var c = kat(l.kode); try { return X.catIcon ? X.catIcon(c ? c.Kategori : l.g, c ? c.SubKategori : l.n, l.kode) : I.wallet; } catch (e) { return I.wallet; } }
  function icard(k, ic, h, v, c) { return '<div class="a5ic" style="--k:' + k + '"><div class="h"><span class="bg">' + ic + '</span>' + h + '</div><div class="v">' + v + '</div><div class="c">' + c + '</div></div>'; }
  function tag(s) { return '<span class="a5tag ' + s[0] + '">' + s[1] + '</span>'; }
  function ownBtn() { return '<button class="a5mi" data-b5="own">' + esc(own()) + IC.dn + '</button>'; }
  function mnav(k, lo, hi, a) { return '<span class="b5nav"><button data-b5="' + a + '" data-v="-1" ' + (k <= lo ? 'disabled' : '') + '>' + IC.ch.replace('M9 6l6 6-6 6', 'M15 6l-6 6 6 6') + '</button><b>' + mLab(k) + '</b><button data-b5="' + a + '" data-v="1" ' + (k >= hi ? 'disabled' : '') + '>' + IC.ch + '</button></span>'; }
  function firstK(o) { var ks = Object.keys(docs()).map(function (id) { return docs()[id]; }).filter(function (d) { return d.pemilik === o; }).map(function (d) { return d.bulan; }).sort(); return ks[0] && ks[0] < curK() ? ks[0] : curK(); }

  /* ===================== halaman Budget ===================== */
  function donut2(pc, col, sz) { var v = Math.min(100, pc), t = pc > 999 ? '999' : pc; return '<svg class="b5dn" viewBox="0 0 60 60" width="' + sz + '" height="' + sz + '"><circle cx="30" cy="30" r="24" fill="none" stroke="rgba(90,60,20,.16)" stroke-width="7"/><circle cx="30" cy="30" r="24" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (v * 1.508).toFixed(1) + ' 150.8" transform="rotate(-90 30 30)"/><text x="30" y="34.5" text-anchor="middle" style="stroke:none;fill:#3b2a12;font:800 14px Poppins,sans-serif">' + t + '%</text></svg>'; }
  function envHTML(o) {
    var inc = o.inc, q = o.p ? o.u / o.p : (o.u ? 2 : 0), over = !inc && q > 1.0001, shut = !inc && !over && q >= .96, closed = over || shut, warn = !inc && !closed && q >= .85, left = o.p - o.u, rem = inc ? Math.min(1, q) : Math.max(0, Math.min(1, 1 - q));
    var stc = inc ? (q >= 1 ? 'ok' : 'wn') : over ? 'ov' : shut ? 'sh' : warn ? 'wn' : 'ok', stl = inc ? (q >= 1 ? L('TERCAPAI', 'DONE') : L('BERJALAN', 'ONGOING')) : over ? L('OVER', 'OVER') : shut ? L('HABIS', 'EMPTY') : warn ? L('WASPADA', 'CAUTION') : L('AMAN', 'SAFE');
    var col = over ? '#c0392b' : warn ? '#b7791f' : inc ? '#2f8f5b' : o.c, cls = 'b5e3' + (over ? ' ov' : shut ? ' sh' : warn ? ' wn' : '') + (inc ? ' inc' : '');
    return '<button class="' + cls + '" data-b5="line" data-v="' + o.id + '" style="--c:' + o.c + ';--r:' + rem.toFixed(2) + '"><span class="ev"><i class="fl"></i><span class="bl"><i></i><i></i></span><span class="bd"></span><i class="cl"></i>' + (o.stamp ? '<span class="ct"><span class="b6cap ' + stc + '"><em>' + stl + '</em><strong>' + Math.round(q * 100) + '%</strong></span></span>' : '<span class="ct"><span class="lb"><i class="ic">' + o.ic + '</i><b>' + esc(o.n) + '</b></span><em class="stm ' + stc + '">' + stl + '</em><span class="nb"><small>' + (inc ? L('Rencana', 'Plan') : L('Pagu', 'Budget')) + '</small><b>' + rp(o.p) + '</b><small>' + (inc ? L('Diterima', 'Received') : over ? L('Lewat', 'Over') : L('Sisa', 'Left')) + '</small><b class="sl">' + rp(inc ? o.u : over ? -left : left) + '</b></span><strong class="pc">' + Math.round(q * 100) + '%</strong></span>') + (closed ? '<i class="wx"></i>' : '') + '</span></button>';
  }
  function envCard(title, lines, Q, k, inc) {
    var gs = []; lines.forEach(function (l) { if (gs.indexOf(l.g) < 0) gs.push(l.g); });
    var tu = sum(lines, function (l) { return Q.R[l.id].used; }), tp = sum(lines, function (l) { return pagu(l, k); });
    return '<div class="b5fl"><div class="b5fh"><b>' + title + '</b><span>' + jt(tu) + ' / ' + jt(tp) + '</span></div>' + (lines.length ? '' : '<div class="m-empty">' + L('Belum ada baris.', 'No lines yet.') + '</div>') + gs.map(function (g) {
      var gl = lines.filter(function (l) { return l.g === g; }), gu = sum(gl, function (l) { return Q.R[l.id].used; }), gp = sum(gl, function (l) { return pagu(l, k); });
      return '<div class="b5cg" style="--gc:' + colOf(g) + '"><u></u><b>' + esc(dn(g)) + '</b><small>' + gl.length + L(' pos', ' lines') + '</small><span>' + jt(gu) + ' / ' + jt(gp) + '</span><em class="' + (inc ? '' : gp && gu / gp > 1.0001 ? 'ov' : gp && gu / gp >= .85 ? 'wn' : 'ok') + '">' + (gp ? Math.round(gu / gp * 100) : 0) + '%' + (inc ? '' : gp && gu / gp > 1.0001 ? ' · OVER' : gp && gu / gp >= .85 ? ' · ' + L('WASPADA', 'CAUTION') : ' · ' + L('AMAN', 'SAFE')) + '</em></div><div class="b5ec">' + gl.map(function (l) { return envHTML({id: l.id, n: l.n, u: Q.R[l.id].used, p: pagu(l, k), c: colOf(l.g), ic: icOf(l), inc: inc}); }).join('') + '</div>';
    }).join('') + '</div>';
  }
  function ecSync(car) { var cs = car.children, mid = car.scrollLeft + car.clientWidth / 2, best = 0, bd = 1e9, i, d; for (i = 0; i < cs.length; i++) { d = Math.abs(cs[i].offsetLeft + cs[i].offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } } for (i = 0; i < cs.length; i++) cs[i].classList.toggle('cur', i === best); }
  function ecInit() { var cs = document.querySelectorAll('.b5ec'), i; for (i = 0; i < cs.length; i++) ecSync(cs[i]); }
  (function () {
    var x0, y0, t0, el0;
    document.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); el0 = e.target; }, {passive: true});
    document.addEventListener('touchend', function (e) {
      if (x0 == null || !el0 || !el0.closest) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0, el = el0; x0 = null;
      if (Math.abs(dx) < 48 || Math.abs(dy) > Math.abs(dx) * .6 || Date.now() - t0 > 700) return;
      var pill = el.closest('.b5sl'), root = el.closest('.b5');
      if (!pill) { if (!root || el.closest('.b5ec') || el.closest('.g5car') || el.closest('input,textarea')) return; pill = root.querySelector('.b5fch.b5sl'); }
      if (!pill) return; var bs = [].slice.call(pill.querySelectorAll('button')), cur = bs.findIndex(function (b) { return b.classList.contains('on'); }), nx = cur + (dx < 0 ? 1 : -1);
      if (nx >= 0 && nx < bs.length) bs[nx].click();
    }, {passive: true});
  })();
  document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('b5ec')) ecSync(t); }, true);
  function outCard(list, inc) {
    var tot = sum(list, function (x) { return +x.Jumlah || 0; }), ttl = inc ? L('Pemasukan di luar budget', 'Income outside budget') : L('Pengeluaran di luar budget', 'Spending outside budget');
    if (!list.length) return '<div class="a5c a5sec b5sec"><h3>' + ttl + '<b>' + rp(0) + '</b></h3><div class="m-empty">' + L('Semua transaksi sudah masuk budget.', 'Everything is within budget.') + '</div></div>';
    var rows = list.slice().sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; }), h = '<div class="a5c a5sec b5sec"><h3>' + ttl + '<b>' + rp(tot) + '</b></h3>', last = '';
    rows.forEach(function (x) {
      var d = x.Waktu.substr(0, 10), g = x.Kategori || '-', ic; try { ic = X.catIcon ? X.catIcon(g, x.SubKategori, x.KodeAkun) : I.out; } catch (e) { ic = I.out || IC.plus; }
      if (d !== last) { h += '<div class="b5gh">' + C.fmtTgl(d) + '</div>'; last = d; }
      h += '<div class="b5hr" data-act="tx-open" data-id="' + esc(x.ID) + '" style="--c:' + colOf(g) + '"><i class="ic">' + ic + '</i><span><b>' + esc(x.Barang || x.Toko || x.SubKategori || g) + '</b><small>' + esc(dn(g)) + (x.SubKategori ? ' · ' + esc(dn(x.SubKategori)) : '') + '</small></span><b class="am ' + (inc ? 'in' : 'out') + '">' + (inc ? '+' : '−') + jt(+x.Jumlah) + '</b></div>';
    });
    return h + '</div>';
  }
  function schedCard(D, Q, k, inc) {
    var ev = []; D.lines.filter(function (l) { return l.m === 't' && (inc === null || (inc ? l.k === 'in' : l.k !== 'in')); }).forEach(function (l) { var r = Q.R[l.id]; r.occ.forEach(function (d, n) { ev.push({d: d, l: l, a: +l.w > 0 ? +l.a : pagu(l, k), done: n < r.paid}); }); }); ev.sort(function (a, b) { return a.d - b.d; });
    var stOf = function (e) { return e.done ? (e.l.k === 'in' ? L('Diterima', 'Received') : e.l.k === 'sav' ? L('Disetor', 'Saved') : L('Sudah dibayar', 'Paid')) : e.d < Q.td ? L('Lewat tanggal', 'Late') : e.d === Q.td ? L('Hari ini', 'Today') : (e.d - Q.td) + L(' hari lagi', ' days left'); };
    var cur = k === curK(), G = [['late', L('Terlambat', 'Late'), '#c0392b', 1], ['wk', L('Minggu ini', 'This week'), '#2a62b0', 1], ['nx', cur ? L('Nanti', 'Later') : L('Bulan ini', 'This month'), '#5b6b7b', 1], ['dn', L('Sudah selesai', 'Done'), '#2f8f5b', 0]], B = {late: [], wk: [], nx: [], dn: []};
    ev.forEach(function (e) { var g = e.done ? 'dn' : (cur && e.d < Q.td) ? 'late' : (cur && e.d <= Q.td + 6) ? 'wk' : 'nx'; B[g].push(e); });
    var h = '<div class="a5c a5sec b5sec"><h3>' + L('Terjadwal ', 'Scheduled ') + mLab(k) + '<b>' + B.dn.length + '/' + ev.length + L(' selesai', ' done') + '</b></h3>' + (ev.length ? srch(ev.length) : '<div class="m-empty">' + L('Tidak ada yang terjadwal.', 'Nothing scheduled.') + '</div>');
    G.forEach(function (g) {
      var L0 = B[g[0]]; if (!L0.length) return; var lim = g[0] === 'nx' && L0.length > 6 && !U.schAll, vis = lim ? L0.slice(0, 5) : L0, tot = sum(L0, function (e) { return e.a; });
      h += acc('sc:' + g[0] + ':' + k, g[2], g[1], L0.length + L(' jadwal', ' items'), '', '<b>' + jt(tot) + '</b>', vis.map(function (e) { return calRow(e, k, Q.td, stOf(e)); }).join('') + (lim ? '<button class="b5add" data-b5="schall">' + L('Lihat semua ', 'Show all ') + L0.length + '</button>' : ''), g[3]);
    });
    return h + '</div>';
  }
  function bookCar(lines, Q, k) {
    if (!lines.length) return '<div class="a5c a5sec b5sec"><div class="m-empty">' + L('Belum ada baris.', 'No lines yet.') + '</div></div>';
    return '<div class="g5cw b5bk"><div class="g5car">' + lines.map(function (l) {
      var r = Q.R[l.id], p = pagu(l, k), u = r.used, pc = p ? Math.round(u / p * 100) : 0, st = lst(l, Q);
      return '<div class="g5bk" data-b5="line" data-v="' + l.id + '" style="--c:' + colOf(l.g) + '"><div class="ph"><span class="art"><i class="gi">' + icOf(l) + '</i></span><span class="tp">' + tag(st) + '</span><div class="ti"><b>' + esc(l.n) + '</b><small>' + L('Transfer ke ', 'To ') + esc(l.acct || '-') + '</small></div><span class="pr">' + pc + '%</span></div><div class="tx"><div class="am"><span><small>' + L('Disetor', 'Saved') + '</small><b>' + rp(u) + '</b></span><span class="r"><small>' + L('Rencana', 'Plan') + '</small><b>' + jt(p) + '</b></span></div><div class="b5lb" style="--c:' + colOf(l.g) + '"><i style="width:' + Math.min(100, pc) + '%"></i></div></div></div>';
    }).join('') + '</div><div class="g5dots">' + lines.map(function (l, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div></div>';
  }
  function histList(D, Q, k) {
    var rows = [];
    D.lines.forEach(function (l) { Q.R[l.id].tx.forEach(function (x) { rows.push({d: x.Waktu.substr(0, 10), id: x.ID, t: esc(x.Barang || x.Toko || x.Catatan || x.SubKategori || x.Jenis), s: esc(l.n), a: (l.k === 'in' ? '+' : '−') + jt(+x.Jumlah), k: l.k === 'in' ? 'in' : 'out', ic: icOf(l), c: colOf(l.g)}); }); });
    Q.unb.forEach(function (x) { rows.push({d: x.Waktu.substr(0, 10), id: x.ID, t: esc(x.Barang || x.SubKategori || x.Kategori), s: L('Di luar budget', 'Outside budget'), a: '−' + jt(+x.Jumlah), k: 'out', ic: I.out || IC.plus, c: '#8a8f99'}); });
    (D.hist || []).forEach(function (r) { var nmL = function (id) { var l = lineById(D, id); return l ? esc(l.n) : '?'; }; rows.push({d: r.tgl, t: r.t === 'td' ? L('Tambah dana → ', 'Add funds → ') + nmL(r.to) : nmL(r.f) + ' → ' + nmL(r.to), s: (r.oleh ? esc(r.oleh) : '') + (r.why ? ' · ' + esc(r.why) : ''), a: jt(r.a), k: 'mv', ic: I.swap, c: '#7a5aa8'}); });
    rows.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    if (!rows.length) return '<div class="a5c a5sec b5sec"><div class="m-empty">' + L('Belum ada riwayat.', 'No history yet.') + '</div></div>';
    var h = '<div class="a5c a5sec b5sec"><h3>' + L('Riwayat ', 'History ') + mLab(k) + '<b>' + rows.length + '</b></h3>', last = '';
    rows.slice(0, 80).forEach(function (r) { if (r.d !== last) { h += '<div class="b5gh">' + C.fmtTgl(r.d) + '</div>'; last = r.d; } h += '<div class="b5hr"' + (r.id ? ' data-act="tx-open" data-id="' + esc(r.id) + '"' : '') + ' style="--c:' + r.c + '"><i class="ic">' + r.ic + '</i><span><b>' + r.t + '</b><small>' + r.s + '</small></span><b class="am ' + r.k + '">' + r.a + '</b></div>'; });
    return h + '</div>';
  }
  var ICS = P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'), ICD = P('<path d="M6 9l6 6 6-6"/>');
  U.ac = U.ac || {};
  function srch(n) { return n > 6 ? '<div class="b7sr"><i>' + ICS + '</i><input id="b7q" placeholder="' + L('Cari pos…', 'Search…') + '" autocomplete="off"><button data-b5="acall" data-v="1">' + L('Buka semua', 'Open all') + '</button><button data-b5="acall" data-v="0">' + L('Tutup', 'Close') + '</button></div>' : ''; }
  function gIc(g) { var ic = X.catIcon ? X.catIcon(g, '', '') : ''; return ic ? '<i class="gi" style="--c:' + colOf(g) + '">' + ic + '</i>' : colOf(g); }
  function acc(key, dot, name, sub, chips, right, body, open) {
    var o = U.ac[key] != null ? U.ac[key] : open;
    return '<div class="b7ac' + (o ? ' open' : '') + '" data-ak="' + esc(key) + '"><button class="hd" data-b5="ac" data-v="' + esc(key) + '">' + (String(dot).charAt(0) === '<' ? dot : '<i class="dot" style="--c:' + dot + '"></i>') + '<span class="nm"><b>' + esc(name) + '</b><small>' + sub + '</small></span>' + (chips || '') + '<span class="rt">' + right + '</span><i class="cv">' + ICD + '</i></button><div class="bd">' + body + '</div></div>';
  }
  var INF6 = 0;
  function planList(title, lines, Q, k, inc) {
    if (!lines.length) return '';
    var rows = lines.map(function (l) { var p = pagu(l, k), u = Q.R[l.id].used, q = p ? u / p : (u ? 2 : 0), over = !inc && q > 1.0001, shut = !inc && !over && q >= .96, warn = !inc && !over && !shut && q >= .85; return {l: l, p: p, u: u, q: q, st: inc ? (q >= 1 ? 'ok' : 'nu') : over ? 'ov' : shut ? 'wn' : warn ? 'wn' : 'ok', rk: over ? 3 : shut ? 2 : warn ? 1 : 0}; });
    if (!inc) rows.sort(function (a, b) { return b.rk - a.rk || b.q - a.q; });
    var tu = sum(rows, function (r) { return r.u; }), tp = sum(rows, function (r) { return r.p; });
    var rowH = function (r) {
      var l = r.l, lbl = inc ? (r.q >= 1 ? L('Tercapai', 'Done') : Math.round(r.q * 100) + '%') : r.st === 'ov' ? 'OVER ' + Math.round(r.q * 100) + '%' : Math.round(r.q * 100) + '%', right = inc ? L('Diterima ', 'Got ') + jt(r.u) : r.st === 'ov' ? L('Lewat ', 'Over ') + jt(r.u - r.p) : L('Sisa ', 'Left ') + jt(r.p - r.u);
      return '<button class="b6rw ' + r.st + '" data-b5="line" data-v="' + l.id + '" style="--c:' + (r.st === 'ov' ? '#c0392b' : r.st === 'wn' ? '#b7791f' : inc ? '#2f8f5b' : colOf(l.g)) + '"><i class="ic">' + icOf(l) + '</i><span class="nm"><b>' + esc(l.n) + '</b><small>' + esc(dn(l.g)) + (l.m === 't' ? ' · ' + L('terjadwal', 'scheduled') : l.m === 'r' ? ' · ' + L('rincian', 'itemized') : '') + '</small><span class="br"><i style="width:' + Math.min(100, r.q * 100) + '%"></i></span></span><span class="rt"><b>' + right + '</b><em>' + lbl + '</em></span></button>';
    };
    var head = '<div class="b6ph"><b>' + title + '</b><span>' + jt(tu) + ' / ' + jt(tp) + '</span></div>', byG = {}, gk = [];
    rows.forEach(function (r) { var g = r.l.g; if (!byG[g]) { byG[g] = []; gk.push(g); } byG[g].push(r); });
    if (inc ? rows.length < 2 : (rows.length <= 4 || gk.length < 2)) return '<div class="b6pl">' + head + (inc ? '' : srch(rows.length)) + rows.map(rowH).join('') + '</div>';
    gk.sort(function (x, y) { return Math.max.apply(null, byG[y].map(function (r) { return r.rk; })) - Math.max.apply(null, byG[x].map(function (r) { return r.rk; })); });
    return '<div class="b6pl">' + head + srch(rows.length) + gk.map(function (g) {
      var rs = byG[g], nO = rs.filter(function (r) { return r.rk === 3; }).length, nW = rs.filter(function (r) { return r.rk === 1 || r.rk === 2; }).length, u = sum(rs, function (r) { return r.u; }), pp = sum(rs, function (r) { return r.p; }), mx = Math.max.apply(null, rs.map(function (r) { return r.rk; }));
      return acc('pl:' + (inc ? 'i' : 'o') + ':' + g, gIc(g), dn(g), rs.length + L(' pos · ', ' lines · ') + (pp ? Math.round(u / pp * 100) : 0) + '%', (nO ? '<em class="ch ov">' + nO + ' OVER</em>' : '') + (nW ? '<em class="ch wn">' + nW + L(' waspada', ' watch') + '</em>' : ''), inc ? jt(u) : u > pp ? '<b class="bad">' + L('Lewat ', 'Over ') + jt(u - pp) + '</b>' : '<b>' + L('Sisa ', 'Left ') + jt(pp - u) + '</b>', rs.map(rowH).join(''), mx >= 1 || (inc && gk.length <= 2));
    }).join('') + '</div>';
  }
  function main() {
    var o = own(), k = U.k || curK(); if (k > curK()) k = U.k = curK();
    var E = eff(o, k), D = E.d, mine = o === me(), h = '<div class="a5 b5">';
    if (!D) {
      h += '<div class="a5hero b5h b5bind"><div class="a5top">' + mnav(k, firstK(o), curK(), 'mon') + '<span style="flex:1"></span>' + ownBtn() + '</div>';
      h += '<div class="b5none"><b>' + L('Belum ada budget', 'No budget yet') + '</b><small>' + L('Susun budget bulanan per sumber pemasukan dan pos pengeluaran.', 'Plan a monthly budget.') + '</small></div></div>';
      h += mine ? '<div class="a5acts" id="a5acts"><button data-b5="sus"><i>' + IC.edit + '</i>' + L('Penyusunan', 'Plan') + '</button></div>' : '';
      return h + '</div>';
    }
    var Q = calc(D, k), T = Q.T, sisa = T.pOut - T.uOut, df = Q.td / dim(k), ro = !mine || E.st !== 'aktif' || k !== curK(), dl = dim(k) - Q.td + 1;
    var inl = D.lines.filter(function (l) { return l.k === 'in' && l.m !== 'pot'; }), iG = sum(inl, function (l) { return Q.R[l.id].used; }), iP = sum(inl, function (l) { return pagu(l, k); });
    var pace = k === curK() ? (sisa > 0 && dl > 0 ? L('Boleh ', 'Can spend ') + '<b>' + rp(Math.floor(sisa / dl)) + L(' / hari</b> · ', ' / day</b> · ') + dl + L(' hari lagi', ' days left') : L('Budget pengeluaran habis', 'Spending budget used up')) : k < curK() ? L('Bulan selesai', 'Month ended') : '';
    var pu = T.pOut ? Math.round(T.uOut / T.pOut * 100) : 0, outL = D.lines.filter(function (l) { return l.k === 'out'; }), nOv = outL.filter(function (l) { var p = pagu(l, k); return Q.R[l.id].used > p + 0.5; }).length;
    var mini = function (lbl, col, u, p) { var q = p ? Math.min(100, u / p * 100) : 0; return '<div class="t"><small><i style="background:' + col + '"></i>' + lbl + '</small><b>' + jt(u) + '</b><span class="bar"><i style="width:' + q + '%;background:' + col + '"></i></span><em>' + L('dari ', 'of ') + jt(p) + '</em></div>'; };
    if (X.info && !INF6) { INF6 = 1; X.info.add('b6', L('Cara membaca Budget', 'Reading Budget'), [L('Angka besar di kartu = sisa budget pengeluaran bulan ini. Garis kuning di bar = posisi hari ini; kalau bar lewat garis, pengeluaran lebih cepat dari jadwal.', 'Big number = spending budget left. The marker is today.'), L('Tab Rencana: pos yang OVER dan WASPADA otomatis di atas. Ketuk pos untuk rincian, amplop, dan daftar belanja.', 'Plan tab lists lines, riskiest first. Tap one for details.'), L('Terjadwal = tagihan/pemasukan yang tanggalnya tetap. Luar budget = transaksi yang tidak masuk pos mana pun.', 'Scheduled = fixed-date items. Outside = not in any line.'), L('Pos kurang? Pakai Tambah dana (dari saldo bebas) atau Pindah dana (dari pos lain).', 'Short on a line? Add funds or move funds.'), L('Tabungan menampilkan setoran terhadap rencana; Riwayat mencatat semua pergerakan bulan ini.', 'Savings show deposits; History logs movement.')]); }
    var tile = function (lbl, col, u, p) { var q = p ? Math.min(100, u / p * 100) : 0; return '<div class="t" style="--tc:' + col + '"><small><i style="background:' + col + '"></i>' + lbl + '</small><b>' + jn(u) + '</b><em>' + L('dari ', 'of ') + jn(p) + '</em><span class="bar"><i style="width:' + q + '%;background:' + col + '"></i></span></div>'; };
    h += '<div class="a5hero b5h b5bind"><div class="a5top">' + mnav(k, firstK(o), curK(), 'mon') + '<span style="flex:1"></span>' + ownBtn() + (X.info ? X.info.btn('b6', 'ii') : '') + '</div>';
    h += '<div class="b5m"><div class="b5mt1"><small>' + L('Sisa budget', 'Budget left') + '</small><span class="b5sd' + (E.st === 'tmp' ? ' tmp' : '') + '"><i></i>' + (E.st === 'tmp' ? L('Sementara', 'Temporary') : L('Aktif', 'Active')) + '</span></div><div class="b5big2">' + rpn(sisa) + '</div>' +
      '<div class="b5pg"><span class="b5pgh"><b>' + pu + '%</b> ' + L('terpakai', 'used') + '</span><div class="b5hb"><i style="width:' + Math.min(100, pu) + '%" class="' + (pu > 100 ? 'ov' : '') + '"></i>' + (Q.td && k === curK() ? '<em style="left:' + df * 100 + '%"></em>' : '') + '</div><div class="b5hbl"><span>' + jt(T.uOut) + ' ' + L('dari', 'of') + ' ' + jt(T.pOut) + '</span><span>' + (k === curK() ? L('Hari ke-', 'Day ') + Q.td + '/' + dim(k) : '') + '</span></div></div>' +
      (pace ? '<div class="b5pace"><i>' + I.cal + '</i><span>' + pace + '</span></div>' : '') +
      '<div class="b5tri">' + tile(L('Pemasukan', 'Income'), '#7fe0ad', iG, iP) + tile(L('Pengeluaran', 'Spending'), '#ff9d8a', T.uOut, T.pOut) + tile(L('Tabungan', 'Savings'), '#f3d27a', T.uSav, T.pSav) + '</div></div></div>';
    h += '<div class="a5acts b5acts h5qa k5qa f5qa b6qa" id="a5acts">' + [[IC.edit, L('Susun', 'Plan'), 'sus', !mine, 0], [I.swap, L('Pindah dana', 'Move funds'), 'pd', ro, 0], [IC.plus, L('Tambah dana', 'Add funds'), 'td', ro, nOv], [I.chart, L('Laporan', 'Report'), 'rep', 0, 0]].map(function (a) { return '<button data-b5="' + a[2] + '" class="' + (a[3] ? 'dim' : '') + '"><i>' + a[0] + (a[4] ? '<u>' + a[4] + '</u>' : '') + '</i>' + a[1] + '</button>'; }).join('') + '</div>';
    var TB = [['plan', L('Rencana', 'Plan')], ['sav', L('Tabungan', 'Savings')], ['his', L('Riwayat', 'History')]];
    if (TB.every(function (t) { return t[0] !== U.tab; })) U.tab = 'plan';
    var ti = Math.max(0, TB.map(function (t) { return t[0]; }).indexOf(U.tab)), tp = U.pi == null ? ti : U.pi; U.pi = null; if (tp !== ti) setTimeout(function () { var f = $('.b6t3'); if (f) f.style.setProperty('--i', ti); }, 30);
    h += '<div class="b5fch b5fc4 b6t3 b5sl" data-ti="' + ti + '" style="--i:' + tp + ';--n:' + TB.length + '">' + TB.map(function (t) { return '<button data-b5="tab" data-v="' + t[0] + '" class="' + (U.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="b6bd">';
    if (U.tab === 'plan') {
      var sv = U.sv === 'sch' || U.sv === 'out' ? U.sv : 'bud';
      h += '<div class="b6ch">' + [['bud', L('Semua pos', 'All lines')], ['sch', L('Terjadwal', 'Scheduled')], ['out', L('Luar budget', 'Outside')]].map(function (t) { return '<button data-b5="sv" data-v="' + t[0] + '" class="' + (sv === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
      if (sv === 'out') h += outCard(Q.unb, false) + (Q.unbI.length ? outCard(Q.unbI, true) : '');
      else if (sv === 'sch') h += schedCard(D, Q, k, null);
      else h += planList(L('Pengeluaran', 'Spending'), outL, Q, k, false) + planList(L('Pemasukan', 'Income'), D.lines.filter(function (l) { return l.k === 'in'; }), Q, k, true) + '<div class="b5info">' + L('Potensi pemasukan tidak dihitung untuk menutup pengeluaran. Saat cair, catat pemasukannya lalu pakai <b>Tambah dana</b>.', 'Potential income is not counted. Once received, use <b>Add funds</b>.') + '</div>';
    }
    if (U.tab === 'sav') h += bookCar(D.lines.filter(function (l) { return l.k === 'sav'; }), Q, k);
    if (U.tab === 'his') h += histList(D, Q, k);
    h += '</div>';
    return h + '</div>';
  }
  function calRow(e, k, td, st, bal) {
    var dt = new Date(+k.substr(0, 4), +k.substr(5, 2) - 1, e.d), inc = e.l.k === 'in';
    return '<button class="b5cal' + (e.done ? ' done' : '') + '" data-b5="' + (e.l.ev ? 'evt' : 'line') + '" data-v="' + e.l.id + '"><span class="d' + (e.d === td ? ' td' : '') + '"><b>' + e.d + '</b><small>' + DY[dt.getDay()] + '</small></span><span class="tx">' + esc(e.l.n) + (e.l.v ? ' <span class="b5mt p">≈</span>' : '') + '<small>' + (inc ? L('Masuk', 'In') : e.l.k === 'sav' ? L('Tabungan', 'Savings') : L('Keluar', 'Out')) + (st ? ' · ' + st : '') + '</small></span><span class="am"><span class="' + (inc ? 'in' : 'out') + '">' + (inc ? '+' : '−') + jt(e.a) + '</span>' + (bal != null ? '<small style="' + (bal < 0 ? 'color:var(--rc-out);font-weight:700' : '') + '">' + jt(bal) + '</small>' : e.done ? '<small>✓</small>' : '') + '</span></button>';
  }
  function lineById(D, id) { return D.lines.filter(function (l) { return l.id === id; })[0]; }
  function hrow(r, D) { var f = lineById(D, r.f), t = lineById(D, r.to); return '<div class="b5rv"><i>' + (r.t === 'td' ? IC.plus : I.swap) + '</i><div><b>' + esc(r.t === 'td' ? L('Tambah dana', 'Add funds') : (f ? f.n : '?')) + ' → ' + esc(t ? t.n : '?') + '</b><small>' + C.fmtTgl(r.tgl) + ' · ' + esc(r.oleh || '') + (r.why ? ' · ' + esc(r.why) : '') + '</small></div><b>' + jt(r.a) + '</b></div>'; }
  function lrow(l, Q) {
    var r = Q.R[l.id], p = pagu(l, Q.k), u = r.used, st = lst(l, Q), df = Q.td / dim(Q.k), q = p ? u / p : 0, sub = '';
    if (l.k === 'sav') sub = L('Transfer ke ', 'Transfer to ') + (l.acct || '?') + ' · ' + L('tgl ', 'day ') + (r.occ[0] || l.d);
    else if (l.m === 't') sub = +l.w > 0 ? L('Tiap ', 'Every ') + WDN[+l.w] + ' · ' + jt(l.a) + ' × ' + r.occ.length : L('Tgl ', 'Day ') + r.occ[0] + (l.v ? L(' · nominal perkiraan', ' · estimated amount') : '');
    else if (l.m === 'r') sub = (l.items || []).filter(function (i, n) { return r.items[n].q >= (+i.q || 0) * (+i.f || 1) || (Q.mk && Q.mk[l.id + '|' + n]); }).length + '/' + (l.items || []).length + L(' item terbeli', ' items bought') + (r.luar.length ? ' · ' + r.luar.length + L(' di luar daftar', ' unlisted') : '');
    else if (l.m === 'p') sub = l.k === 'out' ? L('Laju aman ', 'Safe pace ') + jt(Math.max(0, p - u) / Math.max(1, dim(Q.k) - Q.td + 1)) + L('/hari', '/day') : '';
    else sub = u ? L('Sudah cair', 'Received') : L('Tidak dihitung', 'Not counted');
    if (+l.rev) sub += ' · ' + L('revisi ', 'revised ') + (l.rev > 0 ? '+' : '') + jt(l.rev);
    var bc = st[0] === 'l' ? 'o' : st[0] === 'w' ? 'w' : '';
    return '<button class="b5lr" data-b5="line" data-v="' + l.id + '" style="--c:' + colOf(l.g) + '"><span class="ic">' + icOf(l) + '</span><span class="tx"><b>' + esc(l.n) + ' ' + mt(l) + '</b><small>' + esc(sub) + '</small>' + (l.k === 'out' && l.m !== 't' ? '<div class="b5lb"><i class="' + bc + '" style="width:' + Math.min(100, q * 100) + '%"></i>' + (Q.td ? '<em style="left:' + df * 100 + '%"></em>' : '') + '</div>' : '') + '</span><span class="am"><b>' + jt(u) + ' / ' + jt(p) + '</b>' + tag(st) + '</span></button>';
  }
  function tasks(o) {
    if (o !== me()) return ''; var out = [], tk = target(o), d = doc(o, tk);
    if (!d || d.status === 'draf' || d.status === 'ubah') { var n0 = d ? (d.langkah || []).filter(Boolean).length : 0; out.push({k: '#2a62b0', i: IC.edit, b: d && d.status === 'ubah' ? L('Budget ', 'Budget ') + mLab(tk) + L(' diminta ubah', ' needs changes') : L('Penyusunan ', 'Planning ') + mLab(tk) + (d ? L(' masih draf', ' is a draft') : L(' belum dimulai', ' not started')), s: d && d.status === 'ubah' && d.note ? '“' + esc(d.note.teks) + '” · ' + esc(d.note.oleh) : L('Langkah ', 'Step ') + n0 + '/6 · ' + L('tersimpan otomatis', 'autosaved'), a: 'sus', g: L('Lanjutkan', 'Continue'), st: d ? d.langkah : [0, 0, 0, 0, 0, 0]}); }
    else if (d.status === 'wait') out.push({k: '#c08a2a', i: IC.bell, b: L('Budget ', 'Budget ') + mLab(tk) + L(' menunggu persetujuan ', ' awaiting approval from ') + esc(partner(o)), s: L('Dikirim ', 'Sent ') + (d.kirim ? C.fmtTgl(d.kirim.tgl) : ''), a: 'sus', g: L('Lihat', 'View')});
    var D = docs(); Object.keys(D).forEach(function (id) { var x = D[id]; if (x.pemilik !== me() && x.status === 'wait') out.push({k: '#c08a2a', i: IC.bell, b: esc(x.pemilik) + L(' minta persetujuan budget ', ' asks approval for budget ') + mLab(x.bulan), s: L('Ketuk untuk meninjau', 'Tap to review'), a: 'appr', v: id, g: L('Tinjau', 'Review')}); });
    if (!out.length) return '';
    return '<div class="b5tasks">' + out.map(function (t) { return '<button class="b5task" style="--k:' + t.k + '" data-b5="' + t.a + '"' + (t.v ? ' data-v="' + esc(t.v) + '"' : '') + '><i>' + t.i + '</i><span><b>' + t.b + '</b><small>' + t.s + '</small>' + (t.st ? '<span class="b5st4">' + t.st.map(function (x) { return '<i class="' + (x ? 'on' : '') + '"></i>'; }).join('') + '</span>' : '') + '</span><em>' + t.g + '</em></button>'; }).join('') + '</div>';
  }

  /* ===================== detail baris ===================== */
  function ctx() { var o = own(), k = U.k || curK(), E = eff(o, k); return {o: o, k: k, E: E, D: E.d, Q: E.d ? calc(E.d, k) : null}; }
  function lineHTML(id) {
    var c = ctx(), D = c.D, l = D && lineById(D, id); if (!l) return '<div class="m-empty">-</div>';
    var Q = c.Q, r = Q.R[id], p = pagu(l, c.k), u = r.used, st = lst(l, Q), mine = c.o === me(), act = c.E.st === 'aktif';
    var h = '<div class="b5lh" style="--c:' + colOf(l.g) + '"><span class="ic">' + icOf(l) + '</span><div><b>' + esc(l.n) + '</b><small>' + esc(dn(l.g)) + ' · ' + esc(c.o) + '</small></div>' + mt(l) + '</div>';
    var bt = [];
    if (mine && c.k === curK()) { var cl = l.m === 'r' ? L('Catat beli', 'Record purchase') : l.m === 't' && r.paid < r.occ.length ? (l.k === 'in' ? L('Catat diterima', 'Record income') : l.k === 'sav' ? L('Catat transfer', 'Record transfer') : L('Catat bayar', 'Record payment')) : L('Catat', 'Record'); bt.push([IC.edit, cl, 'fc', id, 1]); }
    if (l.k === 'out' && mine && act && c.k === curK()) { bt.push([I.swap, L('Pindah dari sini', 'Move from here'), 'pd', id + '|from', 0]); bt.push([IC.plus, L('Tambah ke sini', 'Add here'), 'pd', id + '|to', 0]); }
    if (l.k !== 'sav') {
      h += '<div class="b5fl b6ev"><div class="b5ec">' + envHTML({id: l.id, n: l.n, u: u, p: p, c: colOf(l.g), ic: icOf(l), inc: l.k === 'in', stamp: 1}).replace('data-b5="line"', '') + '</div></div>';
      h += '<div class="b5k3 b6k"><div><small>' + (l.k === 'in' ? L('Rencana', 'Plan') : 'Pagu') + '</small><b>' + jt(p) + '</b>' + (+l.rev ? '<em>' + L('awal ', 'initial ') + jt(base(l, c.k)) + '</em>' : '') + '</div><div><small>' + (l.k === 'in' ? L('Diterima', 'Received') : L('Terpakai', 'Used')) + '</small><b>' + jt(u) + '</b></div><div><small>' + (p - u < 0 && l.k !== 'in' ? L('Lewat', 'Over') : L('Sisa', 'Left')) + '</small><b>' + jt(Math.abs(p - u)) + '</b></div></div>';
    } else {
      h += '<div class="b5k3"><div><small>' + L('Rencana', 'Plan') + '</small><b>' + jt(p) + '</b></div><div><small>' + L('Disetor', 'Saved') + '</small><b>' + jt(u) + '</b></div><div><small>' + L('Kurang', 'Left') + '</small><b>' + jt(p - u) + '</b><em>' + tag(st) + '</em></div></div>';
    }
    if (bt.length) h += '<div class="b6ac">' + bt.map(function (b) { return '<button class="' + (b[4] ? 'pr' : '') + '" data-b5="' + b[2] + '" data-v="' + esc(b[3]) + '"><i>' + b[0] + '</i><span>' + b[1] + '</span></button>'; }).join('') + '</div>';
    if (l.m === 'r') {
      var mk = (D.marks || {});
      h += '<h4 class="b5h4">' + L('Daftar belanja', 'Shopping list') + '</h4>' + (l.items || []).map(function (i, n) {
        var ri = r.items[n], tq = (+i.q || 0) * (+i.f || 1), pl = tq * (+i.h || 0), done = ri.q >= tq && tq > 0 || !!mk[id + '|' + n], d = ri.q ? ri.a - (+i.h || 0) * ri.q : 0;
        return '<div class="b5itm' + (done ? ' on' : ri.q || ri.a ? ' part' : '') + '"><button class="cb" data-b5="imk" data-v="' + id + '|' + n + '">' + I.ok + '</button><button class="bd" data-b5="iv" data-v="' + id + '|' + n + '"><span>' + esc(i.n) + ' <em>' + nq(ri.q) + '/' + nq(tq) + ' ' + esc(i.u || '') + '</em><small>' + L('rencana ', 'plan ') + jt(pl) + (ri.a ? L(' · aktual ', ' · actual ') + jt(ri.a) + (Math.abs(d) >= 1000 ? ' <i class="' + (d > 0 ? 'up' : 'dn') + '">(' + (d > 0 ? '+' : '−') + jt(Math.abs(d)) + ')</i>' : '') : mk[id + '|' + n] ? L(' · ditandai manual', ' · marked manually') : L(' · belum ada transaksi', ' · no transaction yet')) + '</small></span><b>' + (ri.a ? jt(ri.a) : '<span class="mut">' + jt(pl) + '</span>') + '</b></button></div>';
      }).join('');
      if (r.luar.length) h += '<h4 class="b5h4">' + L('Di luar daftar · ', 'Unlisted · ') + jt(sum(r.luar, function (x) { return +x.Jumlah; })) + '</h4>' + r.luar.map(function (x) { return '<div class="b5itm lu"><span class="cb">·</span><span class="bd"><span>' + esc(x.Barang || x.Toko || x.Catatan || dn(x.SubKategori) || L('Tanpa nama', 'Unnamed')) + '<small>' + C.fmtTgl(x.Waktu.substr(0, 10)) + L(' · tidak cocok dengan item', ' · no matching item') + '</small></span><b>' + jt(+x.Jumlah) + '</b></span>' + (act && mine ? '<button class="lk" data-b5="lu" data-v="' + esc(x.ID) + '|' + id + '">' + L('Hubungkan', 'Link') + '</button>' : '') + '</div>'; }).join('');
      h += '<div class="b5hint">' + L('Centang hanya menandai <b>sudah dibeli</b>. Terpakai selalu dari transaksi asli, jadi selisih harga tetap terlihat.', 'A tick only marks <b>bought</b>. Used amounts always come from real transactions.') + '</div>';
    }
    if (l.m === 't') {
      var sch = +l.w > 0 ? L('Tiap ', 'Every ') + WDN[+l.w] + ' (' + r.occ.join(', ') + ')' : L('Tanggal ', 'Day ') + (l.d >= 99 ? L('akhir bulan', 'month end') : l.d) + L(' tiap bulan', ' monthly');
      h += '<div class="b5kv"><span>' + L('Jadwal', 'Schedule') + '</span><b>' + sch + '</b></div>' + (l.k !== 'in' ? '<div class="b5kv"><span>' + L('Nominal', 'Amount') + '</span><b>' + (l.v ? L('Perkiraan (bisa berubah)', 'Estimate (may change)') : L('Tetap', 'Fixed')) + '</b></div>' : '') +
        '<div class="b5kv"><span>' + L('Status', 'Status') + '</span><b>' + r.paid + '/' + r.occ.length + ' ' + (l.k === 'in' ? L('diterima', 'received') : l.k === 'sav' ? L('disetor', 'saved') : L('dibayar', 'paid')) + '</b></div>';
      if (l.k === 'sav') h += '<div class="b5kv"><span>' + L('Akun penampung', 'Savings account') + '</span><b>' + esc(l.acct || '-') + '</b></div><div class="b5hint">' + L('Tercentang otomatis saat ada transaksi <b>Transfer ke ', 'Ticked automatically when you record a <b>Transfer to ') + esc(l.acct || '') + '</b>.</div>';
    }
    if (l.m === 'p' && l.k === 'out' && c.Q.td) { var td = c.Q.td, avg = u / td; h += '<div class="b5k3 b5k3b b6st"><div><small>' + L('Rata-rata', 'Average') + '</small><b>' + rp(avg) + '</b><em>' + L('per hari', 'per day') + '</em></div><div><small>' + L('Laju aman', 'Safe pace') + '</small><b>' + rp(Math.max(0, p - u) / Math.max(1, dim(c.k) - td + 1)) + '</b><em>' + L('per hari, sisa bulan', 'per day left') + '</em></div><div><small>' + L('Proyeksi', 'Projection') + '</small><b style="color:' + (avg * dim(c.k) > p ? 'var(--rc-out)' : 'inherit') + '">' + rp(avg * dim(c.k)) + '</b><em>' + L('akhir bulan', 'month end') + '</em></div></div>'; }
    if (l.m === 'pot') h += '<div class="b5kv"><span>' + L('Status', 'Status') + '</span><b>' + (u ? L('Cair ', 'Received ') + rp(u) : L('Belum cair (tidak dihitung)', 'Not received (not counted)')) + '</b></div>';
    if (r.tx.length) h += '<h4 class="b5h4">' + L('Transaksi · ', 'Transactions · ') + r.tx.length + '</h4><div class="b5txs">' + r.tx.slice().reverse().slice(0, U.txAll === id ? 999 : 5).map(function (x) { return '<div class="b5hr" data-act="tx-open" data-id="' + esc(x.ID) + '" style="--c:' + colOf(l.g) + '"><i class="ic">' + icOf(l) + '</i><span><b>' + esc(x.Barang || x.Toko || x.Catatan || x.SubKategori || x.Jenis) + '</b><small>' + C.fmtTgl(x.Waktu.substr(0, 10)) + '</small></span><b class="am ' + (l.k === 'in' ? 'in' : 'out') + '">' + (l.k === 'in' ? '+' : '−') + rp(+x.Jumlah) + '</b></div>'; }).join('') + '</div>' + (r.tx.length > 5 ? '<button class="b6all" data-b5="txall" data-v="' + id + '">' + (U.txAll === id ? L('Tampilkan 5 terbaru', 'Show latest 5') : L('Lihat semua ', 'Show all ') + r.tx.length + L(' transaksi', ' transactions')) + '</button>' : '');
    return h + '<div class="b6dnw"><button class="b6dn" data-b5="close" aria-label="' + L('Tutup', 'Close') + '">' + IC.dn + '</button></div>';
  }
  function itemHTML(id, n) {
    var c = ctx(), l = lineById(c.D, id), i = l.items[n], ri = c.Q.R[id].items[n], tq = (+i.q || 0) * (+i.f || 1);
    var h = '<div class="b5lh" style="--c:' + colOf(l.g) + '"><span class="ic">' + icOf(l) + '</span><div><b>' + esc(i.n) + '</b><small>' + esc(l.n) + ' · ' + nq(i.q) + ' ' + esc(i.u || '') + ' × ' + jt(i.h) + ((+i.f || 1) > 1 ? ' × ' + i.f + L(' kali', ' times') : '') + '</small></div></div>';
    h += '<div class="b5k3"><div><small>' + L('Rencana', 'Plan') + '</small><b>' + jt(tq * (+i.h || 0)) + '</b><em>' + nq(tq) + ' ' + esc(i.u || '') + '</em></div><div><small>' + L('Aktual', 'Actual') + '</small><b>' + jt(ri.a) + '</b><em>' + nq(ri.q) + ' ' + esc(i.u || '') + '</em></div><div><small>' + L('Harga rata-rata', 'Avg price') + '</small><b>' + (ri.q ? jt(ri.a / ri.q) : '–') + '</b><em>' + L('rencana ', 'plan ') + jt(i.h) + '</em></div></div>';
    h += '<div class="u5pg" style="--c:var(--rc-in)"><i style="width:' + Math.min(100, tq ? ri.q / tq * 100 : 0) + '%"></i></div>';
    h += '<h4 class="b5h4">' + L('Transaksi terhubung · ', 'Linked transactions · ') + ri.tx.length + '</h4>' + (ri.tx.length ? ri.tx.map(function (z) { return '<div class="b5kv"><span>' + esc(z.x.Barang || z.x.Toko || '-') + '<small>' + C.fmtTgl(z.x.Waktu.substr(0, 10)) + (z.q ? ' · ' + nq(z.q) + ' ' + esc(i.u || '') : '') + '</small></span><b>' + rp(+z.x.Jumlah) + '</b></div>'; }).join('') : '<div class="m-empty">' + L('Belum ada.', 'None yet.') + '</div>');
    return h + Z.foot('<button class="x-b2" data-b5="line" data-v="' + id + '">' + L('Kembali', 'Back') + '</button>', c.o === me() && c.k === curK() ? '<button class="x-b1" data-b5="fc" data-v="' + id + '|' + n + '">' + L('Catat beli', 'Record purchase') + '</button>' : '<span></span>');
  }

  /* ===================== pindah & tambah dana ===================== */
  function scQ(n) { setTimeout(function () { var q = $('.b6q[data-q="' + n + '"]'); if (q) q.scrollIntoView({block: 'center', behavior: 'smooth'}); }, 60); }
  function fixCh() { setTimeout(function () { [].forEach.call(document.querySelectorAll('.b6pcs'), function (r) { var o = r.querySelector('.on'); if (o) r.scrollLeft = Math.max(0, o.offsetLeft - 40); }); }, 20); }
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || (el.id !== 'b5pda' && el.id !== 'b5tda')) return;
    var v = num(el.value), f = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); el.value = v ? f : '';
    if (el.id === 'b5pda') { PD.a = v; TD.mode = 0; } else { TD.a = v; TD.mode = 1; }
    var pv = $('#b6pv'); if (pv) pv.outerHTML = pvHTML();
  });
  var PD = {f: null, t: null, a: 0, why: '', wa: false}, TD = {t: null, a: null}, INF7 = 0;
  function sisaOf(l, c) { return pagu(l, c.k) - c.Q.R[l.id].used; }
  function pcOf(l, c, add) { var p = pagu(l, c.k) + (add || 0); return p ? Math.round(c.Q.R[l.id].used / p * 100) : 0; }
  function pchip(l, c, on, act, sub, lock) { return '<button ' + (lock ? 'class="lk" data-b5="toast" data-v="' + esc(L('Terjadwal bernominal tetap terkunci', 'Fixed scheduled lines are locked')) + '"' : 'class="' + (on ? 'on' : '') + '" data-b5="' + act + '" data-v="' + l.id + '"') + '><i class="ic" style="--c:' + colOf(l.g) + '">' + icOf(l) + '</i><b>' + esc(l.n) + '</b><small>' + sub + '</small></button>'; }
  function pvHTML() {
    var c = ctx(), isT = cur() === 'b5x' && TD.mode, h = '';
    if (TD.mode) {
      var t = lineById(c.D, TD.t), a = Math.min(+TD.a || 0, c.Q.T.tdAvail);
      if (!t) return '<div class="b6pv" id="b6pv"></div>';
      return '<div class="b6pv" id="b6pv"><div class="r"><span>' + esc(t.n) + '</span><em>' + L('Pagu ', 'Budget ') + jt(pagu(t, c.k)) + ' → <b>' + jt(pagu(t, c.k) + a) + '</b></em></div><div class="r"><span>' + L('Terpakai', 'Used') + '</span><em>' + pcOf(t, c) + '% → <b>' + pcOf(t, c, a) + '%</b></em></div><div class="r"><span>' + L('Sisa dialokasikan', 'Left to allocate') + '</span><em>' + jt(c.Q.T.tdAvail) + ' → <b>' + jt(c.Q.T.tdAvail - a) + '</b></em></div></div>';
    }
    var f = lineById(c.D, PD.f), t2 = lineById(c.D, PD.t), a2 = +PD.a || 0;
    if (!f || !t2) return '<div class="b6pv" id="b6pv"><div class="r"><span>' + L('Pilih sumber dan tujuan', 'Pick source and target') + '</span></div></div>';
    var mx = sisaOf(f, c), bad = a2 > mx;
    return '<div class="b6pv" id="b6pv"><div class="r"><span>' + esc(f.n) + '</span><em>' + L('sisa ', 'left ') + jt(mx) + ' → <b class="' + (bad ? 'bad' : '') + '">' + jt(mx - a2) + '</b></em></div><div class="r"><span>' + esc(t2.n) + '</span><em>' + L('pagu ', 'budget ') + jt(pagu(t2, c.k)) + ' → <b>' + jt(pagu(t2, c.k) + a2) + '</b></em></div><div class="r"><span>' + L('Terpakai ', 'Used ') + esc(t2.n) + '</span><em>' + pcOf(t2, c) + '% → <b>' + pcOf(t2, c, a2) + '%</b></em></div>' + (bad ? '<div class="w">' + L('Melebihi sisa sumber', 'More than the source has left') + '</div>' : '') + '</div>';
  }
  function pdHTML() {
    TD.mode = 0; var c = ctx(), D = c.D, Q = c.Q, out = D.lines.filter(function (l) { return l.k === 'out'; });
    if (X.info && !INF7) { INF7 = 1; X.info.add('b6pd', L('Cara pindah dana', 'Moving funds'), [L('Pilih pos asal (yang masih ada sisa) dan pos tujuan (yang kurang).', 'Pick a source with money left and a target that is short.'), L('Isi nominal, atau ketuk saran: Tutup kekurangan, atau Semua sisa.', 'Enter an amount or tap a suggestion.'), L('Kotak Setelah dipindah menunjukkan sisa dan persen terpakai sebelum dan sesudah.', 'The preview shows before and after.'), L('Pagu awal tetap tersimpan di laporan, jadi perubahan bisa dilacak. Pos terjadwal bernominal tetap terkunci.', 'The initial budget stays in the report. Fixed scheduled lines are locked.')]); X.info.add('b6td', L('Cara tambah dana', 'Adding funds'), [L('Tambah dana memakai pemasukan potensi yang sudah cair, bukan uang dari pos lain.', 'Uses potential income already received.'), L('Kalau belum cair, catat dulu lewat tombol Catat cair.', 'If not received yet, record it first.'), L('Pilih pos tujuan, isi nominal, lalu Tambahkan. Pagu pos itu naik sebesar nominal.', 'Pick a target and amount; its budget goes up.'), L('Angka Tersedia berkurang setiap kali dana dialokasikan.', 'Available decreases as you allocate.')]); }
    var src = out.map(function (l) { return {l: l, s: sisaOf(l, c), lk: l.m === 't' && !l.v}; }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return (a.lk - b.lk) || (b.s / (pagu(b.l, c.k) || 1)) - (a.s / (pagu(a.l, c.k) || 1)); });
    var f = lineById(D, PD.f), t = lineById(D, PD.t), mx = f ? sisaOf(f, c) : 0, need = t ? Math.max(0, Q.R[t.id].used - pagu(t, c.k)) : 0;
    var tg0 = out.filter(function (l) { return l.id !== PD.f; }).sort(function (a, b) { var w = function (l) { var s = lst(l, Q)[0]; return s === 'w' || s === 'l' ? 1 : 0; }; return w(b) - w(a); });
    var qs = [50000, 100000, 200000].map(function (v) { return '<button data-b5="pq" data-v="' + v + '">' + jt(v) + '</button>'; }).join('');
    var ok = f && t && PD.a > 0 && PD.a <= mx;
    var qh = function (n, q, hint, done) { return '<div class="b6qh"><u class="' + (done ? 'ok' : '') + '">' + (done ? '✓' : n) + '</u><div><b>' + q + '</b>' + (hint ? '<small>' + hint + '</small>' : '') + '</div></div>'; };
    return '<div class="b5lh" style="--c:#7a5aa8"><span class="ic">' + I.swap + '</span><div><b>' + L('Pindah dana', 'Move funds') + '</b><small>' + L('Jawab 3 pertanyaan singkat', 'Three quick questions') + '</small></div>' + (X.info ? X.info.btn('b6pd', 'ii') : '') + '</div><div class="b5fm b6f">' +
      '<div class="b6q" data-q="1">' + qh(1, L('Pos mana yang mau ditambah dananya?', 'Which line needs more money?'), L('Biasanya yang sudah lewat atau hampir habis', 'Usually one that is over or nearly used up'), !!t) + '<div class="b6pcs">' + tg0.map(function (l) { return pchip(l, c, PD.t === l.id, 'pt', (Q.R[l.id].used > pagu(l, c.k) ? L('kurang ', 'short ') + jt(Q.R[l.id].used - pagu(l, c.k)) : lst(l, Q)[1].toLowerCase() + ' · ' + pcOf(l, c) + '%'), false); }).join('') + '</div></div>' +
      ((t || f) ? '<div class="b6q" data-q="2">' + qh(2, L('Diambil dari pos mana?', 'Take it from which line?'), L('Hanya pos yang masih punya sisa', 'Only lines with money left'), !!f) + '<div class="b6pcs">' + src.filter(function (x) { return x.l.id !== PD.t; }).map(function (x) { return pchip(x.l, c, PD.f === x.l.id, 'pf', L('sisa ', 'left ') + jt(x.s), x.lk); }).join('') + '</div></div>' : '') +
      ((t && f) ? '<div class="b6q" data-q="3">' + qh(3, L('Berapa yang dipindahkan?', 'How much to move?'), f ? L('Maksimal ', 'Max ') + jt(mx) + L(' dari ', ' from ') + esc(f.n) : '', PD.a > 0 && PD.a <= mx) + '<div class="b6amt"><span>Rp</span><input id="b5pda" inputmode="numeric" value="' + (PD.a ? String(PD.a).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '') + '" placeholder="0"></div><div class="b5qch">' + (need > 0 ? '<button class="sg" data-b5="pq" data-v="' + Math.min(need, mx) + '">' + L('Tutup kekurangan ', 'Cover shortfall ') + jt(Math.min(need, mx)) + '</button>' : '') + qs + '<button data-b5="pq" data-v="' + mx + '">' + L('Semua sisa', 'All left') + '</button></div>' + pvHTML() +
        '<label>' + L('Catatan (opsional)', 'Note (optional)') + '</label><input id="b5pdw" value="' + esc(PD.why) + '" placeholder="' + L('mis. ada acara keluarga', 'e.g. family event') + '">' + (partner(c.o) ? '<label class="b5ck"><input type="checkbox" id="b5pdwa"' + (PD.wa ? ' checked' : '') + '> ' + L('Beri tahu juga lewat WhatsApp ke ', 'Also tell via WhatsApp: ') + esc(partner(c.o)) + '</label>' : '') + '</div>' : '') + '</div>' +
      Z.foot('<button class="x-b2" data-b5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1' + (ok ? '' : ' off') + '" data-b5="pdok">' + L('Pindahkan', 'Move') + '</button>');
  }
  function pdRead() { var a = $('#b5pda'), w = $('#b5pdw'), x = $('#b5pdwa'); if (a) PD.a = num(a.value); if (w) PD.why = w.value; if (x) PD.wa = x.checked; }
  function tdHTML() {
    TD.mode = 1; pdHTML0 = 0; var c = ctx(), D = c.D, Q = c.Q, pot = D.lines.filter(function (l) { return l.k === 'in' && l.m === 'pot'; }), dest = D.lines.filter(function (l) { return (l.k === 'out' || l.k === 'sav') && !l.g5; }), av = Q.T.tdAvail;
    if (X.info && !INF7) pdHTML(), TD.mode = 1;
    var w0 = dest.filter(function (l) { var s = lst(l, Q)[0]; return l.k === 'out' && (s === 'w' || s === 'l'); })[0];
    if (TD.t && !lineById(D, TD.t)) TD.t = null; var t = lineById(D, TD.t), need = t && t.k === 'out' ? Math.max(0, Q.R[t.id].used - pagu(t, c.k)) : 0; if (t && TD.a == null) TD.a = need > 0 ? Math.min(need, av) : av; TD.a = TD.a == null ? null : Math.min(TD.a, av);
    var qh = function (n, q, hint, done) { return '<div class="b6qh"><u class="' + (done ? 'ok' : '') + '">' + (done ? '✓' : n) + '</u><div><b>' + q + '</b>' + (hint ? '<small>' + hint + '</small>' : '') + '</div></div>'; };
    return '<div class="b5lh" style="--c:#2f8f5b"><span class="ic">' + IC.plus + '</span><div><b>' + L('Tambah dana', 'Add funds') + '</b><small>' + L('Alokasikan pemasukan yang sudah cair', 'Allocate income already received') + '</small></div>' + (X.info ? X.info.btn('b6td', 'ii') : '') + '</div>' +
      '<div class="b6av"><small>' + L('Dana yang bisa dialokasikan', 'Funds you can allocate') + '</small><b>' + jt(av) + '</b>' + (pot.length ? '<div class="b6pot">' + pot.map(function (l) { var u = Q.R[l.id].used; return '<div><span>' + esc(l.n) + '<small>' + (u ? L('sudah cair', 'received') : L('potensi ', 'potential ') + jt(pagu(l, c.k)) + L(' · belum cair', ' · not received')) + '</small></span>' + (u ? '<b>' + jt(u) + ' ✓</b>' : '<button class="b5mini" data-b5="fc" data-v="' + l.id + '">' + L('Catat cair', 'Record') + '</button>') + '</div>'; }).join('') + '</div>' : '') + '</div>' +
      (av > 0 ? '<div class="b5fm b6f"><div class="b6q" data-q="1">' + qh(1, L('Pos mana yang mau ditambahin?', 'Which line gets the money?'), L('Pagu pos ini akan naik', 'Its budget goes up'), !!t) + '<div class="b6pcs">' + dest.map(function (l) { return pchip(l, c, TD.t === l.id, 'tt', l.k === 'sav' ? L('tabungan', 'savings') : (Q.R[l.id].used > pagu(l, c.k) ? L('kurang ', 'short ') + jt(Q.R[l.id].used - pagu(l, c.k)) : lst(l, Q)[1].toLowerCase() + ' · ' + pcOf(l, c) + '%'), false); }).join('') + '</div></div>' +
        (t ? '<div class="b6q" data-q="2">' + qh(2, L('Berapa yang ditambahkan?', 'How much to add?'), L('Maksimal ', 'Max ') + jt(av), TD.a > 0) + '<div class="b6amt"><span>Rp</span><input id="b5tda" inputmode="numeric" value="' + (TD.a ? String(TD.a).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '') + '" placeholder="0"></div><div class="b5qch">' + (need > 0 ? '<button class="sg" data-b5="tq" data-v="' + Math.min(need, av) + '">' + L('Tutup kekurangan ', 'Cover shortfall ') + jt(Math.min(need, av)) + '</button>' : '') + '<button data-b5="tq" data-v="' + av + '">' + L('Semua tersedia', 'All available') + '</button></div>' + pvHTML() + (partner(c.o) ? '<label class="b5ck"><input type="checkbox" id="b5tdwa"> ' + L('Beri tahu juga lewat WhatsApp ke ', 'Also tell via WhatsApp: ') + esc(partner(c.o)) + '</label>' : '') + '</div>' : '') + '</div>' + Z.foot('<button class="x-b2" data-b5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1' + (t && TD.a > 0 ? '' : ' off') + '" data-b5="tdok">' + L('Tambahkan', 'Add') + '</button>')
        : '<div class="b5hint">' + L('Belum ada pemasukan potensi yang cair. Catat dulu pemasukannya lewat tombol Catat cair, lalu kembali ke sini.', 'Nothing received yet. Record the income first.') + '</div>' + Z.foot('<span></span>', '<button class="x-b2" data-b5="close">' + L('Tutup', 'Close') + '</button>'));
  }
  var pdHTML0 = 0;
  function waOpen(t, file) {
    var go = function (f) { var d = {text: t}; if (f) d.files = [f]; if (navigator.share && (!f || (navigator.canShare && navigator.canShare(d)))) navigator.share(d).catch(function (er) { if (er && er.name !== 'AbortError') window.open(X.s5 && X.s5.waUrl ? X.s5.waUrl(t) : 'https://wa.me/?text=' + encodeURIComponent(t), '_blank'); }); else window.open(X.s5 && X.s5.waUrl ? X.s5.waUrl(t) : 'https://wa.me/?text=' + encodeURIComponent(t), '_blank'); };
    if (!file) { go(null); return; } file.then(function (f) { go(f); }, function () { go(null); });
  }

  /* ===================== Penyusunan ===================== */
  var STEPS = [['in', L('Pemasukan', 'Income')], ['t', L('Tagihan', 'Bills')], ['x', L('Belanja', 'Spending')], ['sav', L('Tabungan', 'Savings')], ['rv', L('Tinjau', 'Review')]];
  var LS = [0, 1, 2, 4, 5];
  var QS = {'in': [L('Pemasukan apa saja bulan ini?', 'What income do you expect?'), L('Gaji dan pemasukan pasti dihitung. Yang belum pasti tandai sebagai Potensi, tidak dipakai menutup pengeluaran.', 'Certain income counts; mark uncertain ones as Potential.'), L('sumber', 'source')],
    t: [L('Tagihan apa yang tanggalnya pasti?', 'Which bills have a fixed date?'), L('Cicilan, internet, listrik. Satu tagihan satu baris, bulanan atau mingguan.', 'Instalments, internet, power. One line each.'), L('tagihan', 'bill')],
    x: [L('Belanja apa saja yang mau dianggarkan?', 'What spending do you want to budget?'), L('Isi dari daftar item (rincian) atau cukup satu angka perkiraan. Dipilih per pos.', 'Itemized list or a single estimate, per line.'), L('pos belanja', 'spending line')],
    sav: [L('Mau menabung berapa bulan ini?', 'How much will you save?'), L('Setoran ke akun penampung disisihkan dulu sebelum dibelanjakan.', 'Savings are set aside first.'), L('tabungan', 'saving')]};
  var PS = {step: -1, sr: false, k: '', go: 0};
  var INF8 = 0;
  function th(n) { return n ? String(Math.round(+n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''; }
  function qh8(n, q, hint, done) { return '<div class="b6qh"><u class="' + (done ? 'ok' : '') + '">' + (done ? '✓' : n) + '</u><div><b>' + q + '</b>' + (hint ? '<small>' + hint + '</small>' : '') + '</div></div>'; }
  function avgSpend(kode, k, n) { var s = 0, i; for (i = 1; i <= n; i++) { var mk = addM(k, -i); for (var id in S.tx) { var x = S.tx[id]; if (x.Status === 'Aktif' && x.KodeAkun === kode && C2.monthKey(x.Waktu) === mk && x.PemilikDompet === own()) s += +x.Jumlah || 0; } } return Math.round(s / n / 1000) * 1000; }
  function info8() { if (X.info && !INF8) { INF8 = 1; X.info.add('b8', L('Menyusun budget', 'Building a budget'), [L('Lima langkah: Pemasukan, Tagihan, Belanja, Tabungan, lalu Tinjau. Ketuk titik di atas untuk loncat langkah.', 'Five steps; tap a dot to jump.'), L('Angka besar = sisa rencana: pemasukan pasti dikurangi semua pagu. Kalau merah, rencanamu defisit.', 'Big number = plan balance. Red means deficit.'), L('Ketuk baris untuk mengubah. Tiap baris ditanya pelan-pelan: namanya, cara menghitung, lalu nominal.', 'Tap a row to edit.'), L('Draf tersimpan otomatis. Setelah Tinjau, kirim ke pasangan untuk disetujui atau langsung terapkan.', 'Autosaved. Send for approval or apply.')]); } return X.info ? X.info.btn('b8', 'ii') : ''; }
  function sus() {
    var o = me(), k = PS.k || target(o), d = draft(o, k), T = calc(d, k).T, gs0 = X.g5 ? sum(X.g5.budLines(o, k), function (l) { return l.a; }) : 0, sisa = T.inPasti - T.pOut - T.pSav - gs0, ro = d.status === 'wait' || d.status === 'aktif', lg = d.langkah || [];
    if (!ro && !PS.go && d.status === 'draf' && !lg.some(Boolean) && d.lines.length && d.from) return start(d, k, T);
    if (PS.step < 0) { PS.step = 4; for (var i0 = 0; i0 < 5; i0++) if (!lg[LS[i0]]) { PS.step = i0; break; } }
    var st = PS.step, key = STEPS[st][0], q = QS[key];
    var h = '<div class="a5 b5 b5s"><div class="b7h"><div class="b7top"><div><small>' + L('Sisa rencana ', 'Plan balance ') + mLab(k) + '</small><b class="' + (sisa < 0 ? 'neg' : '') + '">' + rpn(sisa) + '</b></div>' + info8() + '</div>' +
      '<div class="b7mini"><span><small>' + L('Masuk', 'In') + '</small><b>' + jt(T.inPasti) + '</b></span><span><small>' + L('Belanja', 'Spend') + '</small><b>' + jt(T.pOut) + '</b></span><span><small>' + L('Tabungan', 'Save') + '</small><b>' + jt(T.pSav) + '</b></span></div>' +
      '<div class="b7dots">' + STEPS.map(function (s, i) { var dn0 = lg[LS[i]]; return '<button data-b5="step" data-v="' + i + '" class="' + (dn0 ? 'dn ' : '') + (st === i ? 'on' : '') + '"><i>' + (dn0 && st !== i ? I.ok : i + 1) + '</i><em>' + s[1] + '</em></button>'; }).join('') + '</div>' +
      '<div class="b5sv"><i></i>' + (d.status === 'wait' ? L('Terkirim · menunggu persetujuan ', 'Sent · awaiting ') + esc(partner(o)) : d.status === 'aktif' ? L('Disetujui · aktif', 'Approved · active') : d.status === 'ubah' ? L('Diminta ubah · ', 'Changes requested · ') + esc(d.note ? d.note.oleh : '') : L('Draf · tersimpan otomatis', 'Draft · autosaved') + (d.from ? ' · ' + (d.from === 'lama' ? L('dari budget lama', 'from old budget') : L('disalin dari ', 'copied from ') + mLab(d.from)) : '')) + '</div></div>';
    if (d.status === 'ubah' && d.note) h += '<div class="b5wn">' + IC.bell + '<div><b>' + esc(d.note.oleh) + ':</b> “' + esc(d.note.teks) + '”</div></div>';
    if (st < 4) {
      var ls = key === 'in' ? d.lines.filter(function (l) { return l.k === 'in'; }) : key === 'sav' ? d.lines.filter(function (l) { return l.k === 'sav'; }) : key === 'x' ? d.lines.filter(function (l) { return l.k === 'out' && (l.m === 'r' || l.m === 'p'); }) : d.lines.filter(function (l) { return l.k === 'out' && l.m === 't'; }), gs = [];
      ls.forEach(function (l) { if (gs.indexOf(l.g) < 0) gs.push(l.g); });
      h += '<div class="b7q"><small>' + L('Langkah ', 'Step ') + (st + 1) + L(' dari 5', ' of 5') + '</small><b>' + q[0] + '</b><p>' + q[1] + '</p></div>';
      if (key === 'sav' && X.g5) { var GL0 = X.g5.budLines(o, k); if (GL0.length) h += '<div class="a5c b7gl"><div class="hd"><b>' + L('Dari Dana Tujuan', 'From savings goals') + '</b><em>' + jt(sum(GL0, function (l) { return l.a; })) + '</em></div><p>' + L('Otomatis, tidak perlu diisi. Ini setoran bulan ini dari Dana Tujuan yang aktif. Mau ubah nominal atau tanggalnya? Ketuk barisnya.', 'Automatic. Monthly deposits from active goals. Tap to adjust.') + '</p>' + GL0.map(function (l) { return '<button class="b5cal" data-b5="line" data-v="' + esc(l.id) + '"><span class="d"><b>' + l.d + '</b><small>' + L('TGL', 'DAY') + '</small></span><span class="tx">' + esc(l.n) + '<small>' + L('Transfer ke ', 'Transfer to ') + esc(l.acct) + '</small></span><span class="am">' + jt(l.a) + '</span></button>'; }).join('') + '</div>'; }
      h += '<div class="a5c a5sec b5sec">' + (ls.length ? srch(ls.length) : '<div class="b7em">' + L('Belum ada. Ketuk tombol di bawah untuk menambah.', 'Nothing yet. Tap below to add.') + '</div>') + gs.map(function (g, gi) { var gl = ls.filter(function (l) { return l.g === g; }); return acc('pn:' + key + ':' + g, gIc(g), dn(g), gl.length + L(' baris', ' lines'), '', '<b>' + jt(sum(gl, function (l) { return pagu(l, k); })) + '</b>', gl.map(function (l) { return drow(l, k); }).join(''), gs.length <= 2 || gi === 0); }).join('') +
        (ro ? '' : '<button class="b5add" data-b5="new" data-v="' + key + '">' + IC.plus + L('Tambah ', 'Add ') + q[2] + '</button>') + '</div>';
      h += '<div class="b5info">' + L('Total langkah ini: ', 'Step total: ') + '<b>' + rp(sum(ls, function (l) { return pagu(l, k); })) + '</b>' + (key === 'in' ? L(' · potensi ', ' · potential ') + rp(sum(ls.filter(function (l) { return l.m === 'pot'; }), function (l) { return pagu(l, k); })) + L(' (tidak dihitung)', ' (not counted)') : '') + '</div>';
      if (!ro) h += '<div class="b7nx">' + (st > 0 ? '<button class="b7bk" data-b5="sprev" aria-label="' + L('Kembali', 'Back') + '">' + IC.ch.replace('M9 6l6 6-6 6', 'M15 6l-6 6 6 6') + '</button>' : '') + '<button class="b7go" data-b5="snext"><span>' + L('Lanjut · ', 'Next · ') + STEPS[st + 1][1] + '</span>' + IC.ch + '</button></div>';
    } else h += '<div class="b7q"><small>' + L('Langkah 5 dari 5', 'Step 5 of 5') + '</small><b>' + L('Sudah pas? Cek dulu ringkasannya', 'All good? Check the summary') + '</b><p>' + L('Lihat perubahan dan arus kas sebelum dikirim.', 'See changes and cash flow before sending.') + '</p></div>' + review(d, k, o);
    return h + '</div>';
  }
  function start(d, k, T) {
    var pb = d.from === 'lama' ? L('budget lama', 'old budget') : mLab(d.from), n = d.lines.length;
    return '<div class="a5 b5 b5s"><div class="b7h"><div class="b7top"><div><small>' + L('Susun budget', 'Build budget') + '</small><b class="t">' + mLab(k) + '</b></div>' + info8() + '</div><div class="b7q in"><b>' + L('Mau mulai dari mana?', 'Where do you want to start?') + '</b><p>' + L('Semuanya masih bisa diubah, langkah demi langkah.', 'You can still change everything.') + '</p></div></div>' +
      '<div class="b7st"><button data-b5="sgo" data-v="copy"><span class="ic">' + IC.edit + '</span><span class="tx"><b>' + L('Salin dari ', 'Copy from ') + pb + '</b><small>' + n + L(' pos · masuk ', ' lines · in ') + jt(T.inPasti) + L(' · keluar ', ' · out ') + jt(T.pOut + T.pSav) + '</small></span><u>' + L('Disarankan', 'Suggested') + '</u></button>' +
      '<button data-b5="sgo" data-v="blank"><span class="ic">' + IC.plus + '</span><span class="tx"><b>' + L('Mulai dari kosong', 'Start empty') + '</b><small>' + L('Isi sendiri dari awal', 'Fill in from scratch') + '</small></span></button></div></div>';
  }
  function chg(lines, prev, k) { return lines.map(function (l) { var p0 = (prev || []).filter(function (x) { return x.id === l.id || (x.n === l.n && x.k === l.k); })[0]; return {l: l, o: p0 ? pagu(p0, k) : 0, v: pagu(l, k)}; }).filter(function (x) { return x.o !== x.v; }); }
  function prevLines(o, k) { var b = latestAktif(o, k); return b ? b.lines : null; }
  function review(d, k, o) {
    var T = calc(d, k).T, prev = prevLines(o, k), P0 = prev ? calc({lines: prev, pemilik: o, links: {}}, k).T : null, sisa = T.inPasti - T.pOut - T.pSav, F = flow(d, k), cg = chg(d.lines, prev, k);
    var h = '<div class="a5c b5card"><h3>' + L('Ringkasan ', 'Summary ') + mLab(k) + (prev ? '<small>' + L('vs bulan lalu', 'vs last plan') + '</small>' : '') + '</h3>' + [[L('Pemasukan pasti', 'Certain income'), T.inPasti, P0 && P0.inPasti], [L('Potensi (tidak dihitung)', 'Potential (not counted)'), T.inPot, P0 && P0.inPot], [L('Pengeluaran', 'Spending'), T.pOut, P0 && P0.pOut], [L('Tabungan & Goals', 'Savings & Goals'), T.pSav, P0 && P0.pSav]].map(function (r) { return '<div class="b5kv"><span>' + r[0] + '</span><b>' + rp(r[1]) + (P0 ? '<small>' + (r[1] === r[2] ? L('sama', 'same') : (r[1] > r[2] ? '▲ ' : '▼ ') + jt(Math.abs(r[1] - r[2]))) + '</small>' : '') + '</b></div>'; }).join('') +
      '<div class="b5kv"><span><b>' + L('Sisa rencana', 'Plan balance') + '</b></span><b style="color:' + (sisa < 0 ? 'var(--rc-out)' : 'var(--rc-in)') + '">' + rpn(sisa) + (sisa < 0 ? L(' (defisit)', ' (deficit)') : '') + '</b></div></div>';
    if (prev) h += '<div class="a5c a5sec b5sec"><h3>' + L('Perubahan', 'Changes') + '<b>' + cg.length + '</b></h3>' + (cg.length ? cg.map(function (x) { return '<div class="b5kv"><span>' + esc(x.l.n) + '</span><b>' + jt(x.o) + ' → ' + jt(x.v) + '</b></div>'; }).join('') : '<div class="m-empty">' + L('Sama persis dengan bulan lalu.', 'Same as last month.') + '</div>') + '</div>';
    var pt = partner(o);
    if (d.status === 'draf' || d.status === 'ubah') h += '<div class="b5info">' + (pt ? L('Setelah dikirim, draf dikunci dan ', 'After sending, the draft is locked and ') + '<b>' + esc(pt) + '</b>' + L(' diminta menyetujui. Bila belum disetujui saat bulan mulai, dipakai budget <b>Sementara</b>.', ' is asked to approve.') : L('Kamu satu-satunya pengguna, jadi budget langsung diterapkan.', 'You are the only user, so it applies right away.')) + '</div><div class="b5nx b7nx"><button class="b7bk" data-b5="sprev" aria-label="' + L('Kembali', 'Back') + '">' + IC.ch.replace('M9 6l6 6-6 6', 'M15 6l-6 6 6 6') + '</button><button class="b7go g" data-b5="send"><span>' + (pt ? L('Kirim ke ', 'Send to ') + esc(pt) : L('Terapkan budget', 'Apply budget')) + '</span>' + (pt ? I.wa : I.ok) + '</button></div>';
    else if (d.status === 'wait') h += '<div class="b5tasks"><div class="b5task" style="--k:#c08a2a"><i>' + IC.bell + '</i><span><b>' + L('Menunggu persetujuan ', 'Awaiting approval from ') + esc(pt) + '</b><small>' + L('Draf dikunci sampai disetujui atau diminta ubah', 'Locked until approved or sent back') + '</small></span></div></div><div class="b5bt" style="margin:10px 16px 0"><button class="x-b2" data-b5="rmwa">' + I.wa + L(' Ingatkan', ' Remind') + '</button><button class="x-b2" data-b5="unsend">' + L('Tarik kembali', 'Withdraw') + '</button></div>';
    else h += '<div class="b5tasks"><div class="b5task" style="--k:#2f7a58"><i>' + I.ok + '</i><span><b>' + L('Disetujui ', 'Approved by ') + esc(d.ap ? d.ap.oleh : '') + '</b><small>' + L('Aktif untuk ', 'Active for ') + mLab(k) + '</small></span></div></div>';
    return h;
  }
  function drow(l, k) {
    var sub = ''; if (l.k === 'sav') sub = L('Transfer ke ', 'Transfer to ') + (l.acct || '?') + ' · ' + L('tgl ', 'day ') + l.d;
    else if (l.m === 't') sub = +l.w > 0 ? L('Tiap ', 'Every ') + WDN[+l.w] + ' · ' + jt(l.a) + ' × ' + wDays(k, l.w).length : L('Tgl ', 'Day ') + (l.d >= 99 ? L('akhir bulan', 'month end') : l.d) + (l.k === 'in' ? '' : l.v ? L(' · nominal perkiraan', ' · estimated') : L(' · tetap', ' · fixed'));
    else if (l.m === 'r') sub = (l.items || []).length + ' item · ' + (l.items || []).slice(0, 3).map(function (i) { return i.n; }).join(', ');
    else if (l.m === 'p') sub = L('Perkiraan', 'Estimate') + (l.kode ? ' · ' + L('rata-rata 3 bln ', '3-mo avg ') + jt(avgSpend(l.kode, k, 3)) : '');
    else sub = L('Potensi · tidak dihitung', 'Potential · not counted');
    return '<button class="b5lr" data-b5="ed" data-v="' + l.id + '" style="--c:' + colOf(l.g) + '"><span class="ic">' + icOf(l) + '</span><span class="tx"><b>' + esc(l.n) + ' ' + mt(l) + '</b><small>' + esc(sub) + '</small></span><span class="am"><b>' + jt(pagu(l, k)) + '</b><small>' + IC.edit + '</small></span></button>';
  }
  /* editor baris */
  var ED = null;
  function katList(J) { return S.M.kategori.filter(function (c) { return c.Jenis === J && c.Kategori !== X.NONOP_G; }); }
  function edOpen(id, key) {
    var o = me(), k = PS.k || target(o), d = draft(o, k);
    if (id) ED = clone(lineById(d, id)); else {
      var kk = key === 'in' ? 'in' : key === 'sav' ? 'sav' : 'out', m = key === 'in' ? 't' : key === 'sav' ? 't' : key === 'x' ? 'p' : key, c0 = katList(kk === 'in' ? 'Income' : 'Expense')[0] || {};
      ED = {id: null, k: kk, kode: kk === 'sav' ? '' : c0.KodeAkun || '', g: kk === 'sav' ? L('Tabungan', 'Savings') : c0.Kategori || '', n: '', m: m, a: 0, d: 1, w: 0, v: 0, rev: 0, items: m === 'r' ? [{n: '', q: 1, u: 'pcs', h: 0, f: 1}] : null, acct: ''};
    }
    Z.sheet('b5ed', edHTML());
  }
  function subOpts(KL, cg) { return KL.filter(function (c) { return !cg || dn(c.Kategori) === cg; }).map(function (c) { return '<option value="' + esc(dn(c.SubKategori)) + '">'; }).join(''); }
  function pv8() {
    var e = ED, k = PS.k || target(me()), b = base(e, k), w = e.m === 't' && +e.w > 0;
    return '<div class="b6pv" id="b7pv"><div class="r"><span>' + L('Pagu ', 'Budget ') + mLab(k) + '</span><em><b>' + rp(b) + '</b></em></div>' + (w ? '<div class="r"><span>' + wDays(k, e.w).length + ' × ' + WDN[+e.w] + '</span><em>' + jt(+e.a || 0) + L(' per kali', ' each') + '</em></div>' : '') + '</div>';
  }
  function edHTML() {
    var e = ED, k = PS.k || target(me()), isIn = e.k === 'in', sav = e.k === 'sav', M = isIn ? [['t', L('Terjadwal', 'Scheduled'), L('Tanggal dan nominal sudah pasti', 'Fixed date and amount')], ['pot', L('Potensi', 'Potential'), L('Belum pasti, tidak dihitung', 'Uncertain, not counted')]] : sav ? [] : [['t', L('Terjadwal', 'Scheduled'), L('Tagihan bertanggal: cicilan, listrik', 'Dated bill')], ['r', L('Rincian', 'Itemized'), L('Dihitung dari daftar belanja', 'From an item list')], ['p', L('Perkiraan', 'Estimate'), L('Cukup satu angka sebulan', 'One monthly number')]];
    var c0 = isIn ? '#2f8f5b' : sav ? '#2a62b0' : '#c0762a', nm = !!(e.n || (e.kode && kat(e.kode))), b0 = base(e, k);
    var h = '<div class="b5lh" style="--c:' + c0 + '"><span class="ic">' + (e.id ? IC.edit : IC.plus) + '</span><div><b>' + (e.id ? L('Ubah ', 'Edit ') : L('Tambah ', 'Add ')) + (isIn ? L('pemasukan', 'income') : sav ? L('tabungan', 'saving') : L('pengeluaran', 'spending')) + '</b><small>' + mLab(k) + L(' · tersimpan otomatis ke draf', ' · autosaved to draft') + '</small></div></div><div class="b5fm b6f">';
    h += '<div class="b6q" data-q="1">' + qh8(1, isIn ? L('Dari mana pemasukannya?', 'Where is it from?') : sav ? L('Menabung untuk apa?', 'Saving for what?') : L('Pengeluaran apa ini?', 'What is this expense?'), '', !!e.n) + '<input id="b5en" value="' + esc(e.n) + '" placeholder="' + (isIn ? L('mis. Gaji', 'e.g. Salary') : sav ? L('mis. Dana darurat', 'e.g. Emergency fund') : L('mis. Listrik', 'e.g. Electricity')) + '">';
    if (!sav) { var KL = katList(isIn ? 'Income' : 'Expense'), cc0 = kat(e.kode), cg0 = cc0 ? dn(cc0.Kategori) : '', cs0 = cc0 ? dn(cc0.SubKategori) : '', cats = []; KL.forEach(function (c) { var d1 = dn(c.Kategori); if (cats.indexOf(d1) < 0) cats.push(d1); });
      h += '<div class="b7two"><div><label>' + L('Kategori', 'Category') + '</label><input id="b5ekg" list="b7cl" value="' + esc(cg0) + '" placeholder="' + L('Pilih / ketik', 'Pick / type') + '" autocomplete="off"></div><div><label>' + L('Subkategori', 'Subcategory') + '</label><input id="b5ek" list="b7sl" value="' + esc(cs0) + '" placeholder="' + L('Pilih / ketik', 'Pick / type') + '" autocomplete="off"></div></div><datalist id="b7cl">' + cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist><datalist id="b7sl">' + subOpts(KL, cg0) + '</datalist>'; }
    h += '</div>';
    if (sav) h += '<div class="b6q" data-q="2">' + qh8(2, L('Ditabung ke akun mana?', 'Which account?'), L('Transfer ke akun penampung', 'Transfer to a savings account'), !!e.acct) + '<select id="b5eac">' + (e.acct ? '' : '<option value="">' + L('Pilih akun…', 'Pick…') + '</option>') + S.M.dompetAktif.filter(function (d) { return d.Pemilik === me(); }).map(function (d) { return '<option' + (d.Nama === e.acct ? ' selected' : '') + '>' + esc(d.Nama) + '</option>'; }).join('') + '</select></div>';
    else h += '<div class="b6q" data-q="2">' + qh8(2, L('Bagaimana cara menghitungnya?', 'How is it counted?'), '', true) + '<div class="b7md">' + M.map(function (m) { return '<button data-b5="em" data-v="' + m[0] + '" class="' + (e.m === m[0] ? 'on' : '') + '"><b>' + m[1] + '</b><small>' + m[2] + '</small></button>'; }).join('') + '</div></div>';
    var t3 = e.m === 'r' ? L('Isi daftar belanjanya', 'Fill in the items') : e.m === 'p' ? L('Berapa pagunya sebulan?', 'Monthly budget?') : e.m === 'pot' ? L('Perkiraan nominalnya?', 'Estimated amount?') : sav ? L('Berapa dan tanggal berapa?', 'How much and when?') : isIn ? L('Berapa dan kapan diterima?', 'How much and when?') : L('Berapa dan kapan jatuh tempo?', 'How much and when due?');
    h += '<div class="b6q" data-q="3">' + qh8(3, t3, '', b0 > 0);
    if (e.m === 't') {
      h += '<div class="b6amt"><span>Rp</span><input id="b5ea" inputmode="numeric" value="' + th(e.a) + '" placeholder="0"></div>' +
        '<label>' + (+e.w > 0 ? L('Hari', 'Weekday') : L('Tanggal', 'Day')) + '</label>' + (+e.w > 0 ? '<select id="b5ew">' + [1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<option value="' + i + '"' + (+e.w === i ? ' selected' : '') + '>' + WDN[i] + '</option>'; }).join('') + '</select>' : '<div class="b7dt"><input type="date" id="b5edt" ' + (+e.d >= 99 ? 'disabled ' : '') + 'min="' + k + '-01" max="' + k + '-' + dim(k) + '" value="' + k + '-' + ('0' + Math.min(+e.d >= 99 ? dim(k) : (+e.d || 1), dim(k))).slice(-2) + '"><button data-b5="eme" class="' + (+e.d >= 99 ? 'on' : '') + '">' + L('Akhir bulan', 'Month end') + '</button></div>');
      if (!sav) h += '<label>' + L('Diulang', 'Repeat') + '</label><div class="b5seg"><button data-b5="ew" data-v="0" class="' + (+e.w > 0 ? '' : 'on') + '">' + L('Tiap bulan', 'Monthly') + '</button><button data-b5="ew" data-v="1" class="' + (+e.w > 0 ? 'on' : '') + '">' + L('Tiap minggu', 'Weekly') + '</button></div>';
      if (!isIn && !sav) h += '<label>' + L('Nominalnya', 'Amount is') + '</label><div class="b5seg"><button data-b5="ev" data-v="0" class="' + (e.v ? '' : 'on') + '">' + L('Tetap', 'Fixed') + '</button><button data-b5="ev" data-v="1" class="' + (e.v ? 'on' : '') + '">' + L('Perkiraan', 'Estimate') + '</button></div><div class="b5hint">' + (e.v ? L('Tanggal pasti, nominal diperkirakan. Bisa jadi sumber Pindah dana bila ternyata lebih murah.', 'Date fixed, amount estimated.') : L('Nominal tetap tidak bisa dijadikan sumber Pindah dana.', 'Fixed amounts are locked from moves.')) + '</div>';
      h += pv8();
    }
    if (e.m === 'r') h += '<div class="b5ieh"><span>Item</span><span>' + L('Jml', 'Qty') + '</span><span>' + L('Satuan', 'Unit') + '</span><span>' + L('Harga', 'Price') + '</span><span>×/' + L('bln', 'mo') + '</span><span></span></div>' + e.items.map(function (i, n) { return '<div class="b5ie"><input data-b5i="' + n + '|n" value="' + esc(i.n) + '" placeholder="Item"><input data-b5i="' + n + '|q" inputmode="decimal" value="' + esc(i.q) + '"><input data-b5i="' + n + '|u" value="' + esc(i.u || '') + '" list="b5sat"><input data-b5i="' + n + '|h" inputmode="numeric" value="' + esc(i.h) + '"><input data-b5i="' + n + '|f" inputmode="numeric" value="' + esc(i.f) + '"><button data-b5="ix" data-v="' + n + '">' + I.x + '</button></div>'; }).join('') +
      '<datalist id="b5sat">' + ['kg', 'gram', 'liter', 'pcs', 'pak', 'paket', 'kaleng', 'botol', 'ikat', 'butir', 'bungkus'].map(function (u) { return '<option>' + u + '</option>'; }).join('') + '</datalist><button class="b5add" data-b5="ia">' + IC.plus + L('Tambah item', 'Add item') + '</button><div class="b5itot"><span>' + L('Total pagu', 'Total') + '</span><b id="b5etot">' + rp(b0) + '</b></div>';
    if (e.m === 'p' || e.m === 'pot') {
      var a3 = e.kode ? avgSpend(e.kode, k, 3) : 0, lm = e.kode ? avgSpend(e.kode, k, 1) : 0;
      h += '<div class="b6amt"><span>Rp</span><input id="b5ea" inputmode="numeric" value="' + th(e.a) + '" placeholder="0"></div>' + (e.m === 'p' && (a3 || lm) ? '<div class="b5qch">' + (a3 ? '<button data-b5="eq" data-v="' + a3 + '">' + L('Rata-rata 3 bln · ', '3-mo avg · ') + jt(a3) + '</button>' : '') + (lm ? '<button data-b5="eq" data-v="' + lm + '">' + L('Bulan lalu · ', 'Last month · ') + jt(lm) + '</button>' : '') + (a3 ? '<button data-b5="eq" data-v="' + Math.round(a3 * 1.1 / 1000) * 1000 + '">+10%</button>' : '') + '</div>' : '') + (e.m === 'pot' ? '<div class="b5hint">' + L('Potensi tidak dihitung untuk menutup pengeluaran. Saat cair, alokasikan lewat Tambah dana.', 'Not counted until received.') + '</div>' : '') + pv8();
    }
    h += '</div></div>';
    return '<div class="b5note"><i class="tp"></i>' + h + Z.foot(e.id ? '<button class="x-b2" data-b5="edel">' + L('Hapus', 'Delete') + '</button>' : '<button class="x-b2" data-b5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-b5="esave">' + L('Simpan', 'Save') + '</button>') + '</div>';
  }
  function edRead() {
    var e = ED, v = function (s) { var x = $(s); return x ? x.value : null; };
    var n = v('#b5en'); if (n != null) e.n = n.trim(); var kk = v('#b5ek'), kg = v('#b5ekg'); if (kk != null) { var KL = katList(e.k === 'in' ? 'Income' : 'Expense'), hit = KL.filter(function (c) { return dn(c.SubKategori).toLowerCase() === kk.trim().toLowerCase() && (!kg || dn(c.Kategori).toLowerCase() === kg.trim().toLowerCase()); })[0] || KL.filter(function (c) { return dn(c.SubKategori).toLowerCase() === kk.trim().toLowerCase(); })[0] || (kg ? KL.filter(function (c) { return dn(c.Kategori).toLowerCase() === kg.trim().toLowerCase(); })[0] : null); if (hit) { e.kode = hit.KodeAkun; e.g = hit.Kategori; } }
    var ac = v('#b5eac'); if (ac != null) e.acct = ac; var a = v('#b5ea'); if (a != null) e.a = num(a); var dd = v('#b5edt'); if (dd) e.d = +dd.substr(8, 2) || e.d; var w = v('#b5ew'); if (w != null) e.w = +w;
    [].forEach.call(document.querySelectorAll('[data-b5i]'), function (x) { var q = x.getAttribute('data-b5i').split('|'), it = e.items[+q[0]]; if (!it) return; it[q[1]] = (q[1] === 'q') ? dec(x.value) : (q[1] === 'h' || q[1] === 'f') ? num(x.value) : x.value; });
  }

  /* ===================== persetujuan & WhatsApp ===================== */
  function link(id) { return location.origin + location.pathname + '#b5=' + id; }
  function waText(d) {
    var k = d.bulan, T = calc(d, k).T, cg = chg(d.lines, prevLines(d.pemilik, k), k);
    return L('Budget ', 'Budget ') + mLab(k) + ' · ' + d.pemilik + '\n' + L('Pemasukan pasti ', 'Certain income ') + rp(T.inPasti) + (T.inPot ? ' (' + L('potensi ', 'potential ') + jt(T.inPot) + ')' : '') + '\n' + L('Pengeluaran ', 'Spending ') + rp(T.pOut) + '\n' + L('Tabungan & Goals ', 'Savings ') + rp(T.pSav) + '\n' + L('Sisa rencana ', 'Balance ') + rpn(T.inPasti - T.pOut - T.pSav) +
      (cg.length ? '\n\n' + L('Perubahan dari bulan lalu:', 'Changes:') + '\n' + cg.slice(0, 12).map(function (x) { return '• ' + x.l.n + ' ' + jt(x.o) + ' → ' + jt(x.v); }).join('\n') : '') + '\n\n' + L('Mohon ditinjau & disetujui ya 🙏', 'Please review & approve 🙏') + '\n' + link(did(d.pemilik, k));
  }
  function notaSpec(d) {
    var N = X.nota; if (!N) return null; var k = d.bulan, T = calc(d, k).T, G = {}, cg = chg(d.lines, prevLines(d.pemilik, k), k), theme = document.documentElement.getAttribute('data-theme') || 'navy', cols = {navy: ['#34495f', '#1c2937'], rose: ['#8c1d40', '#5c1229']}[theme] || ['#34495f', '#1c2937'];
    d.lines.filter(function (l) { return l.k !== 'in'; }).forEach(function (l) { G[l.g] = (G[l.g] || 0) + pagu(l, k); });
    var rx = function (n) { return 'Rp ' + C.fmtNum(Math.round(n)); };
    return {band: {title: L('BUDGET ', 'BUDGET ') + mLab(k).toUpperCase(), sub: d.pemilik + ' · ' + (d.status === 'aktif' ? L('disetujui', 'approved') : L('menunggu persetujuan', 'awaiting approval')), c1: cols[0], c2: cols[1]}, footer: L('Dibuat dengan Do it', 'Made with Do it'),
      ops: function (p) {
        p.kv(L('Pemasukan pasti', 'Certain income'), rx(T.inPasti)); p.kv(L('Potensi (tidak dihitung)', 'Potential (not counted)'), rx(T.inPot)); p.dash();
        Object.keys(G).forEach(function (g) { p.kv(dn(g), rx(G[g])); });
        if (cg.length) { p.dash(); p.font(700, 10.5); p.y += 12; p.text(L('PERUBAHAN', 'CHANGES'), N.PAD, p.y, {color: cols[0]}); p.y += 2; cg.slice(0, 12).forEach(function (x) { p.kv(x.l.n, jt(x.o) + ' → ' + jt(x.v)); }); }
        p.dash(); p.kv(L('SISA RENCANA', 'BALANCE'), rx(T.inPasti - T.pOut - T.pSav), {size: 13, bold: true});
      }};
  }
  function notaFile(d) {
    var N = X.nota, sp = notaSpec(d); if (!N || !sp) return null;
    return (N.fonts ? N.fonts() : Promise.resolve()).then(function () { return new Promise(function (res) { N.render(sp).toBlob(function (b) { try { res(b ? new File([b], 'Budget ' + d.bulan + ' ' + d.pemilik.replace(/[^A-Za-z0-9 ]/g, '') + '.png', {type: 'image/png'}) : null); } catch (e) { res(null); } }, 'image/png'); }); });
  }
  function sendHTML(d) {
    var pt = partner(d.pemilik);
    return '<h3>' + L('Kirim untuk persetujuan', 'Send for approval') + '</h3><div class="m-sub">' + L('Draf dikunci sampai ', 'Locked until ') + esc(pt) + L(' menyetujui atau meminta ubah.', ' approves or sends it back.') + '</div><div class="u5shl"><button data-b5="sendapp"><i style="background:var(--wal1)">' + IC.bell + '</i><span><b>' + L('Kirim di aplikasi saja', 'Send in the app only') + '</b><small>' + esc(pt) + L(' mendapat pengingat di Beranda', ' gets a reminder on Home') + '</small></span></button><button data-b5="sendwa"><i style="background:#25a35a">' + I.wa + '</i><span><b>' + L('Kirim + bagikan ke WhatsApp', 'Send + share via WhatsApp') + '</b><small>' + L('Teks ringkasan + nota PNG + link ke lembar persetujuan', 'Summary text + PNG + approval link') + '</small></span></button></div>' + Z.foot('<span></span>', '<button class="x-b2" data-b5="close">' + L('Batal', 'Cancel') + '</button>');
  }
  function waHTML(d) { return '<h3>' + L('Pesan WhatsApp', 'WhatsApp message') + '</h3><div class="m-sub">' + L('Teks bisa diubah. Persetujuan tetap ditekan di aplikasi lewat link.', 'Editable. Approval still happens in the app.') + '</div><textarea class="u5msg" id="b5wam" rows="9">' + esc(waText(d)) + '</textarea><label class="b5ck"><input type="checkbox" id="b5watt" checked> ' + L('Lampirkan nota PNG', 'Attach PNG') + '</label>' + Z.foot('<button class="x-b2" data-b5="send">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1 u5wa" data-b5="wago">' + L('Bagikan', 'Share') + '</button>'); }
  function apprHTML(id, note) {
    var d = docs()[id]; if (!d) return '<div class="m-empty">-</div>'; var k = d.bulan, T = calc(d, k).T, cg = chg(d.lines, prevLines(d.pemilik, k), k);
    if (note) return '<h3>' + L('Minta ubah', 'Request changes') + '</h3><div class="m-sub">' + L('Draf kembali ke ', 'The draft goes back to ') + esc(d.pemilik) + L(' dengan catatanmu.', ' with your note.') + '</div><div class="b5fm"><label>' + L('Catatan', 'Note') + '</label><textarea class="u5msg" id="b5apn" rows="4" placeholder="' + L('mis. Skincare cukup 250rb, sisanya ke tabungan', 'e.g. reduce snacks') + '"></textarea></div><label class="b5ck"><input type="checkbox" id="b5apwa" checked> ' + L('Kirim catatan juga lewat WhatsApp', 'Also send via WhatsApp') + '</label>' + Z.foot('<button class="x-b2" data-b5="appr" data-v="' + esc(id) + '">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1" data-b5="aprq" data-v="' + esc(id) + '">' + L('Kirim catatan', 'Send note') + '</button>');
    if (d.status !== 'wait') return '<h3>' + L('Budget ', 'Budget ') + mLab(k) + ' · ' + esc(d.pemilik) + '</h3><div class="m-sub">' + (d.status === 'aktif' ? L('Sudah disetujui.', 'Already approved.') : L('Belum dikirim untuk persetujuan.', 'Not sent for approval.')) + '</div>' + Z.foot('<span></span>', '<button class="x-b2" data-b5="close">' + L('Tutup', 'Close') + '</button>');
    return '<h3>' + L('Budget ', 'Budget ') + mLab(k) + ' · ' + esc(d.pemilik) + '</h3><div class="m-sub">' + L('Dikirim ', 'Sent ') + (d.kirim ? C.fmtTgl(d.kirim.tgl) : '') + L(' · minta persetujuanmu', ' · asks for your approval') + '</div><div class="b5k3"><div><small>' + L('Pemasukan pasti', 'Income') + '</small><b>' + jt(T.inPasti) + '</b><em>' + L('potensi ', 'potential ') + jt(T.inPot) + '</em></div><div><small>' + L('Pengeluaran', 'Spending') + '</small><b>' + jt(T.pOut) + '</b></div><div><small>' + L('Tabungan', 'Savings') + '</small><b>' + jt(T.pSav) + '</b></div></div><div class="b5kv"><span>' + L('Sisa rencana', 'Balance') + '</span><b>' + rpn(T.inPasti - T.pOut - T.pSav) + '</b></div>' +
      '<h4 class="b5h4">' + L('Perubahan · ', 'Changes · ') + cg.length + '</h4>' + cg.map(function (x) { return '<div class="b5kv"><span>' + esc(x.l.n) + ' ' + mt(x.l) + '</span><b>' + jt(x.o) + ' → ' + jt(x.v) + '</b></div>'; }).join('') + Z.foot('<button class="x-b2" data-b5="aprn" data-v="' + esc(id) + '">' + L('Minta ubah', 'Request changes') + '</button>', '<button class="x-b1 b5g" data-b5="aprok" data-v="' + esc(id) + '">' + L('Setujui', 'Approve') + '</button>');
  }

  /* ===================== Laporan ===================== */
  var RU = {k: ''};
  function rep() {
    var o = own(), k = RU.k || curK(), E = eff(o, k), D = E.d, h = '<div class="a5 b5"><div class="a5hero b5h"><div class="a5top">' + mnav(k, firstK(o), curK(), 'rmon') + '<span style="flex:1"></span>' + ownBtn() + '</div>';
    if (!D) return h + '<div class="b5none"><b>' + L('Tidak ada budget bulan ini', 'No budget this month') + '</b></div></div></div>';
    var Q = calc(D, k), done = k < curK(), lines = D.lines.filter(function (l) { return l.k === 'out'; }), gs = [];
    lines.forEach(function (l) { if (gs.indexOf(l.g) < 0) gs.push(l.g); });
    var G = gs.map(function (g) { var gl = lines.filter(function (l) { return l.g === g; }); return {g: g, aw: sum(gl, function (l) { return D.awal && D.awal[l.id] != null ? D.awal[l.id] : base(l, k); }), rv: sum(gl, function (l) { return pagu(l, k); }), re: sum(gl, function (l) { return Q.R[l.id].used; })}; });
    var A0 = sum(G, function (x) { return x.aw; }), R0 = sum(G, function (x) { return x.rv; }), E0 = sum(G, function (x) { return x.re; }), acc = R0 ? Math.max(0, Math.round(100 - sum(G, function (x) { return Math.abs(x.re - x.rv); }) / R0 * 100)) : 0;
    h += '<small>' + (done ? L('Akurasi budget', 'Budget accuracy') : L('Bulan berjalan · hari ke-', 'In progress · day ') + Q.td) + '</small><div class="a5big">' + (done ? acc + '%' : rp(E0)) + '</div><div class="b5g3 on"><div><small>' + L('Rencana awal', 'Initial') + '</small><b>' + jt(A0) + '</b></div><div><small>' + L('Setelah revisi', 'Revised') + '</small><b>' + jt(R0) + '</b></div><div><small>' + L('Realisasi', 'Actual') + '</small><b>' + jt(E0) + '</b></div></div></div>';
    h += '<div class="a5acts b5acts" id="a5acts"><button data-b5="rpng"><i>' + IC.share + '</i>' + L('Nota PNG', 'PNG') + '</button></div>';
    var over = G.filter(function (x) { return x.re > x.rv; }).sort(function (a, b) { return (b.re - b.rv) - (a.re - a.rv); });
    var C0 = [icard(E0 > R0 ? '#c0533b' : '#2f7a58', I.chart, E0 > R0 ? L('Lewat budget', 'Over budget') : L('Di bawah budget', 'Under budget'), rp(Math.abs(R0 - E0)), E0 > R0 ? L('realisasi melebihi pagu revisi', 'actual above revised') : L('dari pagu revisi', 'below revised')), icard('#c0533b', I.warn, L('Kelompok lewat', 'Over groups'), over.length ? esc(dn(over[0].g)) : '–', over.length ? L('lewat ', 'over ') + jt(over[0].re - over[0].rv) : L('tidak ada', 'none')), icard('#2a62b0', I.swap, L('Pindah dana', 'Fund moves'), (D.hist || []).length + L(' kali', ' times'), rp(sum(D.hist || [], function (x) { return x.a; })))];
    h += '<div class="a5ins a5sw" data-a5d="b5rind">' + C0.join('') + '</div><div id="b5rind">' + A.dots(C0.length) + '</div>';
    h += '<div class="a5c a5sec b5sec"><h3>' + L('Per kelompok', 'Per group') + '<b>' + L('awal · revisi · realisasi', 'initial · revised · actual') + '</b></h3>' + G.map(function (x) { var mx = Math.max(x.aw, x.rv, x.re, 1), c = colOf(x.g); return '<div class="b5rr"><div class="t">' + esc(dn(x.g)) + '<small style="color:' + (x.re > x.rv ? 'var(--rc-out)' : 'var(--rc-in)') + '">' + (x.re > x.rv ? L('lewat ', 'over ') + jt(x.re - x.rv) : done ? L('hemat ', 'saved ') + jt(x.rv - x.re) : Math.round(x.re / (x.rv || 1) * 100) + L('% terpakai', '% used')) + '</small></div><div class="bb">' + [[L('Awal', 'Init'), x.aw, 'color-mix(in srgb,' + c + ' 40%,transparent)'], [L('Revisi', 'Rev'), x.rv, c], [L('Real', 'Act'), x.re, x.re > x.rv ? 'var(--rc-out)' : 'var(--rc-in)']].map(function (z) { return '<div><span>' + z[0] + '</span><div class="tr"><i style="width:' + z[1] / mx * 100 + '%;background:' + z[2] + '"></i></div><em>' + jt(z[1]) + '</em></div>'; }).join('') + '</div></div>'; }).join('') + '</div>';
    var T = Q.T; h += '<div class="a5c a5sec b5sec"><h3>' + L('Pemasukan & tabungan', 'Income & savings') + '</h3><div class="b5kv"><span>' + L('Pemasukan pasti', 'Certain income') + '</span><b>' + jt(T.inGot) + ' / ' + jt(T.inPasti) + '</b></div><div class="b5kv"><span>' + L('Potensi yang cair', 'Potential received') + '</span><b>' + rp(T.potCair) + '</b></div><div class="b5kv"><span>' + L('Setoran Goals', 'Goal deposits') + '</span><b>' + jt(T.uSav) + ' / ' + jt(T.pSav) + '</b></div><div class="b5kv"><span>' + L('Di luar budget', 'Outside budget') + '</span><b>' + rp(T.unb) + '</b></div></div>';
    h += '<div class="a5c a5sec b5sec"><h3>' + L('Riwayat pindah dana', 'Fund moves') + '<b>' + (D.hist || []).length + '</b></h3>' + ((D.hist || []).length ? D.hist.slice().reverse().map(function (r) { return hrow(r, D); }).join('') : '<div class="m-empty">' + L('Belum ada.', 'None.') + '</div>') + '</div>';
    return h + '</div>';
  }
  function repSpec() {
    var o = own(), k = RU.k || curK(), D = eff(o, k).d; if (!D || !X.nota) return null; var Q = calc(D, k), G = {}; D.lines.filter(function (l) { return l.k === 'out'; }).forEach(function (l) { var g = G[l.g] = G[l.g] || {p: 0, u: 0}; g.p += pagu(l, k); g.u += Q.R[l.id].used; });
    var rx = function (n) { return 'Rp ' + C.fmtNum(Math.round(n)); };
    return {band: {title: L('LAPORAN BUDGET ', 'BUDGET REPORT ') + mLab(k).toUpperCase(), sub: o, c1: '#34495f', c2: '#1c2937'}, footer: L('Dibuat dengan Do it', 'Made with Do it'), ops: function (p) {
      Object.keys(G).forEach(function (g) { p.kv(dn(g), jt(G[g].u) + ' / ' + jt(G[g].p)); }); p.dash(); p.kv(L('Terpakai', 'Used'), rx(Q.T.uOut)); p.kv(L('Pagu', 'Budget'), rx(Q.T.pOut)); p.kv(L('Sisa', 'Left'), rx(Q.T.pOut - Q.T.uOut), {size: 13, bold: true}); }};
  }

  /* ===================== aksi ===================== */
  function toast(t) { if (X.toast) X.toast(t); }
  function reshow(h) { if (/^<div class="b5lh"/.test(h)) h = '<div class="b5note"><i class="tp"></i>' + h + '</div>'; if ($('#m-ovl .m-sheet.x-sh')) Z.resheet(h); else Z.sheet('b5x', h); }
  function cur() { var p = S.page; return p && p.name === 'x42' ? p.arg : ''; }
  function rer() { MC = {}; X.render(); }
  function formOpen(init) { var go = function () { if (X.m5c) X.m5c.open(init); else X.openForm(init); }; if ($('#m-ovl .m-sheet.x-sh')) Z.close(go); else go(); }
  function lineForm(id, n) {
    var c = ctx(), l = lineById(c.D, id); if (!l) return; var init = {b5: {l: id, i: n != null ? n : null}};
    if (l.k === 'sav') { init.jenis = 'Transfer'; init.dompetTujuan = l.acct; init.jumlah = pagu(l, c.k); }
    else { init.jenis = l.k === 'in' ? 'Income' : 'Expense'; if (l.kode) init.kodeAkun = l.kode; if (l.m === 't') init.jumlah = +l.w > 0 ? +l.a : pagu(l, c.k); if (n != null && l.items[n]) init.barang = l.items[n].n; else if (l.m === 't') init.barang = l.n; }
    formOpen(init);
  }
  function setStatus(d, st, extra) { var x = clone(d); x.status = st; Object.assign(x, extra || {}); delete DRC[x.pemilik + '|' + x.bulan]; put(x, true); return x; }
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t) return;
    if (t.id === 'b7q') { var qq = t.value.trim().toLowerCase(), root = t.closest('.b6pl,.b5sec') || document; [].forEach.call(root.querySelectorAll('.b6rw,.b5cal,.b5lr'), function (r) { r.style.display = !qq || r.textContent.toLowerCase().indexOf(qq) >= 0 ? '' : 'none'; }); [].forEach.call(root.querySelectorAll('.b7ac'), function (g) { var n = [].filter.call(g.querySelectorAll('.b6rw,.b5cal,.b5lr'), function (r) { return r.style.display !== 'none'; }).length; g.style.display = n ? '' : 'none'; if (qq) g.classList.toggle('open', n > 0); else g.classList.toggle('open', U.ac[g.getAttribute('data-ak')] != null ? !!U.ac[g.getAttribute('data-ak')] : g.classList.contains('open')); }); return; }
    if (t.id === 'b5ea' && ED) { var nv = num(t.value); t.value = th(nv); edRead(); var pq = $('#b7pv'); if (pq) pq.outerHTML = pv8(); return; }
    if (t.getAttribute && t.getAttribute('data-b5i') && ED) { edRead(); var tt = $('#b5etot'); if (tt) tt.textContent = rp(base(ED, PS.k || target(me()))); }
  });
  document.addEventListener('change', function (e) { var t = e.target; if (t && (t.id === 'b5ew' || t.id === 'b5edt') && ED) { edRead(); var pq = $('#b7pv'); if (pq) pq.outerHTML = pv8(); } if (t && t.id === 'b5ekg' && ED) { var dl = $('#b7sl'); if (dl) dl.innerHTML = subOpts(katList(ED.k === 'in' ? 'Income' : 'Expense'), t.value.trim()); var se = $('#b5ek'); if (se) se.value = ''; }
    if (t && t.id === 'b5ek' && ED) { edRead(); var c = kat(ED.kode); if (c && !$('#b5en').value) $('#b5en').value = dn(c.SubKategori); } });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-b5]'); if (!b) return; e.stopPropagation();
    var a = b.getAttribute('data-b5'), v = b.getAttribute('data-v') || '', c;
    if (a === 'close') { Z.close(); return; }
    if (a === 'toast') { toast(v); return; }
    if (a === 'own') { reshow('<h3>' + L('Budget milik', 'Budget of') + '</h3><div class="b5pick">' + users().map(function (u) { return '<button data-b5="owns" data-v="' + esc(u) + '" class="' + (u === own() ? 'on' : '') + '">' + I.user + '<span>' + esc(u) + '<small>' + (u === me() ? L('kamu', 'you') : L('lihat saja', 'view only')) + '</small></span></button>'; }).join('') + '</div>' + Z.foot('<span></span>', '<button class="x-b2" data-b5="close">' + L('Tutup', 'Close') + '</button>')); return; }
    if (a === 'owns') { U.own = v; Z.close(); rer(); return; }
    if (a === 'mon') { U.k = addM(U.k || curK(), +v); rer(); return; }
    if (a === 'rmon') { RU.k = addM(RU.k || curK(), +v); rer(); return; }
    if (a === 'hr') { U.hr = !U.hr; rer(); return; }
    if (a === 'ac') { var ael = b.closest('.b7ac'); if (ael) { var oo = !ael.classList.contains('open'); ael.classList.toggle('open', oo); U.ac[v] = oo ? 1 : 0; } return; }
    if (a === 'acall') { [].forEach.call(document.querySelectorAll('.b7ac'), function (x) { x.classList.toggle('open', v === '1'); U.ac[x.getAttribute('data-ak')] = v === '1' ? 1 : 0; }); return; }
    if (a === 'schall') { U.schAll = 1; rer(); return; }
    if (a === 'sv') { U.sv = v; rer(); return; }
    if (a === 'sr') { PS.sr = !PS.sr; rer(); return; }
    if (a === 'tab') { var _ti = ['plan', 'sav', 'his'].indexOf(U.tab); U.pi = _ti < 0 ? null : _ti; U.dir = 0; U.tab = v === 'in' || v === 'out' ? 'plan' : v; U.sv = 'bud'; if (cur() !== 'b5' && cur() !== 'bud') Z.go('bud'); else rer(); setTimeout(function () { var f = $('.b5fch'); if (f) f.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 60); return; }
    if (a === 'sus') { if (b.classList.contains('dim')) { toast(L('Penyusunan hanya untuk budget milikmu', 'You can only plan your own budget')); return; } PS.step = -1; PS.k = ''; Z.go('b5s'); return; }
    if (a === 'rep') { var M2 = X.m42 && X.m42.R, ck = curK(), kk = U.k || ck; if (M2) { M2.m = 'bulan'; M2.o = (+kk.substr(0, 4) - +ck.substr(0, 4)) * 12 + (+kk.substr(5, 2) - +ck.substr(5, 2)); M2.w = own(); } if (window.DoIt && DoIt.setTab) { DoIt.setTab('laporan'); setTimeout(function () { var cr = document.querySelector('.rp6-car[data-k="bd"]'), sc = cr && cr.closest('.rp6-sec'); if (sc) { sc.scrollIntoView({block: 'start'}); var bx = sc.getBoundingClientRect().top; if (bx < 60) { var h0 = document.scrollingElement; [window, document.getElementById('m-scr')].forEach(function (e) { try { (e || window).scrollBy(0, bx - 70); } catch (x) {} }); } } }, 350); } else { RU.k = U.k; Z.go('b5r'); } return; }
    if (a === 'rpng') { var sp = repSpec(); if (sp) X.nota.fonts().then(function () { X.nota.share(X.nota.render(sp), 'Laporan Budget ' + (RU.k || curK()), L('Laporan budget', 'Budget report')); }); return; }
    if (a === 'evt') { Z.go('e5d', v); return; }
    if (a === 'txall') { U.txAll = U.txAll === v ? null : v; reshow(lineHTML(v)); return; }
    if (a === 'line') { U.txAll = null; if (/^g5:/.test(v) && X.g5) { Z.go('g5d', v.slice(3)); return; } reshow(lineHTML(v)); return; }
    if (a === 'iv') { var q = v.split('|'); reshow(itemHTML(q[0], +q[1])); return; }
    if (a === 'imk') { c = ctx(); if (c.E.st !== 'aktif' || c.o !== me()) { toast(L('Hanya untuk budget aktif milikmu', 'Only for your active budget')); return; } var q2 = v.split('|'), d0 = clone(c.D); d0.marks = d0.marks || {}; if (d0.marks[v]) delete d0.marks[v]; else d0.marks[v] = 1; put(d0); setTimeout(function () { reshow(lineHTML(q2[0])); rer(); }, 20); toast(d0.marks[v] ? L('Ditandai sudah dibeli (Terpakai tidak berubah)', 'Marked bought') : L('Tanda dihapus', 'Mark removed')); return; }
    if (a === 'lu') { var q3 = v.split('|'), l3 = lineById(ctx().D, q3[1]); reshow('<h3>' + L('Hubungkan ke item', 'Link to item') + '</h3><div class="b5pick">' + l3.items.map(function (i, n) { return '<button data-b5="lnk" data-v="' + esc(q3[0]) + '|' + q3[1] + '|' + n + '"><span>' + esc(i.n) + '<small>' + nq(i.q * (i.f || 1)) + ' ' + esc(i.u || '') + '</small></span></button>'; }).join('') + '</div><div class="b5fm"><label>' + L('Jumlah (opsional)', 'Quantity (optional)') + '</label><input id="b5lq" inputmode="decimal" placeholder="0"></div>' + Z.foot('<button class="x-b2" data-b5="line" data-v="' + q3[1] + '">' + L('Kembali', 'Back') + '</button>', '<span></span>')); return; }
    if (a === 'lnk') { var q4 = v.split('|'), c4 = ctx(), d4 = clone(c4.D), qq = dec(($('#b5lq') || {}).value); d4.links = d4.links || {}; d4.links[q4[0]] = {l: q4[1], i: +q4[2], q: qq}; put(d4); setTimeout(function () { reshow(lineHTML(q4[1])); rer(); }, 20); toast(L('Transaksi dihubungkan', 'Linked')); return; }
    if (a === 'fc') { var q5 = v.split('|'); lineForm(q5[0], q5[1] !== undefined && q5[1] !== '' ? +q5[1] : null); return; }
    if (a === 'pd') { c = ctx(); if (c.k !== curK()) { toast(L('Hanya untuk bulan berjalan', 'Current month only')); return; } if (c.E.st !== 'aktif' || c.o !== me()) { toast(c.E.st === 'tmp' ? L('Budget Sementara: pindah dana setelah disetujui', 'Temporary budget: approve first') : L('Hanya untuk budget milikmu', 'Your budget only')); return; } var q6 = v.split('|'); PD = {f: q6[1] === 'from' ? q6[0] : null, t: q6[1] === 'to' ? q6[0] : null, a: 0, why: '', wa: false};
      reshow(pdHTML()); return; }
    if (a === 'pf') { pdRead(); PD.f = v; if (PD.t === v) PD.t = null; reshow(pdHTML()); fixCh(); scQ(3); return; }
    if (a === 'pt') { pdRead(); PD.t = v; reshow(pdHTML()); fixCh(); scQ(PD.f ? 3 : 2); return; }
    if (a === 'tt') { TD.t = v; TD.a = num(($('#b5tda') || {}).value) || null; reshow(tdHTML()); fixCh(); scQ(2); return; }
    if (a === 'tq') { TD.a = +v; reshow(tdHTML()); fixCh(); return; }
    if (a === 'pq') { pdRead(); PD.a = +v; reshow(pdHTML()); fixCh(); return; }
    if (a === 'pdok') {
      pdRead(); c = ctx(); var f = lineById(c.D, PD.f), to = lineById(c.D, PD.t); if (!f || !to || !PD.a) { toast(L('Pilih sumber, tujuan, dan nominal', 'Pick source, target and amount')); return; }
      var mx = pagu(f, c.k) - c.Q.R[f.id].used; if (PD.a > mx) { toast(L('Maksimal ', 'Max ') + jt(mx)); return; }
      var d1 = clone(c.D); lineById(d1, f.id).rev = (+lineById(d1, f.id).rev || 0) - PD.a; lineById(d1, to.id).rev = (+lineById(d1, to.id).rev || 0) + PD.a; d1.hist = (d1.hist || []).concat([{t: 'pd', f: f.id, to: to.id, a: PD.a, why: PD.why, oleh: me(), tgl: today()}]); put(d1, true);
      Z.close(); rer(); toast(L('Dipindahkan ', 'Moved ') + jt(PD.a) + (partner(c.o) ? L(' · ', ' · ') + partner(c.o) + L(' diberi notifikasi', ' notified') : ''));
      if (PD.wa) waOpen(L('Pindah dana budget ', 'Budget move ') + mLab(c.k) + ': ' + f.n + ' → ' + to.n + ' ' + rp(PD.a) + (PD.why ? ' (' + PD.why + ')' : '') + '\n' + link(did(c.o, c.k)));
      return;
    }
    if (a === 'td') { c = ctx(); if (c.k !== curK()) { toast(L('Hanya untuk bulan berjalan', 'Current month only')); return; } if (c.E.st !== 'aktif' || c.o !== me()) { toast(c.E.st === 'tmp' ? L('Budget Sementara: tambah dana setelah disetujui', 'Temporary budget: approve first') : L('Hanya untuk budget milikmu', 'Your budget only')); return; } TD = {t: null, a: null}; reshow(tdHTML()); return; }
    if (a === 'tdok') { c = ctx(); var t1 = lineById(c.D, TD.t), am = Math.min(num(($('#b5tda') || {}).value), c.Q.T.tdAvail), wa = ($('#b5tdwa') || {}).checked; if (!t1 || !am) { toast(L('Isi nominal', 'Enter an amount')); return; }
      var d2 = clone(c.D); lineById(d2, t1.id).rev = (+lineById(d2, t1.id).rev || 0) + am; d2.tdUsed = (+d2.tdUsed || 0) + am; d2.hist = (d2.hist || []).concat([{t: 'td', f: '', to: t1.id, a: am, oleh: me(), tgl: today()}]); put(d2, true); Z.close(); rer(); toast(L('Ditambahkan ', 'Added ') + jt(am) + L(' ke ', ' to ') + t1.n);
      if (wa) waOpen(L('Tambah dana budget ', 'Budget top-up ') + mLab(c.k) + ': ' + t1.n + ' +' + rp(am) + '\n' + link(did(c.o, c.k))); return; }
    /* Penyusunan */
    var o = me(), k = PS.k || target(o), d = cur() === 'b5s' || /^(ed|e[mwvq]|eme|ia|ix|esave|edel|new|send|sendapp|sendwa|wago|unsend|rmwa|step|snext|sprev|sgo)$/.test(a) ? draft(o, k) : null;
    if (a === 'sgo') { PS.go = 1; if (v === 'blank') { var db = clone(d); db.lines = []; db.from = ''; saveDraft(db); } PS.step = -1; rer(); window.scrollTo(0, 0); return; }
    if (a === 'step') { PS.step = +v; rer(); window.scrollTo(0, 0); return; }
    if (a === 'snext' || a === 'sprev') { if (a === 'snext' && d && (d.status === 'draf' || d.status === 'ubah')) { var dx = clone(d); dx.langkah = (dx.langkah || [0, 0, 0, 0, 0, 0]).slice(); dx.langkah[LS[PS.step]] = 1; if (PS.step === 2) dx.langkah[3] = 1; saveDraft(dx); } PS.step = Math.max(0, Math.min(4, PS.step + (a === 'snext' ? 1 : -1))); rer(); window.scrollTo(0, 0); return; }
    if (a === 'new') { if (d.status === 'wait' || d.status === 'aktif') return; edOpen(null, v); return; }
    if (a === 'ed') { if (d.status === 'wait' || d.status === 'aktif') { toast(L('Draf terkunci', 'Draft is locked')); return; } edOpen(v); return; }
    if (a === 'em') { edRead(); ED.m = v; if (v === 'r' && !ED.items) ED.items = [{n: '', q: 1, u: 'pcs', h: 0, f: 1}]; Z.resheet(edHTML()); return; }
    if (a === 'eme') { edRead(); ED.d = +ED.d >= 99 ? 1 : 99; Z.resheet(edHTML()); return; }
    if (a === 'ew') { edRead(); ED.w = v === '1' ? (ED.w || 1) : 0; Z.resheet(edHTML()); return; }
    if (a === 'ev') { edRead(); ED.v = v === '1' ? 1 : 0; Z.resheet(edHTML()); return; }
    if (a === 'eq') { var ea = $('#b5ea'); if (ea) { ea.value = th(v); edRead(); var pq = $('#b7pv'); if (pq) pq.outerHTML = pv8(); } return; }
    if (a === 'ia') { edRead(); ED.items.push({n: '', q: 1, u: 'pcs', h: 0, f: 1}); Z.resheet(edHTML()); return; }
    if (a === 'ix') { edRead(); ED.items.splice(+v, 1); Z.resheet(edHTML()); return; }
    if (a === 'esave') {
      edRead(); if (!ED.n) { var cc = kat(ED.kode); if (cc) ED.n = dn(cc.SubKategori); } if (!ED.n) { toast(L('Isi nama dulu', 'Enter a name')); return; }
      if (ED.m === 'r') ED.items = ED.items.filter(function (i) { return String(i.n).trim() || +i.h; }); if (ED.k === 'sav' && !ED.acct) { toast(L('Pilih akun penampung', 'Pick an account')); return; }
      var d3 = clone(d); if (ED.id) d3.lines = d3.lines.map(function (l) { return l.id === ED.id ? ED : l; }); else { ED.id = rid(); d3.lines.push(ED); } if (d3.status === 'ubah') d3.status = 'draf';
      saveDraft(d3); Z.close(); rer(); toast(L('Tersimpan ke draf', 'Saved to draft')); return;
    }
    if (a === 'edel') { var d5 = clone(d); d5.lines = d5.lines.filter(function (l) { return l.id !== ED.id; }); saveDraft(d5); Z.close(); rer(); toast(L('Baris dihapus', 'Line removed')); return; }
    if (a === 'send') { if (!partner(o)) { setStatus(d, 'aktif', {ap: {oleh: me(), tgl: today()}, awal: awalOf(d), langkah: [1, 1, 1, 1, 1, 1]}); rer(); toast(L('Budget diterapkan', 'Budget applied')); return; } var wm = X.s5 ? X.s5.get().wam : 'ask'; if (wm === 'app') a = 'sendapp'; else { reshow(wm === 'auto' && !$('#b5wam') ? waHTML(d) : sendHTML(d)); return; } }
    if (a === 'sendapp' || a === 'wago') {
      var msg = a === 'wago' ? ($('#b5wam') || {}).value : '', att = a === 'wago' && ($('#b5watt') || {}).checked, file = att ? notaFile(d) : null;
      var d6 = setStatus(d, 'wait', {kirim: {oleh: me(), tgl: today()}, langkah: [1, 1, 1, 1, 1, 1], note: null}); Z.close(); rer(); toast(L('Terkirim · ', 'Sent · ') + partner(o) + L(' diminta menyetujui', ' asked to approve'));
      if (a === 'wago') waOpen(msg || waText(d6), file); return;
    }
    if (a === 'sendwa') { Z.resheet(waHTML(d)); return; }
    if (a === 'rmwa') { waOpen(L('Halo ', 'Hi ') + partner(o) + L(', budget ', ', budget ') + mLab(k) + L(' masih menunggu persetujuanmu ya 🙏\n', ' is waiting for your approval 🙏\n') + link(did(o, k))); return; }
    if (a === 'unsend') { setStatus(d, 'draf'); rer(); toast(L('Ditarik kembali ke draf', 'Back to draft')); return; }
    /* persetujuan oleh pasangan */
    if (a === 'appr') { reshow(apprHTML(v)); return; }
    if (a === 'aprn') { Z.resheet(apprHTML(v, 1)); return; }
    if (a === 'aprq') { var dq = docs()[v]; if (!dq) return; var tx0 = ($('#b5apn') || {}).value || '', wq = ($('#b5apwa') || {}).checked; setStatus(dq, 'ubah', {note: {oleh: me(), teks: tx0, tgl: today()}}); Z.close(); rer(); toast(L('Catatan terkirim · draf kembali ke ', 'Note sent · back to ') + dq.pemilik);
      if (wq) waOpen(L('Budget ', 'Budget ') + mLab(dq.bulan) + L(' minta diubah: ', ' needs changes: ') + tx0 + '\n' + link(v)); return; }
    if (a === 'aprok') { var da = docs()[v]; if (!da) return; setStatus(da, 'aktif', {ap: {oleh: me(), tgl: today()}, awal: awalOf(da)}); Z.close(); rer(); toast(L('Disetujui · budget ', 'Approved · budget ') + mLab(da.bulan) + ' ' + da.pemilik + L(' aktif', ' active')); return; }
  }, true);
  function awalOf(d) { var o = {}; d.lines.forEach(function (l) { o[l.id] = base(l, d.bulan); }); return o; }
  /* link dari WhatsApp: #b5=<id> */
  function hashCheck() { var m = /#b5=([A-Za-z0-9_-]+)/.exec(location.hash || ''); if (!m) return; var id = m[1]; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} var go = function (n) { if (docs()[id]) { Z.go('bud'); setTimeout(function () { reshow(apprHTML(id)); }, 300); } else if (n < 20) setTimeout(function () { go(n + 1); }, 700); }; go(0); }
  window.addEventListener('hashchange', hashCheck); setTimeout(hashCheck, 1500);

  /* ===================== halaman ===================== */
  function mob() { return !!(X.m4.on && X.m4.on()); }
  var oldBud = Z.PG.bud;
  Z.page('bud0', oldBud);
  var eyeR = function () { return '<button class="m-ib" data-m="eye" aria-label="' + L('Sembunyikan nominal', 'Hide amounts') + '">' + (hid() ? IC.eyeoff : IC.eye) + '</button>'; };
  Z.page('bud', {title: function (p) { return mob() ? 'Budget' : oldBud.title(p); }, right: function (p) { return mob() ? eyeR() : oldBud.right ? oldBud.right(p) : ''; }, action: function (p) { return mob() ? '' : oldBud.action ? oldBud.action(p) : ''; }, render: function (p) { if (mob()) { MC = {}; return main(); } return oldBud.render(p); }});
  Z.page('b5', {title: function () { return 'Budget'; }, right: function () { return '<button class="m-ib" data-m="eye" aria-label="' + L('Sembunyikan nominal', 'Hide amounts') + '">' + (hid() ? IC.eyeoff : IC.eye) + '</button>'; }, render: function () { MC = {}; return main(); }});
  Z.page('b5s', {title: function () { return L('Penyusunan', 'Planning'); }, right: function () { return ''; }, render: function () { MC = {}; return sus(); }});
  Z.page('b5r', {title: function () { return L('Laporan Budget', 'Budget report'); }, right: function () { return ''; }, render: function () { MC = {}; return rep(); }});

  /* ===================== Form Catat: "Masuk budget" ===================== */
  function fCtx(Q) {
    var dt = Q.dtSet && Q.dt ? Q.dt : null, k = dt ? dt.getFullYear() + '-' + p2(dt.getMonth() + 1) : curK(), w = S.M.dompet[Q.acc], o = (w && w.Pemilik) || me(), E = eff(o, k);
    return {k: k, o: o, D: E.d, st: E.st};
  }
  function fLines(Q, c) {
    if (!c.D) return []; if (Q.t === 'trf') return c.D.lines.filter(function (l) { return l.k === 'sav' && !l.g5 && l.acct === Q.acc2; });
    var kk = Q.t === 'in' ? 'in' : 'out', kd = kat(Q.cat); return c.D.lines.filter(function (l) { return l.k === kk && (l.kode ? l.kode === Q.cat : kd && l.cat === kd.Kategori); });
  }
  function fOn(Q) { if (X.g5 && X.g5.fOn(Q)) return true; if (Q.t !== 'out' && Q.t !== 'in' && Q.t !== 'trf') return false; if (Q.e5) return false; if (Q.b5) return true; var c = fCtx(Q); return fLines(Q, c).length > 0; }
  function fAuto(Q) {
    if (X.g5) { if (Q.g5w) return; X.g5.fAuto(Q); if (Q.g5 && Q.g5.g) return; }
    if (X.e5) { X.e5.fAuto(Q); if (Q.e5) return; }
    if (Q.b5 !== undefined && Q.b5 !== null) return; var c = fCtx(Q), ls = fLines(Q, c); if (!ls.length) return; var txt = nz((Q.barang || '') + ' ' + (Q.toko || ''));
    if (Q.t === 'trf') { Q.b5 = {l: ls[0].id, i: null, auto: 1}; return; }
    for (var j = 0; j < ls.length; j++) { var l = ls[j]; if (l.m === 'r') { var n = (l.items || []).map(function (i, x) { return {i: i, x: x}; }).filter(function (q) { return txt.indexOf(word(q.i.n)) >= 0; })[0]; if (n) { Q.b5 = {l: l.id, i: n.x, auto: 1}; if (!Q.b5q) { var qq = qtyOf(Q.barang); if (qq) Q.b5q = String(qq); } return; } } else if (l.m === 't' && txt.indexOf(word(l.n)) >= 0) { Q.b5 = {l: l.id, i: null, auto: 1}; return; } }
    if (ls.length === 1) Q.b5 = {l: ls[0].id, i: null, auto: 1};
  }
  function fVal(Q) { if (X.g5 && (Q.g5w || (Q.t === 'trf' && Q.g5 && Q.g5.g))) return X.g5.fVal(Q); fAuto(Q); if (Q.g5 && Q.g5.g && X.g5) return X.g5.fVal(Q); if (Q.e5 && X.e5) return X.e5.fVal(Q); if (X.g5 && Q.t === 'trf' && Q.g5 === 'none' && !Q.b5) return X.g5.fVal(Q); if (Q.b5 === 'none') return L('Di luar budget', 'Outside budget'); if (!Q.b5) return ''; var c = fCtx(Q), l = c.D && lineById(c.D, Q.b5.l); if (!l) return ''; var it = Q.b5.i != null && l.items && l.items[Q.b5.i]; return l.n + (it ? ' › ' + it.n + (Q.b5q ? ' ' + Q.b5q + ' ' + (it.u || '') : '') : ''); }
  function fPanel(Q, sgrp) {
    if (X.g5 && Q.g5w) return X.g5.fPanel(Q, sgrp);
    fAuto(Q); var EP = '', GP = Q.t === 'trf' && X.g5 ? X.g5.fPanel(Q, sgrp) : '';
    if (GP && ((Q.g5 && Q.g5.g) || !fLines(Q, fCtx(Q)).length)) return GP;
    if (Q.e5) return EP + sgrp(L('Atau', 'Or'), '<button data-a="b5" data-v="bud">' + L('Budget bulanan', 'Monthly budget') + '</button>', false);
    var c = fCtx(Q), ls = fLines(Q, c); if (!c.D && EP) return EP; if (!c.D) return '<div class="nr">' + L('Belum ada budget bulan ini.', 'No budget this month.') + '</div>'; var Qc = calc(c.D, c.k), sel = Q.b5 && Q.b5 !== 'none' ? lineById(c.D, Q.b5.l) : null;
    var chip = function (v, lab, note, on) { return '<button data-a="b5" data-v="' + esc(v) + '" class="' + (on ? 's' : '') + '">' + esc(lab) + (note ? '<small>' + esc(note) + '</small>' : '') + '</button>'; };
    var h = sgrp(L('Baris budget', 'Budget line') + (c.st === 'tmp' ? L(' (sementara)', ' (temporary)') : ''), ls.map(function (l) { var r = Qc.R[l.id], note = l.m === 't' ? (+l.w > 0 ? L('tiap ', 'every ') + WDN[+l.w] : L('tgl ', 'day ') + r.occ[0]) + ' · ' + (l.v ? '≈' : '') + jt(+l.w > 0 ? l.a : pagu(l, c.k)) + (r.paid >= r.occ.length ? ' ✓' : '') : l.m === 'r' ? L('rincian', 'items') : l.k === 'sav' ? L('setoran ', 'deposit ') + jt(pagu(l, c.k)) : L('sisa ', 'left ') + jt(pagu(l, c.k) - r.used); return chip('l|' + l.id, l.n, note, sel && sel.id === l.id); }).join('') + chip('none', Q.t === 'trf' ? L('Bukan setoran', 'Not a deposit') : L('Di luar budget', 'Outside budget'), '', Q.b5 === 'none'), false);
    if (sel && sel.m === 'r') {
      h += sgrp(L('Item', 'Item'), (sel.items || []).map(function (i, n) { var r = Qc.R[sel.id].items[n], tq = (+i.q || 0) * (+i.f || 1); return chip('i|' + n, i.n, nq(r.q) + '/' + nq(tq) + ' ' + (i.u || ''), Q.b5.i === n); }).join(''), false);
      if (Q.b5.i != null) h += '<div class="sg"><span class="lb">' + L('Jumlah ', 'Quantity ') + '(' + esc((sel.items[Q.b5.i] || {}).u || '') + ')</span><input class="ti" id="m5bq" inputmode="decimal" placeholder="' + L('mis. 5', 'e.g. 5') + '" value="' + esc(Q.b5q || '') + '" style="width:100%;box-sizing:border-box;border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:10px 12px;font:inherit;background:transparent;color:inherit"></div>';
    }
    if (Q.b5 && Q.b5.auto) h += '<div class="nr" style="color:var(--in,#2f7a58)">✓ ' + L('Dipilih otomatis', 'Picked automatically') + '</div>';
    if (!Q.b5 && ls.length && Q.t !== 'trf') h += '<div class="nr">' + L('Tidak dipilih → dihitung ke ', 'Not picked → counted to ') + esc(ls[0].n) + L(' sebagai “Di luar daftar”.', ' as unlisted.') + '</div>';
    return GP + h + EP;
  }
  function fPick(Q, v) {
    if (X.g5 && /^g5\|/.test(v)) { X.g5.fPick(Q, v); return; }
    if (Q.t === 'trf' && Q.g5 && Q.g5.g) Q.g5 = 'none';
    if (X.e5 && /^(ev|ep)\|/.test(v)) { X.e5.fPick(Q, v); return; }
    if (v === 'bud') { if (X.e5) X.e5.pick(Q, null); Q.b5 = null; return; }
    if (Q.e5 && X.e5) X.e5.pick(Q, null);
    if (v === 'none') { Q.b5 = Q.b5 === 'none' ? null : 'none'; return; }
    var q = v.split('|'); if (q[0] === 'l') { Q.b5 = Q.b5 && Q.b5.l === q[1] && !Q.b5.auto ? null : {l: q[1], i: null}; var c = fCtx(Q), l = c.D && lineById(c.D, q[1]); if (l && l.m === 't' && !(+Q.expr)) { Q.expr = String(+l.w > 0 ? l.a : pagu(l, c.k)); Q.fill = 1; } return; }
    if (q[0] === 'i' && Q.b5 && Q.b5 !== 'none') { Q.b5 = {l: Q.b5.l, i: Q.b5.i === +q[1] && !Q.b5.auto ? null : +q[1]}; }
  }
  function fSaved(x, Q) {
    if (X.g5 && X.g5.fSaved(x, Q)) { MC = {}; return; }
    if (Q && Q.e5 && X.e5) { X.e5.fSaved(x, Q); return; }
    if (!Q || Q.b5 === undefined || Q.b5 === null) return; var k = C2.monthKey(x.Waktu), o = x.PemilikDompet || me(), d = doc(o, k), val = Q.b5 === 'none' ? 'none' : {l: Q.b5.l, i: Q.b5.i != null ? Q.b5.i : null, q: dec(Q.b5q)};
    if (Q.b5 !== 'none' && Q.b5.auto && Q.b5.i == null) return;   /* otomatis tanpa item: cukup dicocokkan ulang saat dihitung */
    if (d && d.status === 'aktif' && o === me()) { var d1 = clone(d); d1.links = d1.links || {}; d1.links[x.ID] = val; put(d1); }
    else { var loc = lsGet(LK, {}); loc[x.ID] = val; lsSet(LK, loc); }
    MC = {};
  }

  /* ===================== sambungan modul lain ===================== */
  /* Pengingat (v480 & Menu Cepat): tagihan & anggaran dari budget baru bila ada dokumennya */
  if (X.bu) {
    var oldModel = X.bu.model, oldPay = X.bu.pay;
    X.bu.model = function (J, k) {
      var o = S.owner && S.owner !== 'Semua' ? S.owner : me(); if (!hasDocs(o)) return oldModel.apply(this, arguments);
      var E = eff(o, k); if (!E.d) return {J: J, k: k, items: [], cats: [], fixed: [], tot: {tersedia: 0, terpakai: 0, sisa: 0}};
      var D = E.d, Q = calc(D, k), kk = J === 'Income' ? 'in' : 'out', ls = D.lines.filter(function (l) { return l.k === kk || (kk === 'out' && l.k === 'sav'); }), fixed = [], cats = {};
      ls.forEach(function (l) { var r = Q.R[l.id]; if (l.m === 't') r.occ.forEach(function (d, n) { fixed.push({id: l.id + '#' + d, b5: l.id, name: l.n, sub: dn(l.g), amt: +l.w > 0 ? +l.a : pagu(l, k), day: d, date: k + '-' + p2(d), paid: n < r.paid, used: 0}); }); else if (l.k === 'out') { var g = cats[l.g] = cats[l.g] || {nama: l.g, items: [], bud: 0, used: 0}; g.bud += pagu(l, k); g.used += r.used; } });
      var tot = {tersedia: Q.T.pOut, terpakai: Q.T.uOut, sisa: Q.T.pOut - Q.T.uOut};
      return {J: J, k: k, items: [], cats: Object.keys(cats).map(function (g) { return cats[g]; }), fixed: fixed.sort(function (a, b) { return a.day - b.day; }), tot: tot, b5: true};
    };
    X.bu.pay = function (J, e) { if (e && e.b5) { U.k = e.date.substr(0, 7); lineForm(e.b5, null); return; } return oldPay.apply(this, arguments); };
    var oldWd = X.bu.wd && X.bu.wd.get; if (X.bu.wd) X.bu.wd.get = function () { return hasDocs(me()) ? null : oldWd(); };
  }
  /* pengingat tambahan untuk v480 */
  function reminders() {
    var out = [], o = me(), tk = target(o), d = doc(o, tk), dd = +today().substr(8, 2), D = docs();
    if ((d && (d.status === 'draf' || d.status === 'ubah')) || (!d && dd >= 20 && hasDocs(o))) out.push({key: 'b5d:' + tk, c: 'var(--accent)', n: d && d.status === 'ubah' ? L('Budget ', 'Budget ') + mLab(tk) + L(' diminta ubah', ' needs changes') : L('Budget ', 'Budget ') + mLab(tk) + (d ? L(' masih draf', ' is a draft') : L(' belum disusun', ' not planned')), s: d ? L('Langkah ', 'Step ') + (d.langkah || []).filter(Boolean).length + '/6' : L('Susun sebelum tanggal 1', 'Plan before the 1st'), btn: L('Lanjutkan', 'Continue'), go: 'b5s'});
    Object.keys(D).forEach(function (id) { var x = D[id]; if (x.pemilik !== o && x.status === 'wait') out.push({key: 'b5a:' + id + ':' + (x.kirim ? x.kirim.tgl : ''), c: '#c08a2a', n: x.pemilik + L(' minta persetujuan budget ', ' asks approval for budget ') + mLab(x.bulan), s: L('Tinjau lalu Setujui atau Minta ubah', 'Review, approve or send back'), btn: L('Tinjau', 'Review'), appr: id});
      if (x.pemilik !== o && x.status === 'aktif') (x.hist || []).forEach(function (h0, n) { if (h0.oleh !== o && C2.daysBetween(h0.tgl, today()) <= 3) { var f = lineById(x, h0.f), t = lineById(x, h0.to); out.push({key: 'b5h:' + id + ':' + n, c: '#2a62b0', n: x.pemilik + (h0.t === 'td' ? L(' menambah dana ', ' added funds to ') : L(' memindah dana ', ' moved funds ')) + jt(h0.a), s: (h0.t === 'td' ? '' : (f ? f.n : '?') + ' → ') + (t ? t.n : '?') + (h0.why ? ' · ' + h0.why : ''), btn: L('Lihat', 'View'), own2: x.pemilik}); } }); });
    return out;
  }
  function openRem(r) { if (r.appr) { Z.go('bud'); setTimeout(function () { reshow(apprHTML(r.appr)); }, 250); return; } if (r.own2) { U.own = r.own2; Z.go('bud'); return; } PS.step = -1; PS.k = ''; Z.go(r.go || 'b5'); }
  /* v6.0.3: bantuan untuk Catat mode chat: pos budget yang akan menampung transaksi (otomatis atau pilihan), dan menautkannya setelah tersimpan */
  function posFor(x, opt) {
    opt = opt || {}; var o = x.PemilikDompet || me(), k = C2.monthKey(x.Waktu), E = eff(o, k), D = E && E.d;
    if (!D || !D.lines || !D.lines.length) return {state: 'nodoc', lines: [], k: k, own: o};
    var kk = x.Jenis === 'Income' ? 'in' : x.Jenis === 'Transfer' ? 'sav' : 'out';
    var t = Object.assign({Status: 'Aktif', Catatan: '', Barang: '', Toko: '', Tag: ''}, x, {ID: '__g2tmp', PemilikDompet: o});
    var ig = opt.ignoreId ? S.tx[opt.ignoreId] : null, ps = ig && ig.Status, D2 = D;
    if (opt.link) { D2 = clone(D); D2.links = Object.assign({}, D2.links || {}); D2.links.__g2tmp = opt.link; }
    var Q = null; S.tx.__g2tmp = t; if (ig) ig.Status = 'Dibatalkan'; MC = {};
    try { Q = calc(D2, k); } catch (e) { Q = null; } finally { delete S.tx.__g2tmp; if (ig) ig.Status = ps; MC = {}; }
    if (!Q) return {state: 'nodoc', lines: [], k: k, own: o};
    var hit = null; D.lines.forEach(function (l) { var r = Q.R[l.id]; if (r && r.tx.indexOf(t) >= 0) hit = l; });
    var amt = +t.Jumlah || 0, cand = D.lines.filter(function (l) { return l.k === kk; }).map(function (l) { var r = Q.R[l.id], mine = r.tx.indexOf(t) >= 0; return {id: l.id, n: l.n, k: l.k, m: l.m, pagu: pagu(l, k), used: r.used - (mine ? amt : 0)}; });
    var ch = hit ? cand.filter(function (c) { return c.id === hit.id; })[0] : null;
    return {state: opt.link === 'none' ? 'none' : (ch ? 'ok' : 'nopos'), line: ch || null, lines: cand, k: k, own: o, amt: amt, auto: !opt.link, tmp: E.st !== 'aktif'};
  }
  function linkTx(x, ch) {
    if (!x || !ch) return; var k = C2.monthKey(x.Waktu), o = x.PemilikDompet || me(), d = doc(o, k), val = ch === 'none' ? 'none' : {l: ch.l, i: ch.i != null ? ch.i : null, q: +ch.q || 0};
    if (d && d.status === 'aktif' && o === me()) { var d1 = clone(d); d1.links = d1.links || {}; d1.links[x.ID] = val; put(d1); }
    else { var loc = lsGet(LK, {}); loc[x.ID] = val; lsSet(LK, loc); }
    MC = {};
  }
  X.b5 = {docs: docs, doc: doc, eff: eff, calc: calc, pagu: pagu, base: base, flow: flow, draft: draft, target: target, put: put, flush: flush, importOld: importOld, reminders: reminders, openRem: openRem,
    fOn: fOn, fAuto: fAuto, fVal: fVal, fPanel: fPanel, fPick: fPick, fSaved: fSaved, state: function () { return U; }, ps: function () { return PS; }, did: did, lst: lst, waText: waText, hasDocs: hasDocs, apprHTML: apprHTML};
  X.b5.posFor = posFor; X.b5.linkTx = linkTx; X.b5.linkFor = function (x) { return linkOf(doc(x.PemilikDompet || me(), C2.monthKey(x.Waktu)), x.ID); };
})();
