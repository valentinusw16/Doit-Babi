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
  function penampung() { return myAccs().filter(function (d) { return ['Tunai', 'Bank', 'E-Wallet', 'Ewallet', 'Dompet Digital'].indexOf(d.Tipe) >= 0 || !d.Tipe; }); }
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
  var SIL = {
    dd: '<path d="M50 5l38 13v28c0 25-17 42-38 50C29 88 12 71 12 46V18z"/>',
    lib: '<rect x="44" y="6" width="12" height="82" rx="6"/><path d="M44 38L6 62v7l38-12zM56 38l38 24v7L56 57zM44 74L28 88v5l16-6zM56 74l16 14v5l-16-6z"/>',
    big: '<rect x="15" y="16" width="70" height="48" rx="6"/><path d="M4 70h92l-7 12a5 5 0 0 1-4 2H15a5 5 0 0 1-4-2z"/>',
    edu: '<path d="M48 22C36 12 20 12 6 18v62c14-6 30-6 42 2z"/><path d="M52 22c12-10 28-10 42-4v62c-14-6-30-6-42 2z"/>',
    veh: '<path d="M6 66V52c0-4 2-7 6-8l11-3 13-17h30l15 17 8 3c4 1 7 4 7 8v14z"/><circle cx="27" cy="70" r="10"/><circle cx="73" cy="70" r="10"/>',
    own: '<circle cx="50" cy="50" r="43"/>'
  };
  function art(g, v, p, col, pend, dn) {
    var id = 'ar' + (++JN), t = g.tpl || 'own', dnb = dn ? '<circle cx="88" cy="12" r="10" fill="#2f7a58"/><path d="M83 12l4 4 7-8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : '', gold = '#e3a92b', ic = I[g.ic] || I[tplOf(g)[2]] || I.target, k, i;
    if (v === 'fill') {
      var h = 86 * p / 100, y = 94 - h;
      return '<svg class="g5a" viewBox="0 0 100 100"><defs><clipPath id="' + id + '">' + (SIL[t] || SIL.own) + '</clipPath><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (dn ? gold : col) + '"/><stop offset="1" stop-color="' + (dn ? '#b9781a' : col) + '" stop-opacity=".7"/></linearGradient></defs><g fill="' + col + '" fill-opacity=".13">' + (SIL[t] || SIL.own) + '</g><g clip-path="url(#' + id + ')">' + (h > 0 ? '<path d="M0 ' + y + 'q12 -3.5 25 0t25 0t25 0t25 0V100H0z" fill="url(#' + id + 'g)"/><path d="M0 ' + (y + 5) + 'q12 -3.5 25 0t25 0t25 0t25 0" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" fill="none"/>' : '') + '<path d="M10 20c8-8 18-12 30-12" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round" fill="none"/></g><g fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round" stroke-opacity=".85">' + (SIL[t] || SIL.own) + '</g>' + dnb + '</svg>';
    }
    if (v === 'coin') {
      var n = p > 0 ? Math.max(1, Math.round(p / 100 * 16)) : 0, o = '<ellipse cx="50" cy="94" rx="34" ry="5" fill="#000" fill-opacity=".18"/>';
      for (i = 0; i < n; i++) { var cy = 88 - i * 4.2, dx = (i % 2 ? 1.6 : -1.4); o += '<path d="M' + (26 + dx) + ' ' + cy + 'v4.2a24 7 0 0 0 48 0V' + cy + 'z" fill="#b57d1c"/><path d="M' + (26 + dx) + ' ' + cy + 'v4.2a24 7 0 0 0 48 0V' + cy + '" fill="none" stroke="#8f5f10" stroke-width=".8"/><ellipse cx="' + (50 + dx) + '" cy="' + cy + '" rx="24" ry="7" fill="url(#' + id + 'c)" stroke="#a8741a" stroke-width=".8"/>'; }
      if (n) o += '<ellipse cx="' + (50 + (((n - 1) % 2) ? 1.6 : -1.4)) + '" cy="' + (88 - (n - 1) * 4.2) + '" rx="14" ry="3.6" fill="none" stroke="#a8741a" stroke-opacity=".55" stroke-width=".9"/>';
      var ty = 88 - 16 * 4.2;
      return '<svg class="g5a" viewBox="0 0 100 100"><defs><radialGradient id="' + id + 'c" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#f0b93a"/><stop offset="1" stop-color="#c28a1e"/></radialGradient></defs>' + (dn ? '' : '<path d="M8 ' + ty + 'H92" stroke="' + col + '" stroke-width="1.6" stroke-dasharray="4 4" stroke-opacity=".7"/><path d="M90 ' + (ty - 14) + 'v14" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/><path d="M90 ' + (ty - 14) + 'l-12 4.5 12 4.5z" fill="' + col + '"/>') + o + (dn ? '<path d="M50 ' + (88 - n * 4.2 - 3) + 'v-14" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round"/><path d="M50 ' + (88 - n * 4.2 - 17) + 'l14 5-14 5z" fill="' + col + '"/>' : '') + '</svg>';
    }
    if (v === 'mount') {
      var P1 = [[12, 86], [40, 78], [26, 66], [58, 60], [48, 48], [72, 40], [78, 22]], L1 = [], tot = 0, f = p / 100, px = P1[0][0], py = P1[0][1], part = 'M' + P1[0][0] + ' ' + P1[0][1];
      for (i = 1; i < P1.length; i++) { L1.push(Math.hypot(P1[i][0] - P1[i - 1][0], P1[i][1] - P1[i - 1][1])); tot += L1[i - 1]; }
      var want = tot * f, acc = 0;
      for (i = 1; i < P1.length; i++) { if (acc + L1[i - 1] <= want) { acc += L1[i - 1]; px = P1[i][0]; py = P1[i][1]; part += 'L' + px + ' ' + py; } else { var r = (want - acc) / L1[i - 1]; px = P1[i - 1][0] + (P1[i][0] - P1[i - 1][0]) * r; py = P1[i - 1][1] + (P1[i][1] - P1[i - 1][1]) * r; part += 'L' + px.toFixed(1) + ' ' + py.toFixed(1); break; } }
      return '<svg class="g5a" viewBox="0 0 100 100"><circle cx="22" cy="20" r="9" fill="#ffd27a" fill-opacity=".9"/><path d="M0 92L34 40l16 24 20-44 30 72z" fill="' + col + '" fill-opacity=".28"/><path d="M0 92L28 56l14 16 34-52 24 72z" fill="' + col + '" fill-opacity=".75"/><path d="M68 29l8-9 9 14-6-3-4 4-3-4z" fill="#fff" fill-opacity=".9"/><path d="M0 92h100v8H0z" fill="' + col + '" fill-opacity=".9"/><polyline points="' + P1.map(function (q) { return q.join(','); }).join(' ') + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.8" stroke-dasharray="3 3"/><path d="' + part + '" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M78 22V8" stroke="#3a2a1a" stroke-width="1.8"/><path d="M78 8l11 4-11 4z" fill="' + (dn ? gold : '#d4493a') + '"/>' + (pend ? '' : '<circle cx="' + px + '" cy="' + py + '" r="4.6" fill="#fff" stroke="' + col + '" stroke-width="2.4"/><circle cx="' + px + '" cy="' + (py - 2) + '" r="1.2" fill="' + col + '"/>') + (dn ? '<circle cx="88" cy="40" r="2" fill="' + gold + '"/><circle cx="66" cy="12" r="1.6" fill="' + gold + '"/>' : '') + '</svg>';
    }
    if (v === 'medal') {
      var cc = 2 * Math.PI * 38, rg = dn ? gold : col, inner = ic.replace('<svg', '<svg x="32" y="30" width="36" height="36" style="stroke:' + (dn ? '#8a5a10' : col) + '"');
      return '<svg class="g5a" viewBox="0 0 100 108"><defs><radialGradient id="' + id + 'm" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="' + (dn ? '#f6dc9a' : col) + '" stop-opacity=".28"/></radialGradient></defs>' + (dn ? '<path d="M34 80l-8 24 14-7 6 9 6-24zM66 80l8 24-14-7-6 9-6-24z" fill="#d4493a"/><path d="M34 80l-8 24 14-7 6 9" fill="none" stroke="#a82f22" stroke-opacity=".5"/>' : '') + '<circle cx="50" cy="48" r="45" fill="' + rg + '" fill-opacity="' + (dn ? '.35' : '.12') + '"/><circle cx="50" cy="48" r="38" fill="none" stroke="' + col + '" stroke-opacity=".18" stroke-width="9"/><circle cx="50" cy="48" r="38" fill="none" stroke="' + rg + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (cc * p / 100).toFixed(1) + ' ' + cc.toFixed(1) + '" transform="rotate(-90 50 48)"/><circle cx="50" cy="48" r="30" fill="url(#' + id + 'm)" stroke="' + rg + '" stroke-opacity=".5" stroke-width="1.4"/>' + inner + '<path d="M30 40a22 22 0 0 1 14-13" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round" fill="none"/>' + (dn ? '<circle cx="90" cy="14" r="2.4" fill="' + gold + '"/><circle cx="10" cy="22" r="1.8" fill="' + gold + '"/>' : '') + '</svg>';
    }
    /* buku tabungan */
    var inner2 = ic.replace('<svg', '<svg x="39" y="38" width="32" height="32" style="stroke:#fff"');
    return '<svg class="g5a" viewBox="0 0 110 120"><defs><linearGradient id="' + id + 'l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".1" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs><g transform="rotate(-3 55 60)"><rect x="22" y="12" width="78" height="100" rx="5" fill="#000" fill-opacity=".14" transform="translate(3 4)"/><rect x="16" y="6" width="78" height="100" rx="5" fill="#f4eee2"/><rect x="18" y="8" width="78" height="100" rx="5" fill="' + col + '"/><rect x="18" y="8" width="78" height="100" rx="5" fill="url(#' + id + 'l)"/><rect x="18" y="8" width="11" height="100" rx="5" fill="#000" fill-opacity=".22"/><g stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round">' + [18, 32, 46, 60, 74, 88].map(function (y) { return '<path d="M23.5 ' + y + 'v7"/>'; }).join('') + '</g><rect x="36" y="16" width="52" height="86" rx="3" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/><text x="62" y="27" text-anchor="middle" font-size="5.4" letter-spacing=".9" font-weight="700" fill="#fff" fill-opacity=".9" stroke="none">BUKU TABUNGAN</text><circle cx="55" cy="54" r="19" fill="#fff" fill-opacity=".16"/>' + inner2.replace('x="39" y="38"', 'x="46" y="45"') + '<text x="62" y="83" text-anchor="middle" font-size="6.4" font-weight="600" fill="#fff" fill-opacity=".9" stroke="none">' + esc(tplOf(g)[1]).toUpperCase() + '</text><rect x="42" y="90" width="40" height="5" rx="2.5" fill="#fff" fill-opacity=".3"/><rect x="42" y="90" width="' + (40 * p / 100).toFixed(1) + '" height="5" rx="2.5" fill="#fff"/>' + (dn ? '<circle cx="94" cy="14" r="9" fill="#fff" stroke="#2f7a58" stroke-width="2"/><path d="M90 14l3 3 5-6" stroke="#2f7a58" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '</g></svg>';
  }
  var IV = [['fill', L('Ikon', 'Icon')], ['coin', L('Koin', 'Coins')], ['mount', L('Gunung', 'Hill')], ['medal', L('Medali', 'Medal')], ['book', L('Buku', 'Book')]];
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

  var JN = 0;
  function jar(p, col, big) {
    var id = 'jc' + (++JN), hh = 56 * Math.max(0, Math.min(1, p / 100)), y = 84 - hh, coins = '', i, n = Math.round(p / 100 * 14);
    for (i = 0; i < n; i++) coins += '<circle cx="' + (18 + (i * 17) % 44) + '" cy="' + (80 - Math.floor(i / 3) * 9 - (i % 2) * 3) + '" r="5.2" fill="#f4c95d" stroke="#b9871f" stroke-width=".9"/>';
    return '<svg class="g5jar' + (big ? ' big' : '') + '" viewBox="0 0 80 96" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="M17 26h46v5c8 4 12 11 12 21v28a10 10 0 0 1-10 10H15a10 10 0 0 1-10-10V52c0-10 4-17 12-21z"/></clipPath><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".95"/><stop offset="1" stop-color="' + col + '" stop-opacity=".55"/></linearGradient></defs>' +
      '<g clip-path="url(#' + id + ')"><rect x="0" y="26" width="80" height="62" fill="rgba(255,255,255,.07)"/>' + (hh > 0 ? '<rect x="0" y="' + y + '" width="80" height="' + (hh + 6) + '" fill="url(#' + id + 'g)"/>' + coins : '') + '</g>' +
      '<path d="M17 26h46v5c8 4 12 11 12 21v28a10 10 0 0 1-10 10H15a10 10 0 0 1-10-10V52c0-10 4-17 12-21z" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2.2"/><rect x="14" y="14" width="52" height="11" rx="4" fill="#c9d2dd" stroke="rgba(255,255,255,.7)" stroke-width="1.6"/><rect x="30" y="8" width="20" height="7" rx="3" fill="#aab6c4"/><path d="M14 48c0-6 2-10 6-13" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round" fill="none"/></svg>';
  }
  function ring(p, col, done) {
    var r = 19, cf = 2 * Math.PI * r;
    return '<span class="g5rg" style="--c:' + col + '"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="' + r + '" class="bg"/><circle cx="24" cy="24" r="' + r + '" class="fg" stroke-dasharray="' + (cf * p / 100).toFixed(1) + ' ' + cf.toFixed(1) + '" transform="rotate(-90 24 24)"/></svg><b>' + (done ? '✓' : p + '<i>%</i>') + '</b></span>';
  }
  function row(g) {
    var c = cur(g), p = pct(g), st = stat(g), pend = g.status !== 'aktif', dn = isDone(g), col = colOf(g), tp = g.status === 'wait' && g.own !== me() ? 'appr' : g.status !== 'aktif' && g.own === me() ? 'edit' : 'd', can = g.status === 'aktif' && !g.arsip && !dn;
    return '<div class="g5row' + (g.arsip ? ' arch' : '') + '" data-g5="' + tp + '" data-v="' + esc(g.id) + '" style="--c:' + col + '"><div class="g5rgw">' + ring(pend ? 0 : p, col, dn || g.arsip) + '</div><div class="g5bdy"><b>' + esc(g.nama) + '</b><small>' + tag(st) + ' ' + (g.shared ? L('Bersama', 'Shared') : esc(g.own)) + ' · ' + midOf(g, pend) + '</small></div><div class="g5rtt"><b>' + (pend ? jt(+g.target) : rp(c)) + '</b><small>' + (pend ? 'target' : L('dari ', 'of ') + jt(+g.target)) + '</small></div>' + (can ? '<button class="g5sbt" data-g5="setor" data-v="' + esc(g.id) + '" aria-label="' + L('Setor', 'Deposit') + '">' + IC.plus + '</button>' : '') + '</div>';
  }
  var PAL = ['#2f7a58', '#2a62b0', '#7c4d96', '#c0533b', '#b27a14', '#0f8b8d', '#c2457a', '#4a5568'];
  var SH = [['jar', L('Toples', 'Jar')], ['pig', L('Babi', 'Pig')], ['hen', L('Ayam', 'Hen')], ['pot', L('Kendi', 'Pot')], ['chest', L('Peti', 'Chest')]];
  function shp(kind, p, col, lt) {
    var id = 'jd' + (++JN), C = lt ? '#e9eef5' : col, U1 = '#' + id, q = function (n) { return 'url(#' + id + n + ')'; },
      two = function (tag, at) { return '<' + tag + ' ' + at + ' fill="' + C + '"/><' + tag + ' ' + at + ' fill="' + q('l') + '"/>'; },
      T = {
      jar: {b: 'M22 34h56v6c9 5 14 13 14 25v35a12 12 0 0 1-12 12H20a12 12 0 0 1-12-12V65c0-12 5-20 14-25z', y0: 40, y1: 108, x0: 14, x1: 86, o: '50 20', sx: 50, sy: 28,
        lid: two('rect', 'x="17" y="18" width="66" height="17" rx="5"') + '<g stroke="#000" stroke-opacity=".22" stroke-width="1.4">' + [24, 30, 36, 42, 48, 54, 60, 66, 72, 78].map(function (x) { return '<path d="M' + x + ' 21v11"/>'; }).join('') + '</g><rect x="17" y="32" width="66" height="3.4" rx="1.7" fill="#000" fill-opacity=".25"/>',
        dc: '<path d="M22 34h56" stroke="#fff" stroke-opacity=".55" stroke-width="2.4"/><path d="M15 66c0-9 3-14 9-19" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M15 80v14" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/><path d="M87 70v18" stroke="#fff" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round"/><path d="M14 105c10 4 62 4 72 0" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>'},
      pig: {b: 'M10 80c0-20 17-33 37-33 12 0 21 3 28 9 5 3 7 8 7 15 0 8-3 13-9 18-5 8-13 14-24 14H44C24 103 10 94 10 80z', y0: 50, y1: 104, x0: 16, x1: 80, o: '50 49', sx: 48, sy: 46,
        lid: '<rect x="33" y="44" width="30" height="8" rx="4" fill="#2b2f38"/>' + two('rect', 'x="31" y="40" width="34" height="7" rx="3.5"') + '<rect x="38" y="43" width="20" height="2" rx="1" fill="#1b1e24"/>',
        dc: '<path d="M26 56l-3-16c-1-3 2-4 4-3l13 9z" fill="' + C + '" stroke="' + C + '" stroke-width="2"/><path d="M27 52l-2-10 9 6z" fill="#fff" fill-opacity=".5"/><path d="M58 53l8-15c1-3 4-2 5 0l3 14z" fill="' + C + '" stroke="' + C + '" stroke-width="2"/><path d="M62 51l5-9 2 9z" fill="#fff" fill-opacity=".5"/>' +
          '<ellipse cx="86" cy="76" rx="11" ry="10" fill="' + C + '"/><ellipse cx="86" cy="76" rx="11" ry="10" fill="' + q('l') + '"/><ellipse cx="89" cy="76" rx="8" ry="8.5" fill="#fff" fill-opacity=".28"/><ellipse cx="86" cy="72" rx="2" ry="3" fill="#2b2f38" transform="rotate(-8 86 72)"/><ellipse cx="86" cy="80" rx="2" ry="3" fill="#2b2f38" transform="rotate(8 86 80)"/>' +
          '<ellipse cx="69" cy="66" rx="3.6" ry="4.2" fill="#1b1e24"/><circle cx="70.4" cy="64.4" r="1.2" fill="#fff"/><ellipse cx="64" cy="76" rx="5" ry="3" fill="#ff7a8a" fill-opacity=".35"/>' +
          '<path d="M16 66c-8-4-10-12-4-14 5-1 6 4 2 5" stroke="' + C + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<path d="M24 98h14v14a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z" fill="' + C + '"/><path d="M24 98h14v14a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z" fill="' + q('l') + '"/><path d="M58 98h14v14a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z" fill="' + C + '"/><path d="M58 98h14v14a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z" fill="' + q('l') + '"/>' +
          '<path d="M20 62c6-8 16-11 26-11" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M18 88c2 5 5 8 9 10" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round" fill="none"/>'},
      hen: {b: 'M12 78c0-22 15-36 34-36 8 0 14 2 19 6 5-2 9-1 12 3 3 5 1 11-4 14 1 3 1 6 1 9 0 22-14 40-34 40-17 0-28-14-28-36z', y0: 48, y1: 108, x0: 18, x1: 76, o: '46 44', sx: 44, sy: 42,
        lid: '<rect x="31" y="46" width="28" height="7" rx="3.5" fill="#2b2f38"/>' + two('rect', 'x="29" y="41" width="32" height="7" rx="3.5"'),
        dc: '<path d="M14 66c-8-10-10-20-5-26 2 8 7 12 13 14z" fill="' + C + '"/><path d="M12 78c-10-6-14-14-11-22 4 7 9 9 15 10z" fill="' + C + '"/><path d="M14 70c-6-8-6-14-3-18" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>' +
          '<circle cx="83" cy="37" r="14" fill="' + C + '"/><circle cx="83" cy="37" r="14" fill="' + q('l') + '"/><path d="M96 38l10 5-10 5z" fill="#f2a73b" stroke="#c9801c" stroke-width="1"/><path d="M95 49c2 7-2 12-6 11-3-1-3-8 0-11z" fill="#d4493a"/>' +
          '<path d="M72 26c-1-9 5-13 8-8 2-5 9-4 8 3 4-1 6 4 2 8z" fill="#e24a3b" stroke="#b23325" stroke-width="1"/><circle cx="87" cy="34" r="3.2" fill="#1b1e24"/><circle cx="88" cy="33" r="1.1" fill="#fff"/>' +
          '<path d="M32 74c10-8 26-8 34 2-3 10-14 18-26 14-6-3-8-10-8-16z" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/><path d="M38 80c8-4 14-3 20 2M40 88c6-3 11-2 16 1" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none"/>' +
          '<path d="M38 108v10m-5 0h10m-5-4l-5 4m5-4l5 4M56 108v10m-5 0h10" stroke="#e59a2d" stroke-width="3" stroke-linecap="round" fill="none"/>' +
          '<path d="M20 60c4-8 12-13 22-14" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round" fill="none"/>'},
      chest: {b: 'M8 66h84v40a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z', y0: 80, y1: 106, x0: 28, x1: 72, o: '92 66', sx: 50, sy: 60, win: 1,
        lid: '<path d="M8 66c0-22 18-36 42-36s42 14 42 36z" fill="#9a6535"/><path d="M8 66c0-22 18-36 42-36s42 14 42 36z" fill="' + q('w') + '"/><g stroke="#000" stroke-opacity=".2" stroke-width="1.2"><path d="M26 46c4-6 10-10 16-12M62 34c6 2 12 6 16 12"/></g><path d="M8 66c0-22 18-36 42-36s42 14 42 36" fill="none" stroke="#4a2f17" stroke-width="2"/>' + '<g clip-path="url(#' + id + 'lc)">' + two('rect', 'x="17" y="28" width="11" height="40"') + two('rect', 'x="72" y="28" width="11" height="40"') + '</g>' + two('rect', 'x="8" y="60" width="84" height="8" rx="2"') + '<path d="M17 42c6-8 17-12 33-12" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="15" cy="64" r="1.6" fill="#fff" fill-opacity=".7"/><circle cx="85" cy="64" r="1.6" fill="#fff" fill-opacity=".7"/>',
        dc: '<rect x="8" y="66" width="84" height="48" rx="8" fill="#9a6535"/><rect x="8" y="66" width="84" height="48" rx="8" fill="' + q('w') + '"/><g stroke="#000" stroke-opacity=".18" stroke-width="1.2"><path d="M22 70v40M36 70v40M64 70v40M78 70v40"/></g>' + two('rect', 'x="8" y="66" width="12" height="48" rx="3"') + two('rect', 'x="80" y="66" width="12" height="48" rx="3"') + '<rect x="8" y="104" width="84" height="10" rx="4" fill="#000" fill-opacity=".18"/><circle cx="14" cy="74" r="1.6" fill="#fff" fill-opacity=".7"/><circle cx="86" cy="74" r="1.6" fill="#fff" fill-opacity=".7"/><circle cx="14" cy="106" r="1.6" fill="#fff" fill-opacity=".7"/><circle cx="86" cy="106" r="1.6" fill="#fff" fill-opacity=".7"/>' +
          '<rect x="26" y="76" width="48" height="34" rx="6" fill="#1d1a16"/><rect x="26" y="76" width="48" height="34" rx="6" fill="none" stroke="#e0b24a" stroke-width="2.6"/>' +
          '<g clip-path="url(#' + id + 'w2)"><rect x="26" y="76" width="48" height="34" fill="#2a2620"/>{FILL}</g><path d="M30 80h20l-6 26h-14z" fill="#fff" fill-opacity=".13"/><rect x="26" y="76" width="48" height="34" rx="6" fill="none" stroke="#fff" stroke-opacity=".25"/>' +
          '<rect x="43" y="59" width="14" height="14" rx="3" fill="#e9bf55" stroke="#9b6f17" stroke-width="1.4"/><circle cx="50" cy="65" r="2.2" fill="#3a2a0e"/><rect x="49" y="65" width="2" height="5" fill="#3a2a0e"/>'}}[kind];
    var hh = (T.y1 - T.y0) * Math.max(0, Math.min(1, p / 100)), y = T.y1 - hh, i, n = Math.round(p / 100 * 18), w = T.x1 - T.x0 - 14, coins = '', fill;
    for (i = 0; i < n; i++) { var cx = T.x0 + 7 + (i * 17) % w, cy = T.y1 - 6 - Math.floor(i / 3) * 6.5 - (i % 2) * 2; coins += '<ellipse cx="' + cx + '" cy="' + (cy + 1.6) + '" rx="6.4" ry="3.3" fill="#8f5f10"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="6.4" ry="3.3" fill="' + q('c') + '" stroke="#a8741a" stroke-width=".6"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="3.4" ry="1.7" fill="none" stroke="#a8741a" stroke-opacity=".6" stroke-width=".6"/>'; }
    fill = hh > 0 ? '<path d="M0 ' + y + 'q12 -3 25 0t25 0t25 0t25 0V130H0z" fill="' + q('f') + '"/>' + coins : '';
    var body = kind === 'chest' ? T.dc.replace('{FILL}', fill) : '<path d="' + T.b + '" fill="' + C + '" fill-opacity="' + (lt ? '.16' : '.14') + '"/><g clip-path="url(#' + id + ')">' + fill + '</g><path d="' + T.b + '" fill="' + q('v') + '"/><path d="' + T.b + '" fill="none" stroke="' + C + '" stroke-opacity=".75" stroke-width="2"/>' + T.dc;
    return '<svg class="g5j2" viewBox="-5 0 110 124" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + T.b + '"/></clipPath><clipPath id="' + id + 'lc"><path d="M8 66c0-22 18-36 42-36s42 14 42 36z"/></clipPath><clipPath id="' + id + 'w2"><rect x="26" y="76" width="48" height="34" rx="6"/></clipPath>' +
      '<linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (lt ? '#ffd27a' : col) + '" stop-opacity=".92"/><stop offset="1" stop-color="' + (lt ? '#ffd27a' : col) + '" stop-opacity=".6"/></linearGradient>' +
      '<radialGradient id="' + id + 'c" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#f0b93a"/><stop offset="1" stop-color="#b57d1c"/></radialGradient>' +
      '<radialGradient id="' + id + 'v" cx=".3" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>' +
      '<linearGradient id="' + id + 'l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient></defs>' +
      '<ellipse cx="50" cy="119" rx="40" ry="4.2" fill="#000" fill-opacity=".2"/>' + body + '<circle class="dc" cx="' + T.sx + '" cy="' + (T.sy - 22) + '" r="6" fill="' + q('c') + '" stroke="#a8741a"/><g class="lid" style="transform-origin:' + T.o.split(' ')[0] + 'px ' + T.o.split(' ')[1] + 'px">' + T.lid + '</g></svg>';
  }
  var CI = 0;
  function card(g) {
    var c = cur(g), p = pct(g), st = stat(g), pend = g.status !== 'aktif', dn = isDone(g), col = colOf(g), tp = g.status === 'wait' && g.own !== me() ? 'appr' : g.status !== 'aktif' && g.own === me() ? 'edit' : 'cs', can = g.status === 'aktif' && !g.arsip && !dn,
      rot = [-2, 1.4, -1, 2][(CI++) % 4], ic = icOf(g), pp = pend ? 0 : p;
    return '<div class="g5js nt' + (g.arsip ? ' arch' : '') + (dn ? ' dn' : '') + '" data-g5="' + tp + '" data-v="' + esc(g.id) + '" style="--c:' + col + ';--r:' + rot + 'deg"><i class="tp"></i>' +
      '<div class="n1">' + (g.foto ? '<img class="ph" alt="" src="' + esc(g.foto) + '">' : '<span class="ic">' + ic + '</span>') + '<div class="n2"><b class="nm">' + esc(g.nama) + '</b><small>' + tplOf(g)[1] + (g.shared ? ' · ' + L('Bersama', 'Shared') : '') + '</small></div><b class="pc">' + (pend ? '–' : p + '<i>%</i>') + '</b></div>' +
      '<div class="n3"><div class="pbar"><span style="width:' + Math.min(100, pp) + '%"></span></div><div class="n4"><span>' + (pend ? '' : rp(c) + L(' dari ', ' of ')) + jt(+g.target) + '</span><span class="tgp">' + tag(st) + '</span></div></div>' +
      (can ? '<button class="jsb" data-g5="setor" data-v="' + esc(g.id) + '" aria-label="' + L('Setor', 'Deposit') + '">' + IC.plus + '</button>' : '') + '</div>';
  }
  function csHTML(g) {
    var c = cur(g), p = pct(g), st = stat(g), dn = isDone(g), id = esc(g.id), mineG = g.own === me(), k = ym(today()), dp = g.shared ? deps(g, k, me()) : deps(g, k), col = colOf(g),
      kv = function (a, b, r) { return '<div style="--r:' + r + 'deg"><small>' + a + '</small><b>' + b + '</b></div>'; };
    return '<div class="g5cs nt2" style="--c:' + col + '"><i class="tp"></i><div class="n1">' + (g.foto ? '<img class="ph" alt="" src="' + esc(g.foto) + '">' : '<span class="ic">' + icOf(g) + '</span>') + '<div class="n2"><div class="tg">' + tag(st) + avs(g) + '</div><h3>' + esc(g.nama) + '</h3><small>' + tplOf(g)[1] + (g.akun ? ' · ' + esc(g.akun) : '') + '</small></div></div>' +
      '<div class="n5"><b class="pc">' + p + '<i>%</i></b><div class="n6"><div class="pbar"><span style="width:' + Math.min(100, p) + '%"></span></div><span>' + rp(c) + L(' dari ', ' of ') + jt(+g.target) + '</span></div></div>' +
      '<div class="cs2">' + kv(L('Sisa', 'Left'), jt(Math.max(0, g.target - c)), -2) + kv(L('Tenggat', 'Due'), g.tenggat ? my(g.tenggat) : L('Tanpa', 'None'), 1.5) + kv(L('Setoran/bln', 'Deposit/mo'), jt(g.set), 1) + kv(L('Bulan ini', 'This month'), jt(dp) + '/' + jt(mine(g)), -1.5) + '</div>' +
      (late(g) && !dn ? '<div class="cs3">' + L('Tertinggal ', 'Behind ') + jt(behind(g)) + L(' · setor ', ' · deposit ') + jt(sug(g)) + L('/bln agar tepat waktu', '/mo to catch up') + '</div>' : dn ? '<div class="cs3">' + L('Target tercapai 🎉', 'Target reached') + '</div>' : '') +
      (mineG || g.shared ? '<div class="cs4">' + PAL.map(function (x) { return '<button data-g5="gcol" data-v="' + id + '" data-t="' + x + '" style="--c:' + x + '" class="' + (x === col ? 'on' : '') + '" aria-label="' + x + '"></button>'; }).join('') + '</div>' : '') +
      '<div class="cs5">' + (dn ? '' : '<button class="pr" data-g5="setor" data-v="' + id + '">' + IC.plus + L('Setor', 'Deposit') + '</button>') + '<button data-g5="tarik" data-v="' + id + '">' + L('Tarik', 'Withdraw') + '</button><button class="ic" data-g5="gm" data-v="' + id + '" aria-label="' + L('Lainnya', 'More') + '">⋯</button></div></div>';
  }
  function sw(items, cur0, act0, extra) {
    var i = Math.max(0, items.map(function (x) { return x[0]; }).indexOf(cur0));
    return '<div class="g5sw" ' + (extra || '') + ' style="--n:' + items.length + ';--i:' + i + '"><i class="sl"></i>' + items.map(function (x) { return '<button data-g5="' + act0 + '" ' + (x[3] || '') + ' data-v="' + esc(x[2] != null ? x[2] : x[0]) + '" class="' + (x[0] === cur0 ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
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
  var INFO = {
    hero: [L('Cara kerja Dana Tujuan', 'How goals work'), [L('Dana Tujuan = uang yang kamu sisihkan untuk satu tujuan, misalnya liburan atau dana darurat.', 'A goal is money set aside for one purpose.'), L('Uangnya tetap ada di akun (BCA, Kas, dll). Tujuan hanya menandai berapa bagiannya.', 'The money stays in your account; a goal only marks its share.'), L('Toples besar = total semua tujuan. Notes di bawahnya = tiap tujuan, geser untuk melihat yang lain.', 'The big jar is the total; each note is one goal.'), L('Ketuk notes untuk Setor, Tarik, atau mengubah warna.', 'Tap a note to deposit, withdraw or recolor.'), L('Ikon bulat: Tujuan baru (3 langkah), Setor (dari saldo bebas), Alokasi (bagi saldo akun ke banyak tujuan), Notifikasi (pengingat).', 'Round icons: New, Deposit, Allocate, Alerts.')]],
    qa: [L('Empat ikon cepat', 'Quick actions'), [L('Tujuan baru: buat tujuan dalam 3 langkah.', 'New goal: 3 steps.'), L('Setor: pindahkan saldo bebas ke satu tujuan. Tidak ada transaksi baru.', 'Deposit: assign free balance to a goal.'), L('Alokasi: bagi saldo satu akun ke beberapa tujuan sekaligus.', 'Allocate: split one account across goals.'), L('Notifikasi: pengingat setoran dan persetujuan.', 'Alerts: deposit and approval reminders.')]],
    proc: [L('Kolom Proses', 'Pending'), [L('Tujuan bersama menunggu persetujuan pasangan sebelum aktif.', 'Shared goals wait for approval.'), L('Ketuk notes untuk menyetujui atau meminta perubahan.', 'Tap to approve or request changes.')]],
    alo: [L('Cara memakai Alokasi', 'Using Allocate'), [L('Tiap kartu adalah satu akun. Batang berwarna = bagian tiap tujuan, abu-abu = saldo bebas.', 'Each card is an account; colors are goals, grey is free.'), L('Tekan + atau − pada tujuan untuk menambah atau mengurangi bagiannya (kelipatan Rp 500 rb).', 'Use + or − to change a goal\'s share.'), L('Isi penuh, Bagi rata, Kosongkan adalah jalan pintas untuk satu akun.', 'Chips are shortcuts per account.'), L('Angka merah berarti melebihi saldo. Kurangi dulu, baru bisa Simpan.', 'Red means over balance; fix before saving.')]],
    f1: [L('Langkah 1 · Tujuan', 'Step 1'), [L('Pilih jenis yang paling mirip. Nama terisi otomatis dan bisa kamu ganti.', 'Pick a type; the name fills in.'), L('Ketuk ikon di notes pratinjau untuk memakai foto sendiri.', 'Tap the icon on the preview to add a photo.')]],
    f2: [L('Langkah 2 · Berapa dan kapan', 'Step 2'), [L('Isi target dulu.', 'Enter the target first.'), L('Pilih salah satu: kamu tahu tenggatnya, atau kamu tahu setoran per bulan.', 'Choose a deadline or a monthly deposit.'), L('Yang satunya dihitung otomatis, hasilnya tampil sebagai "Selesai bulan tahun".', 'The other is computed for you.')]],
    f3: [L('Langkah 3 · Akun', 'Step 3'), [L('Pilih akun tempat uangnya disimpan. Angka "bebas" = saldo yang belum dipakai tujuan lain.', '"Free" is balance not used by other goals.'), L('Mulai dari nol, atau pakai sebagian saldo bebas sebagai saldo awal.', 'Start at zero or use some free balance.')]]
  };
  function inf(k, cls) { return '<button type="button" class="g5i ' + (cls || '') + '" data-g5="inf" data-v="' + k + '" aria-label="' + L('Penjelasan', 'Help') + '">i</button>'; }
  function infShow(k) {
    var d = INFO[k]; if (!d) return; var o = document.getElementById('g5inf'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'g5inf'; o.className = 'g5inf';
    o.innerHTML = '<div class="bx"><i class="tp"></i><h3>' + d[0] + '</h3><ol>' + d[1].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol><button type="button" data-g5="infx">' + L('Mengerti', 'Got it') + '</button></div>';
    document.body.appendChild(o); requestAnimationFrame(function () { o.classList.add('on'); });
  }
  X.info = {btn: function (k, c) { return inf(k, c); }, add: function (k, t, st) { INFO[k] = [t, st]; }};
  function infHide() { var o = document.getElementById('g5inf'); if (o) { o.classList.remove('on'); setTimeout(function () { o.remove(); }, 250); } }
  function list() {
    var G = all().filter(function (g) { return involved(g) || g.status === 'aktif'; }), A0 = G.filter(act), run = A0.filter(function (g) { return !isDone(g); }), dn = A0.filter(isDone).concat(G.filter(function (g) { return g.status === 'aktif' && g.arsip; })), T = sum(A0, cur), TT = sum(A0, function (g) { return +g.target; }), k = ym(today());
    var proc = G.filter(function (g) { return g.status !== 'aktif' && (g.own === me() || g.status === 'wait'); });
    var exp = sum(run, function (g) { return mine(g); }), got = sum(run, function (g) { return g.shared ? deps(g, k, me()) : g.own === me() ? deps(g, k) : 0; });
    var ok = run.filter(function (g) { return !late(g); }).length, nx = null; run.forEach(function (g) { var e = etaK(g); if (!nx || e < nx.e) nx = {e: e, g: g}; });
    var pc = TT ? Math.round(T / TT * 100) : 0, nr = X.rem && X.rem.items ? X.rem.items().filter(function (i) { return i.g === 'tuj'; }).length : reminders().length;
    var h = '<div class="a5 e5 g5"><div class="a5hero g5hr wood two">' + inf('hero', 'hi') + '<div class="g5cab"><div class="shf"><div class="bg"><span class="glow"></span><div class="jj"><b class="hpc">' + pc + '<i>%</i></b>' + shp('jar', pc, '#e7a83a') + '</div></div></div></div>' +
      '<div class="hh3"><small>' + L('Terkumpul di semua tujuan', 'Saved across goals') + '</small><div class="g5big">' + rp(T) + '</div><div class="hh4">' + pc + L('% dari target ', '% of ') + jt(TT) + '</div><div class="hh4">' + A0.length + L(' tujuan aktif · ', ' active · ') + ok + '/' + run.length + L(' di jalur', ' on track') + '</div></div></div>' +
      '<div class="a5acts b5acts h5qa g5qa"><button data-g5="new"><i>' + IC.plus + '</i>' + L('Tujuan baru', 'New goal') + '</button><button data-g5="qs"><i>' + I.piggy + '</i>' + L('Setor', 'Deposit') + '</button><button data-g5="alo"><i>' + I.wallet + '</i>' + L('Alokasi', 'Allocate') + '</button><button data-g5="rems"><i>' + IC.bell + (nr ? '<u>' + nr + '</u>' : '') + '</i>' + L('Notifikasi', 'Alerts') + '</button>'  + '</div>';
    var GR = [['proc', L('Proses', 'Pending'), proc], ['done', L('Tercapai', 'Reached'), dn], ['run', L('Berjalan', 'Ongoing'), run]].filter(function (x) { return x[2].length; });
    CI = 0;
    GR.forEach(function (x) { h += '<div class="g5sec"><h4>' + x[1] + '<b>' + x[2].length + '</b>' + (x[0] === 'proc' ? inf('proc') : '') + '</h4><div class="g5jcar">' + x[2].map(card).join('') + '</div></div>'; });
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
    var W = 340, H = 150, Lx = 38, R = 10, T = 14, B = 26, t = today(), x0 = g.mulai || t, endK = g.tenggat ? g.tenggat : etaK(g) + '-28', end = D(endK) > D(t) ? endK : add30(t), span = Math.max(1, dd(x0, end));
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
    var mineG = g.own === me(), fc = colOf(g), P = function (a, t, cls) { return '<button class="' + (cls || '') + '" data-g5="' + a + '" data-v="' + esc(g.id) + '">' + t + '</button>'; }, MORE = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>', pills = '';
    if (g.status === 'aktif' && !g.arsip) pills = dn ? P('tarik', IC.out + L('Tarik', 'Withdraw'), 'pr') + P('arsip', L('Arsipkan', 'Archive')) + P('gm', MORE, 'ic') : P('setor', IC.plus + L('Setor', 'Deposit'), 'pr') + P('tarik', IC.out + L('Tarik', 'Withdraw')) + P('gm', MORE, 'ic');
    else if (g.arsip) pills = g.batal && mineG ? P('pul', IC.edit + L('Pulihkan', 'Restore'), 'pr') : '';
    else if (mineG && g.status !== 'wait') pills = P('edit', IC.edit + L('Lanjutkan', 'Continue'), 'pr');
    var h = '<div class="a5 e5 g5"><div class="a5hero g5jh det"><div class="g5jr">' + jar(pend ? 0 : pct(g), '#e7a83a', 1) + '</div><div class="g5jt"><div class="g5tg">' + tag(st) + avs(g) + '</div><small>' + L('Terkumpul', 'Saved') + '</small><div class="g5big">' + rp(pend ? 0 : c) + '</div><div class="g5jp">' + (pend ? L('Belum aktif', 'Not active') : pct(g) + L('% dari ', '% of ') + jt(+g.target) + ' · ' + L('sisa ', 'left ') + jt(Math.max(0, g.target - c))) + '</div><div class="g5jd">' + (dn ? L('Target tercapai', 'Target reached') : g.tenggat ? L('Tenggat ', 'Due ') + my(g.tenggat) : L('Tanpa tenggat', 'No deadline')) + (pl != null && !pend && !dn ? L(' · rencana hari ini ', ' · plan today ') + jt(pl) : '') + '</div></div>' + (pills ? '<div class="g5pb">' + pills + '</div>' : '') + '</div>';
    var T0 = [];
    if (g.status === 'wait' && mineG) T0.push('<div class="b5task" style="--k:#c08a2a"><i>' + IC.bell + '</i><span><b>' + L('Menunggu persetujuan ', 'Awaiting ') + esc(partner(g.own)) + '</b><small>' + L('Rencana dikunci · belum masuk Budget', 'Locked · not in Budget yet') + '</small></span><em data-g5="rmwa" data-v="' + esc(g.id) + '">' + L('Ingatkan', 'Remind') + '</em></div>');
    if (g.status === 'wait' && !mineG) T0.push('<button class="b5task" style="--k:#c08a2a" data-g5="appr" data-v="' + esc(g.id) + '"><i>' + IC.bell + '</i><span><b>' + esc(g.own) + L(' minta persetujuanmu', ' asks for your approval') + '</b><small>' + L('Tujuan pribadi tetap perlu persetujuan', 'Personal goals need approval too') + '</small></span><em>' + L('Tinjau', 'Review') + '</em></button>');
    if (g.chg && g.chg.oleh === me()) T0.push('<div class="b5task" style="--k:#c08a2a"><i>' + IC.bell + '</i><span><b>' + L('Perubahan menunggu ', 'Change awaiting ') + esc(partner(me())) + '</b><small>' + chgTxt(g) + L(' · aturan lama tetap berlaku', ' · old rules still apply') + '</small></span><em data-g5="chgx" data-v="' + esc(g.id) + '">' + L('Batalkan', 'Cancel') + '</em></div>');
    if (g.chg && g.chg.oleh !== me()) T0.push('<button class="b5task" style="--k:#c08a2a" data-g5="chga" data-v="' + esc(g.id) + '"><i>' + IC.bell + '</i><span><b>' + esc(g.chg.oleh) + L(' mengajukan perubahan', ' proposes a change') + '</b><small>' + chgTxt(g) + '</small></span><em>' + L('Tinjau', 'Review') + '</em></button>');
    if (g.status === 'aktif' && !g.arsip && !dn && free(g.akun) >= 1000) T0.push('<button class="b5task" style="--k:#2a62b0" data-g5="sf" data-v="' + esc(g.id) + '"><i>' + IC.plus + '</i><span><b>' + L('Saldo bebas ', 'Free balance ') + rp(free(g.akun)) + '</b><small>' + L('Ada di ', 'Sits in ') + esc(g.akun) + L(' dan belum masuk tujuan mana pun', ' and is not in any goal yet') + '</small></span><em>' + L('Alokasikan', 'Allocate') + '</em></button>');
    if (T0.length) h += '<div class="b5tasks">' + T0.join('') + '</div>';
    if (g.status === 'ubah' && g.note) h += '<div class="b5wn">' + IC.bell + '<div><b>' + esc(g.note.oleh) + ':</b> “' + esc(g.note.teks) + '”</div></div>';
    if (dn && !g.arsip && !pend) h += '<div class="g5ban"><i>' + I.star + '</i><div><b>' + L('Target tercapai!', 'Target reached!') + '</b><small>' + L('Dana ', 'Funds ') + rp(c) + L(' siap dipakai. Tarik untuk transfer/pengeluaran, atau arsipkan.', ' ready. Withdraw, or archive.') + '</small></div><button class="b5mini" data-g5="arsip" data-v="' + esc(g.id) + '">' + L('Arsipkan', 'Archive') + '</button></div>';
    if (!pend && !dn && !g.arsip) {
      var lt = late(g), ek = etaK(g), df = g.tenggat ? mDiff(ym(g.tenggat), ek) : 0;
      h += '<div class="g5bn"><div class="' + (lt ? 'bad' : 'ok') + '"><small>' + (g.tenggat ? (lt ? L('Tertinggal', 'Behind') : L('Di jalur', 'On track')) : L('Tanpa tenggat', 'No deadline')) + '</small><b>' + (g.tenggat ? (lt ? jt(b) : L('Aman', 'OK')) : pct(g) + '%') + '</b><em>' + (g.tenggat ? L('rencana ', 'plan ') + jt(pl) : L('laju ', 'pace ') + jt(g.set) + L('/bln', '/mo')) + '</em></div>' +
        '<div class="' + (mineAmt && due > 0 ? 'wn' : 'ok') + '"><small>' + L('Setoranmu ', 'Yours ') + MS[+k.substr(5, 2) - 1] + '</small><b>' + (mineAmt ? (due > 0 ? jt(due) : L('Lunas', 'Done')) : '–') + '</b><em>' + (mineAmt && due > 0 ? L('tgl ', 'day ') + g.day : L('sudah masuk', 'in')) + '</em></div>' +
        '<div class="' + (df > 0 ? 'bad' : 'ok') + '"><small>' + L('Tercapai', 'Expected') + '</small><b>' + my(ek + '-01') + '</b><em>' + (g.tenggat ? (df > 0 ? df + L(' bln lewat', ' mo late') : df < 0 ? (-df) + L(' bln cepat', ' mo early') : L('tepat waktu', 'on time')) : etaM(g) + L(' bln lagi', ' mo')) + '</em></div></div>';
      if (lt) h += '<div class="g5tip">' + I.trend + '<span>' + L('Setor ', 'Deposit ') + '<b>' + jt(sug(g)) + L('/bln', '/mo') + '</b>' + L(' agar tepat waktu (sekarang ', ' to be on time (now ') + jt(g.set) + ')</span></div>';
    }
    if (!pend) h += '<div class="a5c"><h3>' + L('Jalur tabungan', 'Savings path') + '<small>' + (g.tenggat ? L('rencana vs realisasi', 'plan vs actual') : L('laju & proyeksi', 'pace & projection')) + '</small></h3>' + chart(g) + '</div>';
    var TB = [['jadwal', L('Jadwal', 'Schedule')], ['riwayat', L('Riwayat', 'History')]].concat(pend ? [] : [['sim', L('Simulasi', 'Simulate')]]); if (!TB.some(function (t) { return t[0] === U.tab; })) U.tab = 'jadwal';
    h += sw(TB.map(function (t) { return [t[0], t[1], g.id, 'data-t="' + t[0] + '"']; }), U.tab, 'tab', 'id="g5tabs"');
    var rin = '<div class="a5c g5rin"><h3>' + L('Rincian', 'Details') + '</h3><div class="b5kv"><span>' + L('Akun penampung', 'Savings account') + '</span><b>' + esc(g.akun || '-') + '</b></div><div class="b5kv"><span>' + L('Dialokasikan', 'Allocated') + '</span><b>' + jt(pend ? 0 : c) + L(' dari saldo ', ' of ') + jt(B[g.akun] || 0) + '</b></div><div class="b5kv"><span>' + L('Setoran', 'Deposit') + '</span><b>' + jt(g.set) + L('/bln · tgl ', '/mo · day ') + (g.day || 25) + '</b></div>' + (g.shared ? '<div class="b5kv"><span>' + L('Porsi', 'Split') + '</span><b>' + esc(g.own) + ' ' + share(g, g.own) + '% · ' + esc(partner(g.own)) + ' ' + (100 - share(g, g.own)) + '%</b></div>' : '') + '<div class="b5kv"><span>' + L('Persetujuan', 'Approval') + '</span><b>' + (g.ap ? esc(g.ap.oleh) + ' · ' + fd(g.ap.tgl) : g.old ? L('Tujuan lama', 'Legacy') : L('Belum', 'Not yet')) + '</b></div><div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:8px">' + L('Terkumpul bertambah lewat Setor dari saldo bebas, atau Transfer ke ', 'Saved grows via Deposit from free balance, or a Transfer to ') + esc(g.akun || '-') + L(' yang dialokasikan ke tujuan ini.', ' linked to this goal.') + '</div></div>';
    return h + (U.tab === 'riwayat' ? tabR(g) : U.tab === 'sim' ? tabS(g) : tabJ(g)) + rin + '</div>';
  }
  function chgTxt(g) { var c = g.chg || {}, o = []; if (c.target != null && +c.target !== +g.target) o.push('target ' + jt(c.target)); if (c.tenggat !== undefined && c.tenggat !== g.tenggat) o.push(L('tenggat ', 'due ') + (c.tenggat ? my(c.tenggat) : L('tanpa', 'none'))); if (c.set != null && +c.set !== +g.set) o.push(L('setoran ', 'deposit ') + jt(c.set) + L('/bln', '/mo')); if (c.sh != null && +c.sh !== +g.sh) o.push(L('porsi ', 'split ') + c.sh + ':' + (100 - c.sh)); if (c.day != null && +c.day !== +g.day) o.push(L('tgl ', 'day ') + c.day); return o.join(' · ') || L('perubahan', 'change'); }
  function tabJ(g) {
    var k0 = ym(g.mulai || today()), kc = ym(today()), kn = g.tenggat ? ym(g.tenggat) : mAdd(etaK(g), 0), n = Math.max(1, mDiff(k0, kn) + 1), ci = mDiff(k0, kc), rows = [], i, okp = 0;
    for (i = 0; i < n; i++) { var k = mAdd(k0, i), r = deps(g, k), cls = '', sub = '';
      if (k < kc) { cls = r >= g.set * 0.98 ? ' on' : r > 0 ? ' part' : ''; sub = r >= g.set * 0.98 ? L('lunas · ', 'done · ') + jt(r) : r > 0 ? L('kurang ', 'short ') + jt(g.set - r) + L(' (masuk ', ' (in ') + jt(r) + ')' : L('tidak ada setoran', 'no deposit'); if (cls === ' on') okp++; }
      else if (k === kc) { cls = r >= g.set * 0.98 ? ' on' : ''; sub = r >= g.set * 0.98 ? L('lunas · masuk ', 'done · ') + jt(r) : L('tgl ', 'day ') + g.day + (r ? L(' · masuk ', ' · in ') + jt(r) : L(' · belum masuk', ' · not yet')); }
      else sub = L('dijadwalkan tgl ', 'scheduled day ') + g.day;
      rows.push('<div class="b5itm' + cls + '"><span class="cb">' + I.ok + '</span><span style="flex:1;min-width:0">' + my(k + '-01') + (k === kc ? ' <em>' + L('BULAN INI', 'THIS MONTH') + '</em>' : '') + '<small style="display:block;font-size:11px;color:var(--muted)">' + sub + '</small></span><b>' + jt(g.set) + '</b></div>'); }
    var lo = U.all ? 0 : Math.max(0, Math.min(ci, n) - 1), hi = U.all ? n : Math.min(n, Math.max(0, ci) + 3), rest = n - hi;
    var h = '<div class="a5c a5sec b5sec"><h3>' + L('Jadwal setoran', 'Deposit schedule') + '<b>' + jt(g.set) + L(' / bln', ' / mo') + '</b></h3>' + (lo > 0 ? '<div class="m-empty" style="padding:8px">' + lo + L(' bulan sebelumnya · ', ' earlier months · ') + okp + L(' lunas', ' done') + '</div>' : '') + rows.slice(lo, hi).join('') + (rest > 0 || U.all ? '<button class="g5all" data-g5="jall">' + (U.all ? L('Ringkas jadwal', 'Collapse') : L('Lihat semua · ', 'Show all · ') + rest + L(' bulan lagi', ' more months') + (g.tenggat ? L(' sampai ', ' until ') + my(g.tenggat) : '')) + '</button>' : '');
    return h + '</div>';
  }
  function tabR(g) {
    var ev = []; Object.keys(g.links || {}).forEach(function (id) { var x = txOk(id); if (x) ev.push({d: x.Waktu.substr(0, 10), a: (+g.links[id]) * (+x.Jumlah), n: +g.links[id] > 0 ? L('Setoran', 'Deposit') : L('Penarikan', 'Withdrawal'), s: (+g.links[id] > 0 ? L('dari ', 'from ') + (x.Dompet || '') : x.Jenis === 'Expense' ? (x.Barang || L('pengeluaran', 'expense')) : L('ke ', 'to ') + (x.DompetTujuan || '')), by: x.PemilikDompet || x.Pencatat || ''}); });
    (g.al || []).forEach(function (a) { ev.push({d: a.d, a: +a.a, n: +a.a > 0 ? L('Alokasi dari saldo bebas', 'Allocated from free balance') : L('Dilepas ke saldo bebas', 'Released to free balance'), s: g.akun, by: a.by}); });
    ev.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); if (+g.a0) ev.push({d: g.mulai || '', a: +g.a0, n: L('Saldo awal dialokasikan', 'Starting balance'), s: g.akun, by: g.own});
    return '<div class="a5c a5sec b5sec g5pp"><h3>' + L('Riwayat', 'History') + '<b>' + ev.length + L(' catatan', ' entries') + '</b></h3>' + (ev.length ? ev.map(function (e) { var x = D(e.d || today()); return '<div class="b5cal"><span class="d"><b>' + x.getDate() + '</b><small>' + MS[x.getMonth()].toUpperCase() + '</small></span><span class="tx">' + esc(e.n) + '<small>' + esc(e.s || '') + (e.by ? ' · ' + esc(e.by) : '') + '</small></span><span class="am"><span class="' + (e.a < 0 ? 'out' : 'in') + '">' + (e.a < 0 ? '−' : '+') + jt(Math.abs(e.a)) + '</span></span></div>'; }).join('') : '<div class="m-empty">' + L('Belum ada setoran.', 'No deposits yet.') + '</div>') + '</div>';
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
  var DN = {dd: L('Dana Darurat', 'Emergency fund'), lib: L('Liburan', 'Trip'), big: L('Barang impian', 'Dream item'), edu: L('Pendidikan', 'Education'), veh: L('Kendaraan', 'Vehicle'), own: ''};
  function form() {
    var g = W.g, chg = W.mode === 'chg', set = nSet(g), t = +g.target, rem = Math.max(0, t - (chg ? cur(g) : +g.a0 || 0)), em = set ? Math.ceil(rem / set) : 0, fr = g.akun ? free(g.akun) + (chg ? cur(g) : 0) : 0, ok = g.nama && t && set && g.akun, col = colOf(g), ic = icOf(g),
      endTxt = set && t ? (g.tenggat ? my(g.tenggat) : '± ' + my(mAdd(ym(today()), Math.max(0, em - 1)) + '-01')) : '–', pt = partner(g.own);
    var h = '<div class="a5 e5 g5 b5s"><div class="g5pvw"><div class="g5js nt pv" style="--c:' + col + ';--r:-1.5deg"><i class="tp"></i><div class="n1">' + (chg ? '' : '<button class="' + (g.foto ? 'ph' : 'ic') + '" data-g5="foto" style="' + (g.foto ? 'background-image:url(\'' + g.foto + '\')' : '') + '" aria-label="' + L('Foto', 'Photo') + '">' + (g.foto ? '' : ic) + '<em>' + I.image + '</em></button>') + '<div class="n2"><b class="nm">' + esc(g.nama || L('Nama tujuan', 'Goal name')) + (W.ev ? L(' · dari Event', ' · from event') : '') + '</b><small>' + tplOf(g)[1] + '</small></div><b class="pc">' + (chg ? pct(get(W.id) || g) : 0) + '<i>%</i></b></div><div class="n3"><div class="pbar"><span style="width:' + (chg ? pct(get(W.id) || g) : 0) + '%"></span></div><div class="n4"><span>' + (t ? rp(t) : L('isi target', 'set a target')) + '</span><span>' + (set ? jt(set) + L('/bln', '/mo') : '') + '</span></div></div></div>' +
      (g.foto && !chg ? '<button class="g5fx" data-g5="fotox">' + L('Hapus foto', 'Remove photo') + '</button>' : '') + '<input type="file" id="g5file" accept="image/*" hidden></div>';
    if (!chg && !W.id && !W.ev) h += '<div style="margin:6px 16px 0;text-align:center"><button class="b5mini" data-g5="fev">' + I.cal + L(' Buat dari Event', ' From an event') + '</button></div>';
    if (!chg) h += '<div class="a5c b5fm g5st1"><h3><u>1</u>' + L('Apa tujuannya?', 'What is the goal?') + inf('f1') + '</h3><div class="g5tpl">' + TPL.map(function (x) { return '<button data-g5="tpl" data-v="' + x[0] + '" class="' + (g.tpl === x[0] ? 'on' : '') + '"><i>' + I[x[2]] + '</i>' + x[1] + '</button>'; }).join('') + '</div><label>' + L('Nama', 'Name') + '</label><input data-g5w="nama" value="' + esc(g.nama) + '" placeholder="' + L('mis. Laptop baru', 'e.g. New laptop') + '"></div>';
    h += '<div class="a5c b5fm g5st1"><h3><u>' + (chg ? '' : '2') + '</u>' + L('Berapa dan kapan?', 'How much and when?') + inf('f2') + '</h3>' + (chg ? '<label>' + L('Nama', 'Name') + '</label><input data-g5w="nama" value="' + esc(g.nama) + '"><label>Target</label>' : '<label>Target</label>') + '<input data-g5w="target" inputmode="numeric" value="' + (t ? C.fmtNum(t) : '') + '" placeholder="0">';
    if (g.tpl === 'dd' && !chg) { var av0 = avgExp(); h += '<div class="b5qch e5ch">' + [3, 6, 12].map(function (m) { return '<button data-g5="mult" data-v="' + m + '" class="' + (W.mult === m && t === m * av0 ? 'on' : '') + '">' + m + L('× pengeluaran · ', '× spending · ') + jt(m * av0) + '</button>'; }).join('') + '</div><div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + L('Rata-rata pengeluaran 6 bulan terakhir ', 'Average spending of the last 6 months ') + rp(av0) + L('/bulan.', '/month.') + '</div>'; }
    var tgM = g.tenggat ? mDiff(ym(today()), ym(g.tenggat)) : 0;
    h += '<div class="b5seg g5md"><button data-g5="tg" data-v="' + (g.tenggat ? tgM || 12 : 12) + '" class="' + (g.tenggat ? 'on' : '') + '">' + L('Saya tahu tenggatnya', 'I know the deadline') + '</button><button data-g5="tg" data-v="0" class="' + (g.tenggat ? '' : 'on') + '">' + L('Saya tahu setoran/bulan', 'I know the monthly deposit') + '</button></div>';
    if (g.tenggat) h += '<div class="b5qch e5ch">' + [6, 12, 24, 36].map(function (m) { return '<button data-g5="tg" data-v="' + m + '" class="' + (tgM === m ? 'on' : '') + '">' + m + L(' bulan', ' mo') + '</button>'; }).join('') + '</div><input type="date" data-g5w="tenggat" value="' + esc(g.tenggat) + '" style="margin-top:6px">';
    else h += '<div class="b5qch e5ch">' + [500000, 1000000, 2000000, 3000000].map(function (x) { return '<button data-g5="nsv" data-v="' + x + '" class="' + (set === x ? 'on' : '') + '">' + jt(x) + '</button>'; }).join('') + '</div>';
    h += '<div class="g5spr"><button data-g5="ns" data-v="-50000">−</button><div><b>' + rp(set) + '</b><small>' + L('setoran per bulan', 'monthly deposit') + (g.tenggat ? (W.setM ? L(' · diatur manual', ' · manual') : L(' · dihitung otomatis', ' · auto')) : '') + '</small></div><button data-g5="ns" data-v="50000">+</button></div>' +
      '<div class="g5res">' + I.target + '<span>' + (set && t ? L('Selesai ', 'Done by ') + '<b>' + endTxt + '</b>' + (g.tenggat ? '' : ' · ' + em + L(' bulan', ' months')) : L('Isi target dan setoran', 'Fill in target and deposit')) + '</span></div></div>';
    if (!chg) {
      h += '<div class="a5c b5fm g5st1"><h3><u>3</u>' + L('Dari akun mana?', 'Which account?') + inf('f3') + '</h3><div class="b5qch e5ch g5acc">' + penampung().map(function (d) { return '<button data-g5="acc" data-v="' + esc(d.Nama) + '" class="' + (g.akun === d.Nama ? 'on' : '') + '">' + esc(d.Nama) + '<small>' + L('bebas ', 'free ') + jt(free(d.Nama)) + '</small></button>'; }).join('') + '</div>' +
        '<label>' + L('Saldo awal', 'Starting balance') + '</label><div class="b5seg"><button data-g5="a0" data-v="0" class="' + (+g.a0 ? '' : 'on') + '">' + L('Mulai dari nol', 'Start from zero') + '</button><button data-g5="a0" data-v="' + Math.min(fr, t || fr) + '"' + (fr > 0 ? '' : ' disabled') + ' class="' + (+g.a0 ? 'on' : '') + '">' + L('Pakai saldo bebas', 'Use free balance') + (fr > 0 ? ' · ' + jt(Math.min(fr, t || fr)) : '') + '</button></div>' + (+g.a0 ? '<input data-g5w="a0" inputmode="numeric" value="' + C.fmtNum(+g.a0) + '" style="margin-top:6px">' : '') + accBreak(g.akun, W.id) + '</div>';
    }
    h += '<div class="a5c b5fm g5st1"><button class="g5adv" data-g5="adv">' + L('Opsi lanjutan', 'More options') + '<small>' + (chg ? '' : (g.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ') + L('tgl ', 'day ') + g.day + '</small><i>' + (W.adv ? '−' : '+') + '</i></button>';
    if (W.adv || chg) {
      h += '<label>' + L('Tanggal setor', 'Deposit day') + '</label><div class="b5qch e5ch">' + [1, 5, 15, 25, 28].map(function (d) { return '<button data-g5="day" data-v="' + d + '" class="' + (+g.day === d ? 'on' : '') + '">' + (d === 28 ? L('Akhir bulan', 'Month end') : L('Tgl ', 'Day ') + d) + '</button>'; }).join('') + '</div>';
      if (!chg) h += '<label>' + L('Pemilik', 'Owner') + '</label><div class="b5seg"><button data-g5="shr" data-v="0" class="' + (g.shared ? '' : 'on') + '">' + L('Pribadi', 'Personal') + '</button><button data-g5="shr" data-v="1" class="' + (g.shared ? 'on' : '') + '">' + L('Bersama', 'Shared') + '</button></div>';
      if (g.shared && pt) h += '<label>' + L('Porsi setoran', 'Deposit split') + '</label><div class="g5spr"><button data-g5="shp" data-v="-5">−</button><div><b>' + esc(g.own) + ' ' + g.sh + '% · ' + esc(pt) + ' ' + (100 - g.sh) + '%</b><small>' + rp(set * g.sh / 100) + ' · ' + rp(set * (100 - g.sh) / 100) + L(' per bulan', ' per month') + '</small></div><button data-g5="shp" data-v="5">+</button></div><div class="b5qch e5ch">' + [50, 60, 40].map(function (x) { return '<button data-g5="shs" data-v="' + x + '" class="' + (+g.sh === x ? 'on' : '') + '">' + x + ' : ' + (100 - x) + '</button>'; }).join('') + '</div>';
    }
    h += '<div class="b5hint" style="font-size:11.5px;color:var(--muted);margin-top:10px">' + (g.shared ? L('Porsi menentukan baris Tabungan di Budget masing-masing.', 'The split sets each Budget savings line.') : L('Baris Tabungan masuk ke Budget ', 'The savings line goes to the Budget of ') + esc(g.own) + '.') + (pt ? L(' Semua tujuan, termasuk pribadi, perlu persetujuan ', ' All goals need approval from ') + esc(pt) + '.' : '') + '</div></div>';
    var base = budMine(), add0 = mine(g, me(), set);
    h += '<div class="a5c b5card"><h3>' + L('Tinjau', 'Review') + '<small>' + L('dampak', 'impact') + '</small></h3><div class="b5kv"><span>' + L('Tabungan di Budget ', 'Savings in Budget ') + esc(me()) + '</span><b>' + jt(base) + ' → ' + jt(chg ? base - mine(get(W.id) || g) + add0 : base + add0) + L('/bln', '/mo') + '</b></div><div class="b5kv"><span>' + L('Arus kas', 'Cash flow') + '</span><b>−' + jt(add0) + L('/bln', '/mo') + '</b></div></div>';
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
  var AL = {};
  function ald(g) { return AL[g.id] || 0; }
  function alman(g) { return (+g.a0 || 0) + sum(g.al || [], function (x) { return +x.a; }); }
  function aloHTML() {
    var G = all().filter(function (g) { return !g.old && act(g); }), accs = []; G.forEach(function (g) { if (g.akun && accs.indexOf(g.akun) < 0) accs.push(g.akun); }); var B = bal(), ch = 0, over = 0;
    var h = '<h3>' + L('Alokasi tabungan', 'Savings allocation') + inf('alo') + '</h3><div class="m-sub">' + L('Bagi saldo tiap akun ke tujuan. Atur dengan − dan +, lalu simpan.', 'Split each account across goals.') + '</div>';
    if (!accs.length) h += '<div class="m-empty">' + L('Belum ada tujuan aktif.', 'No active goals.') + '</div>';
    accs.forEach(function (k) {
      var bl = B[k] || 0, gs = G.filter(function (g) { return g.akun === k; }), fr0 = free(k), dl = sum(gs, ald), fr = fr0 - dl, base = Math.max(bl, sum(gs, function (g) { return cur(g) + ald(g); }), 1);
      if (fr < 0 && dl > 0) over++; if (dl) ch++;
      h += '<div class="g5ac' + (fr < 0 ? ' bad' : '') + '"><div class="ah"><b>' + esc(k) + '</b><span>' + rp(bl) + '</span></div><div class="g5alb">' + gs.map(function (g) { return '<i style="width:' + Math.max(0, cur(g) + ald(g)) / base * 100 + '%;background:' + colOf(g) + '"></i>'; }).join('') + (fr > 0 ? '<i style="width:' + fr / base * 100 + '%;background:var(--line)"></i>' : '') + '</div>';
      gs.forEach(function (g) {
        var e = cur(g) + ald(g), rm = Math.max(0, +g.target - e), d = ald(g);
        h += '<div class="g5ar" style="--c:' + colOf(g) + '"><i class="dt"></i><span class="tx"><b>' + esc(g.nama) + '</b><small>' + (isDone(g) && !d ? L('Target tercapai', 'Target reached') : L('target ', 'target ') + jt(+g.target) + (rm ? L(' · kurang ', ' · short ') + jt(rm) : '')) + '</small></span><span class="st"><button data-g5="ala" data-v="' + esc(g.id) + '" data-t="-500000"' + (d <= -alman(g) && alman(g) + d <= 0 ? ' disabled' : '') + '>−</button><span><b>' + jt(e) + '</b>' + (d ? '<em class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '+' : '−') + jt(Math.abs(d)) + '</em>' : '') + '</span><button data-g5="ala" data-v="' + esc(g.id) + '" data-t="500000"' + (fr <= 0 || rm <= 0 ? ' disabled' : '') + '>+</button></span></div>';
      });
      h += '<div class="g5af"><span>' + L('Belum dialokasikan', 'Unallocated') + '</span><b style="color:' + (fr < 0 ? 'var(--rc-out)' : 'inherit') + '">' + rp(fr) + '</b></div>' + (fr < 0 ? '<div class="b5wn">' + I.warn + '<div>' + (dl > 0 ? L('Alokasi melebihi saldo akun. Kurangi salah satu tujuan.', 'Allocation exceeds the balance.') : L('Alokasi sudah lebih besar dari saldo akun, mungkin ada penarikan di luar Dana Tujuan. Kurangi dengan −.', 'Allocated more than the balance.')) + '</div></div>' : '') +
        '<div class="b5qch e5ch"><button data-g5="alc" data-v="' + esc(k) + '" data-t="full">' + L('Isi penuh', 'Fill up') + '</button><button data-g5="alc" data-v="' + esc(k) + '" data-t="eq">' + L('Bagi rata', 'Split evenly') + '</button><button data-g5="alc" data-v="' + esc(k) + '" data-t="clr">' + L('Kosongkan', 'Clear') + '</button></div></div>';
    });
    return h + Z.foot(ch ? '<button class="x-b2" data-g5="alr">' + L('Atur ulang', 'Reset') + '</button>' : '<button class="x-b2" data-g5="close">' + L('Tutup', 'Close') + '</button>', '<button class="x-b1' + (ch && !over ? '' : ' dis') + '" data-g5="als">' + (ch ? L('Simpan alokasi', 'Save') : L('Belum ada perubahan', 'No changes')) + '</button>');
  }
  function apprHTML(id, note) {
    var g = get(id); if (!g) return '';
    if (note) return '<h3>' + L('Minta ubah', 'Request changes') + '</h3><div class="m-sub">' + L('Kembali ke ', 'Goes back to ') + esc(g.own) + '</div><div class="b5fm"><textarea class="u5msg" id="g5apn" rows="4" placeholder="' + L('mis. setoran cukup 250rb', 'e.g. lower the deposit') + '"></textarea></div><label class="b5ck"><input type="checkbox" id="g5apwa" checked> ' + L('Kirim catatan juga lewat WhatsApp', 'Also via WhatsApp') + '</label>' + Z.foot('<button class="x-b2" data-g5="appr" data-v="' + esc(id) + '">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1" data-g5="aprq" data-v="' + esc(id) + '">' + L('Kirim catatan', 'Send note') + '</button>');
    if (g.status !== 'wait') return '<h3>' + esc(g.nama) + '</h3><div class="m-sub">' + (g.status === 'aktif' ? L('Sudah disetujui.', 'Already approved.') : L('Belum dikirim.', 'Not sent.')) + '</div>' + Z.foot('<span></span>', '<button class="x-b2" data-g5="close">' + L('Tutup', 'Close') + '</button>');
    var nt = function (k, v, r) { return '<div style="--r:' + r + 'deg"><small>' + k + '</small><b>' + v + '</b></div>'; };
    return '<div class="g5cs nt2 ap" style="--c:' + colOf(g) + '"><i class="tp"></i><div class="n1">' + (g.foto ? '<img class="ph" alt="" src="' + esc(g.foto) + '">' : '<span class="ic">' + icOf(g) + '</span>') + '<div class="n2"><div class="tg"><span class="a5tag">' + L('Minta persetujuan', 'Needs approval') + '</span></div><h3>' + esc(g.nama) + '</h3><small>' + esc(g.own) + ' · ' + (g.shared ? L('Bersama', 'Shared') : L('Pribadi', 'Personal')) + ' · ' + esc(g.akun) + '</small></div></div>' +
      '<div class="cs2">' + nt('Target', rp(+g.target), -1.5) + nt(L('Setoran/bulan', 'Deposit/mo'), rp(+g.set), 1) + '</div><div class="cs2">' + nt(L('Tenggat', 'Due'), g.tenggat ? my(g.tenggat) : '–', 1.5) + nt(L('Mulai', 'Start'), my(g.mulai) + L(' · tgl ', ' · day ') + g.day, -1) + '</div>' +
      '<div class="cs2">' + nt(L('Saldo awal', 'Starting balance'), rp(+g.a0 || 0), -1) + nt(g.shared ? L('Tabungan di Budget-mu', 'Savings in your Budget') : L('Tabungan di Budget ', 'Savings in Budget of ') + esc(g.own), '+' + rp(g.shared ? mine(g) : +g.set) + L('/bln', '/mo'), -1.4) + '</div>' + (g.shared ? '<div class="cs2 one">' + nt(L('Porsi setoran', 'Split'), esc(g.own) + ' ' + share(g, g.own) + '% · ' + esc(me()) + ' ' + share(g, me()) + '%', 1.2) + '</div>' : '') +
      '<div class="cs3">' + L('Persetujuan tidak mengubah rekening.', 'Approval does not move money.') + '</div></div>' + Z.foot('<button class="x-b2" data-g5="aprn" data-v="' + esc(id) + '">' + L('Minta ubah', 'Request changes') + '</button>', '<button class="x-b1 b5g" data-g5="aprok" data-v="' + esc(id) + '">' + L('Setujui', 'Approve') + '</button>');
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
  function gmHTML(g) {
    var id = esc(g.id), mineG = g.own === me(), It = function (a, ic, t, sm, x) { return '<button data-g5="' + a + '" data-v="' + id + '"' + (x || '') + '><i>' + ic + '</i><span><b>' + t + '</b><small>' + sm + '</small></span></button>'; };
    return '<h3>' + esc(g.nama) + '</h3><div class="m-sub">' + rp(cur(g)) + L(' dari ', ' of ') + jt(+g.target) + '</div><div class="e5mn">' +
      It('gmgo', IC.share, L('Bagikan PNG', 'Share PNG'), L('Kartu ringkas tujuan', 'Goal summary card'), ' data-t="png"') +
      (mineG || g.shared ? It('gmgo', IC.edit, L('Ubah tujuan', 'Edit goal'), L('Target, tenggat, setoran, porsi', 'Target, due date, deposit'), ' data-t="edit"') : '') +
      (mineG ? '<button class="red" data-g5="kel" data-v="' + id + '"><i>' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>' + '</i><span><b>' + L('Hapus atau batalkan', 'Delete or cancel') + '</b><small>' + L('Uang tetap di akun penampung', 'Money stays in the account') + '</small></span></button>' : '') + '</div>';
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
  (function () {
    var x0 = 0, y0 = 0, on = null;
    document.addEventListener('touchstart', function (e) { on = e.target.closest && e.target.closest('.g5rows'); if (on) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, {passive: true});
    document.addEventListener('touchend', function (e) { if (!on) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0, gs = (on.getAttribute('data-gs') || '').split(','), i = gs.indexOf(U.grp); on = null; if (Math.abs(dx) < 70 || Math.abs(dy) > 45 || i < 0) return; var j = i + (dx < 0 ? 1 : -1); if (j < 0 || j >= gs.length) return; U.grp = gs[j]; rer(); }, {passive: true});
  })();
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-g5]'); if (!b) return; ev.stopPropagation();
    var a = b.getAttribute('data-g5'), v = b.getAttribute('data-v') || '', g;
    if (a === 'inf') { ev.stopPropagation(); infShow(v); return; }
    if (a === 'infx') { infHide(); return; }
    if (a === 'close') { Z.close(); return; }
    if (a === 'd' || a === 'cs') { g = get(v); if (!g) return; if (b.classList.contains('g5js')) { b.classList.add('op'); setTimeout(function () { reshow(csHTML(g)); setTimeout(function () { b.classList.remove('op'); }, 500); }, 520); } else reshow(csHTML(g)); return; }
    if (a === 'iv') { U.iv = v; rer(); return; }
    if (a === 'gcol') { g = get(v); if (g) { upd(g, {col: b.getAttribute('data-t')}); rer(); reshow(csHTML(get(v))); } return; }
    if (a === 'bk') { var car = b.parentNode, cc = null, bst = 1e9, ci, dd2; for (ci = 0; ci < car.children.length; ci++) { dd2 = Math.abs(car.children[ci].offsetLeft - car.scrollLeft - 20); if (dd2 < bst) { bst = dd2; cc = car.children[ci]; } } if (cc === b) { var pb = b.querySelector('.g5ac .r button:last-child'); if (pb) pb.click(); } else car.scrollTo({left: b.offsetLeft - 20, behavior: 'smooth'}); return; }
    if (a === 'grp') { U.grp = v; U.sel = ''; rer(); return; }
    if (a === 'rems') { if (X.rem && X.rem.open) X.rem.open('', 'tuj'); return; }
    if (a === 'qs') { reshow(qsHTML()); return; }
    if (a === 'qsg') { g = get(v); if (g && free(g.akun) > 0) { SS = {id: g.id, a: 0}; reshow(ssHTML()); return; } Z.close(function () { if (g) setor(g); }); return; }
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
    if (a === 'alo') { AL = {}; reshow(aloHTML()); return; }
    if (a === 'ala') { g = get(v); if (!g) return; var dd0 = +b.getAttribute('data-t'), cu = ald(g) + dd0; if (cu < -alman(g)) cu = -alman(g); AL[g.id] = cu; if (!cu) delete AL[g.id]; reshow(aloHTML()); return; }
    if (a === 'alc') { var gs0 = all().filter(function (x) { return !x.old && act(x) && x.akun === v; }), tt = b.getAttribute('data-t'), fr1 = free(v);
      gs0.forEach(function (x) { delete AL[x.id]; });
      if (tt === 'clr') gs0.forEach(function (x) { if (alman(x) > 0) AL[x.id] = -alman(x); });
      else { var open = gs0.filter(function (x) { return !isDone(x) && +x.target - cur(x) > 0; }), left = Math.max(0, fr1); if (tt === 'full') open.forEach(function (x) { var t0 = Math.min(left, +x.target - cur(x)); if (t0 > 0) { AL[x.id] = Math.floor(t0 / 1000) * 1000; left -= AL[x.id]; } }); else if (open.length) { var each = Math.floor(left / open.length / 1000) * 1000; open.forEach(function (x) { var t1 = Math.min(each, +x.target - cur(x)); if (t1 > 0) AL[x.id] = t1; }); } }
      reshow(aloHTML()); return; }
    if (a === 'alr') { AL = {}; reshow(aloHTML()); return; }
    if (a === 'als') { var n0 = 0; all().forEach(function (x) { var d1 = AL[x.id]; if (d1) { upd(x, {al: (x.al || []).concat([{d: today(), a: d1, by: me(), s: 1}])}); n0++; } }); AL = {}; Z.close(); rer(); toast(n0 + L(' tujuan dialokasikan ulang', ' goals updated')); return; }
    if (a === 'alf') { Z.resheet(aloHTML(v)); return; }
    if (a === 'alt') { g = get(v); var fr = free(g.akun); if (fr <= 0) return; upd(g, {al: (g.al || []).concat([{d: today(), a: Math.round(fr), by: me()}])}); Z.close(); rer(); toast(L('Dialokasikan ', 'Allocated ') + jt(fr) + L(' ke ', ' to ') + g.nama); return; }
    if (a === 'fev') { reshow(fevHTML()); return; }
    if (a === 'fevp') { var e = X.e5 && X.e5.get(v); if (!e) return; Z.close(function () { var y = String(+String(e.mulai || today()).substr(0, 4) + 1); openNew({nama: e.nama + ' ' + y, tpl: 'lib', target: Math.round(Math.max(X.e5.usd(e), X.e5.total(e)) * 1.05 / 50000) * 50000, tenggat: y + String(e.mulai || today()).substr(4, 6), shared: e.shared ? 1 : 0, _ev: 1}); }); return; }
    if (a === 'setor') { g = get(v); if (!g || g.status !== 'aktif') { toast(L('Tujuan belum aktif', 'Goal not active yet')); return; } if (free(g.akun) > 0) { SS = {id: g.id, a: 0}; reshow(ssHTML()); return; } setor(g); return; }
    if (a === 'jall') { U.all = !U.all; rer(); return; }
    if (a === 'gm') { g = get(v); if (g) reshow(gmHTML(g)); return; }
    if (a === 'gmgo') { var tg0 = b.getAttribute('data-t'); Z.close(function () { if (tg0 === 'sim') { U.tab = 'sim'; rer(); setTimeout(function () { var f = $('#g5tabs'); if (f) f.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 60); } else if (tg0 === 'png') { var f2 = file(get(v)); if (f2) f2.then(function (fl) { if (fl && navigator.share && navigator.canShare && navigator.canShare({files: [fl]})) navigator.share({files: [fl]}).catch(function () {}); else if (fl) { var u = URL.createObjectURL(fl), l = document.createElement('a'); l.href = u; l.download = fl.name; l.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 3000); } }); } else if (tg0 === 'edit') { var g3 = get(v); if (g3) openEdit(g3); } }); return; }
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
    if (a === 'tpl') { var tp = TPL.filter(function (x) { return x[0] === v; })[0]; W.g.tpl = v; W.g.ic = tp[2]; W.setM = 0; if (!W.g.nama || W.g.nama === W.an) { W.g.nama = DN[v] || ''; W.an = W.g.nama; } if (v === 'dd') { W.g.nama = W.g.nama || L('Dana Darurat', 'Emergency fund'); W.mult = 6; W.g.target = 6 * avgExp(); W.g.tenggat = ''; W.g.shared = 1; W.g.set = W.g.set || Math.ceil(W.g.target / 24 / 50000) * 50000; W.setM = 1; } else if (!W.g.tenggat) W.g.tenggat = mAdd(ym(today()), 12) + '-28'; wSave(); rer(); return; }
    if (a === 'mult') { W.mult = +v; W.g.target = W.mult * avgExp(); wSave(); rer(); return; }
    if (a === 'tg') { W.g.tenggat = +v ? mAdd(ym(today()), +v) + '-28' : ''; W.setM = +v ? 0 : 1; if (!+v && !+W.g.set) W.g.set = Math.ceil((+W.g.target || 0) / 24 / 50000) * 50000; wSave(); rer(); return; }
    if (a === 'adv') { W.adv = !W.adv; rer(); return; }
    if (a === 'nsv') { W.g.set = +v; W.setM = 1; wSave(); rer(); return; }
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
