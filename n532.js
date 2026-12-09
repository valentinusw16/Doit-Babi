if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['n532'] = '5.3.2';
/* Do it v5.3.2 - Pusat notifikasi: "Kabar pasangan" + "Riwayat" (tab di halaman lonceng).
   Kabar pasangan = (1) transaksi pasangan dari log aktivitas server, digabung per orang/hari/aksi;
   (2) perubahan Event, Budget, Dana Tujuan oleh pasangan, dideteksi di perangkat dengan membandingkan data tiap sinkron
   (tanpa mengubah server; waktunya = saat perangkat ini menerima). Disimpan per perangkat: doit_nf_<user>. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.x42 || !X.rem) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, L = Z.L, rp = Z.rp, IC = X.m4.int.IC;
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], KEEP = 14, MAXF = 60;
  var SNAP = null, ST = null, STU = '', LASTK = '', SIGS = typeof WeakMap === 'function' ? new WeakMap() : null;
  function me() { return S.cfg && S.cfg.user || ''; }
  function today() { return C.todayLocal(); }
  function nowIso() { var d = new Date(); return today() + 'T' + (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  function lsk() { return 'doit_nf_' + me(); }
  function load() {
    if (ST && STU === me()) return ST; STU = me();
    try { ST = JSON.parse(localStorage.getItem(lsk()) || 'null'); } catch (e) { ST = null; }
    if (!ST || typeof ST !== 'object') ST = {base: null, feed: [], rd: {}}; if (!ST.feed) ST.feed = []; if (!ST.rd) ST.rd = {}; return ST;
  }
  function save() { try { localStorage.setItem(lsk(), JSON.stringify(ST)); } catch (e) {} }
  function on(k) { var RC = X.s5 ? X.s5.get() : {}; return !RC.rem || RC.rem[k] !== 0; }
  function hash(str) { var h = 5381, i; for (i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return String(h); }
  function sigOf(r) { if (SIGS && SIGS.has(r)) return SIGS.get(r); var s = hash(JSON.stringify(r.Data || {})); if (SIGS) SIGS.set(r, s); return s; }
  function bln(k) { return k && k.length >= 7 ? MS[+k.substr(5, 2) - 1] + ' ' + k.substr(0, 4) : ''; }
  function tracked(r) { return r.Tipe === 'event' || r.Tipe === 'tujuan' || (r.Tipe === 'tampilan' && r.Data && r.Data.jenis === 'budget5'); }
  function summ(r) {
    var d = r.Data || {};
    if (r.Tipe === 'event') return {st: d.status, b: d.batal ? 1 : 0, f: d.fin ? 1 : 0, x: d.aktif === false ? 1 : 0, n: (d.pos || []).length + '/' + (d.ag || []).length + '/' + (d.cl || []).length};
    if (r.Tipe === 'tujuan') return {st: d.status, c: d.chg ? 1 : 0, x: d.aktif === false ? 1 : 0, r: d.arsip ? 1 : 0, n: (d.al || []).length};
    return {st: d.status, h: (d.hist || []).length};
  }
  function canSeeEv(d) { return d.own === me() || d.shared || (d.who || []).indexOf(me()) >= 0 || d.status === 'wait'; }
  /* arti satu perubahan -> {tp, txt, sub, ref} atau null */
  function meaning(r, prev) {
    var d = r.Data || {}, m = summ(r), nw = !prev, p = prev || {}, who = r.Oleh, nm = d.nama || '';
    if (r.Tipe === 'event') {
      if (!canSeeEv(d)) return null; var ref = {g: 'e5d', id: r.ID}, q = '"' + nm + '"';
      if (m.x && !p.x) return {tp: 'kev', txt: L('menghapus event ', 'deleted event ') + q, sub: L('Transaksinya kembali dihitung ke budget bulanan', 'Its transactions count in the monthly budget again')};
      if (m.b && !p.b) return {tp: 'kev', txt: L('membatalkan event ', 'cancelled event ') + q, sub: L('Transaksi tetap tercatat di event', 'Transactions stay in the event'), ref: ref};
      if (m.f && !p.f) return {tp: 'kev', txt: L('memfinalisasi event ', 'finalized event ') + q, ref: ref};
      if (nw) return d.status === 'draf' ? null : {tp: 'kev', txt: L('membuat event ', 'created event ') + q, sub: [d.lokasi, d.mulai && C.fmtTgl ? C.fmtTgl(d.mulai) : ''].filter(Boolean).join(' · '), ref: ref};
      if (m.st === 'aktif' && p.st !== 'aktif') return {tp: 'kev', txt: L('menyetujui event ', 'approved event ') + q, ref: ref};
      if (p.n && m.n !== p.n) return {tp: 'kev', txt: L('mengubah rencana event ', 'changed the plan of event ') + q, ref: ref};
      return null;
    }
    if (r.Tipe === 'tujuan') {
      var rg = {g: 'g5d', id: r.ID}, qg = '"' + nm + '"';
      if (m.x && !p.x) return {tp: 'kgo', txt: L('menghapus Dana Tujuan ', 'deleted goal ') + qg};
      if (m.r && !p.r) return {tp: 'kgo', txt: L('mengarsipkan Dana Tujuan ', 'archived goal ') + qg, ref: rg};
      if (nw) return d.status === 'draf' ? null : {tp: 'kgo', txt: L('membuat Dana Tujuan ', 'created goal ') + qg, sub: d.target ? L('Target ', 'Target ') + rp(d.target) : '', ref: rg};
      if (m.st === 'aktif' && p.st !== 'aktif') return {tp: 'kgo', txt: L('menyetujui Dana Tujuan ', 'approved goal ') + qg, ref: rg};
      if (m.c && !p.c) return {tp: 'kgo', txt: L('mengajukan perubahan Dana Tujuan ', 'proposed a change to goal ') + qg, ref: rg};
      return null;
    }
    var bl = bln(d.bulan), rb = {g: 'bud'};
    if (nw) return d.status === 'draf' ? null : {tp: 'kbu', txt: L('menyusun budget ', 'drafted budget ') + bl, ref: rb};
    if (m.h > (p.h || 0)) { var hh = (d.hist || []).slice(p.h || 0), h0 = hh[hh.length - 1] || {}, a = hh.reduce(function (s, x) { return s + (+x.a || 0); }, 0); return {tp: 'kbu', txt: (h0.t === 'td' ? L('menambah dana budget ', 'added funds to budget ') : L('memindahkan dana budget ', 'moved funds in budget ')) + bl, sub: rp(a) + (h0.why ? ' · ' + h0.why : ''), ref: rb}; }
    if (m.st === 'aktif' && p.st !== 'aktif') return {tp: 'kbu', txt: d.pemilik === who ? L('mengaktifkan budget ', 'activated budget ') + bl : L('menyetujui budget milikmu ', 'approved your budget ') + bl, ref: rb};
    return null;
  }
  function scan() {
    if (!S.cfg || !S.rencana) return; var st = load(), key = (S.rencana.length) + '|' + (S.prev || 0) + '|' + S.rev;
    var rows = S.rencana.filter(tracked); if (key === LASTK && st.base) return; LASTK = key;
    var first = !st.base; if (first) st.base = {};
    var added = [], t = nowIso();
    rows.forEach(function (r) {
      var sg = sigOf(r), b = st.base[r.ID], m = summ(r);
      if (!first && (!b || b.s !== sg) && r.Oleh && r.Oleh !== me()) {
        var mn = meaning(r, b ? b.m : null);
        if (mn) {
          var ex = st.feed.filter(function (f) { return f.id === r.ID && f.who === r.Oleh && !f.seen && f.tp === mn.tp; })[0];
          if (ex) { ex.t = t; ex.txt = mn.txt; ex.sub = mn.sub || ex.sub; } else st.feed.push({k: r.ID + '|' + Date.now() + '|' + st.feed.length, id: r.ID, tp: mn.tp, who: r.Oleh, t: t, txt: mn.txt, sub: mn.sub || '', ref: mn.ref || null, seen: 0});
          added.push(r.Oleh + ' ' + mn.txt);
        }
      }
      st.base[r.ID] = {s: sg, m: m};
    });
    var cut = C2.addDays(today(), -KEEP) + 'T00:00'; st.feed = st.feed.filter(function (f) { return f.t >= cut; }).slice(-MAXF);
    save();
    if (added.length) { try { X.toast(added.length === 1 ? added[0] : added.length + L(' kabar baru dari pasangan', ' new updates from your partner')); } catch (e) {} }
  }
  /* ---- gabungkan transaksi pasangan ---- */
  function txGroups() {
    var cut = C2.addDays(today(), -7) + 'T00:00:00', me0 = me(), by = {}, out = [], st = load();
    (S.act || []).forEach(function (a) {
      if (a.Oleh === me0 || a.Waktu < cut) return; var k = 'tx|' + a.Oleh + '|' + a.Waktu.substr(0, 10) + '|' + a.Aksi, g = by[k];
      if (!g) { g = by[k] = {k: k, tp: 'ktx', who: a.Oleh, t: a.Waktu.substr(0, 16), ids: [], aksi: a.Aksi, out: 0, inc: 0}; out.push(g); }
      g.ids.push(a.TransaksiID); if (a.Waktu.substr(0, 16) > g.t) g.t = a.Waktu.substr(0, 16);
      var x = S.tx[a.TransaksiID]; if (x && a.Aksi === 'tambah') { if (x.Jenis === 'Expense') g.out += +x.Jumlah; else if (x.Jenis === 'Income') g.inc += +x.Jumlah; }
    });
    out.forEach(function (g) {
      var n = g.ids.length; g.n = n; g.isNew = n > (st.rd[g.k] || 0);
      g.txt = g.aksi === 'tambah' ? L('mencatat ' + n + ' transaksi baru', 'added ' + n + ' new transaction' + (n > 1 ? 's' : '')) : g.aksi === 'koreksi' ? L('mengoreksi ' + n + ' transaksi', 'corrected ' + n + ' transaction' + (n > 1 ? 's' : '')) : L('membatalkan ' + n + ' transaksi', 'voided ' + n + ' transaction' + (n > 1 ? 's' : ''));
      g.sub = [g.out ? L('Keluar ', 'Out ') + rp(g.out) : '', g.inc ? L('Masuk ', 'In ') + rp(g.inc) : ''].filter(Boolean).join(' · ');
    });
    return out;
  }
  function entries() {
    scan(); var st = load(), list = [];
    txGroups().forEach(function (g) { if (on('ktx')) list.push(g); });
    st.feed.forEach(function (f) { if (on(f.tp)) list.push({k: f.k, tp: f.tp, who: f.who, t: f.t, txt: f.txt, sub: f.sub, ref: f.ref, isNew: !f.seen, rc: 1}); });
    list.sort(function (a, b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; });
    return list;
  }
  function unread() { try { return entries().filter(function (e) { return e.isNew; }).length; } catch (e) { return 0; } }
  function latest() { var e = entries().filter(function (x) { return x.isNew; })[0]; return e ? e.who + ' ' + e.txt : ''; }
  function markRead() { var st = load(); st.feed.forEach(function (f) { f.seen = 1; }); txGroups().forEach(function (g) { st.rd[g.k] = g.n; }); save(); }
  function reset() { SNAP = null; }
  /* ---- tampilan ---- */
  var COL = ['#2f6f9f', '#a65f3a', '#6b5b95', '#2f7a58'];
  function avatar(who) { var us = (S.M && S.M.users) || [], i = Math.max(0, us.indexOf(who)); return '<span class="x-dot nf-av" style="--c:' + COL[i % COL.length] + '">' + esc((who || '?').charAt(0).toUpperCase()) + '</span>'; }
  function dayLbl(d) { var t = today(); if (d === t) return L('Hari ini', 'Today'); if (C2.addDays(t, -1) === d) return L('Kemarin', 'Yesterday'); return C.fmtTgl ? C.fmtTgl(d) : d; }
  function rowAttr(e) {
    if (e.rc) return e.ref ? 'data-x="nfo" data-v="' + esc(e.k) + '"' : '';
    return e.n === 1 ? 'data-act="tx-open" data-id="' + esc(e.ids[0]) + '"' : 'data-act="tab" data-v="transaksi"';
  }
  function rowHTML(e, isNew) {
    var at = rowAttr(e);
    return '<div class="x-row rm-r nf-r' + (at ? ' tap' : '') + '" ' + at + '>' + avatar(e.whoRaw || e.who) + '<span class="x-rm"><b><span class="nf-w">' + esc(e.who) + '</span> ' + esc(e.txt) + '</b>' + (e.sub ? '<small>' + esc(e.sub) + '</small>' : '') + '<small>' + esc(e.t.substr(11, 5)) + '</small></span>' + (isNew ? '<i class="nf-d"></i>' : '') + '</div>';
  }
  function dayGroups(list, nw) {
    var h = '', cur = '', open = false;
    list.forEach(function (e) {
      var d = e.t.substr(0, 10); if (d !== cur) { if (open) h += '</div>'; cur = d; open = true; h += '<div class="m-sh"><h2>' + esc(dayLbl(d)) + '</h2></div><div class="m-panel x-list">'; }
      h += rowHTML(e, nw && nw[e.k]);
    });
    return h + (open ? '</div>' : '');
  }
  function view(tab) {
    if (tab === 'kabar') {
      var list = entries(); if (!SNAP) { SNAP = {}; list.forEach(function (e) { if (e.isNew) SNAP[e.k] = 1; }); markRead(); }
      var n = Object.keys(SNAP).length, h = '';
      if (!list.length) return '<div class="m-empty">' + L('Belum ada kabar dari pasangan dalam 7 hari terakhir.', 'No partner news in the last 7 days.') + '</div>';
      h += '<div class="nf-hd"><span>' + (n ? n + L(' kabar baru', ' new') : L('Semua sudah dibaca', 'All read')) + '</span><small>' + L('Kabar pasangan 7 hari terakhir', 'Partner news, last 7 days') + '</small></div>';
      return h + dayGroups(list, SNAP);
    }
    /* riwayat: semua aktivitas transaksi (kamu dan pasangan) + kabar pasangan */
    var cut = C2.addDays(today(), -7) + 'T00:00:00', rows = [], me0 = me();
    (S.act || []).filter(function (a) { return a.Waktu >= cut; }).forEach(function (a) {
      var x = S.tx[a.TransaksiID], v = x && X.txView ? X.txView(x) : null, nm = v ? v.title + ' · ' + C.fmtRp(x.Jumlah) + (x.Dompet ? ' · ' + x.Dompet : '') : a.Ringkas;
      rows.push({k: 'a' + a.ID, who: a.Oleh === me0 ? L('Kamu', 'You') : a.Oleh, whoRaw: a.Oleh, t: a.Waktu.substr(0, 16), txt: X.t('n.' + a.Aksi) + ': ' + nm, n: 1, ids: [a.TransaksiID]});
    });
    load().feed.forEach(function (f) { rows.push({k: f.k, who: f.who, whoRaw: f.who, t: f.t, txt: f.txt, sub: f.sub, ref: f.ref, rc: 1}); });
    rows.sort(function (a, b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; });
    if (!rows.length) return '<div class="m-empty">' + L('Belum ada aktivitas 7 hari terakhir.', 'No activity in the last 7 days.') + '</div>';
    return '<div class="nf-hd"><span>' + L('Riwayat aktivitas', 'Activity history') + '</span><small>' + L('Transaksi kamu dan pasangan, plus perubahan Event, Budget, Dana Tujuan pasangan', 'Your and your partner\'s transactions, plus partner changes') + '</small></div>' + dayGroups(rows.slice(0, 80), null).replace(/<span class="nf-w">([^<]*)<\/span>/g, '<span class="nf-w">$1</span>');
  }
  function open(k) {
    var f = load().feed.filter(function (x) { return x.k === k; })[0]; if (!f || !f.ref) return;
    if (f.ref.g === 'bud') Z.go('bud'); else Z.go(f.ref.g, f.ref.id);
  }
  document.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-x="nfo"]'); if (!el) return; e.stopPropagation(); e.preventDefault(); open(el.dataset.v); }, true);
  /* hitungan lonceng: kabar belum dibaca (item perlu tindakan sudah dihitung oleh X.rem.count) */
  X.unreadCount = function () { return 0; };
  X.nf = {scan: scan, entries: entries, unread: unread, latest: latest, view: view, markRead: markRead, reset: reset, open: open};
})();
