if (window.DoIt) (window.DoIt.ver = window.DoIt.ver || {})['v490'] = '5.2.5';
/* Do it v5.2.5 - Event di luar kuota Budget: penyedia tag event yang dikecualikan + ringkasan "Di luar budget". */
(function () {
  'use strict';
  var X = window.DoIt; if (!X || !X.C2 || !X.rc) return;
  var S = X.S, C2 = X.C2;
  function norm(t) { return String(t || '').toLowerCase().replace(/^#+/, '').trim(); }
  function events() { try { return (X.rc.list('event') || []).filter(function (e) { return e.aktif !== false && e.tag; }); } catch (e) { return []; } }
  /* event yang TIDAK ikut kuota Budget (bawaan; event lama tanpa penanda juga dikecualikan) */
  function exclMap() { var m = {}, any = false; events().forEach(function (e) { if (e.ikutBudget !== true) { m[norm(e.tag)] = e; any = true; } }); return any ? m : null; }
  C2.setEvEx(function () { var m = exclMap(); if (!m) return null; var s = {}; Object.keys(m).forEach(function (k) { s[k] = 1; }); return s; });
  /* event pengecualian untuk satu transaksi (atau daftar tag form Catat) */
  function eventOfTags(tags) { var m = exclMap(); if (!m) return null; var i, t; for (i = 0; i < tags.length; i++) { t = norm(tags[i]); if (m[t]) return m[t]; } return null; }
  function evAny(tags) { var i, t, es = events(); for (i = 0; i < tags.length; i++) { t = norm(tags[i]); var e = es.filter(function (q) { return norm(q.tag) === t; })[0]; if (e) return e; } return null; }
  /* total pengeluaran bertag event di luar budget pada bulan k */
  function out(k) {
    var m = exclMap(), own = S.owner, tot = 0, by = {}; if (!m) return {total: 0, events: []};
    for (var id in S.tx) {
      var x = S.tx[id]; if (x.Status !== 'Aktif' || x.Jenis !== 'Expense' || C2.monthKey(x.Waktu) !== k) continue;
      if (own && own !== 'Semua' && x.PemilikDompet !== own) continue;
      var t = C2.evHit(x, (function () { var s = {}; Object.keys(m).forEach(function (q) { s[q] = 1; }); return s; })()); if (!t) continue;
      tot += +x.Jumlah || 0; by[t] = (by[t] || 0) + (+x.Jumlah || 0);
    }
    return {total: tot, events: Object.keys(by).map(function (t) { return {nama: m[t].nama, tag: t, total: by[t]}; })};
  }
  X.ev490 = {out: out, ofTags: eventOfTags, any: evAny, norm: norm};
})();
