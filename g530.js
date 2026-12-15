if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['g530'] = '5.3.0';
/* Do it v5.3.0 - modul Dana Tujuan (HP). Disimpan sebagai rc tipe 'tujuan' (v:5). Terkumpul = saldo awal teralokasi + alokasi
   saldo bebas + setoran (Transfer ke akun penampung yang dihubungkan ke tujuan, links[txId] = 1) − penarikan (links = -1).
   Satu akun penampung boleh dibagi ke beberapa tujuan. Semua tujuan (pribadi juga) perlu persetujuan pasangan; perubahan
   target/tenggat/setoran/porsi juga. Setoran bulanan masuk Budget sebagai baris Tabungan otomatis (dibagi sesuai porsi
   untuk tujuan bersama). Tujuan lama (format v2) tetap terbaca dan diubah ke format baru saat pertama kali disimpan. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.x42 || !X.a5 || !X.rc) return;
  var S = X.S, C = X.C, esc = X.esc, Z = X.x42, A = X.a5, rc = X.rc, IC = A.IC;
  function L(a, b) { return S.pref && S.pref.lang === 'en' ? b : a; }
  function $(s) { return document.querySelector(s); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function P(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var I = {image: P('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'), shield: P('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'), plane: P('<path d="M10 14 3 11l1-2 7 1 4-6 2 1-2 7 5 3-1 2-6-1-3 5-2-1 1-6z"/>'),
    laptop: P('<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18"/>'), book: P('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'),
    car: P('<path d="M5 16V11l2-5h10l2 5v5M3 16h18M7 19v-3M17 19v-3"/>'), home: P('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-6h6v6"/>'),
    target: P('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'), trend: P('<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>'),
    cal: P('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'), chart: P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), warn: P('<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>'),
    wallet: P('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 9h15"/>'), piggy: P('<path d="M5 11a7 6 0 0 1 13-2h2v4l-2 1-1 3h-2l-1-2H9l-1 2H6l-1-3a4 4 0 0 1 0-3zM15 9h.01"/>'),
    star: P('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'), ok: P('<path d="M5 12l5 5 9-10"/>'), arch: P('<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10h14V9M10 13h4"/>'),
    wa: P('<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2 2.5 4.2 4.5 4.5l1.2-1.2 2 1-.6 1.6c-3.6.4-8-4-7.6-7.6l1.6-.6 1 2z"/>')};
  var TPL = [['dd', L('Dana darurat', 'Emergency'), 'shield', '#2f7a58'], ['lib', L('Liburan / Event', 'Trip / event'), 'plane', '#2a62b0'], ['big', L('Barang besar', 'Big purchase'), 'laptop', '#7c4d96'], ['edu', L('Pendidikan', 'Education'), 'book', '#a04a6a'], ['veh', L('Kendaraan', 'Vehicle'), 'car', '#9a7426'], ['own', L('Lainnya', 'Other'), 'target', '#5b4a86']];
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var rp = A.rp, hid = A.hid;
  function jt(n) { if (hid()) return '•••'; if (!n) return '0'; var a = Math.abs(n), s = n < 0 ? '−' : ''; return s + (a >= 1e6 ? (Math.round(a / 1e4) / 100).toString().replace(/\.?0+$/, '').replace('.', ',') + 'jt' : Math.round(a / 1e3) + 'rb'); }
  function num(v) { return Math.max(0, Math.round(+String(v == null ? '' : v).replace(/[^\d]/g, '')) || 0); }
  function sum(a, f) { return a.reduce(function (t, x) { return t + (f(x) || 0); }, 0); }
  function today() { return C.todayLocal(); }
  function D(s) { return new Date(String(s).substr(0, 10) + 'T00:00'); }
  function dd(a, b) { return Math.round((D(b) - D(a)) / 864e5); }
  function ym(s) { return String(s || '').substr(0, 7); }
  function mAdd(k, n) { var y = +k.substr(0, 4), m = +k.substr(5, 2) - 1 + n; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + p2(m + 1); }
  function mDiff(a, b) { return (+b.substr(0, 4) - +a.substr(0, 4)) * 12 + (+b.substr(5, 2) - +a.substr(5, 2)); }
  function my(s) { return s ? MS[+s.substr(5, 2) - 1] + ' ' + s.substr(0, 4) : '–'; }
  function fd(s) { if (!s) return '-'; var x = D(s); return x.getDate() + ' ' + MS[x.getMonth()]; }
  function me() { return S.cfg && S.cfg.user || ''; }
  function users() { return S.M && S.M.users && S.M.users.length ? S.M.users : [me()]; }
  function partner(o) { return users().filter(function (u) { return u !== o; })[0] || ''; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t) { if (X.toast) X.toast(t); }
  function cfg() { return X.s5 ? X.s5.get() : {gday: 25, gsh: 50, lead: 2, wam: 'ask'}; }
  function tplOf(g) { return TPL.filter(function (t) { return t[0] === g.tpl; })[0] || TPL[5]; }
  function icOf(g) { return I[g.ic] || I[tplOf(g)[2]] || I.target; }
  function colOf(g) { return g.col || tplOf(g)[3]; }

  /* ===================== saldo akun ===================== */
  var BC = {k: '', v: {}};
  function bal() {
    var k = Object.keys(S.tx).length + '|' + (S.rev || 0); if (BC.k === k) return BC.v; var o = {};
    try { C.walletBalances(X.getLines(), S.M, null).forEach(function (w) { o[w.nama] = w.saldo; }); } catch (e) {}
    BC = {k: k, v: o}; return o;
  }
  function myAccs() { return (S.M.dompetAktif || []).filter(function (d) { return d.Pemilik === me(); }); }

  /* ===================== penyimpanan ===================== */
  var PK = 'doit_g5p', PEND = lsGet(PK, {}), BUSY = {}, FT = null;
  function norm(g) {
    if (g.v === 5) return g;
    var B = bal(), accs = g.dompet || [], a0 = sum(accs, function (n) { return B[n] || 0; }) + (+g.awal || 0) + sum(g.setoran || [], function (s) { return +s.jumlah || 0; }), t = +g.target || 0;
    var ml = g.tenggat ? Math.max(1, mDiff(ym(today()), ym(g.tenggat)) + 1) : 12;
    return Object.assign({}, g, {v: 0, old: 1, own: g._oleh || g.oleh || me(), shared: 1, sh: 50, status: 'aktif', akun: accs[0] || '', a0: a0, set: Math.ceil(Math.max(0, t - a0) / ml / 50000) * 50000 || 50000, day: 25, mulai: today(), links: {}, al: [], tpl: 'own'});
  }
  function all() {
    var o = {}; rc.list('tujuan').forEach(function (g) { if (g.aktif !== false) o[g.id] = g; });
    Object.keys(PEND).forEach(function (id) { if (PEND[id].aktif === false) delete o[id]; else o[id] = Object.assign({}, PEND[id], {id: id}); });
    return Object.keys(o).map(function (id) { return norm(o[id]); });
  }
  function get(id) { return all().filter(function (g) { return g.id === id; })[0] || null; }
  function put(g, now) {
    var id = g.id || ('G5' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase()), c0 = cur(g), x = clone(g);
    Object.keys(x).forEach(function (k) { if (k.charAt(0) === '_') delete x[k]; }); delete x.id;
    if (x.old) { x.a0 = Math.round(c0); x.links = {}; x.al = []; delete x.old; }
    x.v = 5; x.dompet = []; x.setoran = []; x.awal = Math.round(c0); x.target = +x.target || 0; x.aktif = x.aktif !== false; x.t = Date.now();
    PEND[id] = x; lsSet(PK, PEND); clearTimeout(FT); FT = setTimeout(flush, now ? 10 : 900); return id;
  }
  function flush() { Object.keys(PEND).forEach(function (id) { if (BUSY[id]) return; var d = PEND[id]; BUSY[id] = 1; rc.save('tujuan', d, id).then(function () { if (PEND[id] === d) { delete PEND[id]; lsSet(PK, PEND); } }, function () {}).then(function () { delete BUSY[id]; }); }); }
  setInterval(function () { if (Object.keys(PEND).length && navigator.onLine !== false) flush(); }, 30000);
  window.addEventListener('online', flush);

  /* ===================== hitungan ===================== */
  function txOk(id) { var x = S.tx[id]; return x && x.Status === 'Aktif' ? x : null; }
  function cur(g) { if (g.old) return +g.a0 || 0; return (+g.a0 || 0) + sum(g.al || [], function (a) { return +a.a || 0; }) + sum(Object.keys(g.links || {}), function (id) { var x = txOk(id); return x ? (+g.links[id] || 0) * (+x.Jumlah || 0) : 0; }); }
  function isDone(g) { return +g.target > 0 && cur(g) >= +g.target; }
  function act(g) { return g.status === 'aktif' && !g.arsip; }
  function involved(g, u) { u = u || me(); return g.own === u || !!g.shared; }
  function share(g, u) { if (!g.shared) return u === g.own ? 100 : 0; var s = g.sh == null ? 50 : +g.sh; return u === g.own ? s : 100 - s; }
  function mine(g, u, set) { return Math.round((set == null ? +g.set || 0 : set) * share(g, u || me()) / 100); }
  function deps(g, k, u) { return sum(Object.keys(g.links || {}), function (id) { var x = txOk(id); if (!x || +g.links[id] <= 0 || ym(x.Waktu) !== k || (u && x.PemilikDompet !== u)) return 0; return +x.Jumlah || 0; }); }
  function pendM(g) { return deps(g, ym(today())) < (+g.set || 0) * 0.98 ? 1 : 0; }
  function mleft(g) { return g.tenggat ? Math.max(1, mDiff(ym(today()), ym(g.tenggat)) + pendM(g)) : 1; }
  function sug(g) { return Math.ceil(Math.max(0, +g.target - cur(g)) / mleft(g) / 50000) * 50000; }
  function etaM(g, set) { var r = Math.max(0, +g.target - cur(g)); return r ? Math.ceil(r / Math.max(1, set == null ? +g.set : set)) : 0; }
  function etaK(g, set) { var m = etaM(g, set); return m ? mAdd(ym(today()), m - (pendM(g) ? 1 : 0)) : ym(today()); }
  function plan(g, d) { if (!g.tenggat || !g.mulai) return null; var a = Math.max(1, dd(g.mulai, g.tenggat)), b = Math.max(0, Math.min(a, dd(g.mulai, d))); return (+g.a0 || 0) + (+g.target - (+g.a0 || 0)) * b / a; }
  function behind(g) { var p = plan(g, today()); return p == null ? 0 : Math.max(0, p - cur(g)); }
  function late(g) { return !!g.tenggat && behind(g) > +g.target * 0.04; }
  function pct(g) { return +g.target ? Math.min(100, Math.round(cur(g) / +g.target * 100)) : 0; }
  function free(acc) { return (bal()[acc] || 0) - sum(all().filter(function (g) { return !g.old && g.akun === acc && act(g); }), cur); }
  function stat(g) {
    if (g.status === 'draf') return ['a', L('DRAF', 'DRAFT')]; if (g.status === 'ubah') return ['l', L('DIMINTA UBAH', 'CHANGES ASKED')];
    if (g.status === 'wait') return ['w', g.own === me() ? L('MENUNGGU ', 'AWAITING ') + String(partner(g.own)).toUpperCase() : L('MINTA PERSETUJUANMU', 'NEEDS YOUR OK')];
    if (g.batal) return ['l', L('DIBATALKAN', 'CANCELLED')]; if (g.arsip) return ['a', L('SELESAI', 'DONE')]; if (isDone(g)) return ['g', L('TERCAPAI', 'REACHED')];
    if (!g.tenggat) return ['a', L('TANPA TENGGAT', 'NO DEADLINE')]; return late(g) ? ['w', L('TERTINGGAL', 'BEHIND')] : ['g', L('DI JALUR', 'ON TRACK')];
  }
  function tag(s) { return '<span class="a5tag ' + s[0] + '">' + s[1] + '</span>'; }
  function av(w) { return '<span class="e5av" style="--c:' + (w === me() ? '#3f7568' : '#7a6a9a') + '">' + esc(String(w).slice(0, 2).toUpperCase()) + '</span>'; }
  function avs(g) { return '<span class="e5avs">' + (g.shared ? users().slice(0, 2) : [g.own]).map(av).join('') + '</span>'; }
  function icard(k, ic, h, v, c) { return '<div class="a5ic" style="--k:' + k + '"><div class="h"><span class="bg">' + ic + '</span>' + h + '</div><div class="v">' + v + '</div><div class="c">' + c + '</div></div>'; }
  function avgExp() { var k0 = ym(today()), s0 = 0, id, x, from = mAdd(k0, -6); for (id in S.tx) { x = S.tx[id]; if (x.Status === 'Aktif' && x.Jenis === 'Expense' && ym(x.Waktu) >= from && ym(x.Waktu) < k0) s0 += +x.Jumlah || 0; } return Math.round(s0 / 6 / 100000) * 100000; }

  /* ===================== Budget: baris Tabungan otomatis ===================== */
  function budLines(own, k) {
    return all().filter(function (g) { return act(g) && !g.old && share(g, own) > 0 && ym(g.mulai) <= k && (!g.tenggat || ym(g.tenggat) >= k) && (!isDone(g) || deps(g, k)); }).map(function (g) {
      return {id: 'g5:' + g.id, g5: g.id, k: 'sav', g: L('Dana Tujuan', 'Savings goals'), n: g.nama, m: 't', a: mine(g, own), d: +g.day || 25, w: 0, acct: g.akun, rev: 0};
    });
  }
  function txGoal(id) { var o = null; all().some(function (g) { if (g.links && +g.links[id] > 0) { o = g.id; return true; } return false; }); return o; }
  function txOut(id) { return all().some(function (g) { return g.links && +g.links[id] < 0; }); }

  /* ===================== daftar ===================== */
  var U = {tab: 'jadwal', hr: false, sim: null, sel: '', grp: 'run'};
  function midOf(g, pend) { return pend ? L('Setoran ', 'Deposit ') + jt(g.set) + L('/bln · mulai ', '/mo · from ') + my(g.mulai) : g.batal ? L('Dibatalkan ', 'Cancelled ') + fd(g.batal.tgl) : g.arsip ? L('Dana sudah dipakai', 'Funds used') : isDone(g) ? L('Tercapai · siap dipakai', 'Reached · ready to use') : L('Setoran ', 'Deposit ') + jt(g.set) + L('/bln · ', '/mo · ') + (g.tenggat ? L('tenggat ', 'due ') + my(g.tenggat) : '± ' + my(etaK(g))); }
  function card(g) {
    var c = cur(g), p = pct(g), st = stat(g), pl = plan(g, today()), pend = g.status !== 'aktif';
    var mid = midOf(g, pend);
    return '<button class="g5card' + (g.arsip ? ' arch' : '') + '" data-g5="' + (g.status === 'wait' && g.own !== me() ? 'appr' : g.status !== 'aktif' && g.own === me() ? 'edit' : 'd') + '" data-v="' + esc(g.id) + '" style="--c:' + colOf(g) + '"><div class="t"><span class="gic">' + icOf(g) + '</span><div><b>' + esc(g.nama) + '</b><small>' + (g.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + esc(g.akun || '-') + '</small></div><span class="pc">' + (pend ? '–' : p + '%') + '</span></div>' +
      '<div class="m"><div><small>' + L('Terkumpul', 'Saved') + '</small><b>' + rp(pend ? 0 : c) + '</b></div><div style="text-align:right"><small>Target</small><b>' + jt(+g.target) + '</b></div></div>' +
      '<div class="b5lb" style="--c:' + colOf(g) + '"><i class="' + (late(g) && !pend && !isDone(g) ? 'w' : '') + '" style="width:' + (pend ? 0 : p) + '%"></i>' + (pl != null && !pend && !isDone(g) ? '<em style="left:' + Math.min(100, pl / g.target * 100) + '%"></em>' : '') + '</div><div class="f">' + avs(g) + '<span>' + mid + '</span>' + tag(st) + '</div></button>';
  }

  function bk(g) {
    var c = cur(g), p = pct(g), st = stat(g), pend = g.status !== 'aktif', pl = plan(g, today()), dn = isDone(g), fo = g.foto && /^data:image\//.test(g.foto);
    var tp = g.status === 'wait' && g.own !== me() ? 'appr' : g.status !== 'aktif' && g.own === me() ? 'edit' : 'd', id = esc(g.id), ab = function (a, t) { return '<button data-g5="' + a + '" data-v="' + id + '">' + t + '</button>'; }, acts;
    if (g.status === 'aktif' && !g.arsip) acts = dn ? [ab('tarik', L('Tarik', 'Withdraw')), ab('arsip', L('Arsipkan', 'Archive')), ab('d', L('Buka', 'Open'))] : [ab('setor', IC.plus + L('Setor', 'Deposit')), ab('tarik', L('Tarik', 'Withdraw')), ab('d', L('Buka', 'Open'))];
    else acts = [ab(tp, tp === 'appr' ? L('Tinjau', 'Review') : tp === 'edit' ? L('Lanjutkan', 'Continue') : L('Buka', 'Open'))];
    var lt = late(g) && !pend && !dn, tg = jt(+g.target);
    return '<div class="g5bk" data-g5="bk" data-v="' + id + '" style="--c:' + colOf(g) + '"><div class="ph' + (fo ? ' im' : '') + '"' + (fo ? ' style="background-image:url(\'' + g.foto + '\')"' : '') + '>' + (fo ? '' : '<span class="art"><i class="gi">' + icOf(g) + '</i></span>') + '<span class="tp">' + tag(st) + '</span><span class="av">' + avs(g) + '</span><div class="ti"><b>' + esc(g.nama) + '</b><small>' + (g.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + esc(g.akun || '-') + '</small></div><span class="pr">' + (pend ? '–' : p + '%') + '</span></div>' +
      '<div class="tx"><div class="am"><span><small>' + L('Terkumpul', 'Saved') + '</small><b>' + rp(pend ? 0 : c) + '</b></span><span class="r"><small>Target</small><b>' + tg + '</b></span></div><div class="b5lb" style="--c:' + colOf(g) + '"><i class="' + (lt ? 'w' : '') + '" style="width:' + (pend ? 0 : p) + '%"></i>' + (pl != null && !pend && !dn ? '<em style="left:' + Math.min(100, pl / g.target * 100) + '%"></em>' : '') + '</div></div>' +
      '<div class="g5ac"><small>' + midOf(g, pend) + '</small><div class="r">' + acts.join('') + '</div></div></div>';
  }
  function carSync(car) {
    var cs = car.children, mid = car.scrollLeft + car.clientWidth / 2, best = 0, bd = 1e9, i, d;
    for (i = 0; i < cs.length; i++) { d = Math.abs(cs[i].offsetLeft - car.scrollLeft - 20); if (d < bd) { bd = d; best = i; } }
    if (!cs[best]) return; U.sel = cs[best].getAttribute('data-v');
    var dots = car.parentNode.querySelectorAll('.g5dots i'); for (i = 0; i < dots.length; i++) dots[i].className = i === best ? 'on' : '';
    var pn = car.parentNode.querySelector('#g5sel'), ac = cs[best].querySelector('.g5ac'); if (pn && ac && pn.getAttribute('data-k') !== U.sel) { pn.setAttribute('data-k', U.sel); pn.innerHTML = ac.innerHTML; }
  }
  function carInit() {
    var car = document.querySelector('.g5car'); if (!car) return; var cs = car.children, i, t = null;
    for (i = 0; i < cs.length; i++) if (cs[i].getAttribute('data-v') === U.sel) t = cs[i];
    if (t) car.scrollLeft = t.offsetLeft - 20; carSync(car);
  }
  document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('g5car')) carSync(t); }, true);
  function list() {
    var G = all().filter(function (g) { return involved(g) || g.status === 'aktif'; }), A0 = G.filter(act), run = A0.filter(function (g) { return !isDone(g); }), dn = A0.filter(isDone).concat(G.filter(function (g) { return g.status === 'aktif' && g.arsip; })), T = sum(A0, cur), TT = sum(A0, function (g) { return +g.target; }), k = ym(today());
    var proc = G.filter(function (g) { return g.status !== 'aktif' && (g.own === me() || g.status === 'wait'); });
    var exp = sum(run, function (g) { return mine(g); }), got = sum(run, function (g) { return g.shared ? deps(g, k, me()) : g.own === me() ? deps(g, k) : 0; });
    var ok = run.filter(function (g) { return !late(g); }).length, nx = null; run.forEach(function (g) { var e = etaK(g); if (!nx || e < nx.e) nx = {e: e, g: g}; });
    var h = '<div class="a5 e5 g5"><div class="a5hero"><small>' + L('Terkumpul di semua tujuan', 'Saved across goals') + '</small><div class="a5big">' + rp(T) + '</div><div class="b5hb"><i style="width:' + (TT ? Math.min(100, T / TT * 100) : 0) + '%"></i></div><div class="b5hbl"><span>' + (TT ? Math.round(T / TT * 100) : 0) + L('% dari target ', '% of ') + jt(TT) + '</span><span>' + A0.length + L(' tujuan aktif', ' active') + '</span></div>' +
      '<div class="g5k3"><div><small>' + L('Di jalur', 'On track') + '</small><b>' + ok + '<i>/' + run.length + '</i></b><em>' + (run.length - ok ? (run.length - ok) + L(' tertinggal', ' behind') : L('semua aman', 'all good')) + '</em></div><div><small>' + L('Setoran ', 'Deposit ') + MS[+k.substr(5, 2) - 1] + '</small><b>' + jt(got) + '<i>/' + jt(exp) + '</i></b><em>' + (exp > got ? L('kurang ', 'short ') + jt(exp - got) : L('lunas', 'done')) + '</em></div><div><small>' + L('Terdekat', 'Nearest') + '</small><b>' + (nx ? my(nx.e + '-01') : '–') + '</b><em>' + (nx ? esc(nx.g.nama) : L('belum ada', 'none')) + '</em></div></div></div>';
    var nr = X.rem && X.rem.items ? X.rem.items().filter(function (i) { return i.g === 'tuj'; }).length : reminders().length;
    h += '<div class="a5acts b5acts" id="a5acts"><button data-g5="new"><i>' + IC.plus + '</i>' + L('Tujuan baru', 'New goal') + '</button><button data-g5="qs"><i>' + I.piggy + '</i>' + L('Setor cepat', 'Quick deposit') + '</button><button data-g5="alo"><i>' + I.wallet + '</i>' + L('Alokasi', 'Allocate') + '</button><button data-g5="rems"><i>' + IC.bell + (nr ? '<em class="g5bd">' + nr + '</em>' : '') + '</i>' + L('Notifikasi', 'Alerts') + '</button></div></div>';
    var GR = [['run', L('Berjalan', 'Ongoing'), run], ['done', L('Tercapai', 'Reached'), dn], ['proc', L('Dalam proses', 'In progress'), proc]].filter(function (x) { return x[2].length; });
    if (GR.length) {
      var cg = GR.filter(function (x) { return x[0] === U.grp; })[0] || GR[0]; U.grp = cg[0]; var CR = cg[2];
      h += '<div class="g5cw"><div class="g5gr">' + GR.map(function (x) { return '<button data-g5="grp" data-v="' + x[0] + '" class="' + (x[0] === U.grp ? 'on' : '') + '">' + x[1] + '<b>' + x[2].length + '</b></button>'; }).join('') + '</div><div class="g5car">' + CR.map(bk).join('') + '</div><div class="g5dots">' + CR.map(function () { return '<i></i>'; }).join('') + '</div><div class="g5sel" id="g5sel"></div></div>';
      if (!U.sel || !CR.some(function (g) { return g.id === U.sel; })) U.sel = CR[0].id; setTimeout(carInit, 30);
    }
    if (!G.length) h += '<div class="b5info">' + L('Belum ada Dana Tujuan. Buat untuk dana darurat, liburan, barang besar, atau kebutuhan tahunan.', 'No goals yet.') + '</div>';
    return h + '</div>';
  }
  function remPage() {
    var R = reminders();
    return '<div class="a5 e5 g5"><div class="b5tasks" style="margin-top:14px">' + (R.length ? R.map(function (r) { return '<button class="b5task" style="--k:' + r.c + '" data-g5="rem" data-v="' + esc(r.key) + '"><i>' + IC.bell + '</i><span><b>' + esc(r.n) + '</b><small>' + esc(r.s) + '</small></span><em>' + esc(r.btn) + '</em></button>'; }).join('') : '<div class="m-empty">' + L('Tidak ada notifikasi. Semua tujuan aman.', 'No alerts. All goals are fine.') + '</div>') + '</div></div>';
  }
  function qsHTML() {
    var G = all().filter(function (g) { return !g.old && act(g) && !isDone(g); }), k = ym(today());
    return '<h3>' + L('Setor ke tujuan mana?', 'Deposit to which goal?') + '</h3><div class="m-sub">' + L('Form Catat terbuka dengan nominal setoran bulan ini', 'Opens the form with this month\'s deposit') + '</div>' + (G.length ? G.map(function (g) { var d = Math.max(0, mine(g) - (g.shared ? deps(g, k, me()) : deps(g, k))); return '<button class="g5opt" data-g5="qsg" data-v="' + esc(g.id) + '"><b>' + esc(g.nama) + '</b><small>' + (d ? L('Kurang bulan ini ', 'Due this month ') + rp(d) : L('Setoran bulan ini sudah lunas', 'This month is done')) + '</small></button>'; }).join('') : '<div class="m-empty">' + L('Belum ada tujuan aktif.', 'No active goals.') + '</div>') + Z.foot('<span></span>', '<button class="x-b2" data-g5="close">' + L('Tutup', 'Close') + '</button>');
  }

  /* ===================== grafik jalur ===================== */
  function chart(g) {
    var W = 340, H = 190, Lx = 38, R = 10, T = 14, B = 26, t = today(), x0 = g.mulai || t, endK = g.tenggat ? g.tenggat : etaK(g) + '-28', end = D(endK) > D(t) ? endK : add30(t), span = Math.max(1, dd(x0, end));
    function add30(s) { var x = D(s); x.setDate(x.getDate() + 30); return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); }
    var X0 = function (d) { return Lx + (W - Lx - R) * Math.max(0, Math.min(1, dd(x0, d) / span)); }, mx = +g.target * 1.1 || 1, Y = function (v) { return H - B - (H - B - T) * Math.min(1, Math.max(0, v) / mx); };
    var ev = [{d: x0, a: +g.a0 || 0}]; (g.al || []).forEach(function (a) { ev.push({d: a.d, a: +a.a}); }); Object.keys(g.links || {}).forEach(function (id) { var x = txOk(id); if (x) ev.push({d: x.Waktu.substr(0, 10), a: (+g.links[id]) * (+x.Jumlah)}); });
    ev.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); var c = 0, pts = []; ev.forEach(function (e) { c += e.a; pts.push([e.d < x0 ? x0 : e.d, c]); }); pts.push([t, cur(g)]);
    var Pp = function (a) { return a.map(function (p) { return X0(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('L'); }, tx = X0(t), pe = Math.min(+g.target, cur(g) + (+g.set || 0) * dd(t, end) / 30.4), col = colOf(g);
    var s = '<svg class="g5ch" viewBox="0 0 ' + W + ' ' + H + '">';
    [0, 0.5, 1].forEach(function (f) { var y = Y(g.target * f); s += '<line x1="' + Lx + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--line)"/><text x="' + (Lx - 5) + '" y="' + (y + 3) + '" text-anchor="end">' + (f ? jt(g.target * f) : '0') + '</text>'; });
    s += '<line x1="' + Lx + '" x2="' + (W - R) + '" y1="' + Y(g.target) + '" y2="' + Y(g.target) + '" stroke="var(--rc-in)" stroke-width="1.6" stroke-dasharray="5 4"/>';
    if (g.tenggat) s += '<path d="M' + Pp([[x0, +g.a0 || 0], [g.tenggat, +g.target]]) + '" fill="none" stroke="var(--muted)" stroke-width="1.8" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>';
    s += '<path d="M' + Pp(pts) + 'L' + tx.toFixed(1) + ' ' + Y(0) + 'L' + X0(x0).toFixed(1) + ' ' + Y(0) + 'Z" fill="' + col + '" opacity=".12"/><path d="M' + Pp(pts) + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    if (!isDone(g)) s += '<path d="M' + Pp([[t, cur(g)], [end, pe]]) + '" fill="none" stroke="' + col + '" stroke-width="2.4" stroke-dasharray="2 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    s += '<line x1="' + tx + '" x2="' + tx + '" y1="' + T + '" y2="' + (H - B) + '" stroke="var(--ink)" stroke-opacity=".35" stroke-dasharray="2 3"/><circle cx="' + tx + '" cy="' + Y(cur(g)) + '" r="4.5" fill="' + col + '" stroke="var(--card)" stroke-width="2"/>';
    s += '<text x="' + Lx + '" y="' + (H - 8) + '">' + my(x0) + '</text><text x="' + Math.min(W - R - 14, Math.max(Lx + 26, tx)) + '" y="' + (tx - Lx < 70 ? T - 3 : H - 8) + '" text-anchor="middle">' + L('Hari ini', 'Today') + '</text><text x="' + (W - R) + '" y="' + (H - 8) + '" text-anchor="end">' + my(end) + '</text></svg>';
    return s + '<div class="g5gl" style="--c:' + col + '"><span><i></i>' + L('Terkumpul', 'Saved') + '</span>' + (g.tenggat ? '<span><i class="d"></i>' + L('Rencana', 'Plan') + '</span>' : '') + (isDone(g) ? '' : '<span><i class="p"></i>' + L('Proyeksi ', 'Projection ') + jt(g.set) + L('/bln', '/mo') + '</span>') + '</div>';
  }

  /* ===================== detail ===================== */
  function detail(id) {
    var g = get(id); if (!g) return '<div class="m-empty">' + L('Tujuan tidak ditemukan.', 'Goal not found.') + '</div>';
    var c = cur(g), st = stat(g), pl = plan(g, today()), pend = g.status !== 'aktif', dn = isDone(g), b = behind(g), k = ym(today()), mineAmt = mine(g), myDep = g.shared ? deps(g, k, me()) : deps(g, k), due = Math.max(0, mineAmt - myDep), B = bal();
    var h = '<div class="a5 e5 g5"><div class="a5hero b5h"><div class="a5top"><span class="e5st">' + tag(st) + '</span><span style="flex:1"></span>' + avs(g) + '</div><div class="b5row"><div><small>' + L('Terkumpul', 'Saved') + '</small><div class="a5big">' + rp(pend ? 0 : c) + '</div></div><span class="b5sd"><i></i>' + L('dari ', 'of ') + jt(+g.target) + '</span></div>';
    h += '<div class="b5hb"><i style="width:' + (pend ? 0 : pct(g)) + '%"></i>' + (pl != null && !pend && !dn ? '<em style="left:' + Math.min(100, pl / g.target * 100) + '%"></em>' : '') + '</div><div class="b5hbl"><span>' + (pend ? L('Belum aktif', 'Not active') : pct(g) + '% · ' + L('sisa ', 'left ') + jt(Math.max(0, g.target - c))) + '</span><span>' + (dn ? L('Target tercapai', 'Target reached') : g.tenggat ? L('Tenggat ', 'Due ') + my(g.tenggat) : L('Tanpa tenggat', 'No deadline')) + '</span></div>';
    h += '<button class="b5rt" data-g5="hr">' + (U.hr ? L('Tutup ringkasan', 'Hide summary') : L('Lihat ringkasan', 'Show summary')) + '<span class="' + (U.hr ? 'up' : '') + '">' + IC.dn + '</span></button><div class="b5hx' + (U.hr ? ' on' : '') + '"><div class="b5stt">' + (g.ap ? L('Disetujui ', 'Approved by ') + esc(g.ap.oleh) + ' · ' + fd(g.ap.tgl) : g.old ? L('Tujuan lama', 'Legacy goal') : L('Belum disetujui', 'Not approved')) + '</div><div class="b5two"><button><small><i style="background:#9fe3bf"></i>' + L('Akun penampung', 'Savings account') + '</small><b>' + esc(g.akun || '-') + '</b><em>' + L('alokasi ', 'allocated ') + jt(pend ? 0 : c) + L(' dari saldo ', ' of ') + jt(B[g.akun] || 0) + '</em></button><button><small><i style="background:#f0d28a"></i>' + L('Setoran', 'Deposit') + '</small><b>' + jt(g.set) + L('/bln', '/mo') + '</b><em>' + L('tiap tgl ', 'day ') + (g.day || 25) + (g.shared ? ' · ' + share(g, g.own) + ':' + (100 - share(g, g.own)) : ' · ' + esc(g.own)) + '</em></button></div></div></div>';
    var mineG = g.own === me(), acts = [];
    if (g.status === 'aktif' && !g.arsip) acts = [[IC.plus, L('Setor', 'Deposit'), 'setor'], [IC.out, L('Tarik', 'Withdraw'), 'tarik'], [I.trend, L('Simulasi', 'Simulate'), 'tab" data-t="sim'], [IC.share, L('Bagikan', 'Share'), 'png']];
    else if (g.arsip) acts = g.batal && mineG ? [[IC.edit, L('Pulihkan', 'Restore'), 'pul']] : [];
    else if (mineG && g.status !== 'wait') acts = [[IC.edit, L('Lanjutkan', 'Continue'), 'edit']];
    if (acts.length) h += '<div class="a5acts b5acts" id="a5acts">' + acts.map(function (a) { return '<button data-g5="' + a[2] + '" data-v="' + esc(g.id) + '"><i>' + a[0] + '</i>' + a[1] + '</button>'; }).join('') + '</div>';
    var T0 = [];
    if (g.status === 'wait' && mineG) T0.push('<div class="b5task" style="--k:#c08a2a"><i>' + IC.bell + '</i><span><b>' + L('Menunggu persetujuan ', 'Awaiting ') + esc(partner(g.own)) + '</b><small>' + L('Rencana dikunci · belum masuk Budget', 'Locked · not in Budget yet') + '</small></span><em data-g5="rmwa" data-v="' + esc(g.id) + '">' + L('Ingatkan', 'Remind') + '</em></div>');
    if (g.status === 'wait' && !mineG) T0.push('<button class="b5task" style="--k:#c08a2a" data-g5="appr" data-v="' + esc(g.id) + '"><i>' + IC.bell + '</i><span><b>' + esc(g.own) + L(' minta persetujuanmu', ' asks for your approval') + '</b><small>' + L('Tujuan pribadi tetap perlu persetujuan', 'Personal goals need approval too') + '</small></span><em>' + L('Tinjau', 'Review') + '</em></button>');
    if (g.chg && g.chg.oleh === me()) T0.push('<div class="b5task" style="--k:#c08a2a"><i>' + IC.bell + '</i><span><b>' + L('Perubahan menunggu ', 'Change awaiting ') + esc(partner(me())) + '</b><small>' + chgTxt(g) + L(' · aturan lama tetap berlaku', ' · old rules still apply') + '</small></span><em data-g5="chgx" data-v="' + esc(g.id) + '">' + L('Batalkan', 'Cancel') + '</em></div>');
    if (g.chg && g.chg.oleh !== me()) T0.push('<button class="b5task" style="--k:#c08a2a" data-g5="chga" data-v="' + esc(g.id) + '"><i>' + IC.bell + '</i><span><b>' + esc(g.chg.oleh) + L(' mengajukan perubahan', ' proposes a change') + '</b><small>' + chgTxt(g) + '</small></span><em>' + L('Tinjau', 'Review') + '</em></button>');
    if (g.status === 'aktif' && !g.arsip && !dn && free(g.akun) >= 1000) T0.push('<button class="b5task" style="--k:#2a62b0" data-g5="sf" data-v="' + esc(g.id) + '"><i>' + IC.plus + '</i><span><b>' + L('Saldo bebas ', 'Free balance ') + rp(free(g.akun)) + '</b><small>' + L('Ada di ', 'Sits in ') + esc(g.akun) + L(' dan belum masuk tujuan mana pun', ' and is not in any goal yet') + '</small></span><em>' + L('Alokasikan', 'Allocate') + '</em></button>');
    if (T0.length) h += '<div class="b5tasks">' + T0.join('') + '</div>';
    if (g.status === 'ubah' && g.note) h += '<div class="b5wn">' + IC.bell + '<div><b>' + esc(g.note.oleh) + ':</b> “' + esc(g.note.teks) + '”</div></div>';
    if (dn && !g.arsip && !pend) h += '<div class="g5ban"><i>' + I.star + '</i><div><b>' + L('Target tercapai!', 'Target reached!') + '</b><small>' + L('Dana ', 'Funds ') + rp(c) + L(' siap dipakai. Tarik untuk transfer/pengeluaran, atau arsipkan.', ' ready. Withdraw, or archive.') + '</small></div><button class="b5mini" data-g5="arsip" data-v="' + esc(g.id) + '">' + L('Arsipkan', 'Archive') + '</button></div>';
    var C0 = [];
    if (!pend && !dn && !g.arsip) {
      var lt = late(g); C0.push(g.tenggat ? icard(lt ? '#c0533b' : '#2f7a58', I.chart, lt ? L('Tertinggal dari jalur', 'Behind plan') : L('Di jalur', 'On track'), lt ? jt(b) : L('Sesuai rencana', 'As planned'), L('rencana hari ini ', 'plan today ') + jt(pl) + L(' · terkumpul ', ' · saved ') + jt(c)) : icard('#2a62b0', I.chart, L('Tanpa tenggat', 'No deadline'), pct(g) + L('% tercapai', '% reached'), L('laju ', 'pace ') + jt(g.set) + L('/bln', '/mo')));
      if (mineAmt) C0.push(icard(due > 0 ? '#c08a2a' : '#2f7a58', I.cal, L('Setoranmu ', 'Your deposit ') + MS[+k.substr(5, 2) - 1], due > 0 ? rp(due) : L('Lunas', 'Done'), due > 0 ? L('jatuh tempo tgl ', 'due day ') + g.day : L('sudah masuk bulan ini', 'in this month')));
      var ek = etaK(g), df = g.tenggat ? mDiff(ym(g.tenggat), ek) : 0; C0.push(icard(df > 0 ? '#c0533b' : '#2f7a58', I.target, L('Perkiraan tercapai', 'Expected'), my(ek + '-01'), g.tenggat ? (df > 0 ? df + L(' bulan lewat tenggat', ' months late') : df < 0 ? (-df) + L(' bulan lebih cepat', ' months early') : L('tepat waktu', 'on time')) : etaM(g) + L(' bulan lagi', ' months')));
      if (lt) C0.push(icard('#7c4d96', I.trend, L('Saran', 'Tip'), L('Setor ', 'Deposit ') + jt(sug(g)), L('agar tepat waktu · dari ', 'to be on time · from ') + jt(g.set) + L('/bln', '/mo')));
    }
    if (C0.length) h += '<div class="a5ins a5sw" data-a5d="g5ind">' + C0.join('') + '</div><div id="g5ind">' + A.dots(C0.length) + '</div>';
    if (!pend) h += '<div class="a5c"><h3>' + L('Jalur tabungan', 'Savings path') + '<small>' + (g.tenggat ? L('rencana vs realisasi', 'plan vs actual') : L('laju & proyeksi', 'pace & projection')) + '</small></h3>' + chart(g) + '</div>';
    var TB = [['jadwal', L('Jadwal', 'Schedule')], ['riwayat', L('Riwayat', 'History')]].concat(pend ? [] : [['sim', L('Simulasi', 'Simulate')]]); if (!TB.some(function (t) { return t[0] === U.tab; })) U.tab = 'jadwal';
    h += '<div class="b5fch" id="g5tabs">' + TB.map(function (t) { return '<button data-g5="tab" data-t="' + t[0] + '" data-v="' + esc(g.id) + '" class="' + (U.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    return h + (U.tab === 'riwayat' ? tabR(g) : U.tab === 'sim' ? tabS(g) : tabJ(g)) + (mineG && g.status === 'aktif' ? '<div class="b5nx" style="margin-top:14px"><button class="b5btn" style="background:none;color:var(--rc-out);box-shadow:none" data-g5="kel" data-v="' + esc(g.id) + '">' + L('Hapus atau batalkan tujuan', 'Delete or cancel goal') + '</button></div>' : '') + '</div>';
  }
  function chgTxt(g) { var c = g.chg || {}, o = []; if (c.target != null && +c.target !== +g.target) o.push('target ' + jt(c.target)); if (c.tenggat !== undefined && c.tenggat !== g.tenggat) o.push(L('tenggat ', 'due ') + (c.tenggat ? my(c.tenggat) : L('tanpa', 'none'))); if (c.set != null && +c.set !== +g.set) o.push(L('setoran ', 'deposit ') + jt(c.set) + L('/bln', '/mo')); if (c.sh != null && +c.sh !== +g.sh) o.push(L('porsi ', 'split ') + c.sh + ':' + (100 - c.sh)); if (c.day != null && +c.day !== +g.day) o.push(L('tgl ', 'day ') + c.day); return o.join(' · ') || L('perubahan', 'change'); }
  function tabJ(g) {
    var k0 = ym(g.mulai || today()), kc = ym(today()), kn = g.tenggat ? ym(g.tenggat) : mAdd(etaK(g), 0), n = Math.max(1, mDiff(k0, kn) + 1), ci = mDiff(k0, kc), rows = [], i, okp = 0;
    for (i = 0; i < n; i++) { var k = mAdd(k0, i), r = deps(g, k), cls = '', sub = '';
      if (k < kc) { cls = r >= g.set * 0.98 ? ' on' : r > 0 ? ' part' : ''; sub = r >= g.set * 0.98 ? L('lunas · ', 'done · ') + jt(r) : r > 0 ? L('kurang ', 'short ') + jt(g.set - r) + L(' (masuk ', ' (in ') + jt(r) + ')' : L('tidak ada setoran', 'no deposit'); if (cls === ' on') okp++; }
      else if (k === kc) { cls = r >= g.set * 0.98 ? ' on' : ''; sub = r >= g.set * 0.98 ? L('lunas · masuk ', 'done · ') + jt(r) : L('tgl ', 'day ') + g.day + (r ? L(' · masuk ', ' · in ') + jt(r) : L(' · belum masuk', ' · not yet')); }
      else sub = L('dijadwalkan tgl ', 'scheduled day ') + g.day;
      rows.push('<div class="b5itm' + cls + '"><span class="cb">' + I.ok + '</span><span style="flex:1;min-width:0">' + my(k + '-01') + (k === kc ? ' <em>' + L('BULAN INI', 'THIS MONTH') + '</em>' : '') + '<small style="display:block;font-size:11px;color:var(--muted)">' + sub + '</small></span><b>' + jt(g.set) + '</b></div>'); }
    var lo = Math.max(0, Math.min(ci, n) - 2), hi = Math.min(n, Math.max(0, ci) + 5), rest = n - hi;
    var h = '<div class="a5c a5sec b5sec"><h3>' + L('Jadwal setoran', 'Deposit schedule') + '<b>' + jt(g.set) + L(' / bln', ' / mo') + '</b></h3>' + (lo > 0 ? '<div class="m-empty" style="padding:8px">' + lo + L(' bulan sebelumnya · ', ' earlier months · ') + okp + L(' lunas', ' done') + '</div>' : '') + rows.slice(lo, hi).join('') + (rest > 0 ? '<div class="m-empty" style="padding:8px">+ ' + rest + L(' bulan lagi', ' more months') + (g.tenggat ? L(' sampai ', ' until ') + my(g.tenggat) : '') + '</div>' : '');
    if (g.status === 'aktif' && !g.arsip) h += '<button class="b5add" data-g5="setor" data-v="' + esc(g.id) + '">' + IC.plus + L('Setor sekarang', 'Deposit now') + '</button>';
    return h + '</div><div class="b5info">' + L('Setoran masuk bila ada <b>Transfer ke ', 'A deposit counts when a <b>Transfer to ') + esc(g.akun || '-') + L('</b> yang dialokasikan ke tujuan ini (pilihan di Form Catat). Baris Tabungan di Budget ikut tercentang.', '</b> is linked to this goal.') + (g.shared ? L(' Porsi ', ' Split ') + esc(g.own) + ' ' + share(g, g.own) + '% · ' + esc(partner(g.own)) + ' ' + (100 - share(g, g.own)) + '%.' : '') + '</div>';
  }
  function tabR(g) {
    var ev = []; Object.keys(g.links || {}).forEach(function (id) { var x = txOk(id); if (x) ev.push({d: x.Waktu.substr(0, 10), a: (+g.links[id]) * (+x.Jumlah), n: +g.links[id] > 0 ? L('Setoran', 'Deposit') : L('Penarikan', 'Withdrawal'), s: (+g.links[id] > 0 ? L('dari ', 'from ') + (x.Dompet || '') : x.Jenis === 'Expense' ? (x.Barang || L('pengeluaran', 'expense')) : L('ke ', 'to ') + (x.DompetTujuan || '')), by: x.PemilikDompet || x.Pencatat || ''}); });
    (g.al || []).forEach(function (a) { ev.push({d: a.d, a: +a.a, n: +a.a > 0 ? L('Alokasi dari saldo bebas', 'Allocated from free balance') : L('Dilepas ke saldo bebas', 'Released to free balance'), s: g.akun, by: a.by}); });
    ev.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); if (+g.a0) ev.push({d: g.mulai || '', a: +g.a0, n: L('Saldo awal dialokasikan', 'Starting balance'), s: g.akun, by: g.own});
    return '<div class="a5c a5sec b5sec"><h3>' + L('Riwayat', 'History') + '<b>' + ev.length + L(' catatan', ' entries') + '</b></h3>' + (ev.length ? ev.map(function (e) { var x = D(e.d || today()); return '<div class="b5cal"><span class="d"><b>' + x.getDate() + '</b><small>' + MS[x.getMonth()].toUpperCase() + '</small></span><span class="tx">' + esc(e.n) + '<small>' + esc(e.s || '') + (e.by ? ' · ' + esc(e.by) : '') + '</small></span><span class="am"><span class="' + (e.a < 0 ? 'out' : 'in') + '">' + (e.a < 0 ? '−' : '+') + jt(Math.abs(e.a)) + '</span></span></div>'; }).join('') : '<div class="m-empty">' + L('Belum ada setoran.', 'No deposits yet.') + '</div>') + '</div>';
  }
  function tabS(g) {
    if (!U.sim || U.sim.id !== g.id) U.sim = {id: g.id, set: +g.set}; var s = U.sim.set, ek = etaK(g, s), df = g.tenggat ? mDiff(ym(g.tenggat), ek) : null, base = budMine(), nb = base - mine(g) + mine(g, me(), s);
    return '<div class="a5c a5sec b5sec"><h3>' + L('Simulasi setoran', 'Deposit simulation') + '<b>' + esc(g.nama) + '</b></h3><div class="g5spr"><button data-g5="ss" data-v="-100000">−</button><div><b>' + rp(s) + '</b><small>' + L('per bulan', 'per month') + (s !== +g.set ? L(' · sekarang ', ' · now ') + jt(g.set) : '') + '</small></div><button data-g5="ss" data-v="100000">+</button></div>' +
      '<div class="b5qch e5ch">' + (g.tenggat ? '<button data-g5="ssv" data-v="' + sug(g) + '">' + L('Saran ', 'Suggested ') + jt(sug(g)) + '</button>' : '') + '<button data-g5="ssv" data-v="' + g.set + '">' + L('Sekarang', 'Current') + '</button><button data-g5="ssv" data-v="' + Math.round(s * 1.5 / 50000) * 50000 + '">+50%</button></div>' +
      '<div class="b5k3" style="margin-top:12px"><div><small>' + L('Tercapai', 'Reached') + '</small><b>' + (etaM(g, s) ? my(ek + '-01') : L('sudah', 'done')) + '</b></div><div><small>' + L('Lama', 'Months') + '</small><b>' + etaM(g, s) + L(' bln', ' mo') + '</b></div><div><small>' + (g.tenggat ? L('Vs tenggat', 'Vs deadline') : L('Sisa target', 'Left')) + '</small><b style="color:' + (df > 0 ? 'var(--rc-out)' : 'var(--rc-in)') + '">' + (g.tenggat ? (df > 0 ? '+' + df + L(' bln', ' mo') : df < 0 ? df + L(' bln', ' mo') : L('tepat', 'on time')) : jt(Math.max(0, g.target - cur(g)))) + '</b></div></div>' +
      '<div class="b5kv"><span>' + L('Tabungan di Budget ', 'Savings in Budget ') + esc(me()) + '</span><b>' + jt(base) + ' → ' + jt(nb) + L('/bln', '/mo') + '</b></div><div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + L('Perubahan setoran memengaruhi baris Tabungan di Budget dan Arus kas, jadi perlu persetujuan ', 'Changing the deposit affects Budget, so it needs approval from ') + esc(partner(me()) || '-') + '.</div>' +
      (g.status === 'aktif' && s !== +g.set ? '<div class="b5nx" style="margin:12px 0 0"><button class="b5btn" data-g5="ssok" data-v="' + esc(g.id) + '">' + L('Ajukan setoran ', 'Propose ') + jt(s) + L('/bln', '/mo') + '</button></div>' : '') + '</div>';
  }
  function budMine() { return sum(budLines(me(), ym(today())), function (l) { return l.a; }); }

  /* ===================== tujuan baru / ubah ===================== */
  var W = {id: '', g: null, mode: 'new', setM: 0, mult: 6};
  function blank() { var c = cfg(), a = myAccs()[0]; return {v: 5, nama: '', tpl: '', ic: '', target: 0, tenggat: mAdd(ym(today()), 12) + '-28', set: 0, day: c.gday || 25, akun: a ? a.Nama : '', a0: 0, shared: 0, sh: c.gsh || 50, own: me(), status: 'draf', mulai: today(), links: {}, al: [], aktif: true}; }
  function nSug(g) { if (!g.tenggat) return 0; var n = Math.max(1, mDiff(ym(today()), ym(g.tenggat)) + (+today().substr(8, 2) <= (+g.day || 25) ? 1 : 0)); return Math.ceil(Math.max(0, +g.target - (W.mode === 'new' ? +g.a0 || 0 : cur(g))) / n / 50000) * 50000; }
  function nSet(g) { return W.setM || !g.tenggat ? +g.set || 0 : nSug(g); }
  function form() {
    var g = W.g, chg = W.mode === 'chg', set = nSet(g), t = +g.target, rem = Math.max(0, t - (chg ? cur(g) : +g.a0 || 0)), em = set ? Math.ceil(rem / set) : 0, fr = g.akun ? free(g.akun) + (chg ? cur(g) : 0) : 0, ok = g.nama && t && set && g.akun;
    var h = '<div class="a5 e5 g5 b5s"><div class="a5hero b5h dc"><button class="b5dsum"><span><small>' + esc(g.nama || L('Nama tujuan', 'Goal name')) + (W.ev ? L(' · dari Event', ' · from event') : '') + '</small><b>' + rp(t) + '</b></span><em>' + (set ? jt(set) + L('/bln', '/mo') + '<br>' + (g.tenggat ? L('s.d. ', 'until ') + my(g.tenggat) : '± ' + my(mAdd(ym(today()), Math.max(0, em - 1)) + '-01')) : L('isi target', 'set a target')) + '</em></button></div>';
    h += '<div class="a5c b5fm" id="a5acts" style="padding-bottom:14px">';
    if (!chg && !W.id && !W.ev) h += '<button class="b5mini" style="margin-bottom:6px" data-g5="fev">' + I.cal + L(' Buat dari Event', ' From an event') + '</button>';
    if (!chg) h += '<label>' + L('Jenis tujuan', 'Goal type') + '</label><div class="g5tpl">' + TPL.map(function (x) { return '<button data-g5="tpl" data-v="' + x[0] + '" class="' + (g.tpl === x[0] ? 'on' : '') + '"><i>' + I[x[2]] + '</i>' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<label>' + L('Foto sampul (opsional)', 'Cover photo (optional)') + '</label><div class="g5fo"><button data-g5="foto" class="' + (g.foto ? 'on' : '') + '" style="' + (g.foto ? 'background-image:url(\'' + g.foto + '\')' : '') + '">' + (g.foto ? '' : I.image + '<span>' + L('Pilih foto', 'Choose photo') + '</span>') + '</button>' + (g.foto ? '<button class="x" data-g5="fotox">' + L('Hapus foto', 'Remove') + '</button>' : '') + '<input type="file" id="g5file" accept="image/*" hidden></div><label>' + L('Nama', 'Name') + '</label><input data-g5w="nama" value="' + esc(g.nama) + '" placeholder="' + L('mis. Laptop baru', 'e.g. New laptop') + '"><label>Target</label><input data-g5w="target" inputmode="numeric" value="' + (t ? C.fmtNum(t) : '') + '" placeholder="0">';
    if (g.tpl === 'dd' && !chg) { var av0 = avgExp(); h += '<div class="b5qch e5ch">' + [3, 6, 12].map(function (m) { return '<button data-g5="mult" data-v="' + m + '" class="' + (W.mult === m && t === m * av0 ? 'on' : '') + '">' + m + L('× pengeluaran · ', '× spending · ') + jt(m * av0) + '</button>'; }).join('') + '</div><div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + L('Rata-rata pengeluaran 6 bulan terakhir ', 'Average spending of the last 6 months ') + rp(av0) + L('/bulan. Dana darurat umumnya tanpa tenggat.', '/month.') + '</div>'; }
    var tgM = g.tenggat ? mDiff(ym(today()), ym(g.tenggat)) : 0;
    h += '<label>' + L('Tenggat', 'Deadline') + '</label><div class="b5qch e5ch">' + [[6, L('6 bulan', '6 months')], [12, L('12 bulan', '12 months')], [24, L('24 bulan', '24 months')], [0, L('Tanpa tenggat', 'No deadline')]].map(function (x) { var on = x[0] ? g.tenggat && tgM === x[0] : !g.tenggat; return '<button data-g5="tg" data-v="' + x[0] + '" class="' + (on ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' + (g.tenggat ? '<input type="date" data-g5w="tenggat" value="' + esc(g.tenggat) + '" style="margin-top:6px">' : '');
    h += '<label>' + L('Setoran per bulan', 'Monthly deposit') + (g.tenggat ? '' : ' <span style="color:var(--rc-out)">(' + L('wajib', 'required') + ')</span>') + '</label><div class="g5spr"><button data-g5="ns" data-v="-50000">−</button><div><b>' + rp(set) + '</b><small>' + (g.tenggat ? L('disarankan ', 'suggested ') + jt(nSug(g)) + (W.setM ? L(' · diatur manual', ' · manual') : '') : L('tanpa tenggat: tentukan sendiri', 'no deadline: set your own')) + '</small></div><button data-g5="ns" data-v="50000">+</button></div>';
    h += '<label>' + L('Tanggal setor', 'Deposit day') + '</label><div class="b5qch e5ch">' + [1, 5, 15, 25, 28].map(function (d) { return '<button data-g5="day" data-v="' + d + '" class="' + (+g.day === d ? 'on' : '') + '">' + (d === 28 ? L('Akhir bulan', 'Month end') : L('Tgl ', 'Day ') + d) + '</button>'; }).join('') + '</div>';
    if (!chg) {
      h += '<label>' + L('Akun penampung', 'Savings account') + '</label><div class="b5qch e5ch">' + myAccs().map(function (d) { return '<button data-g5="acc" data-v="' + esc(d.Nama) + '" class="' + (g.akun === d.Nama ? 'on' : '') + '">' + esc(d.Nama) + '</button>'; }).join('') + '</div><div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + L('Satu akun boleh dipakai beberapa tujuan; tiap tujuan punya alokasinya sendiri.', 'An account can be shared by several goals.') + '</div>';
      h += '<label>' + L('Alokasikan saldo yang sudah ada', 'Allocate existing balance') + '</label><input data-g5w="a0" inputmode="numeric" value="' + (+g.a0 ? C.fmtNum(+g.a0) : '') + '" placeholder="0"><div class="b5qch">' + (fr > 0 ? '<button data-g5="a0" data-v="' + Math.min(fr, t || fr) + '">' + L('Semua yang bebas · ', 'All free · ') + jt(Math.min(fr, t || fr)) + '</button>' : '') + '<button data-g5="a0" data-v="0">' + L('Mulai dari nol', 'Start from zero') + '</button></div><div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + L('Belum dialokasikan di ', 'Unallocated in ') + esc(g.akun || '-') + ': <b>' + rp(fr) + '</b></div>' + accBreak(g.akun, W.id);
      h += '<label>' + L('Pemilik', 'Owner') + '</label><div class="b5seg"><button data-g5="shr" data-v="0" class="' + (g.shared ? '' : 'on') + '">' + L('Pribadi', 'Personal') + '</button><button data-g5="shr" data-v="1" class="' + (g.shared ? 'on' : '') + '">' + L('Bersama', 'Shared') + '</button></div>';
    }
    if (g.shared && partner(g.own)) h += '<label>' + L('Porsi setoran', 'Deposit split') + '</label><div class="g5spr"><button data-g5="shp" data-v="-5">−</button><div><b>' + esc(g.own) + ' ' + g.sh + '% · ' + esc(partner(g.own)) + ' ' + (100 - g.sh) + '%</b><small>' + rp(set * g.sh / 100) + ' · ' + rp(set * (100 - g.sh) / 100) + L(' per bulan', ' per month') + '</small></div><button data-g5="shp" data-v="5">+</button></div><div class="b5qch e5ch">' + [50, 60, 40].map(function (x) { return '<button data-g5="shs" data-v="' + x + '" class="' + (+g.sh === x ? 'on' : '') + '">' + x + ' : ' + (100 - x) + '</button>'; }).join('') + '</div>';
    h += '<div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:8px">' + (g.shared ? L('Porsi menentukan baris Tabungan di Budget masing-masing.', 'The split sets each Budget savings line.') : L('Baris Tabungan masuk ke Budget ', 'The savings line goes to the Budget of ') + esc(g.own) + '.') + (partner(g.own) ? L(' Semua tujuan, termasuk pribadi, perlu persetujuan ', ' All goals need approval from ') + esc(partner(g.own)) + '.' : '') + '</div></div>';
    var base = budMine(), add0 = mine(g, me(), set);
    h += '<div class="a5c b5card"><h3>' + L('Tinjau', 'Review') + '<small>' + L('dampak', 'impact') + '</small></h3><div class="b5kv"><span>Target</span><b>' + rp(t) + '</b></div><div class="b5kv"><span>' + L('Setoran', 'Deposit') + '</span><b>' + rp(set) + L('/bln · tgl ', '/mo · day ') + g.day + '</b></div><div class="b5kv"><span>' + L('Selesai', 'Done by') + '</span><b>' + (set && t ? (g.tenggat ? my(g.tenggat) : '± ' + my(mAdd(ym(today()), Math.max(0, em - 1)) + '-01') + ' (' + em + L(' bln)', ' mo)')) : '–') + '</b></div><div class="b5kv"><span>' + L('Tabungan di Budget ', 'Savings in Budget ') + esc(me()) + '</span><b>' + jt(base) + ' → ' + jt(chg ? base - mine(get(W.id) || g) + add0 : base + add0) + L('/bln', '/mo') + '</b></div><div class="b5kv"><span>' + L('Arus kas', 'Cash flow') + '</span><b>−' + jt(add0) + L('/bln', '/mo') + '</b></div></div>';
    var pt = partner(g.own);
    h += '<div class="b5nx"><button class="b5btn g' + (ok ? '' : ' dis') + '" data-g5="' + (chg ? 'chgsend' : 'send') + '">' + (chg ? (pt ? L('Ajukan perubahan ke ', 'Propose change to ') + esc(pt) : L('Simpan perubahan', 'Save changes')) : pt ? L('Kirim ke ', 'Send to ') + esc(pt) + L(' untuk persetujuan', ' for approval') : L('Aktifkan', 'Activate')) + '</button></div>';
    if (W.id && !chg && g.own === me()) h += '<div class="b5nx" style="margin-top:8px"><button class="b5btn" style="background:none;color:var(--rc-out);box-shadow:none" data-g5="del">' + L('Hapus draf', 'Delete draft') + '</button></div>';
    return h + '</div>';
  }
  function wSave() { if (W.mode === 'chg' || !W.g.nama) return; W.g.set = nSet(W.g); W.id = put(Object.assign({}, W.g, {id: W.id || ''})); W.g.id = W.id; }
  function openNew(pre) { pre = pre || {}; Object.keys(pre).forEach(function (k) { if (pre[k] === undefined) delete pre[k]; }); W = {id: '', g: Object.assign(blank(), pre || {}), mode: 'new', setM: 0, mult: 6, ev: pre && pre._ev}; delete W.g._ev; Z.go('g5n', ''); }
  function openEdit(g) { var x = clone(g); W = {id: g.id, g: x, mode: g.status === 'aktif' ? 'chg' : 'new', setM: 1, mult: 6}; if (W.mode === 'chg' && g.chg) Object.assign(W.g, g.chg); Z.go('g5n', g.id); }

  /* ===================== sheet ===================== */
  function reshow(h) { if ($('#m-ovl .m-sheet.x-sh')) Z.resheet(h); else Z.sheet('g5x', h); }
  var TF = null;
  function tarikHTML() {
    var g = get(TF.id), c = cur(g), a = Math.min(TF.a || 0, c), w = '';
    if (a && !isDone(g) && g.tenggat) { var e2 = mAdd(ym(today()), Math.ceil((+g.target - c + a) / Math.max(1, +g.set)) - (pendM(g) ? 1 : 0)), df = mDiff(ym(g.tenggat), e2); w = '<div class="b5wn">' + I.warn + '<div>' + L('Setelah penarikan, perkiraan tercapai jadi <b>', 'After this, expected <b>') + my(e2 + '-01') + '</b>' + (df > 0 ? ' (' + df + L(' bulan lewat tenggat).', ' months late).') : '.') + '</div></div>'; }
    return '<h3>' + L('Tarik dari ', 'Withdraw from ') + esc(g.nama) + '</h3><div class="m-sub">' + L('Terkumpul ', 'Saved ') + rp(c) + ' · ' + esc(g.akun) + '</div><div class="b5fm"><label>' + L('Nominal', 'Amount') + '</label><input id="g5ta" inputmode="numeric" value="' + (a ? C.fmtNum(a) : '') + '" placeholder="0"><div class="b5qch"><button data-g5="tav" data-v="' + c + '">' + L('Semua · ', 'All · ') + jt(c) + '</button>' + (c > 1e6 ? '<button data-g5="tav" data-v="' + Math.round(c / 2 / 50000) * 50000 + '">' + L('Setengah', 'Half') + '</button>' : '') + '</div>' +
      '<label>' + L('Dipakai untuk', 'Used for') + '</label><div class="b5qch e5ch">' + [['tf', L('Transfer ke akun lain', 'Transfer out')], ['ex', L('Catat pengeluaran', 'Record expense')], ['lp', L('Lepas ke saldo bebas', 'Release to free balance')]].map(function (x) { return '<button data-g5="tam" data-v="' + x[0] + '" class="' + (TF.m === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' +
      (TF.m === 'ex' ? L('Form Catat dibuka: Pengeluaran dari ', 'Opens an expense from ') + esc(g.akun) + L('. Tidak masuk budget bulanan.', '. Not counted in the monthly budget.') : TF.m === 'lp' ? L('Tanpa transaksi. Uang tetap di ', 'No transaction. Money stays in ') + esc(g.akun) + L(' sebagai saldo bebas.', ' as free balance.') : L('Form Catat dibuka: Transfer ', 'Opens a transfer from ') + esc(g.akun) + L(' → akun pilihanmu.', ' → your account.')) + '</div>' + w + (g.shared ? '<div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + esc(partner(me())) + L(' akan diberi notifikasi.', ' will be notified.') + '</div>' : '') + '</div>' +
      Z.foot('<button class="x-b2" data-g5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-g5="taok">' + L('Lanjut', 'Continue') + '</button>');
  }
  function aloHTML(sel) {
    var G = all().filter(function (g) { return !g.old && act(g); }), accs = []; G.forEach(function (g) { if (g.akun && accs.indexOf(g.akun) < 0) accs.push(g.akun); }); var B = bal();
    var h = '<h3>' + L('Alokasi akun penampung', 'Savings account allocation') + '</h3><div class="m-sub">' + L('Satu akun bisa dibagi ke beberapa tujuan. Saldo asli akun tetap jadi acuan.', 'One account can fund several goals.') + '</div>';
    if (!accs.length) h += '<div class="m-empty">' + L('Belum ada tujuan aktif.', 'No active goals.') + '</div>';
    accs.forEach(function (k) {
      var bl = B[k] || 0, gs = G.filter(function (g) { return g.akun === k; }), fr = free(k), base = Math.max(bl, sum(gs, cur), 1);
      h += '<h4 class="b5h4">' + esc(k) + ' · ' + rp(bl) + '</h4><div class="g5alb">' + gs.map(function (g) { return '<i style="width:' + Math.max(0, cur(g)) / base * 100 + '%;background:' + colOf(g) + '"></i>'; }).join('') + (fr > 0 ? '<i style="width:' + fr / base * 100 + '%;background:var(--line)"></i>' : '') + '</div>' +
        gs.map(function (g) { return '<div class="b5kv"><span>' + esc(g.nama) + '</span><b>' + rp(cur(g)) + '</b></div>'; }).join('') + '<div class="b5kv"><span>' + L('Belum dialokasikan', 'Unallocated') + '</span><b style="color:' + (fr < 0 ? 'var(--rc-out)' : 'inherit') + '">' + rp(fr) + '</b></div>';
      if (fr < 0) h += '<div class="b5wn">' + I.warn + '<div>' + L('Saldo akun lebih kecil dari total alokasi. Mungkin ada penarikan yang tidak lewat Dana Tujuan. Kurangi lewat Tarik › Lepas ke saldo bebas.', 'Balance is below allocations.') + '</div></div>';
      if (fr > 0 && sel !== k) h += '<div class="b5qch"><button data-g5="alf" data-v="' + esc(k) + '">' + L('Alokasikan ', 'Allocate ') + jt(fr) + L(' ke tujuan…', ' to a goal…') + '</button></div>';
      if (fr > 0 && sel === k) h += '<div class="b5qch e5ch">' + gs.filter(function (g) { return !isDone(g); }).map(function (g) { return '<button data-g5="alt" data-v="' + esc(g.id) + '">' + esc(g.nama) + '</button>'; }).join('') + '</div>';
    });
    return h + Z.foot('<span></span>', '<button class="x-b1" data-g5="close">' + L('Tutup', 'Close') + '</button>');
  }
  function apprHTML(id, note) {
    var g = get(id); if (!g) return '';
    if (note) return '<h3>' + L('Minta ubah', 'Request changes') + '</h3><div class="m-sub">' + L('Kembali ke ', 'Goes back to ') + esc(g.own) + '</div><div class="b5fm"><textarea class="u5msg" id="g5apn" rows="4" placeholder="' + L('mis. setoran cukup 250rb', 'e.g. lower the deposit') + '"></textarea></div><label class="b5ck"><input type="checkbox" id="g5apwa" checked> ' + L('Kirim catatan juga lewat WhatsApp', 'Also via WhatsApp') + '</label>' + Z.foot('<button class="x-b2" data-g5="appr" data-v="' + esc(id) + '">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1" data-g5="aprq" data-v="' + esc(id) + '">' + L('Kirim catatan', 'Send note') + '</button>');
    if (g.status !== 'wait') return '<h3>' + esc(g.nama) + '</h3><div class="m-sub">' + (g.status === 'aktif' ? L('Sudah disetujui.', 'Already approved.') : L('Belum dikirim.', 'Not sent.')) + '</div>' + Z.foot('<span></span>', '<button class="x-b2" data-g5="close">' + L('Tutup', 'Close') + '</button>');
    return '<h3>' + esc(g.nama) + ' · ' + esc(g.own) + '</h3><div class="m-sub">' + (g.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + L('akun ', 'account ') + esc(g.akun) + '</div><div class="b5k3"><div><small>Target</small><b>' + jt(+g.target) + '</b></div><div><small>' + L('Setoran', 'Deposit') + '</small><b>' + jt(g.set) + L('/bln', '/mo') + '</b></div><div><small>' + L('Tenggat', 'Due') + '</small><b>' + (g.tenggat ? my(g.tenggat) : '–') + '</b></div></div>' +
      '<div class="b5kv"><span>' + L('Mulai', 'Start') + '</span><b>' + my(g.mulai) + L(' · tgl ', ' · day ') + g.day + '</b></div><div class="b5kv"><span>' + L('Saldo awal', 'Starting balance') + '</span><b>' + rp(+g.a0 || 0) + '</b></div>' + (g.shared ? '<div class="b5kv"><span>' + L('Porsi setoran', 'Split') + '</span><b>' + esc(g.own) + ' ' + share(g, g.own) + '% · ' + esc(me()) + ' ' + share(g, me()) + '%</b></div><div class="b5kv"><span>' + L('Baris Tabungan di Budget-mu', 'Savings line in your Budget') + '</span><b>+' + jt(mine(g)) + L('/bln', '/mo') + '</b></div>' : '<div class="b5kv"><span>' + L('Baris Tabungan di Budget ', 'Savings line in Budget of ') + esc(g.own) + '</span><b>+' + jt(g.set) + L('/bln', '/mo') + '</b></div>') +
      '<div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:8px">' + L('Persetujuan tidak mengubah rekening.', 'Approval does not move money.') + '</div>' + Z.foot('<button class="x-b2" data-g5="aprn" data-v="' + esc(id) + '">' + L('Minta ubah', 'Request changes') + '</button>', '<button class="x-b1 b5g" data-g5="aprok" data-v="' + esc(id) + '">' + L('Setujui', 'Approve') + '</button>');
  }

  function kelHTML(id, step) {
    var g = get(id); if (!g) return ''; var c = cur(g), pn = g.shared ? partner(me()) : '', fm = function (a, b) { return (a ? '' : '') + b; };
    var info = '<div class="b5info" style="margin:8px 0">' + L('Uang ', 'The ') + '<b>' + rp(c) + '</b>' + L(' tetap di ', ' stays in ') + esc(g.akun || '-') + L(' sebagai saldo bebas. Transaksi setoran tidak dihapus, hanya tidak lagi terhubung ke tujuan. Baris Tabungan di Budget hilang.', ' as free balance. Deposit transactions are kept. The Budget savings line is removed.') + (pn ? ' ' + esc(pn) + L(' hanya diberi notifikasi, tidak perlu menyetujui.', ' is only notified, no approval needed.') : '') + '</div>';
    if (step === 'hps') return '<h3>' + L('Hapus "', 'Delete "') + esc(g.nama) + '"?</h3><div class="m-sub">' + L('Hilang dari daftar dan tidak bisa dipulihkan', 'Removed from the list, cannot be restored') + '</div>' + info + '<div class="b5fm"><label>' + L('Ketik nama tujuan untuk konfirmasi', 'Type the goal name to confirm') + '</label><input id="g5hn" autocomplete="off" placeholder="' + esc(g.nama) + '"></div>' + Z.foot('<button class="x-b2" data-g5="kel" data-v="' + esc(id) + '">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1 g5dng" data-g5="hpsok" data-v="' + esc(id) + '">' + L('Hapus', 'Delete') + '</button>');
    return '<h3>' + esc(g.nama) + '</h3><div class="m-sub">' + L('Pilih salah satu', 'Choose one') + '</div>' + info + (g.arsip ? '' : '<button class="g5opt" data-g5="bat" data-v="' + esc(id) + '"><b>' + L('Batalkan tujuan', 'Cancel goal') + '</b><small>' + L('Pindah ke Selesai dengan label Dibatalkan. Riwayat tetap ada dan bisa dipulihkan.', 'Moves to Done as Cancelled. History is kept and can be restored.') + '</small></button>') + '<button class="g5opt red" data-g5="hps" data-v="' + esc(id) + '"><b>' + L('Hapus', 'Delete') + '</b><small>' + L('Hilang dari daftar dan tidak bisa dipulihkan.', 'Removed and cannot be restored.') + '</small></button>' + Z.foot('<span></span>', '<button class="x-b2" data-g5="close">' + L('Tutup', 'Close') + '</button>');
  }
  function chgHTML(id) { var g = get(id); if (!g || !g.chg) return ''; return '<h3>' + L('Perubahan ', 'Change to ') + esc(g.nama) + '</h3><div class="m-sub">' + L('Diajukan ', 'Proposed by ') + esc(g.chg.oleh) + ' · ' + fd(g.chg.tgl) + '</div><div class="b5kv"><span>' + L('Sekarang', 'Now') + '</span><b>' + jt(+g.target) + ' · ' + jt(g.set) + L('/bln', '/mo') + (g.tenggat ? ' · ' + my(g.tenggat) : '') + '</b></div><div class="b5kv"><span>' + L('Menjadi', 'Becomes') + '</span><b>' + chgTxt(g) + '</b></div>' + Z.foot('<button class="x-b2" data-g5="chgr" data-v="' + esc(id) + '">' + L('Tolak', 'Decline') + '</button>', '<button class="x-b1 b5g" data-g5="chgok" data-v="' + esc(id) + '">' + L('Setujui', 'Approve') + '</button>'); }
  function link(id) { return location.origin + location.pathname + '#g5=' + id; }
  function waText(g) { return L('Dana Tujuan: ', 'Savings goal: ') + g.nama + '\n' + (g.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + L('akun ', 'account ') + g.akun + '\nTarget ' + rp(+g.target) + (g.tenggat ? L(' · tenggat ', ' · due ') + my(g.tenggat) : L(' · tanpa tenggat', ' · no deadline')) + '\n' + L('Setoran ', 'Deposit ') + rp(+g.set) + L('/bln tiap tgl ', '/mo on day ') + g.day + (g.shared ? ' (' + share(g, g.own) + ':' + (100 - share(g, g.own)) + ')' : '') + '\n\n' + L('Mohon ditinjau & disetujui ya 🙏', 'Please review & approve 🙏') + '\n' + link(g.id); }
  function waOpen(t, file) {
    var url = X.s5 && X.s5.waUrl ? X.s5.waUrl(t) : 'https://wa.me/?text=' + encodeURIComponent(t);
    var go = function (f) { var d = {text: t}; if (f) d.files = [f]; if (navigator.share && (!f || (navigator.canShare && navigator.canShare(d)))) navigator.share(d).catch(function (er) { if (er && er.name !== 'AbortError') window.open(url, '_blank'); }); else window.open(url, '_blank'); };
    if (!file) { go(null); return; } file.then(function (f) { go(f); }, function () { go(null); });
  }
  function spec(g) {
    var rx = function (n) { return 'Rp ' + C.fmtNum(Math.round(n)); };
    return {band: {title: L('DANA TUJUAN · ', 'SAVINGS GOAL · ') + String(g.nama).toUpperCase(), sub: (g.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + g.akun, c1: '#34495f', c2: '#1c2937'}, footer: L('Dibuat dengan Do it', 'Made with Do it'), ops: function (p) {
      p.kv('Target', rx(+g.target)); p.kv(L('Tenggat', 'Deadline'), g.tenggat ? my(g.tenggat) : L('Tanpa tenggat', 'None')); p.kv(L('Setoran', 'Deposit'), rx(+g.set) + L('/bln', '/mo')); p.kv(L('Tanggal setor', 'Deposit day'), String(g.day)); if (g.shared) p.kv(L('Porsi', 'Split'), share(g, g.own) + ':' + (100 - share(g, g.own)));
      p.dash(); if (g.status === 'aktif') { p.kv(L('Terkumpul', 'Saved'), rx(cur(g)), {size: 13, bold: true}); p.kv(L('Tercapai', 'Reached'), pct(g) + '%'); } }};
  }
  function file(g) { var N = X.nota; if (!N) return null; var sp = spec(g); return (N.fonts ? N.fonts() : Promise.resolve()).then(function () { return new Promise(function (res) { N.render(sp).toBlob(function (b) { try { res(b ? new File([b], 'Dana Tujuan ' + String(g.nama).replace(/[^A-Za-z0-9 ]/g, '') + '.png', {type: 'image/png'}) : null); } catch (x) { res(null); } }, 'image/png'); }); }); }
  function sendHTML(g, wa) {
    if (wa) return '<h3>' + L('Pesan WhatsApp', 'WhatsApp message') + '</h3><div class="m-sub">' + L('Teks bisa diubah. Persetujuan tetap di aplikasi lewat link.', 'Editable; approval stays in the app.') + '</div><textarea class="u5msg" id="g5wam" rows="8">' + esc(waText(g)) + '</textarea><label class="b5ck"><input type="checkbox" id="g5watt" checked> ' + L('Lampirkan nota PNG', 'Attach PNG') + '</label>' + Z.foot('<button class="x-b2" data-g5="send">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1 u5wa" data-g5="wago">' + L('Bagikan', 'Share') + '</button>');
    return '<h3>' + L('Kirim untuk persetujuan', 'Send for approval') + '</h3><div class="m-sub">' + L('Rencana dikunci sampai ', 'Locked until ') + esc(partner(g.own)) + L(' menyetujui atau meminta ubah.', ' approves or sends it back.') + '</div><div class="u5shl"><button data-g5="sendapp"><i style="background:var(--wal1)">' + IC.bell + '</i><span><b>' + L('Kirim di aplikasi saja', 'Send in the app only') + '</b><small>' + L('Pengingat di Beranda', 'Reminder on Home') + '</small></span></button><button data-g5="sendwa"><i style="background:#25a35a">' + I.wa + '</i><span><b>' + L('Kirim + bagikan ke WhatsApp', 'Send + WhatsApp') + '</b><small>' + L('Ringkasan + nota PNG + link persetujuan', 'Summary + PNG + link') + '</small></span></button></div>' + Z.foot('<button class="x-b2" data-g5="close">' + L('Batal', 'Cancel') + '</button>', '<span></span>');
  }
  function fevHTML() {
    var E = X.e5 ? X.e5.all().filter(function (e) { return e.status === 'aktif' && X.e5.total(e) > 0; }).sort(function (a, b) { return (a.mulai || '') < (b.mulai || '') ? 1 : -1; }) : [];
    return '<h3>' + L('Dari Event', 'From an event') + '</h3><div class="m-sub">' + L('Target = realisasi (atau pagu) + 5%, tenggat = tahun depan.', 'Target = actual (or budget) + 5%, due next year.') + '</div><div class="b5pick">' + (E.length ? E.map(function (e) { return '<button data-g5="fevp" data-v="' + esc(e.id) + '">' + esc(e.nama) + '<small>' + (e.mulai || '') + ' · ' + jt(Math.max(X.e5.usd(e), X.e5.total(e))) + '</small></button>'; }).join('') : '<div class="m-empty">' + L('Belum ada event.', 'No events.') + '</div>') + '</div>' + Z.foot('<span></span>', '<button class="x-b2" data-g5="close">' + L('Tutup', 'Close') + '</button>');
  }

  /* ===================== pengingat ===================== */
  function reminders() {
    var out = [], t = today(), o = me(), k = ym(t), lead = (cfg().lead == null ? 2 : +cfg().lead), dday = +t.substr(8, 2);
    all().forEach(function (g) {
      if (g.status === 'wait' && g.own !== o) out.push({key: 'g5a:' + g.id, c: '#c08a2a', n: g.own + L(' minta persetujuan tujuan "', ' asks approval for "') + g.nama + '"', s: 'Target ' + jt(+g.target) + L(' · setoran ', ' · deposit ') + jt(g.set) + L('/bln', '/mo'), btn: L('Tinjau', 'Review'), a: 'appr', id: g.id, appr: 1});
      if (g.status === 'ubah' && g.own === o) out.push({key: 'g5u:' + g.id + ':' + (g.note ? g.note.tgl : ''), c: '#2a62b0', n: L('Tujuan "', 'Goal "') + g.nama + L('" diminta ubah', '" needs changes'), s: g.note ? '“' + g.note.teks + '”' : '', btn: L('Ubah', 'Edit'), a: 'edit', id: g.id, appr: 1});
      if (g.chg && g.chg.oleh !== o && involved(g)) out.push({key: 'g5c:' + g.id + ':' + g.chg.tgl, c: '#c08a2a', n: g.chg.oleh + L(' mengajukan perubahan "', ' proposes changes to "') + g.nama + '"', s: chgTxt(g), btn: L('Tinjau', 'Review'), a: 'chga', id: g.id, appr: 1});
      if (!act(g) || !involved(g)) return;
      if (isDone(g)) { out.push({key: 'g5t:' + g.id, c: '#2f7a58', n: '"' + g.nama + L('" tercapai', '" reached'), s: L('Pakai dana atau arsipkan', 'Use the funds or archive'), btn: L('Buka', 'Open'), a: 'd', id: g.id}); return; }
      if (g.old || ym(g.mulai) > k) return;
      var m = mine(g), dp = g.shared ? deps(g, k, o) : deps(g, k), day = Math.min(+g.day || 25, 28);
      if (m && dp < m * 0.98 && day - dday <= lead) out.push({key: 'g5s:' + g.id + ':' + k, c: day < dday ? '#b5452f' : '#2f7a58', n: L('Setoran "', 'Deposit "') + g.nama + '"' + (day < dday ? L(' terlewat', ' overdue') : day === dday ? L(' hari ini', ' today') : ' H-' + (day - dday)), s: rp(m - dp) + ' → ' + g.akun, btn: L('Setor', 'Deposit'), a: 'setor', id: g.id});
      if (late(g)) out.push({key: 'g5l:' + g.id + ':' + k, c: '#b5452f', n: g.nama + L(' tertinggal ', ' behind by ') + jt(behind(g)), s: L('Disarankan setoran ', 'Suggested deposit ') + jt(sug(g)) + L('/bln', '/mo'), btn: L('Atur', 'Adjust'), a: 'd', id: g.id, tab: 'sim'});
    });
    return out;
  }
  function openRem(r) {
    if (r.a === 'appr') { Z.go('g5d', r.id); setTimeout(function () { reshow(apprHTML(r.id)); }, 250); return; }
    if (r.a === 'chga') { Z.go('g5d', r.id); setTimeout(function () { reshow(chgHTML(r.id)); }, 250); return; }
    if (r.a === 'edit') { var g = get(r.id); if (g) openEdit(g); return; }
    if (r.a === 'setor') { var g2 = get(r.id); if (g2) setor(g2); return; }
    if (r.tab) U.tab = r.tab; Z.go('g5d', r.id);
  }

  /* ===================== aksi ===================== */
  function rer() { X.render(); }
  function cur0() { var p = S.page; return p && p.name === 'x42' ? p.arg : ''; }
  function formOpen(init) { var go = function () { if (X.m5c) X.m5c.open(init); else X.openForm(init); }; if ($('#m-ovl .m-sheet.x-sh')) Z.close(go); else go(); }
  var SS = null;
  function ssHTML() {
    var g = get(SS.id), fr = Math.max(0, free(g.akun)), c = cur(g), a = Math.min(SS.a || 0, fr), m = mine(g), dp = g.shared ? deps(g, ym(today()), me()) : deps(g, ym(today())), mo = Math.max(0, Math.min(fr, Math.round((m - dp) / 1000) * 1000)), sisa = Math.max(0, Math.min(fr, Math.round(+g.target - c)));
    return '<h3>' + L('Setor ke ', 'Deposit to ') + esc(g.nama) + '</h3><div class="m-sub">' + L('Terkumpul ', 'Saved ') + rp(c) + ' · ' + esc(g.akun) + '</div><div class="b5fm"><label>' + L('Dari saldo bebas ', 'From free balance of ') + esc(g.akun) + ' · ' + rp(fr) + '</label><input id="g5sa" inputmode="numeric" value="' + (a ? C.fmtNum(a) : '') + '" placeholder="0"><div class="b5qch">' + (sisa > 0 && sisa < fr ? '<button data-g5="sva" data-v="' + sisa + '">' + L('Sisa target · ', 'To reach target · ') + jt(sisa) + '</button>' : '') + '<button data-g5="sva" data-v="' + Math.round(fr) + '">' + L('Semua · ', 'All · ') + jt(fr) + '</button>' + (mo > 0 && mo < fr ? '<button data-g5="sva" data-v="' + mo + '">' + L('Setoran bulan ini · ', 'This month · ') + jt(mo) + '</button>' : '') + (fr > 1e6 ? '<button data-g5="sva" data-v="' + Math.round(fr / 2 / 50000) * 50000 + '">' + L('Setengah', 'Half') + '</button>' : '') + '</div><div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + L('Tanpa transaksi baru: uang sudah ada di ', 'No new transaction: the money is already in ') + esc(g.akun) + L(', hanya dialokasikan ke tujuan ini.', ', it is just allocated to this goal.') + '</div></div>' +
      '<button class="b5mini" style="margin:12px 0 0" data-g5="setor2" data-v="' + esc(g.id) + '">' + L('Atau Transfer dari akun lain…', 'Or Transfer from another account…') + '</button>' +
      Z.foot('<button class="x-b2" data-g5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-g5="sok" data-v="' + esc(g.id) + '">' + L('Alokasikan', 'Allocate') + '</button>');
  }
  function accBreak(acc, ex) {
    var B = bal(), gs = all().filter(function (g) { return !g.old && g.akun === acc && act(g) && g.id !== ex; }); if (!acc || !gs.length) return '';
    return '<div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + L('Saldo ', 'Balance ') + esc(acc) + ' <b>' + rp(B[acc] || 0) + '</b>: ' + gs.map(function (g) { return esc(g.nama) + ' ' + jt(cur(g)); }).join(', ') + L(', bebas ', ', free ') + '<b>' + rp(Math.max(0, free(acc))) + '</b></div>';
  }
  function setor(g) { var m = mine(g), dp = g.shared ? deps(g, ym(today()), me()) : deps(g, ym(today())); formOpen({jenis: 'Transfer', dompetTujuan: g.akun, jumlah: Math.max(0, m - dp) || m || +g.set, barang: L('Setoran ', 'Deposit ') + g.nama, g5: g.id}); }
  function upd(g, extra) { var x = clone(g); Object.assign(x, extra || {}); put(x, true); return x; }
  function sendGoal(a) {
    var g = W.g; if (!g.nama || !+g.target || !nSet(g) || !g.akun) { toast(L('Lengkapi nama, target, setoran, dan akun', 'Fill in name, target, deposit and account')); return; }
    g.set = nSet(g); if (!partner(g.own)) { g.status = 'aktif'; g.ap = {oleh: me(), tgl: today()}; wSave(); Z.go('g5d', W.id); toast(L('Dana Tujuan aktif', 'Goal active')); return; }
    if (a === 'send') { var wm = cfg().wam; if (wm === 'app') a = 'sendapp'; else { wSave(); reshow(sendHTML(Object.assign({}, g, {id: W.id}), wm === 'auto' && !$('#g5wam') ? 1 : 0)); return; } }
    if (a === 'sendwa') { Z.resheet(sendHTML(Object.assign({}, g, {id: W.id}), 1)); return; }
    var msg = a === 'wago' ? ($('#g5wam') || {}).value : '', att = a === 'wago' && ($('#g5watt') || {}).checked;
    g.status = 'wait'; g.kirim = {oleh: me(), tgl: today()}; g.note = null; wSave(); var sv = Object.assign({}, g, {id: W.id});
    Z.close(); S.stack = S.stack.filter(function (p) { return !(p.name === 'x42' && p.arg === 'g5n'); }); Z.go('g5', ''); toast(L('Terkirim · ', 'Sent · ') + partner(g.own) + L(' diminta menyetujui', ' asked to approve'));
    if (a === 'wago') waOpen(msg || waText(sv), att ? file(sv) : null);
  }
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t || !t.getAttribute || !t.getAttribute('data-g5w') || !W.g) return; var k = t.getAttribute('data-g5w');
    W.g[k] = k === 'target' || k === 'a0' ? num(t.value) : t.value; clearTimeout(W.tm); W.tm = setTimeout(wSave, 900);
  });
  document.addEventListener('change', function (ev) { var t = ev.target; if (t && t.getAttribute && t.getAttribute('data-g5w') && W.g) { if (t.getAttribute('data-g5w') === 'tenggat') W.setM = 0; wSave(); rer(); } });
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t || t.id !== 'g5file' || !t.files || !t.files[0] || !W.g) return; var f = t.files[0], r = new FileReader();
    r.onload = function () { var im = new Image(); im.onload = function () { var cw = 480, ch = 300, c = document.createElement('canvas'); c.width = cw; c.height = ch; var x = c.getContext('2d'), sc = Math.max(cw / im.width, ch / im.height), w = im.width * sc, h = im.height * sc; x.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h); var q = 0.72, u = c.toDataURL('image/jpeg', q); while (u.length > 40000 && q > 0.3) { q -= 0.08; u = c.toDataURL('image/jpeg', q); } W.g.foto = u; wSave(); rer(); }; im.src = r.result; };
    r.readAsDataURL(f);
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-g5]'); if (!b) return; ev.stopPropagation();
    var a = b.getAttribute('data-g5'), v = b.getAttribute('data-v') || '', g;
    if (a === 'close') { Z.close(); return; }
    if (a === 'd') { U.tab = 'jadwal'; U.hr = false; U.sim = null; Z.go('g5d', v); return; }
    if (a === 'bk') { var car = b.parentNode, cc = null, bst = 1e9, ci, dd2; for (ci = 0; ci < car.children.length; ci++) { dd2 = Math.abs(car.children[ci].offsetLeft - car.scrollLeft - 20); if (dd2 < bst) { bst = dd2; cc = car.children[ci]; } } if (cc === b) { var pb = b.querySelector('.g5ac .r button:last-child'); if (pb) pb.click(); } else car.scrollTo({left: b.offsetLeft - 20, behavior: 'smooth'}); return; }
    if (a === 'grp') { U.grp = v; U.sel = ''; rer(); return; }
    if (a === 'rems') { if (X.rem && X.rem.open) X.rem.open('', 'tuj'); return; }
    if (a === 'qs') { reshow(qsHTML()); return; }
    if (a === 'qsg') { g = get(v); Z.close(function () { if (g) setor(g); }); return; }
    if (a === 'kel') { reshow(kelHTML(v)); return; }
    if (a === 'hps') { Z.resheet(kelHTML(v, 'hps')); return; }
    if (a === 'bat') { g = get(v); var pn0 = g.shared ? partner(me()) : ''; upd(g, {arsip: today(), batal: {oleh: me(), tgl: today()}}); Z.close(); rer(); toast(L('Tujuan dibatalkan', 'Goal cancelled') + (pn0 ? ' · ' + pn0 + L(' diberi notifikasi', ' notified') : '')); return; }
    if (a === 'pul') { g = get(v); upd(g, {arsip: '', batal: null}); rer(); toast(L('Tujuan dipulihkan', 'Goal restored')); return; }
    if (a === 'hpsok') { g = get(v); if (!g) return; if (String(($('#g5hn') || {}).value || '').trim().toLowerCase() !== String(g.nama).trim().toLowerCase()) { toast(L('Nama belum cocok', 'Name does not match')); return; } var pn1 = g.shared ? partner(me()) : ''; put(Object.assign({}, g, {aktif: false, hapus: {oleh: me(), tgl: today()}}), true); Z.close(); U.sel = ''; Z.go('g5', ''); toast(L('Tujuan dihapus', 'Goal deleted') + (pn1 ? ' · ' + pn1 + L(' diberi notifikasi', ' notified') : '')); return; }
    if (a === 'foto') { var fi = $('#g5file'); if (fi) fi.click(); return; }
    if (a === 'fotox') { if (W.g) { W.g.foto = ''; wSave(); rer(); } return; }
    if (a === 'hr') { U.hr = !U.hr; rer(); return; }
    if (a === 'tab') { U.tab = b.getAttribute('data-t'); if (cur0() !== 'g5d') Z.go('g5d', v); else rer(); setTimeout(function () { var f = $('#g5tabs'); if (f) f.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 60); return; }
    if (a === 'rem') { var r = reminders().filter(function (z) { return z.key === v; })[0]; if (r) openRem(r); return; }
    if (a === 'new') { openNew(); return; }
    if (a === 'edit') { g = get(v); if (g) openEdit(g); return; }
    if (a === 'bud') { Z.go('bud'); return; }
    if (a === 'alo') { reshow(aloHTML()); return; }
    if (a === 'alf') { Z.resheet(aloHTML(v)); return; }
    if (a === 'alt') { g = get(v); var fr = free(g.akun); if (fr <= 0) return; upd(g, {al: (g.al || []).concat([{d: today(), a: Math.round(fr), by: me()}])}); Z.close(); rer(); toast(L('Dialokasikan ', 'Allocated ') + jt(fr) + L(' ke ', ' to ') + g.nama); return; }
    if (a === 'fev') { reshow(fevHTML()); return; }
    if (a === 'fevp') { var e = X.e5 && X.e5.get(v); if (!e) return; Z.close(function () { var y = String(+String(e.mulai || today()).substr(0, 4) + 1); openNew({nama: e.nama + ' ' + y, tpl: 'lib', target: Math.round(Math.max(X.e5.usd(e), X.e5.total(e)) * 1.05 / 50000) * 50000, tenggat: y + String(e.mulai || today()).substr(4, 6), shared: e.shared ? 1 : 0, _ev: 1}); }); return; }
    if (a === 'setor') { g = get(v); if (!g || g.status !== 'aktif') { toast(L('Tujuan belum aktif', 'Goal not active yet')); return; } if (free(g.akun) > 0) { SS = {id: g.id, a: 0}; reshow(ssHTML()); return; } setor(g); return; }
    if (a === 'sf') { g = get(v); if (!g) return; var fr0 = Math.round(Math.max(0, free(g.akun))), sr0 = Math.round(+g.target - cur(g)); SS = {id: g.id, a: sr0 > 0 ? Math.min(fr0, sr0) : fr0}; reshow(ssHTML()); return; }
    if (a === 'sva') { SS.a = +v; Z.resheet(ssHTML()); return; }
    if (a === 'setor2') { g = get(v); Z.close(function () { setor(g); }); return; }
    if (a === 'sok') { g = get(v); var sa = Math.min(num(($('#g5sa') || {}).value), Math.round(Math.max(0, free(g.akun)))); if (!sa) { toast(L('Isi nominal dulu', 'Enter an amount')); return; } upd(g, {al: (g.al || []).concat([{d: today(), a: sa, by: me(), s: 1}])}); Z.close(); rer(); toast(L('Dialokasikan ', 'Allocated ') + jt(sa) + L(' ke ', ' to ') + g.nama); return; }
    if (a === 'tarik') { g = get(v); if (!g) return; TF = {id: g.id, a: isDone(g) ? Math.round(cur(g)) : 0, m: 'tf'}; reshow(tarikHTML()); return; }
    if (a === 'tav') { TF.a = +v; Z.resheet(tarikHTML()); return; }
    if (a === 'tam') { TF.a = num(($('#g5ta') || {}).value); TF.m = v; Z.resheet(tarikHTML()); return; }
    if (a === 'taok') { g = get(TF.id); var am = Math.min(num(($('#g5ta') || {}).value), Math.round(cur(g))); if (!am) { toast(L('Isi nominal dulu', 'Enter an amount')); return; }
      if (TF.m === 'lp') { var y2 = upd(g, {al: (g.al || []).concat([{d: today(), a: -am, by: me()}])}); if (cur(y2) <= 0 && isDone(g)) upd(y2, {arsip: today()}); Z.close(); rer(); toast(L('Dilepas ', 'Released ') + jt(am) + L(' ke saldo bebas', ' to free balance')); return; }
      formOpen(TF.m === 'ex' ? {jenis: 'Expense', dompet: g.akun, jumlah: am, barang: g.nama, g5w: g.id} : {jenis: 'Transfer', dompet: g.akun, jumlah: am, barang: L('Tarik ', 'Withdraw ') + g.nama, g5w: g.id}); return; }
    if (a === 'arsip') { g = get(v); upd(g, {arsip: today()}); rer(); toast(L('Diarsipkan · pindah ke Selesai', 'Archived')); return; }
    if (a === 'png') { g = get(v); var f = file(g); if (f) f.then(function (fl) { if (fl && navigator.share && navigator.canShare && navigator.canShare({files: [fl]})) navigator.share({files: [fl]}).catch(function () {}); else if (fl) { var u = URL.createObjectURL(fl), l = document.createElement('a'); l.href = u; l.download = fl.name; l.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 3000); } }); return; }
    if (a === 'rmwa') { g = get(v); waOpen(L('Halo, mohon ditinjau Dana Tujuan "', 'Hi, please review the goal "') + g.nama + '" 🙏\n' + link(g.id), null); return; }
    if (a === 'ss') { U.sim.set = Math.max(50000, U.sim.set + +v); rer(); return; }
    if (a === 'ssv') { U.sim.set = +v; rer(); return; }
    if (a === 'ssok') { g = get(v); if (!partner(me())) { upd(g, {set: U.sim.set}); rer(); toast(L('Setoran diubah', 'Deposit updated')); return; } upd(g, {chg: {set: U.sim.set, oleh: me(), tgl: today()}}); rer(); toast(L('Diajukan ke ', 'Proposed to ') + partner(me()) + L(' · aturan lama tetap berlaku', ' · old rules apply')); return; }
    if (a === 'appr') { reshow(apprHTML(v)); return; }
    if (a === 'aprn') { Z.resheet(apprHTML(v, 1)); return; }
    if (a === 'aprq') { g = get(v); var tx = ($('#g5apn') || {}).value || '', wa = ($('#g5apwa') || {}).checked; upd(g, {status: 'ubah', note: {oleh: me(), teks: tx, tgl: today()}}); Z.close(); rer(); toast(L('Catatan terkirim', 'Note sent')); if (wa) waOpen(L('Catatan Dana Tujuan "', 'Note on goal "') + g.nama + '": ' + tx + '\n' + link(g.id), null); return; }
    if (a === 'aprok') { g = get(v); upd(g, {status: 'aktif', ap: {oleh: me(), tgl: today()}, note: null}); Z.close(); rer(); toast(L('Disetujui · "', 'Approved · "') + g.nama + L('" aktif', '" active')); return; }
    if (a === 'chga') { reshow(chgHTML(v)); return; }
    if (a === 'chgok') { g = get(v); var c = g.chg || {}, y = {chg: null}; ['target', 'tenggat', 'set', 'sh', 'day'].forEach(function (k) { if (c[k] !== undefined) y[k] = c[k]; }); upd(g, y); Z.close(); rer(); toast(L('Perubahan disetujui', 'Change approved')); return; }
    if (a === 'chgr' || a === 'chgx') { g = get(v); upd(g, {chg: null}); Z.close(); rer(); toast(a === 'chgx' ? L('Pengajuan dibatalkan', 'Proposal cancelled') : L('Perubahan ditolak', 'Change declined')); return; }
    /* form */
    if (!W.g) return;
    if (a === 'tpl') { var tp = TPL.filter(function (x) { return x[0] === v; })[0]; W.g.tpl = v; W.g.ic = tp[2]; W.setM = 0; if (v === 'dd') { W.g.nama = W.g.nama || L('Dana Darurat', 'Emergency fund'); W.mult = 6; W.g.target = 6 * avgExp(); W.g.tenggat = ''; W.g.shared = 1; W.g.set = W.g.set || Math.ceil(W.g.target / 24 / 50000) * 50000; W.setM = 1; } else if (!W.g.tenggat) W.g.tenggat = mAdd(ym(today()), 12) + '-28'; wSave(); rer(); return; }
    if (a === 'mult') { W.mult = +v; W.g.target = W.mult * avgExp(); wSave(); rer(); return; }
    if (a === 'tg') { W.g.tenggat = +v ? mAdd(ym(today()), +v) + '-28' : ''; W.setM = +v ? 0 : 1; if (!+v && !+W.g.set) W.g.set = Math.ceil((+W.g.target || 0) / 24 / 50000) * 50000; wSave(); rer(); return; }
    if (a === 'ns') { W.g.set = Math.max(0, nSet(W.g) + +v); W.setM = 1; wSave(); rer(); return; }
    if (a === 'day') { W.g.day = +v; wSave(); rer(); return; }
    if (a === 'acc') { W.g.akun = v; W.g.a0 = Math.min(+W.g.a0 || 0, Math.max(0, free(v))); wSave(); rer(); return; }
    if (a === 'a0') { W.g.a0 = +v; wSave(); rer(); return; }
    if (a === 'shr') { W.g.shared = +v; wSave(); rer(); return; }
    if (a === 'shp') { W.g.sh = Math.min(95, Math.max(5, (+W.g.sh || 50) + +v)); wSave(); rer(); return; }
    if (a === 'shs') { W.g.sh = +v; wSave(); rer(); return; }
    if (a === 'del') { if (W.id) put(Object.assign({}, W.g, {id: W.id, aktif: false}), true); W = {g: null}; S.stack = S.stack.filter(function (p) { return !(p.name === 'x42' && p.arg === 'g5n'); }); Z.go('g5', ''); toast(L('Draf dihapus', 'Draft deleted')); return; }
    if (a === 'send' || a === 'sendwa' || a === 'sendapp' || a === 'wago') { sendGoal(a); return; }
    if (a === 'chgsend') { var o0 = get(W.id), ng = W.g, s1 = nSet(ng); if (!o0) return; var cc = {target: +ng.target, tenggat: ng.tenggat || '', set: s1, sh: +ng.sh, day: +ng.day, oleh: me(), tgl: today()};
      var y3 = {nama: ng.nama, foto: ng.foto || ''}; if (!partner(me())) { Object.assign(y3, cc, {chg: null}); delete y3.oleh; delete y3.tgl; } else y3.chg = cc; upd(o0, y3); Z.go('g5d', W.id); toast(partner(me()) ? L('Diajukan ke ', 'Proposed to ') + partner(me()) : L('Tersimpan', 'Saved')); return; }
  }, true);
  function hashCheck() { var m = /#g5=([A-Za-z0-9_-]+)/.exec(location.hash || ''); if (!m) return; try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {} var go = function (k) { var g = get(m[1]); if (g) { Z.go('g5d', g.id); if (g.status === 'wait' && g.own !== me()) setTimeout(function () { reshow(apprHTML(g.id)); }, 300); else if (g.chg && g.chg.oleh !== me()) setTimeout(function () { reshow(chgHTML(g.id)); }, 300); } else if (k < 20) setTimeout(function () { go(k + 1); }, 700); }; go(0); }
  window.addEventListener('hashchange', hashCheck); setTimeout(hashCheck, 1700);

  /* ===================== halaman ===================== */
  var eyeR = function () { return '<button class="m-ib" data-m="eye" aria-label="' + L('Sembunyikan nominal', 'Hide amounts') + '">' + (hid() ? IC.eyeoff : IC.eye) + '</button>'; };
  Z.page('g5', {title: function () { return L('Dana Tujuan', 'Savings goals'); }, right: eyeR, render: function () { return list(); }});
  Z.page('g5d', {title: function (p) { var g = get(p.extra); return g ? g.nama : L('Dana Tujuan', 'Savings goal'); }, right: function (p) { var g = get(p.extra); return g && !g.arsip && (g.own === me() || (g.shared && g.status === 'aktif')) && g.status !== 'wait' ? '<button class="m-ib" data-g5="edit" data-v="' + esc(g.id) + '" aria-label="' + L('Ubah', 'Edit') + '">' + IC.edit + '</button>' : ''; }, render: function (p) { return detail(p.extra); }});
  Z.page('g5n', {title: function () { return W.mode === 'chg' ? L('Ubah tujuan', 'Edit goal') : W.id ? L('Draf tujuan', 'Goal draft') : L('Tujuan baru', 'New goal'); }, right: function () { return ''; }, render: function (p) { if (!W.g || (p.extra && W.id !== p.extra)) { var g = get(p.extra); if (g) { W = {id: g.id, g: clone(g), mode: g.status === 'aktif' ? 'chg' : 'new', setM: 1, mult: 6}; } else if (!W.g) W = {id: '', g: blank(), mode: 'new', setM: 0, mult: 6}; } return form(); }});

  /* ===================== Form Catat: setoran / penarikan ===================== */
  function formGoals(acc) { return all().filter(function (g) { return act(g) && !g.old && !isDone(g) && g.akun === acc && involved(g); }); }
  function fOn(Q) { return !!(Q.g5w || (Q.t === 'trf' && (Q.g5 || formGoals(Q.acc2).length))); }
  function fAuto(Q) {
    if (Q.g5w || Q.t !== 'trf' || Q.edit) return; var G = formGoals(Q.acc2);
    if (Q.g5 && Q.g5 !== 'none' && !G.some(function (g) { return g.id === Q.g5.g; })) Q.g5 = undefined;
    if (Q.g5 !== undefined || !G.length) return; var k = ym(today());
    G.sort(function (a, b) { var da = mine(a) - deps(a, k, me()), db = mine(b) - deps(b, k, me()); return db - da; }); Q.g5 = {g: G[0].id, auto: 1}; Q.b5 = null;
  }
  function fVal(Q) { if (Q.g5w) { var w = get(Q.g5w); return w ? L('Tarik dari ', 'Withdraw from ') + w.nama : ''; } fAuto(Q); if (Q.g5 === 'none') return L('Tidak dialokasikan', 'Not allocated'); if (Q.g5 && Q.g5.g) { var g = get(Q.g5.g); return g ? L('Dana Tujuan: ', 'Goal: ') + g.nama : ''; } return ''; }
  function fPanel(Q, sgrp) {
    if (Q.g5w) { var w = get(Q.g5w); return w ? '<div class="nr">' + L('Penarikan dari Dana Tujuan "', 'Withdrawal from goal "') + esc(w.nama) + L('". Tidak masuk budget bulanan.', '". Not counted in the monthly budget.') + '</div>' : ''; }
    fAuto(Q); var G = formGoals(Q.acc2); if (!G.length) return ''; var k = ym(today());
    var chip = function (val, lab, note, on) { return '<button data-a="b5" data-v="' + esc(val) + '" class="' + (on ? 's' : '') + '">' + esc(lab) + (note ? '<small>' + esc(note) + '</small>' : '') + '</button>'; };
    var h = sgrp(L('Dana Tujuan', 'Savings goal'), G.map(function (g) { var d = Math.max(0, mine(g) - (g.shared ? deps(g, k, me()) : deps(g, k))); return chip('g5|' + g.id, g.nama, d ? L('sisa bulan ini ', 'due ') + jt(d) : L('bulan ini lunas', 'done this month'), Q.g5 && Q.g5.g === g.id); }).join('') + chip('g5|none', L('Tidak dialokasikan', 'Not allocated'), '', Q.g5 === 'none'), false);
    h += '<div class="nr">' + (Q.g5 && Q.g5.g ? (Q.g5.auto ? '✓ ' + L('Dipilih otomatis. ', 'Picked automatically. ') : '') + L('Masuk sebagai setoran dan mencentang baris Tabungan di Budget.', 'Counts as a deposit and ticks the Budget savings line.') : L('Hanya memindahkan uang ke akun penampung (jadi saldo bebas, bisa dialokasikan nanti).', 'Just moves money (free balance).')) + '</div>';
    return h;
  }
  function fPick(Q, v) { var q = v.split('|'); if (q[0] !== 'g5') return false; if (q[1] === 'none') Q.g5 = Q.g5 === 'none' ? undefined : 'none'; else Q.g5 = Q.g5 && Q.g5.g === q[1] && !Q.g5.auto ? 'none' : {g: q[1]}; Q.b5 = null; return true; }
  function fSaved(x, Q) {
    if (!Q) return false;
    if (Q.g5w) { var w = get(Q.g5w); if (!w) return true; var l1 = Object.assign({}, w.links || {}); l1[x.ID] = -1; var y = upd(w, {links: l1}); if (cur(y) <= 0) upd(y, {arsip: today()}); if (w.shared) toast(L('Ditarik dari ', 'Withdrawn from ') + w.nama + ' · ' + partner(me()) + L(' diberi notifikasi', ' notified')); return true; }
    if (Q.t === 'trf' && Q.g5 && Q.g5.g) { var g = get(Q.g5.g); if (!g) return false; var l2 = Object.assign({}, g.links || {}); l2[x.ID] = 1; upd(g, {links: l2}); return true; }
    return false;
  }
  if (X.m5c && X.m5c.open) { var o5 = X.m5c.open; X.m5c.open = function (init) { var r = o5.apply(this, arguments); try { var Q = X.m5c.state && X.m5c.state(); if (Q && init) { if (init.g5) { Q.g5 = init.g5 === 'none' ? 'none' : {g: init.g5}; Q.b5 = init.g5 === 'none' ? 'none' : null; } if (init.g5w) { Q.g5w = init.g5w; Q.b5 = 'none'; Q.g5 = undefined; } else Q.g5w = null; } } catch (er) {} return r; }; }

  X.g5 = {all: all, get: get, put: put, flush: flush, cur: cur, isDone: isDone, budLines: budLines, txGoal: txGoal, txOut: txOut, reminders: reminders, openRem: openRem, free: free,
    fOn: fOn, fAuto: fAuto, fVal: fVal, fPanel: fPanel, fPick: fPick, fSaved: fSaved, openNew: openNew, state: function () { return W; }};
})();
