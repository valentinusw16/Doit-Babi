if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['u527'] = '5.3.3';
/* Do it v5.2.7 - modul Utang Piutang (HP): posisi bersih, piutang & utang aktif (+ lewat tempo), wawasan, umur
   (< 1 bln, 1-3 bln, > 3 bln dari tanggal pinjam), filter, kartu pihak digeser + daftar; halaman pihak dengan kartu
   (ringkasan buka-tutup), aksi cepat (Beri Pinjaman, Terima Pelunasan, Terima Pinjaman, Bayar Pinjaman), lembar nota
   (pinjaman aktif sebagai tiket + semua transaksi, chip tanggal + Piutang/Utang), Bagikan (pengingat WA / Nota PNG).
   Menggantikan halaman x42 'dp' dan 'dpp' di HP. Data tetap dari S.tx (tidak ada kolom baru). */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.m4 || !X.x42 || !X.a5) return;
  var S = X.S, C = X.C, esc = X.esc, Z = X.x42, A = X.a5, IC = A.IC, M = X.m4.state;
  function L(a, b) { return S.pref && S.pref.lang === 'en' ? b : a; }
  function $(s) { return document.querySelector(s); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], DY = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
  var COL = ['#9a7426', '#2a62b0', '#2f8f8a', '#7c4d96', '#c0533b', '#6d8a4f', '#a04a6a', '#3f6aa8', '#8a6a2f', '#5b4a86'];
  var rp = A.rp, jt = A.jt;
  function rps(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + rp(n); }
  function today() { return A.today(); }
  function dd(a, b) { return Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5); }
  function fd(s) { var D = new Date(s.substr(0, 10) + 'T00:00'); return D.getDate() + ' ' + MS[D.getMonth()]; }
  function colOf(n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 997; return COL[h % COL.length]; }
  function prec(n) { try { return X.rc.list('tampilan').filter(function (r) { return r.jenis === 'pihak' && r.nama === n; })[0] || null; } catch (e) { return null; } }
  var KC = ['#2f7a58', '#b5452f', '#35609a', '#5b4a86', '#a1583f', '#4a5568', '#a08545', '#1f2937', '#0e7490', '#8a4658'];
  function gOf(n) { var r = prec(n); return r && r.gaya || 'polos'; }
  function kcol(p) { var r = prec(p.n); if (r && r.col) return r.col; var s = p.s; return s.all ? '#6b7280' : (s.utS > s.piS ? '#b5452f' : '#2f7a58'); }
  function kind(p) { var s = p.s; return s.all ? L('Lunas', 'Settled') : s.piS && s.utS ? L('Piutang & Utang', 'Receivable & Debt') : s.utS ? L('Utang', 'Debt') : L('Piutang', 'Receivable'); }
  function photo(n) { try { var r = X.rc.list('tampilan').filter(function (r) { return r.jenis === 'pihak' && r.nama === n; })[0]; return r && r.img || ''; } catch (e) { return ''; } }
  function ini(n) { return esc(String(n).trim().split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()); }
  function av(n, big) { var im = photo(n); return '<span class="u5av' + (big ? ' big' : '') + '" style="--c:' + colOf(n) + '">' + (im ? '<img src="' + esc(im) + '" alt="">' : ini(n)) + '</span>'; }
  var LB = {lend: L('Pinjamkan', 'Lend'), rec: L('Pelunasan', 'Repaid to you'), bor: L('Meminjam', 'Borrow'), rep: L('Melunasi', 'Repay')};

  /* ---------- model dari transaksi ---------- */
  var MK = {k: '', v: null};
  function model() {
    var key = Object.keys(S.tx).length + '|' + S.owner + '|' + today() + '|' + (S.txv || ''); if (MK.k === key) return MK.v;
    var one = S.owner && S.owner !== 'Semua', loans = {}, pays = [], P = {};
    Object.keys(S.tx).forEach(function (id) {
      var x = S.tx[id]; if (x.Status !== 'Aktif' || !x.Pihak) return; if (one && x.PemilikDompet !== S.owner) return;
      var kd = C.loanKind(x);
      if (kd) loans[id] = {id: id, x: x, n: x.Pihak, k: kd === 'Piutang' ? 'pi' : 'ut', a: +x.Jumlah || 0, d: x.Waktu.substr(0, 10), due: x.JatuhTempo || '', note: x.Catatan || x.Barang || x.Toko || (kd === 'Piutang' ? L('Pinjaman', 'Loan') : L('Pinjaman', 'Loan')), pays: [], sisa: 0, saldo: x.Jenis === 'Saldo awal'};
      else if (x.Jenis === 'Utang/Piutang' && (x.SubJenis === 'Terima pelunasan' || x.SubJenis === 'Bayar utang')) pays.push(x);
    });
    pays.forEach(function (x) { var l = x.Referensi && loans[x.Referensi]; if (l) l.pays.push(x); });
    var open = {}; C.openLoans(S.tx).forEach(function (o) { open[o.id] = o.sisa; });
    Object.keys(loans).forEach(function (id) { var l = loans[id]; l.sisa = open[id] || 0; l.paid = l.a - l.sisa; l.pays.sort(function (a, b) { return a.Waktu < b.Waktu ? -1 : 1; }); l.lunas = l.sisa <= 0; l.over = !l.lunas && l.due && l.due < today(); l.soon = !l.lunas && l.due && l.due >= today() && dd(today(), l.due) <= 7; l.last = l.pays.length ? l.pays[l.pays.length - 1].Waktu.substr(0, 10) : ''; (P[l.n] = P[l.n] || {n: l.n, L: [], tx: []}).L.push(l); });
    Object.keys(S.tx).forEach(function (id) { var x = S.tx[id]; if (x.Status !== 'Aktif' || !x.Pihak || !P[x.Pihak]) return; if (one && x.PemilikDompet !== S.owner) return; if (loans[id] || (x.Jenis === 'Utang/Piutang' && (x.SubJenis === 'Terima pelunasan' || x.SubJenis === 'Bayar utang'))) P[x.Pihak].tx.push(x); });
    Object.keys(P).forEach(function (n) { P[n].s = stat(P[n]); P[n].tx.sort(function (a, b) { return a.Waktu < b.Waktu ? 1 : -1; }); });
    MK = {k: key, v: P}; return P;
  }
  function stat(p) {
    var act = p.L.filter(function (l) { return !l.lunas; }), sm = function (k) { return act.filter(function (l) { return l.k === k; }).reduce(function (t, l) { return t + l.sisa; }, 0); };
    var piS = sm('pi'), utS = sm('ut'), ov = act.filter(function (l) { return l.over; }), tot = act.reduce(function (t, l) { return t + l.a; }, 0), pd = act.reduce(function (t, l) { return t + l.paid; }, 0);
    var nd = act.filter(function (l) { return l.due; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0], done = p.L.filter(function (l) { return l.lunas && l.last && !l.saldo; });
    var avg = done.length ? Math.round(done.reduce(function (t, l) { return t + Math.max(0, dd(l.d, l.last)); }, 0) / done.length) : null, dueD = done.filter(function (l) { return l.due; }), ot = dueD.length ? Math.round(dueD.filter(function (l) { return l.last <= l.due; }).length / dueD.length * 100) : null;
    var everPi = p.L.filter(function (l) { return l.k === 'pi'; }).reduce(function (t, l) { return t + l.a; }, 0), everUt = p.L.filter(function (l) { return l.k === 'ut'; }).reduce(function (t, l) { return t + l.a; }, 0);
    var since = p.L.map(function (l) { return l.d; }).sort()[0] || '';
    return {piS: piS, utS: utS, net: piS - utS, act: act, ov: ov, tot: tot, pd: pd, nd: nd, avg: avg, ot: ot, done: done, all: !act.length, everPi: everPi, everUt: everUt, since: since};
  }
  function chip(s) {
    if (s.all) return '<span class="a5tag a">LUNAS</span>';
    if (s.ov.length) { var m = Math.max.apply(null, s.ov.map(function (l) { return dd(l.due, today()); })); return '<span class="a5tag l">' + L('LEWAT ', 'OVERDUE ') + m + L(' HARI', 'D') + '</span>'; }
    if (s.nd) return '<span class="a5tag ' + (s.nd.soon ? 'w' : 'a') + '">TEMPO ' + fd(s.nd.due).toUpperCase() + '</span>';
    return '';
  }

  /* ---------- halaman utama ---------- */
  var U = {f: 'all', ag: 'pi'};
  function list(P) {
    var L0 = Object.keys(P).map(function (n) { return P[n]; }), f = U.f;
    L0 = L0.filter(function (p) { var s = p.s; return f === 'all' ? true : f === 'act' ? !s.all : f === 'pi' ? s.everPi > 0 : f === 'ut' ? s.everUt > 0 : f === 'ov' ? s.ov.length : s.all; });
    return L0.sort(function (a, b) { return (a.s.all ? 1 : 0) - (b.s.all ? 1 : 0) || (b.s.ov.length ? 1 : 0) - (a.s.ov.length ? 1 : 0) || Math.abs(b.s.net) - Math.abs(a.s.net) || (a.n < b.n ? -1 : 1); });
  }
  function nets(s) { return '<div class="u5nets"><span><small>' + L('Piutang', 'Receivable') + '</small><b class="pi">' + rp(s.piS) + '</b></span><span><small>' + L('Utang', 'Debt') + '</small><b class="ut">' + rp(s.utS) + '</b></span><span><small>' + L('Bersih', 'Net') + '</small><b>' + rps(s.net) + '</b></span></div>'; }
  function prog(s) { var p = s.tot ? s.pd / s.tot * 100 : 100; return '<div class="u5pg"><i style="width:' + p + '%"></i></div><div class="u5pgl"><span>' + (s.all ? L('Semua lunas', 'All settled') : Math.round(p) + L('% terbayar', '% paid')) + '</span><span>' + s.act.length + L(' pinjaman aktif', ' active') + '</span></div>'; }
  function since(p) { return p.s.since ? L('sejak ', 'since ') + fd(p.s.since) + (p.s.since.substr(0, 4) !== today().substr(0, 4) ? ' ' + p.s.since.substr(0, 4) : '') : ''; }
  function big(p) { var s = p.s; return s.all ? ['', rp(0)] : s.piS && s.utS ? [L('Bersih', 'Net'), rps(s.net)] : s.utS ? [L('Sisa utang', 'Owed'), rp(s.utS)] : [L('Sisa piutang', 'Outstanding'), rp(s.piS)]; }
  function pcardH(p, g, attr) {
    var s = p.s, b = big(p), cls = 'u5card g-' + g + (s.all ? ' dim' : ''), st = ' style="--c:' + kcol(p) + '"';
    if (g === 'nama') return '<div class="' + cls + '" ' + attr + st + '><div class="nm1">' + av(p.n, 1) + '<div><b>' + esc(p.n) + '</b><small>' + kind(p) + '</small>' + chip(s) + '</div></div><div class="nm2"><small>' + b[0] + '</small><b>' + b[1] + '</b></div><div class="u5pgl"><span>' + since(p) + '</span><span>' + s.act.length + L(' pinjaman aktif', ' active') + '</span></div></div>';
    if (g === 'id') return '<div class="' + cls + '" ' + attr + st + '><div class="id0"><span>' + L('KARTU PIHAK', 'PARTY CARD') + '</span><span>DO IT</span></div><div class="id1"><span class="idp">' + av(p.n, 1) + '</span><div class="idt"><small>' + L('Nama', 'Name') + '</small><b>' + esc(p.n) + '</b><div class="idr"><span><small>' + L('Piutang', 'Receivable') + '</small><b>' + jt(s.piS) + '</b></span><span><small>' + L('Utang', 'Debt') + '</small><b>' + jt(s.utS) + '</b></span><span><small>' + L('Bersih', 'Net') + '</small><b>' + rps(s.net).replace('Rp ', '') + '</b></span></div></div></div><div class="u5pgl"><span>' + (s.all ? L('Semua lunas', 'All settled') : kind(p)) + '</span><span>' + since(p) + '</span></div></div>';
    return '<div class="' + cls + '" ' + attr + st + '><div class="ph">' + av(p.n) + '<div><b>' + esc(p.n) + '</b><small>' + kind(p) + (since(p) ? ' · ' + since(p) : '') + '</small></div>' + chip(s) + '</div>' + nets(s) + prog(s) + '</div>';
  }
  function pcard(p) { return pcardH(p, gOf(p.n), 'data-u5="p" data-v="' + esc(p.n) + '"'); }
  function prow(p) { var s = p.s; return '<button class="a5row u5row" data-u5="p" data-v="' + esc(p.n) + '" style="--c:' + colOf(p.n) + (s.all ? ';opacity:.82' : '') + '">' + av(p.n) + '<span class="tx"><b>' + esc(p.n) + ' ' + chip(s) + '</b><small>' + (s.piS ? L('Piutang ', 'Receivable ') + jt(s.piS) : '') + (s.piS && s.utS ? ' · ' : '') + (s.utS ? L('Utang ', 'Debt ') + jt(s.utS) : '') + (s.all ? L('Semua lunas', 'All settled') : '') + '</small></span><span class="am">' + rps(s.net) + '<small>' + L('bersih', 'net') + '</small></span><span class="cv">' + IC.ch + '</span></button>'; }
  function icard(k, ic, h, v, c) { return '<div class="a5ic" style="--k:' + k + '"><div class="h"><span class="bg">' + ic + '</span>' + h + '</div><div class="v">' + v + '</div><div class="c">' + c + '</div></div>'; }
  function main() {
    var P = model(), all = Object.keys(P).map(function (n) { return P[n]; }), acts = [];
    all.forEach(function (p) { p.s.act.forEach(function (l) { acts.push(l); }); });
    var piT = all.reduce(function (t, p) { return t + p.s.piS; }, 0), utT = all.reduce(function (t, p) { return t + p.s.utS; }, 0), sumO = function (k) { return acts.filter(function (l) { return l.k === k && l.over; }).reduce(function (t, l) { return t + l.sisa; }, 0); }, piO = sumO('pi'), utO = sumO('ut');
    var h = '<div class="a5 u5"><div class="a5hero"><div class="a5top"><small>' + L('Posisi bersih', 'Net position') + '</small>' + A.ctl() + '</div><div class="a5big">' + rps(piT - utT) + '</div>' +
      '<div class="u5two"><button data-u5="f" data-v="pi"><small><i style="background:#a7e8c4"></i>' + L('Piutang aktif', 'Receivables') + '</small><b>' + rp(piT) + '</b><em class="' + (piO ? '' : 'ok') + '">' + (piO ? rp(piO) + L(' lewat tempo', ' overdue') : L('tidak ada yang lewat', 'none overdue')) + '</em></button>' +
      '<button data-u5="f" data-v="ut"><small><i style="background:#ffc0ae"></i>' + L('Utang aktif', 'Debts') + '</small><b>' + rp(utT) + '</b><em class="' + (utO ? '' : 'ok') + '">' + (utO ? rp(utO) + L(' lewat tempo', ' overdue') : L('tidak ada yang lewat', 'none overdue')) + '</em></button></div></div>';
    /* wawasan */
    var ov = acts.filter(function (l) { return l.over; }), sn = acts.filter(function (l) { return l.soon; }), done = []; all.forEach(function (p) { done = done.concat(p.s.done); });
    var avg = done.length ? Math.round(done.reduce(function (t, l) { return t + Math.max(0, dd(l.d, l.last)); }, 0) / done.length) : null, top = all.slice().sort(function (a, b) { return b.s.piS - a.s.piS; })[0], cards = [];
    var uniq = function (L0) { var o = {}; L0.forEach(function (l) { o[l.n] = 1; }); return Object.keys(o); };
    cards.push(icard('#c0533b', IC.clock, L('Lewat tempo', 'Overdue'), rp(ov.reduce(function (t, l) { return t + l.sisa; }, 0)), uniq(ov).length + L(' pihak · tertua ', ' people · oldest ') + (ov.length ? Math.max.apply(null, ov.map(function (l) { return dd(l.due, today()); })) + L(' hari', ' days') : '–')));
    cards.push(icard('#9a7426', IC.clock, L('Jatuh tempo ≤ 7 hari', 'Due within 7 days'), rp(sn.reduce(function (t, l) { return t + l.sisa; }, 0)), esc(sn.map(function (l) { return l.n + ' ' + fd(l.due); }).join(', ')) || L('tidak ada', 'none')));
    cards.push(icard('#2a62b0', IC.shield, L('Rata-rata lama lunas', 'Avg time to settle'), avg != null ? avg + L(' hari', ' days') : '–', L('dari ', 'from ') + done.length + L(' pinjaman yang sudah lunas', ' settled loans')));
    if (top && top.s.piS) cards.push(icard('#7c4d96', IC.inv, L('Piutang terbesar', 'Largest receivable'), esc(top.n), rp(top.s.piS) + ' · ' + top.s.act.filter(function (l) { return l.k === 'pi'; }).length + L(' pinjaman aktif', ' active')));
    h += '<div class="a5ins a5sw" data-a5d="u5ind">' + cards.join('') + '</div><div id="u5ind">' + A.dots(cards.length) + '</div>';
    /* umur */
    var ag = acts.filter(function (l) { return l.k === U.ag; }), B = [[0, 29, L('< 1 bulan', '< 1 month'), '#6d8a4f'], [30, 90, L('1 s.d. 3 bulan', '1–3 months'), '#c08a2a'], [91, 1e6, L('> 3 bulan', '> 3 months'), '#b5452f']].map(function (b) { return {b: b, v: ag.filter(function (l) { var d = dd(l.d, today()); return d >= b[0] && d <= b[1]; }).reduce(function (t, l) { return t + l.sisa; }, 0)}; }), AT = B.reduce(function (t, x) { return t + x.v; }, 0);
    h += '<div class="a5c a5comp"><h3>' + (U.ag === 'pi' ? L('Umur piutang', 'Receivable age') : L('Umur utang', 'Debt age')) + '<span class="u5sg"><button data-u5="ag" data-v="pi" class="' + (U.ag === 'pi' ? 'on' : '') + '">' + L('Piutang', 'Receivable') + '</button><button data-u5="ag" data-v="ut" class="' + (U.ag === 'ut' ? 'on' : '') + '">' + L('Utang', 'Debt') + '</button></span></h3>' +
      '<div class="a5bar">' + B.map(function (x) { return x.v ? '<i style="flex:' + x.v + ';background:' + x.b[3] + '"></i>' : ''; }).join('') + (AT ? '' : '<i style="flex:1;background:color-mix(in srgb,var(--ink) 8%,transparent)"></i>') + '</div>' +
      B.map(function (x) { return '<div class="a5cr"><i style="background:' + x.b[3] + '"></i><span>' + x.b[2] + '</span><em>' + (AT ? Math.round(x.v / AT * 100) : 0) + '%</em><b>' + rp(x.v) + '</b></div>'; }).join('') +
      '<div class="u5cap">' + (AT ? L('Dihitung dari tanggal pinjam sampai hari ini, untuk sisa yang belum dibayar.', 'From loan date to today, for unpaid balance.') : (U.ag === 'pi' ? L('Tidak ada piutang aktif.', 'No active receivables.') : L('Tidak ada utang aktif.', 'No active debts.'))) + '</div></div>';
    /* filter + daftar */
    var F = [['all', L('Semua', 'All')], ['act', L('Aktif', 'Active')], ['pi', L('Piutang', 'Receivable')], ['ut', L('Utang', 'Debt')], ['ov', L('Lewat tempo', 'Overdue')], ['ln', L('Lunas', 'Settled')]], LS = list(P);
    h += '<div class="u5fch">' + F.map(function (f) { return '<button data-u5="f" data-v="' + f[0] + '" class="' + (U.f === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('') + '</div>';
    if (!LS.length) h += '<div class="a5c"><div class="m-empty">' + L('Belum ada pihak untuk pilihan ini.', 'Nobody here.') + '</div></div>';
    else h += '<div class="a5car a5sw u5car" data-a5d="u5cd">' + LS.slice(0, 10).map(pcard).join('') + '</div><div id="u5cd">' + A.dots(Math.min(10, LS.length)) + '</div><div class="a5c a5sec"><h3>' + L('Semua pihak', 'Everyone') + '<b>' + LS.length + '</b></h3>' + LS.map(prow).join('') + '</div>';
    return h + '</div>';
  }

  /* ---------- halaman pihak ---------- */
  var Q = {exp: false, ft: [], dr: {m: 'all', f: '', t: ''}, rs: false, key: ''};
  var DQ = [['m0', L('Bulan ini', 'This month')], ['m1', L('Bulan lalu', 'Last month')], ['m3', L('3 bulan terakhir', 'Last 3 months')], ['y0', L('Tahun ini', 'This year')], ['all', L('Semua tanggal', 'All dates')], ['rg', L('Pilih rentang', 'Custom range')]];
  function drRange() { var d = Q.dr, t = today(), y = +t.substr(0, 4), m = +t.substr(5, 2) - 1, f = function (yy, mm) { var D = new Date(yy, mm, 1); return D.getFullYear() + '-' + p2(D.getMonth() + 1) + '-01'; };
    if (d.m === 'm0') return [f(y, m), f(y, m + 1)]; if (d.m === 'm1') return [f(y, m - 1), f(y, m)]; if (d.m === 'm3') return [f(y, m - 2), f(y, m + 1)]; if (d.m === 'y0') return [y + '-01-01', (y + 1) + '-01-01'];
    if (d.m === 'rg' && d.f && d.t) { var e = new Date(d.t + 'T00:00'); e.setDate(e.getDate() + 1); return [d.f, e.getFullYear() + '-' + p2(e.getMonth() + 1) + '-' + p2(e.getDate())]; } return ['0000', '9999']; }
  function drLabel() { var d = Q.dr; if (d.m !== 'rg') return DQ.filter(function (q) { return q[0] === d.m; })[0][1]; return fd(d.f) + ' – ' + fd(d.t); }
  function cur() { var p = S.page; if (!p || p.name !== 'x42' || p.arg !== 'dpp') return null; var P = model(); return P[p.extra] || {n: p.extra, L: [], tx: [], s: stat({L: []})}; }
  function tkind(x) { var k = C.loanKind(x); return k === 'Piutang' ? 'lend' : k === 'Utang' ? 'bor' : x.SubJenis === 'Terima pelunasan' ? 'rec' : 'rep'; }
  function listHTML(p) {
    var s = p.s, tk = s.act.slice().sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; }), R = drRange();
    var h = '<div class="rk">' + L('PINJAMAN AKTIF · ', 'ACTIVE LOANS · ') + tk.length + '</div>' + (tk.length ? tk.map(function (l) {
      var pc = l.a ? l.paid / l.a * 100 : 0;
      return '<div class="u5tk' + (l.over ? ' od' : '') + '"><div class="t1"><span class="a5tag ' + (l.k === 'pi' ? 'g' : 'v') + '">' + (l.k === 'pi' ? L('PIUTANG', 'RECEIVABLE') : L('UTANG', 'DEBT')) + '</span><b>' + esc(l.note) + '</b>' + (l.due ? '<span class="a5tag ' + (l.over ? 'l' : l.soon ? 'w' : 'a') + '">' + (l.over ? L('LEWAT ', 'OVERDUE ') + dd(l.due, today()) + L(' HARI', 'D') : 'TEMPO ' + fd(l.due).toUpperCase()) + '</span>' : '') + '</div>' +
        '<div class="t2"><div><small>' + L('Sisa', 'Left') + '</small><b>' + rp(l.sisa) + '</b></div><div><small>' + L('dari', 'of') + '</small><span>' + rp(l.a) + ' · ' + fd(l.d) + '</span></div><button data-u5="pay" data-v="' + esc(l.id) + '">' + (l.k === 'pi' ? L('Terima', 'Receive') : L('Bayar', 'Pay')) + '</button></div>' +
        '<div class="u5pg"><i style="width:' + pc + '%"></i></div><div class="u5pgl"><span>' + Math.round(pc) + L('% terbayar', '% paid') + '</span><span>' + l.pays.length + L(' kali bayar', ' payments') + '</span></div></div>';
    }).join('') : '<div class="em">' + L('Tidak ada pinjaman aktif.', 'No active loans.') + '</div>');
    var dn = p.L.filter(function (l) { return l.lunas; }).sort(function (a, b) { return (b.last || b.d) < (a.last || a.d) ? -1 : 1; });
    h += '<div class="rk sp">' + L('PINJAMAN LUNAS · ', 'SETTLED LOANS · ') + dn.length + '</div>' + (dn.length ? dn.map(function (l) {
      return '<div class="u5tk dn"><div class="t1"><span class="a5tag ' + (l.k === 'pi' ? 'g' : 'v') + '">' + (l.k === 'pi' ? L('PIUTANG', 'RECEIVABLE') : L('UTANG', 'DEBT')) + '</span><b>' + esc(l.note) + '</b><span class="a5tag a">LUNAS</span></div><div class="t2"><div><small>' + L('Pinjaman', 'Loan') + '</small><b>' + rp(l.a) + '</b></div><div><small>' + L('Dipinjam', 'Lent') + '</small><span>' + fd(l.d) + (l.last ? ' · ' + L('lunas ', 'settled ') + fd(l.last) : '') + '</span></div></div></div>';
    }).join('') : '<div class="em">' + L('Belum ada pinjaman yang lunas.', 'No settled loans yet.') + '</div>');
    var E = p.tx.filter(function (x) { var t = tkind(x), side = (t === 'lend' || t === 'rec') ? 'pi' : 'ut'; return x.Waktu >= R[0] && x.Waktu < R[1] && (!Q.ft.length || Q.ft.indexOf(side) >= 0); });
    var byId = {}; p.L.forEach(function (l) { byId[l.id] = l; });
    h += '<div class="rk sp">' + L('SEMUA TRANSAKSI · ', 'ALL ENTRIES · ') + E.length + '</div>'; var last = '';
    E.forEach(function (x) {
      var t = tkind(x), d = x.Waktu.substr(0, 10), D = new Date(d + 'T00:00'), l = byId[x.ID] || byId[x.Referensi], sg = (t === 'lend' || t === 'rep') ? -1 : 1, c = t === 'lend' ? 'var(--rc-out)' : t === 'rec' ? 'var(--rc-in)' : t === 'bor' ? 'var(--rc-ut)' : 'var(--rc-trf)';
      if (d !== last) { last = d; h += '<div class="dh"><span>' + DY[D.getDay()] + ', ' + p2(D.getDate()) + ' ' + MS[D.getMonth()].toUpperCase() + (D.getFullYear() !== +today().substr(0, 4) ? ' ' + D.getFullYear() : '') + '</span><span>' + E.filter(function (z) { return z.Waktu.substr(0, 10) === d; }).length + ' trx</span></div>'; }
      var tg = l && l.lunas ? '<span class="a5tag a">LUNAS</span>' : l && l.over && (t === 'lend' || t === 'bor') ? '<span class="a5tag l">' + L('LEWAT', 'OVERDUE') + '</span>' : '';
      h += '<div class="r' + (l && l.lunas ? ' paid' : '') + '" data-act="tx-open" data-id="' + esc(x.ID) + '" style="--c:' + c + '"><i>' + (sg < 0 ? IC.out : IC['in']) + '</i><div><span class="nm">' + esc(x.Catatan || x.Barang || (l && l.note) || LB[t]) + '</span>' + tg + '<small>' + x.Waktu.substr(11, 5) + ' · ' + LB[t] + (x.Dompet ? ' · ' + esc(x.Dompet) : '') + '</small></div><b>' + (sg < 0 ? '−' : '+') + rp(+x.Jumlah) + '</b></div>';
    });
    if (!E.length) h += '<div class="em">' + L('Tidak ada transaksi untuk pilihan ini.', 'No entries for this selection.') + '</div>';
    return h + '<div class="tt"><span>' + L('BERSIH SAAT INI', 'NET NOW') + '</span><b>' + rps(s.net) + '</b></div><div class="bc"></div>';
  }
  function flHTML() { return '<button class="dt" data-u5="dq">' + IC.clock + esc(drLabel()) + IC.dn + '</button><i class="sep"></i>' + [['pi', L('Piutang', 'Receivable'), 'var(--rc-in)'], ['ut', L('Utang', 'Debt'), 'var(--rc-ut)']].map(function (t) { return '<button data-u5="ft" data-v="' + t[0] + '" class="' + (Q.ft.indexOf(t[0]) >= 0 ? 'on' : '') + '" style="--c:' + t[2] + '">' + t[1] + '</button>'; }).join(''); }
  function person(nama) {
    if (Q.key !== nama) Q = {exp: false, ft: [], dr: {m: 'all', f: '', t: ''}, rs: false, key: nama};
    var P = model(), p = P[nama] || {n: nama, L: [], tx: [], s: stat({L: []})}, s = p.s;
    var acts = [[IC.out, L('Beri Pinjaman', 'Lend'), 'lend', 1], [IC['in'], L('Terima Pelunasan', 'Get repaid'), 'rec', s.piS > 0], [IC['in'], L('Terima Pinjaman', 'Borrow'), 'bor', 1], [IC.out, L('Bayar Pinjaman', 'Repay'), 'rep', s.utS > 0]];
    return '<div class="a5 a5a u5p"><div class="a5hero a5ah"><div class="u5card big g-' + gOf(nama) + (s.all ? ' dim0' : '') + '" style="--c:' + kcol(p) + '"><div class="ph"><label class="u5pf">' + av(nama, 1) + '<span class="cam">' + IC.edit + '</span><input type="file" accept="image/*" data-xp="pf" data-v="' + esc(nama) + '" hidden></label><div><b>' + esc(nama) + '</b><small>' + (s.since ? L('sejak ', 'since ') + fd(s.since) + ' ' + s.since.substr(0, 4) : '') + '</small></div>' + chip(s) + '</div>' + nets(s) + prog(s) +
      '<button class="u5rt" data-u5="rs">' + (Q.rs ? L('Tutup ringkasan', 'Hide summary') : L('Lihat ringkasan', 'Show summary')) + '<span class="' + (Q.rs ? 'up' : '') + '">' + IC.dn + '</span></button><div class="u5st' + (Q.rs ? ' on' : '') + '"><div><small>' + L('Total dipinjamkan', 'Total lent') + '</small><b>' + rp(s.everPi) + '</b></div><div><small>' + L('Total dipinjam', 'Total borrowed') + '</small><b>' + rp(s.everUt) + '</b></div><div><small>' + L('Rata-rata lama lunas', 'Avg time to settle') + '</small><b>' + (s.avg != null ? s.avg + L(' hari', ' days') : '–') + '</b></div><div><small>' + L('Tepat waktu', 'On time') + '</small><b>' + (s.ot != null ? s.ot + '%' : '–') + '</b></div></div></div></div>' +
      '<div class="a5acts u5acts" id="a5acts">' + acts.map(function (a) { return '<button data-u5="act" data-v="' + a[2] + '" class="' + (a[3] ? '' : 'dim') + '"><i>' + a[0] + '</i>' + a[1] + '</button>'; }).join('') + '</div>' +
      '<div class="a5sheet" id="a5sheet"><div class="pp"><div class="grab" id="a5grab"><div class="gp"></div><div class="rh">' + L('NOTA UTANG PIUTANG', 'DEBT STATEMENT') + '<b>' + esc(nama) + '</b>' + s.act.length + L(' pinjaman aktif', ' active loans') + '</div><button class="shs" data-u5="share" aria-label="' + L('Bagikan', 'Share') + '">' + IC.share + '</button></div>' +
      (function () { var np = s.act.filter(function (l) { return l.k === 'pi'; }).length, nu = s.act.filter(function (l) { return l.k === 'ut'; }).length; return np > 1 || nu > 1 ? '<div class="u5mm">' + (np > 1 ? '<button data-u5="actm" data-v="rec">' + L('Lunasi beberapa piutang', 'Settle several receivables') + '</button>' : '') + (nu > 1 ? '<button data-u5="actm" data-v="rep">' + L('Lunasi beberapa utang', 'Settle several debts') + '</button>' : '') + '</div>' : ''; })() + '<div class="fl" id="a5fl">' + flHTML() + '</div><div class="ls" id="a5ls">' + listHTML(p) + '</div></div></div></div>';
  }
  function upd() { var p = cur(); if (!p) return; var l = $('#a5ls'), f = $('#a5fl'); if (l) { l.innerHTML = listHTML(p); l.scrollTop = 0; } if (f) f.innerHTML = flHTML(); }
  /* tarik lembar */
  var TC = 0, TE = 0, DG = null, GM = false;
  function lay() { var sh = $('#a5sheet'), ac = $('#a5acts'), cd = $('.u5p .u5card'); if (!sh || !ac || !cd) return; TC = Math.round(ac.getBoundingClientRect().bottom + 14); TE = Math.round(cd.getBoundingClientRect().bottom + 10); if (!DG) sh.style.top = (Q.exp ? TE : TC) + 'px'; bind(sh); }
  function setExp(v) { Q.exp = !!v; DG = null; var sh = $('#a5sheet'); if (sh) { sh.classList.remove('drg'); sh.style.top = (Q.exp ? TE : TC) + 'px'; } }
  function dS(y) { var sh = $('#a5sheet'); DG = {y0: y, t0: parseFloat(sh.style.top) || TC, last: y, v: 0, tm: Date.now(), mv: false}; sh.classList.add('drg'); }
  function dM(y) { var sh = $('#a5sheet'); if (!DG || !sh) return; var dy = y - DG.y0, now = Date.now(); if (Math.abs(dy) > 3) DG.mv = true; DG.v = (y - DG.last) / Math.max(1, now - DG.tm); DG.last = y; DG.tm = now; sh.style.top = Math.min(TC + 30, Math.max(TE, DG.t0 + dy)) + 'px'; }
  function dE() { var sh = $('#a5sheet'); if (!DG || !sh) return; var t = parseFloat(sh.style.top); GM = DG.mv; setExp(DG.v < -0.3 ? true : DG.v > 0.3 ? false : t < (TE + TC) / 2); }
  function bind(sh) {
    if (sh._b) return; sh._b = 1; var g = sh.querySelector('#a5grab'), l = sh.querySelector('#a5ls'); if (!g || !l) return;
    g.addEventListener('pointerdown', function (e) { if (e.target.closest('.shs')) return; try { g.setPointerCapture(e.pointerId); } catch (x) {} dS(e.clientY); });
    g.addEventListener('pointermove', function (e) { if (DG) dM(e.clientY); }); g.addEventListener('pointerup', dE); g.addEventListener('pointercancel', dE);
    g.addEventListener('click', function (e) { if (e.target.closest('.shs')) return; if (GM) { GM = false; return; } setExp(!Q.exp); });
    var ty = null, md = null;
    l.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; md = null; }, {passive: true});
    l.addEventListener('touchmove', function (e) { if (ty == null) return; var y = e.touches[0].clientY, d = y - ty; if (md === null) { if (!Q.exp && d < -6) md = 's'; else if (Q.exp && l.scrollTop <= 0 && d > 6) md = 's'; else if (Math.abs(d) > 6) md = 'l'; if (md === 's') dS(ty); } if (md === 's') { e.preventDefault(); dM(y); } }, {passive: false});
    l.addEventListener('touchend', function () { if (md === 's') dE(); ty = null; md = null; });
    l.addEventListener('wheel', function (e) { if (!Q.exp && e.deltaY > 0) { e.preventDefault(); setExp(true); } else if (Q.exp && l.scrollTop <= 0 && e.deltaY < 0) { e.preventDefault(); setExp(false); } }, {passive: false});
  }
  window.addEventListener('resize', function () { if (cur()) lay(); });

  /* ---------- bagikan: pengingat WA / Nota PNG ---------- */
  function shareHTML(p) {
    var s = p.s;
    return '<h3>' + L('Bagikan', 'Share') + '</h3><div class="m-sub">' + esc(p.n) + ' · ' + s.act.length + L(' pinjaman aktif', ' active loans') + '</div><div class="u5shl">' +
      '<button data-u5="remind" class="' + (s.piS ? '' : 'dim') + '"><i style="background:#25a35a">' + IC.share + '</i><span><b>' + L('Kirim pengingat', 'Send reminder') + '</b><small>' + (s.piS ? L('Teks tagihan piutang + nota, lewat WhatsApp', 'Reminder text + statement via WhatsApp') : L('Tidak ada piutang aktif untuk ditagih', 'Nothing to collect')) + '</small></span></button>' +
      '<button data-u5="png"><i style="background:var(--wal1)">' + IC.share + '</i><span><b>Nota PNG</b><small>' + L('Gambar nota pinjaman aktif & riwayat', 'Statement image') + '</small></span></button></div>' + Z.foot('<span></span>', '<button class="x-b2" data-u5="close">' + L('Tutup', 'Close') + '</button>');
  }
  function remindText(p) {
    var pi = p.s.act.filter(function (l) { return l.k === 'pi'; });
    return L('Halo ', 'Hi ') + p.n + L(', mau mengingatkan ya 🙏\n', ', a friendly reminder 🙏\n') + pi.map(function (l) { return '• ' + l.note + ' (' + fd(l.d) + '): ' + L('sisa ', 'left ') + 'Rp ' + C.fmtNum(l.sisa) + (l.due ? L(', jatuh tempo ', ', due ') + fd(l.due) : ''); }).join('\n') + '\nTotal: Rp ' + C.fmtNum(p.s.piS) + L('.\nTerima kasih!', '.\nThank you!');
  }
  function remindHTML(p) { return '<h3>' + L('Ingatkan ', 'Remind ') + esc(p.n) + '</h3><div class="m-sub">' + L('Teks bisa diubah. Nota PNG ikut dilampirkan bila HP mendukung.', 'Edit the text. The statement image is attached when supported.') + '</div><textarea class="u5msg" id="u5msg" rows="8">' + esc(remindText(p)) + '</textarea><label class="u5ck"><input type="checkbox" id="u5att" checked> ' + L('Lampirkan nota PNG', 'Attach statement PNG') + '</label>' + Z.foot('<button class="x-b2" data-u5="share">' + L('Kembali', 'Back') + '</button>', '<button class="x-b1 u5wa" data-u5="send">' + L('Bagikan', 'Share') + '</button>'); }
  function send(p) {
    var t = ($('#u5msg') || {}).value || remindText(p), att = ($('#u5att') || {}).checked, N = X.nota;
    var wa = function () { window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); };
    var go = function (file) { var d = {text: t}; if (file) d.files = [file]; if (navigator.share && (!file || (navigator.canShare && navigator.canShare(d)))) navigator.share(d).catch(function (er) { if (er && er.name !== 'AbortError') wa(); }); else if (navigator.share && file) navigator.share({text: t}).catch(function () {}); else wa(); };
    if (!att || !N || !N.render || !N.dpSpec) { go(null); return; }
    (N.fonts ? N.fonts() : Promise.resolve()).then(function () { var cv = N.render(N.dpSpec(p.n)); cv.toBlob(function (b) { var f = null; try { f = b ? new File([b], 'Nota ' + p.n.replace(/[^A-Za-z0-9 ._-]/g, '') + '.png', {type: 'image/png'}) : null; } catch (e) {} go(f); }, 'image/png'); });
  }
  function dqHTML() { var d = Q.dr, t = today(); return '<h3>' + L('Rentang tanggal', 'Date range') + '</h3><div class="m-sub">' + L('Pilih cepat, atau tentukan tanggal sendiri.', 'Quick pick, or set your own dates.') + '</div><div class="a5dq">' + DQ.map(function (q) { return '<button data-u5="dqs" data-v="' + q[0] + '" class="' + (d.m === q[0] ? 'on' : '') + '">' + q[1] + '</button>'; }).join('') + '</div><div class="a5dr"><label>' + L('Dari', 'From') + '<input type="date" id="u5df" value="' + esc(d.f || t.substr(0, 8) + '01') + '"></label><label>' + L('Sampai', 'To') + '<input type="date" id="u5dt" value="' + esc(d.t || t) + '"></label></div>' + Z.foot('<button class="x-b2" data-u5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-u5="dqok">' + L('Terapkan', 'Apply') + '</button>'); }
  function form(init) { var go = function () { if (X.m5c) X.m5c.open(init); else X.openForm(init); }; if ($('#m-ovl .m-sheet.x-sh')) Z.close(go); else go(); }

  /* ---------- sheet Tampilan kartu pihak ---------- */
  var K = null;
  function ksHTML() {
    var P = model(), p = P[K.n] || {n: K.n, L: [], tx: [], s: stat({L: []})}, G = [['polos', L('Polos', 'Plain'), L('Nama, ringkasan, progres', 'Name, summary, progress')], ['nama', L('Kartu nama', 'Name card'), L('Foto besar, sisa utama', 'Big photo, main balance')], ['id', L('Kartu ID', 'ID card'), L('Foto kotak, baris piutang/utang', 'Square photo, receivable/debt row')]];
    var col = K.col === 'auto' ? (p.s.all ? '#6b7280' : (p.s.utS > p.s.piS ? '#b5452f' : '#2f7a58')) : K.col;
    var pv = pcardH(p, K.g, 'data-ks="pv"').replace('style="--c:' + kcol(p) + '"', 'style="--c:' + col + '"');
    return '<h3>' + L('Tampilan kartu', 'Card appearance') + '</h3><div class="m-sub">' + esc(K.n) + ' · ' + L('Pihak', 'Party') + '</div><div class="u5pv">' + pv.replace(/<span class="u5av( big)?" style="--c:[^"]*">.*?<\/span>/, '<span class="u5av$1" style="--c:' + col + '">' + (K.img ? '<img src="' + esc(K.img) + '" alt="">' : ini(K.n)) + '</span>') + '</div>' +
      '<div class="x-fld"><label>' + L('Foto', 'Photo') + '</label><div class="u5kp"><span class="u5av big" style="--c:' + col + '">' + (K.img ? '<img src="' + esc(K.img) + '" alt="">' : ini(K.n)) + '</span><label class="x-b2"><input type="file" accept="image/*" data-u5k="up" hidden>' + (K.img ? L('Ganti foto', 'Change photo') : L('Unggah foto', 'Upload photo')) + '</label>' + (K.img ? '<button class="x-b2" data-u5="kx">' + L('Hapus', 'Remove') + '</button>' : '') + '</div></div>' +
      '<div class="x-fld"><label>' + L('Gaya', 'Style') + '</label><div class="u5kg">' + G.map(function (g) { return '<button class="' + (K.g === g[0] ? 'on' : '') + '" data-u5="kg" data-v="' + g[0] + '"><b>' + g[1] + '</b><small>' + g[2] + '</small></button>'; }).join('') + '</div></div>' +
      '<div class="x-fld"><label>' + L('Warna kartu', 'Card color') + '</label><div class="sw41b"><button class="u5auto ' + (K.col === 'auto' ? 'on' : '') + '" data-u5="kc" data-v="auto">' + L('Otomatis', 'Auto') + '</button>' + KC.map(function (c) { return '<button data-u5="kc" data-v="' + c + '" class="' + (K.col === c ? 'on' : '') + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('') + '</div><div class="u5cap">' + L('Otomatis: hijau untuk piutang, merah untuk utang, abu-abu jika lunas.', 'Auto: green for receivables, red for debts, grey when settled.') + '</div></div>' +
      Z.foot('<button class="x-b2" data-u5="close">' + L('Batal', 'Cancel') + '</button>', '<button class="x-b1" data-u5="kok">' + IC.check + L('Simpan', 'Save') + '</button>');
  }
  function ksOpen(n) { var r = prec(n); K = {n: n, img: r && r.img || '', col: r && r.col || 'auto', g: r && r.gaya || 'polos'}; Z.sheet('u5k', ksHTML(), {cls: 'cf41'}); }
  function ksSave() {
    var r = prec(K.n), data = Object.assign({}, r || {}, {jenis: 'pihak', nama: K.n}); delete data.id; delete data._oleh; delete data.img; delete data.col; delete data.gaya;
    if (K.img) data.img = K.img; if (K.col !== 'auto') data.col = K.col; if (K.g !== 'polos') data.gaya = K.g;
    var has = data.img || data.col || data.gaya, pr = has ? X.rc.save('tampilan', data, r ? r.id : undefined) : (r ? X.rc.remove(r.id) : Promise.resolve());
    Z.close(function () { X.render(); X.toast(L('Tampilan kartu disimpan', 'Card appearance saved')); }); pr.catch(function () {});
  }
  document.addEventListener('change', function (e) { var t = e.target; if (t && t.matches && t.matches('[data-u5k="up"]') && t.files && t.files[0] && K) Z.squareImg(t.files[0], 160).then(function (img) { K.img = img; Z.resheet(ksHTML()); }); });

  /* ---------- aksi ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-u5]'); if (!b) return;
    if (b.tagName === 'LABEL') return; e.stopPropagation();
    var a = b.getAttribute('data-u5'), v = b.getAttribute('data-v'), p = cur();
    if (a === 'p') { person0(v); return; }
    if (a === 'f') { U.f = (U.f === v && b.closest('.u5two')) ? 'all' : v; X.render(); return; }
    if (a === 'ag') { U.ag = v; X.render(); return; }
    if (a === 'ks') { var pn = S.page && S.page.extra; if (pn) ksOpen(pn); return; }
    if (a === 'kg' && K) { K.g = v; Z.resheet(ksHTML()); return; }
    if (a === 'kc' && K) { K.col = v; Z.resheet(ksHTML()); return; }
    if (a === 'kx' && K) { K.img = ''; Z.resheet(ksHTML()); return; }
    if (a === 'kok' && K) { ksSave(); return; }
    if (a === 'rs') { Q.rs = !Q.rs; var c = b.nextElementSibling; if (c) c.classList.toggle('on', Q.rs); var sp = b.querySelector('span'); if (sp) sp.classList.toggle('up', Q.rs); b.firstChild.textContent = Q.rs ? L('Tutup ringkasan', 'Hide summary') : L('Lihat ringkasan', 'Show summary'); setTimeout(function () { lay(); if (X.v50 && X.v50.sync) X.v50.sync(); }, 30); return; }
    if (!p) { if (a === 'close') Z.close(); if (a === 'dqs' || a === 'dqok') {} }
    if (a === 'act' && p) {
      if (b.classList.contains('dim')) { X.toast ? X.toast(v === 'rec' ? L('Tidak ada piutang aktif dengan ', 'No active receivable from ') + p.n : L('Tidak ada utang aktif ke ', 'No active debt to ') + p.n) : 0; return; }
      var sj = {lend: 'Beri pinjaman', rec: 'Terima pelunasan', bor: 'Pinjam', rep: 'Bayar utang'}[v], ini0 = {jenis: 'Utang/Piutang', subJenis: sj, pihak: p.n, side: (v === 'lend' || v === 'rec') ? 'pi' : 'ut'};
      if (v === 'rec' || v === 'rep') { var l0 = p.s.act.filter(function (l) { return l.k === (v === 'rec' ? 'pi' : 'ut'); }).sort(function (x, y) { return (x.due || '9') < (y.due || '9') ? -1 : 1; })[0]; if (l0) ini0.referensi = l0.id; }
      form(ini0); return;
    }
    if (a === 'actm' && p) { form({jenis: 'Utang/Piutang', subJenis: v === 'rec' ? 'Terima pelunasan' : 'Bayar utang', pihak: p.n, side: v === 'rec' ? 'pi' : 'ut', mm: 1}); return; }
    if (a === 'pay' && p) { var l1 = p.L.filter(function (l) { return l.id === v; })[0]; if (l1) form({jenis: 'Utang/Piutang', subJenis: l1.k === 'pi' ? 'Terima pelunasan' : 'Bayar utang', pihak: p.n, referensi: l1.id, side: l1.k}); return; }
    if (a === 'ft') { var i = Q.ft.indexOf(v); if (i >= 0) Q.ft.splice(i, 1); else Q.ft.push(v); upd(); return; }
    if (a === 'dq') { Z.sheet('u5q', dqHTML()); return; }
    if (a === 'dqs') { Q.dr.m = v; Z.resheet(dqHTML()); return; }
    if (a === 'dqok') { var df = $('#u5df'), dt = $('#u5dt'); if (Q.dr.m === 'rg' && df && dt) { var f0 = df.value, t0 = dt.value; if (f0 && t0 && f0 > t0) { var z = f0; f0 = t0; t0 = z; } Q.dr.f = f0; Q.dr.t = t0; } Z.close(); upd(); return; }
    if (a === 'close') { Z.close(); return; }
    if (a === 'share' && p) { if ($('#m-ovl .m-sheet.x-sh')) Z.resheet(shareHTML(p)); else Z.sheet('u5s', shareHTML(p)); return; }
    if (a === 'remind' && p) { if (b.classList.contains('dim')) return; Z.resheet(remindHTML(p)); return; }
    if (a === 'png' && p) { Z.close(function () { if (X.nota) X.nota.shareDP(p.n); }); return; }
    if (a === 'send' && p) { send(p); return; }
  }, true);
  document.addEventListener('change', function (e) { var t = e.target; if (t && (t.id === 'u5df' || t.id === 'u5dt')) { Q.dr.m = 'rg'; [].forEach.call(document.querySelectorAll('.a5dq [data-u5="dqs"]'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === 'rg'); }); } });
  function person0(n) { if (S.page && S.page.name === 'x42' && S.page.arg === 'dpp' && S.page.extra === n) { X.render(); return; } Z.go('dpp', n); }

  /* ---------- sambungan: ganti halaman 'dp' & 'dpp' di HP ---------- */
  function mob() { return !!(X.m4.on && X.m4.on()); }
  var oldDp = Z.PG.dp, oldDpp = Z.PG.dpp;
  Z.page('dp', {title: function () { return L('Utang Piutang', 'Debts & Loans'); }, right: function () { return ''; }, render: function (p) { if (!mob() && oldDp) return oldDp.render(p); MK.k = ''; return main(); }});
  Z.page('dpp', {title: function (p) { return p.extra || ''; }, right: function () { return '<button class="m-ib" data-m="eye" aria-label="' + L('Sembunyikan nominal', 'Hide amounts') + '">' + (A.hid() ? IC.eyeoff : IC.eye) + '</button><button class="m-ib" data-u5="ks" aria-label="' + L('Tampilan kartu', 'Card appearance') + '">' + IC.edit + '</button>'; }, render: function (p) { if (!mob() && oldDpp) return oldDpp.render(p); MK.k = ''; return person(p.extra || ''); }});
  X.x42.person = person0;
  var oa = X.m4.after; X.m4.after = function () { var r = oa.apply(this, arguments); try { if (cur()) { lay(); requestAnimationFrame(lay); setTimeout(lay, 150); } } catch (e) {} return r; };
  function goF(f) { U.f = f || 'all'; if (S.page && S.page.name === 'x42' && S.page.arg === 'dp') { X.render(); return; } Z.go('dp'); }
  X.u5 = {go: goF, party: function (n) { person0(n); }, has: function (n) { return !!model()[n]; }, model: model, state: function () { return U; }, pstate: function () { return Q; }, setExp: setExp, remindText: remindText};
})();
