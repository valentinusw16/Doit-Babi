if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['ev6'] = '6.1.4';
/* Do it v6.1.4 - Laporan event: 5 bab bernomor di app dan PDF A4. Keduanya membaca model(e) yang sama. */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.e5 || !X.e5pdf || !X.x42 || !X.g4) return;
  var Z = X.x42, C = X.C, S = X.S, E5 = X.e5.g4, esc = X.e || function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function hide() { return !!(X.m4 && X.m4.state && X.m4.state.hide); }
  function rpf(n) { return 'Rp\u00A0' + C.fmtNum(Math.round(Math.abs(n))); }
  function rp(n) { return hide() ? 'Rp\u00A0••••••' : rpf(n); }
  function fds(s) { if (!s) return ''; var p = s.split('-'); return +p[2] + ' ' + MS[+p[1] - 1] + ' ' + p[0]; }
  function sum(a, f) { return a.reduce(function (s, x) { return s + (f ? f(x) : x); }, 0); }
  function up(n, k) { return Math.ceil(n / k) * k; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1]; }

  /* ---------- tautan dokumen (disimpan seperti foto sampul: jenis tampilan) ---------- */
  function linksOf(id) { try { return (X.rc.list('tampilan') || []).filter(function (r) { return r.jenis === 'evlink' && r.ev === id && safeUrl(r.url); }); } catch (x) { return []; } }
  function safeUrl(u) { u = String(u || '').trim(); if (!u || /\s/.test(u)) return ''; if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u; try { var p = new URL(u); return (p.protocol === 'https:' || p.protocol === 'http:') && p.hostname.indexOf('.') > 0 ? p.href : ''; } catch (x) { return ''; } }
  var SV = [[/(^|\.)drive\.google\.com$/, 'Google Drive'], [/^docs\.google\.com$/, 'Google Docs'], [/^photos\.(google\.com|app\.goo\.gl)$/, 'Google Photos'], [/(^|\.)icloud\.com$/, 'iCloud'], [/(^|\.)(onedrive\.live\.com|sharepoint\.com|1drv\.ms)$/, 'OneDrive'], [/(^|\.)dropbox\.com$/, 'Dropbox'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube']];
  function svc(u) { var h = ''; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch (x) {} var f = SV.filter(function (q) { return q[0].test(h); })[0]; return f ? f[1] : h; }
  function driveId(u) { var m = /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]{10,})/.exec(u); return m ? m[1] : ''; }

  /* ---------- satu model untuk layar dan PDF ---------- */
  function model(e) {
    var d = X.e5.pdfData(e), tx = X.e5.txs(e), T = d.T, U = sum(tx, function (x) { return +x.Jumlah || 0; }), pos = d.posl || [], users = E5.users();
    var m = {id: e.id, e: e, d: d, nama: e.nama, range: d.range, lok: e.lokasi || '', n: d.n, T: T, U: U, sisa: T - U, pct: T ? U / T : 0, cov: d.cov, ph: d.ph, batal: d.batal, empty: !tx.length};
    var mt = function (x) { return {id: x.ID, d: x.Waktu.substr(0, 10), t: x.Waktu.substr(11, 5), n: x.Barang || x.Toko || x.SubKategori || '-', kat: x.Kategori || '', toko: x.Toko || '', who: x.PemilikDompet || x.DicatatOleh || e.own, amt: +x.Jumlah || 0, off: x._ep === '_', ag: x._ag || '', noag: !x._ag, pos: ((e.pos || []).filter(function (q) { return q.id === x._ep; })[0] || {}).n || ''}; };
    m.tx = tx.map(mt).sort(function (a, b) { return a.d + a.t < b.d + b.t ? -1 : 1; });
    m.off = m.tx.filter(function (x) { return x.off; }); m.offAmt = sum(m.off, function (x) { return x.amt; });
    m.cats = d.cats.filter(function (c) { return !c.off; }).map(function (c) { return {n: c.g, plan: c.plan, act: c.act}; }).sort(function (a, b) { return Math.max(0, b.act - b.plan) - Math.max(0, a.act - a.plan) || b.act - a.act; });
    if (m.offAmt) m.cats.push({n: 'Di luar rencana', plan: 0, act: m.offAmt, off: 1});
    m.mx = Math.max.apply(null, [1].concat(m.cats.map(function (c) { return Math.max(c.plan, c.act); })));
    m.over = pos.filter(function (p) { return p.act > p.plan; }).sort(function (a, b) { return (b.act - b.plan) - (a.act - a.plan); });
    var done = m.ph === 'close' || m.ph === 'final'; m.done = done;
    m.under = done ? pos.filter(function (p) { return p.plan && p.act < p.plan * .8; }).sort(function (a, b) { return (b.plan - b.act) - (a.plan - a.act); }) : [];
    /* semua yang membayar ikut, walau tidak terdaftar sebagai peserta */
    var by = {}; m.tx.forEach(function (x) { by[x.who] = by[x.who] || {n: x.who, a: 0, c: 0}; by[x.who].a += x.amt; by[x.who].c++; });
    if (e.shared) users.forEach(function (u) { by[u] = by[u] || {n: u, a: 0, c: 0}; });
    m.pay = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.a - a.a; }); m.pay.forEach(function (p) { p.p = U ? p.a / U : 0; });
    m.bal = null; if (e.shared && users.length === 2 && U && (!e.src || e.src === '_bulanan') && m.pay.length === 2) { var df = Math.round((m.pay[0].a - m.pay[1].a) / 2); m.bal = df > 1000 ? {from: m.pay[1].n, to: m.pay[0].n, a: df} : {a: 0}; }
    m.guest = (e.who || []).concat(e.tamu || []).filter(function (w, i, a) { return users.indexOf(w) < 0 && a.indexOf(w) === i; });
    /* cerita per hari */
    m.before = m.tx.filter(function (x) { return x.d < e.mulai; }); m.after = m.tx.filter(function (x) { return x.d > (e.selesai || e.mulai); });
    m.days = d.days.map(function (dy) {
      var ids = {}; dy.rows.forEach(function (r) { if (r.id) ids[r.id] = 1; });
      var it = dy.rows.map(function (r) { var on = sum(m.tx.filter(function (x) { return r.id && x.ag === r.id && x.d === dy.d; }), function (x) { return x.amt; }), el = r.id ? sum(m.tx.filter(function (x) { return x.ag === r.id && x.d !== dy.d; }), function (x) { return x.amt; }) : 0; return {k: 'ag', id: r.id, t: r.t || '', n: r.n, l: r.l || '', a: on, el: el, plan: r.plan, r: r.rv ? r.rv.r || 0 : 0, c: r.rv ? r.rv.c || '' : '', tt: 0}; });
      m.tx.forEach(function (x) { if (x.d === dy.d && !ids[x.ag]) { var rv = (e.xr || {})[x.d + 'T' + x.t + '|' + x.amt] || {}; it.push({k: 'tx', id: x.id, key: x.d + 'T' + x.t + '|' + x.amt, t: x.t, n: x.n, l: x.toko, a: x.amt, off: 1, r: rv.r || 0, c: rv.c || ''}); } });
      it.sort(function (a, b) { return (a.t || '99') < (b.t || '99') ? -1 : 1; });
      return {k: dy.k, d: dy.d, label: dy.label, it: it, note: dy.note, rec: sum(m.tx.filter(function (x) { return x.d === dy.d; }), function (x) { return x.amt; })};
    });
    m.rv = d.rv || {r: 0, c: '', n: 0}; m.fo = d.fo || [];
    /* saran berikutnya */
    m.next = done && U ? {tot: up(U * 1.05, 50000), up: m.over.map(function (p) { return {n: p.n, from: p.plan, to: up(p.act * 1.05, 50000)}; }),
      dn: m.under.map(function (p) { var ex = sum(m.off.filter(function (x) { return x.kat && x.kat === p.g; }), function (x) { return x.amt; }), t = up((p.act + ex) * 1.1, 50000); return {n: p.n, from: p.plan, to: t}; }).filter(function (p) { return p.to > 0 && p.to < p.from * .9; }), add: m.off.slice().sort(function (a, b) { return b.amt - a.amt; }).slice(0, 4).map(function (x) { return x.n; })} : null;
    m.ppl = (e.who || []).concat(e.tamu || []).filter(function (w, i, a) { return w && a.indexOf(w) === i; });
    if (!m.ppl.length) m.ppl = m.pay.filter(function (p) { return p.a; }).map(function (p) { return p.n; });
    m.unused = done && U ? pos.filter(function (p) { return p.plan > 0 && !p.act; }) : [];
    m.links = linksOf(e.id);
    m.fin = e.fin || null; m.draft = !e.fin && !!e.fp; m.wait = m.draft ? X.e5.g4.partner(e.own) : ''; m.sg = e.fin ? [{n: e.fin.oleh, t: e.fin.tgl}].concat(e.fin.ok2 ? [{n: e.fin.ok2.oleh, t: e.fin.ok2.tgl}] : []) : e.fp ? [{n: e.fp.oleh, t: e.fp.tgl}] : [];
    return m;
  }
  /* satu kalimat kesimpulan. R = pemformat rupiah (tersamar di layar, penuh di PDF) */
  function verdict(m, R) {
    if (m.batal) return 'Event ini dibatalkan. Pengeluaran yang sudah terjadi tetap tercatat di sini.';
    if (m.empty) return 'Belum ada pengeluaran. Laporan terisi sendiri saat kamu mencatat dan memilih event ini.';
    var s, o = m.over[0], u = m.under[0]; if (!m.T) return 'Pagu tidak diisi, jadi hasilnya hanya jumlah pengeluaran.';
    var big = o && (o.act - o.plan) >= m.offAmt ? o.n + ' lewat ' + R(o.act - o.plan) : m.offAmt ? 'pengeluaran di luar rencana mencapai ' + R(m.offAmt) : '';
    if (m.ph === 'run') { s = m.d.proj > m.T ? 'Dengan laju sekarang, totalnya bisa sampai ' + R(m.d.proj) + ', lewat pagu ' + R(m.d.proj - m.T) + '.' : 'Lajunya masih aman sampai event selesai.'; return s; }
    if (m.sisa >= 0) return 'Pagunya cukup.' + (big ? ' ' + big.charAt(0).toUpperCase() + big.slice(1) + (u ? ', tetapi tertutup oleh ' + u.n + ' yang tidak habis' : ', tetapi masih tertutup pagu yang ada') + '.' : ' Semua pos sesuai rencana.');
    return 'Pagunya kurang.' + (big ? ' Penyebab terbesar: ' + big + '.' : '');
  }
  function signed(e) { return !!(e && !e.batal && (e.fin || e.fp)); }
  function stat(m) { return m.fin ? 'Disahkan' : 'DRAF'; }
  var NOPE = 'Laporan tersedia setelah ditandatangani.';

  /* ---------- halaman ---------- */
  var ED = '', FX = '', RO = '', IC = {
    ln: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1"/></svg>', pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.500l4 4"/></svg>',
    sh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/></svg>', st: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/></svg>', cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg>'};
  function stars(r) { var h = '', i; for (i = 1; i <= 5; i++) h += '<i class="' + (i <= Math.round(r) ? 'on' : '') + '">' + IC.st + '</i>'; return '<span class="ev6-st" role="img" aria-label="' + r + ' dari 5 bintang">' + h + '</span>'; }
  function av(n, i) { var u = ''; try { u = X.foto && X.foto.avImg ? X.foto.avImg(n) : ''; } catch (x) {} return '<span class="ev6-av p' + i + '" aria-hidden="true">' + (u ? '<img src="' + esc(u) + '" alt="">' : esc(String(n).substr(0, 2))) + '</span>'; }
  function sigOf(n) { try { var r = (X.rc.list('tampilan') || []).filter(function (x) { return x.jenis === 'ttd' && x.nama === n && x.img; })[0]; return r ? r.img : ''; } catch (x) { return ''; } }
  function sec(t, b, r) { return '<section class="ev6-s"><header><h2>' + t + '</h2>' + (r ? '<span>' + r + '</span>' : '') + '</header>' + b + '</section>'; }
  function catRow(c, m) {
    var ov = !c.off && c.act > c.plan, w = c.act / m.mx * 100, pw = c.plan / m.mx * 100;
    return '<div class="ev6-k"><div class="ev6-l"><b>' + esc(c.n) + '</b><b>' + rp(c.act) + '</b></div><div class="ev6-b" aria-hidden="true"><i style="width:' + Math.min(w, c.off ? w : pw).toFixed(1) + '%"' + (c.off ? ' class="of"' : '') + '></i>' + (ov ? '<i class="ov" style="left:' + pw.toFixed(1) + '%;width:' + (w - pw).toFixed(1) + '%"></i>' : '') + (c.plan ? '<u style="left:' + pw.toFixed(1) + '%"></u>' : '') + '</div>' +
      '<small' + (ov ? ' class="bad"' : '') + '>' + (c.off ? 'tanpa pagu' : ov ? 'lewat ' + rp(c.act - c.plan) + ' dari pagu ' + rp(c.plan) : c.act === c.plan ? 'pas dengan pagu' : 'sisa ' + rp(c.plan - c.act) + ' dari ' + rp(c.plan)) + '</small></div>';
  }
  var CH = ['Ringkasan', 'Anggaran dan Realisasi', 'Perjalanan per Hari', 'Kesan dan Dokumentasi', 'Pengesahan'];
  function chap(n, b) { return '<section class="ev6-s" id="ev6-b' + n + '" tabindex="-1" aria-labelledby="ev6-h' + n + '"><header><b aria-hidden="true">' + n + '</b><h2 id="ev6-h' + n + '"><span class="ev6-sr">Bab ' + n + ', </span>' + CH[n - 1] + '</h2></header>' + b + '</section>'; }
  function part(no, t, b) { return '<div class="ev6-pt"><h3><b>' + no + '</b>' + t + '</h3>' + b + '</div>'; }
  function card(b, c) { return '<div class="ev6-c' + (c ? ' ' + c : '') + '">' + b + '</div>'; }
  function none(t) { return '<p class="ev6-em">' + t + '</p>'; }
  function nothing(m) { return m.done && !m.empty ? 'Semua sesuai rencana.' : m.empty ? 'Belum ada pengeluaran untuk dibandingkan.' : 'Sejauh ini sesuai rencana.'; }
  function nextNone(m) { return m.batal ? 'Tidak ada saran untuk event yang dibatalkan.' : 'Saran muncul setelah event selesai dan ada pengeluaran.'; }
  function page(id) {
    var e = E5.get(id); if (!e) return '<div class="ev6"><p class="ev6-em">Event tidak ditemukan.</p></div>'; if (!signed(e)) return '<div class="ev6"><p class="ev6-em">' + NOPE + '</p></div>'; var m = model(e), h = '<div class="ev6">';
    if (m.draft) h += '<p class="ev6-draf" role="status"><b>DRAF</b><span>Menunggu tanda tangan ' + esc(m.wait) + '</span></p>';
    h += '<div class="ev6-h' + (m.cov ? ' ph' : '') + '">' + (m.cov ? '<img src="' + esc(m.cov) + '" alt="">' : '') + '<div class="ev6-h1"><span class="ev6-tag">' + stat(m) + '</span></div>' +
      '<div class="ev6-h2"><h1>' + esc(m.nama) + '</h1><p>' + esc(m.range) + (m.lok ? ', ' + esc(m.lok) : '') + '</p>' + (m.ppl.length ? '<p>Peserta: ' + esc(list(m.ppl)) + '</p>' : '') + '</div></div>';
    h += '<button class="ev6-p" data-ev6="share" data-v="' + esc(id) + '">' + IC.sh + '<span>Bagikan PDF</span></button>';
    h += '<nav class="ev6-toc" aria-label="Daftar isi"><ol>' + CH.map(function (t, i) { return '<li><button data-ev6="toc" data-v="' + (i + 1) + '"><b aria-hidden="true">' + (i + 1) + '</b><span>' + t + '</span></button></li>'; }).join('') + '</ol></nav>';

    /* 1 */
    var fig = function (l, v, bad) { return '<div class="ev6-fg"><span>' + l + '</span><b' + (bad ? ' class="bad"' : '') + '>' + v + '</b></div>'; };
    h += chap(1, card(fig('Pagu', m.T ? rp(m.T) : 'Tidak diisi') + fig('Terpakai', rp(m.U)) + (m.T ? fig(m.sisa >= 0 ? 'Sisa' : 'Lewat', rp(m.sisa), m.sisa < 0) + '<span class="ev6-hb" aria-hidden="true"><i style="width:' + Math.min(100, m.pct * 100).toFixed(1) + '%"' + (m.sisa < 0 ? ' class="bad"' : '') + '></i></span><small class="ev6-pc">' + Math.round(m.pct * 100) + '% dari pagu terpakai</small>' : '') + '<p class="ev6-v">' + esc(m.empty && !m.batal ? 'Belum ada pengeluaran tercatat.' : verdict(m, rp)) + '</p>'));

    /* 2 */
    var cats = (!m.T ? none('Event ini dibuat tanpa pagu.') : '') + (m.cats.length ? m.cats.map(function (c) { return catRow(c, m); }).join('') + '<div class="ev6-tot"><span>Total</span><b>' + rp(m.U) + (m.T ? ' <small>dari ' + rp(m.T) + '</small>' : '') + '</b></div>' + (m.T ? '<p class="ev6-lg"><i aria-hidden="true"></i>garis tegak menandai pagu</p>' : '') : none('Belum ada kategori.'));
    var row = function (a, b, c, bad) { return '<div class="ev6-r"><span><b>' + esc(a) + '</b><small>' + b + '</small></span><b' + (bad ? ' class="bad"' : '') + '>' + c + '</b></div>'; };
    var mis = '';
    if (m.over.length) mis += '<h4>Lewat pagu</h4>' + m.over.map(function (p) { return row(p.n, rp(p.act) + ' dari pagu ' + rp(p.plan), '+' + rp(p.act - p.plan), 1); }).join('');
    if (m.off.length) mis += '<h4>Tidak direncanakan</h4>' + m.off.map(function (x) { return row(x.n, esc(E5.fd(x.d)) + ', dibayar ' + esc(x.who), rp(x.amt)); }).join('');
    if (m.unused.length) mis += '<h4>Direncanakan, tidak terpakai</h4>' + m.unused.map(function (p) { return row(p.n, 'pagu ' + rp(p.plan), rp(0)); }).join('');
    var pay = m.U ? '<div class="ev6-sp" aria-hidden="true">' + m.pay.map(function (p, i) { return p.a ? '<i class="p' + i + '" style="flex:' + p.a + '"></i>' : ''; }).join('') + '</div>' + m.pay.map(function (p, i) { return '<div class="ev6-pp">' + av(p.n, i) + '<span><b>' + esc(p.n) + '</b><small>' + p.c + ' transaksi, ' + Math.round(p.p * 100) + '%</small></span><b>' + rp(p.a) + '</b></div>'; }).join('') +
      (m.bal ? '<p class="ev6-bl">' + (m.bal.a ? 'Kalau dibagi dua, ' + esc(m.bal.from) + ' mengganti <b>' + rp(m.bal.a) + '</b> ke ' + esc(m.bal.to) + '.' : 'Pembayaran kalian sudah seimbang.') + '</p>' : '') : none('Belum ada pembayaran.');
    var nx = m.next ? '<div class="ev6-nx"><small>Total pagu yang disarankan</small><strong>' + rp(m.next.tot) + '</strong><small>pengeluaran nyata ditambah 5%</small></div>' + m.next.up.map(function (p) { return row(p.n, 'naikkan dari ' + rp(p.from), rp(p.to)); }).join('') + m.next.dn.map(function (p) { return row(p.n, 'bisa dikurangi dari ' + rp(p.from), rp(p.to)); }).join('') + (m.next.add.length ? '<p class="ev6-gs">Beri pos sendiri untuk ' + esc(list(m.next.add)) + '.</p>' : '') : none(nextNone(m));
    h += chap(2, part('2.1', 'Per Kategori', card(cats)) + part('2.2', 'Penyimpangan', card(mis || none(nothing(m)), 'ev6-rs')) + part('2.3', 'Pembayaran', card(pay)) + part('2.4', 'Saran Pagu Berikutnya', card(nx)));

    /* 3 */
    var small = function (t, L) { return L.length ? '<div class="ev6-c ev6-d"><div class="ev6-dh"><b>' + t + '</b><span>' + rp(sum(L, function (x) { return x.amt; })) + '</span></div>' + L.map(function (x) { return '<div class="ev6-i"><em>' + esc(E5.fd(x.d)) + '</em><span><b>' + esc(x.n) + '</b>' + (x.toko ? '<small>' + esc(x.toko) + '</small>' : '') + '</span><b>' + rp(x.amt) + '</b></div>'; }).join('') + '</div>' : ''; };
    var story = small('Sebelum berangkat', m.before) + m.days.map(function (dy) {
      return '<div class="ev6-c ev6-d"><div class="ev6-dh"><b>Hari ' + dy.k + ', ' + esc(dy.label) + '</b><span>' + (dy.rec ? rp(dy.rec) : '') + '</span></div>' + (dy.it.length ? dy.it.map(function (r) {
        var b = '<em>' + esc(r.t) + '</em><span><b>' + esc(r.n) + '</b>' + (r.l ? '<small>' + esc(r.l) + '</small>' : '') + (r.el ? '<small>' + rp(r.el) + ' dibayar di hari lain</small>' : '') + (r.r ? stars(r.r) : '') + (r.c ? '<q>' + esc(r.c) + '</q>' : '') + '</span><b>' + (r.a ? rp(r.a) : '') + '</b>';
        return '<div class="ev6-i">' + b + '</div>'; }).join('') : none('Tidak ada catatan.')) + (dy.note ? '<p class="ev6-n">' + esc(dy.note) + '</p>' : '') + '</div>'; }).join('') + small('Setelah pulang', m.after);
    h += chap(3, story || card(none('Tidak ada agenda.')));

    /* 4 */
    var ks = (m.rv.r ? '<div class="ev6-rt"><strong>' + m.rv.r.toFixed(1).replace('.', ',') + '</strong>' + stars(m.rv.r) + '<small>rata-rata dari ' + (m.rv.n || 1) + ' agenda</small></div>' : '') + (m.rv.c ? '<p class="ev6-q">' + esc(m.rv.c) + '</p>' : none('Belum ada kesan.'));
    var ph = m.fo.length ? '<div class="ev6-fo">' + m.fo.map(function (u) { return '<img src="' + esc(u) + '" alt="Foto event">'; }).join('') + '</div>' : none('Belum ada foto.');
    var lk = m.links.length ? '<ul class="ev6-lk">' + m.links.map(function (r) { return '<li>' + lkA(r) + '</li>'; }).join('') + '</ul>' : none('Belum ada tautan.');
    h += chap(4, part('4.1', 'Kesan', card(ks)) + part('4.2', 'Foto', card(ph)) + part('4.3', 'Tautan Dokumen', card(lk)));

    /* 5 */
    h += chap(5, card('<div class="ev6-ap">' + m.sg.map(function (s, i) { var u = sigOf(s.n); return '<figure>' + (u ? '<img src="' + esc(u) + '" alt="Tanda tangan ' + esc(s.n) + '">' : '<span></span>') + '<figcaption><b>' + esc(s.n) + '</b><small>' + (i ? 'Menyetujui' : 'Mengesahkan') + ', ' + fds(s.t) + '</small></figcaption></figure>'; }).join('') + (m.draft ? '<figure><span></span><figcaption><b>' + esc(m.wait) + '</b><small>Menunggu tanda tangan</small></figcaption></figure>' : '') + '</div>'));
    return h + '</div>';
  }
  function lkA(r) { var u = safeUrl(r.url), d = driveId(u); return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer"><span class="ev6-th">' + IC.ln + (d ? '<img src="https://drive.google.com/thumbnail?id=' + d + '&amp;sz=w160" alt="" referrerpolicy="no-referrer">' : '') + '</span><span><b>' + esc(r.nama) + '</b><small>' + esc(svc(u)) + ', buka di tab baru</small></span></a>'; }

  /* ---------- pengisian di halaman detail event ---------- */
  function agNote(r, can) { var rv = r.rv || null; return rv && rv.r ? stars(rv.r) + (rv.c ? '<small>' + esc(rv.c) + '</small>' : '') : can && r.id ? '<small class="ac">Beri bintang dan catatan</small>' : ''; }
  function offRows(e) {
    if (!(e.pos || []).length) return '';
    return X.e5.txs(e).filter(function (x) { return x._ep === '_'; }).map(function (x) { return '<button class="ev6-off" data-e5="txp" data-v="' + esc(e.id) + '" data-n="' + esc(x.ID) + '"><span><b>' + esc(x.Barang || x.Toko || x.SubKategori || '-') + '</b><small>' + rp(+x.Jumlah || 0) + '</small></span><em>Pilih pos</em></button>'; }).join('');
  }
  function dok(e, sec) {
    var ph = E5.phase(e), lock = !!(e.fin || e.fp), done = ph === 'close' || ph === 'final', links = linksOf(e.id), rv = X.e5.pdfData(e).rv || {}, fo = [], h = '';
    try { fo = (X.rc.list('tampilan') || []).filter(function (r) { return r.jenis === 'foto5' && r.ev === e.id && r.img; }).slice(0, 6); } catch (x) {}
    var c = function (t, b) { return '<div class="g4-c ev6-in"><h4>' + t + '</h4>' + b + '</div>'; }, none = function (t) { return '<p class="ev6-em">' + t + '</p>'; };
    if (done) h += c('Kesan', ED === e.id && !lock ? '<textarea id="e5rvc" rows="4" aria-label="Kesan keseluruhan" placeholder="mis. Lain kali berangkat lebih pagi">' + esc(rv.c || '') + '</textarea><div class="ev6-2"><button class="ev6-g" data-ev6="edx">Batal</button><button class="ev6-p2" data-ev6="eds" data-v="' + esc(e.id) + '">Simpan kesan</button></div>' : (rv.c ? '<p class="ev6-q">' + esc(rv.c) + '</p>' : none('Belum ada kesan.')) + (lock ? '' : '<button class="ev6-g" data-ev6="ed" data-v="' + esc(e.id) + '">' + (rv.c ? 'Ubah kesan' : 'Tulis kesan') + '</button>'));
    if (ph !== 'up') h += c('Foto', (fo.length || !lock ? '<div class="ev6-fo">' + fo.map(function (r) { return '<span class="ev6-ph"><img src="' + esc(r.img) + '" alt="Foto event">' + (lock ? '' : '<button data-ev6="fx" data-n="' + esc(r.id) + '" aria-label="Hapus foto">×</button>') + '</span>'; }).join('') + (!lock && fo.length < 6 ? '<label>' + IC.cam + '<span>Tambah foto</span><input type="file" accept="image/*" multiple data-e5f="foto" data-v="' + esc(e.id) + '"></label>' : '') + '</div>' : none('Belum ada foto.')));
    h += c('Tautan dokumen', (links.length ? '<ul class="ev6-lk">' + links.map(function (r) { return '<li>' + lkA(r) + (lock ? '' : '<button data-ev6="le" data-v="' + esc(e.id) + '" data-n="' + esc(r.id) + '" aria-label="Ubah tautan ' + esc(r.nama) + '">' + IC.pen + '</button>') + '</li>'; }).join('') + '</ul>' : none(ph === 'up' ? 'Simpan e-tiket atau bukti pesan di sini.' : 'Belum ada tautan.')) + (lock ? '' : '<button class="ev6-g" data-ev6="le" data-v="' + esc(e.id) + '">Tambah tautan</button>'));
    return sec('Kesan dan dokumentasi', '', '<div class="ev6-dok">' + h + '</div>');
  }
  function rer() { var y = window.pageYOffset; X.render(); window.scrollTo(0, y); }

  Z.page('ev6', {title: function () { return 'Laporan event'; }, right: function () { return ''; }, render: function (p) { return page(p.extra); }});
  function open(id) { if (!signed(E5.get(id))) { if (X.toast) X.toast(NOPE); return; } Z.close(); setTimeout(function () { Z.go('ev6', id); window.scrollTo(0, 0); }, 0); }
  X.e5.repSheetOf = open;

  /* ---------- lembar tautan ---------- */
  var LK = null;
  function lkSheet() {
    return '<h3>' + (LK.rid ? 'Ubah tautan' : 'Tambah tautan') + '</h3><div class="ev6-fm"><label for="ev6ln">Nama dokumen</label><input id="ev6ln" maxlength="60" autocomplete="off" placeholder="mis. Video snorkeling" value="' + esc(LK.nama) + '"><label for="ev6lu">Tautan</label><input id="ev6lu" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tempel tautan Drive, Photos, iCloud" value="' + esc(LK.url) + '">' +
      (LK.err ? '<p class="ev6-er" role="alert">' + LK.err + '</p>' : '<p>Siapa yang bisa membuka tautan tetap diatur di layanan asalnya.</p>') + (LK.rid ? '<button class="ev6-del" data-ev6="ld">Hapus tautan ini</button>' : '') + '</div>' +
      Z.foot('<button class="x-b2" data-ev6="cls">Batal</button>', '<button class="x-b1" data-ev6="ls">Simpan</button>');
  }
  function lkOpen(ev, rid) { var r = rid ? linksOf(ev).filter(function (x) { return String(x.id) === rid; })[0] : null; LK = {ev: ev, rid: r ? r.id : null, nama: r ? r.nama : '', url: r ? r.url : '', err: ''}; Z.sheet('ev6link', lkSheet()); }
  function lkSave() {
    var k = LK, n = document.getElementById('ev6ln'), u = document.getElementById('ev6lu'); if (!k || !n || !u || k.busy) return; k.nama = n.value.trim(); k.url = u.value.trim(); var url = safeUrl(k.url);
    k.err = !k.nama ? 'Isi nama dokumennya.' : !url ? 'Tautan belum benar. Tempel alamat lengkapnya, misalnya https://drive.google.com/...' : ''; if (k.err) return Z.resheet(lkSheet());
    k.busy = 1; X.rc.save('tampilan', {jenis: 'evlink', ev: k.ev, nama: k.nama, url: url}, k.rid || undefined).then(function () { LK = null; Z.close(rer); if (X.toast) X.toast('Tautan tersimpan'); }).catch(function (er) { k.busy = 0; k.err = esc(X.srvErr ? X.srvErr(er) : String(er)); Z.resheet(lkSheet()); });
  }
  function lkDel() { var k = LK; if (!k || !k.rid) return; if (!k.sure) { k.sure = 1; var b = document.querySelector('[data-ev6=ld]'); if (b) b.textContent = 'Ketuk lagi untuk menghapus'; return; } LK = null; Promise.resolve(X.rc.remove(k.rid)).then(function () { Z.close(rer); if (X.toast) X.toast('Tautan dihapus'); }); }
  document.addEventListener('error', function (ev) { var t = ev.target; if (t && t.tagName === 'IMG' && t.parentNode && t.parentNode.className === 'ev6-th') t.remove(); }, true);

  /* ---------- lembar bagikan ---------- */
  var SH = null;
  function sheet() {
    return '<h3>Bagikan laporan</h3><div class="ev6-pv" id="ev6pv" aria-live="polite">' + (SH.u ? SH.u.map(function (s, i) { return '<img src="' + s + '" alt="Halaman ' + (i + 1) + '">'; }).join('') : '<p>' + (SH.err ? 'Pratinjau gagal dibuat. Coba lagi.' : 'Menyiapkan pratinjau') + '</p>') + '</div>' +
      '<button class="ev6-tg" role="switch" aria-checked="' + SH.tx + '" data-ev6="tx"><span><b>Lampirkan semua transaksi</b><small>' + SH.n + ' transaksi di halaman terpisah</small></span><i aria-hidden="true"></i></button>' +
      Z.foot('<button class="x-b2" data-ev6="cls">Tutup</button>', '<button class="x-b1" data-ev6="go">Bagikan PDF</button>');
  }
  function preview() { var k = SH; k.u = null; k.err = 0; pages(model(E5.get(k.id)), {tx: k.tx}).then(function (c) { if (SH !== k) return; k.cv = c; k.u = c.map(function (x) { return x.toDataURL('image/jpeg', .85); }); Z.resheet(sheet()); }).catch(function () { if (SH === k) { k.err = 1; Z.resheet(sheet()); } }); }
  function share(id) { var e = E5.get(id); if (!signed(e)) { if (X.toast) X.toast(NOPE); return; } SH = {id: id, tx: false, n: X.e5.txs(e).length}; Z.sheet('ev6share', sheet()); preview(); }
  function send(e, o) {
    var t = X.toast || function () {}; return pages(model(e), o).then(function (c) {
      var fn = ('Laporan ' + e.nama).replace(/[^A-Za-z0-9 ._-]/g, '') + '.pdf', bl = X.e5pdf.mk(c, 'Laporan ' + e.nama, c.links), f = null; try { f = new File([bl], fn, {type: 'application/pdf'}); } catch (x) {}
      if (f && navigator.canShare && navigator.canShare({files: [f]}) && navigator.share) navigator.share({files: [f], title: fn}).catch(function (er) { if (!er || er.name !== 'AbortError') X.e5pdf.dl(bl, fn); }); else X.e5pdf.dl(bl, fn);
    }).catch(function (er) { t('PDF gagal dibuat: ' + (er && er.message || er)); });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-ev6],[data-e5="rpdf"]'); if (!b) return; var a = b.getAttribute('data-ev6') || 'share', v = b.getAttribute('data-v'); ev.preventDefault(); ev.stopImmediatePropagation();
    if (a === 'toc') { var q0 = document.getElementById('ev6-b' + v); if (q0) { q0.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}); q0.focus({preventScroll: true}); } }
    else if (a === 'le') lkOpen(v, b.getAttribute('data-n')); else if (a === 'ls') lkSave(); else if (a === 'ld') lkDel(); else if (a === 'share') share(v); else if (a === 'cls') { SH = null; LK = null; Z.close(); } else if (a === 'tx' && SH) { SH = {id: SH.id, tx: !SH.tx, n: SH.n}; Z.resheet(sheet()); preview(); }
    else if (a === 'go' && SH) { var id = SH.id, o = {tx: SH.tx}; SH = null; Z.close(); send(E5.get(id), o); }
    else if (a === 'ed') { ED = v; rer(); var q = document.getElementById('e5rvc'); if (q) q.focus({preventScroll: true}); } else if (a === 'edx') { ED = ''; rer(); }
    else if (a === 'eds') { var e = E5.get(v), t = document.getElementById('e5rvc'); if (!e || e.fin || e.fp) return; var y = JSON.parse(JSON.stringify(e)); y.rv = {r: (X.e5.pdfData(e).rv || {}).r || 0, c: t ? t.value.trim() : ''}; ED = ''; E5.put(y, true); rer(); if (X.toast) X.toast('Kesan tersimpan'); }
    else if (a === 'fx') { var n = b.getAttribute('data-n'); if (FX !== n) { FX = n; b.textContent = 'Hapus?'; b.className = 'sure'; return; } FX = ''; Promise.resolve(X.rc.remove(n)).then(function () { rer(); if (X.toast) X.toast('Foto dihapus'); }); }
    else if (a === 'reopen') { var e2 = E5.get(v); if (!e2 || !e2.fin || e2.own !== S.cfg.user) return; if (RO !== v) { RO = v; b.textContent = 'Ketuk lagi: tanda tangan harus diulang'; return; } RO = ''; var z = JSON.parse(JSON.stringify(e2)); z.fin = null; z.reo = {oleh: S.cfg.user, tgl: C.todayLocal()}; E5.put(z, true); rer(); if (X.toast) X.toast('Dibuka kembali'); }
  }, true);

  /* ---------- PDF A4 ---------- */
  var W = 794, H = 1123, M = 48, CW = W - 2 * M, SC = 2, INK = '#121214', MUT = '#5E5E67', LINE = '#E2E2E6', SOFT = '#F1F1F3', ACC = '#FF7417', OUT = '#C22F3A', SECC = '#3A3A40', FF = '"Plus Jakarta Sans", system-ui, sans-serif';
  function img(u) { return new Promise(function (ok) { if (!u) return ok(null); var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); }
  function pages(m, o) {
    var fl = document.fonts && document.fonts.load ? Promise.all([400, 600, 700, 800].map(function (w) { return document.fonts.load(w + ' 14px "Plus Jakarta Sans"').catch(function () {}); })) : Promise.resolve();
    return fl.then(function () { return Promise.all([img(m.cov), Promise.all(m.fo.map(img)), Promise.all(m.sg.map(function (s) { return img(sigOf(s.n)); }))]); }).then(function (r) { return draw(m, o || {}, r[0], r[1].filter(Boolean), r[2]); });
  }
  function draw(m, o, cov, fo, sg) {
    var P = [], LN = [], at = [], c, y, R = rpf, lamp = '';
    function np() { var cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC; c = cv.getContext('2d'); c.scale(SC, SC); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); P.push(cv); y = M; if (m.draft) { c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 4); c.globalAlpha = .07; t('DRAF', 0, 70, 220, 800, INK, 'center'); c.restore(); } if (P.length > 1) { t(m.nama + (lamp ? ', ' + lamp : ''), M, y + 6, 10, 600, MUT); y += 30; } }
    function f(s, w) { c.font = (w || 400) + ' ' + s + 'px ' + FF; }
    function t(s, x, yy, sz, w, col, al, mx) { f(sz, w); c.fillStyle = col || INK; c.textAlign = al || 'left'; s = String(s); if (mx) { var z = s; while (c.measureText(z).width > mx && z.length > 1) z = z.slice(0, -1); if (z !== s) s = z.slice(0, -1) + '…'; } c.fillText(s, x, yy); }
    function wr(s, mx, sz, w) { f(sz, w); var L = [], k = ''; String(s || '').split(/[ \n\t]+/).forEach(function (q) { var z = k ? k + ' ' + q : q; if (c.measureText(z).width > mx && k) { L.push(k); k = q; } else k = z; }); if (k) L.push(k); return L; }
    function rr(x, yy, w, h, r, col) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, yy); c.arcTo(x + w, yy, x + w, yy + h, r); c.arcTo(x + w, yy + h, x, yy + h, r); c.arcTo(x, yy + h, x, yy, r); c.arcTo(x, yy, x + w, yy, r); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } }
    function ln(x1, x2, yy, col) { c.fillStyle = col || LINE; c.fillRect(x1, yy, x2 - x1, 1); }
    function need(h) { if (y + h > H - 62) { np(); return true; } return false; }
    function cover(im, x, yy, w, h, r) { c.save(); rr(x, yy, w, h, r); c.clip(); var k = Math.max(w / im.width, h / im.height); c.drawImage(im, x + (w - im.width * k) / 2, yy + (h - im.height * k) * .4, im.width * k, im.height * k); c.restore(); }
    function star(x, yy, r, on) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, yy + Math.sin(a) * q); } c.closePath(); c.fillStyle = on ? ACC : LINE; c.fill(); }
    function sts(x, yy, n) { for (var i = 0; i < 5; i++) star(x + i * 13, yy, 5.6, i < Math.round(n)); }
    /* judul bab: nomor dalam kotak, judul, garis tebal. h = ruang minimal agar judul tidak sendirian di bawah */
    function bab(n, h) { if (y > M + 30) y += 14; need(46 + (h || 60)); at[n] = P.length; rr(M, y, 28, 28, 7, INK); t(n, M + 14, y + 19.5, 15, 800, '#fff', 'center'); t(CH[n - 1], M + 40, y + 20, 17, 800); c.fillStyle = INK; c.fillRect(M, y + 36, CW, 2); y += 48; }
    function sb(no, title, h) { need(30 + (h || 40)); t(no, M, y + 14, 13, 800, MUT); t(title, M + 40, y + 14, 13, 800); y += 26; }
    function kos(s) { need(26); t(s, M + 40, y + 12, 12, 400, MUT); y += 26; }
    function para(s, x, mx, sz, w, col, lh) { wr(s, mx, sz, w).forEach(function (q) { need(lh); t(q, x, y + sz, sz, w, col); y += lh; }); }
    var X0 = M + 40, CX = CW - 40;
    np();
    /* kepala */
    var sub = m.range + (m.lok ? ', ' + m.lok : '');
    if (cov) { cover(cov, M, y, CW, 160, 16); c.save(); rr(M, y, CW, 160, 16); c.clip(); var g = c.createLinearGradient(0, y + 40, 0, y + 160); g.addColorStop(0, 'rgba(10,10,12,0)'); g.addColorStop(1, 'rgba(10,10,12,.82)'); c.fillStyle = g; c.fillRect(M, y, CW, 160); c.restore(); t(m.nama, M + 22, y + 120, 27, 800, '#fff', 'left', CW - 44); t(sub, M + 22, y + 142, 13, 600, '#fff', 'left', CW - 44); y += 176; }
    else { t(m.nama, M, y + 28, 30, 800, INK, 'left', CW); t(sub, M, y + 50, 13, 600, MUT, 'left', CW); y += 68; }
    t((m.ppl.length ? 'Peserta: ' + list(m.ppl) : 'Peserta belum diisi'), M, y + 10, 12, 600, INK, 'left', CW - 140); t('Status: ' + stat(m), W - M, y + 10, 12, 700, MUT, 'right'); y += 24;
    /* daftar isi, nomor halaman diisi setelah semua bab tersusun */
    var toc = y, ents = CH.map(function (n, i) { return [String(i + 1), n]; }); if (o.tx && m.tx.length) ents.push(['L', 'Lampiran: Semua Transaksi']);
    rr(M, y, CW, 22 + Math.ceil(ents.length / 2) * 19, 10, SOFT); y += 34 + Math.ceil(ents.length / 2) * 19;

    /* 1 Ringkasan */
    bab(1, 140);
    var col = CW / 3, figs = [['Pagu', m.T ? R(m.T) : 'Tidak diisi'], ['Terpakai', R(m.U)], [!m.T ? 'Sisa' : m.sisa >= 0 ? 'Sisa' : 'Lewat', m.T ? R(m.sisa) : '-']];
    figs.forEach(function (q, i) { t(q[0], M + i * col, y + 10, 11, 700, MUT); t(q[1], M + i * col, y + 34, 21, 800, i === 2 && m.T && m.sisa < 0 ? OUT : INK, 'left', col - 10); }); y += 46;
    if (m.T) { rr(M, y, CW, 7, 3.5, LINE); if (m.U) rr(M, y, Math.max(7, CW * Math.min(1, m.pct)), 7, 3.5, m.sisa < 0 ? OUT : ACC); t(Math.round(m.pct * 100) + '% dari pagu terpakai', W - M, y + 22, 11, 600, MUT, 'right'); y += 30; }
    para(m.empty && !m.batal ? 'Belum ada pengeluaran tercatat.' : verdict(m, R), M, CW, 13.5, 600, INK, 20); y += 4;

    /* 2 Anggaran dan Realisasi */
    bab(2, 110);
    var C1 = M + 380, C2 = M + 525, C3 = W - M;
    var th = function () { t('Kategori', X0, y + 10, 10.5, 700, MUT); t('Pagu', C1, y + 10, 10.5, 700, MUT, 'right'); t('Terpakai', C2, y + 10, 10.5, 700, MUT, 'right'); t('Selisih', C3, y + 10, 10.5, 700, MUT, 'right'); y += 18; };
    sb('2.1', 'Per Kategori', 80); if (!m.T) kos('Event ini dibuat tanpa pagu.');
    if (m.cats.length) { th(); m.cats.forEach(function (k) { if (need(25)) th(); var d = k.plan - k.act; ln(X0, C3, y); t(k.n, X0, y + 17, 12, 700, INK, 'left', 180); t(k.plan ? R(k.plan) : '-', C1, y + 17, 12, 600, MUT, 'right'); t(R(k.act), C2, y + 17, 12, 700, INK, 'right'); t(!k.plan ? 'tanpa pagu' : d < 0 ? 'lewat ' + R(d) : d ? 'sisa ' + R(d) : 'pas', C3, y + 17, 12, 600, k.plan && d < 0 ? OUT : MUT, 'right'); y += 25; });
      need(30); ln(X0, C3, y, INK); t('Total', X0, y + 19, 12.5, 800); t(m.T ? R(m.T) : '-', C1, y + 19, 12.5, 800, INK, 'right'); t(R(m.U), C2, y + 19, 12.5, 800, INK, 'right'); if (m.T) t((m.sisa < 0 ? 'lewat ' : 'sisa ') + R(m.sisa), C3, y + 19, 12.5, 800, m.sisa < 0 ? OUT : INK, 'right'); y += 36; } else kos('Belum ada kategori.');
    var item = function (a, b, v, col2) { need(26); ln(X0, C3, y); t(a, X0, y + 17, 12, 700, INK, 'left', 190); t(b, X0 + 200, y + 17, 11.5, 600, MUT, 'left', 250); t(v, C3, y + 17, 12, 700, col2 || INK, 'right'); y += 26; };
    var grp = function (s) { need(46); t(s, X0, y + 12, 11, 800, MUT); y += 19; };
    sb('2.2', 'Penyimpangan', 50);
    if (!m.over.length && !m.off.length && !m.unused.length) kos(nothing(m));
    else { if (m.over.length) { grp('Lewat pagu'); m.over.forEach(function (p) { item(p.n, R(p.act) + ' dari pagu ' + R(p.plan), '+' + R(p.act - p.plan), OUT); }); y += 6; }
      if (m.off.length) { grp('Tidak direncanakan'); m.off.forEach(function (x) { item(x.n, E5.fd(x.d) + ', dibayar ' + x.who, R(x.amt)); }); y += 6; }
      if (m.unused.length) { grp('Direncanakan, tidak terpakai'); m.unused.forEach(function (p) { item(p.n, 'pagu ' + R(p.plan), R(0)); }); y += 6; } y += 6; }
    sb('2.3', 'Pembayaran', 60);
    if (!m.U) kos('Belum ada pembayaran.');
    else { m.pay.forEach(function (p) { item(p.n, p.c + ' transaksi, ' + Math.round(p.p * 100) + '%', R(p.a)); }); if (m.bal) { y += 6; para(m.bal.a ? 'Kalau dibagi dua, ' + m.bal.from + ' mengganti ' + R(m.bal.a) + ' ke ' + m.bal.to + '.' : 'Pembayaran sudah seimbang.', X0, CX, 12, 700, INK, 18); } y += 10; }
    sb('2.4', 'Saran Pagu Berikutnya', 60);
    if (!m.next) kos(nextNone(m));
    else { need(28); t('Total yang disarankan ' + R(m.next.tot), X0, y + 12, 13, 700); t('pengeluaran nyata ditambah 5%', C3, y + 12, 11, 600, MUT, 'right'); y += 22;
      m.next.up.forEach(function (p) { item(p.n, 'naikkan dari ' + R(p.from), R(p.to)); }); m.next.dn.forEach(function (p) { item(p.n, 'bisa dikurangi dari ' + R(p.from), R(p.to)); });
      if (m.next.add.length) { y += 6; para('Beri pos sendiri untuk ' + list(m.next.add) + '.', X0, CX, 12, 600, INK, 18); } y += 6; }

    /* 3 Perjalanan per Hari */
    bab(3, 90);
    var blk = function (ttl, tot, L, note) {
      L = L.map(function (r) { return r.el ? Object.assign({}, r, {l: (r.l ? r.l + ', ' : '') + R(r.el) + ' dibayar di hari lain'}) : r; });
      var hr = function (r) { return 23 + (r.l ? 15 : 0) + (r.c ? wr(r.c, 350, 11.5, 400).length * 15 : 0) + 4; };
      var all = 30 + (L.length ? sum(L, hr) : 24) + (note ? wr(note, CW - 84, 11.5, 400).length * 16 : 0), head = function (x) { rr(M, y, CW, 26, 7, SOFT); t(x, M + 12, y + 17.5, 12, 800); if (tot) t(R(tot), W - M - 12, y + 17.5, 12, 800, INK, 'right'); y += 30; };
      /* satu hari tidak dipotong bila muat dalam satu halaman */
      need(all <= H - 62 - M - 30 ? all : 60); head(ttl);
      L.forEach(function (r, i) { var q = r.c ? wr(r.c, 350, 11.5, 400) : [], h = hr(r); if (need(h)) head(ttl + ' (lanjutan)'); else if (i) ln(M + 72, W - M, y); t(r.t, M + 12, y + 18, 11.5, 600, MUT); t(r.n, M + 72, y + 18, 12.5, 700, INK, 'left', 380); if (r.r) sts(M + 482, y + 14, r.r); if (r.a) t(R(r.a), W - M - 12, y + 18, 12.5, 700, INK, 'right'); var z = y + 33; if (r.l) { t(r.l, M + 72, z, 11, 600, MUT, 'left', 380); z += 15; } q.forEach(function (s) { t(s, M + 72, z, 11.5, 400); z += 15; }); y += h; });
      if (!L.length) { t('Tidak ada catatan.', M + 72, y + 14, 11.5, 400, MUT); y += 24; } if (note) wr(note, CW - 84, 11.5, 400).forEach(function (s) { need(18); t(s, M + 72, y + 14, 11.5, 400, MUT); y += 16; }); y += 10; };
    var tl = function (L) { return L.map(function (x) { return {t: E5.fd(x.d), n: x.n, l: x.toko, a: x.amt}; }); };
    if (m.before.length) blk('Sebelum berangkat', sum(m.before, function (x) { return x.amt; }), tl(m.before));
    m.days.forEach(function (d) { blk('Hari ' + d.k + ', ' + d.label, d.rec, d.it, d.note); });
    if (m.after.length) blk('Setelah pulang', sum(m.after, function (x) { return x.amt; }), tl(m.after));
    if (!m.before.length && !m.days.length && !m.after.length) kos('Tidak ada agenda.');

    /* 4 Kesan dan Dokumentasi */
    bab(4, 80);
    sb('4.1', 'Kesan', 50);
    if (!m.rv.c && !m.rv.r) kos('Belum ada kesan.');
    else { if (m.rv.r) { need(30); var rs = m.rv.r.toFixed(1).replace('.', ','); t(rs, X0, y + 19, 22, 800); f(22, 800); sts(X0 + c.measureText(rs).width + 16, y + 12, m.rv.r); y += 30; } para(m.rv.c, X0, CX, 12.5, 400, INK, 18); y += 10; }
    sb('4.2', 'Foto', fo.length ? 100 : 30);
    if (!fo.length) kos('Belum ada foto.');
    else { var fw = (CX - 16) / 3, fh = fw * .75; fo.slice(0, 6).forEach(function (im, j) { if (j % 3 === 0) { if (j) y += fh + 8; need(fh + 8); } cover(im, X0 + (j % 3) * (fw + 8), y, fw, fh, 10); }); y += fh + 16; }
    sb('4.3', 'Tautan Dokumen', 44);
    if (!m.links.length) kos('Belum ada tautan.');
    else { m.links.forEach(function (r) { var u = safeUrl(r.url); need(40); ln(X0, C3, y); t(r.nama, X0, y + 17, 12.5, 700, INK, 'left', 330); t(svc(u), C3, y + 17, 11.5, 600, MUT, 'right'); t(u, X0, y + 33, 10.5, 600, '#1F54C4', 'left', CX); LN.push({p: P.length - 1, x: X0, y: y + 3, w: CX, h: 36, u: u}); y += 42; }); y += 6; }

    /* 5 Pengesahan */
    bab(5, 90);
    if (!m.sg.length) kos('Belum ditandatangani.');
    else { need(96); if (m.draft) { var wx = X0 + m.sg.length * 220; ln(wx, wx + 180, y + 50, MUT); t(m.wait, wx, y + 68, 12.5, 800, MUT); t('Menunggu tanda tangan', wx, y + 84, 11, 600, MUT); } m.sg.forEach(function (s, i) { var x = X0 + i * 220, im = sg[i]; if (im) { var h = 44, w = Math.min(150, im.width * h / im.height); c.drawImage(im, x, y, w, h); } ln(x, x + 180, y + 50, INK); t(s.n, x, y + 68, 12.5, 800); t((i ? 'Menyetujui' : 'Mengesahkan') + ', ' + fds(s.t), x, y + 84, 11, 600, MUT); }); y += 96; }

    if (o.tx && m.tx.length) { lamp = 'lampiran'; np(); at[6] = P.length; var hh = function () { t('Tanggal', M, y + 8, 10.5, 700, MUT); t('Transaksi', M + 92, y + 8, 10.5, 700, MUT); t('Pos', M + 340, y + 8, 10.5, 700, MUT); t('Dibayar', M + 484, y + 8, 10.5, 700, MUT); t('Jumlah', W - M, y + 8, 10.5, 700, MUT, 'right'); y += 18; }; t('Lampiran: Semua Transaksi', M, y + 16, 17, 800); c.fillStyle = INK; c.fillRect(M, y + 28, CW, 2); y += 42; hh();
      m.tx.forEach(function (x) { if (need(28)) hh(); ln(M, W - M, y); t(E5.fd(x.d) + ' ' + x.t, M, y + 18, 11.5, 600, MUT); t(x.n, M + 92, y + 18, 12, 700, INK, 'left', 236); t(x.pos || 'Di luar rencana', M + 340, y + 18, 11.5, 600, x.off ? OUT : MUT, 'left', 132); t(x.who, M + 484, y + 18, 11.5, 600, MUT, 'left', 90); t(R(x.amt), W - M, y + 18, 12, 700, INK, 'right'); y += 28; });
      ln(M, W - M, y, INK); t('Total', M, y + 20, 12.5, 800); t(R(m.U), W - M, y + 20, 12.5, 800, INK, 'right'); }
    c = P[0].getContext('2d'); var half = Math.ceil(ents.length / 2);
    ents.forEach(function (q, i) { var x = M + 16 + (i < half ? 0 : CW / 2), yy = toc + 25 + (i % half) * 19, pg = at[q[0] === 'L' ? 6 : +q[0]]; t((q[0] === 'L' ? '' : q[0] + '.  ') + q[1], x, yy, 11.5, 700); t('hal. ' + pg, x + CW / 2 - 32, yy, 11, 600, MUT, 'right'); });
    P.forEach(function (cv, i) { c = cv.getContext('2d'); t('Do it, dibuat ' + fds(m.d.asof), M, H - 28, 10, 600, MUT); t((i + 1) + ' dari ' + P.length, W - M, H - 28, 10, 600, MUT, 'right'); });
    P.links = LN; return P;
  }
  function asE(d) { return d && d.mulai && d.id ? E5.get(d.id) : null; }
  X.e5pdf.pages = function (d, o) { return pages(model(asE(d)), o).then(function (c) { return c.map(function (x) { return x.toDataURL('image/jpeg', .85); }); }); };
  X.e5pdf.build = function (d, o, u) { return u ? X.e5pdf.pages(d, o) : pages(model(asE(d)), o).then(function (c) { return X.e5pdf.mk(c, 'Laporan ' + d.nama, c.links); }); };
  X.e5pdf.share = function (e, o) { return e && send(e, o); };
  X.ev6 = {model: model, open: open, share: share, page: page, dok: dok, agNote: agNote, offRows: offRows};
})();
