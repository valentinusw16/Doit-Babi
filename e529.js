if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['e529'] = '5.9.6';
/* Do it v5.2.9 - modul Event baru (HP). Disimpan sebagai rc tipe 'event' (v:5), tetap berisi nama/tag/mulai/selesai/anggaran
   agar halaman lama tetap terbaca. Keanggotaan transaksi lewat TAG event (tersimpan di transaksi, bisa dicatat dua pengguna);
   pos biaya lewat links di dokumen event (atau dicocokkan dari nama). Pribadi/bersama, persetujuan pasangan (+ WhatsApp),
   agenda per hari, pos biaya (Rincian/Terjadwal/Perkiraan), checklist (tenggat, penanggung jawab, pengingat per item),
   fase Akan datang → Berjalan → Masa tutup (maks 7 hari, Finalisasi oleh pembuat) → Final, laporan + review + rekomendasi,
   Atur Dana Tujuan, Gunakan lagi. Transaksi event dikeluarkan dari budget bulanan, rencana event tetap mengurangi arus kas. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.x42 || !X.a5 || !X.rc) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, A = X.a5, rc = X.rc, IC = A.IC;
  function L(a, b) { return S.pref && S.pref.lang === 'en' ? b : a; }
  function $(s) { return document.querySelector(s); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function P(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var I = {flag: P('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'), cal: P('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'), list: P('<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18h.01"/>'), chart: P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    lock: P('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), ok: P('<path d="M5 12l5 5 9-10"/>'), x: P('<path d="M6 6l12 12M18 6 6 18"/>'), warn: P('<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>'),
    pin: P('<path d="M12 21s-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'), wallet: P('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 9h15"/>'), piggy: P('<path d="M5 11a7 6 0 0 1 13-2h2v4l-2 1-1 3h-2l-1-2H9l-1 2H6l-1-3a4 4 0 0 1 0-3zM15 9h.01"/>'),
    copy: P('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'), link: P('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'), star: P('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    wa: P('<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2 2.5 4.2 4.5 4.5l1.2-1.2 2 1-.6 1.6c-3.6.4-8-4-7.6-7.6l1.6-.6 1 2z"/>'),
    car: P('<path d="M5 16V11l2-5h10l2 5v5M3 16h18M7 19v-3M17 19v-3"/>'), bed: P('<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.5"/>'), food: P('<path d="M5 3v8a3 3 0 0 0 6 0V3M8 3v18M16 3c-2 2-2 7 0 9v9"/>'),
    ticket: P('<path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z"/>'), gift: P('<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zm0 0s2-5 4.5-3.5S15 8 12 8z"/>'), bag: P('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>')};
  var PC = {Transport: ['#2f8f8a', 'car'], Penginapan: ['#2a62b0', 'bed'], Makan: ['#c0533b', 'food'], Tiket: ['#7c4d96', 'ticket'], 'Oleh-oleh': ['#9a7426', 'gift'], Hadiah: ['#a04a6a', 'gift'], Lainnya: ['#5b4a86', 'bag']};
  var COL = ['#2f8f8a', '#c0533b', '#7c4d96', '#2a62b0', '#9a7426', '#a04a6a', '#6d8a4f'];
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], DY = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  var REM = {'-1': L('tanpa pengingat', 'no reminder'), 0: L('ingatkan hari H', 'remind on the day'), 1: L('ingatkan H-1', 'remind 1 day before'), 3: L('ingatkan H-3', 'remind 3 days before'), 7: L('ingatkan H-7', 'remind 7 days before')};
  var rp = A.rp, hid = A.hid;
  function rpn(n) { return (n < 0 ? '−' : '') + rp(n); }
  function jt(n) { if (hid()) return '•••'; if (!n) return '0'; var a = Math.abs(n), s = n < 0 ? '−' : ''; return s + (a >= 1e6 ? (Math.round(a / 1e4) / 100).toString().replace(/\.?0+$/, '').replace('.', ',') + 'jt' : Math.round(a / 1e3) + 'rb'); }
  function num(v) { return Math.max(0, Math.round(+String(v == null ? '' : v).replace(/[^\d]/g, '')) || 0); }
  function dec(v) { return Math.max(0, +String(v == null ? '' : v).replace(',', '.').replace(/[^\d.]/g, '') || 0); }
  function sum(a, f) { return a.reduce(function (t, x) { return t + (f(x) || 0); }, 0); }
  function today() { return C.todayLocal(); }
  function D(s) { return new Date(String(s).substr(0, 10) + 'T00:00'); }
  function dd(a, b) { return Math.round((D(b) - D(a)) / 864e5); }
  function add(s, n) { var x = D(s); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); }
  function fd(s) { if (!s) return '-'; var x = D(s); return x.getDate() + ' ' + MS[x.getMonth()]; }
  function fdy(s) { var x = D(s); return DY[x.getDay()] + ', ' + x.getDate() + ' ' + MS[x.getMonth()]; }
  function me() { return S.cfg && S.cfg.user || ''; }
  function users() { return S.M && S.M.users && S.M.users.length ? S.M.users : [me()]; }
  function partner(o) { return users().filter(function (u) { return u !== o; })[0] || ''; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function nz(s) { return String(s || '').trim().toLowerCase(); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rid(p) { return (p || 'p') + Math.random().toString(36).slice(2, 7); }
  function word(n) { var w = nz(n).split(/[\s&,/]+/).filter(function (z) { return z.length >= 3; }); return w[0] || nz(n); }
  function colOf(n) { var h = 0, i; n = String(n || ''); for (i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 997; return COL[h % COL.length]; }
  function pc(g) { return PC[g] || [colOf(g), 'bag']; }

  /* ===================== penyimpanan ===================== */
  var PK = 'doit_e5p', PEND = lsGet(PK, {}), BUSY = {}, FT = null;
  function katG() { var o = []; ((S.M && S.M.kategori) || []).forEach(function (k) { if (k.Jenis === 'Expense' && k.Aktif !== false && k.Kategori !== X.NONOP_G && o.indexOf(k.Kategori) < 0) o.push(k.Kategori); }); return o; }
  function katS(g) { return ((S.M && S.M.kategori) || []).filter(function (k) { return k.Jenis === 'Expense' && k.Aktif !== false && k.Kategori === g; }).map(function (k) { return k.SubKategori; }); }
  function kIc(k) { try { return X.catIcon ? X.catIcon(k.Kategori, k.SubKategori, k.KodeAkun) : ''; } catch (e) { return ''; } }
  function kGroups() {
    var fr = {}, out = [], map = {}; try { C.recent(S.tx, function (x) { return x.Jenis === 'Expense'; }, 800).forEach(function (x) { fr[x.KodeAkun] = (fr[x.KodeAkun] || 0) + 1; }); } catch (e) {}
    ((S.M && S.M.kategori) || []).filter(function (k) { return k.Jenis === 'Expense' && k.Aktif !== false && k.Kategori !== X.NONOP_G; }).sort(function (a, b) { return (fr[b.KodeAkun] || 0) - (fr[a.KodeAkun] || 0); }).forEach(function (k) { var g = map[k.Kategori]; if (!g) { g = map[k.Kategori] = {g: k.Kategori, items: [], ic: kIc(k), fr: 0}; out.push(g); } g.items.push({k: k.KodeAkun, s: k.SubKategori, ic: kIc(k), fr: fr[k.KodeAkun] || 0}); g.fr += fr[k.KodeAkun] || 0; });
    out.forEach(function (g) { g.single = g.items.length === 1; });
    return out;
  }
  function kLab(g, s) { return s && nz(s) !== nz(g) ? g + ' › ' + s : g; }
  var KH = [[/hiburan|tiket masuk|wisata|rekreasi/, /hiburan|rekreasi/], [/tiket|pesawat|kereta|bus|motor|mobil|grab|taksi|bensin|tol|transport|parkir/, /transport/], [/hotel|villa|penginapan|homestay|inap/, /penginapan|akomodasi|hotel/], [/makan|kue|katering|konsumsi|snack|minum|sarapan/, /makan|food|konsumsi/], [/hadiah|kado|oleh|souvenir/, /hadiah|belanja|lain/]];
  function mapKat(g, n) { var G = katG(), t, i, j; if (!G.length || G.indexOf(g) >= 0) return g; t = nz(g + ' ' + n); for (i = 0; i < KH.length; i++) if (KH[i][0].test(t)) for (j = 0; j < G.length; j++) if (KH[i][1].test(nz(G[j]))) return G[j]; return g; }
  function katOk(g) { var G = katG(); return !G.length || G.indexOf(g) >= 0; }
  function norm(e) {
    if (e.v >= 6) return e;
    if (e.v === 5) return Object.assign({}, e, {mig: 1, ag: (e.ag || []).map(function (a, i) { return a.id ? a : Object.assign({}, a, {id: 'g' + i}); }), pos: (e.pos || []).map(function (q) { var g = mapKat(q.g, q.n); return g === q.g ? q : Object.assign({}, q, {g: g}); })});
    var pos = (e.items || []).map(function (it, i) { return {id: 'o' + i, g: 'Lainnya', n: it.g || it.n || it.k || L('Pos ', 'Item ') + (i + 1), m: 'p', a: +it.j || +it.a || 0}; });
    if (!pos.length) pos = [{id: 'o0', g: 'Lainnya', n: L('Anggaran', 'Budget'), m: 'p', a: +e.anggaran || 0}];
    return Object.assign({}, e, {v: 0, old: 1, own: e._oleh || e.oleh || me(), shared: 1, who: [], lokasi: '', status: 'aktif', ag: [], pos: pos, cl: [], links: {}});
  }
  function all() { var o = {}; rc.list('event').forEach(function (e) { if (e.aktif !== false) o[e.id] = e; }); Object.keys(PEND).forEach(function (id) { if (PEND[id].aktif === false) delete o[id]; else o[id] = Object.assign({}, PEND[id], {id: id}); }); return Object.keys(o).map(function (k) { return norm(o[k]); }); }
  function get(id) { return all().filter(function (e) { return e.id === id; })[0] || null; }
  function put(e, now) {
    var id = e.id || ('E5' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase()), x = clone(e); delete x.id; delete x._oleh; delete x.old; delete x.mig;
    (x.ag || []).forEach(function (a) { if (!a.id) a.id = rid('a'); }); if (e.mig) { x.links = x.links || {}; txs(e).forEach(function (t) { if (t._ag) x.links[t.ID] = 'a:' + t._ag; else delete x.links[t.ID]; }); delete x.mig; } x.v = 6; x.anggaran = total(e); x.aktif = x.aktif !== false; x.t = Date.now(); PEND[id] = x; lsSet(PK, PEND); MC = {};
    clearTimeout(FT); FT = setTimeout(flush, now ? 10 : 900); return id;
  }
  function flush() { Object.keys(PEND).forEach(function (id) { if (BUSY[id]) return; var d = PEND[id]; BUSY[id] = 1; rc.save('event', d, id).then(function () { if (PEND[id] === d) { delete PEND[id]; lsSet(PK, PEND); } }, function () {}).then(function () { delete BUSY[id]; }); }); }
  setInterval(function () { if (Object.keys(PEND).length && navigator.onLine !== false) flush(); }, 30000);
  window.addEventListener('online', flush);

  /* ===================== hitungan ===================== */
  function pagu(p) { if (p.m === 'r') return sum(p.items || [], function (i) { return (+i.q || 0) * (+i.h || 0); }); return +p.a || 0; }
  function skipped(e, p) { var a = e.awal; if (!a || !a.tt || !a.tt.length) return false; var gs = (e.ag || []).filter(function (g) { return (g.p || []).indexOf(p.id) >= 0; }); return gs.length > 0 && gs.every(function (g) { return a.tt.indexOf(g.id) >= 0; }) && sum(txs(e).filter(function (x) { return x._ep === p.id; }), function (x) { return +x.Jumlah; }) === 0; }
  function ttOf(e, id) { return !!(e.awal && e.awal.tt && e.awal.tt.indexOf(id) >= 0); }
  function totalAwal(e) { return sum(e.pos || [], pagu); }
  function total(e) { return sum((e.pos || []).filter(function (p) { return !skipped(e, p); }), pagu); }
  var DUEOFF = [0, 3, 7, 14, 30], REMOFF = [-1, 0, 1, 3, 7, 14, 30];
  function ckBase(e, ak) { var a = ak && (e.ag || []).filter(function (q) { return q.id === ak; })[0]; return a && a.d ? a.d : e.mulai; }
  function ckOff(e, ak, d) { var b = ckBase(e, ak), i; for (i = 0; i < DUEOFF.length; i++) if (add(b, -DUEOFF[i]) === d) return DUEOFF[i]; return null; }
  function dueChips(e, ak, dv, act) { var b = ckBase(e, ak), t = today(); return '<div class="b5qch e5ch">' + DUEOFF.map(function (r) { var dt = add(b, -r); return '<button data-e5="' + act + '" data-v="' + r + '" class="' + (dv === dt ? 'on' : '') + (dt < t ? ' past' : '') + '">' + (r ? 'H-' + r : L('Hari H', 'Day D')) + '</button>'; }).join('') + '</div><div class="h5hn">' + (ak ? L('H = tanggal agenda: ', 'D = agenda date: ') : L('H = tanggal mulai event: ', 'D = event start: ')) + fd(b) + '</div>'; }
  function remChips(cur, act) { return '<div class="b5qch e5ch">' + REMOFF.map(function (r) { return '<button data-e5="' + act + '" data-v="' + r + '" class="' + (cur === r ? 'on' : '') + '">' + (r < 0 ? L('Tidak', 'None') : r === 0 ? L('Hari H', 'Day D') : 'H-' + r) + '</button>'; }).join('') + '</div><div class="h5hn">' + L('H = tenggat. Diingatkan mulai sekian hari sebelum tenggat.', 'D = due date. Reminded this many days before.') + '</div>'; }
  function dueClamp(dt) { var t = today(); return dt < t ? t : dt; }
  function tagOf(e) { return nz(e.tag).replace(/^#/, ''); }
  function tagsOf(x) { return String(x.Tag || '').split(/[\s,]+/).map(function (t) { return nz(t).replace(/^#/, ''); }).filter(Boolean); }
  var MC = {};
  function txs(e) {
    var key = e.id + '|' + Object.keys(S.tx).length + '|' + (S.rev || 0) + '|' + (e.t || 0); if (MC[key]) return MC[key];
    var tg = tagOf(e), out = [], id, x; if (!tg && !Object.keys(e.links || {}).length) return (MC[key] = out);
    for (id in S.tx) { x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== 'Expense') continue; if ((e.links && e.links[x.ID]) || (tg && tagsOf(x).indexOf(tg) >= 0)) out.push(x); }
    out.sort(function (a, b) { return a.Waktu < b.Waktu ? -1 : 1; });
    var aids = {u0: 1}; (e.ag || []).forEach(function (a) { aids[a.id] = 1; });
    out.forEach(function (x) { var lk = e.links && e.links[x.ID], pid;
      if (e.mig) { pid = lk && (e.pos || []).some(function (p) { return p.id === lk; }) ? lk : posGuess(e, x); x._ep = pid; x._ag = pid !== '_' ? agOfPos(e, pid) : ''; return; }
      var ak = (lk && lk.indexOf('a:') === 0 ? lk.slice(2) : '') || x.Agenda || (lk && lk !== '_' && lk.indexOf('a:') !== 0 ? agOfPos(e, lk) : ''); x._ag = ak && aids[ak] ? ak : ''; x._ep = matchPos(e, x); });
    return (MC[key] = out);
  }
  function agOfPos(e, pid) { var a = (e.ag || []).filter(function (q) { return (q.p || []).indexOf(pid) >= 0; })[0]; return a ? a.id : 'u0'; }
  function agPos(e, aid) { if (aid === 'u0') { var inn = {}; (e.ag || []).forEach(function (a) { (a.p || []).forEach(function (id) { inn[id] = 1; }); }); return (e.pos || []).filter(function (q) { return !inn[q.id]; }); } var a = (e.ag || []).filter(function (q) { return q.id === aid; })[0]; return a ? (a.p || []).map(function (id) { return (e.pos || []).filter(function (q) { return q.id === id; })[0]; }).filter(Boolean) : []; }
  function matchPos(e, x) { if (!x._ag) return '_'; var c = agPos(e, x._ag), k = nz(x.Kategori), s0 = nz(x.SubKategori), m = c.filter(function (q) { return q.k && q.k === x.KodeAkun; })[0] || c.filter(function (q) { return nz(q.g) === k && q.s && nz(q.s) === s0; })[0] || c.filter(function (q) { return nz(q.g) === k && !q.s; })[0] || c.filter(function (q) { return nz(q.g) === k; })[0]; return m ? m.id : '_'; }
  function usedAg(e, aid) { return sum(txs(e).filter(function (x) { return x._ag === aid; }), function (x) { return +x.Jumlah; }); }
  function planAg(e, aid) { return sum(agPos(e, aid), pagu); }
  function agName(e, id) { if (id === 'u0') return L('Umum / sepanjang event', 'General / whole event'); var a = (e.ag || []).filter(function (q) { return q.id === id; })[0]; return a ? a.n : ''; }
  function agSorted(e) { return (e.ag || []).slice().sort(function (a, b) { return (a.d + (a.t || '')) < (b.d + (b.t || '')) ? -1 : 1; }); }
  function autoAg(e) { if (phase(e) !== 'run') return ''; var t = today(), now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), l = agSorted(e).filter(function (a) { return a.d === t && !a.xp; }); if (!l.length) return ''; var past = l.filter(function (a) { return a.t && +a.t.substr(0, 2) * 60 + +a.t.substr(3, 2) <= nm; }); return (past.length ? past[past.length - 1] : l[0]).id; }
  function newXp(e, nama) { var y = clone(e), id = rid('a'), t = today(), hi = e.selesai || e.mulai, d = t < e.mulai ? e.mulai : t > hi ? hi : t, n = new Date(); y.ag = y.ag || []; y.ag.push({id: id, d: d, t: d === t ? p2(n.getHours()) + ':' + p2(n.getMinutes()) : '', n: nama || L('Di luar rencana', 'Off-plan'), l: '', p: [], xp: 1}); put(y, true); return id; }
  function posGuess(e, x) { var t = nz((x.Barang || '') + ' ' + (x.Toko || '') + ' ' + (x.Catatan || '')); var p = (e.pos || []).filter(function (p) { return t.indexOf(word(p.n)) >= 0 || (p.items || []).some(function (i) { return t.indexOf(word(i.n)) >= 0; }); })[0]; return p ? p.id : '_'; }
  function used(e, pid) { return sum(txs(e).filter(function (x) { return x._ep === pid; }), function (x) { return +x.Jumlah; }); }
  function fTf(e) { var o = {inn: 0, out: 0, reim: {}, tfs: []}, tg = tagOf(e), id, x, a; if (!e.src || e.src === '_bulanan' || !tg) return o;
    for (id in S.tx) { x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== 'Transfer' || tagsOf(x).indexOf(tg) < 0) continue; a = +x.Jumlah || 0;
      if (x.DompetTujuan === e.src && x.Dompet !== e.src) { o.inn += a; o.tfs.push(x); } else if (x.Dompet === e.src && x.DompetTujuan && x.DompetTujuan !== e.src) { o.out += a; o.reim[x.DompetTujuan] = (o.reim[x.DompetTujuan] || 0) + a; o.tfs.push(x); } }
    o.tfs.sort(function (a, b) { return a.Waktu < b.Waktu ? -1 : 1; }); return o; }
  function paidBy(e) { var o = {}, t = 0; if (!e.src || e.src === '_bulanan') return {t: 0, by: {}}; var f = fTf(e); txs(e).forEach(function (x) { if (x.Dompet && x.Dompet !== e.src) o[x.Dompet] = (o[x.Dompet] || 0) + (+x.Jumlah); }); Object.keys(o).forEach(function (k) { o[k] = Math.max(0, o[k] - (f.reim[k] || 0)); if (!o[k]) delete o[k]; else t += o[k]; }); return {t: t, by: o}; }
  function fund(e) { if (!e.src || e.src === '_bulanan') return null; var f = fTf(e), po = paidBy(e), sp = sum(txs(e).filter(function (x) { return x.Dompet === e.src; }), function (x) { return +x.Jumlah; }), av = Math.max(0, f.inn - sp - f.out), need = Math.max(0, total(e) - usd(e)) + po.t;
    return {inn: f.inn, out: f.out, sp: sp, avail: av, need: need, gap: Math.max(0, need - av), by: po.by, owe: po.t, tfs: f.tfs}; }
  function needSrc(e) { return Math.max(0, total(e) - usd(e)); }
  function usd(e) { return sum(txs(e), function (x) { return +x.Jumlah; }); }
  function days(e) { return Math.max(1, dd(e.mulai, e.selesai || e.mulai) + 1); }
  function phase(e) { var t = today(), s = e.selesai || e.mulai; if (!e.mulai || t < e.mulai) return 'up'; if (t <= s && !e.awal) return 'run'; if (e.fin) return 'final'; if (e.fp) return 'close'; if (e.reo) return 'close'; return add(s, tcd(e)) >= t ? 'close' : 'final'; }
  function tcd(e) { return +e.tutup || 7; }
  function closeLeft(e) { return dd(today(), add(e.selesai || e.mulai, tcd(e))); }
  function canSee(e) { return e.own === me() || e.shared || (e.who || []).indexOf(me()) >= 0 || e.status === 'wait' || e.old; }
  function canLog(e) { return !e.batal && !e.fp && e.status === 'aktif' && phase(e) !== 'final' && (e.own === me() || e.shared || e.old); }
  function pst(e, p) { var u = used(e, p.id), g = pagu(p); if (p.m === 't') return u >= g && g ? ['g', L('LUNAS', 'PAID')] : u > 0 ? ['w', L('SEBAGIAN', 'PARTIAL')] : ['a', fd(p.dt).toUpperCase()]; var r = g ? u / g : (u ? 2 : 0); if (r > 1) return ['l', L('LEWAT', 'OVER')]; if (r >= 0.85) return ['w', L('WASPADA', 'WATCH')]; return ['g', L('AMAN', 'OK')]; }
  var PHL = {up: L('Akan datang', 'Upcoming'), run: L('Berjalan', 'Running'), close: L('Masa tutup', 'Closing'), final: L('Final', 'Final')};
  function stTag(e) {
    if (e.batal) return '<span class="a5tag a">' + L('DIBATALKAN', 'CANCELLED') + '</span>';
    if (e.status === 'draf') return '<span class="a5tag a">' + L('DRAF', 'DRAFT') + '</span>';
    if (e.status === 'ubah') return '<span class="a5tag w">' + L('DIMINTA UBAH', 'CHANGES') + '</span>';
    if (e.status === 'wait') return '<span class="a5tag w">' + (e.own === me() ? L('MENUNGGU ', 'AWAITING ') + esc(partner(e.own)).toUpperCase() : L('MINTA PERSETUJUANMU', 'NEEDS YOUR OK')) + '</span>';
    var p = phase(e); return '<span class="a5tag ' + (p === 'run' ? 'g' : p === 'close' ? 'w' : 'a') + '">' + PHL[p].toUpperCase() + '</span>';
  }
  function avOf(w) { var c = w === me() ? '#3f7568' : users().indexOf(w) >= 0 ? '#7a6a9a' : '#a08545', im = ''; try { im = X.foto && X.foto.avImg ? X.foto.avImg(w) : ''; } catch (x) {} return '<span class="e5av' + (im ? ' im' : '') + '" style="--c:' + c + '">' + (im ? '<img src="' + esc(im) + '" alt="">' : esc(String(w).slice(0, 2).toUpperCase())) + '</span>'; }
  function whoOf(e) { return e.shared && e.who && e.who.length ? e.who : [e.own]; }
  function avs(e) { var w = whoOf(e).slice(0, 4); return '<span class="e5avs">' + w.map(avOf).join('') + '</span>'; }
  function mt(p) { return p.m === 't' ? '<span class="b5mt t">' + L('TERJADWAL', 'SCHEDULED') + '</span>' : p.m === 'r' ? '<span class="b5mt r">' + L('RINCIAN', 'ITEMIZED') + '</span>' : '<span class="b5mt p">' + L('PERKIRAAN', 'ESTIMATE') + '</span>'; }
  function icard(k, ic, h, v, c) { return '<div class="a5ic" style="--k:' + k + '"><div class="h"><span class="bg">' + ic + '</span>' + h + '</div><div class="v">' + v + '</div><div class="c">' + c + '</div></div>'; }
  function tag(s) { return '<span class="a5tag ' + s[0] + '">' + s[1] + '</span>'; }
  function srcBal(e) { if (!e.src || e.src === '_bulanan') return null; try { var w = C.walletBalances(X.getLines(), S.M, null).filter(function (w) { return w.nama === e.src; })[0]; return w ? w.saldo : null; } catch (x) { return null; } }
  function srcLab(e) { return !e.src || e.src === '_bulanan' ? L('Uang bulanan', 'Monthly money') : e.src; }
  function dateRange(e) { var a = e.mulai || '', b = e.selesai || a, y = function (d) { return ' ' + d.substr(0, 4); }; if (!a) return ''; return a === b ? fd(a) + y(a) : fd(a) + (a.substr(0, 4) !== b.substr(0, 4) ? y(a) : '') + ' – ' + fd(b) + y(b); }

  /* ===================== daftar ===================== */
  function card(e) {
    var T = total(e), U = usd(e), p = phase(e), run = p === 'run' && e.status === 'aktif', df = run ? (dd(e.mulai, today()) + 1) / days(e) : 0, a = e.status !== 'aktif' ? 'p' : (p === 'close' || p === 'final') ? 'r' : 'd';
    var mid = e.batal ? L('Dibatalkan ', 'Cancelled ') + fd(e.batal.tgl) + ' · ' + esc(e.batal.oleh) : e.status !== 'aktif' ? (e.status === 'wait' ? L('Menunggu persetujuan', 'Awaiting approval') : L('Belum dikirim', 'Not sent')) : run ? L('Hari ke-', 'Day ') + (dd(e.mulai, today()) + 1) + L(' dari ', ' of ') + days(e) : p === 'up' ? 'H-' + dd(today(), e.mulai) + ' · checklist ' + (e.cl || []).filter(function (c) { return c.ok; }).length + '/' + (e.cl || []).length : p === 'close' ? L('Terkunci ', 'Locks in ') + closeLeft(e) + L(' hari lagi', ' days') : L('Laporan final', 'Final report');
    var tgt = e.status === 'wait' && e.own !== me() ? 'data-e5="appr" data-v="' + esc(e.id) + '"' : 'data-e5="' + (e.batal ? 'd' : a) + '" data-v="' + esc(e.id) + '"';
    return '<button class="e5card" ' + tgt + ' style="--c:' + colOf(e.nama) + '"><div class="t"><div><b>' + esc(e.nama) + '</b><small>' + dateRange(e) + (e.lokasi ? ' · ' + esc(e.lokasi) : '') + '</small></div>' + stTag(e) + '</div><div class="m"><div><small>' + (p === 'up' ? L('Pagu', 'Budget') : L('Terpakai', 'Used')) + '</small><b>' + rp(p === 'up' ? T : U) + '</b></div><div style="text-align:right"><small>' + (p === 'up' ? L('Sumber dana', 'Funding') : L('dari pagu', 'of budget')) + '</small><b>' + (p === 'up' ? esc(srcLab(e)) : jt(T)) + '</b></div></div>' +
      (p !== 'up' ? '<div class="b5lb" style="--c:' + colOf(e.nama) + '"><i class="' + (U > T ? 'o' : run && U / (T || 1) > df + 0.15 ? 'w' : '') + '" style="width:' + Math.min(100, T ? U / T * 100 : 0) + '%"></i>' + (run ? '<em style="left:' + df * 100 + '%"></em>' : '') + '</div>' : '') + '<div class="f">' + avs(e) + '<span>' + (e.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + mid + '</span></div></button>';
  }
  function list() {
    var E = all().filter(canSee), run = E.filter(function (e) { return !e.batal && e.status === 'aktif' && phase(e) === 'run'; }), up = E.filter(function (e) { return !e.batal && (e.status !== 'aktif' || phase(e) === 'up'); }), done = E.filter(function (e) { return e.batal || (e.status === 'aktif' && (phase(e) === 'close' || phase(e) === 'final')); });
    done.sort(function (a, b) { return a.selesai < b.selesai ? 1 : -1; }); up.sort(function (a, b) { return a.mulai < b.mulai ? -1 : 1; });
    var h = '<div class="a5 e5 h5home">' + hmTop() + qActs();
    [[L('Berjalan', 'Running'), run], [L('Akan datang', 'Upcoming'), up], [L('Selesai', 'Finished'), done]].forEach(function (g) { if (g[1].length) h += '<div class="e5gh">' + g[0] + '<b>' + g[1].length + '</b></div>' + tRow(g[1], g[0]); });
    if (!E.length) h += '<div class="b5info">' + L('Belum ada event. Buat event untuk liburan, mudik, acara keluarga, atau perayaan.', 'No events yet.') + '</div>';
    return h + '</div>';
  }
  function tasks() {
    var out = reminders().slice(0, 4); if (!out.length) return '';
    return '<div class="b5tasks">' + out.map(function (r) { return '<button class="b5task" style="--k:' + r.c + '" data-e5="rem" data-v="' + esc(r.key) + '"><i>' + (r.ic || IC.bell) + '</i><span><b>' + esc(r.n) + '</b><small>' + esc(r.s) + '</small></span><em>' + esc(r.btn) + '</em></button>'; }).join('') + '</div>';
  }

  /* ===================== detail ===================== */
  var U = {tab: '', hr: false};
  function agRows(e, ag, now) {
    var nt = now ? new Date().getHours() * 60 + new Date().getMinutes() : -1;
    return ag.slice().sort(function (a, b) { return a.t < b.t ? -1 : 1; }).map(function (a, i, arr) { var m = +a.t.substr(0, 2) * 60 + +a.t.substr(3, 2), nx = arr[i + 1] ? +arr[i + 1].t.substr(0, 2) * 60 + +arr[i + 1].t.substr(3, 2) : 1440, isNow = now && nt >= m && nt < nx, ps = (a.p || []).map(function (id) { return (e.pos || []).filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
      return '<div class="e5ag' + (isNow ? ' now' : '') + '"><span class="tm">' + esc(a.t) + '</span><span class="dt"></span><div><b>' + esc(a.n) + '</b>' + (a.l ? '<small>' + I.pin + ' ' + esc(a.l) + '</small>' : '') + (ps.length ? '<div class="e5agp">' + ps.map(function (x) { return '<span style="--c:' + pc(x.g)[0] + '">' + esc(x.n) + ' · ' + jt(used(e, x.id)) + '/' + jt(pagu(x)) + '</span>'; }).join('') + '</div>' : '') + '</div></div>'; }).join('') || '<div class="m-empty">' + L('Tidak ada agenda.', 'No agenda.') + '</div>';
  }
  function posRow(e, x, df) { var u = used(e, x.id), g = pagu(x), st = pst(e, x), c = pc(x.g), na = (e.ag || []).filter(function (a) { return (a.p || []).indexOf(x.id) >= 0; }).length;
    return '<button class="b5lr" data-e5="pos" data-v="' + esc(e.id) + '" data-n="' + esc(x.id) + '" style="--c:' + c[0] + '"><span class="ic">' + I[c[1]] + '</span><span class="tx"><b>' + esc(x.n) + ' ' + mt(x) + '</b><small>' + (x.m === 'r' ? esc((x.items || []).map(function (i) { return i.n; }).join(', ')) : x.m === 't' ? L('Tgl ', 'On ') + fd(x.dt) : L('Perkiraan', 'Estimate')) + (na ? ' · ' + na + ' agenda' : '') + '</small>' + (x.m !== 't' ? '<div class="b5lb"><i class="' + (st[0] === 'l' ? 'o' : st[0] === 'w' ? 'w' : '') + '" style="width:' + Math.min(100, g ? u / g * 100 : 0) + '%"></i>' + (df > 0 && df < 1 ? '<em style="left:' + df * 100 + '%"></em>' : '') + '</div>' : '') + '</span><span class="am"><b>' + jt(u) + ' / ' + jt(g) + '</b>' + tag(st) + '</span></button>'; }
  function txRow(e, x) { var p = (e.pos || []).filter(function (q) { return q.id === x._ep; })[0], d = x.Waktu.substr(0, 10);
    return '<button class="b5cal" data-e5="txp" data-v="' + esc(e.id) + '" data-n="' + esc(x.ID) + '"><span class="d' + (d === today() ? ' td' : '') + '"><b>' + D(d).getDate() + '</b><small>' + MS[D(d).getMonth()].toUpperCase() + '</small></span><span class="tx">' + esc(x.Barang || x.Toko || x.SubKategori || '-') + (d < e.mulai ? ' <span class="a5tag a">' + L('SEBELUM EVENT', 'BEFORE') + '</span>' : '') + '<small>' + esc(p ? p.n : L('Tanpa pos', 'No line')) + ' · ' + esc(x.PemilikDompet || x.DicatatOleh || '') + '</small></span><span class="am"><span class="out">−' + jt(+x.Jumlah) + '</span></span></button>'; }
  function posHTML(e, pid) {
    var x = (e.pos || []).filter(function (q) { return q.id === pid; })[0]; if (!x) return ''; var c = pc(x.g), u = used(e, pid), g = pagu(x), tt = txs(e).filter(function (q) { return q._ep === pid; });
    var h = '<div class="b5lh" style="--c:' + c[0] + '"><span class="ic">' + I[c[1]] + '</span><div><b>' + esc(x.n) + '</b><small>' + esc(e.nama) + ' · ' + esc(x.g) + '</small></div>' + mt(x) + '</div><div class="b5k3"><div><small>' + L('Pagu', 'Budget') + '</small><b>' + rp(g) + '</b></div><div><small>' + L('Terpakai', 'Used') + '</small><b>' + rp(u) + '</b></div><div><small>' + L('Sisa', 'Left') + '</small><b>' + rpn(g - u) + '</b><em>' + tag(pst(e, x)) + '</em></div></div>';
    if (x.m === 'r') h += '<h4 class="b5h4">' + L('Rincian', 'Items') + '</h4>' + x.items.map(function (i) { return '<div class="b5kv"><span>' + esc(i.n) + '<small>' + i.q + ' ' + esc(i.u || '') + ' × ' + jt(i.h) + '</small></span><b>' + jt(i.q * i.h) + '</b></div>'; }).join('');
    h += '<h4 class="b5h4">' + L('Agenda terkait', 'Linked agenda') + '</h4>' + ((e.ag || []).filter(function (a) { return (a.p || []).indexOf(pid) >= 0; }).map(function (a) { return '<div class="b5kv"><span>' + fdy(a.d) + ' · ' + esc(a.t) + '</span><b>' + esc(a.n) + '</b></div>'; }).join('') || '<div class="b5hint">' + L('Pos umum (tidak terikat agenda).', 'General line.') + '</div>');
    h += '<h4 class="b5h4">' + L('Transaksi · ', 'Transactions · ') + tt.length + '</h4>' + (tt.map(function (q) { return '<div class="b5kv"><span>' + esc(q.Barang || q.Toko || '-') + '<small>' + fd(q.Waktu) + '</small></span><b>' + jt(+q.Jumlah) + '</b></div>'; }).join('') || '<div class="b5hint">' + L('Belum ada.', 'None yet.') + '</div>');
    return h + Z.foot('<button class="x-b2" data-e5="close">' + L('Tutup', 'Close') + '</button>', canLog(e) ? '<button class="x-b1" data-e5="fc" data-v="' + esc(e.id) + '" data-n="' + esc(pid) + '">' + L('Catat ke pos ini', 'Record here') + '</button>' : '<span></span>');
  }

  /* ===================== penyusunan ===================== */
  var STEPS = [L('Info', 'Info'), L('Agenda & biaya', 'Agenda & costs'), L('Tinjau', 'Review')];
  var W = {id: '', step: 0, e: null};
  function blank() { var t = add(today(), 30); return {v: 5, jenis: 'lib', nama: '', tag: '', mulai: t, selesai: add(t, 2), lokasi: '', own: me(), shared: 1, who: users().slice(), src: '', status: 'draf', ag: [], pos: [], cl: [], links: {}, aktif: true, tutup: X.s5 ? +X.s5.get().mc || 7 : 7}; }
  function slug(s) { return nz(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) || 'event'; }
  function uniqTag(e) { var base = slug(e.nama) + '-' + (e.mulai || today()).substr(2, 2), t = base, n = 2, ex = {}; all().forEach(function (x) { if (x.id !== e.id) ex[tagOf(x)] = 1; }); while (ex[t]) t = base + '-' + n++; return t; }
  function cleanTag(v) { return String(v || '').replace(/^#/, '').replace(/\s+/g, '-').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 30); }
  function uniqCustom(e) { var base = cleanTag(e.tag) || slug(e.nama), t = base, n = 2, ex = {}; all().forEach(function (x) { if (x.id !== e.id) ex[tagOf(x)] = 1; }); while (ex[nz(t)]) t = base + '-' + n++; return t; }
  function wSave(now) { var e = W.e; if (!e.nama) return; if (e.tagc && cleanTag(e.tag)) e.tag = '#' + uniqCustom(e); else if (!e.tag || e.status === 'draf') { e.tagc = 0; e.tag = '#' + uniqTag(e); } W.id = e.id = put(e, now); if (W.edit && X.g4 && X.g4.state.evp && X.g4.state.evp !== W.id) X.g4.state.evp = X.g4.state.evd = W.id; }
  function plTk(e) { return tkt(Object.assign({}, e, {id: e.id || 'E5baru', nama: e.nama || L('Event baru', 'New event')})).replace(/data-e5="[^"]*"/g, '').replace(/data-v="[^"]*"/g, '').replace(/<button class="h5dd"[^>]*>[^<]*<\/button>/, ''); }
  function tkRef() { var o = document.querySelector('.e8tw .h5tk'); if (o && W.e) { var d = document.createElement('div'); d.innerHTML = plTk(W.e); o.replaceWith(d.firstChild); } }
  var INF8 = 0;
  function e8info() { if (!INF8) { INF8 = 1; X.info.add('e8', L('Menyusun event', 'Planning an event'), [L('Tiga langkah: Info, Agenda & biaya, lalu Tinjau. Pakai tombol Lanjut dan Kembali di bawah.', 'Three steps; tap a dot to jump.'), L('Hashtag dipakai untuk menandai transaksi yang masuk ke event ini. Kosongkan supaya dibuat otomatis dari nama.', 'The hashtag tags transactions.'), L('Event Bersama bisa dicatat berdua. Event Pribadi hanya kamu, tapi tetap perlu persetujuan pasangan.', 'Shared events can be recorded by both.'), L('Biaya event tidak dihitung ke budget bulanan, tapi rencananya mengurangi Arus kas.', 'Event costs reduce cash flow, not the monthly budget.')]); } return X.info.btn('e8', 'ii'); }
  function plan(id) {
    if (W.id !== (id || '') || !W.e) { var ex = id ? get(id) : null; W = {id: id || '', step: 0, e: ex ? clone(ex) : blank()}; if (ex) W.e.id = ex.id; }
    var e = W.e, T = total(e), st = W.step, ro = e.status === 'wait' || e.status === 'aktif';
    var tk = plTk(e);
    var h = '<div class="a5 b5 e5"><div class="e8tw">' + tk + '<div class="e8tn">' + L('Tiket ini terbit dari hasil penyusunanmu dan ikut berubah saat kamu mengisi.', 'This ticket is issued from your plan and updates as you fill it in.') + '</div></div>' + (e.status === 'wait' ? '<div class="b5wn ok" style="margin:0 16px 12px">' + I.lock + '<div>' + L('Terkirim · menunggu persetujuan ', 'Sent · awaiting ') + esc(partner(e.own)) + '</div></div>' : e.status === 'aktif' ? '<div class="b5wn ok" style="margin:0 16px 12px">' + I.ok + '<div>' + L('Disetujui', 'Approved') + '</div></div>' : '');
    if (e.status === 'ubah' && e.note) h += '<div class="b5wn">' + IC.bell + '<div><b>' + esc(e.note.oleh) + ':</b> “' + esc(e.note.teks) + '”</div></div>';
    if (st === 0) {
      var accs = S.M.dompetAktif.filter(function (d) { return d.Pemilik === me(); });
      var JI = {lib: P('<path d="M17.8 19.2L16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2 3.5 7.5 10 11l-3 3-3-.5-1 1 4 2 2 4 1-1-.5-3 3-3 3.5 6.5z"/>'), kel: P('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M21 20c0-2.5-1.5-4.6-4-5.5"/>'), haj: P('<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M5 12v9h14v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'), ult: P('<path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM12 12V8M12 4v1"/>'), lain: P('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>')};
      var dis = ro ? ' disabled' : '', q8 = function (n, t, hint, done, ic) { return '<div class="b6qh"><u class="' + (done ? 'ok' : '') + '">' + (done ? '✓' : n) + '</u><div><b>' + t + '</b>' + (hint ? '<small>' + hint + '</small>' : '') + '</div></div>'; };
      h += '<div class="b7q e8q"><small>' + L('Langkah 1 dari 3', 'Step 1 of 3') + '</small><b>' + L('Ceritakan eventmu', 'Tell us about the event') + '</b><p>' + L('Jawab empat pertanyaan singkat. Semuanya bisa diubah nanti.', 'Four quick questions. All editable later.') + '</p>' + (X.info ? e8info() : '') + '</div><div class="b5fm b6f e8f">' +
        '<div class="b6q">' + q8(1, L('Event apa yang mau kamu rencanakan?', 'What are you planning?'), L('Nama dan jenisnya', 'Name and type'), !!e.nama) + '<input data-e5w="nama" value="' + esc(e.nama) + '" placeholder="' + L('mis. Liburan Bali', 'e.g. Bali trip') + '"' + dis + '><div class="e8g">' + JN.map(function (j) { return '<button data-e5="jn" data-v="' + j[0] + '" class="' + (e.jenis === j[0] ? 'on' : '') + '"><i>' + (JI[j[0]] || JI.lain) + '</i>' + j[1] + '</button>'; }).join('') + '</div><div class="b5hint">' + L('Jenis hanya untuk saran isian, bisa diganti kapan saja.', 'Type only drives suggestions.') + '</div>' +
        '<label>' + L('Hashtag', 'Hashtag') + ' <span class="e5opt2">' + L('· untuk menandai transaksi', '· tags transactions') + '</span></label><div class="e5hz"><b>#</b><input data-e5w="tagin" value="' + esc(String(e.tag || '').replace(/^#/, '')) + '" placeholder="' + L('otomatis dari nama', 'auto from name') + '" autocapitalize="off" autocomplete="off"' + dis + '></div></div>' +
        '<div class="b6q">' + q8(2, L('Kapan dan di mana?', 'When and where?'), L('Tanggal mulai, selesai, dan lokasi', 'Dates and place'), !!(e.mulai && e.selesai)) + '<div class="b5two2"><div><label>' + L('Mulai', 'Start') + '</label><input type="date" data-e5w="mulai" value="' + esc(e.mulai) + '"' + dis + '></div><div><label>' + L('Selesai', 'End') + '</label><input type="date" data-e5w="selesai" value="' + esc(e.selesai) + '"' + dis + '></div></div><label>' + L('Lokasi', 'Place') + '</label><input data-e5w="lokasi" value="' + esc(e.lokasi || '') + '" placeholder="' + L('mis. Ubud, Bali', 'e.g. Ubud') + '"' + dis + '>' + (ro || !histL(e).length ? '' : sgChips(histL(e), 'lk0') + '<div class="b5hint">' + L('Saran dari event-eventmu sebelumnya.', 'From your earlier events.') + '</div>') + '</div>' +
        '<div class="b6q">' + q8(3, L('Siapa saja yang ikut?', 'Who is joining?'), '', true) + '<div class="b7md"><button data-e5="sh" data-v="1" class="' + (e.shared ? 'on' : '') + '"><b>' + L('Bersama', 'Shared') + '</b><small>' + L('Kalian berdua bisa mencatat ke event ini. Finalisasi laporan oleh pembuat event.', 'Both of you can record.') + '</small></button><button data-e5="sh" data-v="0" class="' + (e.shared ? '' : 'on') + '"><b>' + L('Pribadi', 'Personal') + '</b><small>' + L('Hanya kamu yang mencatat; tetap perlu persetujuan ', 'Only you record; needs approval from ') + esc(partner(e.own) || '-') + '</small></button></div>' +
        '<label>' + L('Peserta', 'People') + '</label><div class="b5qch">' + (e.who || []).map(function (w, n) { return '<button data-e5="wrm" data-v="' + n + '">' + esc(w) + (users().indexOf(w) < 0 ? ' ×' : '') + '</button>'; }).join('') + '</div><div class="e5row"><input id="e5who" placeholder="' + L('Tambah peserta', 'Add person') + '"><button class="b5mini" data-e5="wadd">' + IC.plus + '</button></div></div>' +
        '<div class="b6q">' + q8(4, L('Dananya diambil dari mana?', 'Where does the money come from?'), L('Tidak dihitung ke budget bulanan, tapi mengurangi Arus kas', 'Not in the monthly budget; reduces cash flow'), true) + '<select data-e5w="src"><option value="_bulanan"' + (!e.src || e.src === '_bulanan' ? ' selected' : '') + '>' + L('Uang bulanan', 'Monthly money') + '</option>' + accs.map(function (d) { return '<option' + (d.Nama === e.src ? ' selected' : '') + '>' + esc(d.Nama) + '</option>'; }).join('') + '</select></div></div>';
    }
    if (st === 1) h += '<div class="b7q e8q"><small>' + L('Langkah 2 dari 3', 'Step 2 of 3') + '</small><b>' + L('Apa saja kegiatan dan biayanya?', 'What are the activities and costs?') + '</b><p>' + L('Tambah agenda per hari, lalu pos biaya dan checklist persiapan.', 'Add agenda, cost lines and prep checklist.') + '</p>' + e8info() + '</div>' + stepAg(e, ro);
    if (st === 2) h += '<div class="b7q e8q"><small>' + L('Langkah 3 dari 3', 'Step 3 of 3') + '</small><b>' + L('Sudah siap? Cek ringkasannya', 'Ready? Check the summary') + '</b><p>' + L('Lihat total pagu dan kesiapan dana sebelum diaktifkan.', 'See the total and funding readiness.') + '</p>' + e8info() + '</div>' + review(e);
    h += (st === 2 && (e.status === 'draf' || e.status === 'ubah') ? '' : '<div class="b7nx">') + (st > 0 && !(st === 2 && (e.status === 'draf' || e.status === 'ubah')) ? '<button class="b7bk" data-e5="sprev" aria-label="' + L('Kembali', 'Back') + '">' + IC.ch.replace('M9 6l6 6-6 6', 'M15 6l-6 6 6 6') + '</button>' : '') + (st < 2 ? '<button class="b7go" data-e5="snext"><span>' + L('Lanjut · ', 'Next · ') + STEPS[st + 1] + '</span>' + IC.ch + '</button>' : '') + (st === 2 && (e.status === 'draf' || e.status === 'ubah') ? '' : '</div>');
    return h + '</div>';
  }
  function posSg(e) {
    var have = (e.pos || []).map(function (x) { return nz(x.n); }), L0 = sgOf(e).pos.filter(function (p) { return have.indexOf(nz(p[0])) < 0; });
    return '<div class="a5c a5sec b5sec"><h3>' + L('Pos siap pakai', 'Ready-made lines') + (e.jenis ? '<b>' + esc((JN.filter(function (j) { return j[0] === e.jenis; })[0] || ['', ''])[1]) + '</b>' : '') + '</h3>' + (L0.length ? sgChips(L0, 'pos', function (p) { return 'data-g="' + esc(p[1]) + '"'; }) : '<div class="b5hint">' + L('Semua saran sudah dipakai.', 'All suggestions used.') + '</div>') + '<div class="b5hint">' + L('Ketuk untuk menambah. Kelompok sudah terisi; isi nominalnya. Bila ada transaksi serupa, muncul "Terakhir kali".', 'Tap to add. Group is prefilled; enter the amount.') + '</div></div>';
  }
  function clSg(e) {
    var have = (e.cl || []).map(function (x) { return nz(x.n); }), L0 = sgOf(e).cl.filter(function (p) { return have.indexOf(nz(p[0])) < 0; });
    return '<div class="a5c a5sec b5sec"><h3>' + L('Saran persiapan', 'Suggested prep') + (e.jenis ? '<b>' + esc((JN.filter(function (j) { return j[0] === e.jenis; })[0] || ['', ''])[1]) + '</b>' : '') + '</h3>' + (L0.length ? sgChips(L0, 'cl', function (p) { return 'data-d="' + p[1] + '"'; }) : '<div class="b5hint">' + L('Semua saran sudah dipakai.', 'All suggestions used.') + '</div>') + '<div class="b5hint">' + L('Sekali ketuk: tenggat otomatis (mis. Packing H-2, Booking hotel H-30) dan pengingat H-3. Bisa diubah.', 'One tap: due date automatic and reminder 3 days before. Editable.') + '</div></div>';
  }
  function review(e) {
    var T = total(e), sb = srcBal(e), mon = Math.max(1, Math.floor(dd(today(), e.mulai) / 30.4)), months = {};
    cashPlan(e).forEach(function (c) { months[c.d.substr(0, 7)] = (months[c.d.substr(0, 7)] || 0) + c.a; });
    var h = '<div class="a5c b5card"><h3>' + L('Ringkasan', 'Summary') + '</h3><div class="b5kv"><span>' + L('Tanggal', 'Dates') + '</span><b>' + dateRange(e) + ' · ' + days(e) + L(' hari', ' days') + '</b></div><div class="b5kv"><span>' + L('Jenis', 'Type') + '</span><b>' + (e.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + Math.max(1, (e.who || []).length) + L(' peserta', ' people') + '</b></div><div class="b5kv"><span>Agenda · ' + L('Pos', 'Lines') + ' · Checklist</span><b>' + (e.ag || []).length + ' · ' + (e.pos || []).length + ' · ' + (e.cl || []).length + '</b></div><div class="b5kv"><span><b>' + L('Total pagu', 'Total budget') + '</b></span><b>' + rp(T) + '</b></div></div>';
    h += '<div class="a5c b5card"><h3>' + L('Dampak & kesiapan dana', 'Impact & funds') + '<small>' + esc(srcLab(e)) + '</small></h3>' + (sb != null ? '<div class="b5kv"><span>' + L('Saldo sumber dana sekarang', 'Current balance') + '</span><b>' + rp(sb) + '</b></div>' + (sb < Math.max(0, T - usd(e)) ? '<div class="b5kv"><span>' + L('Kurang', 'Short') + '</span><b style="color:var(--rc-out)">' + rp(Math.max(0, T - usd(e)) - sb) + '</b></div><div class="b5kv"><span>' + L('Perlu ditabung', 'Save') + '</span><b>' + rp(Math.ceil((Math.max(0, T - usd(e)) - sb) / mon / 10000) * 10000) + L('/bulan · ', '/mo · ') + mon + L(' bulan', ' months') + '</b></div><div class="b5wn ok">' + I.piggy + '<div>' + L('Atur Dana Tujuan agar setoran bulanan masuk ke Budget sebagai baris Tabungan.', 'Set a savings goal so deposits appear in Budget.') + ' <button class="b5mini" data-e5="dt" data-v="plan">' + L('Atur', 'Set') + '</button></div></div>' : '<div class="b5wn ok">' + I.ok + '<div>' + L('Dana cukup.', 'Enough funds.') + '</div></div>') : '') +
      Object.keys(months).sort().map(function (m) { return '<div class="b5kv"><span>' + L('Arus kas ', 'Cash flow ') + MS[+m.substr(5, 2) - 1] + ' ' + m.substr(0, 4) + '</span><b>−' + jt(months[m]) + '</b></div>'; }).join('') + '<div class="b5hint">' + L('Tidak dihitung ke budget bulanan, tapi muncul sebagai pengurang di Arus kas.', 'Not in the monthly budget, but in cash flow.') + '</div></div>';
    var pt = partner(e.own);
    if (e.status === 'draf' || e.status === 'ubah') h += '<div class="b5nx b7nx"><button class="b7bk" data-e5="sprev" aria-label="' + L('Kembali', 'Back') + '">' + IC.ch.replace('M9 6l6 6-6 6', 'M15 6l-6 6 6 6') + '</button><button class="b7go g" data-e5="send"><span>' + (pt ? L('Kirim ke ', 'Send to ') + esc(pt) : L('Aktifkan event', 'Activate')) + '</span>' + (pt ? I.wa : I.ok) + '</button></div>';
    else if (e.status === 'wait') h += '<div class="b5bt" style="margin:12px 16px 0"><button data-e5="rmwa" data-v="' + esc(e.id) + '">' + I.wa + L(' Ingatkan', ' Remind') + '</button><button data-e5="unsend">' + L('Tarik kembali', 'Withdraw') + '</button></div>';
    return h;
  }
  /* editor agenda, pos, checklist */
  var ED = null;
  function agEd() {
    var e = W.e, a = ED, ds = [], simple = a.j != null || a.pre, isNew = a.j == null, sg = sgOf(e), i; for (i = 0; i < days(e); i++) ds.push(add(e.mulai, i));
    if (a.cd == null) a.cd = 14; if (a.cr == null) a.cr = 3; if (a.bg == null) a.bg = katOpts()[0] || 'Lainnya';
    var agS = uniq(sg.ag.concat(histA(e))).slice(0, 8), h = '<h3>' + (isNew ? L('Tambah kegiatan', 'Add activity') : L('Ubah kegiatan', 'Edit activity')) + '</h3><div class="m-sub">' + esc(e.nama) + '</div><div class="b5fm"><label>' + L('Hari', 'Day') + '</label><select id="e5ad">' + ds.map(function (d, i) { return '<option value="' + d + '"' + (d === a.d ? ' selected' : '') + '>' + L('Hari ', 'Day ') + (i + 1) + ' · ' + fdy(d) + '</option>'; }).join('') + '</select>' +
      '<label>' + L('Kegiatan', 'Activity') + '</label><input id="e5an" value="' + esc(a.n) + '" placeholder="' + L('mis. Snorkeling', 'e.g. Snorkeling') + '">' + sgChips(agS, 'ag') +
      '<div class="b5two2"><div><label>' + L('Jam', 'Time') + '</label><input type="time" id="e5at" value="' + esc(a.t) + '"></div><div><label>' + L('Lokasi', 'Place') + '</label><input id="e5al" value="' + esc(a.l || '') + '" placeholder="' + L('mis. Pantai', 'e.g. Beach') + '"></div></div>' + sgChips(histAL(e), 'al');
    h += '<div class="b5hint">' + L('Biaya dan checklist agenda ini ditambahkan langsung dari kartu agendanya.', 'Add costs and checklist from the agenda card.') + '</div></div>';
    return h + Z.foot(a.j != null ? '<button class="x-b2" data-e5="eadel">' + L('Hapus', 'Delete') + '</button>' : '<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="easave">' + L('Simpan', 'Save') + '</button>');
  }
  function agRead() { var v = function (s) { var x = $(s); return x ? x.value : ''; }; ED.d = v('#e5ad') || ED.d; ED.t = v('#e5at') || ED.t; ED.l = v('#e5al'); ED.n = v('#e5an').trim(); if ($('#e5bn')) { ED.bn = v('#e5bn').trim(); ED.ba = num(v('#e5ba')); ED.bg = v('#e5bg') || ED.bg; } if ($('#e5in')) ED.in = v('#e5in').trim(); }
  var PED = null;
  function pkRow(act, v, ic, lab, sub, on, chev) { return '<button class="b5lr e5kr' + (on ? ' on' : '') + '" data-e5="' + act + '" data-v="' + esc(v) + '"><span class="ic e5ki">' + (ic || '') + '</span><span class="tx"><b>' + esc(lab) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + (on ? '<span class="am">' + I.ok + '</span>' : chev ? '<span class="am">' + IC.ch + '</span>' : '') + '</button>'; }
  function pkList(x) {
    var G = kGroups(), q = nz(x._q || '').trim(), none = '<div class="m-empty">' + L('Tidak ada hasil', 'No results') + '</div>', h = '';
    if (!G.length) return '<div class="m-empty">' + L('Belum ada kategori pengeluaran.', 'No expense categories.') + '</div>';
    if (q) { G.forEach(function (g) { g.items.forEach(function (it) { if (nz(g.g).indexOf(q) >= 0 || nz(it.s).indexOf(q) >= 0) h += pkRow('epq', it.k, it.ic || g.ic, nz(it.s) === nz(g.g) ? g.g : it.s, nz(it.s) === nz(g.g) ? '' : g.g, it.k === x.k); }); }); return h || none; }
    var top = []; G.forEach(function (g) { g.items.forEach(function (it) { if (it.fr > 0) top.push({g: g, it: it}); }); }); top.sort(function (a, b) { return b.it.fr - a.it.fr; }); top = top.slice(0, 4);
    if (top.length) h += '<div class="e5kh">' + L('Biasanya', 'Usually') + '</div>' + top.map(function (t) { return pkRow('epq', t.it.k, t.it.ic || t.g.ic, nz(t.it.s) === nz(t.g.g) ? t.g.g : t.it.s, nz(t.it.s) === nz(t.g.g) ? '' : t.g.g, t.it.k === x.k); }).join('');
    var sg = gGuess(x.n || ''); if (x.n && katG().indexOf(sg) >= 0 && !top.some(function (t) { return t.g.g === sg; })) { var gg = G.filter(function (g) { return g.g === sg; })[0]; if (gg) h += '<div class="e5kh">' + L('Cocok dengan nama', 'Matches the name') + '</div>' + pkRow('epk', gg.g, gg.ic, gg.g, gg.single ? L('tanpa subkategori', 'no subcategory') : gg.items.length + L(' subkategori', ' subcategories'), false, !gg.single); }
    return h + '<div class="e5kh">' + L('Semua kategori', 'All categories') + ' · ' + G.length + '</div>' + G.map(function (g) { return pkRow('epk', g.g, g.ic, g.g, g.single ? L('tanpa subkategori', 'no subcategory') : g.items.length + L(' subkategori', ' subcategories'), g.g === x.g && g.single, !g.single); }).join('');
  }
  function pkView(e, x) {
    if (x._pk === 's') { var g = kGroups().filter(function (z) { return z.g === x.g; })[0] || {items: [], ic: ''}, same = g.items.some(function (it) { return nz(it.s) === nz(g.g); });
      return '<div class="e5kb"><button data-e5="epko" class="e5bk" aria-label="' + L('Kembali', 'Back') + '">' + IC.ch.replace('M9 6l6 6-6 6', 'M15 6l-6 6 6 6') + '</button><div><h3>' + esc(x.g) + '</h3><div class="m-sub">' + L('Pilih subkategori', 'Pick a subcategory') + '</div></div></div><div class="e5kl">' + (same ? '' : pkRow('eps', '', g.ic, L('Semua subkategori', 'Any subcategory'), L('boleh dikosongkan', 'optional'), !x.k)) + g.items.map(function (it) { return pkRow('eps', it.k, it.ic, it.s, '', it.k === x.k); }).join('') + '</div>' + Z.foot('<button class="x-b2" data-e5="epkb">' + L('Batal', 'Cancel') + '</button>', '<span></span>'); }
    return '<h3>' + L('Pilih kategori', 'Pick category') + '</h3><div class="m-sub">' + (x.n ? esc(x.n) : L('Kategori pengeluaran', 'Expense category')) + '</div><div class="e5ks"><input id="e5kq" placeholder="' + L('Cari kategori atau subkategori', 'Search category or subcategory') + '" value="' + esc(x._q || '') + '" autocomplete="off" oninput="DoIt.e5.pks(this.value)"></div><div class="e5kl" id="e5kl">' + pkList(x) + '</div>' + Z.foot('<button class="x-b2" data-e5="epkb">' + L('Batal', 'Cancel') + '</button>', '<span></span>');
  }
  function stepAg(e, ro) {
    var ids = {}, h = '<div class="b5info">' + L('Satu agenda = jadwal + biaya + checklist. Biaya memakai kategori & subkategori pengeluaran asli, jadi laporan dan jurnal tetap cocok.', 'One agenda = schedule + costs + checklist.') + '</div>';
    (e.ag || []).forEach(function (a) { ids[a.id] = 1; });
    var body = function (aid) {
      var ps = agPos(e, aid), cl = (e.cl || []).map(function (c, i) { return {c: c, i: i}; }).filter(function (q) { return aid === 'u0' ? (!q.c.ak || !ids[q.c.ak]) : q.c.ak === aid; });
      return ps.map(function (x) { var c = pc(x.g); return '<button class="b5lr e5br" data-e5="pe" data-v="' + esc(x.id) + '" style="--c:' + c[0] + '"><span class="ic">' + (I[c[1]] || I.bag) + '</span><span class="tx"><b>' + esc(x.n) + ' ' + mt(x) + '</b><small>' + (katOk(x.g) ? '' : '⚠ ') + esc(kLab(x.g, x.s)) + (x.m === 'r' ? ' · ' + (x.items || []).length + ' item' : x.m === 't' ? ' · ' + L('tgl ', 'on ') + fd(x.dt) : '') + '</small></span><span class="am"><b>' + jt(pagu(x)) + '</b></span></button>'; }).join('') +
        cl.map(function (q) { var c = q.c; return '<button class="b5itm e5cl e5cr" data-e5="ce" data-v="' + q.i + '"><span class="cb">' + I.ok + '</span><span class="bd"><span>' + esc(c.n) + '<small>' + L('tenggat ', 'due ') + fd(c.d) + (e.shared && c.pic ? ' · ' + esc(c.pic) : '') + ' · ' + REM[c.rem == null ? 3 : c.rem] + '</small></span></span></button>'; }).join('') +
        (ro ? '' : '<div class="e5mini"><button data-e5="pe" data-v="" data-ak="' + aid + '">+ ' + L('Biaya', 'Cost') + '</button><button data-e5="ce" data-v="" data-ak="' + (aid === 'u0' ? '' : aid) + '">+ Checklist</button></div>');
    };
    for (var i = 0; i < days(e); i++) { var d = add(e.mulai, i), ag = (e.ag || []).map(function (a, j) { return {a: a, j: j}; }).filter(function (q) { return q.a.d === d && !q.a.xp; }).sort(function (x, y) { return x.a.t < y.a.t ? -1 : 1; });
      h += '<div class="a5c a5sec b5sec"><h3>' + L('Hari ', 'Day ') + (i + 1) + ' · ' + fdy(d) + '<b>' + ag.length + '</b></h3>' + ag.map(function (q) { var a = q.a, pl = planAg(e, a.id); return '<div class="e5agc"><button class="e5ag ed" data-e5="age" data-v="' + q.j + '"><span class="tm">' + esc(a.t) + '</span><span class="dt"></span><div><b>' + esc(a.n) + '</b>' + (a.l ? '<small>' + esc(a.l) + '</small>' : '') + '</div><span class="am2">' + (pl ? '<b>' + jt(pl) + '</b>' : '') + (ro ? '' : '<span class="ei">' + IC.edit + '</span>') + '</span></button>' + body(a.id) + '</div>'; }).join('') + (ro ? '' : '<button class="b5add" data-e5="agadd" data-v="' + d + '">' + IC.plus + L('Tambah agenda', 'Add agenda') + '</button>') + '</div>'; }
    h += '<div class="a5c a5sec b5sec"><h3>' + L('Umum / sepanjang event', 'General / whole event') + '<b>' + jt(planAg(e, 'u0')) + '</b></h3><div class="b5hint" style="margin:0 0 6px">' + L('Biaya & persiapan yang tidak terikat satu agenda (mis. DP villa, beli tiket).', 'Costs and prep not tied to one agenda.') + '</div><div class="e5agc">' + body('u0') + '</div></div><div class="b5info">' + L('Total: ', 'Total: ') + '<b>' + rp(total(e)) + '</b></div>';
    return h;
  }
  function posEd() {
    var e = W.e, x = PED; if (x._pk) return pkView(e, x);
    var h = '<h3>' + (x.isNew ? L('Tambah', 'Add') : L('Ubah', 'Edit')) + L(' baris anggaran', ' budget line') + '</h3><div class="m-sub">' + esc(e.nama) + '</div><div class="b5fm"><label>' + L('Nama', 'Name') + '</label><input id="e5pn" value="' + esc(x.n) + '" placeholder="' + L('mis. Tiket pesawat', 'e.g. Flights') + '">' + (x.isNew ? sgChips(sgOf(e).pos, 'pn', function (p) { return 'data-g="' + esc(p[1]) + '"'; }) : '') + '<label>' + L('Kategori pengeluaran', 'Expense category') + '</label><button class="b5lr e5kf" data-e5="epko" data-v=""><span class="tx"><b>' + (x.g ? (katOk(x.g) ? '' : '⚠ ') + esc(kLab(x.g, x.s)) : '<i>' + L('Pilih kategori & subkategori', 'Pick category & subcategory') + '</i>') + '</b><small>' + (x.g ? L('ketuk untuk mengubah', 'tap to change') : L('disarankan: ', 'suggested: ') + esc(gGuess(x.n || ''))) + '</small></span><span class="am">' + IC.ch + '</span></button>' + (x.g ? '' : '<div class="b5hint">' + L('Disarankan: ', 'Suggested: ') + esc(gGuess(x.n || '')) + '</div>') + '<label>' + L('Cara hitung', 'Method') + '</label><div class="b5seg">' + [['r', L('Rincian', 'Itemized')], ['t', L('Terjadwal', 'Scheduled')], ['p', L('Perkiraan', 'Estimate')]].map(function (m) { return '<button data-e5="epm" data-v="' + m[0] + '" class="' + (x.m === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>';
    if (x.m === 'r') h += '<div class="b5ieh e5ie"><span>Item</span><span>' + L('Jml', 'Qty') + '</span><span>' + L('Satuan', 'Unit') + '</span><span>' + L('Harga', 'Price') + '</span><span></span></div>' + x.items.map(function (i, k) { return '<div class="b5ie e5ie"><input data-e5i="' + k + '|n" value="' + esc(i.n) + '" placeholder="Item"><input data-e5i="' + k + '|q" inputmode="decimal" value="' + esc(i.q) + '"><input data-e5i="' + k + '|u" value="' + esc(i.u || '') + '" list="e5sat"><input data-e5i="' + k + '|h" inputmode="numeric" value="' + esc(i.h) + '"><button data-e5="epx" data-v="' + k + '">' + I.x + '</button></div>'; }).join('') + '<datalist id="e5sat"><option>org</option><option>malam</option><option>kali</option><option>pcs</option><option>tiket</option><option>paket</option></datalist><button class="b5add" data-e5="epadd">' + IC.plus + L('Tambah item', 'Add item') + '</button><div class="b5itot"><span>' + L('Total pos', 'Total') + '</span><b id="e5ptot">' + rp(pagu(x)) + '</b></div>';
    if (x.m === 't') h += '<div class="b5two2"><div><label>' + L('Nominal', 'Amount') + '</label><input id="e5pa" inputmode="numeric" value="' + (x.a || '') + '"></div><div><label>' + L('Tanggal bayar', 'Pay date') + '</label><input type="date" id="e5pd" value="' + esc(x.dt || e.mulai) + '"></div></div><div class="b5hint">' + L('Contoh: villa 4 malam dibayar saat check-in, atau DP sebelum event.', 'e.g. villa paid at check-in, or a deposit.') + '</div>';
    if (x.m === 'p') h += '<label>' + L('Perkiraan nominal', 'Estimated amount') + '</label><input id="e5pa" inputmode="numeric" value="' + (x.a || '') + '">';
    var cur = x._ak !== undefined ? x._ak : (x.isNew ? 'u0' : agOfPos(e, x.id));
    h += '<label>' + L('Untuk agenda', 'For agenda') + '</label><div class="b5qch e5ch">' + agSorted(e).filter(function (a) { return !a.xp; }).map(function (a) { return '<button data-e5="epag" data-v="' + esc(a.id) + '" class="' + (cur === a.id ? 'on' : '') + '">H' + (dd(e.mulai, a.d) + 1) + ' ' + esc(a.t || '') + ' · ' + esc(a.n) + '</button>'; }).join('') + '<button data-e5="epag" data-v="u0" class="' + (cur === 'u0' ? 'on' : '') + '">' + L('Umum / sepanjang event', 'General') + '</button></div><div class="b5hint">' + L('Satu baris untuk satu agenda. Transaksi yang dicatat ke agenda ini dicocokkan lewat Kategori/Subkategori.', 'One line belongs to one agenda.') + '</div></div>';
    return h + Z.foot(x.isNew ? '<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>' : '<button class="x-b2" data-e5="epdel">' + L('Hapus', 'Delete') + '</button>', '<button class="x-b1" data-e5="epsave">' + L('Simpan', 'Save') + '</button>');
  }
  function posRead() { var x = PED, v = function (s) { var q = $(s); return q ? q.value : null; }; if (v('#e5pn') != null) x.n = v('#e5pn').trim(); if (v('#e5pg')) x.g = v('#e5pg'); if (v('#e5pa') != null) x.a = num(v('#e5pa')); if (v('#e5pd')) x.dt = v('#e5pd');
    [].forEach.call(document.querySelectorAll('[data-e5i]'), function (el) { var q = el.getAttribute('data-e5i').split('|'), it = x.items[+q[0]]; if (it) it[q[1]] = q[1] === 'q' ? dec(el.value) : q[1] === 'h' ? num(el.value) : el.value; }); }
  function clEd() {
    var e = W.e, c = ED, ak = c.ak || '';
    return '<h3>' + (c.i != null ? L('Ubah', 'Edit') : L('Tambah', 'Add')) + ' checklist</h3><div class="m-sub">' + esc(e.nama) + '</div><div class="b5fm"><label>' + L('Persiapan', 'Task') + '</label><input id="e5cn" value="' + esc(c.n) + '" placeholder="' + L('mis. Beli tiket', 'e.g. Buy tickets') + '">' + (c.i == null ? sgChips(sgOf(e).cl, 'cn', function (p) { return 'data-d="' + p[1] + '"'; }) : '') +
      '<label>' + L('Untuk agenda', 'For agenda') + '</label><div class="b5qch e5ch"><button data-e5="eca" data-v="" class="' + (!c.ak ? 'on' : '') + '">' + L('Umum', 'General') + '</button>' + (e.ag || []).map(function (a) { return '<button data-e5="eca" data-v="' + esc(a.id || '') + '" class="' + (c.ak === a.id ? 'on' : '') + '">' + esc(a.n) + '</button>'; }).join('') + '</div>' +
      '<label>' + L('Tenggat', 'Due date') + '</label><input type="date" id="e5cd" value="' + esc(c.d) + '">' + dueChips(e, ak, c.d, 'ccd') +
      '<label>' + L('Pengingat', 'Reminder') + '</label>' + remChips(c.rem, 'ecr') +
      (e.shared ? '<label>' + L('Penanggung jawab', 'Owner') + '</label><div class="b5qch e5ch">' + (e.who && e.who.length ? e.who : users()).map(function (w) { return '<button data-e5="ecp" data-v="' + esc(w) + '" class="' + (c.pic === w ? 'on' : '') + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      Z.foot(c.i != null ? '<button class="x-b2" data-e5="ecdel">' + L('Hapus', 'Delete') + '</button>' : '<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="ecsave">' + L('Simpan', 'Save') + '</button>');
  }
  function clRead() { var v = function (s) { var x = $(s); return x ? x.value : ''; }; ED.n = v('#e5cn').trim(); ED.d = v('#e5cd') || ED.d; if (ED.off != null && W && W.e && ED.d !== add(ckBase(W.e, ED.ak), -ED.off)) ED.off = ckOff(W.e, ED.ak, ED.d); }

  /* ===================== arus kas rencana ===================== */
  function cashPlan(e) {
    var out = [], n = days(e), ps = e.pos || [];
    ps.forEach(function (p) { var g = pagu(p); if (!g) return; if (p.m === 't') out.push({d: p.dt || e.mulai, a: g, n: p.n}); else for (var i = 0; i < n; i++) out.push({d: add(e.mulai, i), a: g / n, n: p.n}); });
    return out;
  }
  function cashEvents(own, k) {
    var out = [], t = today(); all().forEach(function (e) { if (e.batal || e.status !== 'aktif' || e.own !== own || phase(e) === 'final') return; var by = {}; cashPlan(e).forEach(function (c) { if (c.d.substr(0, 7) !== k || c.d < t) return; var d = +c.d.substr(8, 2); by[d] = (by[d] || 0) + c.a; }); Object.keys(by).forEach(function (d) { out.push({d: +d, a: Math.round(by[d]), e: e}); }); });
    return out;
  }
  function txEvent(x) { if (!x || x.Jenis !== 'Expense') return null; var tg = tagsOf(x); if (!tg.length && !all().some(function (e) { return e.links && e.links[x.ID]; })) return null; return all().filter(function (e) { return (e.links && e.links[x.ID]) || (tagOf(e) && tg.indexOf(tagOf(e)) >= 0); })[0] || null; }

  /* ===================== persetujuan & WhatsApp ===================== */
  function link(id) { return location.origin + location.pathname + '#e5=' + id; }
  function waText(e) { var T = total(e); return 'Event: ' + e.nama + ' · ' + dateRange(e) + '\n' + (e.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + Math.max(1, (e.who || []).length) + L(' peserta', ' people') + (e.lokasi ? ' · ' + e.lokasi : '') + '\n' + L('Pagu ', 'Budget ') + rp(T) + '\n' + (e.pos || []).map(function (p) { return '• ' + p.n + ' ' + jt(pagu(p)); }).join('\n') + '\n' + L('Sumber: ', 'Funds: ') + srcLab(e) + '\n\n' + L('Mohon ditinjau & disetujui ya 🙏', 'Please review & approve 🙏') + '\n' + link(e.id); }
  function waOpen(t, file) {
    var go = function (f) { var d = {text: t}; if (f) d.files = [f]; if (navigator.share && (!f || (navigator.canShare && navigator.canShare(d)))) navigator.share(d).catch(function (er) { if (er && er.name !== 'AbortError') window.open(X.s5 && X.s5.waUrl ? X.s5.waUrl(t) : 'https://wa.me/?text=' + encodeURIComponent(t), '_blank'); }); else window.open(X.s5 && X.s5.waUrl ? X.s5.waUrl(t) : 'https://wa.me/?text=' + encodeURIComponent(t), '_blank'); };
    if (!file) { go(null); return; } file.then(function (f) { go(f); }, function () { go(null); });
  }
  function spec(e, rep) {
    var T = total(e), Uu = usd(e), rx = function (n) { return 'Rp ' + C.fmtNum(Math.round(n)); };
    return {band: {title: (rep ? L('LAPORAN EVENT', 'EVENT REPORT') : 'EVENT') + ' · ' + e.nama.toUpperCase(), sub: dateRange(e) + (e.lokasi ? ' · ' + e.lokasi : ''), c1: '#34495f', c2: '#1c2937'}, footer: L('Dibuat dengan Do it', 'Made with Do it'), ops: function (p) {
      (e.pos || []).forEach(function (x) { p.kv(x.n, rep ? jt(used(e, x.id)) + ' / ' + jt(pagu(x)) : rx(pagu(x))); });
      p.dash(); if (!rep) { (e.ag || []).slice().sort(function (a, b) { return (a.d + a.t) < (b.d + b.t) ? -1 : 1; }).slice(0, 14).forEach(function (a) { p.kv(fd(a.d) + ' ' + a.t, a.n); }); p.dash(); p.kv(L('TOTAL PAGU', 'TOTAL'), rx(T), {size: 13, bold: true}); }
      else { p.kv(L('Rencana', 'Plan'), rx(T)); p.kv(L('Realisasi', 'Actual'), rx(Uu), {size: 13, bold: true}); if (e.rv && e.rv.r) p.kv(L('Penilaian', 'Rating'), '★'.repeat(e.rv.r)); }
    }};
  }
  function file(e, rep) { var N = X.nota; if (!N) return null; var sp = spec(e, rep); return (N.fonts ? N.fonts() : Promise.resolve()).then(function () { return new Promise(function (res) { N.render(sp).toBlob(function (b) { try { res(b ? new File([b], 'Event ' + e.nama.replace(/[^A-Za-z0-9 ]/g, '') + '.png', {type: 'image/png'}) : null); } catch (x) { res(null); } }, 'image/png'); }); }); }
  function sendHTML(e, wa) {
    if (wa) return '<h3>' + L('Pesan WhatsApp', 'WhatsApp message') + '</h3><div class="m-sub">' + L('Teks bisa diubah. Persetujuan tetap di aplikasi lewat link.', 'Editable; approval stays in the app.') + '</div><textarea class="u5msg" id="e5wam" rows="9">' + esc(waText(e)) + '</textarea><label class="b5ck"><input type="checkbox" id="e5watt" checked> ' + L('Lampirkan nota PNG (agenda + pos biaya)', 'Attach PNG') + '</label>' + Z.foot('<button class="x-b2" data-e5="send">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1 u5wa" data-e5="wago">' + L('Bagikan', 'Share') + '</button>');
    return '<h3>' + L('Kirim untuk persetujuan', 'Send for approval') + '</h3><div class="m-sub">' + L('Rencana dikunci sampai ', 'Locked until ') + esc(partner(e.own)) + L(' menyetujui atau meminta ubah.', ' approves or sends it back.') + '</div><div class="u5shl"><button data-e5="sendapp"><i style="background:var(--wal1)">' + IC.bell + '</i><span><b>' + L('Kirim di aplikasi saja', 'Send in the app only') + '</b><small>' + L('Pengingat di Beranda', 'Reminder on Home') + '</small></span></button><button data-e5="sendwa"><i style="background:#25a35a">' + I.wa + '</i><span><b>' + L('Kirim + bagikan ke WhatsApp', 'Send + WhatsApp') + '</b><small>' + L('Ringkasan + nota PNG + link persetujuan', 'Summary + PNG + link') + '</small></span></button></div>' + Z.foot('<span></span>', '<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>');
  }
  function apprHTML(id, note) {
    var e = get(id); if (!e) return '';
    if (note) return '<h3>' + L('Minta ubah', 'Request changes') + '</h3><div class="m-sub">' + L('Rencana kembali ke ', 'Goes back to ') + esc(e.own) + '</div><div class="b5fm"><textarea class="u5msg" id="e5apn" rows="4" placeholder="' + L('mis. kado cukup 400rb', 'e.g. lower the gifts') + '"></textarea></div><label class="b5ck"><input type="checkbox" id="e5apwa" checked> ' + L('Kirim catatan juga lewat WhatsApp', 'Also via WhatsApp') + '</label>' + Z.foot('<button class="x-b2" data-e5="appr" data-v="' + esc(id) + '">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1" data-e5="aprq" data-v="' + esc(id) + '">' + L('Kirim catatan', 'Send note') + '</button>');
    if (e.status !== 'wait') return '<h3>' + esc(e.nama) + '</h3><div class="m-sub">' + (e.status === 'aktif' ? L('Sudah disetujui.', 'Already approved.') : L('Belum dikirim.', 'Not sent.')) + '</div>' + Z.foot('<span></span>', '<button class="x-b2" data-e5="close">' + L('Tutup', 'Close') + '</button>');
    return '<h3>' + esc(e.nama) + ' · ' + esc(e.own) + '</h3><div class="m-sub">' + dateRange(e) + (e.lokasi ? ' · ' + esc(e.lokasi) : '') + ' · ' + (e.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + L('sumber: ', 'funds: ') + esc(srcLab(e)) + '</div><div class="b5k3"><div><small>' + L('Pagu', 'Budget') + '</small><b>' + jt(total(e)) + '</b></div><div><small>Agenda</small><b>' + (e.ag || []).length + '</b></div><div><small>Checklist</small><b>' + (e.cl || []).length + '</b></div></div><h4 class="b5h4">' + L('Pos biaya', 'Cost lines') + '</h4>' + (e.pos || []).map(function (x) { return '<div class="b5kv"><span>' + esc(x.n) + ' ' + mt(x) + '</span><b>' + jt(pagu(x)) + '</b></div>'; }).join('') +
      ((e.ag || []).length ? '<h4 class="b5h4">Agenda</h4>' + e.ag.slice().sort(function (a, b) { return (a.d + a.t) < (b.d + b.t) ? -1 : 1; }).map(function (a) { return '<div class="b5kv"><span>' + fd(a.d) + ' · ' + esc(a.t) + '</span><b>' + esc(a.n) + '</b></div>'; }).join('') : '') + Z.foot('<button class="x-b2" data-e5="aprn" data-v="' + esc(id) + '">' + L('Minta ubah', 'Request changes') + '</button>', '<button class="x-b1 b5g" data-e5="aprok" data-v="' + esc(id) + '">' + L('Setujui', 'Approve') + '</button>');
  }

  /* ===================== laporan ===================== */
  function report(id) {
    var e = get(id); if (!e) return ''; var T = total(e), Uu = usd(e), p = phase(e), fin = p === 'final', tx = txs(e), ds = [], i; for (i = 0; i < days(e); i++) ds.push(add(e.mulai, i));
    var pre = tx.filter(function (x) { return x.Waktu.substr(0, 10) < e.mulai; }), per = ds.map(function (d) { return sum(tx.filter(function (x) { return x.Waktu.substr(0, 10) === d; }), function (x) { return +x.Jumlah; }); }), preT = sum(pre, function (x) { return +x.Jumlah; }), mx = Math.max.apply(null, per.concat([preT, 1])), mine = e.own === me();
    var h = '<div class="a5 e5"><div class="a5hero"><div class="a5top"><span class="e5st"><span class="a5tag ' + (fin ? 'a' : 'w') + '">' + (fin ? L('FINAL · TERKUNCI', 'FINAL · LOCKED') : p === 'close' ? L('MASA TUTUP · ', 'CLOSING · ') + closeLeft(e) + L(' HARI LAGI', ' DAYS') : L('SEMENTARA', 'INTERIM')) + '</span></span><span style="flex:1"></span>' + avs(e) + '</div><small>' + L('Realisasi vs rencana', 'Actual vs plan') + '</small><div class="a5big">' + rp(Uu) + '</div><div class="b5g3 on"><div><small>' + L('Rencana', 'Plan') + '</small><b>' + jt(T) + '</b></div><div><small>' + L('Selisih', 'Diff') + '</small><b>' + (Uu > T ? '+' : '−') + jt(Math.abs(Uu - T)) + '</b></div><div><small>' + L('Akurasi', 'Accuracy') + '</small><b>' + (T ? Math.max(0, Math.round(100 - Math.abs(Uu - T) / T * 100)) : 0) + '%</b></div></div></div>';
    h += '<div class="a5acts b5acts" id="a5acts"><button data-e5="rpng" data-v="' + esc(e.id) + '"><i>' + IC.share + '</i>PNG</button>' + (p === 'close' && mine ? '<button data-e5="fin" data-v="' + esc(e.id) + '"><i>' + I.lock + '</i>' + L('Finalisasi', 'Finalize') + '</button>' : '') + '<button data-e5="again" data-v="' + esc(e.id) + '"><i>' + I.copy + '</i>' + L('Gunakan lagi', 'Use again') + '</button></div>';
    if (p === 'close') h += '<div class="b5tasks"><div class="b5task" style="--k:#7c4d96"><i>' + I.lock + '</i><span><b>' + L('Terkunci otomatis ', 'Locks automatically ') + fd(add(e.selesai || e.mulai, tcd(e))) + '</b><small>' + L('Masih bisa menambah transaksi yang telat dicatat', 'Late transactions can still be added') + (mine ? '' : L(' · finalisasi oleh ', ' · finalized by ') + esc(e.own)) + '</small></span>' + (canLog(e) ? '<em data-e5="fc" data-v="' + esc(e.id) + '">' + L('Catat', 'Record') + '</em>' : '') + '</div></div>';
    else if (fin) h += '<div class="b5tasks"><div class="b5task" style="--k:#5b6472"><i>' + I.lock + '</i><span><b>' + L('Final · terkunci', 'Final · locked') + '</b><small>' + (e.fin ? L('Difinalisasi ', 'Finalized by ') + esc(e.fin.oleh) + ' · ' + fd(e.fin.tgl) : L('Otomatis setelah 7 hari', 'Automatically after 7 days')) + '</small></span>' + (mine ? '<em data-e5="reopen" data-v="' + esc(e.id) + '">' + L('Buka kembali', 'Reopen') + '</em>' : '') + '</div></div>';
    h += '<div class="a5c a5sec b5sec"><h3>' + L('Per pos', 'Per line') + '<b>' + L('rencana · realisasi', 'plan · actual') + '</b></h3>' + (e.pos || []).map(function (x) { var u = used(e, x.id), g = pagu(x), m = Math.max(u, g, 1), c = pc(x.g)[0]; return '<div class="b5rr"><div class="t">' + esc(x.n) + '<small style="color:' + (u > g ? 'var(--rc-out)' : 'var(--rc-in)') + '">' + (u > g ? L('lewat ', 'over ') + jt(u - g) : L('hemat ', 'saved ') + jt(g - u)) + '</small></div><div class="bb"><div><span>' + L('Rencana', 'Plan') + '</span><div class="tr"><i style="width:' + g / m * 100 + '%;background:color-mix(in srgb,' + c + ' 45%,transparent)"></i></div><em>' + jt(g) + '</em></div><div><span>Real</span><div class="tr"><i style="width:' + u / m * 100 + '%;background:' + (u > g ? 'var(--rc-out)' : c) + '"></i></div><em>' + jt(u) + '</em></div></div></div>'; }).join('') + (used(e, '_') ? '<div class="b5kv"><span>' + L('Tanpa pos', 'No line') + '</span><b>' + jt(used(e, '_')) + '</b></div>' : '') + '</div>';
    h += '<div class="a5c b5card"><h3>' + L('Per hari', 'Per day') + (preT ? '<small>+ ' + jt(preT) + L(' sebelum event', ' before') + '</small>' : '') + '</h3><div class="e5bar">' + (preT ? '<div><i style="height:' + preT / mx * 100 + '%;background:color-mix(in srgb,var(--wal1) 45%,transparent)"></i><span>' + L('Pra', 'Pre') + '</span><b>' + jt(preT) + '</b></div>' : '') + per.map(function (v, i) { return '<div><i style="height:' + Math.max(3, v / mx * 100) + '%"></i><span>H' + (i + 1) + '</span><b>' + jt(v) + '</b></div>'; }).join('') + '</div></div>';
    var mo = {}; tx.forEach(function (x) { var m = x.Waktu.substr(0, 7); mo[m] = (mo[m] || 0) + +x.Jumlah; });
    var debt = 0; for (var k in S.tx) { var q = S.tx[k]; if (q.Status === 'Aktif' && q.Jenis === 'Utang/Piutang' && q.SubJenis === 'Pinjam' && q.Waktu.substr(0, 10) >= e.mulai && q.Waktu.substr(0, 10) <= (e.selesai || e.mulai) && (q.PemilikDompet === e.own || (e.shared && users().indexOf(q.PemilikDompet) >= 0))) debt += +q.Jumlah || 0; }
    h += '<div class="a5c a5sec b5sec"><h3>' + L('Dampak', 'Impact') + '</h3><div class="b5kv"><span>' + L('Sumber dana (', 'Funds (') + esc(srcLab(e)) + ')</span><b>−' + jt(Uu) + '</b></div>' + Object.keys(mo).sort().map(function (m) { return '<div class="b5kv"><span>' + L('Arus kas ', 'Cash flow ') + MS[+m.substr(5, 2) - 1] + ' ' + m.substr(0, 4) + '</span><b>−' + jt(mo[m]) + '</b></div>'; }).join('') + '<div class="b5kv"><span>' + L('Budget bulanan', 'Monthly budget') + '</span><b>' + L('tidak terpengaruh', 'not affected') + '</b></div><div class="b5kv"><span>' + L('Utang baru selama event', 'New debt during the event') + '</span><b>' + (debt ? jt(debt) : L('tidak ada', 'none')) + '</b></div><div class="b5kv"><span>Net worth</span><b>−' + jt(Uu) + '</b></div></div>';
    var rv = e.rv || {r: 0, c: ''};
    h += '<div class="a5c a5sec b5sec"><h3>Review<b>' + L('bisa diubah kapan saja', 'editable anytime') + '</b></h3><div class="e5stars">' + [1, 2, 3, 4, 5].map(function (i) { return '<button data-e5="star" data-v="' + esc(e.id) + '" data-n="' + i + '" class="' + (i <= rv.r ? 'on' : '') + '">' + I.star + '</button>'; }).join('') + '</div><div class="b5fm"><textarea class="u5msg" id="e5rvc" rows="3" placeholder="' + L('Apa yang berhasil, apa yang perlu diubah?', 'What worked, what to change?') + '">' + esc(rv.c || '') + '</textarea></div><div class="b5bt"><span></span><button class="x-b1" data-e5="rvsave" data-v="' + esc(e.id) + '">' + L('Simpan review', 'Save review') + '</button></div></div>';
    var over = (e.pos || []).filter(function (x) { return used(e, x.id) > pagu(x); }), under = (p === 'close' || p === 'final') ? (e.pos || []).filter(function (x) { return pagu(x) && used(e, x.id) < pagu(x) * 0.8; }) : [], sug = Math.round((p === 'close' || p === 'final' ? Math.max(Uu, 1) : Math.max(Uu, T)) * 1.05 / 50000) * 50000;
    var R = [[I.chart, L('Pagu disarankan untuk event serupa', 'Suggested budget next time'), rp(sug) + L(' (realisasi + 5%)', ' (actual + 5%)')]].concat(over.map(function (x) { return [I.warn, L('Naikkan "', 'Raise "') + x.n + '"', L('realisasi ', 'actual ') + jt(used(e, x.id)) + L(' vs rencana ', ' vs plan ') + jt(pagu(x))]; }), under.map(function (x) { return [I.ok, L('Bisa dikurangi: "', 'Can lower: "') + x.n + '"', L('terpakai ', 'used ') + Math.round(used(e, x.id) / pagu(x) * 100) + '%']; }), [[I.piggy, L('Event tahunan? Mulai menabung', 'Yearly event? Start saving'), rp(Math.round(sug / 11 / 10000) * 10000) + L('/bulan untuk tahun depan', '/month for next year')]]);
    h += '<div class="a5c a5sec b5sec"><h3>' + L('Rekomendasi ke depan', 'Recommendations') + '</h3>' + R.map(function (r) { return '<div class="e5rec"><i>' + r[0] + '</i><div><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></div></div>'; }).join('') + '<div class="b5bt"><button data-e5="dt" data-v="' + esc(e.id) + '">' + L('Atur Dana Tujuan', 'Set savings goal') + '</button><button class="x-b1" data-e5="again" data-v="' + esc(e.id) + '">' + L('Gunakan lagi', 'Use again') + '</button></div></div>';
    return h + '</div>';
  }
  function dtHTML(e) {
    var target = e ? Math.round(Math.max(usd(e), total(e)) * 1.05 / 50000) * 50000 : Math.max(0, total(W.e) - (srcBal(W.e) || 0)), dl = e ? add(e.mulai, 365) : W.e.mulai, mon = Math.max(1, Math.floor(dd(today(), dl) / 30.4)), nm = e ? e.nama + ' ' + dl.substr(0, 4) : W.e.nama;
    return '<h3>' + L('Atur Dana Tujuan', 'Set savings goal') + '</h3><div class="m-sub">' + esc(nm) + '</div><div class="b5fm"><label>' + L('Nama', 'Name') + '</label><input id="e5gn" value="' + esc(nm) + '"><label>' + L('Target', 'Target') + '</label><input id="e5gt" inputmode="numeric" value="' + target + '"><label>' + L('Tenggat', 'Deadline') + '</label><input type="date" id="e5gd" value="' + dl + '"><label>' + L('Akun penampung', 'Savings account') + '</label><select id="e5ga">' + S.M.dompetAktif.filter(function (d) { return d.Pemilik === me(); }).map(function (d) { return '<option' + ((e || W.e).src === d.Nama ? ' selected' : '') + '>' + esc(d.Nama) + '</option>'; }).join('') + '</select></div><div class="b5kv"><span>' + L('Setoran disarankan', 'Suggested deposit') + '</span><b>' + rp(Math.ceil(target / mon / 10000) * 10000) + L('/bulan · ', '/mo · ') + mon + L(' bulan', ' months') + '</b></div><div class="b5hint">' + L('Setoran dapat ditambahkan ke Budget sebagai baris Tabungan. Halaman Dana Tujuan lengkap hadir di v5.3.0.', 'Deposits can be added to Budget as a Savings line.') + '</div>' + Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="dtok">' + L('Buat', 'Create') + '</button>');
  }


  /* ===================== v5.3.1: saran isian, hapus/batalkan ===================== */
  var JN = [['lib', L('Liburan dan Mudik', 'Trip')], ['pes', L('Pesta dan Perayaan', 'Celebration')], ['kes', L('Kesehatan', 'Health')], ['kel', L('Kumpul Keluarga', 'Family')], ['ren', L('Perbaikan dan Renovasi', 'Repairs')], ['lain', L('Lainnya', 'Other')]];
  var SGK = {
    lib: {ag: ['Berangkat', 'Check-in', 'Wisata', 'Makan', 'Belanja oleh-oleh', 'Pulang'], pos: [['Transport', 'Transport'], ['Penginapan', 'Penginapan'], ['Makan', 'Makan'], ['Tiket masuk', 'Tiket'], ['Oleh-oleh', 'Oleh-oleh']], cl: [['Booking transport', 30], ['Booking penginapan', 30], ['Cek KTP atau paspor', 14], ['Siapkan uang saku', 5], ['Packing', 2]]},
    pes: {ag: ['Persiapan', 'Acara inti', 'Makan bersama', 'Dokumentasi', 'Bersih-bersih'], pos: [['Konsumsi', 'Makan'], ['Dekorasi', 'Lainnya'], ['Sewa tempat', 'Lainnya'], ['Dokumentasi', 'Lainnya'], ['Hadiah atau suvenir', 'Hadiah']], cl: [['Tentukan tanggal dan tempat', 45], ['Pesan katering', 30], ['Kirim undangan', 21], ['Konfirmasi tamu', 7], ['Cek perlengkapan', 2]]},
    kes: {ag: ['Pendaftaran', 'Pemeriksaan', 'Hasil dan konsultasi', 'Tebus obat'], pos: [['Pemeriksaan', 'Kesehatan'], ['Obat', 'Kesehatan'], ['Transport', 'Transport'], ['Makan', 'Makan']], cl: [['Daftar atau buat janji', 14], ['Cek aturan puasa atau persiapan', 2], ['Bawa kartu BPJS atau asuransi', 1], ['Siapkan riwayat pemeriksaan', 1]]},
    kel: {ag: ['Kumpul', 'Makan bersama', 'Acara inti', 'Foto bersama', 'Pulang'], pos: [['Konsumsi', 'Makan'], ['Transport', 'Transport'], ['Hadiah', 'Hadiah']], cl: [['Konfirmasi peserta', 14], ['Pesan konsumsi', 7], ['Siapkan hadiah', 5]]},
    ren: {ag: ['Survei dan ukur', 'Beli bahan', 'Pengerjaan', 'Pengecekan hasil', 'Pembayaran akhir'], pos: [['Bahan', 'Lainnya'], ['Tukang atau jasa', 'Lainnya'], ['Peralatan', 'Lainnya'], ['Biaya tak terduga', 'Lainnya']], cl: [['Minta penawaran dari 2 atau 3 vendor', 30], ['Tetapkan anggaran dan batas', 21], ['Beli atau pesan bahan', 14], ['Jadwalkan pengerjaan', 7], ['Siapkan area kerja', 1]]},
    lain: {ag: ['Persiapan', 'Acara inti', 'Makan', 'Penutupan'], pos: [['Konsumsi', 'Makan'], ['Transport', 'Transport'], ['Lain-lain', 'Lainnya']], cl: [['Persiapan utama', 7], ['Konfirmasi peserta', 3]]}
  };
  function katOpts() { var G = katG(); return G.length ? G : Object.keys(PC); }
  var GG = [[/tiket|pesawat|kereta|bus/, 'Tiket'], [/hotel|villa|penginapan|homestay|inap/, 'Penginapan'], [/makan|kue|katering|konsumsi|snack|minum|sarapan/, 'Makan'], [/motor|mobil|grab|taksi|bensin|tol|transport|parkir/, 'Transport'], [/oleh|souvenir/, 'Oleh-oleh'], [/hadiah|kado/, 'Hadiah']];
  function gGuess(n) { var t = nz(n), i, g = 'Lainnya'; for (i = 0; i < GG.length; i++) if (GG[i][0].test(t)) { g = GG[i][1]; break; } var m = mapKat(g, n); return katOk(m) ? m : (katG()[0] || m); }
  function sgOf(e) { var k = {haj: 'pes', ult: 'pes'}[e.jenis] || e.jenis; return SGK[k] || SGK.lain; }
  function uniq(a) { var o = {}; return a.filter(function (x) { x = String(x || '').trim(); if (!x || o[nz(x)]) return false; o[nz(x)] = 1; return true; }); }
  function histL(e) { var o = []; all().forEach(function (x) { if (x.id !== e.id && x.lokasi) o.push(x.lokasi); }); return uniq(o).slice(0, 4); }
  function histA(e) { var o = []; all().forEach(function (x) { if (x.id !== e.id) (x.ag || []).forEach(function (a) { o.push(a.n); }); }); return uniq(o); }
  function histAL(e) { var o = []; all().forEach(function (x) { if (x.id !== e.id) (x.ag || []).forEach(function (a) { if (a.l) o.push(a.l); }); }); return uniq([e.lokasi].concat(o)).slice(0, 4); }
  function lastPrice(n) { var w = word(n), best = null, k, x; if (!w) return 0; for (k in S.tx) { x = S.tx[k]; if (x.Status !== 'Aktif' || x.Jenis !== 'Expense') continue; if (nz((x.Barang || '') + ' ' + (x.Toko || '')).indexOf(w) >= 0 && (!best || x.Waktu > best.Waktu)) best = x; } return best ? +best.Jumlah : 0; }
  function sgChips(list, k, extra) { return '<div class="b5qch e5sg">' + list.map(function (it) { var n = Array.isArray(it) ? it[0] : it; return '<button data-e5="sg" data-k="' + k + '" data-v="' + esc(n) + '"' + (extra ? ' ' + extra(it) : '') + '>' + esc(n) + '</button>'; }).join('') + '</div>'; }
  function rel(dy) { return dy === 0 ? L('Hari H', 'On the day') : 'H-' + dy; }
  function relBtns(cur, act, k) { return '<div class="b5qch e5ch">' + [30, 14, 7, 3].map(function (r) { return '<button data-e5="' + act + '" data-v="' + r + '" class="' + (cur === r ? 'on' : '') + '">H-' + r + '</button>'; }).join('') + '</div>'; }
  var MORE = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
  var DL = {id: '', mode: 'b'};
  function sgTap(b, E0) {
    var k = b.getAttribute('data-k'), v = b.getAttribute('data-v'), q = function (s) { return $(s); }, z;
    if (k === 'lk0') { E0.lokasi = v; wSave(); rer(); return; }
    if (k === 'ag') { if ((z = q('#e5an'))) z.value = v; if (ED && ED.io && (z = q('#e5in')) && !z.value) z.value = ''; return; }
    if (k === 'al') { if ((z = q('#e5al'))) z.value = v; return; }
    if (k === 'bn') { if ((z = q('#e5bn'))) z.value = v; if ((z = q('#e5bg'))) z.value = gGuess(v); var lp = lastPrice(v); if ((z = q('#e5bh'))) z.textContent = lp ? L('Terakhir kali: ', 'Last time: ') + rp(lp) : ''; if (lp && (z = q('#e5ba')) && !z.value) z.value = lp; return; }
    if (k === 'pn') { if ((z = q('#e5pn'))) z.value = v; if ((z = q('#e5pg'))) z.value = b.getAttribute('data-g') || gGuess(v); return; }
    if (k === 'pos') { var g = b.getAttribute('data-g') || gGuess(v); PED = {id: rid('p'), isNew: 1, g: g, n: v, m: 'p', a: lastPrice(v), items: [{n: '', q: 1, u: 'org', h: 0}], dt: E0.mulai}; reshow(posEd()); return; }
    if (k === 'cl') { var dy = +b.getAttribute('data-d') || 7; E0.cl = E0.cl || []; E0.cl.push({n: v, d: dueClamp(add(E0.mulai, -dy)), ok: 0, pic: me(), rem: 3}); wSave(); rer(); toast(L('Ditambahkan: ', 'Added: ') + v); return; }
    if (k === 'cn') { var dd0 = +b.getAttribute('data-d') || 7; clRead(); ED.n = v; ED.d = dueClamp(add(ckBase(W.e, ED.ak), -dd0)); ED.off = ckOff(W.e, ED.ak, ED.d); Z.resheet(clEd()); return; }
  }
  function agView() {
    var sb = $('#e5subb'), si = $('#e5subi'), tb = $('#e5tgb'), ti = $('#e5tgi'), pv = $('#e5pv');
    if (sb) sb.style.display = ED.bo ? 'block' : 'none'; if (si) si.style.display = ED.io ? 'block' : 'none';
    if (tb) tb.classList.toggle('on', !!ED.bo); if (ti) ti.classList.toggle('on', !!ED.io);
    if (pv) pv.textContent = L('Akan dibuat: 1 agenda', 'Will create: 1 agenda') + (ED.bo ? ' · ' + L('1 baris anggaran', '1 cost line') : '') + (ED.io ? ' · 1 checklist' : '');
  }
  function menuHTML(e) {
    var p = phase(e), dr = e.status === 'draf';
    return '<h3>' + esc(e.nama) + '</h3><div class="m-sub">' + dateRange(e) + '</div><div class="e5mn">' +
      (e.batal ? '<button data-e5="unbatal" data-v="' + esc(e.id) + '"><i>' + I.copy + '</i><span><b>' + L('Pulihkan event', 'Restore event') + '</b><small>' + L('Kembali ke daftar berjalan / akan datang', 'Back to the active list') + '</small></span></button>' : '') +
      (!e.batal && (p === 'close' || p === 'final') && !e.fin && !e.fp ? '<button data-e5="fin" data-v="' + esc(e.id) + '"><i>' + I.lock + '</i><span><b>' + L('Finalisasi sekarang', 'Finalize now') + '</b><small>' + L('Kunci laporan', 'Lock the report') + '</small></span></button>' : '') +
      (!e.batal && e.status === 'aktif' && p === 'run' && today() < (e.selesai || e.mulai) && e.own === me() ? '<button data-e5="endq" data-v="' + esc(e.id) + '"><i>' + I.flag + '</i><span><b>' + L('Akhiri lebih awal', 'End early') + '</b><small>' + L('Selesai hari ini, sisa rencana ditandai tidak terlaksana', 'Ends today; the rest is marked not done') + '</small></span></button>' : '') +
      (!e.batal && e.awal && p === 'close' && !e.fin && e.own === me() ? '<button data-e5="endun" data-v="' + esc(e.id) + '"><i>' + I.copy + '</i><span><b>' + L('Batalkan akhiri awal', 'Undo early end') + '</b><small>' + L('Kembali ke tanggal selesai rencana', 'Back to the planned end date') + '</small></span></button>' : '') +
      '<button data-e5="hcov" data-v="' + esc(e.id) + '"><i>' + I.img + '</i><span><b>' + L('Tampilan kartu', 'Card look') + '</b><small>' + L('Foto sampul dan warna tiket', 'Cover photo and ticket color') + '</small></span></button>' +
      (cur() === 'e5v' ? '' : '<button data-e5="hpk" data-m="rep" data-v="' + esc(e.id) + '"><i>' + I.chart + '</i><span><b>' + L('Laporan', 'Report') + '</b><small>' + L('Lihat halaman event', 'Open the event page') + '</small></span></button>') +
      (e.status === 'aktif' ? '<button data-e5="rpdf" data-v="' + esc(e.id) + '"><i>' + I.share + '</i><span><b>' + L('Bagikan laporan PDF', 'Share report PDF') + '</b><small>' + L('PDF A4 dengan ringkasan biaya', 'A4 PDF with costs') + '</small></span></button><button data-e5="p" data-v="' + esc(e.id) + '"><i>' + IC.edit + '</i><span><b>' + L('Lihat rencana', 'View plan') + '</b><small>' + L('Detail rencana, pos, agenda, checklist', 'Plan details') + '</small></span></button>' : '') +
      (e.batal ? '' : '<button data-e5="hpk" data-m="itin" data-v="' + esc(e.id) + '"><i>' + I.route + '</i><span><b>' + L('Bagikan itinerary', 'Share itinerary') + '</b><small>' + L('Teks WhatsApp atau PDF', 'WhatsApp text or PDF') + '</small></span></button>') +
      '<button class="red" data-e5="dl" data-v="' + esc(e.id) + '"><i>' + I.trash + '</i><span><b>' + (dr ? L('Hapus draf', 'Delete draft') : p === 'final' || p === 'close' || e.batal ? L('Hapus event', 'Delete event') : L('Hapus / batalkan event', 'Delete / cancel event')) + '</b><small>' + (p === 'final' ? L('Laporan final ikut hilang · ', 'Final report is removed too · ') : '') + (dr || !e.shared ? L('Hanya pembuat', 'Creator only') : L('Hanya pembuat · pasangan diberi tahu', 'Creator only · partner is notified')) + '</small></span></button>' + '</div>';
  }
  function endHTML(e) {
    var t = today(), pl = e.selesai || e.mulai, gl = Math.max(0, dd(t, pl)), tt = (e.ag || []).filter(function (g) { return g.d > t; }), nc = (e.cl || []).filter(function (c) { return !c.ok; }).length, x = Object.assign({}, e, {awal: {tt: tt.map(function (g) { return g.id; })}}), ex = totalAwal(e) - total(x);
    return '<h3>' + L('Akhiri event lebih awal?', 'End this event early?') + '</h3><div class="m-sub">' + esc(e.nama) + '</div><div class="e5en"><div class="e5ed"><span><small>' + L('RENCANA SELESAI', 'PLANNED END') + '</small><b>' + fd(pl) + '</b></span><i>→</i><span><small>' + L('DIAKHIRI', 'ENDED') + '</small><b>' + fd(t) + '</b></span><em>' + gl + L(' hari lebih awal', ' days early') + '</em></div>' +
      '<div class="e5el"><small>' + L('Ditandai TIDAK TERLAKSANA', 'Marked NOT DONE') + '</small>' + (tt.length ? tt.map(function (g) { return '<div><b>' + esc(g.n) + '</b><span>' + fd(g.d) + '</span></div>'; }).join('') : '<div><b>' + L('Tidak ada agenda setelah hari ini', 'No agenda after today') + '</b></div>') + (nc ? '<div><b>' + nc + L(' checklist belum selesai', ' unfinished checklist items') + '</b><span>' + L('tetap terlihat', 'stay visible') + '</span></div>' : '') + '</div>' +
      '<p class="e5en-n">' + (ex > 0 ? L('Pagu ', 'Budget ') + jt(ex) + L(' dari pos yang belum terpakai tidak dihitung ke akurasi. ', ' from unused lines is left out of accuracy. ') : '') + L('Event masuk Masa tutup ', 'The event enters the closing period ') + tcd(e) + L(' hari, lalu bisa difinalkan. Tanggal rencana awal tetap tercatat di laporan.', ' days, then can be finalized. The original plan date stays in the report.') + '</p></div>' +
      Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="endok" data-v="' + esc(e.id) + '">' + L('Akhiri sekarang', 'End now') + '</button>');
  }
  function delHTML(e) {
    var dr = e.status === 'draf', tx = txs(e), T = sum(tx, function (x) { return +x.Jumlah; }), mo = {}; tx.forEach(function (x) { mo[x.Waktu.substr(0, 7)] = 1; });
    var ms = Object.keys(mo).sort().map(function (m) { return MS[+m.substr(5, 2) - 1] + ' ' + m.substr(0, 4); }).join(', '), h = DL.mode, p = e.status === 'aktif' ? phase(e) : 'pre', can = !dr && !e.batal && (e.status !== 'aktif' || p === 'up' || p === 'run'), lap = e.status === 'aktif' && (p === 'close' || p === 'final' || p === 'run'), strict = !dr && h === 'h', nf = fotosOf(e.id).length;
    var out = '<h3>' + (dr ? L('Hapus draf ini?', 'Delete this draft?') : p === 'final' && !e.batal ? L('Hapus event final?', 'Delete final event?') : L('Hapus event ini?', 'Delete this event?')) + '</h3><div class="m-sub">' + esc(e.nama) + ' · ' + dateRange(e) + (e.batal ? ' · ' + L('dibatalkan', 'cancelled') : '') + '</div>';
    if (can) out += '<div class="e5opt' + (h === 'b' ? ' on' : '') + '" data-e5="dlo" data-v="b"><span class="rd"></span><div><b>' + L('Batalkan', 'Cancel') + '</b><small>' + L('Pindah ke Selesai berlabel "Dibatalkan". Riwayat dan rencana tetap ada, bisa dipulihkan.', 'Moves to Finished as "Cancelled". History kept; can be restored.') + '</small></div></div>' +
      '<div class="e5opt' + (h === 'h' ? ' on' : '') + '" data-e5="dlo" data-v="h"><span class="rd"></span><div><b>' + L('Hapus', 'Delete') + '</b><small>' + L('Event hilang sama sekali, termasuk rencana, agenda, dan checklist.', 'The event disappears, with its plan, agenda and checklist.') + '</small></div></div>';
    if (!dr) out += '<div class="e5kv"><span>' + L('Transaksi bertag ', 'Transactions tagged ') + esc(e.tag || '') + '</span><b>' + tx.length + (tx.length ? ' · ' + rp(T) : '') + '</b></div><div class="e5kv"><span>' + L('Pos · agenda · checklist', 'Lines · agenda · checklist') + '</span><b>' + (e.pos || []).length + ' · ' + (e.ag || []).length + ' · ' + (e.cl || []).length + '</b></div>';
    if (strict) out += '<div class="b5wn">' + I.warn + '<div><b>' + L('Tidak bisa dikembalikan.', 'Cannot be undone.') + '</b> ' + L('Ikut hilang: rencana, agenda, checklist', 'Also removed: plan, agenda, checklist') + (lap ? L(', laporan, review, tanda tangan', ', report, reviews, signatures') : '') + (nf ? L(', dan ', ', and ') + nf + L(' foto', ' photos') : '') + '.</div></div>';
    if (!dr && tx.length) out += '<div class="b5wn">' + IC.bell + '<div>' + (h === 'h' ? '<b>' + L('Transaksi tidak dihapus.', 'Transactions are not deleted.') + '</b> ' + L('Tag dilepas, jadi ', 'The tag is released, so ') + tx.length + L(' transaksi itu dihitung lagi ke budget ', ' transactions count again in the budget of ') + esc(ms) + ' (' + rp(T) + ').' : '<b>' + L('Transaksi tetap di event.', 'Transactions stay in the event.') + '</b> ' + L('Angka terpakai tetap tercatat dan tidak masuk budget bulanan.', 'Spending stays recorded and out of the monthly budget.')) + '</div></div>';
    if (e.shared && partner(e.own) && !dr) out += '<div class="b5wn ok">' + I.ok + '<div>' + esc(partner(e.own)) + L(' akan mendapat notifikasi. Event ini hilang dari Form Catat.', ' will be notified. The event leaves the record form.') + '</div></div>';
    if (strict) { var ok0 = String(DL.nm || '').trim().toLowerCase() === String(e.nama).trim().toLowerCase();
      out += '<label class="h5lb">' + L('Ketik nama event untuk melanjutkan: ', 'Type the event name to continue: ') + '<b>' + esc(e.nama) + '</b></label><input class="h5in" id="e5dnm" autocomplete="off" placeholder="' + L('Nama event', 'Event name') + '" value="' + esc(DL.nm || '') + '">';
      return out + Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1 e5red h5hold" id="e5hold"' + (ok0 ? '' : ' disabled') + '><s></s><span>' + L('Tahan untuk menghapus', 'Hold to delete') + '</span></button>'); }
    return out + Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1 e5red" data-e5="dlok" data-v="' + esc(e.id) + '">' + (dr || h === 'h' ? L('Hapus', 'Delete') : L('Batalkan event', 'Cancel event')) + '</button>');
  }

  /* ===================== pengingat ===================== */
  function reminders() {
    var out = [], t = today(), o = me();
    all().filter(canSee).forEach(function (e) {
      if (e.batal) { if (e.batal.oleh !== o && e.batal.tgl >= add(t, -3)) out.push({key: 'e5b:' + e.id, c: '#5b6472', n: e.batal.oleh + L(' membatalkan event "', ' cancelled "') + e.nama + '"', s: L('Transaksinya tetap tercatat di event', 'Transactions stay in the event'), btn: L('Lihat', 'View'), a: 'd', id: e.id}); return; }
      var p = phase(e);
      if (e.status === 'wait' && e.own !== o) out.push({key: 'e5a:' + e.id, c: '#c08a2a', n: e.own + L(' minta persetujuan event "', ' asks approval for "') + e.nama + '"', s: dateRange(e) + ' · ' + L('pagu ', 'budget ') + jt(total(e)), btn: L('Tinjau', 'Review'), a: 'appr', id: e.id});
      if (e.status === 'ubah' && e.own === o) out.push({key: 'e5u:' + e.id + ':' + (e.note ? e.note.tgl : ''), c: '#2a62b0', n: L('Event "', 'Event "') + e.nama + L('" diminta ubah', '" needs changes'), s: e.note ? '“' + e.note.teks + '”' : '', btn: L('Ubah', 'Edit'), a: 'p', id: e.id});
      if (e.status !== 'aktif') return;
      (e.cl || []).forEach(function (c, n) { if (c.ok || c.rem === -1 || (e.shared && c.pic && c.pic !== o) || (!e.shared && e.own !== o)) return; var dl = dd(t, c.d), r = c.rem == null ? 3 : c.rem; if (dl > r) return; out.push({key: 'e5c:' + e.id + ':' + n + ':' + c.d, c: dl < 0 ? '#b5452f' : '#7c4d96', n: c.n + (dl < 0 ? L(' terlewat', ' overdue') : dl === 0 ? L(' hari ini', ' today') : ' H-' + dl), s: e.nama + ' · ' + L('tenggat ', 'due ') + fd(c.d), btn: L('Buka', 'Open'), a: 'd', id: e.id, tab: 'cl'}); });
      if (p === 'run') { var T = total(e), Uu = usd(e), df = (dd(e.mulai, t) + 1) / days(e); if (T && Uu / T > df + 0.15) out.push({key: 'e5l:' + e.id + ':' + t, c: '#c0533b', n: e.nama + L(': laju di atas rencana', ': spending ahead of plan'), s: L('Hari ke-', 'Day ') + (dd(e.mulai, t) + 1) + L(' dari ', ' of ') + days(e) + L(' · terpakai ', ' · used ') + Math.round(Uu / T * 100) + '%', btn: L('Buka', 'Open'), a: 'd', id: e.id}); }
      if (p === 'close' && e.own === o) { var cl = closeLeft(e); if (cl <= 2) out.push({key: 'e5f:' + e.id + ':' + cl, c: '#7c4d96', n: L('Laporan "', 'Report "') + e.nama + (cl > 0 ? L('" dikunci ', '" locks in ') + cl + L(' hari lagi', ' days') : L('" dikunci hari ini', '" locks today')), s: L('Masukkan transaksi yang telat, lalu finalisasi', 'Add late entries, then finalize'), btn: L('Cek', 'Check'), a: 'r', id: e.id}); }
      if (p === 'up' && dd(t, e.mulai) <= 7) { var fq = fund(e); if (fq && fq.gap > 0) out.push({key: 'e5s:' + e.id + ':' + t, c: '#2a62b0', n: e.nama + L(': dana belum cukup', ': funds not ready'), s: L('Dana di ', 'Funds in ') + srcLab(e) + ' ' + jt(fq.avail) + L(' dari kebutuhan ', ' of ') + jt(fq.need), btn: L('Buka', 'Open'), a: 'd', id: e.id}); }
    });
    rc.list('event').forEach(function (e) { if (e.aktif === false && e.hps && e.hps.oleh !== o && e.hps.tgl >= add(t, -3) && (e.shared || e.own === o)) out.push({key: 'e5h:' + e.id, c: '#5b6472', n: e.hps.oleh + L(' menghapus event "', ' deleted "') + (e.hps.nama || e.nama) + '"', s: L('Transaksinya kembali dihitung ke budget bulanan', 'Its transactions count in the monthly budget again'), btn: 'OK', a: 'e5', id: e.id}); });
    return out;
  }
  function openRem(r) { if (r.a === 'appr') { Z.go('e5'); setTimeout(function () { reshow(apprHTML(r.id)); }, 250); return; } if (r.tab) U.tab = r.tab; if (r.tab === 'cl') TB[r.id] = 'ag'; Z.go({d: 'e5v', r: 'e5v', p: 'e5p'}[r.a] || 'e5', r.id); if (r.tab === 'cl') setTimeout(function () { var q = $('#lz-ck'); if (q) q.scrollIntoView({behavior: 'smooth', block: 'start'}); }, 600); }

  /* ===================== aksi ===================== */
  function toast(t) { if (X.toast) X.toast(t); }
  function reshow(h) { if ($('#m-ovl .m-sheet.x-sh')) Z.resheet(h); else Z.sheet('e5x', h); }
  function rer() { MC = {}; X.render(); }
  function cur() { var p = S.page; return p && p.name === 'x42' ? p.arg : ''; }
  function curId() { return S.page && S.page.extra || ''; }
  function setE(e, extra) { var x = clone(e); Object.assign(x, extra || {}); put(x, true); return x; }
  function formOpen(init) { var go = function () { if (X.m5c) X.m5c.open(init); else X.openForm(init); }; if ($('#m-ovl .m-sheet.x-sh')) Z.close(go); else go(); }
  document.addEventListener('input', function (ev) { var t = ev.target; if (!t || !t.getAttribute) return;
    if (t.getAttribute('data-e5w') === 'tagin' && W.e) { var tv = cleanTag(t.value); if (t.value !== tv) t.value = tv; W.e.tagc = tv ? 1 : 0; W.e.tag = tv ? '#' + tv : ''; clearTimeout(W.tm); W.tm = setTimeout(function () { wSave(); }, 800); return; }
    if (t.getAttribute('data-e5w') && W.e) { W.e[t.getAttribute('data-e5w')] = t.value; tkRef(); clearTimeout(W.tm); W.tm = setTimeout(function () { wSave(); }, 800); }
    if (t.getAttribute('data-e5i') && PED) { posRead(); var x = $('#e5ptot'); if (x) x.textContent = rp(pagu(PED)); } });
  document.addEventListener('change', function (ev) { var t = ev.target; if (t && t.getAttribute && t.getAttribute('data-e5w') && t.getAttribute('data-e5w') !== 'tagin' && W.e) { W.e[t.getAttribute('data-e5w')] = t.value; var k5 = t.getAttribute('data-e5w'); if (k5 === 'mulai' && W.e.selesai < W.e.mulai) W.e.selesai = W.e.mulai; if (k5 === 'tagin') return; wSave(); if (k5 === 'mulai' || k5 === 'selesai') rer(); else setTimeout(function () { var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return; rer(); }, 0); } });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-e5]'); if (!b) return; ev.stopPropagation();
    var a = b.getAttribute('data-e5'), v = b.getAttribute('data-v') || '', n = b.getAttribute('data-n'), e;
    if (a === 'close') { Z.close(); return; }
    if (a.charAt(0) === 'h' && (hAct(a, v, b) || hAct2(a, v, b) || hAct3(a, v) || hAct4(a, v, b) || hAct5(a, v, b))) return;
    if (a === 'new') { W = {id: '', step: 0, e: null}; Z.go('e5p', ''); return; }
    if (a === 'd' || a === 'r' || a === 'p') { if (a === 'p') W = {id: '', step: 0, e: null}; Z.go({d: 'e5v', r: 'e5v', p: 'e5p'}[a], v); return; }
    if (a === 'v') { Z.go('e5v', v); return; }
    if (a === 'endq') { var e9 = get(v); if (e9) reshow(endHTML(e9)); return; }
    if (a === 'endok') { e = get(v); if (!e) return; var t9 = today(); setE(e, {selesai: t9, awal: {r: e.selesai || e.mulai, tgl: t9, oleh: me(), tt: (e.ag || []).filter(function (g) { return g.d > t9; }).map(function (g) { return g.id; })}}); Z.close(); rer(); toast(L('Event diakhiri lebih awal · masa tutup', 'Event ended early · closing period')); return; }
    if (a === 'endun') { e = get(v); if (!e || !e.awal) return; setE(e, {selesai: e.awal.r, awal: null}); rer(); toast(L('Dikembalikan ke tanggal rencana', 'Restored to the planned date')); return; }
    if (a === 'rpdf') { var e8 = get(v); if (e8) { RO = {eid: v, inf: 1, ang: 1, ag: 1, rv: 1, tx: 1, sah: 1}; reshow(repSheet(e8)); } return; }
    if (a === 'pv') { if (!W.e || !W.e.nama) { toast(L('Isi nama event dulu', 'Enter a name first')); return; } wSave(true); Z.go('e5v', W.id); return; }
    if (a === 'agk' || a === 'xrk') { e = get(v); if (!e) return; if (a === 'agk') { var ag0 = (e.ag || []).filter(function (x) { return x.id === n; })[0]; if (!ag0) return; AGS = {eid: v, k: 'ag', id: n, r: (ag0.rv || {}).r || 0, c: (ag0.rv || {}).c || ''}; } else { var xv = (e.xr || {})[n] || {}; AGS = {eid: v, k: 'tx', key: n, r: xv.r || 0, c: xv.c || ''}; } reshow(agSheet()); return; }
    if (a === 'agstar') { if (!AGS) return; var k0 = $('#e5agk'); if (k0) AGS.c = k0.value; AGS.r = AGS.r === +n ? 0 : +n; Z.resheet(agSheet()); return; }
    if (a === 'agsave') { if (!AGS) return; e = get(AGS.eid); if (e.fp || e.fin) return; var k1 = $('#e5agk'), c1 = k1 ? k1.value.trim() : AGS.c, x1 = clone(e), rv1 = AGS.r || c1 ? {r: AGS.r, c: c1} : null; if (AGS.k === 'ag') { x1.ag.forEach(function (q) { if (q.id === AGS.id) { if (rv1) q.rv = rv1; else delete q.rv; } }); } else { x1.xr = Object.assign({}, x1.xr || {}); if (rv1) x1.xr[AGS.key] = rv1; else delete x1.xr[AGS.key]; } put(x1, true); Z.close(); rer(); toast(L('Review tersimpan', 'Review saved')); return; }
    if (a === 'agcl') { if (!AGS) return; var cn = $('#e5agcn'), kk = $('#e5agk'); if (kk) AGS.c = kk.value; if (!cn || !cn.value.trim()) { toast(L('Isi nama persiapan', 'Enter a task')); return; } e = get(AGS.eid); var x2 = clone(e), ga = x2.ag.filter(function (q) { return q.id === AGS.id; })[0]; x2.cl = x2.cl || []; x2.cl.push({n: cn.value.trim(), d: add(ga ? ga.d : e.mulai, -1) < today() && (ga ? ga.d : e.mulai) >= today() ? today() : add(ga ? ga.d : e.mulai, -1), ok: 0, pic: me(), rem: 3, ak: AGS.id}); put(x2, true); Z.resheet(agSheet()); rer(); return; }
    if (a === 'agclt') { e = get(v); if (!e) return; var kk2 = $('#e5agk'); if (kk2 && AGS) AGS.c = kk2.value; var x3 = clone(e); x3.cl[+n].ok = x3.cl[+n].ok ? 0 : 1; x3.cl[+n].oleh = me(); put(x3, true); Z.resheet(agSheet()); rer(); return; }
    if (a === 'lnka') { LK = {eid: v, k: 'folder', l: '', u: ''}; reshow(lnkSheet()); return; }
    if (a === 'lnkk') { LK.l = ($('#e5lkl') || {}).value || ''; LK.u = ($('#e5lku') || {}).value || ''; LK.k = v; Z.resheet(lnkSheet()); return; }
    if (a === 'lnksave') { var ll = (($('#e5lkl') || {}).value || '').trim(), uu = (($('#e5lku') || {}).value || '').trim(); if (!ll || !/^https?:\/\//i.test(uu)) { toast(L('Isi nama dan URL (https://…)', 'Enter a label and a URL (https://…)')); return; } e = get(LK.eid); var x4 = clone(e); x4.lnk = (x4.lnk || []).concat([{k: LK.k, l: ll, u: uu}]); put(x4, true); LK = {eid: LK.eid, k: 'folder', l: '', u: ''}; Z.resheet(lnkSheet()); rer(); toast(L('Tautan ditambahkan', 'Link added')); return; }
    if (a === 'lnkd') { e = get(LK.eid); var x5 = clone(e); x5.lnk.splice(+n, 1); put(x5, true); Z.resheet(lnkSheet()); rer(); return; }
    if (a === 'lnko') { e = get(v); var l0 = (e.lnk || [])[+n]; if (l0) window.open(l0.u, '_blank', 'noopener'); return; }
    if (a === 'fdel') { X.rc.remove(n).then(function () { rer(); }).catch(function (er) { toast(X.srvErr ? X.srvErr(er) : String(er)); }); return; }
    if (a === 'rvsave2') { e = get(v); var rc2 = $('#e5rvc'), pd = pdfData(e); setE(e, {rv: {r: pd.rv.r || 0, c: rc2 ? rc2.value.trim() : ''}}); rer(); toast(L('Review tersimpan', 'Review saved')); return; }
    if (a === 'sgset') { Z.go('s5'); setTimeout(function () { var q = document.createElement('button'); q.setAttribute('data-s5', 'ttd'); document.body.appendChild(q); q.click(); q.remove(); }, 450); return; }
    if (a === 'eca') { clRead(); ED.ak = ED.ak === v ? '' : v; if (ED.off != null) ED.d = add(ckBase(W.e, ED.ak), -ED.off); Z.resheet(clEd()); return; }
    if (a === 'lzno') { toast(L('Selesaikan cek silang dulu', 'Finish the cross-check first')); return; }
    if (a === 'cxk') { e = get(v); var cx = Object.assign({}, e.cx || {}); var ck0 = b.getAttribute('data-k'); if (cx[ck0]) delete cx[ck0]; else cx[ck0] = 1; setE(e, {cx: cx}); rer(); return; }
    if (a === 'rem') { var r = reminders().filter(function (q) { return q.key === v; })[0]; if (r) openRem(r); return; }
    if (a === 'hr') { U.hr = !U.hr; rer(); return; }
    if (a === 'tab') { var t0 = b.getAttribute('data-t'); TB[v] = {pos: 'ang', tx: 'tx', cl: 'ag', ag: 'ag'}[t0] || 'ag'; if (cur() !== 'e5v') Z.go('e5v', v); else rer(); return; }
    if (a === 'pos') { reshow(posHTML(get(v), n)); return; }
    if (a === 'clt') { e = get(v); if (!e || !canLog(e)) return; var x = clone(e); x.cl[+n].ok = x.cl[+n].ok ? 0 : 1; x.cl[+n].oleh = me(); setE(x); rer(); toast(x.cl[+n].ok ? L('Checklist selesai', 'Done') : L('Dibuka lagi', 'Reopened')); return; }
    if (a === 'txp') { e = get(v); if (!e) return; reshow('<h3>' + L('Pilih pos', 'Pick a line') + '</h3><div class="b5pick">' + (e.pos || []).map(function (p) { return '<button data-e5="txps" data-v="' + esc(v) + '" data-n="' + esc(n) + '|' + esc(p.id) + '"><span>' + esc(p.n) + '<small>' + esc(p.g) + '</small></span></button>'; }).join('') + '</div><div class="b5bt"><button data-e5="txrm" data-v="' + esc(v) + '" data-n="' + esc(n) + '">' + L('Keluarkan dari event', 'Remove from event') + '</button><button data-act="tx-open" data-id="' + esc(n) + '">' + L('Lihat transaksi', 'Open transaction') + '</button></div>'); return; }
    if (a === 'txps') { e = get(v); var q = n.split('|'); var x2 = clone(e); x2.links = x2.links || {}; x2.links[q[0]] = q[1]; setE(x2); Z.close(); rer(); toast(L('Pos diperbarui', 'Line updated')); return; }
    if (a === 'txrm') { toast(L('Hapus tag #', 'Remove tag #') + tagOf(get(v)) + L(' dari transaksi lewat Ubah transaksi', ' via Edit transaction')); return; }
    if (a === 'fc') { e = get(v); if (!e || !canLog(e)) { toast(L('Event ini tidak bisa dicatat lagi', 'This event is closed')); return; } var init = {jenis: 'Expense', tag: tagOf(e), e5: {e: e.id, a: n || autoAg(e) || '', auto: 0}}; formOpen(init); return; }
    if (a === 'fin') { e = get(v); if (e.own !== me()) { toast(L('Finalisasi hanya oleh pembuat event (', 'Only the creator can finalize (') + e.own + ')'); return; } if (!sigOf(me())) { toast(L('Atur tanda tanganmu dulu di Pengaturan', 'Set your signature in Settings first')); return; } var ck = [['Kesan', !!(e.rv && e.rv.c)], ['Foto', fotosOf(e.id).length > 0], ['Tautan dokumen', (X.rc.list('tampilan') || []).some(function (r) { return r.jenis === 'evlink' && r.ev === e.id; })]]; reshow('<h3>' + L('Finalisasi laporan?', 'Finalize report?') + '</h3><div class="m-sub">' + esc(e.nama) + ' · ' + L('total ', 'total ') + rp(usd(e)) + L(' dari ', ' from ') + txs(e).length + L(' transaksi', ' transactions') + '</div><ul class="ev6-ck" aria-label="Kelengkapan">' + ck.map(function (c) { return '<li class="' + (c[1] ? 'ok' : '') + '"><span>' + c[0] + '</span><b>' + (c[1] ? 'Sudah diisi' : 'Belum diisi') + '</b></li>'; }).join('') + '</ul><div class="b5hint">' + (e.shared && partner(e.own) ? L('Laporan dikirim ke ', 'The report goes to ') + esc(partner(e.own)) + L(' untuk ditandatangani. Selama menunggu, pencatatan transaksi ke event ini dikunci. Laporan berstatus DRAF sampai ia tanda tangan; kamu bisa menarik kembali sebelum itu.', ' to sign. Logging is paused meanwhile. It becomes FINAL after the partner signs; you can pull it back before that.') : L('Setelah disahkan: event hilang dari pilihan Form Catat dan isinya terkunci. Bisa dibuka kembali bila ada yang terlewat.', 'After finalizing the numbers are locked; review stays editable; can be reopened.')) + '</div>' + Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="finok" data-v="' + esc(v) + '">' + (e.shared && partner(e.own) ? L('Tanda tangani & kirim', 'Sign & send') : L('Finalisasi', 'Finalize')) + '</button>')); return; }
    if (a === 'finok') { e = get(v); if (!e || e.fin || e.fp || !sigOf(me())) return; if (e.shared && partner(e.own)) { setE(e, {fp: {oleh: me(), tgl: today()}, fpr: null, reo: null}); Z.close(); rer(); toast(L('Dikirim ke ' + partner(e.own) + ' untuk tanda tangan', 'Sent for signature')); return; } setE(e, {fin: {oleh: me(), tgl: today()}, reo: null}); Z.close(); rer(); toast(L('Laporan final · terkunci', 'Report final · locked')); return; }
    if (a === 'fpull') { e = get(v); if (!e || !e.fp || e.own !== me()) return; setE(e, {fp: null}); rer(); toast(L('Ditarik kembali · pencatatan dibuka', 'Pulled back')); return; }
    if (a === 'fsign') { e = get(v); if (!e || !e.fp || e.own === me()) return; if (!sigOf(me())) { toast(L('Atur tanda tanganmu dulu di Pengaturan', 'Set your signature in Settings first')); return; } setE(e, {fin: {oleh: e.own, tgl: e.fp.tgl, ok2: {oleh: me(), tgl: today()}}, fp: null, reo: null}); rer(); toast(L('Ditandatangani · laporan disahkan', 'Signed · report FINAL')); return; }
    if (a === 'fsno') { e = get(v); if (!e || !e.fp || e.own === me()) return; setE(e, {fp: null, fpr: {oleh: me(), tgl: today()}}); rer(); toast(L('Dikembalikan ke ' + e.own + ' untuk diperbaiki', 'Sent back for changes')); return; }
    if (a === 'reopen') { e = get(v); setE(e, {fin: null, reo: {oleh: me(), tgl: today()}}); rer(); toast(L('Dibuka kembali · tercatat', 'Reopened')); return; }
    if (a === 'star') { e = get(v); var c0 = ($('#e5rvc') || {}).value; setE(e, {rv: {r: +n, c: c0 != null ? c0 : (e.rv || {}).c || ''}}); rer(); return; }
    if (a === 'rvsave') { e = get(v); setE(e, {rv: {r: (e.rv || {}).r || 0, c: ($('#e5rvc') || {}).value || ''}}); toast(L('Review tersimpan', 'Review saved')); return; }
    if (a === 'rpng') { e = get(v); if (X.nota) X.nota.fonts().then(function () { X.nota.share(X.nota.render(spec(e, 1)), 'Laporan ' + e.nama, L('Laporan event', 'Event report')); }); return; }
    if (a === 'again') { e = get(v); var y = clone(e), sh = function (d) { return d ? add(d, 365) : d; }; delete y.id; y.mulai = sh(e.mulai); y.selesai = sh(e.selesai); y.status = 'draf'; y.ap = null; y.kirim = null; y.note = null; y.fin = null; y.reo = null; y.rv = null; y.links = {}; y.own = me(); y.tag = '';
      y.ag = (e.ag || []).map(function (q) { return Object.assign({}, q, {d: sh(q.d)}); }); y.cl = (e.cl || []).map(function (q) { return Object.assign({}, q, {d: sh(q.d), ok: 0}); }); y.pos = (e.pos || []).map(function (p) { var u = used(e, p.id), q = clone(p); if (q.m !== 'r' && u > pagu(p)) q.a = Math.round(u * 1.05 / 10000) * 10000; if (q.dt) q.dt = sh(q.dt); return q; });
      W = {id: '', step: 0, e: y}; Z.go('e5p', ''); toast(L('Draf baru disalin dari rencana + realisasi', 'New draft copied')); return; }
    if (a === 'dt') { reshow(dtHTML(v === 'plan' ? null : get(v))); return; }
    if (a === 'dtok' && X.g5) { var nm0 = ($('#e5gn') || {}).value || 'Dana Tujuan', tg0 = num(($('#e5gt') || {}).value), dl0 = ($('#e5gd') || {}).value || '', ac0 = ($('#e5ga') || {}).value || ''; Z.close(function () { X.g5.openNew({nama: nm0, tpl: 'lib', ic: 'plane', target: tg0, tenggat: dl0, akun: ac0 || undefined, shared: 1, _ev: 1}); }); return; }
    if (a === 'dtok') { var g = {nama: ($('#e5gn') || {}).value || 'Dana Tujuan', target: num(($('#e5gt') || {}).value), tenggat: ($('#e5gd') || {}).value || '', dompet: [($('#e5ga') || {}).value].filter(Boolean), awal: 0, setoran: [], foto: '', aktif: true};
      rc.save('tujuan', g).then(function () { toast(L('Dana Tujuan dibuat', 'Savings goal created')); }, function (er) { toast(X.srvErr ? X.srvErr(er) : L('Gagal menyimpan', 'Could not save')); }); Z.close(); return; }
    /* persetujuan */
    if (a === 'appr') { reshow(apprHTML(v)); return; }
    if (a === 'aprn') { Z.resheet(apprHTML(v, 1)); return; }
    if (a === 'aprq') { e = get(v); var tx0 = ($('#e5apn') || {}).value || '', wq = ($('#e5apwa') || {}).checked; setE(e, {status: 'ubah', note: {oleh: me(), teks: tx0, tgl: today()}}); Z.close(); rer(); toast(L('Catatan terkirim', 'Note sent')); if (wq) waOpen(L('Event "', 'Event "') + e.nama + L('" minta diubah: ', '" needs changes: ') + tx0 + '\n' + link(e.id)); return; }
    if (a === 'aprok') { e = get(v); setE(e, {status: 'aktif', ap: {oleh: me(), tgl: today()}}); Z.close(); rer(); toast(L('Disetujui · "', 'Approved · "') + e.nama + L('" aktif', '" active')); return; }
    if (a === 'rmwa') { e = get(v) || W.e; waOpen(L('Halo ', 'Hi ') + partner(e.own) + L(', event "', ', event "') + e.nama + L('" masih menunggu persetujuanmu ya 🙏\n', '" awaits your approval 🙏\n') + link(e.id)); return; }
    /* penyusunan */
    if (a === 'mn') { var em = get(v); if (em) reshow(menuHTML(em)); return; }
    if (a === 'mnx') { return; }
    if (a === 'dl') { var ed = get(v); if (!ed) return; DL = {id: v, mode: 'b', nm: ''}; var pd0 = phase(ed); if (ed.status === 'draf' || ed.batal || (ed.status === 'aktif' && (pd0 === 'close' || pd0 === 'final'))) DL.mode = 'h'; Z.resheet(delHTML(ed)); return; }
    if (a === 'dlo') { DL.mode = v; DL.nm = ''; Z.resheet(delHTML(get(DL.id))); return; }
    if (a === 'dlok') { var e9 = get(v); if (!e9 || e9.own !== me()) { toast(L('Hanya pembuat event', 'Creator only')); return; }
      if (e9.status === 'draf' || DL.mode === 'h') { setE(e9, {aktif: false, hps: {oleh: me(), tgl: today(), nama: e9.nama}}); delFotos(e9.id); Z.close(function () { Z.go('e5'); }); toast(L('Event dihapus', 'Event deleted')); }
      else { setE(e9, {batal: {oleh: me(), tgl: today()}}); Z.close(); rer(); toast(L('Event dibatalkan', 'Event cancelled')); } return; }
    if (a === 'unbatal') { var e8 = get(v); if (e8) { var x8 = clone(e8); delete x8.batal; put(x8, true); Z.close(); rer(); toast(L('Event dipulihkan', 'Event restored')); } return; }
    if (!W.e) return; var E0 = W.e, ro = W.edit ? !!(E0.fp || E0.fin || E0.batal) : E0.status === 'wait' || E0.status === 'aktif';
    if (W.edit && !ro && /^(epdel|eadel|ecdel)$/.test(a) && !b.getAttribute('data-sure')) { var nx = 0; if (a === 'epdel') nx = txs(E0).filter(function (x) { return x._ep === PED.id; }).length; if (a === 'eadel') { var ag9 = (E0.ag || [])[ED.j]; if (ag9) nx = txs(E0).filter(function (x) { return x._ag === ag9.id; }).length; } b.setAttribute('data-sure', '1'); b.textContent = nx ? 'Ketuk lagi: ' + nx + ' transaksi ikut terlepas' : 'Ketuk lagi untuk menghapus'; return; }
    if (a === 'step') { W.step = +v; rer(); window.scrollTo(0, 0); return; }
    if (a === 'snext' || a === 'sprev') { if (a === 'snext' && W.step === 0 && !E0.nama) { toast(L('Isi nama event dulu', 'Enter a name first')); return; } if (!ro) wSave(); W.step = Math.max(0, Math.min(2, W.step + (a === 'snext' ? 1 : -1))); rer(); window.scrollTo(0, 0); return; }
    if (ro && /^(sh|wadd|wrm|agadd|age|pe|ce|send|jn|sg|pag|pcl)$/.test(a)) { toast(L('Rencana dikunci', 'Plan locked')); return; }
    if (a === 'sh') { E0.shared = v === '1' ? 1 : 0; wSave(); rer(); return; }
    if (a === 'wadd') { var w = ($('#e5who') || {}).value; if (w && w.trim()) { E0.who = (E0.who || []).concat([w.trim()]); wSave(); rer(); } return; }
    if (a === 'wrm') { var ww = E0.who[+v]; if (users().indexOf(ww) >= 0) return; E0.who.splice(+v, 1); wSave(); rer(); return; }
    if (a === 'jn') { E0.jenis = v; wSave(); rer(); return; }
    if (a === 'sg') { sgTap(b, E0); return; }
    if (a === 'agtb') { agRead(); ED.bo = !ED.bo; agView(); return; }
    if (a === 'agti') { agRead(); ED.io = !ED.io; agView(); return; }
    if (a === 'agcd') { ED.cd = +v; [].forEach.call(b.parentNode.children, function (z) { z.classList.toggle('on', z === b); }); return; }
    if (a === 'agcr') { ED.cr = +v; [].forEach.call(b.parentNode.children, function (z) { z.classList.toggle('on', z === b); }); return; }
    if (a === 'ccd') { clRead(); ED.off = +v; ED.d = add(ckBase(W.e, ED.ak), -(+v)); Z.resheet(clEd()); return; }
    if (a === 'pag') { var pp = E0.pos.filter(function (q) { return q.id === v; })[0]; ED = {j: null, pre: v, d: E0.mulai, t: '09:00', n: '', l: '', p: [v]}; reshow(agEd()); return; }
    if (a === 'pcl') { var pq = E0.pos.filter(function (q) { return q.id === v; })[0]; ED = {i: null, n: L('Siapkan ', 'Prepare ') + (pq ? pq.n : ''), d: add(E0.mulai, -14), ok: 0, pic: me(), rem: 3, from: pq ? pq.n : ''}; reshow(clEd()); return; }
    if (a === 'agadd') { ED = {j: null, d: v, t: '09:00', n: '', l: '', p: []}; reshow(agEd()); return; }
    if (a === 'age') { ED = Object.assign({j: +v}, clone(E0.ag[+v])); ED.p = ED.p || []; reshow(agEd()); return; }
    if (a === 'eap') { agRead(); var k = ED.p.indexOf(v); if (k >= 0) ED.p.splice(k, 1); else ED.p.push(v); Z.resheet(agEd()); return; }
    if (a === 'easave') { agRead(); if (!ED.n) { toast(L('Isi kegiatan dulu', 'Enter the activity')); return; } var ag0 = {id: ED.id || rid('a'), d: ED.d, t: ED.t, n: ED.n, l: ED.l, p: (ED.p || []).slice()}, made = ['1 agenda']; if (ED.rv) ag0.rv = ED.rv; E0.ag = E0.ag || []; if (ED.j == null && !ED.pre) { if (ED.bo && ED.bn) { var np = {id: rid('p'), g: ED.bg || gGuess(ED.bn), n: ED.bn, m: 'p', a: ED.ba || 0, dt: '', items: []}; E0.pos = E0.pos || []; E0.pos.push(np); ag0.p.push(np.id); made.push(L('1 pos biaya', '1 cost line')); } if (ED.io) { E0.cl = E0.cl || []; E0.cl.push({n: ED.in || (L('Siapkan ', 'Prepare ') + ED.n), d: add(E0.mulai, -(ED.cd == null ? 14 : ED.cd)), ok: 0, pic: me(), rem: ED.cr == null ? 3 : ED.cr, from: ED.n}); made.push('1 checklist'); } } if (ED.j != null) E0.ag[ED.j] = ag0; else E0.ag.push(ag0); E0.ag.forEach(function (q) { if (q !== ag0) q.p = (q.p || []).filter(function (id) { return ag0.p.indexOf(id) < 0; }); }); wSave(); Z.close(); rer(); toast(L('Dibuat: ', 'Created: ') + made.join(' · ')); return; }
    if (a === 'eadel') { E0.ag.splice(ED.j, 1); wSave(); Z.close(); rer(); return; }
    if (a === 'pe') { var back = b.getAttribute('data-from') === 'ag' ? (agRead(), ED) : null; PED = v ? clone((E0.pos || []).filter(function (p) { return p.id === v; })[0]) : {id: rid('p'), isNew: 1, g: '', s: '', _ak: b.getAttribute('data-ak') || undefined, n: '', m: 'p', a: 0, items: [{n: '', q: 1, u: 'org', h: 0}], dt: E0.mulai}; if (!PED.items) PED.items = [{n: '', q: 1, u: 'org', h: 0}]; PED._back = back; reshow(posEd()); return; }
    if (a === 'epm') { posRead(); PED.m = v; Z.resheet(posEd()); return; }
    if (a === 'epadd') { posRead(); PED.items.push({n: '', q: 1, u: 'org', h: 0}); Z.resheet(posEd()); return; }
    if (a === 'epx') { posRead(); PED.items.splice(+v, 1); Z.resheet(posEd()); return; }
    if (a === 'epag') { posRead(); PED._ak = v; Z.resheet(posEd()); return; }
    if (a === 'epko') { if (!PED) return true; if (!PED._pk) posRead(); PED._pk = 'g'; PED._q = ''; Z.resheet(posEd()); return true; }
    if (a === 'epq') { var kk = (S.M.kategori || []).filter(function (z) { return z.KodeAkun === v; })[0]; if (kk) { PED.g = kk.Kategori; PED.s = nz(kk.SubKategori) === nz(kk.Kategori) ? '' : kk.SubKategori; PED.k = kk.KodeAkun; } PED._pk = ''; PED._q = ''; if (!PED.n && kk) PED.n = kLab(kk.Kategori, PED.s); Z.resheet(posEd()); return true; }
    if (a === 'epk') { var gr = kGroups().filter(function (z) { return z.g === v; })[0]; PED.g = v; PED.s = ''; PED.k = ''; PED._q = ''; if (gr && gr.single) { PED.k = gr.items[0].k; PED._pk = ''; if (!PED.n) PED.n = v; } else PED._pk = 's'; Z.resheet(posEd()); return true; }
    if (a === 'eps') { var k2 = (S.M.kategori || []).filter(function (z) { return z.KodeAkun === v; })[0]; PED.k = v; PED.s = k2 && nz(k2.SubKategori) !== nz(k2.Kategori) ? k2.SubKategori : ''; PED._pk = ''; if (v && !PED.n) PED.n = kLab(PED.g, PED.s); Z.resheet(posEd()); return true; }
    if (a === 'epkb') { PED._pk = ''; PED._q = ''; Z.resheet(posEd()); return true; }
    if (a === 'epsave') { posRead(); if (!PED.n) { toast(L('Isi nama pos', 'Enter a name')); return; } var bk = PED._back, x3 = clone(PED), ak3 = x3._ak; delete x3._back; delete x3.isNew; delete x3._ak; delete x3._pk; delete x3._q; if (!x3.k) delete x3.k; if (!x3.s) delete x3.s; if (!x3.g) x3.g = gGuess(x3.n); if (x3.m === 'r') x3.items = x3.items.filter(function (i) { return String(i.n).trim() || +i.h; }); else delete x3.items; E0.pos = E0.pos || []; var at = E0.pos.map(function (p) { return p.id; }).indexOf(x3.id); if (at >= 0) E0.pos[at] = x3; else E0.pos.push(x3); if (ak3 !== undefined) { (E0.ag || []).forEach(function (q) { q.p = (q.p || []).filter(function (id) { return id !== x3.id; }); if (q.id === ak3) q.p.push(x3.id); }); } wSave();
      if (bk) { ED = bk; if (ED.p.indexOf(x3.id) < 0) ED.p.push(x3.id); Z.resheet(agEd()); toast(L('Pos dibuat & ditempel', 'Line created & linked')); return; } Z.close(); rer(); toast(L('Pos tersimpan', 'Saved')); return; }
    if (a === 'epdel') { E0.pos = E0.pos.filter(function (p) { return p.id !== PED.id; }); (E0.ag || []).forEach(function (q) { q.p = (q.p || []).filter(function (id) { return id !== PED.id; }); }); wSave(); Z.close(); rer(); return; }
    if (a === 'ce') { ED = v !== '' ? Object.assign({i: +v}, clone(E0.cl[+v])) : {i: null, n: '', d: dueClamp(ckBase(E0, b.getAttribute('data-ak') || '')), ok: 0, pic: me(), rem: 3, ak: b.getAttribute('data-ak') || ''}; if (ED.rem == null) ED.rem = 3; ED.off = ckOff(E0, ED.ak, ED.d); reshow(clEd()); return; }
    if (a === 'ecp') { clRead(); ED.pic = v; Z.resheet(clEd()); return; }
    if (a === 'ecr') { clRead(); ED.rem = +v; Z.resheet(clEd()); return; }
    if (a === 'ecsave') { clRead(); if (!ED.n) { toast(L('Isi nama persiapan', 'Enter a task')); return; } var c1 = {n: ED.n, d: ED.d, ok: ED.ok || 0, pic: E0.shared ? ED.pic : '', rem: ED.rem, ak: ED.ak || ''}; if (ED.from) c1.from = ED.from; E0.cl = E0.cl || []; if (ED.i != null) E0.cl[ED.i] = c1; else E0.cl.push(c1); wSave(); Z.close(); rer(); return; }
    if (a === 'ecdel') { E0.cl.splice(ED.i, 1); wSave(); Z.close(); rer(); return; }
    if (a === 'send') { if (!E0.nama) { toast(L('Isi nama event dulu', 'Enter a name')); return; } if (!partner(E0.own)) { E0.status = 'aktif'; E0.ap = {oleh: me(), tgl: today()}; wSave(true); rer(); toast(L('Event aktif', 'Event active')); return; } var wm = X.s5 ? X.s5.get().wam : 'ask'; if (wm === 'app') a = 'sendapp'; else { reshow(sendHTML(E0, wm === 'auto' && !$('#e5wam') ? 1 : 0)); return; } }
    if (a === 'sendwa') { Z.resheet(sendHTML(E0, 1)); return; }
    if (a === 'sendapp' || a === 'wago') { var msg = a === 'wago' ? ($('#e5wam') || {}).value : '', att = a === 'wago' && ($('#e5watt') || {}).checked; E0.status = 'wait'; E0.kirim = {oleh: me(), tgl: today()}; E0.note = null; wSave(true); Z.close(); rer(); toast(L('Terkirim · ', 'Sent · ') + partner(E0.own) + L(' diminta menyetujui', ' asked to approve')); if (a === 'wago') waOpen(msg || waText(E0), att ? file(E0) : null); return; }
    if (a === 'unsend') { E0.status = 'draf'; wSave(true); rer(); return; }
  }, true);
  function hashCheck() { var m = /#e5=([A-Za-z0-9_-]+)/.exec(location.hash || ''); if (!m) return; try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {} var go = function (k) { var e = get(m[1]); if (e) { Z.go('e5v', e.id); if (e.status === 'wait' && e.own !== me()) setTimeout(function () { reshow(apprHTML(e.id)); }, 300); } else if (k < 20) setTimeout(function () { go(k + 1); }, 700); }; go(0); }
  window.addEventListener('hashchange', hashCheck); setTimeout(hashCheck, 1600);

  /* ===================== halaman ===================== */
  Z.page('e5', {title: function () { return 'Event'; }, right: function () { return '<button class="m-ib" data-m="eye" aria-label="' + L('Sembunyikan nominal', 'Hide amounts') + '">' + (hid() ? IC.eyeoff : IC.eye) + '</button>'; }, render: function () { MC = {}; return list(); }});
  Z.page('e5d', {title: function (p) { var e = get(p.extra); return e ? e.nama : 'Event'; }, right: function (p) { var e = get(p.extra); return e ? '<button class="m-ib" data-e5="mn" data-v="' + esc(e.id) + '" aria-label="Menu">' + MORE + '</button>' : ''; }, render: function (p) { MC = {}; var e = get(p.extra); return e ? pageEv(e) : ''; }});
  Z.page('e5p', {title: function () { return W.e && W.e.id ? L('Ubah event', 'Edit event') : L('Event baru', 'New event'); }, right: function () { return ''; }, render: function (p) { MC = {}; return plan(p.extra || W.id); }});
  Z.page('e5r', {title: function () { return L('Laporan event', 'Event report'); }, right: function () { return ''; }, render: function (p) { MC = {}; return report(p.extra); }});

  /* ===================== Form Catat: chip Event ===================== */
  function formEvents() { return all().filter(function (e) { return canLog(e) && canSee(e); }).sort(function (a, b) { var r = function (e) { return phase(e) === 'run' ? 0 : phase(e) === 'up' ? 1 : 2; }; return r(a) - r(b); }); }
  function fAuto(Q) { if (Q.e5 !== undefined || Q.t !== 'out' || Q.edit) return; var run = formEvents().filter(function (e) { return phase(e) === 'run' && days(e) >= 2; })[0]; if (run) { pick(Q, run.id, null, 1); } else Q.e5 = null; }
  function pick(Q, id, p, auto) { var old = Q.e5 && get(Q.e5.e); Q.tags = (Q.tags || []).filter(function (t) { return !old || nz(t) !== tagOf(old); }); if (!id) { Q.e5 = null; return; } var e = get(id); Q.e5 = {e: id, a: e ? autoAg(e) : '', auto: auto ? 1 : 0}; if (e && Q.tags.indexOf(tagOf(e)) < 0) Q.tags.push(tagOf(e)); Q.b5 = 'none'; if (Q.e5.a) agSuggest(Q, e, Q.e5.a); }
  function agSuggest(Q, e, aid) { var c = agPos(e, aid); if (c.length === 1 && !Q.cat) { var q = c[0], ks = ((S.M && S.M.kategori) || []).filter(function (k) { return q.k ? k.KodeAkun === q.k : k.Jenis === 'Expense' && k.Kategori === q.g && (!q.s || k.SubKategori === q.s); })[0]; if (ks) Q.cat = ks.KodeAkun; } }
  function fromTx(init) { var tg = String(init.tag || '').split(/[\s,]+/).map(function (t) { return nz(t).replace(/^#/, ''); }).filter(Boolean), e = all().filter(function (z) { return tg.indexOf(tagOf(z)) >= 0; })[0]; return e ? {e: e.id, a: init.agenda || ''} : undefined; }
  function syncTag(Q) { var tg = (Q.tags || []).map(function (t) { return nz(t).replace(/^#/, ''); }), e = formEvents().filter(function (z) { return tg.indexOf(tagOf(z)) >= 0; })[0]; if (!e) { Q.e5 = null; return; } if (Q.e5 && Q.e5.e === e.id) return; Q.e5 = {e: e.id, a: autoAg(e), auto: 0}; if (Q.e5.a) agSuggest(Q, e, Q.e5.a); }
  function agNew(Q, nama) { var e = Q.e5 && get(Q.e5.e); return e ? newXp(e, nama || L('Di luar rencana', 'Off-plan')) : ''; }
  function agNameQ(Q) { var e = Q.e5 && get(Q.e5.e); return e && Q.e5.a ? agName(e, Q.e5.a) : ''; }
  function agList(Q, qs) {
    var e = Q.e5 && get(Q.e5.e); if (!e) return {sug: [], all: []}; var q = nz(qs || '').trim(), kat = ((S.M && S.M.kategori) || []).filter(function (k) { return k.KodeAkun === Q.cat; })[0], tx = txs(e);
    var item = function (a) { var pl = planAg(e, a.id), us = usedAg(e, a.id); return {id: a.id, n: 'H' + (dd(e.mulai, a.d) + 1) + (a.t ? ' ' + a.t : '') + ' · ' + a.n, nm: a.n, sub: a.xp ? L('di luar rencana · terpakai ', 'off-plan · used ') + jt(us) : pl ? L('sisa ', 'left ') + jt(pl - us) + L(' dari ', ' of ') + jt(pl) : L('terpakai ', 'used ') + jt(us)}; };
    var all = agSorted(e).map(item).concat([{id: 'u0', n: L('Umum / sepanjang event', 'General / whole event'), nm: 'umum sepanjang event', sub: planAg(e, 'u0') ? L('sisa ', 'left ') + jt(planAg(e, 'u0') - usedAg(e, 'u0')) : L('terpakai ', 'used ') + jt(usedAg(e, 'u0'))}]);
    var sug = [], add = function (id, why) { if (!id || sug.length >= 3 || sug.some(function (z) { return z.id === id; })) return; var a = all.filter(function (z) { return z.id === id; })[0]; if (a) sug.push({id: a.id, n: a.n, why: why}); };
    add(autoAg(e), L('hari ini', 'today'));
    if (kat) agSorted(e).forEach(function (a) { if (agPos(e, a.id).some(function (p) { return p.g === kat.Kategori && (!p.s || p.s === kat.SubKategori); })) add(a.id, L('anggaran ', 'budget ') + kat.Kategori); });
    var last = tx.filter(function (x) { return x._ag; }).slice(-1)[0]; if (last) add(last._ag, L('terakhir dipakai', 'last used'));
    if (q) all = all.filter(function (a) { return nz(a.n).indexOf(q) >= 0; });
    return {sug: sug, all: all};
  }
  function fPanel(Q, sgrp) {
    var E = formEvents(); if (!E.length) return ''; var sel = Q.e5 && get(Q.e5.e);
    var chip = function (v, lab, note, on) { return '<button data-a="b5" data-v="' + esc(v) + '" class="' + (on ? 's' : '') + '">' + esc(lab) + (note ? '<small>' + esc(note) + '</small>' : '') + '</button>'; };
    var h = sgrp('Event', E.map(function (e) { var p = phase(e); return chip('ev|' + e.id, e.nama, p === 'run' ? L('berjalan', 'running') : p === 'up' ? 'H-' + dd(today(), e.mulai) : L('masa tutup', 'closing'), sel && sel.id === e.id); }).join(''), false);
    if (sel) { var A = Q.e5.a, ag = agSorted(sel).map(function (a) { var pl = planAg(sel, a.id), us = usedAg(sel, a.id); return chip('ep|' + a.id, 'H' + (dd(sel.mulai, a.d) + 1) + (a.t ? ' ' + a.t : '') + ' · ' + a.n, a.xp ? L('di luar rencana', 'off-plan') : pl ? L('sisa ', 'left ') + jt(pl - us) : '', A === a.id); });
      ag.push(chip('ep|u0', L('Umum / sepanjang event', 'General / whole event'), planAg(sel, 'u0') ? L('sisa ', 'left ') + jt(planAg(sel, 'u0') - usedAg(sel, 'u0')) : '', A === 'u0')); ag.push(chip('ep|+', '+ ' + L('Agenda baru', 'New agenda'), L('di luar rencana', 'off-plan'), !!Q.e5.nw));
      h += sgrp(L('Agenda', 'Agenda') + ' *', ag.join(''), false);
      if (Q.e5.nw) h += '<div class="sg"><span class="lb">' + L('Nama agenda baru', 'New agenda name') + '</span><input class="ti" id="m5nag" placeholder="' + L('mis. Tip sopir', 'e.g. Driver tip') + '" value="' + esc(Q.e5.nn != null ? Q.e5.nn : (Q.barang || '')) + '" style="width:100%;box-sizing:border-box;border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:10px 12px;font:inherit;background:transparent;color:inherit"></div>' + sgrp('', chip('ep|savenew', L('Simpan agenda & pilih', 'Save agenda & pick'), '', true), false);
      h += '<div class="nr">' + (Q.e5.auto ? '✓ ' + L('Event berjalan dipilih otomatis. ', 'Running event picked automatically. ') : '') + (Q.e5.a ? '' : '⚠ ' + L('Pilih agenda dulu. ', 'Pick an agenda. ')) + L('Tidak dihitung ke budget bulanan · tetap mengurangi arus kas.', 'Not counted in the monthly budget.') + '</div>'; }
    return h;
  }
  function fPick(Q, v) { var q = v.split('|'); if (q[0] === 'ev') { if (Q.e5 && Q.e5.e === q[1] && !Q.e5.auto) pick(Q, null); else pick(Q, q[1]); return true; }
    if (q[0] === 'ep' && Q.e5) { var e = get(Q.e5.e); if (q[1] === '+') { Q.e5.nw = !Q.e5.nw; Q.e5.nn = Q.e5.nn != null ? Q.e5.nn : (Q.barang || ''); return true; }
      if (q[1] === 'savenew') { var nm = nz(Q.e5.nn) ? String(Q.e5.nn).trim() : (Q.barang || ''); if (e) { Q.e5 = {e: Q.e5.e, a: newXp(e, nm || L('Di luar rencana', 'Off-plan')), auto: 0}; } return true; }
      Q.e5 = {e: Q.e5.e, a: Q.e5.a === q[1] ? '' : q[1], auto: 0}; if (Q.e5.a && e) agSuggest(Q, e, Q.e5.a); return true; } return false; }
  function fVal(Q) { if (!Q.e5) return ''; var e = get(Q.e5.e); if (!e) return ''; return 'Event: ' + e.nama + (Q.e5.a ? ' › ' + agName(e, Q.e5.a) : ' › ' + L('pilih agenda', 'pick agenda')); }
  function fSaved(x, Q) { if (!Q || !Q.e5) return; var e = get(Q.e5.e); if (!e) return; if (Q.e5.a) { var y = clone(e); y.links = y.links || {}; y.links[x.ID] = 'a:' + Q.e5.a; put(y); } MC = {}; }
  if (X.m5c && X.m5c.open) { var o5 = X.m5c.open; X.m5c.open = function (init, ex) { var r = o5.apply(this, arguments); try { var Q = X.m5c.state && X.m5c.state(); if (Q && init && init.e5) { pick(Q, init.e5.e, init.e5.p); } } catch (er) {} return r; }; }

  /* ===================== v5.3.4: Laporan event (lembar hidup: rencana, berjalan, final) ===================== */
  function lzPh(e) { return e.status !== 'aktif' ? 'pre' : e.batal ? 'final' : phase(e); }
  function lzChip(e) {
    var p = lzPh(e), m = {pre: [e.status === 'wait' ? L('RENCANA · MENUNGGU', 'PLAN · AWAITING') : e.status === 'draf' ? L('RENCANA · DRAF', 'PLAN · DRAFT') : L('RENCANA · DIUBAH', 'PLAN · EDITED'), 'w'], up: [L('RENCANA · H-', 'PLAN · D-') + dd(today(), e.mulai), 'a'], run: [L('BERJALAN · HARI ', 'RUNNING · DAY ') + (dd(e.mulai, today()) + 1) + '/' + days(e), 'g'], close: [L('MASA TUTUP · ', 'CLOSING · ') + closeLeft(e) + L(' HARI', ' DAYS'), 'w'], final: [e.batal ? L('DIBATALKAN', 'CANCELLED') : L('FINAL · TERKUNCI', 'FINAL · LOCKED'), e.batal ? 'l' : 'a']}[p];
    return '<span class="a5tag ' + m[1] + '">' + m[0] + '</span>';
  }
  function lzDayOf(e) {
    var ds = [], i, map = {}; for (i = 0; i < days(e); i++) ds.push(add(e.mulai, i));
    (e.pos || []).forEach(function (x) {
      var d = '';
      (e.ag || []).slice().sort(function (a, b) { return (a.d + a.t) < (b.d + b.t) ? -1 : 1; }).some(function (a) { if ((a.p || []).indexOf(x.id) >= 0) { d = a.d; return true; } return false; });
      if (!d && x.m === 't' && x.dt && ds.indexOf(x.dt) >= 0) d = x.dt;
      map[x.id] = d;
    });
    return map;
  }
  function lzSum(e) {
    var p = lzPh(e), T = total(e), Uu = usd(e), dn = dd(e.mulai, today()) + 1, n = days(e), sb = srcBal(e), pre = p === 'pre' || p === 'up', h;
    var c3 = pre ? [[L('Rencana', 'Plan'), rp(T), ''], [L('Per hari', 'Per day'), '~' + jt(T / n), ''], [L('Dana', 'Funds'), sb == null ? L('Bulanan', 'Monthly') : sb >= T ? L('Cukup', 'Enough') : L('Kurang ', 'Short ') + jt(T - sb), sb != null && sb < T ? 'bad' : '']]
      : [[L('Rencana', 'Plan'), rp(T), ''], [L('Terpakai', 'Used'), rp(Uu), Uu > T ? 'bad' : ''], [Uu > T ? L('Lebih', 'Over') : L('Sisa', 'Left'), rp(Math.abs(T - Uu)), Uu > T ? 'bad' : 'ok']];
    h = '<div class="lz-sum"><div class="lz-top">' + lzChip(e) + '<span class="lz-av">' + avs(e) + '</span></div><div class="lz-nm">' + esc(e.nama || L('Event baru', 'New event')) + '</div><div class="lz-ds">' + dateRange(e) + (e.lokasi ? ' · ' + esc(e.lokasi) : '') + ' · ' + n + L(' hari', ' days') + '</div>' +
      '<div class="lz-3">' + c3.map(function (c) { return '<div class="' + c[2] + '"><small>' + c[0] + '</small><b>' + c[1] + '</b></div>'; }).join('') + '</div>';
    if (!pre) h += '<div class="lz-bar"><i style="width:' + Math.min(100, T ? Uu / T * 100 : 0) + '%"' + (Uu > T ? ' class="ov"' : '') + '></i>' + (p === 'run' ? '<em style="left:' + Math.min(100, dn / n * 100) + '%"></em>' : '') + '</div>';
    if (p === 'run') { var pj = dn > 0 ? Uu / dn * n : 0; h += '<div class="lz-ln"><span>' + L('Hari ke-', 'Day ') + dn + '/' + n + '</span><span>' + L('Proyeksi akhir ≈ ', 'Projected ≈ ') + '<b>' + jt(pj) + '</b>' + (pj > T ? ' <i class="bad">+' + jt(pj - T) + '</i>' : '') + '</span></div>'; }
    else if (p === 'close' || p === 'final') h += '<div class="lz-ln"><span>' + (Uu > T ? L('Melebihi rencana ', 'Over plan by ') + jt(Uu - T) : L('Di bawah rencana ', 'Under plan by ') + jt(T - Uu)) + '</span><span>' + Math.round(T ? Uu / T * 100 : 0) + '%</span></div>';
    else h += '<div class="lz-ln"><span>' + L('Pratinjau: dibuat dari rencana', 'Preview: built from the plan') + '</span><span>' + L('Realisasi terisi saat event berjalan', 'Actuals fill in as it runs') + '</span></div>';
    return h + '</div>';
  }
  function lzAtt(e) {
    var p = lzPh(e), pre = p === 'pre' || p === 'up', out = [], dm = lzDayOf(e), tx = txs(e);
    if (p === 'final') return '';
    if (pre) {
      var nol = (e.pos || []).filter(function (x) { return !dm[x.id]; }).length, noag = (e.ag || []).filter(function (a) { return !(a.p || []).length; }).length;
      if (!(e.ag || []).length) out.push([I.cal, L('Belum ada agenda', 'No agenda yet'), L('Itinerary akan kosong', 'The itinerary stays empty')]);
      if (nol) out.push([I.warn, nol + L(' pos belum terhubung ke agenda', ' lines not linked to an agenda'), L('Akan masuk blok "Belum terjadwal"', 'Goes under "Unscheduled"')]);
      if (noag) out.push([I.list, noag + L(' agenda tanpa biaya', ' agenda items without a cost'), L('Tidak apa-apa bila memang gratis', 'Fine if free')]);
      if (!(e.cl || []).length) out.push([I.list, L('Checklist masih kosong', 'Checklist is empty'), L('Tambah persiapan agar tidak terlewat', 'Add prep items')]);
      var fq = fund(e); if (fq && fq.gap > 0) out.push([I.piggy, L('Dana event belum cukup, kurang ', 'Event funds short by ') + jt(fq.gap), srcLab(e)]);
    } else {
      (e.pos || []).forEach(function (x) { var s = pst(e, x); if (x.m !== 't' && (s[0] === 'l' || s[0] === 'w')) out.push([I.warn, x.n + ' · ' + Math.round(used(e, x.id) / (pagu(x) || 1) * 100) + '%', s[0] === 'l' ? L('Melewati pagu ', 'Over budget by ') + jt(used(e, x.id) - pagu(x)) : L('Hampir habis, sisa ', 'Nearly used, left ') + jt(pagu(x) - used(e, x.id))]); });
      var un = tx.filter(function (x) { return x._ep === '_'; }); if (un.length) out.push([I.chart, un.length + L(' transaksi di luar rencana', ' off-plan transactions'), jt(sum(un, function (x) { return +x.Jumlah; })) + L(' · atur pos atau biarkan', ' · assign a line or leave')]);
      var late = (e.cl || []).filter(function (c) { return !c.ok && c.d < today(); }); if (late.length) out.push([I.list, late.length + L(' checklist terlewat', ' checklist items late'), late.map(function (c) { return c.n; }).join(', ')]);
    }
    if (!out.length) return '';
    return '<div class="lz-att"><h3>' + L('Perlu perhatian', 'Needs attention') + '<b>' + out.length + '</b></h3>' + out.map(function (o) { return '<div class="lz-ar"><i>' + o[0] + '</i><div><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></div></div>'; }).join('') + '</div>';
  }
  function lzIti(e) {
    var p = lzPh(e), pre = p === 'pre' || p === 'up', dm = lzDayOf(e), tx = txs(e), ds = [], i, h = '', locked = p === 'final', pgOf = function (id) { return (e.pos || []).filter(function (x) { return x.id === id; })[0]; };
    for (i = 0; i < days(e); i++) ds.push(add(e.mulai, i));
    var planDay = function (d) { return sum((e.pos || []).filter(function (x) { return dm[x.id] === d; }), pagu); };
    h += '<div class="lz-h"><h3>' + L('Itinerary & biaya', 'Itinerary & costs') + '</h3><span>' + (pre ? L('rencana', 'plan') : L('rencana · dicatat', 'plan · recorded')) + '</span></div>';
    var before = tx.filter(function (x) { return x.Waktu.substr(0, 10) < e.mulai; });
    if (!pre && before.length) h += '<div class="lz-day"><div class="lz-dh"><b>' + L('Sebelum hari H', 'Before the event') + '</b><span>' + jt(sum(before, function (x) { return +x.Jumlah; })) + '</span></div>' + before.map(function (x) { return lzTx(e, x); }).join('') + '</div>';
    ds.forEach(function (d, k) {
      var ag = (e.ag || []).filter(function (a) { return a.d === d; }).sort(function (a, b) { return a.t < b.t ? -1 : 1; }), tt = tx.filter(function (x) { return x.Waktu.substr(0, 10) === d; }), isT = d === today() && p === 'run', note = (e.jn || {})[d] || '';
      h += '<div class="lz-day' + (isT ? ' now' : '') + (!pre && d < today() ? ' past' : '') + '"><div class="lz-dh"><b>' + L('Hari ', 'Day ') + (k + 1) + ' · ' + fdy(d) + (isT ? ' <span class="a5tag g">' + L('HARI INI', 'TODAY') + '</span>' : '') + '</b><span>' + (planDay(d) ? jt(planDay(d)) : '') + (!pre && tt.length ? ' · <em>' + jt(sum(tt, function (x) { return +x.Jumlah; })) + '</em>' : '') + '</span></div>';
      if (!ag.length && !tt.length && !planDay(d)) h += '<div class="lz-em">' + L('Belum ada kegiatan', 'Nothing scheduled') + '</div>';
      h += ag.map(function (a) {
        var ps = (a.p || []).map(pgOf).filter(Boolean);
        return '<div class="lz-ag"><span class="tm">' + esc(a.t) + '</span><i class="dt"></i><div><b>' + esc(a.n) + '</b>' + (a.l ? '<small>' + I.pin + ' ' + esc(a.l) + '</small>' : '') + (ps.length ? '<div class="lz-ps">' + ps.map(function (x) { return '<span style="--c:' + pc(x.g)[0] + '">' + esc(x.n) + ' <b>' + jt(pagu(x)) + '</b></span>'; }).join('') + '</div>' : '') + '</div></div>';
      }).join('');
      (e.pos || []).filter(function (x) { return x.m === 't' && x.dt === d && !ag.some(function (a) { return (a.p || []).indexOf(x.id) >= 0; }); }).forEach(function (x) { h += '<div class="lz-ag"><span class="tm">' + I.cal.replace('<svg', '<svg width="14" height="14"') + '</span><i class="dt"></i><div><b>' + esc(x.n) + '</b><small>' + L('Jatuh tempo bayar', 'Payment due') + '</small><div class="lz-ps"><span style="--c:' + pc(x.g)[0] + '">' + esc(x.g) + ' <b>' + jt(pagu(x)) + '</b></span></div></div></div>'; });
      if (!pre && tt.length) h += '<div class="lz-rec"><small>' + L('DICATAT', 'RECORDED') + '</small>' + tt.map(function (x) { return lzTx(e, x); }).join('') + '</div>';
      if (p === 'run' || p === 'close' || p === 'final') h += '<div class="lz-jn"><small>' + L('CATATAN HARI', 'DAY NOTE') + '</small>' + (locked ? '<p>' + (note ? esc(note) : '<i>' + L('Tidak ada catatan', 'No note') + '</i>') + '</p>' : '<textarea rows="2" class="lz-jt" data-d="' + d + '" data-v="' + esc(e.id) + '" placeholder="' + L('mis. hujan sore, rencana snorkeling digeser', 'e.g. rain, snorkeling moved') + '">' + esc(note) + '</textarea>') + '</div>';
      h += '</div>';
    });
    var un = (e.pos || []).filter(function (x) { return !dm[x.id]; });
    if (un.length) h += '<div class="lz-day"><div class="lz-dh"><b>' + L('Belum terjadwal / sepanjang event', 'Unscheduled / whole event') + '</b><span>' + jt(sum(un, pagu)) + '</span></div><div class="lz-ps pad">' + un.map(function (x) { return '<span style="--c:' + pc(x.g)[0] + '">' + esc(x.n) + ' <b>' + jt(pagu(x)) + '</b></span>'; }).join('') + '</div></div>';
    return h;
  }
  function lzTx(e, x) {
    var p = (e.pos || []).filter(function (q) { return q.id === x._ep; })[0];
    return '<button class="lz-tx" data-e5="txp" data-v="' + esc(e.id) + '" data-n="' + esc(x.ID) + '"><span><b>' + esc(x.Barang || x.Toko || x.SubKategori || '-') + '</b><small>' + (p ? esc(p.n) : '<em class="off">' + L('DI LUAR RENCANA', 'OFF-PLAN') + '</em>') + ' · ' + esc(x.PemilikDompet || x.DicatatOleh || '') + ' · ' + esc(x.Waktu.substr(11, 5)) + '</small></span><span class="am">' + rp(+x.Jumlah) + '</span></button>';
  }
  function lzPos(e) {
    var p = lzPh(e), pre = p === 'pre' || p === 'up', gs = [], un = used(e, '_'), n0 = txs(e).filter(function (x) { return x._ep === '_'; }).length;
    (e.pos || []).forEach(function (x) { if (gs.indexOf(x.g) < 0) gs.push(x.g); });
    var h = '<div class="lz-h"><h3>' + L('Per pos', 'Per line') + '</h3><span>' + (pre ? L('pagu', 'budget') : L('pagu · realisasi', 'budget · actual')) + '</span></div><div class="lz-card">';
    h += gs.map(function (g) {
      var gl = e.pos.filter(function (x) { return x.g === g; });
      return '<div class="lz-gh"><b>' + esc(g) + '</b><span>' + (pre ? jt(sum(gl, pagu)) : jt(sum(gl, function (x) { return used(e, x.id); })) + ' / ' + jt(sum(gl, pagu))) + '</span></div>' + gl.map(function (x) {
        var u = used(e, x.id), gp = pagu(x), r = gp ? u / gp : 0, c = pc(x.g)[0], s = pst(e, x);
        return '<div class="lz-pr"><div class="r1"><span>' + esc(x.n) + (pre ? '' : ' <i class="a5tag ' + s[0] + '">' + s[1] + '</i>') + '</span><b>' + (pre ? rp(gp) : rp(u) + ' <small>/ ' + jt(gp) + '</small>') + '</b></div>' + (pre ? '' : '<div class="bar"><i style="width:' + Math.min(100, r * 100) + '%;background:' + (r > 1 ? '#c0533b' : c) + '"></i></div>') + '</div>';
      }).join('');
    }).join('');
    if (!pre) h += '<div class="lz-gh off"><b>' + L('Di luar rencana', 'Off-plan') + '</b><span>' + (un ? jt(un) + ' · ' + n0 + ' trx' : '—') + '</span></div>' + (un ? '<div class="lz-pr"><div class="r1"><span>' + L('Transaksi tanpa pos', 'Transactions without a line') + '</span><b>' + rp(un) + '</b></div><small class="lz-hint">' + L('Ketuk transaksinya di daftar bawah untuk memilih pos, atau biarkan sebagai di luar rencana.', 'Tap them below to assign a line, or leave off-plan.') + '</small></div>' : '<div class="lz-em">' + L('Belum ada', 'None') + '</div>');
    return h + '</div>';
  }
  function lzWho(e) {
    var tx = txs(e), by = {}, Uu = usd(e), w = whoOf(e);
    tx.forEach(function (x) { var o = x.PemilikDompet || x.DicatatOleh || e.own; by[o] = by[o] || {a: 0, n: 0}; by[o].a += +x.Jumlah; by[o].n++; });
    w.forEach(function (o) { by[o] = by[o] || {a: 0, n: 0}; });
    var h = '<div class="lz-h"><h3>' + L('Per orang', 'Per person') + '</h3><span>' + L('siapa membayar', 'who paid') + '</span></div><div class="lz-card">' + w.map(function (o) { return '<div class="lz-pp">' + avOf(o) + '<div><b>' + esc(o) + '</b><small>' + by[o].n + L(' transaksi', ' transactions') + '</small></div><div class="am"><b>' + rp(by[o].a) + '</b><small>' + Math.round(Uu ? by[o].a / Uu * 100 : 0) + '%</small></div></div>'; }).join('');
    if (w.length === 2 && Uu) { var half = Uu / 2, hi = by[w[0]].a >= by[w[1]].a ? w[0] : w[1], lo = hi === w[0] ? w[1] : w[0], df = Math.round(by[hi].a - half); if (df > 1000) h += '<div class="lz-bal">' + I.piggy + '<div><b>' + esc(hi) + L(' menalangi lebih ', ' covered ') + rp(df) + '</b><small>' + L('Agar seimbang (dibagi dua), ', 'To split evenly, ') + esc(lo) + L(' transfer ke ', ' sends ') + esc(hi) + '</small></div></div>'; else h += '<div class="lz-bal ok">' + I.ok + '<div><b>' + L('Pembayaran seimbang', 'Evenly paid') + '</b></div></div>'; }
    return h + '</div>';
  }
  function lzFund(e) {
    var sb = srcBal(e), T = total(e), Uu = usd(e), p = lzPh(e), pre = p === 'pre' || p === 'up';
    return '<div class="lz-h"><h3>' + L('Sumber dana & dampak', 'Funds & impact') + '</h3></div><div class="lz-card"><div class="b5kv"><span>' + L('Sumber dana', 'Funds') + '</span><b>' + esc(srcLab(e)) + '</b></div>' + (sb != null ? '<div class="b5kv"><span>' + L('Saldo sumber', 'Source balance') + '</span><b>' + rp(sb) + '</b></div><div class="b5kv"><span>' + (pre ? L('Terhadap rencana', 'Versus plan') : L('Terhadap sisa rencana', 'Versus remaining')) + '</span><b class="' + (sb < Math.max(0, T - Uu) ? 'bad' : 'ok') + '">' + (sb >= Math.max(0, T - Uu) ? L('Cukup', 'Enough') : L('Kurang ', 'Short ') + rp(Math.max(0, T - Uu) - sb)) + '</b></div>' : '<div class="b5kv"><span>' + L('Arus kas', 'Cash flow') + '</span><b>' + L('Mengurangi uang bulanan', 'Reduces monthly money') + '</b></div>') + '<div class="b5kv"><span>' + L('Budget bulanan', 'Monthly budget') + '</span><b>' + L('Tidak terhitung (di-tag event)', 'Not counted (event-tagged)') + '</b></div></div>';
  }
  function lzCl(e) {
    var c = e.cl || []; if (!c.length) return '<div class="lz-h"><h3>Checklist</h3></div><div class="lz-card"><div class="lz-em">' + L('Belum ada persiapan', 'No prep items') + '</div></div>';
    return '<div class="lz-h"><h3>Checklist</h3><span>' + c.filter(function (x) { return x.ok; }).length + '/' + c.length + '</span></div><div class="lz-card">' + c.map(function (x) { var late = !x.ok && x.d < today(); return '<div class="lz-cl' + (x.ok ? ' ok' : '') + '"><i>' + (x.ok ? I.ok : '') + '</i><div><b>' + esc(x.n) + '</b><small>' + fd(x.d) + (x.pic ? ' · ' + esc(x.pic) : '') + (late ? ' · <em class="bad">' + L('terlewat', 'late') + '</em>' : '') + '</small></div></div>'; }).join('') + '</div>';
  }
  function lzChecks(e) {
    var tx = txs(e), xps = (e.ag || []).filter(function (a) { return a.xp; }), un = tx.filter(function (x) { return !x._ag; }), bad = (e.pos || []).filter(function (x) { var g = pagu(x), u = used(e, x.id); return x.m !== 't' && g && (u > g * 1.1 || u < g * 0.5); }), cl = (e.cl || []).filter(function (c) { return !c.ok; }), tg = (e.pos || []).filter(function (x) { return x.m === 't' && used(e, x.id) < pagu(x); }), bf = tx.filter(function (x) { return x.Waktu.substr(0, 10) < e.mulai; });
    return [
      {k: 'off', bad: un.length, t: un.length ? un.length + L(' transaksi tanpa agenda · ', ' transactions without agenda · ') + jt(sum(un, function (x) { return +x.Jumlah; })) : L('Semua transaksi punya agenda', 'Every transaction has an agenda'), s: un.length ? L('Buka tab Agenda › Rapikan untuk memilihkan agenda.', 'Assign agendas in Agenda › Tidy up.') : ''},
      {k: 'xp', bad: xps.length, t: xps.length ? xps.length + L(' agenda di luar rencana perlu dirapikan', ' off-plan agendas to tidy') : L('Tidak ada agenda di luar rencana', 'No off-plan agendas'), s: xps.length ? xps.map(function (a) { return a.n; }).join(', ') : ''},
      {k: 'gap', bad: bad.length, t: bad.length ? L('Selisih besar: ', 'Big variance: ') + bad.map(function (x) { return x.n + ' (' + Math.round(used(e, x.id) / pagu(x) * 100) + '%)'; }).join(', ') : L('Tidak ada pos yang selisihnya besar', 'No large variances'), s: bad.length ? L('Lewat 10% atau terpakai kurang dari 50%. Pastikan memang benar.', 'Over 10% or under 50% used. Make sure that is right.') : ''},
      {k: 'tg', bad: tg.length, t: tg.length ? tg.length + L(' tagihan belum lunas: ', ' bills not fully paid: ') + tg.map(function (x) { return x.n; }).join(', ') : L('Semua tagihan terjadwal lunas', 'All scheduled bills paid'), s: ''},
      {k: 'cl', bad: cl.length, t: cl.length ? cl.length + L(' checklist belum selesai', ' checklist items open') : L('Checklist selesai', 'Checklist complete'), s: cl.map(function (c) { return c.n; }).join(', ')},
      {k: 'bf', bad: 0, info: bf.length, t: bf.length ? bf.length + L(' transaksi sebelum hari H ikut dihitung (', ' pre-event transactions counted (') + jt(sum(bf, function (x) { return +x.Jumlah; })) + ')' : L('Tidak ada transaksi sebelum hari H', 'No pre-event transactions'), s: ''}
    ];
  }
  function lzFinal(e) {
    var p = lzPh(e); if (p !== 'close' && p !== 'final') return '';
    var ck = lzChecks(e), cx = e.cx || {}, mine = e.own === me(), open = ck.filter(function (c) { return c.bad && !cx[c.k]; }).length, fin = p === 'final';
    var h = '<div class="lz-h"><h3>' + L('Cek silang', 'Cross-check') + '</h3><span>' + (fin ? L('selesai', 'done') : open ? open + L(' belum dicek', ' to check') : L('siap difinalisasi', 'ready')) + '</span></div><div class="lz-card">' + ck.map(function (c) {
      var ok = !c.bad || cx[c.k];
      return '<div class="lz-ck ' + (ok ? 'ok' : 'bad') + '"><i>' + (ok ? I.ok : I.warn) + '</i><div><b>' + esc(c.t) + '</b>' + (c.s ? '<small>' + esc(c.s) + '</small>' : '') + '</div>' + (c.bad && !fin && mine ? '<button data-e5="cxk" data-v="' + esc(e.id) + '" data-k="' + c.k + '">' + (cx[c.k] ? L('Batal', 'Undo') : L('Sudah dicek', 'Checked')) + '</button>' : '') + '</div>';
    }).join('') + (fin ? '<div class="lz-hint">' + L('Dicek dan dikunci oleh ', 'Checked and locked by ') + esc((e.fin || {}).oleh || e.own) + (e.fin ? ' · ' + fd(e.fin.tgl) : '') + '</div>' : '') + '</div>';
    var rh = report(e.id), i = rh.indexOf('<div class="a5c a5sec b5sec"><h3>Review'); if (i >= 0) h += '<div class="lz-rv">' + rh.slice(i, rh.length - 6) + '</div>';
    return h;
  }
  /* ===================== v5.3.4: laporan versi HP (kartu ringkasan, agenda berkartu, review, pengesahan) ===================== */
  function fotosOf(id) { try { return (X.rc.list('tampilan') || []).filter(function (x) { return x.jenis === 'foto5' && x.ev === id && x.img; }).slice(0, 6); } catch (x) { return []; } }
  function sigOf(n) { try { var r = (X.rc.list('tampilan') || []).filter(function (x) { return x.jenis === 'ttd' && x.nama === n && x.img; })[0]; return r ? r.img : ''; } catch (x) { return ''; } }
  var AGS = null, LK = null;
  function stR(r, big) { var h = '', i; for (i = 1; i <= 5; i++) h += '<i class="' + (i <= Math.round(r) ? 'on' : '') + '">' + I.star + '</i>'; return '<span class="lz-st' + (big ? ' big' : '') + '">' + h + '</span>'; }
  function lzNotes(e, d) {
    var out = [], soon = add(d.asof, 7), pre = d.pre, cl = (e.cl || []).filter(function (c) { return !c.ok && c.d; });
    if (e.awal) out.push(['warn', L('Diakhiri lebih awal: rencana selesai ', 'Ended early: planned end ') + fd(e.awal.r) + L(', diakhiri ', ', ended ') + fd(e.awal.tgl) + ' · ' + (e.awal.tt || []).length + L(' agenda tidak terlaksana', ' agenda not done')]);
    cl.filter(function (c) { return c.d < d.asof; }).forEach(function (c) { out.push(['bad', L('Terlambat: ', 'Overdue: ') + c.n + ' (' + fd(c.d) + ')']); });
    cl.filter(function (c) { return c.d >= d.asof && c.d <= soon; }).forEach(function (c) { out.push(['warn', L('Mendekati tenggat: ', 'Due soon: ') + c.n + ' (' + fd(c.d) + ')']); });
    if (d.off) out.push(['bad', d.off + L(' transaksi di luar rencana · ', ' off-plan transactions · ') + rp(d.offAmt)]);
    d.cats.forEach(function (k) { if (!k.off && !pre && k.plan && k.act > k.plan) out.push(['bad', k.g + L(' melebihi pagu ', ' over budget ') + rp(k.act - k.plan)]); });
    if (d.ph === 'run') out.push([d.proj > d.T ? 'bad' : 'ok', L('Proyeksi akhir ≈ ', 'Projected ≈ ') + rp(d.proj) + (d.proj > d.T ? L(' (melebihi pagu)', ' (over budget)') : L(' (masih di bawah pagu)', ' (within budget)'))]);
    var fg = d.fn; if (fg && fg.gap > 0 && d.ph !== 'final' && d.ph !== 'close') out.push(['bad', L('Dana ', 'Funds ') + (d.src || '') + L(' kurang ', ' short ') + rp(fg.gap) + L(' untuk sisa kebutuhan', ' for remaining needs')]);
    if (d.bal) out.push(['ok', d.bal]);
    if (d.cl.length) out.push(['mut', L('Checklist ', 'Checklist ') + d.cl.filter(function (c) { return c.ok; }).length + '/' + d.cl.length + L(' selesai', ' done')]);
    if (!out.length) out.push(['ok', L('Tidak ada peringatan', 'No warnings')]);
    return out;
  }
  function lzHead(e) { return '<div class="lz-sum lz-hd"><div class="lz-top">' + lzChip(e) + '<span class="lz-av">' + avs(e) + '</span></div><div class="lz-nm">' + esc(e.nama || L('Event baru', 'New event')) + '</div><div class="lz-ds">' + dateRange(e) + ' · ' + days(e) + L(' hari', ' days') + '</div></div>'; }
  function lzCards(e, d, no1) {
    var U = d.pre ? 0 : d.Uu, pct = d.T ? U / d.T : 0, locked = lzPh(e) === 'final' && e.batal, nAg = (e.ag || []).length, lk = e.lnk || [];
    var c1 = '<div class="lz-c"><h4>' + L('INFORMASI EVENT', 'EVENT INFO') + '</h4>' + [[L('Pemilik', 'Owner'), esc(e.own) + (e.shared ? L(' · bersama', ' · shared') : L(' · pribadi', ' · personal'))], [L('Peserta', 'People'), esc(d.who.join(', '))], [L('Sumber dana', 'Funds'), esc(d.src || L('Uang bulanan', 'Monthly money'))], [L('Kegiatan', 'Activities'), nAg + L(' agenda · ', ' items · ') + d.n + L(' hari', ' days')], [L('Lokasi', 'Place'), esc(d.lokasi || '—')], [L('Jenis', 'Type'), esc(d.jenis || '—') + (d.tag ? ' · ' + esc(d.tag) : '')]].map(function (r) { return '<div class="lz-kv"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') +
      '<div class="lz-lks">' + lk.map(function (l, i) { return '<button class="lz-lk" data-e5="lnko" data-v="' + esc(e.id) + '" data-n="' + i + '"><i>' + I.link + '</i><span><b>' + esc(l.l) + '</b><small>' + (l.k === 'dok' ? L('Dokumentasi', 'Documentation') : L('Folder', 'Folder')) + '</small></span></button>'; }).join('') + (locked ? '' : '<button class="lz-add" data-e5="lnka" data-v="' + esc(e.id) + '">+ ' + L('Tautan folder / dokumentasi', 'Folder / documentation link') + '</button>') + '</div></div>';
    var bl = U > d.T ? [L('Lebih', 'Over'), rp(U - d.T), 'bad'] : [L('Sisa', 'Left'), rp(d.T - U), 'ok'];
    var c2 = '<div class="lz-c"><h4>' + L('REALISASI vs PAGU', 'ACTUAL vs BUDGET') + '</h4><div class="lz-pc"><b class="' + (pct > 1 ? 'bad' : '') + '">' + Math.round(pct * 100) + '%</b><small>' + L('terpakai', 'used') + '</small></div><div class="lz-kv"><span>' + L('Realisasi', 'Actual') + '</span><b>' + rp(U) + '</b></div><div class="lz-kv"><span>' + L('Pagu', 'Budget') + '</span><b>' + rp(d.T) + '</b></div><div class="lz-kv"><span>' + bl[0] + '</span><b class="' + bl[2] + '">' + rp(bl[1] === rp(U - d.T) ? U - d.T : d.T - U) + '</b></div><div class="lz-pb"><i style="width:' + Math.min(100, pct * 100) + '%"' + (pct > 1 ? ' class="ov"' : '') + '></i>' + (d.ph === 'run' ? '<em style="left:' + Math.min(100, d.dn / d.n * 100) + '%"></em>' : '') + '</div><small class="lz-mu">' + (d.ph === 'run' ? L('Hari ke-', 'Day ') + d.dn + '/' + d.n : d.pre ? L('Belum ada pengeluaran', 'No spending yet') : d.ph === 'up' || d.ph === 'pre' ? L('Rencana · sudah ada pengeluaran', 'Plan · spending started') : L('Event selesai', 'Event finished')) + '</small></div>';
    var c3 = '<div class="lz-c"><h4>' + L('PER KATEGORI', 'BY CATEGORY') + '</h4>' + d.cats.map(function (k) {
      if (k.off) return '<div class="lz-ct off"><span><i style="background:' + k.c + '"></i>' + esc(k.g) + '</span><b>+' + jt(k.act) + '</b></div>';
      var p = k.plan ? (d.pre ? 0 : k.act / k.plan) : 0; return '<div class="lz-ct"><span><i style="background:' + k.c + '"></i>' + esc(k.g) + '</span><em><u style="width:' + Math.min(100, p * 100) + '%;background:' + (p > 1 ? '#c0533b' : k.c) + '"></u></em><b class="' + (p > 1 ? 'bad' : '') + '">' + Math.round(p * 100) + '%</b><small>' + jt(d.pre ? 0 : k.act) + ' / ' + jt(k.plan) + '</small></div>'; }).join('') + '</div>';
    var c4 = '<div class="lz-c"><h4>' + L('INFO TAMBAHAN', 'NOTES & ALERTS') + '</h4>' + lzNotes(e, d).map(function (n) { return '<div class="lz-nt ' + n[0] + '"><i></i><span>' + esc(n[1]) + '</span></div>'; }).join('') + '</div>';
    return '<div class="lz-cs" id="lzcs">' + (no1 ? '' : c1) + c2 + c3 + c4 + '</div><div class="lz-dots" id="lzdots"><i class="on"></i><i></i><i></i>' + (no1 ? '' : '<i></i>') + '</div>';
  }
  function lzDays(e, d) {
    var p = lzPh(e), pre = d.pre, locked = p === 'final', ids = {}, h = '', eid = esc(e.id);
    (e.ag || []).forEach(function (a) { if (a.id) ids[a.id] = 1; });
    var clBtn = function (c, i) { var late = !c.ok && c.d < d.asof; return '<div class="lz-cw">' + (function () { return '<button class="lz-ci' + (c.ok ? ' ok' : '') + (late ? ' late' : '') + '" data-e5="clt" data-v="' + eid + '" data-n="' + i + '"><i>' + (c.ok ? I.ok : '') + '</i><span>' + esc(c.n) + '<small>' + (c.ok ? L('selesai', 'done') : (late ? L('terlambat ', 'overdue ') : L('tenggat ', 'due ')) + fd(c.d)) + (c.pic && e.shared ? ' · ' + esc(c.pic) : '') + '</small></span></button>'; })() + (locked ? '' : '<button class="lz-ced" data-e5="hcke" data-v="' + eid + '" data-n="' + i + '" aria-label="' + L('Ubah', 'Edit') + '">' + P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>') + '</button>') + '</div>'; };
    var loose = function (f) { var o = []; (e.cl || []).forEach(function (c, i) { if ((!c.ak || !ids[c.ak]) && f(c)) o.push(clBtn(c, i)); }); return o.join(''); };
    h += '<div class="lz-h"><h3>' + L('Rincian agenda', 'Agenda detail') + '</h3><span>' + L('ketuk agenda untuk review', 'tap an agenda to review') + '</span></div>';
    var pre0 = loose(function (c) { return !c.d || c.d < e.mulai; });
    if (pre0 || (!pre && d.before.length)) h += '<div class="lz-day"><div class="lz-dh"><b>' + L('Persiapan sebelum hari H', 'Before the event') + '</b></div>' + (pre0 ? '<div class="lz-cls">' + pre0 + '</div>' : '') + (!pre && d.before.length ? d.before.map(function (x) { return lzTx(e, {ID: '', Barang: x.name, Toko: '', SubKategori: '', _ep: x.off ? '_' : (e.pos.filter(function (q) { return q.n === x.pos; })[0] || {}).id, PemilikDompet: x.who, Waktu: e.mulai + 'T00:00', Jumlah: x.amt}); }).join('') : '') + '</div>';
    d.days.forEach(function (dy) {
      var items = [], isT = dy.d === today() && p === 'run';
      dy.rows.forEach(function (r) { items.push({k: r.t || '99', r: r}); });
      if (!pre) dy.tx.forEach(function (x) { if (x.noag) items.push({k: x.t, x: x}); });
      items.sort(function (a, b) { return String(a.k).localeCompare(String(b.k)); });
      h += '<div class="lz-day' + (isT ? ' now' : '') + (!pre && dy.d < today() ? ' past' : '') + '"><div class="lz-dh"><b>' + L('Hari ', 'Day ') + dy.k + ' · ' + esc(dy.label) + (isT ? ' <span class="a5tag g">' + L('HARI INI', 'TODAY') + '</span>' : '') + '</b><span>' + (dy.plan ? jt(dy.plan) : '') + (!pre && dy.rec ? ' · <em>' + jt(dy.rec) + '</em>' : '') + '</span></div>';
      if (!items.length) h += '<div class="lz-em">' + L('Belum ada kegiatan', 'Nothing scheduled') + '</div>';
      items.forEach(function (it) {
        if (it.r) { var r = it.r, cls = [], done = 0; (e.cl || []).forEach(function (c, i) { if (r.id && c.ak === r.id) { cls.push(clBtn(c, i)); if (c.ok) done++; } });
          h += '<div class="lz-ac' + (ttOf(e, r.id) ? ' tt' : '') + '"><button class="hd" data-e5="agk" data-v="' + eid + '" data-n="' + esc(r.id) + '"><span class="tm">' + esc(r.t || '') + '</span><div class="bd"><b>' + esc(r.n) + '</b>' + (r.xp ? '<em class="off">' + L('DI LUAR RENCANA', 'OFF-PLAN') + '</em>' : '') + (ttOf(e, r.id) ? '<em class="off tt">' + L('TIDAK TERLAKSANA', 'NOT DONE') + '</em>' : '') + (r.l ? '<small>' + I.pin + ' ' + esc(r.l) + '</small>' : '') + (r.pos.length ? '<div class="lz-ps">' + r.pos.map(function (x) { return '<span style="--c:' + x.c + '">' + esc(x.n) + ' <b>' + jt(x.plan) + '</b></span>'; }).join('') + '</div>' : '') + '</div><div class="am">' + (pre ? (r.plan ? jt(r.plan) : '') : (r.xp ? '<b class="bad">' + jt(r.act) + '</b>' : r.pos.length ? '<b class="' + (r.plan && r.act > r.plan * 1.001 ? 'bad' : '') + '">' + jt(r.act) + '</b><small>/ ' + jt(r.plan) + '</small>' : '')) + '</div></button>' +
            '<div class="lz-mt">' + (cls.length ? '<span class="ck' + (done === cls.length ? ' ok' : '') + '">' + I.list + ' ' + done + '/' + cls.length + '</span>' : '') + (r.rv && r.rv.r ? stR(r.rv.r) : (!pre && dy.d <= d.asof ? '<span class="lz-nr">' + L('Beri review', 'Add review') + '</span>' : '')) + (r.rv && r.rv.c ? '<em>' + esc(r.rv.c) + '</em>' : '') + '</div>' + (cls.length ? '<div class="lz-cls">' + cls.join('') + '</div>' : '') + '</div>'; }
        else { var x = it.x; h += '<div class="lz-ac off"><button class="hd" data-e5="xrk" data-v="' + eid + '" data-n="' + esc(x.key) + '"><span class="tm">' + esc(x.t) + '</span><div class="bd"><b>' + esc(x.name) + '</b><small>' + L('oleh ', 'by ') + esc(x.who) + '</small><em class="off">' + L('TANPA AGENDA', 'NO AGENDA') + '</em></div><div class="am"><b class="bad">' + jt(x.amt) + '</b></div></button><div class="lz-mt">' + (x.rv && x.rv.r ? stR(x.rv.r) : '<span class="lz-nr">' + L('Beri review', 'Add review') + '</span>') + (x.rv && x.rv.c ? '<em>' + esc(x.rv.c) + '</em>' : '') + '</div></div>'; }
      });
      var lc = loose(function (c) { return c.d === dy.d; }); if (lc) h += '<div class="lz-cls gen"><small>' + L('PERSIAPAN HARI INI', 'TODAY\'S PREP') + '</small>' + lc + '</div>';
      var note = (e.jn || {})[dy.d] || '';
      if (p === 'run' || p === 'close' || p === 'final') h += '<div class="lz-jn"><small>' + L('CATATAN HARI', 'DAY NOTE') + '</small>' + (locked ? '<p>' + (note ? esc(note) : '<i>' + L('Tidak ada catatan', 'No note') + '</i>') + '</p>' : '<textarea rows="2" class="lz-jt" data-d="' + dy.d + '" data-v="' + eid + '" placeholder="' + L('mis. hujan sore, rencana snorkeling digeser', 'e.g. rain, plan moved') + '">' + esc(note) + '</textarea>') + '</div>';
      h += '</div>';
    });
    if (d.un.length) h += '<div class="lz-day"><div class="lz-dh"><b>' + L('Sepanjang event / belum terjadwal', 'Whole event / unscheduled') + '</b><span>' + jt(d.un.reduce(function (s, x) { return s + x.plan; }, 0)) + '</span></div><div class="lz-ps pad">' + d.un.map(function (x) { return '<span style="--c:' + x.c + '">' + esc(x.n) + ' <b>' + (pre ? jt(x.plan) : jt(x.act) + ' / ' + jt(x.plan)) + '</b></span>'; }).join('') + '</div></div>';
    var post = loose(function (c) { return c.d && c.d > (e.selesai || e.mulai); }); if (post) h += '<div class="lz-day"><div class="lz-dh"><b>' + L('Setelah event', 'After the event') + '</b></div><div class="lz-cls">' + post + '</div></div>';
    return h;
  }
  function lzRv(e, d) {
    var p = lzPh(e), can = p === 'run' || p === 'close' || p === 'final', rv = d.rv || {}, fo = fotosOf(e.id), locked = e.batal;
    var h = '<div class="lz-h"><h3>' + L('Review keseluruhan', 'Overall review') + '</h3><span>' + (rv.n ? L('rata-rata ', 'average ') + rv.r.toFixed(1).replace('.', ',') + L(' dari ', ' of ') + rv.n + L(' review agenda', ' agenda reviews') : '') + '</span></div><div class="lz-card lz-rvc">';
    h += '<div class="lz-avg">' + stR(rv.r || 0, true) + '<b>' + (rv.r ? rv.r.toFixed(1).replace('.', ',') : '—') + '</b><small>' + (rv.n ? L('otomatis dari bintang tiap agenda', 'automatic from agenda stars') : L('Isi bintang di tiap agenda, rata-ratanya muncul di sini', 'Rate each agenda; the average shows here')) + '</small></div>';
    h += '<textarea class="u5msg" id="e5rvc" rows="3" ' + (can && !locked ? '' : 'disabled ') + 'placeholder="' + (can ? L('Apa yang berhasil, apa yang perlu diubah?', 'What worked, what to change?') : L('Diisi setelah event berjalan', 'Filled in once the event runs')) + '">' + esc(rv.c || '') + '</textarea>';
    h += '<div class="lz-fh"><b>' + L('Foto', 'Photos') + '</b><small>' + fo.length + '/6</small></div><div class="lz-pg">' + fo.map(function (u) { return '<div class="lz-ph"><img src="' + esc(u.img) + '" alt="">' + (can ? '<button data-e5="fdel" data-v="' + eid2(e) + '" data-n="' + esc(u.id) + '">×</button>' : '') + '</div>'; }).join('') + (can && fo.length < 6 ? '<label class="lz-pa">+<small>' + L('Foto', 'Photo') + '</small><input type="file" accept="image/*" multiple hidden data-e5f="foto" data-v="' + eid2(e) + '"></label>' : '') + '</div>';
    h += '<div class="lz-hint">' + L('Maks. 6 foto kecil. Foto lainnya simpan di folder, lalu tambahkan sebagai tautan Dokumentasi di kartu Informasi.', 'Max 6 small photos. Keep the rest in a folder and add it as a Documentation link.') + '</div>';
    if (can && !locked) h += '<div class="b5bt"><span></span><button class="x-b1" data-e5="rvsave2" data-v="' + eid2(e) + '">' + L('Simpan review', 'Save review') + '</button></div>';
    return h + '</div>';
  }
  function eid2(e) { return esc(e.id); }
  function lzSig(e, d) {
    var ok2 = e.fin && e.fin.ok2, okc = e.fp || e.fin, own = okc ? sigOf(e.own) : '', par = e.shared ? partner(e.own) : '', ps = ok2 ? sigOf(ok2.oleh) : '', mineMissing = !sigOf(me());
    var box = function (lab, nm, img, dt, wait) { return '<div class="lz-sg"><small>' + lab + '</small><div class="im">' + (img ? '<img src="' + esc(img) + '" alt="">' : '<i>' + (wait ? L('menunggu tanda tangan', 'awaiting signature') : L('belum ada tanda tangan', 'no signature yet')) + '</i>') + '</div><b>' + esc(nm || '—') + '</b><small>' + (dt ? fd(dt) : '') + '</small></div>'; };
    var h = '<div class="lz-h"><h3>' + L('Pengesahan', 'Approval') + '</h3><span>' + L('tercetak di PDF', 'printed on the PDF') + '</span></div><div class="lz-card"><div class="lz-sgs">' + box(L('Dibuat & diketahui oleh', 'Prepared & acknowledged by'), e.own, own, okc && okc.tgl, false) + (e.shared ? box(L('Disetujui oleh', 'Approved by'), ok2 ? ok2.oleh : par, ps, ok2 && ok2.tgl, !ok2 && !!e.fp) : '') + '</div>';
    if (mineMissing) h += '<button class="lz-add" data-e5="sgset">' + L('Atur tanda tangan saya di Pengaturan', 'Set my signature in Settings') + '</button>'; else h += '<div class="lz-hint">' + L('Tanda tangan diambil dari Pengaturan › Tanda tangan saya. Tanda tangan muncul saat finalisasi diajukan (pembuat) dan setelah ' + (par || 'pasangan') + ' menandatangani.', 'Signatures come from Settings › My signature.') + '</div>';
    return h + '</div>';
  }
  function agSheet() {
    var e = get(AGS.eid); if (!e) return ''; var A = AGS, ro = !!(e.batal || e.fp || e.fin), d = pdfData(e), a = null, row = null, tx = null, h;
    if (A.k === 'ag') { a = (e.ag || []).filter(function (x) { return x.id === A.id; })[0]; d.days.forEach(function (dy) { dy.rows.forEach(function (r) { if (r.id === A.id) row = r; }); }); }
    else d.days.forEach(function (dy) { dy.tx.forEach(function (x) { if (x.key === A.key) tx = x; }); });
    var eid = esc(e.id), nm = a ? a.n : tx ? tx.name : '', sub = a ? fdy(a.d) + ' · ' + a.t + (a.l ? ' · ' + a.l : '') : tx ? tx.t + ' · ' + L('oleh ', 'by ') + tx.who : '';
    h = '<h3>' + esc(nm) + '</h3><div class="m-sub">' + esc(sub) + '</div>';
    if (row && row.pos.length) h += '<div class="lz-sh"><b>' + L('Biaya', 'Costs') + '</b>' + row.pos.map(function (x) { var r = x.plan ? x.act / x.plan : 0; return '<div class="lz-pr"><div class="r1"><span><i class="dtc" style="background:' + x.c + '"></i>' + esc(x.n) + '</span><b>' + (d.pre ? rp(x.plan) : rp(x.act) + ' <small>/ ' + jt(x.plan) + '</small>') + '</b></div>' + (d.pre ? '' : '<div class="bar"><i style="width:' + Math.min(100, r * 100) + '%;background:' + (r > 1 ? '#c0533b' : x.c) + '"></i></div>') + '</div>'; }).join('') + '</div>'; 
    if (tx) h += '<div class="lz-sh"><div class="lz-pr"><div class="r1"><span><em class="off">' + L('DI LUAR RENCANA', 'OFF-PLAN') + '</em></span><b>' + rp(tx.amt) + '</b></div></div></div>';
    if (a) { var idx = []; (e.cl || []).forEach(function (c, i) { if (c.ak === a.id) idx.push(i); });
      h += '<div class="lz-sh"><b>' + L('Checklist persiapan', 'Preparation') + '</b>' + (idx.length ? idx.map(function (i) { var c = e.cl[i]; return '<button class="lz-ci' + (c.ok ? ' ok' : '') + '" data-e5="agclt" data-v="' + eid + '" data-n="' + i + '"><i>' + (c.ok ? I.ok : '') + '</i><span>' + esc(c.n) + '<small>' + (c.ok ? L('selesai', 'done') : L('tenggat ', 'due ') + fd(c.d)) + (c.pic && e.shared ? ' · ' + esc(c.pic) : '') + '</small></span></button>'; }).join('') : '<div class="lz-em">' + L('Belum ada. Tambahkan persiapan untuk agenda ini.', 'None yet.') + '</div>') +
        (ro ? '' : '<div class="lz-add2"><input id="e5agcn" placeholder="' + L('mis. Cetak tiket', 'e.g. Print tickets') + '"><button class="x-b2" data-e5="agcl">' + L('Tambah', 'Add') + '</button></div>') + '</div>'; }
    h += '<div class="lz-sh"><b>Review</b><div class="e5stars">' + [1, 2, 3, 4, 5].map(function (i) { return '<button data-e5="agstar" data-n="' + i + '" class="' + (i <= A.r ? 'on' : '') + '">' + I.star + '</button>'; }).join('') + '</div><textarea class="u5msg" id="e5agk" rows="3" ' + (ro ? 'disabled ' : '') + 'placeholder="' + L('Keterangan: apa yang terjadi, kesan, catatan…', 'Notes: what happened, impressions…') + '">' + esc(A.c || '') + '</textarea></div>';
    return h + Z.foot('<button class="x-b2" data-e5="close">' + L('Tutup', 'Close') + '</button>', ro ? '<span></span>' : '<button class="x-b1" data-e5="agsave">' + L('Simpan', 'Save') + '</button>');
  }
  function lnkSheet() {
    var e = get(LK.eid), lk = e.lnk || [];
    return '<h3>' + L('Tautan event', 'Event links') + '</h3><div class="m-sub">' + L('Folder OneDrive / Google Drive untuk dokumen dan dokumentasi event.', 'OneDrive / Google Drive folders for event documents.') + '</div>' + (lk.length ? '<div class="lz-sh">' + lk.map(function (l, i) { return '<div class="lz-lkr"><i>' + I.link + '</i><span><b>' + esc(l.l) + '</b><small>' + esc(l.u) + '</small></span><button data-e5="lnkd" data-n="' + i + '">×</button></div>'; }).join('') + '</div>' : '') +
      '<div class="b5fm"><label>' + L('Jenis', 'Type') + '</label><div class="b5qch e5ch"><button data-e5="lnkk" data-v="folder" class="' + (LK.k === 'folder' ? 'on' : '') + '">' + L('Folder', 'Folder') + '</button><button data-e5="lnkk" data-v="dok" class="' + (LK.k === 'dok' ? 'on' : '') + '">' + L('Dokumentasi', 'Documentation') + '</button></div><label>' + L('Nama tautan', 'Label') + '</label><input id="e5lkl" value="' + esc(LK.l) + '" placeholder="' + L('mis. Folder Bali (OneDrive)', 'e.g. Bali folder (OneDrive)') + '"><label>URL</label><input id="e5lku" inputmode="url" value="' + esc(LK.u) + '" placeholder="https://"></div>' +
      Z.foot('<button class="x-b2" data-e5="close">' + L('Tutup', 'Close') + '</button>', '<button class="x-b1" data-e5="lnksave">' + L('Tambah tautan', 'Add link') + '</button>');
  }
  document.addEventListener('scroll', function (ev) { var t = ev.target; if (!t || t.id !== 'lzcs') return; var k = Math.round(t.scrollLeft / (t.firstElementChild ? t.firstElementChild.offsetWidth + 10 : 1)), ds = document.querySelectorAll('#lzdots i'); [].forEach.call(ds, function (x, i) { x.classList.toggle('on', i === k); }); }, true);
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t || !t.getAttribute || t.getAttribute('data-e5f') !== 'foto') return; var e = get(t.getAttribute('data-v')); if (!e) return;
    var fs = [].slice.call(t.files || []).slice(0, 6 - fotosOf(e.id).length); if (!fs.length) return;
    var shrink = function (im) { var q = 0.6, mx = 400, u; do { var sc = Math.min(1, mx / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); u = cv.toDataURL('image/jpeg', q); q -= 0.1; mx -= 40; } while (u.length > 30000 && q > 0.2); return u; };
    Promise.all(fs.map(function (f) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { ok(shrink(im)); }; im.onerror = function () { ok(''); }; im.src = r.result; }; r.onerror = function () { ok(''); }; r.readAsDataURL(f); }); })).then(function (l) {
      return l.filter(Boolean).reduce(function (pr, u) { return pr.then(function () { return X.rc.save('tampilan', {jenis: 'foto5', ev: e.id, img: u}); }); }, Promise.resolve());
    }).then(function () { rer(); toast(L('Foto ditambahkan', 'Photos added')); }).catch(function (er) { toast(X.srvErr ? X.srvErr(er) : String(er)); });
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t || !t.classList || !t.classList.contains('lz-jt')) return; var e = get(t.dataset.v); if (!e) return;
    var jn = Object.assign({}, e.jn || {}); if (t.value) jn[t.dataset.d] = t.value; else delete jn[t.dataset.d]; setE(e, {jn: jn});
  });
  Z.page('e5v', {title: function (p) { var e = get(p.extra); return e ? e.nama : L('Event', 'Event'); }, right: function (p) { var e = get(p.extra); return e ? '<button class="m-ib" data-e5="mn" data-v="' + esc(e.id) + '" aria-label="Menu">' + MORE + '</button>' : ''; }, render: function (p) { MC = {}; var e = get(p.extra); return e ? pageEv(e) : '<div class="a5 e5"><div class="lz-em">' + L('Event tidak ditemukan', 'Event not found') + '</div></div>'; }});

  /* ===================== v5.3.4: data laporan A4 (PDF) ===================== */
  function stubT(e) { var p = lzPh(e); if (e.batal) return L('BATAL', 'CANCELLED'); if (p === 'pre') return L('RENCANA', 'PLAN'); if (p === 'up') return 'H-' + dd(today(), e.mulai); if (p === 'run') return L('HARI ', 'DAY ') + (dd(e.mulai, today()) + 1) + '/' + days(e); if (p === 'close') return L('TUTUP ', 'CLOSE ') + closeLeft(e) + L(' HR', 'D'); return 'FINAL'; }
  function pdfData(e) {
    var p = lzPh(e), pre = p === 'pre' || p === 'up', T = total(e), Uu = usd(e), n = days(e), tx = txs(e), dn = dd(e.mulai, today()) + 1, usr = users(), ds = [], i, assigned = {}, dm = {};
    for (i = 0; i < n; i++) ds.push(add(e.mulai, i));
    var jl = (JN.filter(function (x) { return x[0] === e.jenis; })[0] || [])[1] || '';
    var fase = {pre: e.status === 'wait' ? L('RENCANA · MENUNGGU', 'PLAN · AWAITING') : e.status === 'draf' ? L('RENCANA · DRAF', 'PLAN · DRAFT') : L('RENCANA', 'PLAN'), up: L('RENCANA', 'PLAN'), run: L('BERJALAN', 'RUNNING'), close: L('MASA TUTUP', 'CLOSING'), final: e.batal ? L('DIBATALKAN', 'CANCELLED') : L('FINAL', 'FINAL')}[p];
    var posOf = function (x) { return {n: x.n, g: x.g, c: pc(x.g)[0], plan: pagu(x), act: used(e, x.id), t: x.m === 't'}; };
    var ags = (e.ag || []).slice().sort(function (a, b) { return (a.d + a.t) < (b.d + b.t) ? -1 : 1; });
    var days0 = ds.map(function (d, k) {
      var rows = ags.filter(function (a) { return a.d === d; }).map(function (a) {
        var ps = agPos(e, a.id).filter(function (x) { return !assigned[x.id]; }).map(function (x) { assigned[x.id] = 1; return x; }).map(posOf), au = usedAg(e, a.id);
        return {id: a.id || '', rv: a.rv || null, cl: (e.cl || []).filter(function (c) { return c.ak && c.ak === a.id; }).map(function (c) { return {n: c.n, d: c.d, pic: c.pic || '', ok: !!c.ok}; }), t: a.t, n: a.n, l: a.l || '', pos: ps, xp: !!a.xp, plan: sum(ps, function (x) { return x.plan; }), act: au};
      });
      (e.pos || []).forEach(function (x) { if (!assigned[x.id] && x.m === 't' && x.dt === d) { assigned[x.id] = 1; var o = posOf(x); rows.push({t: '', n: x.n, l: L('Jatuh tempo pembayaran', 'Payment due'), pos: [o], plan: o.plan, act: o.act}); } });
      var tt = tx.filter(function (x) { return x.Waktu.substr(0, 10) === d; }).map(function (x) { var q = (e.pos || []).filter(function (z) { return z.id === x._ep; })[0]; var kx = x.Waktu + '|' + x.Jumlah; return {key: kx, noag: !x._ag, rv: (e.xr || {})[kx] || null, t: x.Waktu.substr(11, 5), name: x.Barang || x.Toko || x.SubKategori || '-', pos: q ? q.n : '', off: x._ep === '_', who: x.PemilikDompet || x.DicatatOleh || '', amt: +x.Jumlah}; });
      return {k: k + 1, d: d, label: fdy(d), rows: rows, tx: tt, note: (e.jn || {})[d] || '', plan: sum(rows, function (r) { return r.plan; }), rec: sum(tt, function (x) { return x.amt; }), today: d === today()};
    });
    var un = (e.pos || []).filter(function (x) { return !assigned[x.id]; }).map(posOf);
    var mapTx = function (x) { var q = (e.pos || []).filter(function (z) { return z.id === x._ep; })[0]; return {t: fd(x.Waktu.substr(0, 10)), name: x.Barang || x.Toko || '-', pos: q ? q.n : '', off: x._ep === '_', who: x.PemilikDompet || x.DicatatOleh || '', amt: +x.Jumlah}; };
    var before = tx.filter(function (x) { return x.Waktu.substr(0, 10) < e.mulai; }).map(mapTx), after = tx.filter(function (x) { return x.Waktu.substr(0, 10) > (e.selesai || e.mulai); }).map(mapTx);
    var gs = [], by = {}, w = whoOf(e);
    (e.pos || []).forEach(function (x) { if (gs.indexOf(x.g) < 0) gs.push(x.g); });
    var cats = gs.map(function (g) { var gl = e.pos.filter(function (x) { return x.g === g; }); return {g: g, c: pc(g)[0], plan: sum(gl, pagu), act: sum(gl, function (x) { return used(e, x.id); })}; });
    var offT = tx.filter(function (x) { return x._ep === '_'; }); if (offT.length) cats.push({g: L('Di luar rencana', 'Off-plan'), c: '#b5452f', plan: 0, act: sum(offT, function (x) { return +x.Jumlah; }), off: 1});
    tx.forEach(function (x) { var o = x.PemilikDompet || x.DicatatOleh || e.own; by[o] = by[o] || {a: 0, n: 0}; by[o].a += +x.Jumlah; by[o].n++; });
    w.forEach(function (o) { by[o] = by[o] || {a: 0, n: 0}; });
    var who = w.map(function (o) { return {n: o, a: by[o].a, c: by[o].n, pct: Uu ? by[o].a / Uu : 0}; }), bal = '';
    if (w.length === 2 && Uu) { var hi = by[w[0]].a >= by[w[1]].a ? w[0] : w[1], lo = hi === w[0] ? w[1] : w[0], df = Math.round(by[hi].a - Uu / 2); if (df > 1000) bal = hi + L(' menalangi lebih ', ' covered ') + 'Rp ' + C.fmtNum(df) + L('. Agar seimbang, ', '. To split evenly, ') + lo + L(' transfer ke ', ' sends to ') + hi + '.'; else bal = L('Pembayaran seimbang.', 'Evenly paid.'); }
    var ck = (p === 'close' || p === 'final') ? lzChecks(e).map(function (c) { return {ok: !c.bad || !!(e.cx || {})[c.k], t: c.t}; }) : [];
    var sr = [], rvAvg = 0;
    days0.forEach(function (dy) { dy.rows.forEach(function (r) { if (r.rv && r.rv.r) sr.push(r.rv.r); }); dy.tx.forEach(function (x) { if (x.off && x.rv && x.rv.r) sr.push(x.rv.r); }); });
    if (sr.length) rvAvg = sr.reduce(function (a, b) { return a + b; }, 0) / sr.length;
    var sb = srcBal(e), pj = p === 'run' && dn > 0 ? Uu / dn * n : 0;
    return {okc: (e.fp || e.fin || {}).tgl || '', ok2: e.fin && e.fin.ok2 || null, fn: fund(e), id: e.id, nama: e.nama, jenis: jl, mulai: e.mulai, selesai: e.selesai || e.mulai, range: dateRange(e), lokasi: e.lokasi || '', n: n, who: w, own: e.own, oc: Math.max(0, usr.indexOf(e.own)), fase: fase, ph: p, pre: pre && !(Uu > 0), oth: paidBy(e), srcn: srcLab(e), asof: today(), T: T, Uu: Uu, sisa: T - Uu, pct: T ? Uu / T : 0, src: srcLab(e), sb: sb, proj: pj, dn: dn, byWho: who, bal: bal, cats: cats, days: days0, un: un, before: before, after: after, off: offT.length, offAmt: sum(offT, function (x) { return +x.Jumlah; }), cl: (e.cl || []).map(function (c) { return {n: c.n, d: c.d, pic: c.pic || '', ok: !!c.ok, ak: c.ak || ''}; }), ck: ck, rv: {r: rvAvg || (e.rv && e.rv.r) || 0, c: (e.rv && e.rv.c) || '', n: sr.length}, lnk: e.lnk || [], fo: fotosOf(e.id).map(function (x) { return x.img; }), ap: e.ap || null, txl: tx.slice().sort(function (a, b) { return a.Waktu < b.Waktu ? -1 : 1; }).map(function (x) { var q = (e.pos || []).filter(function (z) { return z.id === x._ep; })[0]; return {d: x.Waktu.substr(0, 10), t: x.Waktu.substr(11, 5), name: x.Barang || x.Toko || x.SubKategori || '-', pos: q ? q.n : '', g: q ? q.g : '', off: x._ep === '_', who: x.PemilikDompet || x.DicatatOleh || '', amt: +x.Jumlah}; }), posl: (e.pos || []).map(posOf), cov: (covOf(e.id) || {}).img || '', tc: tcol(e), stubT: stubT(e), batal: !!e.batal, fin: e.fin || null, shared: !!e.shared, tag: tagOf(e) || ''};
  }

  /* ===================== v5.3.5: beranda event, 4 ikon cepat, pengingat, bagikan, itinerary ===================== */
  I.share = P('<path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>');
  I.route = P('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>');
  I.file = P('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>');
  I.trash = P('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>');
  I.info = P('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>');
  I.bell = P('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>');
  function iso(x) { return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); }
  var HC = {draf: '#9aa6b4', up: '#2a62b0', run: '#2f7a58', close: '#7c4d96', final: '#6b7785'};
  var HL = {draf: L('Rencana', 'Plan'), up: L('Akan datang', 'Upcoming'), run: L('Berjalan', 'Running'), close: L('Masa tutup', 'Closing'), final: L('Final', 'Final'), batal: L('Dibatalkan', 'Cancelled')};
  function hph(e) { return e.batal ? 'batal' : e.status !== 'aktif' ? 'draf' : phase(e); }
  function hev() { return all().filter(canSee); }
  /* semua pengingat + tingkat (late/soon/info) + id event */
  function remAll() {
    var t = today(), o = me(), out = reminders().map(function (r) {
      var k = r.key.split(':')[0], sev = 'soon';
      if (k === 'e5c') sev = r.key.split(':')[3] < t ? 'late' : 'soon'; else if (k === 'e5l') sev = 'late'; else if (k === 'e5b' || k === 'e5h') sev = 'info';
      return Object.assign({}, r, {sev: sev, ev: k === 'e5h' ? '' : r.id});
    });
    hev().forEach(function (e) {
      if (e.batal) return; var p = hph(e);
      if ((p === 'run' || p === 'close') && e.own === o) (e.pos || []).forEach(function (x) { var u = used(e, x.id), g = pagu(x); if (g && u > g) out.push({key: 'e5o:' + e.id + ':' + x.id, sev: 'late', ev: e.id, c: '#b5452f', n: x.n + L(' melewati pagu', ' over budget'), s: e.nama + ' · ' + L('lebih ', 'over ') + jt(u - g) + ' (' + Math.round(u / g * 100) + '%)', a: 'r', id: e.id}); });
      if (p === 'draf' && e.status === 'draf' && e.own === o) out.push({key: 'e5d:' + e.id, sev: 'info', ev: e.id, c: '#5b6472', n: L('Rencana belum dikirim', 'Plan not sent yet'), s: e.nama + ' · ' + dateRange(e), a: 'p', id: e.id});
      if (p === 'up' && dd(t, e.mulai) <= 30) { var c0 = (e.cl || []).length, c1 = (e.cl || []).filter(function (c) { return c.ok; }).length; if (c0 && c1 < c0) out.push({key: 'e5k:' + e.id, sev: 'info', ev: e.id, c: '#2a62b0', n: L('Checklist ', 'Checklist ') + c1 + '/' + c0 + ' · H-' + dd(t, e.mulai), s: e.nama, a: 'd', id: e.id, tab: 'cl'}); }
    });
    hev().forEach(function (e) { if (e.fp && !e.fin && !e.batal && e.own !== me()) out.push({key: 'e5s:' + e.id, sev: 'late', ev: e.id, c: '#7a5aa8', n: L('Menunggu tanda tanganmu', 'Awaiting your signature'), s: e.nama, a: 'd', id: e.id, tab: 'sah'}); });
    var ord = {late: 0, soon: 1, info: 2}; return out.sort(function (a, b) { return ord[a.sev] - ord[b.sev]; });
  }
  function nUrg(id) { return remAll().filter(function (r) { return r.sev !== 'info' && (!id || r.ev === id); }).length; }
  function needs() { var o = {}; hev().forEach(function (e) { var p = hph(e); if (p !== 'up' && p !== 'run') return; var k = e.src || '_bulanan'; o[k] = o[k] || {need: 0, sb: srcBal(e), lab: srcLab(e), ev: []}; o[k].need += Math.max(0, total(e) - usd(e)); o[k].ev.push(e); }); return o; }
  function ring(p, c, txt) { return '<span class="h5rg" style="--p:' + Math.max(0, Math.min(100, p)) + ';--c:' + c + '"><b>' + txt + '</b></span>'; }
  function remRow(r, sh) { return '<button class="h5al ' + r.sev + '" data-e5="hrem" data-v="' + esc(r.key) + '"><i>' + (r.sev === 'late' ? I.warn : r.sev === 'soon' ? I.bell : I.info) + '</i><span><b>' + esc(r.n) + '</b><small>' + esc(r.s) + '</small></span></button>'; }
  function qActs() {
    var n = X.rem && X.rem.items ? X.rem.items().filter(function (i) { return i.g === 'evt'; }).length : nUrg(), E = hev(), me0 = me(),
      sg = E.filter(function (e) { return e.fp && !e.fin && !e.batal && e.own !== me0; })[0], run = E.filter(function (e) { return hph(e) === 'run' && canLog(e); })[0],
      cl = E.filter(function (e) { return hph(e) === 'close' && !e.fin && !e.fp && e.own === me0; })[0], up = E.filter(function (e) { return hph(e) === 'up' && e.status === 'aktif'; }).sort(function (a, b) { return a.mulai < b.mulai ? -1 : 1; })[0];
    var nm = function (e) { return '<small>' + esc(e.nama) + '</small>'; }, bt = function (k, v, ic, lb, e, x) { return '<button data-e5="' + k + '"' + (v ? ' data-v="' + esc(v) + '"' : '') + (e ? ' style="--c:' + colOf(e.nama) + '" class="dyn"' : '') + '><i>' + ic + (x || '') + '</i>' + lb + (e ? nm(e) : '') + '</button>'; };
    var d1 = run ? bt('qlog', run.id, IC.edit, L('Catat', 'Log'), run) : up ? bt('qgo', up.id, I.cal, 'H-' + dd(today(), up.mulai), up) : '',
      d2 = sg ? bt('qgo', sg.id, I.lock, L('Tanda tangan', 'Sign'), sg, '<u>1</u>') : cl ? bt('qgo', cl.id, I.lock, L('Finalisasi', 'Finalize'), cl, '<u>' + Math.max(0, closeLeft(cl)) + 'h</u>') : '';
    return '<div class="a5acts b5acts h5qa" id="a5acts"><button data-e5="new"><i>' + IC.plus + '</i>' + L('Event baru', 'New event') + '</button>' + d1 + d2 + '<button data-e5="hbell"><i>' + I.bell + (n ? '<u>' + n + '</u>' : '') + '</i>' + L('Notifikasi', 'Alerts') + '</button><button data-e5="hrep"><i>' + I.chart + '</i>' + L('Laporan', 'Report') + '</button></div>';
  }
  /* pemilih event */
  function pickHTML(m) {
    var T = {bell: [L('Pengingat event mana?', 'Reminders for which event?'), L('Pilih event untuk melihat pengingat dan peringatannya', 'Pick an event')], rep: [L('Laporan event mana?', 'Which event report?'), L('Berjalan dan terbaru di atas', 'Running and latest first')], itin: [L('Itinerary event mana?', 'Itinerary for which event?'), L('Rencana pun bisa dibagikan', 'Plans can be shared too')], lap: [L('Laporan event mana?', 'Which event report?'), L('Dibagikan sebagai PDF A4', 'Shared as an A4 PDF')]}[m];
    var o = {run: 0, close: 1, up: 2, final: 3, draf: 4, batal: 5}, E = hev().filter(function (e) { return m === 'bell' || m === 'rep' || !e.batal; }).sort(function (a, b) { var x = o[hph(a)] - o[hph(b)]; return x || (hph(a) === 'final' || hph(a) === 'batal' ? (a.mulai < b.mulai ? 1 : -1) : (a.mulai < b.mulai ? -1 : 1)); });
    var h = '<h3>' + T[0] + '</h3><div class="m-sub">' + T[1] + '</div><div class="h5pk">';
    if (m === 'bell') { var na = nUrg(); h += '<button class="all" data-e5="hpk" data-m="bell" data-v=""><span class="dt">' + I.bell + '</span><span class="tx"><b>' + L('Semua event', 'All events') + '</b><small>' + L('Gabungan semua pengingat', 'Every reminder') + '</small></span><u class="' + (na ? '' : 'z') + '">' + na + '</u></button>'; }
    h += E.map(function (e) { var p = hph(e), x = D(e.mulai), nu = m === 'bell' ? nUrg(e.id) : -1; return '<button data-e5="hpk" data-m="' + m + '" data-v="' + esc(e.id) + '"><span class="dt" style="background:' + (HC[p] || '#9aa6b4') + '"><b>' + x.getDate() + '</b><small>' + MS[x.getMonth()] + '</small></span><span class="tx"><b>' + esc(e.nama) + '</b><small>' + HL[p] + ' · ' + dateRange(e) + '</small></span>' + (nu >= 0 ? '<u class="' + (nu ? '' : 'z') + '">' + nu + '</u>' : '') + '</button>'; }).join('');
    return h + (E.length ? '' : '<div class="m-empty">' + L('Belum ada event.', 'No events yet.') + '</div>') + '</div>';
  }
  function shrHTML() { return '<h3>' + L('Bagikan apa?', 'Share what?') + '</h3><div class="m-sub">' + L('Pilih jenisnya dulu, lalu eventnya', 'Pick the kind, then the event') + '</div><div class="e5mn">' +
    '<button data-e5="hshk" data-v="itin"><i>' + I.route + '</i><span><b>Itinerary</b><small>' + L('Jadwal tanpa nominal uang, untuk teman dan keluarga', 'Schedule without money, for friends and family') + '</small></span></button>' +
    '<button data-e5="hshk" data-v="lap"><i>' + I.file + '</i><span><b>' + L('Laporan', 'Report') + '</b><small>' + L('PDF A4 dengan ringkasan biaya dan pengesahan', 'A4 PDF with costs and sign-off') + '</small></span></button></div>'; }
  /* halaman pengingat */
  function remPage(id) {
    var e = id ? get(id) : null, R = remAll().filter(function (r) { return !id || r.ev === id; }), G = [['late', L('Terlewat', 'Overdue')], ['soon', L('Segera · 7 hari', 'Soon · 7 days')], ['info', 'Info']];
    var h = '<div class="a5 e5 h5"><div class="h5hd"><b>' + (e ? esc(e.nama) : L('Semua event', 'All events')) + '</b><small>' + (e ? HL[hph(e)] + ' · ' + dateRange(e) + ' · ' : '') + R.filter(function (r) { return r.sev !== 'info'; }).length + L(' perlu tindakan', ' need action') + '</small><button data-e5="hbell">' + L('Ganti event', 'Change') + '</button></div>';
    G.forEach(function (g) { var l = R.filter(function (r) { return r.sev === g[0]; }); if (l.length) h += '<div class="lz-h"><h3>' + g[1] + '</h3><span>' + l.length + '</span></div><div class="lz-card h5list">' + l.map(function (r) { return remRow(r).replace('<small>', '<small>' + (id ? '' : '')); }).join('') + '</div>'; });
    if (!R.length) h += '<div class="b5info">' + L('Tidak ada pengingat untuk event ini.', 'No reminders for this event.') + '</div>';
    return h + '</div>';
  }
  /* itinerary */
  var IT = {f: 'wa', o: {ppl: 1, lok: 1, cl: 1, lnk: 1}};
  var HR = [L('Minggu', 'Sunday'), L('Senin', 'Monday'), L('Selasa', 'Tuesday'), L('Rabu', 'Wednesday'), L('Kamis', 'Thursday'), L('Jumat', 'Friday'), L('Sabtu', 'Saturday')];
  function itData(e) {
    var n = days(e), ds = [], ag = (e.ag || []).slice().sort(function (a, b) { return (a.d + a.t) < (b.d + b.t) ? -1 : 1; }), o = IT.o, i;
    for (i = 0; i < n; i++) { var d = add(e.mulai, i), x = D(d); ds.push({d: d, label: HR[x.getDay()] + ', ' + fd(d) + ' ' + d.substr(0, 4), rows: ag.filter(function (a) { return a.d === d; }).map(function (a) { return {t: (a.t || '').replace(':', '.'), n: a.n, l: o.lok ? a.l || '' : '', cl: o.cl ? (e.cl || []).filter(function (c) { return c.ak && c.ak === a.id; }).map(function (c) { return c.n; }) : []}; })}); }
    var ids = (e.ag || []).map(function (a) { return a.id; });
    return {e: e, days: ds.filter(function (d) { return d.rows.length; }), ppl: o.ppl ? whoOf(e) : [], lok: o.lok ? e.lokasi || '' : '', um: o.cl ? (e.cl || []).filter(function (c) { return !c.ak || ids.indexOf(c.ak) < 0; }).map(function (c) { return c.n; }) : [], lnk: o.lnk ? (e.lnk || []) : []};
  }
  function itText(e) {
    var d = itData(e), L0 = ['*' + e.nama + '*', '📅 ' + dateRange(e) + (d.lok ? ' · 📍 ' + d.lok : '')];
    if (d.ppl.length) L0.push('👥 ' + d.ppl.join(', '));
    d.days.forEach(function (y) { L0.push(''); L0.push('*' + y.label + '*'); y.rows.forEach(function (r) { L0.push((r.t || '--.--') + '  ' + r.n); if (r.l) L0.push('        📍 ' + r.l); if (r.cl.length) L0.push('        ☑️ ' + r.cl.join(', ')); }); });
    if (!d.days.length) { L0.push(''); L0.push(L('(Agenda belum diisi)', '(No agenda yet)')); }
    if (d.um.length) { L0.push(''); L0.push('🎒 *' + L('Persiapan', 'Prep') + ':* ' + d.um.join(', ')); }
    d.lnk.forEach(function (l) { L0.push(''); L0.push('🔗 ' + l.l + ': ' + l.u); });
    L0.push(''); L0.push('_' + L('Dibuat dengan Do it · ', 'Made with Do it · ') + fd(today()) + ' ' + today().substr(0, 4) + '_');
    return L0.join('\n');
  }
  function itA4(e) {
    var d = itData(e), col = ['#2f6f9f', '#a65f3a', '#6b5b95', '#2f7a58'][Math.max(0, users().indexOf(e.own)) % 4];
    return '<div class="h5a4"><div class="bn" style="background:' + col + '"><small>ITINERARY</small><b>' + esc(e.nama) + '</b><span>' + dateRange(e) + (d.lok ? ' · ' + esc(d.lok) : '') + '</span>' + (d.ppl.length ? '<span>' + esc(d.ppl.join(' · ')) + '</span>' : '') + '</div><div class="bd">' +
      d.days.map(function (y) { return '<div class="dy">' + esc(y.label) + '</div>' + y.rows.map(function (r) { return '<div class="rw"><em>' + esc(r.t) + '</em><div><b>' + esc(r.n) + '</b>' + (r.l || r.cl.length ? '<small>' + (r.l ? '📍 ' + esc(r.l) : '') + (r.cl.length ? (r.l ? ' · ' : '') + '☑ ' + esc(r.cl.join(', ')) : '') + '</small>' : '') + '</div></div>'; }).join(''); }).join('') +
      (d.um.length ? '<div class="dy">' + L('Persiapan', 'Prep') + '</div><div class="tx">' + esc(d.um.join(' · ')) + '</div>' : '') + (d.lnk.length ? '<div class="dy">' + L('Tautan', 'Links') + '</div>' + d.lnk.map(function (l) { return '<div class="tx">' + esc(l.l) + '</div>'; }).join('') : '') +
      '</div><div class="fo"><span>' + L('Tanpa nominal · Do it', 'No amounts · Do it') + '</span><span>' + fd(today()) + ' ' + today().substr(0, 4) + '</span></div></div>';
  }
  function itPage(id) {
    var e = get(id); if (!e) return '<div class="m-empty">' + L('Event tidak ditemukan.', 'Event not found.') + '</div>';
    var ch = function (k, t) { return '<button data-e5="hito" data-v="' + k + '" class="' + (IT.o[k] ? 'on' : '') + '">' + t + '</button>'; };
    return '<div class="a5 e5 h5"><div class="h5hd"><b>' + esc(e.nama) + '</b><small>' + L('Jadwal tanpa nominal uang · ', 'Schedule without amounts · ') + HL[hph(e)] + '</small><button data-e5="hshk" data-v="itin">' + L('Ganti event', 'Change') + '</button></div>' +
      '<div class="lz-card"><div class="b5seg h5sg"><button data-e5="hitf" data-v="wa" class="' + (IT.f === 'wa' ? 'on' : '') + '">' + L('Teks WhatsApp', 'WhatsApp text') + '</button><button data-e5="hitf" data-v="pdf" class="' + (IT.f === 'pdf' ? 'on' : '') + '">PDF A4</button></div>' +
      '<div class="h5sub">' + L('Yang ikut ditampilkan', 'Include') + '</div><div class="b5qch e5ch h5o">' + ch('ppl', L('Peserta', 'People')) + ch('lok', L('Lokasi', 'Places')) + ch('cl', L('Persiapan (checklist)', 'Prep (checklist)')) + ch('lnk', L('Tautan folder', 'Folder links')) + '</div></div>' +
      '<div class="lz-h"><h3>' + L('Pratinjau', 'Preview') + '</h3><span>' + L('snapshot ', 'snapshot ') + fd(today()) + '</span></div>' +
      (IT.f === 'wa' ? '<div class="h5wa"><pre>' + esc(itText(e)) + '</pre></div><div class="h5btn"><button class="x-b2" data-e5="hitc" data-v="' + esc(id) + '">' + L('Salin teks', 'Copy text') + '</button><button class="x-b1" data-e5="hitw" data-v="' + esc(id) + '">' + I.wa + L('Kirim ke WhatsApp', 'Send to WhatsApp') + '</button></div>'
        : itA4(e) + '<div class="h5btn"><button class="x-b1" data-e5="hitp" data-v="' + esc(id) + '">' + I.share + L('Bagikan PDF', 'Share PDF') + '</button></div>') +
      '<div class="b5hint" style="text-align:center;margin-top:8px">' + L('Snapshot, bukan tautan hidup. Perubahan setelahnya tidak ikut.', 'A snapshot, not a live link.') + '</div></div>';
  }
  function hAct(a, v, b) {
    if (a === 'hbell') { if (X.rem && X.rem.open) X.rem.open('', 'evt'); else reshow(pickHTML('bell')); return true; }
    if (a === 'qlog') { formOpen({jenis: 'Expense'}); return true; }
    if (a === 'qgo') { Z.go('e5v', v); return true; }
    if (a === 'hrep') { Z.close(); X.setTab('laporan'); return true; }
    if (a === 'hshr') { reshow(shrHTML()); return true; }
    if (a === 'hshk') { reshow(pickHTML(v)); return true; }
    if (a === 'hpk') { var m = b.getAttribute('data-m'); Z.close(function () { if (m === 'bell') Z.go('e5n', v); else if (m === 'rep') Z.go('e5v', v); else if (m === 'itin') Z.go('e5i', v); else { var e8 = get(v); if (e8) { RO = {eid: v, inf: 1, ang: 1, ag: 1, rv: 1, tx: 1, sah: 1}; reshow(repSheet(e8)); } } }); return true; }
    if (a === 'hrem') { var r = remAll().filter(function (q) { return q.key === v; })[0]; if (r) { if (r.a === 'p') { W = {id: '', step: 0, e: null}; } Z.close(function () { if (r.a === 'r') Z.go('e5v', r.id); else openRem(r); }); } return true; }
    if (a === 'hito') { IT.o[v] = IT.o[v] ? 0 : 1; var y = window.scrollY; rer(); window.scrollTo(0, y); return true; }
    if (a === 'hitf') { IT.f = v; rer(); return true; }
    if (a === 'hitc') { var t = itText(get(v)); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(L('Teks disalin', 'Copied')); }).catch(function () { toast(L('Teks disalin', 'Copied')); }); return true; }
    if (a === 'hitw') { window.open('https://wa.me/?text=' + encodeURIComponent(itText(get(v))), '_blank'); return true; }
    if (a === 'hitp') { var e = get(v); if (X.e5pdf && X.e5pdf.itin) { var d = itData(e), pd = pdfData(e); X.e5pdf.itin({id: e.id, nama: e.nama, range: dateRange(e), mulai: e.mulai, selesai: e.selesai || e.mulai, n: days(e), oc: pd.oc, tc: pd.tc, cov: pd.cov, stubT: pd.stubT, who: pd.who, ph: pd.ph, asof: today(), lok: d.lok, ppl: d.ppl, days: d.days, um: d.um, lnk: d.lnk}); } return true; }
    return false;
  }
  /* hapus: hapus foto event + konfirmasi ketik nama & tahan */
  function delFotos(id) { try { (X.rc.list('tampilan') || []).filter(function (r) { return (r.jenis === 'foto5' || r.jenis === 'evcov' || r.jenis === 'evlink') && r.ev === id; }).forEach(function (r) { X.rc.remove(r.id); }); } catch (x) {} }
  document.addEventListener('input', function (ev) { var t = ev.target; if (!t || t.id !== 'e5dnm') return; var e = get(DL.id), hb = $('#e5hold'); DL.nm = t.value; if (hb && e) hb.disabled = t.value.trim().toLowerCase() !== String(e.nama).trim().toLowerCase(); });
  (function () { var tm; function stop() { clearTimeout(tm); var hb = $('#e5hold'); if (hb) { hb.classList.remove('go'); hb.lastChild.textContent = L('Tahan untuk menghapus', 'Hold to delete'); } }
    document.addEventListener('pointerdown', function (ev) { var hb = ev.target.closest && ev.target.closest('#e5hold'); if (!hb || hb.disabled) return; hb.classList.add('go'); hb.lastChild.textContent = L('Terus tahan…', 'Keep holding…'); tm = setTimeout(function () { hb.classList.remove('go'); var q = document.createElement('button'); q.setAttribute('data-e5', 'dlok'); q.setAttribute('data-v', DL.id); document.body.appendChild(q); q.click(); q.remove(); }, 1200); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { document.addEventListener(k, function (ev) { if (ev.target.closest && ev.target.closest('#e5hold')) stop(); }, true); });
    document.addEventListener('contextmenu', function (ev) { if (ev.target.closest && ev.target.closest('#e5hold')) ev.preventDefault(); });
  })();
  Z.page('e5n', {title: function () { return L('Pengingat event', 'Event reminders'); }, right: function () { return ''; }, render: function (p) { MC = {}; return remPage(p.extra); }});
  Z.page('e5i', {title: function () { return L('Bagikan itinerary', 'Share itinerary'); }, right: function () { return ''; }, render: function (p) { MC = {}; return itPage(p.extra); }});

  /* ===== v5.3.5 r2: tiket berfoto, karusel per kelompok, 2 kartu ringkasan ===== */
  I.img = P('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/>');
  function covOf(id) { try { return (X.rc.list('tampilan') || []).filter(function (r) { return r.jenis === 'evcov' && r.ev === id; })[0] || null; } catch (x) { return null; } }
  function tcol(e) { var c = covOf(e.id); return c && c.col ? c.col : colOf(e.nama); }
  function bgOf(e, dk) { var c = covOf(e.id), col = tcol(e); return c && c.img ? 'background-image:linear-gradient(' + (dk ? '180deg,rgba(0,0,0,.15),rgba(0,0,0,.72)' : '90deg,rgba(0,0,0,.62),rgba(0,0,0,.18)') + '),url(' + c.img + ');background-size:cover;background-position:center' : 'background:linear-gradient(135deg,' + col + ',color-mix(in srgb,' + col + ' 55%,#000))'; }
  function stub(e) {
    var p = hph(e), t = today(), T = total(e), U = usd(e), pc = T ? Math.min(100, U / T * 100) : 0, bar = function (v, c) { return '<em><i style="width:' + v + '%;background:' + c + '"></i></em>'; };
    if (p === 'batal') return '<small>' + L('STATUS', 'STATUS') + '</small><b class="sm">' + L('BATAL', 'CANCELLED') + '</b><span>' + fd(e.batal.tgl) + '</span>';
    if (p === 'run') { var dn = dd(e.mulai, t) + 1; return '<small>' + L('HARI', 'DAY') + '</small><b>' + dn + '<i>/' + days(e) + '</i></b><span>' + Math.round(pc) + L('% terpakai', '% used') + '</span>' + bar(pc, U > T ? '#b5452f' : 'var(--c)'); }
    if (p === 'close') return '<small>' + L('TUTUP', 'LOCKS') + '</small><b>' + closeLeft(e) + '<i>' + L(' hr', ' d') + '</i></b><span>' + jt(U) + ' / ' + jt(T) + '</span>' + bar(pc, U > T ? '#b5452f' : 'var(--c)');
    if (p === 'final') return '<small>' + L('LAPORAN', 'REPORT') + '</small><b class="sm">FINAL</b><span>' + jt(U) + ' / ' + jt(T) + '</span>' + bar(pc, U > T ? '#b5452f' : 'var(--c)');
    var hn = dd(t, e.mulai), c0 = (e.cl || []).length, c1 = (e.cl || []).filter(function (c) { return c.ok; }).length;
    return '<small>' + (p === 'draf' ? L('RENCANA', 'PLAN') : L('BERANGKAT', 'STARTS')) + '</small><b>' + (hn > 0 ? 'H-' + hn : L('Hari H', 'Today')) + '</b><span>' + L('pagu ', 'budget ') + jt(T) + '</span>' + (c0 ? bar(c1 / c0 * 100, 'var(--c)') : '');
  }
  function tRow(L0, k) { if (L0.length === 1) return '<div class="h5tr one">' + tkt(L0[0]) + '</div>'; return '<div class="h5tr" data-k="' + k + '">' + L0.map(tkt).join('') + '</div><div class="lz-dots h5td" data-k="' + k + '">' + L0.map(function (x, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>'; }
  document.addEventListener('scroll', function (ev) { var t = ev.target; if (!t || !t.classList || !t.classList.contains('h5tr')) return; var w = t.firstElementChild ? t.firstElementChild.offsetWidth + 10 : 1, k = Math.round(t.scrollLeft / w), ds = document.querySelectorAll('.h5td[data-k="' + t.getAttribute('data-k') + '"] i'); [].forEach.call(ds, function (x, i) { x.classList.toggle('on', i === k); }); }, true);
  /* tampilan kartu event: foto sampul + warna */
  var CVP = ['#2f6f9f', '#2f8f8a', '#2f7a58', '#9a7426', '#c0533b', '#a04a6a', '#7c4d96', '#3d4a5c'];
  function covHTML(e) {
    var c = covOf(e.id), col = tcol(e);
    return '<h3>' + L('Tampilan kartu', 'Card look') + '</h3><div class="m-sub">' + esc(e.nama) + '</div><div class="h5cvp">' + tkt(e).replace(/data-e5="[^"]*"/g, '') + '</div>' +
      '<label class="h5up"><input type="file" accept="image/*" data-e5f="cov" data-v="' + esc(e.id) + '" hidden>' + I.img + (c && c.img ? L('Ganti foto sampul', 'Change cover photo') : L('Unggah foto sampul', 'Upload cover photo')) + '</label>' +
      (c && c.img ? '<button class="h5rm" data-e5="hcvx" data-v="' + esc(e.id) + '">' + L('Hapus foto, pakai warna saja', 'Remove photo, use color') + '</button>' : '') +
      '<div class="h5sub" style="margin:14px 0 6px">' + L('Warna', 'Color') + '</div><div class="h5cl">' + CVP.map(function (k) { return '<button data-e5="hcvc" data-v="' + esc(e.id) + '" data-n="' + k + '" class="' + (k === col ? 'on' : '') + '" style="background:' + k + '"></button>'; }).join('') + '</div>' +
      '<div class="b5hint" style="margin-top:10px">' + L('Foto dikecilkan otomatis. Dipakai di kartu event dan kartu sorotan.', 'Photo is resized automatically.') + '</div>' + Z.foot('', '<button class="x-b1" data-e5="close">' + L('Selesai', 'Done') + '</button>');
  }
  function covSave(id, o) { var c = covOf(id), d = Object.assign({jenis: 'evcov', ev: id}, c ? {img: c.img, col: c.col} : {}, o); if (!d.img) delete d.img; return X.rc.save('tampilan', d, c ? c.id : undefined); }
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t || !t.getAttribute || t.getAttribute('data-e5f') !== 'cov') return; var id = t.getAttribute('data-v'), f = (t.files || [])[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var q = 0.65, mx = 520, u; do { var sc = Math.min(1, mx / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); u = cv.toDataURL('image/jpeg', q); q -= 0.1; mx -= 40; } while (u.length > 30000 && q > 0.2);
      covSave(id, {img: u}).then(function () { Z.resheet(covHTML(get(id))); rer(); if (X.g4evdRefresh) X.g4evdRefresh(); toast(L('Foto sampul disimpan', 'Cover saved')); }).catch(function (er) { toast(X.srvErr ? X.srvErr(er) : String(er)); }); }; im.src = r.result; }; r.readAsDataURL(f);
  });
  function hAct2(a, v, b) {
    if (a === 'hall') { Z.go('e5n', ''); return true; }
    if (a === 'hcov') { var e = get(v); if (e) reshow(covHTML(e)); return true; }
    if (a === 'hcvc') { var col = b.getAttribute('data-n'); covSave(v, {col: col}).then(function () { Z.resheet(covHTML(get(v))); rer(); if (X.g4evdRefresh) X.g4evdRefresh(); }); return true; }
    if (a === 'hcvx') { var c = covOf(v); if (c) { var d = {jenis: 'evcov', ev: v}; if (c.col) d.col = c.col; X.rc.save('tampilan', d, c.id).then(function () { Z.resheet(covHTML(get(v))); rer(); if (X.g4evdRefresh) X.g4evdRefresh(); }); } return true; }
    return false;
  }

  /* ===== v5.3.5 r3: tiket realistis, tiket fokus, kalender bulanan ===== */
  function bcode(id) { var h = 0, s = String(id), i, st = [], x = 0; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; for (i = 0; i < 34; i++) { h = (h * 1103515245 + 12345) >>> 0; var w = 1 + (h >>> 16) % 3, g = 1 + (h >>> 20) % 2; st.push('currentColor ' + x + 'px ' + (x + w) + 'px', 'transparent ' + (x + w) + 'px ' + (x + w + g) + 'px'); x += w + g; } return '<span class="bc" style="width:' + x + 'px;background:linear-gradient(90deg,' + st.join(',') + ')"></span><span class="bn">' + String(id).replace(/^E5/, '').slice(0, 8) + '</span>'; }
  function phBand(e) { var c = covOf(e.id), col = tcol(e); return c && c.img ? 'background-image:url(' + c.img + ')' : 'background-image:linear-gradient(135deg,' + col + ',color-mix(in srgb,' + col + ' 50%,#000))'; }
  function tkt(e) {
    var p = hph(e), a = e.status !== 'aktif' ? 'p' : (p === 'close' || p === 'final') ? 'r' : 'd', tgt = e.status === 'wait' && e.own !== me() ? 'data-e5="appr" data-v="' + esc(e.id) + '"' : 'data-e5="' + (e.batal ? 'r' : a === 'd' ? 'r' : a) + '" data-v="' + esc(e.id) + '"';
    return '<div class="h5tk' + (p === 'batal' ? ' off' : '') + '" style="--c:' + tcol(e) + '"><button class="l" ' + tgt + '><span class="ph" style="' + phBand(e) + '"><span class="tg">' + stTag(e) + '</span>' + (p === 'batal' ? '<span class="cap">' + L('DIBATALKAN', 'CANCELLED') + '</span>' : '') + '</span><span class="pp"><b>' + esc(e.nama) + '</b>' +
      '<span class="rt"><span><small>' + L('MULAI', 'FROM') + '</small><i>' + fd(e.mulai) + '</i></span><em>' + I.route + '</em><span><small>' + L('SELESAI', 'TO') + '</small><i>' + fd(e.selesai || e.mulai) + '</i></span><span class="lk"><small>' + L('LOKASI', 'PLACE') + '</small><i>' + esc(e.lokasi || '—') + '</i></span></span>' +
      '<span class="f">' + avs(e) + '<span>' + (e.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + days(e) + L(' hari', ' days') + '</span></span></span></button>' +
      '<button class="r" ' + tgt + '>' + stub(e) + '<span class="bcw">' + bcode(e.id) + '</span></button>' + (e.own === me() ? '<button class="h5dd" data-e5="mn" data-v="' + esc(e.id) + '" aria-label="Menu">⋯</button>' : '') + '</div>';
  }
  var CAL = {m: '', d: ''};
  function calHTML() {
    var t = today(); if (!CAL.m) CAL.m = t.substr(0, 7); var y = +CAL.m.substr(0, 4), mo = +CAL.m.substr(5, 2) - 1, first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0), off = (first.getDay() + 6) % 7, s0 = new Date(y, mo, 1 - off), ms = iso(first), me0 = iso(last);
    var E = hev().filter(function (e) { return !e.batal && e.mulai && e.mulai <= me0 && (e.selesai || e.mulai) >= ms; }), nW = Math.ceil((off + last.getDate()) / 7), h = '';
    var head = '<div class="h5cal-h"><button data-e5="hcm" data-v="-1">‹</button><span><b>' + MS[mo] + ' ' + y + '</b><small>' + E.length + ' event · ' + L('terpakai ', 'spent ') + jt(sum(E.filter(function (e) { return e.status === 'aktif'; }), usd)) + '</small></span><button data-e5="hcm" data-v="1">›</button></div><div class="h5cal-w">' + ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>';
    for (var w = 0; w < nW; w++) {
      var ws = new Date(s0); ws.setDate(ws.getDate() + w * 7); var wsI = iso(ws), we = new Date(ws); we.setDate(we.getDate() + 6); var weI = iso(we), cells = '', bars = '', lanes = [];
      for (var k = 0; k < 7; k++) { var dI = add(wsI, k), dx = D(dI), out = dx.getMonth() !== mo; cells += '<button class="' + (out ? 'o ' : '') + (dI === t ? 'td ' : '') + (dI === CAL.d ? 'sel' : '') + '" data-e5="hcd" data-v="' + dI + '" style="grid-column:' + (k + 1) + '">' + dx.getDate() + '</button>'; }
      E.filter(function (e) { return e.mulai <= weI && (e.selesai || e.mulai) >= wsI; }).sort(function (a, b) { return a.mulai < b.mulai ? -1 : 1; }).forEach(function (e) {
        var a0 = e.mulai < wsI ? 0 : dd(wsI, e.mulai), a1 = (e.selesai || e.mulai) > weI ? 6 : dd(wsI, e.selesai || e.mulai), ln = 0; while (lanes[ln] != null && lanes[ln] >= a0) ln++; lanes[ln] = a1; if (ln > 2) return;
        bars += '<button class="bar' + (e.status !== 'aktif' ? ' pl' : '') + (e.mulai < wsI ? ' cl' : '') + ((e.selesai || e.mulai) > weI ? ' cr' : '') + '" data-e5="hcd" data-v="' + (e.mulai < wsI ? wsI : e.mulai) + '" style="grid-column:' + (a0 + 1) + '/' + (a1 + 2) + ';grid-row:' + (ln + 2) + ';--c:' + tcol(e) + '">' + (e.mulai >= wsI || a0 === 0 ? esc(e.nama) : '') + '</button>';
      });
      h += '<div class="h5cal-r">' + cells + bars + '</div>';
    }
    var sel = '';
    if (CAL.d) { var SE = hev().filter(function (e) { return !e.batal && e.mulai <= CAL.d && (e.selesai || e.mulai) >= CAL.d; }); sel = '<div class="h5cal-s"><b>' + fd(CAL.d) + ' ' + CAL.d.substr(0, 4) + '</b>' + (SE.length ? SE.map(function (e) { var p = hph(e); return '<button data-e5="' + (e.status !== 'aktif' ? 'p' : p === 'close' || p === 'final' ? 'r' : 'd') + '" data-v="' + esc(e.id) + '"><i style="background:' + tcol(e) + '"></i><span>' + esc(e.nama) + '<small>' + HL[p] + ' · ' + dateRange(e) + '</small></span><em>›</em></button>'; }).join('') : '<small>' + L('Tidak ada event di tanggal ini.', 'No events on this day.') + '</small>') + '</div>'; }
    return '<div class="h5cal" id="h5cal">' + head + h + sel + '</div>';
  }
  (function () { var x0 = null; document.addEventListener('pointerdown', function (ev) { x0 = ev.target.closest && ev.target.closest('#h5cal') ? ev.clientX : null; }); document.addEventListener('pointerup', function (ev) { if (x0 == null) return; var dx = ev.clientX - x0; x0 = null; if (Math.abs(dx) > 60) { calMove(dx < 0 ? 1 : -1); } }); })();
  function calMove(n) { var y = +CAL.m.substr(0, 4), m = +CAL.m.substr(5, 2) - 1 + n, d = new Date(y, m, 1); CAL.m = iso(d).substr(0, 7); CAL.d = ''; var c = $('#h5cal'); if (c) c.outerHTML = calHTML(); }
  function hmTop() {
    var h = '<div class="h5top">';
    return h + calHTML() + '</div>';
  }
  function hAct3(a, v) {
    if (a === 'hcm') { calMove(+v); return true; }
    if (a === 'hcd') { CAL.d = CAL.d === v ? '' : v; var c = $('#h5cal'); if (c) c.outerHTML = calHTML(); return true; }
    return false;
  }

  /* ===== v5.3.7: halaman event gabungan (tiket + strip + 4 ikon + laporan) ===== */
  I.cat = P('<path d="M12 5v14M5 12h14"/>');
  I.coin = P('<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10c0-1 1-1.6 2.5-1.6s2.5.6 2.5 1.6-1 1.4-2.5 1.6-2.5.6-2.5 1.6 1 1.6 2.5 1.6 2.5-.6 2.5-1.6"/>');
  function tktPg(e) {
    var own = e.own === me(), t = tkt(e), tg = own ? 'data-e5="hcov" data-v="' + esc(e.id) + '"' : '';
    t = t.replace(/<button class="l" [^>]*>/, '<button class="l" ' + tg + '>').replace(/<button class="r" [^>]*>/, '<button class="r" ' + tg + '>').replace(/<button class="h5dd"[^>]*>[^<]*<\/button>/, '');
    if (own) t = t.replace('<span class="tg">', '<span class="cam">' + I.img + '</span><span class="tg">');
    return t.replace('class="h5tk', 'class="h5tk pg');
  }
  function stripPg(e, d) {
    var T = d.T, U = d.pre ? 0 : d.Uu, pc = T ? U / T * 100 : 0, over = U > T, lf = Math.max(1, dd(today(), e.selesai || e.mulai) + 1), run = d.ph === 'run';
    return '<div class="h5st"><div class="n"><span><small>' + L('TERPAKAI', 'USED') + '</small><b>' + rp(U) + '</b></span><span><small>PAGU</small><b>' + rp(T) + '</b></span><span><small>' + (over ? L('LEBIH', 'OVER') : L('SISA', 'LEFT')) + '</small><b class="' + (over ? 'bad' : 'ok') + '">' + rp(Math.abs(T - U)) + '</b></span></div>' +
      '<div class="bar"><i class="' + (over ? 'ov' : '') + '" style="width:' + Math.min(100, pc) + '%"></i>' + (run ? '<em style="left:' + Math.min(100, d.dn / d.n * 100) + '%"></em>' : '') + '</div>' +
      '<small class="s">' + Math.round(pc) + L('% terpakai', '% used') + (run ? ' · ' + L('hari ke-', 'day ') + d.dn + '/' + d.n + ' · ' + L('sisa per hari ', 'left per day ') + jt(Math.max(0, T - U) / lf) : '') + '</small></div>';
  }
  function infoPg(e, d) {
    var lk = e.lnk || [], locked = lzPh(e) === 'final' && e.batal;
    return '<div class="h5if"><span>' + L('Sumber: ', 'Funds: ') + '<b>' + esc(d.src || L('Uang bulanan', 'Monthly money')) + '</b></span>' + (d.jenis ? '<span>' + esc(d.jenis) + '</span>' : '') +
      lk.map(function (l, i) { return '<button data-e5="lnko" data-v="' + esc(e.id) + '" data-n="' + i + '">' + I.link + esc(l.l) + '</button>'; }).join('') + (locked ? '' : '<button class="add" data-e5="lnka" data-v="' + esc(e.id) + '">+ ' + L('Tautan', 'Link') + '</button>') + '</div>';
  }
  function bannerPg(e) {
    var p = lzPh(e), mine = e.own === me(), h = '';
    if (e.batal) h += '<div class="b5wn">' + IC.bell + '<div><b>' + L('Dibatalkan', 'Cancelled') + '</b> ' + L('oleh ', 'by ') + esc(e.batal.oleh) + ' · ' + fd(e.batal.tgl) + '. ' + L('Transaksi tetap di event dan tidak masuk budget bulanan.', 'Transactions stay in the event.') + '</div></div>';
    if (!e.batal && e.fp && !e.fin) { var pn = partner(e.own); h += mine ? '<div class="h5fin sg"><span>' + I.lock + '<div><b>' + L('Menunggu tanda tangan ', 'Awaiting signature from ') + esc(pn) + '</b><small>' + L('Diajukan ', 'Sent ') + fd(e.fp.tgl) + L(' · laporan disahkan setelah ia tanda tangan', ' · FINAL after they sign') + '</small></div></span><button data-e5="fpull" data-v="' + esc(e.id) + '">' + L('Tarik kembali', 'Pull back') + '</button></div>' : '<div class="h5fin sg"><span>' + I.lock + '<div><b>' + L('Laporan menunggu tanda tanganmu', 'Report awaiting your signature') + '</b><small>' + esc(e.own) + L(' mengajukan finalisasi ', ' requested finalizing ') + fd(e.fp.tgl) + L(' · cek angka lalu tanda tangani', ' · check the numbers, then sign') + '</small></div></span><button data-e5="fsign" data-v="' + esc(e.id) + '">' + L('Tanda tangani', 'Sign') + '</button><button class="gh" data-e5="fsno" data-v="' + esc(e.id) + '">' + L('Minta ubah', 'Request changes') + '</button></div>'; }
    if (!e.batal && e.fpr && !e.fp && !e.fin && p === 'close' && mine) h += '<div class="b5wn">' + IC.bell + '<div><b>' + esc(e.fpr.oleh) + L(' meminta perbaikan', ' requested changes') + '</b> · ' + fd(e.fpr.tgl) + L('. Perbaiki lalu ajukan finalisasi lagi.', '. Fix and submit again.') + '</div></div>';
    if (!e.batal && p === 'close' && !e.fin && !e.fp) h += '<div class="h5fin"><span>' + I.lock + '<div><b>' + L('Masa tutup: ', 'Closing: ') + closeLeft(e) + L(' hari lagi dikunci', ' days to lock') + '</b><small>' + L('Masukkan transaksi yang telat, lalu finalisasi', 'Add late entries, then finalize') + '</small></div></span>' + (mine ? '<button data-e5="fin" data-v="' + esc(e.id) + '">' + L('Finalisasi', 'Finalize') + '</button>' : '') + '</div>';
    return h;
  }
  function nowPg(e, d) {
    if (d.ph !== 'run') return ''; var t = today(), ag = (e.ag || []).filter(function (a) { return a.d === t; }).sort(function (a, b) { return a.t < b.t ? -1 : 1; }), tt = txs(e).filter(function (x) { return x.Waktu.substr(0, 10) === t; }), tot = sum(tt, function (x) { return +x.Jumlah; }), nm = new Date().getHours() * 60 + new Date().getMinutes();
    return '<div class="h5nw"><div class="t"><b>' + L('Hari ini · hari ke-', 'Today · day ') + d.dn + '</b><span>' + tt.length + L(' transaksi · ', ' entries · ') + jt(tot) + '</span></div>' + (ag.length ? ag.map(function (a) { var m = +a.t.substr(0, 2) * 60 + +a.t.substr(3, 2); return '<div class="r' + (m <= nm ? ' pst' : '') + '"><em>' + esc(a.t) + '</em><span><b>' + esc(a.n) + '</b>' + (a.l ? '<small>' + esc(a.l) + '</small>' : '') + '</span></div>'; }).join('') : '<div class="r"><span><small>' + L('Tidak ada agenda hari ini', 'No agenda today') + '</small></span></div>') + '</div>';
  }
  function biayaPg(e, d) {
    var gs = [], run = d.ph === 'run', df = run ? d.dn / d.n : d.ph === 'up' || d.pre ? 0 : 1; (e.pos || []).forEach(function (x) { if (gs.indexOf(x.g) < 0) gs.push(x.g); }); var un = used(e, '_'), can = canLog(e);
    return '<div class="lz-h" id="lz-bi"><h3>' + L('Biaya per pos', 'Costs by line') + '</h3>' + (can ? '<button class="h5ad" data-e5="fc" data-v="' + esc(e.id) + '">+ ' + L('Catat', 'Record') + '</button>' : '<span>' + (e.pos || []).length + ' pos</span>') + '</div><div class="a5c a5sec b5sec">' +
      (gs.length ? gs.map(function (g) { var gl = e.pos.filter(function (x) { return x.g === g; }); return '<div class="b5gh">' + esc(g) + '<b>' + (d.pre ? '' : jt(sum(gl, function (x) { return used(e, x.id); })) + ' / ') + jt(sum(gl, pagu)) + '</b></div>' + gl.map(function (x) { return posRow(e, x, df); }).join(''); }).join('') : '<div class="lz-em">' + L('Belum ada pos biaya', 'No cost lines') + '</div>') +
      (un ? '<div class="b5kv"><span>' + L('Di luar rencana', 'Off-plan') + '</span><b>' + jt(un) + '</b></div>' : '') + '</div>';
  }
  var CKN = {eid: '', i: null, n: '', d: '', ak: '', rem: 3, pic: '', off: 0};
  function ckRead() { var n0 = $('#e5ckn'), d0 = $('#e5ckd'), e = get(CKN.eid); if (n0) CKN.n = n0.value; if (d0 && d0.value) CKN.d = d0.value; if (e && CKN.off != null && CKN.d !== add(ckBase(e, CKN.ak), -CKN.off)) CKN.off = ckOff(e, CKN.ak, CKN.d); }
  function ckSheet(e) {
    var edit = CKN.i != null, dv = CKN.d || dueClamp(ckBase(e, CKN.ak)), late = dv < today() && !(edit && (e.cl[CKN.i] || {}).ok);
    return '<h3>' + (edit ? L('Ubah checklist', 'Edit checklist') : L('Tambah checklist', 'Add checklist')) + '</h3><div class="m-sub">' + esc(e.nama) + ' · ' + L('mulai ', 'starts ') + fd(e.mulai) + '</div><label class="h5lb">' + L('Nama persiapan', 'Task') + '</label><input class="h5in" id="e5ckn" placeholder="' + L('mis. Cetak tiket', 'e.g. Print tickets') + '" value="' + esc(CKN.n) + '">' +
      '<label class="h5lb">' + L('Untuk agenda', 'For agenda') + '</label><div class="b5qch e5ch"><button data-e5="hckak" data-v="" class="' + (!CKN.ak ? 'on' : '') + '">' + L('Umum', 'General') + '</button>' + (e.ag || []).map(function (a) { return '<button data-e5="hckak" data-v="' + esc(a.id || '') + '" class="' + (CKN.ak === a.id ? 'on' : '') + '">' + esc(a.n) + '</button>'; }).join('') + '</div>' +
      '<label class="h5lb">' + L('Tenggat', 'Due date') + '<small class="h5hn">' + L('batas selesainya persiapan ini', 'when this must be done') + '</small></label><input class="h5in" id="e5ckd" type="date" value="' + esc(dv) + '">' + dueChips(e, CKN.ak, dv, 'hckd') + (late ? '<div class="h5wn">' + L('Tanggal ini sudah lewat, jadi tampil terlewat.', 'This date has passed, so it shows as overdue.') + '</div>' : '') +
      '<label class="h5lb">' + L('Pengingat', 'Reminder') + '</label>' + remChips(CKN.rem, 'hckr') +
      (e.shared ? '<label class="h5lb">' + L('Penanggung jawab', 'Owner') + '</label><div class="b5qch e5ch">' + (e.who && e.who.length ? e.who : users()).map(function (w) { return '<button data-e5="hckp" data-v="' + esc(w) + '" class="' + (CKN.pic === w ? 'on' : '') + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '') +
      Z.foot(edit ? '<button class="x-b2" data-e5="hckdel" data-v="' + esc(e.id) + '">' + L('Hapus', 'Delete') + '</button>' : '<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="hcksave" data-v="' + esc(e.id) + '">' + L('Simpan', 'Save') + '</button>');
  }
  function ckFix(e) {
    var t = today(), od = (e.cl || []).map(function (c, i) { return {c: c, i: i}; }).filter(function (q) { return !q.c.ok && q.c.d < t; }), chips = [[L('Hari ini', 'Today'), 't'], [L('Besok', 'Tomorrow'), 'b'], ['H-3', 'h3'], ['H-1', 'h1'], [L('Hari H', 'Day D'), 'h0']];
    return '<h3>' + L('Atur ulang tenggat', 'Reset due dates') + '</h3><div class="m-sub">' + od.length + L(' checklist terlewat', ' overdue items') + '</div><div class="lz-card h5fxl">' + od.map(function (q) { return '<div class="b5kv"><span>' + esc(q.c.n) + '</span><b>' + fd(q.c.d) + '</b></div>'; }).join('') + '</div>' +
      '<label class="h5lb">' + L('Pindahkan semua ke', 'Move all to') + '</label><div class="b5qch e5ch">' + chips.map(function (c) { return '<button data-e5="hckfx" data-v="' + esc(e.id) + '" data-n="' + c[1] + '">' + c[0] + '</button>'; }).join('') + '</div>' +
      '<button class="b5btn" style="margin-top:10px;width:100%" data-e5="hckfx" data-v="' + esc(e.id) + '" data-n="ok">' + L('Tandai semua selesai', 'Mark all done') + '</button><div class="h5hn" style="margin-top:8px">' + L('Tanggal yang sudah lewat otomatis dimajukan ke hari ini. Tiap item tetap bisa diubah lewat ikon pensil.', 'Dates already past move up to today. Each item can still be edited with the pencil.') + '</div>';
  }
  function hAct4(a, v, b) {
    if (a === 'hjmp') { var el = $('#lz-' + b.getAttribute('data-j')); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); return true; }
    if (a === 'hckadd') { var e = get(v); if (e) { CKN = {eid: v, i: null, n: '', d: dueClamp(ckBase(e, '')), ak: '', rem: 3, pic: me(), off: null}; CKN.off = ckOff(e, '', CKN.d); reshow(ckSheet(e)); } return true; }
    if (a === 'hcke') { var e0 = get(v), c0 = e0 && (e0.cl || [])[+b.getAttribute('data-n')]; if (c0) { CKN = {eid: v, i: +b.getAttribute('data-n'), n: c0.n, d: c0.d, ak: c0.ak || '', rem: c0.rem == null ? 3 : c0.rem, pic: c0.pic || me(), off: null}; CKN.off = ckOff(e0, CKN.ak, CKN.d); reshow(ckSheet(e0)); } return true; }
    if (a === 'hckak' || a === 'hckd' || a === 'hckr' || a === 'hckp') { ckRead(); var ee = get(CKN.eid); if (a === 'hckak') { CKN.ak = v; if (CKN.off != null) CKN.d = add(ckBase(ee, v), -CKN.off); } else if (a === 'hckd') { CKN.off = +v; CKN.d = add(ckBase(ee, CKN.ak), -(+v)); } else if (a === 'hckr') CKN.rem = +v; else CKN.pic = v; Z.resheet(ckSheet(ee)); return true; }
    if (a === 'hcksave') { ckRead(); var e1 = get(v); if (!e1) return true; if (!CKN.n.trim()) { toast(L('Isi nama persiapan', 'Enter a task')); return true; } var x = clone(e1); x.cl = x.cl || []; var dnew = CKN.d || dueClamp(ckBase(e1, CKN.ak));
      if (CKN.i != null && x.cl[CKN.i]) { var c1 = x.cl[CKN.i]; c1.n = CKN.n.trim(); c1.d = dnew; c1.rem = CKN.rem; c1.ak = CKN.ak || ''; if (e1.shared) c1.pic = CKN.pic || c1.pic; } else x.cl.push({n: CKN.n.trim(), d: dnew, ok: 0, pic: CKN.pic || me(), rem: CKN.rem, ak: CKN.ak || ''});
      put(x, true); Z.close(); rer(); toast(CKN.i != null ? L('Checklist diubah', 'Checklist updated') : L('Checklist ditambahkan', 'Checklist added')); return true; }
    if (a === 'hckdel') { var e2 = get(v); if (!e2 || CKN.i == null) return true; var x2 = clone(e2); x2.cl.splice(CKN.i, 1); put(x2, true); Z.close(); rer(); toast(L('Checklist dihapus', 'Checklist deleted')); return true; }
    if (a === 'hckfix') { var e3 = get(v); if (e3) reshow(ckFix(e3)); return true; }
    if (a === 'hckfx') { var e4 = get(v), m = b.getAttribute('data-n'); if (!e4) return true; var x4 = clone(e4), t4 = today(), nd = m === 't' ? t4 : m === 'b' ? add(t4, 1) : m === 'h3' ? add(e4.mulai, -3) : m === 'h1' ? add(e4.mulai, -1) : e4.mulai; if (m !== 'ok' && nd < t4) nd = t4; var cnt = 0;
      x4.cl.forEach(function (c) { if (!c.ok && c.d < t4) { cnt++; if (m === 'ok') { c.ok = 1; c.oleh = me(); } else c.d = nd; } }); put(x4, true); Z.close(); rer(); toast(cnt + L(m === 'ok' ? ' checklist ditandai selesai' : ' tenggat diatur ulang', m === 'ok' ? ' items marked done' : ' due dates reset')); return true; }
    return false;
  }

  /* ===== v5.4.4: halaman event bertab ===== */
  var TB = {};
  function tabsOf(e) { var p = lzPh(e); return p === 'pre' || p === 'up' ? ['inf', 'ang', 'ag', 'tx'] : ['inf', 'ang', 'ag', 'rv', 'tx', 'sah']; }
  function tabOf(e) { var ts = tabsOf(e), t = TB[e.id], p = lzPh(e); if (t && ts.indexOf(t) >= 0) return t; return e.batal ? 'inf' : p === 'close' ? 'sah' : p === 'final' ? 'inf' : 'ag'; }
  var TBN = {inf: ['Info', 'Info'], ang: ['Anggaran', 'Budget'], ag: ['Agenda', 'Agenda'], rv: ['Review', 'Review'], tx: ['Transaksi', 'Spending'], sah: ['Sah', 'Sign']};
  function tabBar(e) { var t = tabOf(e); return '<div class="h5tb" id="h5tb">' + tabsOf(e).map(function (k) { return '<button data-e5="htab" data-v="' + esc(e.id) + '" data-t="' + k + '" class="' + (k === t ? 'on' : '') + '">' + L(TBN[k][0], TBN[k][1]) + '</button>'; }).join('') + '</div>'; }
  function fundRow(e, can) { var f = fund(e); if (!f) return ''; var ok = f.gap <= 0, oth = Object.keys(f.by)[0];
    return '<div class="h5fd ' + (ok ? 'ok' : 'bad') + '"><div><small>' + L('DANA DI ', 'FUNDS IN ') + esc(srcLab(e)).toUpperCase() + '</small><b>' + rp(f.avail) + '</b></div><div class="r"><small>' + L('KEBUTUHAN', 'NEEDED') + '</small><b>' + rp(f.need) + '</b></div><em>' + (ok ? L('Terdanai', 'Funded') : L('Belum terdanai · kurang ', 'Not funded · short ') + rp(f.gap)) + '</em>' + (can ? '<span class="bt"><button data-e5="hfi" data-v="' + esc(e.id) + '">' + L('Isi dana', 'Add funds') + '</button>' + (f.owe > 0 ? '<button data-e5="hfg" data-v="' + esc(e.id) + '">' + L('Ganti biaya ', 'Reimburse ') + jt(f.owe) + '</button>' : '') + '</span>' : '') + '</div>'; }
  function stripPg2(e, d) { var h = stripPg(e, d), can = canLog(e); return h.replace(/<\/div>$/, '<button class="h5cat' + (can ? '' : ' dim') + '" data-e5="' + (can ? 'fc' : 'lzno') + '" data-v="' + esc(e.id) + '">' + I.cat + L('Catat', 'Record') + '</button>' + fundRow(e, can) + '</div>'); }
  function tInf(e, d) {
    var nAg = (e.ag || []).length, kv = [[L('Pemilik', 'Owner'), esc(e.own) + (e.shared ? L(' · bersama', ' · shared') : L(' · pribadi', ' · personal'))], [L('Peserta', 'People'), esc(d.who.join(', '))], [L('Sumber dana', 'Funds'), esc(d.src || L('Uang bulanan', 'Monthly money'))], ].concat(d.oth && d.oth.t > 0 ? Object.keys(d.oth.by).map(function (k) { return [L('Sudah dibayar dari ', 'Already paid from ') + esc(k), rp(d.oth.by[k])]; }).concat([[L('Saran transfer', 'Suggested transfer'), esc(d.srcn) + ' → ' + Object.keys(d.oth.by).map(function (k) { return esc(k) + ' ' + rp(d.oth.by[k]); }).join(', ')]]) : []).concat([ [L('Kegiatan', 'Activities'), nAg + L(' agenda · ', ' items · ') + d.n + L(' hari', ' days')], [L('Lokasi', 'Place'), esc(d.lokasi || '—')], [L('Jenis', 'Type'), esc(d.jenis || '—') + (d.tag ? ' · ' + esc(d.tag) : '')]]);
    return '<div class="lz-h"><h3>' + L('Informasi event', 'Event info') + '</h3></div><div class="lz-card h5kv">' + kv.map(function (r) { return '<div><small>' + r[0].toUpperCase() + '</small><b>' + r[1] + '</b></div>'; }).join('') + '</div>' +
      '<div class="lz-h"><h3>' + L('Tautan', 'Links') + '</h3></div>' + infoPg(e, d).replace(/<span>[^<]*<b>[^<]*<\/b><\/span>/, '').replace(/^<div class="h5if">(<span>[^<]*<\/span>)?/, '<div class="h5if">') +
      '<div class="lz-h"><h3>' + L('Info tambahan', 'Notes & alerts') + '</h3></div><div class="lz-card">' + lzNotes(e, d).map(function (n) { return '<div class="lz-nt ' + n[0] + '"><i></i><span>' + esc(n[1]) + '</span></div>'; }).join('') + '</div>';
  }
  function tAng(e, d) {
    var c3 = lzCards(e, d).match(/<div class="lz-c"><h4>[^<]*(PER KATEGORI|BY CATEGORY)<\/h4>[\s\S]*?<\/div><\/div>(?=<div class="lz-c">)/);
    return '<div class="lz-h"><h3>' + L('Per kategori', 'By category') + '</h3></div><div class="lz-card h5cat3">' + (c3 ? c3[0].replace(/^<div class="lz-c"><h4>[^<]*<\/h4>/, '').replace(/<\/div>$/, '') : '') + '</div>' + biayaPg(e, d);
  }
  function tidyCard(e) {
    var p = lzPh(e), eid = esc(e.id), xps = (e.ag || []).filter(function (a) { return a.xp; }), na = txs(e).filter(function (x) { return !x._ag; }), h = '';
    if (p !== 'run' && p !== 'close') return '';
    if (xps.length || na.length) h += '<div class="lz-h"><h3>' + L('Rapikan', 'Tidy up') + '</h3><span>' + (xps.length + na.length) + '</span></div><div class="lz-card">' + xps.map(function (a) { return '<div class="h5tdy"><span><b>' + esc(a.n) + '</b><small>' + L('di luar rencana · ', 'off-plan · ') + fd(a.d) + ' · ' + jt(usedAg(e, a.id)) + '</small></span><button data-e5="hxren" data-v="' + eid + '" data-n="' + esc(a.id) + '">' + L('Nama', 'Name') + '</button><button data-e5="hxmrg" data-v="' + eid + '" data-n="' + esc(a.id) + '">' + L('Gabung', 'Merge') + '</button></div>'; }).join('') + na.map(function (x) { return '<div class="h5tdy"><span><b>' + esc(x.Barang || x.Toko || x.SubKategori || '-') + '</b><small>' + L('tanpa agenda · ', 'no agenda · ') + fd(x.Waktu.substr(0, 10)) + ' · ' + jt(+x.Jumlah) + '</small></span><button data-e5="hxas" data-v="' + eid + '" data-n="' + esc(x.ID) + '">' + L('Pilih agenda', 'Pick agenda') + '</button></div>'; }).join('') + '</div>';
    return h;
  }
  var TD = null;
  function tdSheet() {
    var e = get(TD.eid); if (!e) return ''; var eid = esc(e.id), h, ag = agSorted(e).filter(function (a) { return a.id !== TD.id; }), chips = function (act, noU) { return '<div class="b5qch e5ch">' + ag.filter(function (a) { return !a.xp || act === 'hxat'; }).map(function (a) { return '<button data-e5="' + act + '" data-v="' + eid + '" data-n="' + esc(a.id) + '">H' + (dd(e.mulai, a.d) + 1) + ' ' + esc(a.t || '') + ' · ' + esc(a.n) + '</button>'; }).join('') + (noU ? '' : '<button data-e5="' + act + '" data-v="' + eid + '" data-n="u0">' + L('Umum / sepanjang event', 'General') + '</button>') + '</div>'; };
    if (TD.k === 'ren') h = '<h3>' + L('Ubah nama agenda', 'Rename agenda') + '</h3><label>' + L('Nama', 'Name') + '</label><input class="ti" id="e5xn" value="' + esc(TD.name || '') + '">' + Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="hxsv" data-v="' + eid + '">' + L('Simpan', 'Save') + '</button>');
    else if (TD.k === 'mrg') h = '<h3>' + L('Gabung ke agenda…', 'Merge into…') + '</h3><div class="m-sub">' + L('Semua transaksinya pindah ke agenda yang dipilih.', 'All its transactions move.') + '</div>' + chips('hxmt', 1) + Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<span></span>');
    else if (TD.k === 'as') h = '<h3>' + L('Masukkan ke agenda', 'Put into agenda') + '</h3>' + chips('hxat', 0) + Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<span></span>');
    else h = '<h3>' + L('Agenda di luar rencana', 'Off-plan agenda') + '</h3><div class="m-sub">' + L('Rencana & pagu tidak berubah. Biaya yang dicatat ke sini masuk sebagai realisasi.', 'Plan stays locked.') + '</div><label>' + L('Nama', 'Name') + '</label><input class="ti" id="e5xn" placeholder="' + L('mis. Tip sopir', 'e.g. Driver tip') + '"><label>' + L('Tanggal', 'Date') + '</label><input class="ti" type="date" id="e5xd" value="' + esc(TD.d) + '"><label>' + L('Jam (boleh kosong)', 'Time (optional)') + '</label><input class="ti" type="time" id="e5xt">' + Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="hxsv" data-v="' + eid + '">' + L('Simpan', 'Save') + '</button>');
    return h;
  }
  function moveTx(e, y, from, to) { y.links = y.links || {}; txs(e).forEach(function (t) { if (t._ag === from) y.links[t.ID] = 'a:' + to; }); }
  function tAg(e, d) {
    var n = e.cl || [], done = n.filter(function (c) { return c.ok; }).length, locked = lzPh(e) === 'final';
    return (canLog(e) && (lzPh(e) === 'run' || lzPh(e) === 'close') ? '<button class="b5add" data-e5="hxnew" data-v="' + esc(e.id) + '">' + IC.plus + L('Agenda di luar rencana', 'Off-plan agenda') + '</button>' : '') + nowPg(e, d) + '<div class="h5ckb" id="lz-ck"><span>' + I.list + '<b>Checklist</b> ' + done + '/' + n.length + L(' selesai', ' done') + '</span>' + (locked ? '' : ((e.cl || []).filter(function (c) { return !c.ok && c.d < today(); }).length ? '<button class="h5ad bad" data-e5="hckfix" data-v="' + esc(e.id) + '">' + (e.cl || []).filter(function (c) { return !c.ok && c.d < today(); }).length + L(' terlewat · atur ulang', ' overdue · reset') + '</button>' : '') + '<button class="h5ad" data-e5="hckadd" data-v="' + esc(e.id) + '">+ ' + L('Tambah', 'Add') + '</button>') + '</div>' + lzDays(e, d)  + tidyCard(e);
  }
  function tTx(e, d) { var p = lzPh(e), all0 = txs(e).slice().reverse(), ft = fTf(e).tfs.slice().reverse(); return (p === 'pre' || p === 'up' ? '' : lzWho(e)) + (ft.length ? '<div class="lz-h"><h3>' + L('Pendanaan', 'Funding') + '</h3><span>' + ft.length + L(' transfer · tidak dihitung terpakai', ' transfers · not counted as spent') + '</span></div><div class="lz-card">' + ft.map(function (x) { var inn = x.DompetTujuan === e.src; return '<div class="b5kv"><span>' + fd(x.Waktu.substr(0, 10)) + ' · ' + (inn ? L('Isi dana', 'Funding') : L('Ganti biaya', 'Reimburse')) + '<small style="display:block;font-weight:400">' + esc(x.Dompet) + ' → ' + esc(x.DompetTujuan) + '</small></span><b style="color:var(' + (inn ? '--rc-in' : '--rc-out') + ')">' + rp(+x.Jumlah) + '</b></div>'; }).join('') + '</div>' : '') + '<div class="lz-h"><h3>' + L('Semua transaksi', 'All transactions') + '</h3><span>' + all0.length + ' · ' + jt(usd(e)) + '</span></div><div class="lz-card">' + (all0.length ? all0.map(function (x) { return lzTx(e, x); }).join('') : '<div class="lz-em">' + L('Belum ada transaksi', 'No transactions yet') + '</div>') + '</div>'; }
  function pageEv(e) {
    if ((e.ag || []).some(function (a) { return !a.id; })) { var ex = clone(e); ex.ag.forEach(function (a) { if (!a.id) a.id = rid('a'); }); put(ex, true); e = get(e.id); }
    var d = pdfData(e), t = tabOf(e), body = t === 'inf' ? tInf(e, d) : t === 'ang' ? tAng(e, d) : t === 'ag' ? tAg(e, d) : t === 'rv' ? lzRv(e, d) : t === 'tx' ? tTx(e, d) : lzSig(e, d);
    return '<div class="a5 e5 lz h5pgw">' + tktPg(e) + stripPg2(e, d) + bannerPg(e) + tabBar(e) + '<div class="h5tbody">' + body + '</div><div class="lz-ft">' + L('Diperbarui ', 'Updated ') + fd(today()) + ' · Do it</div></div>';
  }
  function hAct5(a, v, b) {
    if (a === 'hfi' || a === 'hfg') { var ef = get(v), ff = ef && fund(ef); if (!ef || !ff) return true; if (!canLog(ef)) { toast(L('Event ini tidak bisa dicatat lagi', 'This event is closed')); return true; }
      if (a === 'hfi') formOpen({jenis: 'Transfer', g5: 'none', dompetTujuan: ef.src, jumlah: ff.gap > 0 ? ff.gap : 0, tag: tagOf(ef), barang: L('Isi dana ', 'Funds for ') + ef.nama});
      else { var ko = Object.keys(ff.by).sort(function (x, y) { return ff.by[y] - ff.by[x]; })[0]; if (!ko) { toast(L('Tidak ada biaya yang perlu diganti', 'Nothing to reimburse')); return true; } formOpen({jenis: 'Transfer', g5: 'none', dompet: ef.src, dompetTujuan: ko, jumlah: ff.by[ko], tag: tagOf(ef), barang: L('Ganti biaya ', 'Reimburse ') + ef.nama}); }
      return true; }
    if (a === 'htab') { TB[v] = b.getAttribute('data-t'); var bar = $('#h5tb'), y0 = bar ? bar.getBoundingClientRect().top : 0; rer(); setTimeout(function () { var nb = $('#h5tb'); if (nb && y0 <= 90) { var st = document.scrollingElement || document.documentElement, sc = nb.parentNode; nb.scrollIntoView({block: 'start'}); } }, 30); return true; }
    if (a === 'hxnew' || a === 'hxren' || a === 'hxmrg' || a === 'hxas') { var ex = get(v); if (!ex) return true; var an = b.getAttribute('data-n'), at0 = (ex.ag || []).filter(function (q) { return q.id === an; })[0]; TD = {eid: v, id: a === 'hxas' ? '' : an, k: a === 'hxnew' ? 'new' : a === 'hxren' ? 'ren' : a === 'hxmrg' ? 'mrg' : 'as', tx: a === 'hxas' ? an : '', name: at0 ? at0.n : '', d: (function () { var t = today(), hi = ex.selesai || ex.mulai; return t < ex.mulai ? ex.mulai : t > hi ? hi : t; })()}; reshow(tdSheet()); return true; }
    if (a === 'hxsv') { var ey = get(v), nm0 = $('#e5xn'), nv = nm0 ? nm0.value.trim() : ''; if (!ey || !TD) return true; if (!nv) { toast(L('Isi nama dulu', 'Enter a name')); return true; } var y1 = clone(ey); if (TD.k === 'ren') { y1.ag.forEach(function (q) { if (q.id === TD.id) q.n = nv; }); } else { var dx = $('#e5xd'), tx0 = $('#e5xt'); y1.ag.push({id: rid('a'), d: dx && dx.value || TD.d, t: tx0 ? tx0.value : '', n: nv, l: '', p: [], xp: 1}); } put(y1, true); Z.close(); rer(); toast(L('Tersimpan', 'Saved')); return true; }
    if (a === 'hxmt') { var ez = get(v), to = b.getAttribute('data-n'); if (!ez || !TD) return true; var y2 = clone(ez); moveTx(ez, y2, TD.id, to); y2.ag = y2.ag.filter(function (q) { return q.id !== TD.id; }); put(y2, true); Z.close(); rer(); toast(L('Digabung', 'Merged')); return true; }
    if (a === 'hxat') { var eq = get(v), to2 = b.getAttribute('data-n'); if (!eq || !TD) return true; var y3 = clone(eq); y3.links = y3.links || {}; y3.links[TD.tx] = 'a:' + to2; put(y3, true); Z.close(); rer(); toast(L('Dimasukkan ke agenda', 'Assigned')); return true; }
    if (a === 'hro') { var k = b.getAttribute('data-k'); RO[k] = RO[k] ? 0 : 1; Z.resheet(repSheet(get(RO.eid))); return true; }
    if (a === 'hrgo' || a === 'hrpv') { var e2 = get(v), o = {}; ['inf', 'ang', 'ag', 'rv', 'tx', 'sah'].forEach(function (k) { o[k] = !!RO[k]; }); if (!e2 || !X.e5pdf) return true;
      if (a === 'hrgo') { Z.close(); X.e5pdf.share(e2, o); } else { var bx = $('#h5pv'); if (bx) bx.innerHTML = '<div class="h5pvw">' + L('Menyiapkan pratinjau…', 'Preparing preview…') + '</div>'; X.e5pdf.pages(X.e5.pdfData(e2), o).then(function (u) { var q = $('#h5pv'); if (q) q.innerHTML = u.map(function (s, i) { return '<img src="' + s + '" alt="' + L('Halaman ', 'Page ') + (i + 1) + '">'; }).join(''); }); } return true; }
    return false;
  }
  var RO = {};
  function repSheet(e) {
    var ph = lzPh(e), ts = [['inf', L('Informasi event', 'Event info'), L('Pemilik, peserta, sumber dana, tautan, info tambahan', 'Owner, people, funds, links')], ['ang', L('Keterpakaian anggaran', 'Budget use'), L('Per kategori dan per pos', 'By category and line')], ['ag', L('Agenda, biaya & checklist', 'Agenda, costs & checklist'), L('Per hari, termasuk review agenda', 'Per day, with agenda reviews')], ['rv', L('Review & dokumentasi', 'Review & photos'), L('Review keseluruhan dan foto', 'Overall review and photos')], ['tx', L('Transaksi', 'Transactions'), L('Daftar transaksi dan per orang', 'List and per person')], ['sah', L('Pengesahan', 'Approval'), L('Nota dan tanda tangan', 'Receipt and signatures')]];
    var on = ts.filter(function (x) { return RO[x[0]]; }).length;
    return '<h3>' + L('Bagikan laporan PDF', 'Share report PDF') + '</h3><div class="m-sub">' + esc(e.nama) + ' · ' + L('tiket sampul selalu ikut', 'the cover ticket is always included') + '</div><div class="h5ro">' + ts.map(function (x, i) { return '<button data-e5="hro" data-k="' + x[0] + '" class="' + (RO[x[0]] ? 'on' : '') + '"><em>' + ('0' + (i + 1)) + '</em><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span><i></i></button>'; }).join('') + '</div><button class="h5pvb" data-e5="hrpv" data-v="' + esc(e.id) + '">' + L('Lihat pratinjau', 'Preview') + '</button><div class="h5pv" id="h5pv"></div>' +
      Z.foot('<button class="x-b2" data-e5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-e5="' + (on ? 'hrgo' : 'close') + '" data-v="' + esc(e.id) + '">' + L('Bagikan PDF', 'Share PDF') + ' (' + on + ')</button>');
  }

  function index() { var t = {}, l = {}; all().forEach(function (e) { if (e.status === 'draf') return; var g = tagOf(e); if (g) t[g] = e.id; Object.keys(e.links || {}).forEach(function (k) { l[k] = e.id; }); }); return {t: t, l: l}; }
  X.e5 = {g4: {editing: function (id) { var x = get(id); W = x ? {id: id, step: 1, e: clone(x), edit: true} : {id: '', step: 0, e: null}; }, txs: txs, add: add, fd: fd, fdy: fdy, gGuess: gGuess, all: all, get: get, put: put, blank: blank, uniqTag: uniqTag, total: total, usd: usd, days: days, phase: phase, dateRange: dateRange, JN: JN, sgOf: sgOf, srcBal: srcBal, srcLab: srcLab, colOf: colOf, rid: rid, canSee: canSee, katOpts: katOpts, users: users, partner: partner, openPlan: function (id, step) { W = {id: '', step: 0, e: null}; Z.go('e5p', id); W.step = step || 0; rer(); window.scrollTo(0, 0); }, srcOpts: function () { return S.M.dompetAktif.filter(function (d) { return d.Pemilik === me(); }).map(function (d) { return d.Nama; }); }}, ph: hph, pdfData: pdfData, repList: function () { return hev().filter(function (e) { return !e.batal && !!(e.fin || e.fp); }).sort(function (a, b) { return (b.mulai || '') < (a.mulai || '') ? -1 : 1; }); }, pdfOpts: function () { return {inf: 1, ang: 1, ag: 1, rv: 1, tx: 1, sah: 1}; }, repSheetOf: function (id) { var e = get(id); if (!e) return; RO = {eid: id, inf: 1, ang: 1, ag: 1, rv: 1, tx: 1, sah: 1}; reshow(repSheet(e)); }, tagList: function () { return formEvents().filter(function (e) { var f = phase(e); return (f === 'run' || f === 'up') && tagOf(e); }).map(tagOf); }, pks: function (v) { if (!PED) return; PED._q = v; var l = $('#e5kl'); if (l) l.innerHTML = pkList(PED); }, fromTx: fromTx, syncTag: syncTag, agNew: agNew, agName: agNameQ, agList: agList, agSuggest: function (Q, aid) { var e = Q.e5 && get(Q.e5.e); if (e) agSuggest(Q, e, aid); }, pdfData: pdfData, page: function (id) { var e = get(id); return e ? pageEv(e) : ''; }, index: index, all: all, get: get, put: put, flush: flush, total: total, used: used, usd: usd, txs: txs, phase: phase, reminders: reminders, openRem: openRem, txEvent: txEvent, cashEvents: cashEvents,
    formEvents: formEvents, fAuto: fAuto, fPanel: fPanel, fPick: fPick, fVal: fVal, fSaved: fSaved, pick: pick, tagOf: tagOf, state: function () { return W; }};
  X.e5.g6 = {tkt: tktPg, canLog: canLog, phase: hph};
})();
