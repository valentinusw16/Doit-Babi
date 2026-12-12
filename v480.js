if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v480'] = '5.3.0';
/* Do it v5.2.9 - Pengingat: kotak ringkas di Beranda + halaman Lonceng (detail, Tunda/Abaikan per perangkat)
   dan penanda "Saldo masih cocok" (disimpan di Rencana, tanpa transaksi 0). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.x42 || !X.bu) return;
  var S = X.S, C = X.C, C2 = X.C2, esc = X.esc, Z = X.x42, L = Z.L, rp = Z.rp, IX = Z.IX, IC = X.m4.int.IC, DOTS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
  var LS = 'doit_rem', WIN = 2, STALE = 7;
  function today() { return C.todayLocal(); }
  function hid() { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } }
  function hset(k, u) { var h = hid(), t = today(); Object.keys(h).forEach(function (q) { if (h[q] <= t) delete h[q]; }); h[k] = u; try { localStorage.setItem(LS, JSON.stringify(h)); } catch (e) {} }
  function hidden(k) { var u = hid()[k]; return !!u && u > today(); }

  /* ---------- penanda "Saldo masih cocok" (per pemilik, ikut semua perangkat) ---------- */
  function cid() { return 'SALDO-CEK-' + (S.cfg && S.cfg.user || ''); }
  function marks() { var r = (S.rencana || []).filter(function (x) { return x.Tipe === 'tampilan' && x.ID === cid(); })[0]; return (r && r.Data && r.Data.d) || {}; }
  function cek(nama) {
    var d = Object.assign({}, marks()); d[nama] = today();
    return X.rc.save('tampilan', {d: d}, cid()).then(function () { X.toast(L('Saldo dicatat cocok', 'Balance marked as matching')); X.render(); }).catch(function (e) { X.toast(String(e && e.message || e)); });
  }

  /* ---------- sumber pengingat ---------- */
  function nextMonth(k) { var y = +k.substr(0, 4), m = +k.substr(5, 2); return m === 12 ? (y + 1) + '-01' : y + '-' + (m < 10 ? '0' : '') + (m + 1); }
  function bills(out, t, soon) {
    var ks = [t.substr(0, 7)]; if (soon.substr(0, 7) !== ks[0]) ks.push(soon.substr(0, 7));
    ['Expense', 'Income'].forEach(function (J) {
      ks.forEach(function (k) {
        var m; try { m = X.bu.model(J, k); } catch (e) { return; }
        m.fixed.forEach(function (e) {
          if (e.paid || e.date > soon) return; var key = 'bill:' + J + ':' + e.id + ':' + k; if (hidden(key)) return;
          var d = C2.daysBetween(t, e.date), inc = J === 'Income';
          out.push({g: 'bill', lv: d <= 0 ? 0 : 1, late: d < 0, key: key, J: J, e: e, ic: IX.bud, c: inc ? 'var(--in)' : 'var(--out)', n: e.name, amt: Math.round(e.amt), inc: inc,
            s: (d < 0 ? L('Lewat ' + (-d) + ' hari', (-d) + ' days late') : d === 0 ? L('Hari ini', 'Today') : d === 1 ? L('Besok', 'Tomorrow') : L(d + ' hari lagi', 'In ' + d + ' days')) + ' · ' + rp(e.amt) + (e.sub ? ' · ' + e.sub : ''), o: e.date,
            btn: {x: 'rembill', v: key, t: inc ? L('Terima', 'Receive') : L('Catat', 'Record')}, ign: L('Abaikan kemunculan ini', 'Ignore this occurrence')});
        });
      });
    });
  }
  function saldo(out, t) {
    var cnt = {}, id, x, last = X.x42.lastAdjust(); for (id in S.tx) { x = S.tx[id]; if (x.Status === 'Aktif') cnt[x.Dompet] = (cnt[x.Dompet] || 0) + 1; }
    Z.myWallets().forEach(function (w) {
      if ((w.kel !== 'Kas' && w.kel !== 'Investasi') || (cnt[w.nama] || 0) < 8) return;
      var l = last[w.nama], k = l ? C2.daysBetween(l, t) : null; if (k != null && k < STALE) return;
      var key = 'saldo:' + w.nama; if (hidden(key)) return;
      out.push({g: 'saldo', key: key, ic: IX.scale, c: '#a08545', n: w.nama, s: (k == null ? L('Belum pernah dicocokkan', 'Never checked') : L('Belum dicocokkan ' + k + ' hari', 'Not checked for ' + k + ' days')) + ' · ' + L('Saldo buku ', 'Book ') + rp(w.saldo), o: k == null ? '0' : String(9999 - k), k: k == null ? 9999 : k,
        btn: {x: 'eb1', v: w.nama, t: L('Cocokkan', 'Check')}, ign: L('Abaikan 7 hari', 'Ignore for 7 days'), ignUntil: C2.addDays(t, 7)});
    });
  }
  function draf(out) {
    var dr = X.m5c && X.m5c.draft && X.m5c.draft();
    if (dr && !hidden('draf')) out.push({g: 'draf', key: 'draf', ic: IC.edit, c: 'var(--accent)', n: L('Draf Catat belum disimpan', 'Unsaved Record draft'), s: (dr.s && (dr.s.n + (dr.s.s ? ' · ' + dr.s.s : ''))) || '', o: '0', btn: {x: 'draft', t: L('Lanjutkan', 'Resume')}, ign: L('Buang draf', 'Discard draft'), discard: true});
    var wd = X.bu && X.bu.wd && X.bu.wd.get();
    if (wd && !hidden('wdraf')) out.push({g: 'draf', key: 'wdraf', ic: IX.bud, c: 'var(--accent)', n: L('Penyusunan anggaran belum diterapkan', 'Unfinished budget plan'), s: L('Langkah ' + wd.step + ' dari 3', 'Step ' + wd.step + ' of 3') + ' · ' + wd.ago, o: '1', btn: {x: 'wdres', t: L('Lanjutkan', 'Resume')}, ign: L('Buang draf', 'Discard draft'), discardFn: X.bu.wd.clear});
  }
  function debts(out, t, soon) {
    var D; try { D = X.debtPeople(X.fObj(S.owner)); } catch (e) { return; }
    D.people.forEach(function (p) { p.piutang.concat(p.utang).forEach(function (l) {
      if (!l.jatuhTempo || l.jatuhTempo > soon) return; var pi = l.kind === 'Piutang', key = 'dp:' + l.kind + ':' + p.nama + ':' + l.jatuhTempo; if (hidden(key)) return;
      var dd = C2.daysBetween(t, l.jatuhTempo); out.push({g: pi ? 'piutang' : 'utang', lv: dd <= 0 ? 0 : 1, late: dd < 0, key: key, ic: IC.clock, c: pi ? 'var(--in)' : 'var(--out)', n: p.nama, amt: l.sisa, party: p.nama, o: l.jatuhTempo,
        s: (dd < 0 ? L('Lewat ' + (-dd) + ' hari · ', (-dd) + ' days overdue · ') : dd === 0 ? L('Jatuh tempo hari ini · ', 'Due today · ') : dd === 1 ? L('Jatuh tempo besok · ', 'Due tomorrow · ') : L('Jatuh tempo ' + dd + ' hari lagi · ', 'Due in ' + dd + ' days · ')) + C.fmtTgl(l.jatuhTempo) + ' · ' + rp(l.sisa), btn: {x: 'person', v: p.nama, t: L('Lihat', 'View')}, ign: L('Abaikan sampai jatuh tempo baru', 'Ignore until a new due date')});
    }); });
  }
  function anggaran(out, t) {
    var k = t.substr(0, 7), m; try { m = X.bu.model('Expense', k); } catch (e) { return; }
    m.cats.forEach(function (c) {
      var st = X.bu.cls(c.used, c.bud, false); if (st === 'ok') return; var key = 'ang:' + c.nama + ':' + k; if (hidden(key)) return;
      var p = c.bud ? Math.round(c.used / c.bud * 100) : 100;
      out.push({g: 'ang', key: key, ic: IX.bud, c: st === 'over' ? 'var(--out)' : '#c98a1c', n: Z.dn ? Z.dn(c.nama) : c.nama, over: st === 'over', o: String(1000 - p),
        s: st === 'over' ? L('Lewat ', 'Over ') + rp(c.used - c.bud) : L('Terpakai ' + p + '% · sisa ', p + '% used · left ') + rp(c.bud - c.used), btn: {x: 'go', v: 'bud', t: L('Buka', 'Open')}, ign: L('Abaikan bulan ini', 'Ignore this month')});
    });
  }
  function catatan(out) {
    var W = []; try { W = X.analisis && X.analisis.warns ? X.analisis.warns() : []; } catch (e) {}
    W.filter(function (w) { return w.w && !/undefined/.test(w.w); }).slice(0, 4).forEach(function (w) { var key = 'warn:' + w.sig; if (hidden(key)) return;
      out.push({g: 'warn', key: key, ic: IX.chart, c: w.level === 'bad' ? 'var(--out)' : '#c98a1c', n: w.w, s: w.a || L('Catatan dari analisis keuangan', 'From the financial analysis'), o: w.level === 'bad' ? '0' : '1', btn: {x: 'warnopen', t: L('Lihat', 'View')}, ign: L('Abaikan', 'Dismiss')}); });
  }
  var ORDER = ['bill0', 'bill1', 'saldo', 'draf', 'evt', 'tuj', 'bud5', 'piutang0', 'piutang1', 'utang0', 'utang1', 'ang', 'warn'];
  function gk(i) { return (i.g === 'bill' || i.g === 'piutang' || i.g === 'utang') ? i.g + i.lv : i.g; }
  function items() {
    var RC = X.s5 ? X.s5.get() : {}, on = function (k) { return !RC.rem || RC.rem[k] !== 0; }, out = [], t = today(), soon = C2.addDays(t, RC.lead != null ? +RC.lead : WIN);
    if (on('bill')) try { bills(out, t, soon); } catch (e) {} if (on('bal')) try { saldo(out, t); } catch (e) {} if (on('draf')) try { draf(out); } catch (e) {} if (on('debt')) try { debts(out, t, soon); } catch (e) {} if (on('bud')) try { anggaran(out, t); } catch (e) {} if (on('warn')) try { catatan(out); } catch (e) {}
    var apOk = function (r) { return /^(e5a|e5u|b5a|g5a|g5u|g5c):/.test(r.key) ? on('appr') : null; };
    try { if (X.g5 && X.g5.reminders) X.g5.reminders().forEach(function (r) { if (hidden(r.key)) return; var ap = apOk(r); if (ap === false || (ap === null && !on('goal'))) return; out.push({g: 'tuj', key: r.key, ic: IX.bud, c: r.c, n: r.n, s: r.s, o: '0', g5r: r, btn: {x: 'g5rem', v: r.key, t: r.btn}, ign: L('Abaikan', 'Dismiss')}); }); } catch (e) {}
    try { if (X.e5 && X.e5.reminders) X.e5.reminders().forEach(function (r) { if (hidden(r.key)) return; var ap = apOk(r); if (ap === false || (ap === null && !on('event'))) return; out.push({g: 'evt', key: r.key, ic: IX.bud, c: r.c, n: r.n, s: r.s, o: '0', e5r: r, btn: {x: 'e5rem', v: r.key, t: r.btn}, ign: L('Abaikan', 'Dismiss')}); }); } catch (e) {}
    try { if (X.b5 && X.b5.reminders) X.b5.reminders().forEach(function (r) { if (hidden(r.key)) return; var ap = apOk(r); if (ap === false || (ap === null && !on('bud'))) return; out.push({g: 'bud5', key: r.key, ic: IX.bud, c: r.c, n: r.n, s: r.s, o: '1', b5r: r, btn: {x: 'b5rem', v: r.key, t: r.btn}, ign: L('Abaikan', 'Dismiss')}); }); } catch (e) {}
    out.forEach(function (i) { i.gk = gk(i); });
    out.sort(function (a, b) { return ORDER.indexOf(a.gk) - ORDER.indexOf(b.gk) || (a.o < b.o ? -1 : a.o > b.o ? 1 : 0); });
    return out;
  }
  function count() { try { return items().length + kabarN(); } catch (e) { return 0; } }
  var TT = function (g) { return {warn: L('Catatan keuangan', 'Financial notes'), kabar: L('Kabar pasangan', 'Partner news'), bill0: L('Tagihan jatuh tempo', 'Bills due'), bill1: L('Tagihan segera', 'Bills soon'), saldo: L('Saldo perlu cocok', 'Balances to check'), draf: L('Draf belum selesai', 'Unfinished drafts'), evt: 'Event', tuj: L('Dana Tujuan', 'Goals'), bud5: 'Budget', piutang0: L('Piutang jatuh tempo', 'Receivables due'), piutang1: L('Piutang segera', 'Receivables soon'), utang0: L('Utang jatuh tempo', 'Debts due'), utang1: L('Utang segera', 'Debts soon'), ang: L('Anggaran perlu perhatian', 'Budgets to watch')}[g]; };
  var TC = {evt: '#2a62b0', tuj: '#2f7a58', bud5: '#9a7426', bill0: '#b4452f', bill1: '#a67c1b', saldo: '#a07a1c', draf: '#2f4156', piutang0: '#1f7a55', piutang1: '#1f7a55', utang0: '#b4452f', utang1: '#a67c1b', ang: '#c98a1c', warn: '#8a6a2f', kabar: '#2f4156'};
  function tag(g, a) { if (!/0$/.test(g) && !/1$/.test(g)) return ''; var hot = /0$/.test(g), late = a.some(function (i) { return i.late; }); return hot ? '<i class="rm-tg r">' + (late ? L('TERLEWAT', 'OVERDUE') : L('HARI INI', 'TODAY')) + '</i>' : '<i class="rm-tg y">' + L('1–2 HARI', '1–2 DAYS') + '</i>'; }
  function sum(a) { return a.reduce(function (s, i) { return s + (i.amt || 0); }, 0); }
  function tileSub(g, a) {
    if (g === 'bill0' || g === 'bill1') { var ex = a.filter(function (i) { return !i.inc; }), nin = a.length - ex.length; return (ex.length ? rp(sum(ex)) : '') + (nin ? (ex.length ? ' · ' : '') + nin + L(' pemasukan', ' income') : ''); }
    if (g === 'saldo') { var kk = Math.max.apply(null, a.map(function (i) { return i.k; })); return kk >= 9999 ? L('Ada yang belum pernah', 'Some never checked') : L('Terlama ' + kk + ' hari', 'Oldest ' + kk + ' days'); }
    if (g === 'draf') return a[0].s;
    if (g === 'evt' || g === 'tuj' || g === 'bud5') return a.length > 1 ? a.length + L(' perlu ditindak', ' to review') : a[0].n;
    if (/^(piutang|utang)[01]$/.test(g)) { var np = {}; a.forEach(function (i) { np[i.party] = 1; }); return rp(sum(a)) + ' · ' + Object.keys(np).length + L(' pihak', ' people'); }
    if (g === 'warn') return a[0].n;
    if (g === 'ang') { var ov = a.filter(function (i) { return i.over; }).length; return ov ? ov + L(' terlewati', ' over') : L('Hampir habis', 'Nearly used up'); }
    return '';
  }
  function kabarN() { try { return X.nf ? X.nf.unread() : 0; } catch (e) { return 0; } }
  function tiles() {
    var all = items(), kn = kabarN(); if (!all.length && !kn) return '';
    var h = '<div class="m-sh"><h2>' + L('Pengingat', 'Reminders') + '</h2><span class="x-mut">' + (all.length + (kn ? 1 : 0)) + L(' item', ' items') + '</span></div><div class="rm-grid">';
    ORDER.forEach(function (g) {
      var a = all.filter(function (i) { return i.gk === g; }); if (!a.length) return;
      h += '<button class="m-panel rm-t' + (/^(bill|piutang|utang)0$/.test(g) ? ' rm-hot' : /^(bill|utang)1$/.test(g) || g === 'piutang1' ? ' rm-warm' : '') + '" style="--c:' + TC[g] + '" data-x="ling" data-v="' + g + '"><b class="rm-n">' + a.length + '</b><span><b>' + esc(TT(g)) + '</b><small>' + esc(tileSub(g, a)) + '</small>' + tag(g, a) + '</span></button>';
    });
    if (kn) { var lt = X.nf.latest(); h += '<button class="m-panel rm-t" style="--c:' + TC.kabar + '" data-x="ling" data-v="kabar"><b class="rm-n">' + kn + '</b><span><b>' + esc(TT('kabar')) + '</b><small>' + esc(lt) + '</small><i class="rm-tg y">' + L('BARU', 'NEW') + '</i></span></button>'; }
    return h + '</div>';
  }

  /* ---------- halaman Lonceng ---------- */
  var FOCUS = '', CACHE = {}, TAB = '', FIL = '';
  var FG = {tag: ['bill0', 'bill1', 'piutang0', 'piutang1', 'utang0', 'utang1'], evt: ['evt'], tuj: ['tuj'], lain: ['saldo', 'draf', 'ang', 'warn', 'bud5']};
  function filHTML(all) {
    var N = {'': all.length}, T = [['', L('Semua', 'All')], ['tag', L('Tagihan', 'Bills')], ['evt', 'Event'], ['tuj', L('Tujuan', 'Goals')], ['lain', L('Lainnya', 'Other')]];
    Object.keys(FG).forEach(function (k) { N[k] = all.filter(function (i) { return FG[k].indexOf(i.gk) >= 0; }).length; });
    return '<div class="rm-fl">' + T.filter(function (t) { return t[0] === '' || N[t[0]]; }).map(function (t) { return '<button data-x="remfil" data-v="' + t[0] + '" class="' + (FIL === t[0] ? 'on' : '') + '">' + t[1] + '<b>' + N[t[0]] + '</b></button>'; }).join('') + '</div>';
  }
  function segBtn(k, t, n) { return '<button class="' + (TAB === k ? 'on' : '') + '" data-x="lingtab" data-v="' + k + '">' + t + (n ? ' <b class="bdg2">' + n + '</b>' : '') + '</button>'; }
  function actHTML(all) {
    var h = '';
    if (!all.length) h += '<div class="m-empty">' + L('Semua beres. Tidak ada yang perlu ditindaklanjuti.', 'All clear. Nothing needs your attention.') + '</div>';
    if (FIL && !all.some(function (i) { return FG[FIL].indexOf(i.gk) >= 0; })) FIL = '';
    h = filHTML(all) + h;
    ORDER.forEach(function (g) {
      if (FIL && FG[FIL].indexOf(g) < 0) return;
      var a = all.filter(function (i) { return i.gk === g; }); if (!a.length) return;
      h += '<div class="m-sh" id="rm-g-' + g + '"><h2>' + esc(TT(g)) + '</h2><span class="x-mut">' + a.length + '</span></div><div class="m-panel x-list">' + a.map(function (i) {
        return '<div class="x-row rm-r"><span class="x-dot" style="--c:' + i.c + '">' + i.ic + '</span><span class="x-rm"><b>' + esc(i.n) + '</b><small>' + esc(i.s) + '</small></span><button class="x-ok" data-x="' + i.btn.x + '"' + (i.btn.v != null ? ' data-v="' + esc(i.btn.v) + '"' : '') + '>' + esc(i.btn.t) + '</button><button class="rm-mo" data-x="remm" data-v="' + esc(i.key) + '" aria-label="' + L('Tunda atau abaikan', 'Snooze or dismiss') + '">' + DOTS + '</button></div>';
      }).join('') + '</div>';
    });
    return h;
  }
  Z.page('ling', {title: function () { return L('Notifikasi', 'Notifications'); },
    render: function () {
      var all = items(), kn = kabarN(); CACHE = {}; all.forEach(function (i) { CACHE[i.key] = i; });
      if (!TAB || (TAB === 'act' && FOCUS === 'kabar')) TAB = FOCUS === 'kabar' ? 'kabar' : (!all.length && kn ? 'kabar' : 'act');
      var h = '<div class="seg rm-seg">' + segBtn('act', L('Tindakan', 'To do'), all.length) + segBtn('kabar', L('Pasangan', 'Partner'), kn) + segBtn('riwayat', L('Riwayat', 'History'), 0) + '</div>';
      if (TAB === 'kabar' && X.nf) return h + X.nf.view('kabar');
      if (TAB === 'riwayat' && X.nf) return h + X.nf.view('riwayat');
      return h + actHTML(all);
    }});
  function openLing(g, f) { if (X.nf) X.nf.reset(); FIL = f || ''; FOCUS = g || ''; TAB = g === 'kabar' ? 'kabar' : (g ? 'act' : ''); Z.go('ling'); if (FOCUS && FOCUS !== 'kabar') setTimeout(function () { var e = document.getElementById('rm-g-' + FOCUS); if (e && e.scrollIntoView) e.scrollIntoView({block: 'start'}); }, 80); }
  function moreSheet(key) {
    var i = CACHE[key] || items().filter(function (q) { return q.key === key; })[0]; if (!i) return;
    Z.sheet('remm', '<h3>' + esc(i.n) + '</h3><div class="m-sub">' + esc(i.s) + '</div><div class="rm-opts"><button class="m-panel x-row" data-x="remsnz" data-v="' + esc(key) + '"><span class="x-rm"><b>' + L('Tunda', 'Snooze') + '</b><small>' + L('Muncul lagi besok', 'Shows again tomorrow') + '</small></span></button><button class="m-panel x-row" data-x="remign" data-v="' + esc(key) + '"><span class="x-rm"><b>' + esc(i.ign) + '</b><small>' + L('Hanya di perangkat ini', 'On this device only') + '</small></span></button></div>');
  }
  function afterHide() { Z.close(function () { X.render(); }); }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-x]'); if (!el) return; var a = el.dataset.x, v = el.dataset.v, stop = function () { e.stopPropagation(); e.preventDefault(); };
    if (a === 'ling') { stop(); openLing(v); }
    else if (a === 'remfil') { stop(); FIL = v || ''; X.render(); }
    else if (a === 'lingtab') { stop(); if (X.nf) X.nf.reset(); TAB = v; FOCUS = ''; X.render(); window.scrollTo(0, 0); }
    else if (a === 'warnopen') { stop(); S.rep.kind = 'rasio'; S.rep.who = S.owner; S.raOpen = null; X.setTab('laporan'); }
    else if (a === 'nfread') { stop(); if (X.nf) X.nf.markRead(); X.render(); }
    else if (a === 'remm') { stop(); moreSheet(v); }
    else if (a === 'remsnz') { stop(); hset(v, C2.addDays(today(), 1)); afterHide(); }
    else if (a === 'remign') { stop(); var i = CACHE[v]; if (i && i.discardFn) i.discardFn(); else if (i && i.discard && X.m5c && X.m5c.discard) X.m5c.discard(); else hset(v, i && i.ignUntil ? i.ignUntil : '9999-12-31'); afterHide(); }
    else if (a === 'rembill') { stop(); var q = CACHE[v] || items().filter(function (z) { return z.key === v; })[0]; if (q) X.bu.pay(q.J, q.e); }
    else if (a === 'g5rem') { stop(); var q7 = CACHE[v] || items().filter(function (z) { return z.key === v; })[0]; if (q7 && q7.g5r && X.g5) X.g5.openRem(q7.g5r); }
    else if (a === 'e5rem') { stop(); var q6 = CACHE[v] || items().filter(function (z) { return z.key === v; })[0]; if (q6 && q6.e5r && X.e5) X.e5.openRem(q6.e5r); }
    else if (a === 'b5rem') { stop(); var q5 = CACHE[v] || items().filter(function (z) { return z.key === v; })[0]; if (q5 && q5.b5r && X.b5) X.b5.openRem(q5.b5r); }
    else if (a === 'wdres') { stop(); X.bu.wd.resume(); Z.go('bud'); }
    else if (a === 'cek1') { stop(); Z.close(function () { cek(v); }); }
    else if (a === 'cekt') { stop(); cek(v); }
  }, true);

  X.rem = {items: items, count: count, tiles: tiles, marks: marks, cek: cek, open: openLing};
})();
