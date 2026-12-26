/* Rezitieren: Abgleich zwischen erkanntem Text und dem Qur’ān-Text.
   Daten: window.HQ.t = 6236 Zeilen (eine je Vers, Reihenfolge 1:1 … 114:6), Wörter durch Leerzeichen,
   Alternativ-Schreibweisen mit „|“, „_“ = Zeichen ohne Buchstaben (zählt als Wortplatz der Anzeige). */
(function (root) {
  'use strict';
  function norm(w) {
    return String(w).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF\u200C\u200D]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '')
      .replace(/[^\u0621-\u064A]/g, '');
  }
  function words(text) { return String(text || '').split(/\s+/).map(norm).filter(function (w) { return w.length > 0; }); }
  function lev(a, b) {
    if (a === b) return 0;
    var d = [], i, j;
    for (j = 0; j <= b.length; j++) d[j] = j;
    for (i = 1; i <= a.length; i++) {
      var p = d[0]; d[0] = i;
      for (j = 1; j <= b.length; j++) { var t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1)); p = t; }
    }
    return d[b.length];
  }
  // Ähnlichkeit 0 … 1; Alif (Dehnung) wird oft anders geschrieben (الرحمن/الرحمان), darum zweiter Vergleich ohne sie
  function sim1(a, b) {
    if (a === b) return 1;
    var s = 1 - lev(a, b) / Math.max(a.length, b.length);
    var a2 = a.replace(/ا/g, ''), b2 = b.replace(/ا/g, '');
    if (a2 && b2) { var s2 = (1 - lev(a2, b2) / Math.max(a2.length, b2.length)) * 0.95; if (s2 > s) s = s2; }
    // kurze Wörter: ein Buchstabe macht schon ein anderes Wort (يلد / يولد)
    if (s < 0.9 && Math.max(a.length, b.length) <= 4) s -= 0.12;
    return s;
  }
  function simAlt(alts, w) { var m = 0; for (var i = 0; i < alts.length; i++) { var s = sim1(alts[i], w); if (s > m) m = s; } return m; }

  var Q = null;
  // Q.w[i] = Alternativen des i-ten Wortes (fortlaufend über den ganzen Qur’ān), Q.v[i] = Versnummer (0 … 6235), Q.d[i] = Wortplatz in der Anzeige
  function build(HQ, KS) {
    var lines = HQ.t.split('\n'), W = [], V = [], Dp = [], vs = [], idx = {}, keys = [];
    var s = 1, a = 1;
    for (var vi = 0; vi < lines.length; vi++) {
      keys.push(s + ':' + a);
      vs.push(W.length);
      var ts = lines[vi].split(' ');
      for (var d = 0; d < ts.length; d++) {
        if (ts[d] === '_') continue;
        var alts = ts[d].split('|');
        alts.forEach(function (x) { (idx[x] = idx[x] || []).push(W.length); });
        W.push(alts); V.push(vi); Dp.push(d);
      }
      a++; if (a > KS[s]) { s++; a = 1; }
    }
    vs.push(W.length);
    Q = { w: W, v: V, d: Dp, vs: vs, idx: idx, keys: keys, kv: {} };
    keys.forEach(function (k, i) { Q.kv[k] = i; });
    return Q;
  }
  function vstart(key) { var i = Q.kv[key]; return i === undefined ? -1 : Q.vs[i]; }
  function vend(key) { var i = Q.kv[key]; return i === undefined ? -1 : Q.vs[i + 1]; }
  function at(g) { return g >= 0 && g < Q.w.length ? { key: Q.keys[Q.v[g]], w: Q.d[g], vi: Q.v[g] } : null; }

  /* Ausrichten: erkannte Wörter T gegen Qur’ān-Wörter ab Position g0 (höchstens m Wörter).
     Erlaubt: Treffer, falsches Wort, ausgelassenes Wort, überzähliges Wort, 2 Qur’ān-Wörter = 1 erkanntes und umgekehrt.
     Anfang: bis zu „lead“ Qur’ān-Wörter dürfen übersprungen werden (kleine Strafe). Ende offen. */
  function align(T, g0, m, opt) {
    opt = opt || {};
    var thr = opt.thr || 0.7, lead = opt.lead === undefined ? 2 : opt.lead;
    m = Math.min(m, Q.w.length - g0); var n = T.length;
    if (n === 0 || m <= 0) return null;
    var NEG = -1e9, S = [], B = [], i, j;
    for (i = 0; i <= n; i++) { S.push(new Float64Array(m + 1).fill(NEG)); B.push(new Int8Array(m + 1)); }
    S[0][0] = 0;
    for (j = 1; j <= Math.min(lead, m); j++) { S[0][j] = -0.6 * j; B[0][j] = 5; }
    var simC = {};
    function sm(ii, jj) { var k = ii * 4096 + jj; if (simC[k] === undefined) simC[k] = simAlt(Q.w[g0 + jj], T[ii]); return simC[k]; }
    for (i = 0; i <= n; i++) for (j = 0; j <= m; j++) {
      var cur = S[i][j]; if (cur <= NEG / 2) continue;
      if (i < n && j < m) {
        var s = sm(i, j), v = s >= thr ? 1 + s : -1.1;
        if (cur + v > S[i + 1][j + 1]) { S[i + 1][j + 1] = cur + v; B[i + 1][j + 1] = s >= thr ? 1 : 2; }
      }
      if (i < n && cur - 0.6 > S[i + 1][j]) { S[i + 1][j] = cur - 0.6; B[i + 1][j] = 3; }        // überzähliges erkanntes Wort
      if (j < m && i > 0 && cur - 1.2 > S[i][j + 1]) { S[i][j + 1] = cur - 1.2; B[i][j + 1] = 4; } // ausgelassenes Qur’ān-Wort
      if (i < n && j + 1 < m) {                                                                   // 1 erkannt = 2 Qur’ān-Wörter
        var c2 = simAlt(Q.w[g0 + j].map(function (x) { return x + Q.w[g0 + j + 1][0]; }), T[i]);
        if (c2 >= thr + 0.05 && cur + 2 * c2 + 0.4 > S[i + 1][j + 2]) { S[i + 1][j + 2] = cur + 2 * c2 + 0.4; B[i + 1][j + 2] = 6; }
      }
      if (i + 1 < n && j < m) {                                                                   // 2 erkannt = 1 Qur’ān-Wort
        var c3 = simAlt(Q.w[g0 + j], T[i] + T[i + 1]);
        if (c3 >= thr + 0.05 && cur + 2 * c3 - 0.2 > S[i + 2][j + 1]) { S[i + 2][j + 1] = cur + 2 * c3 - 0.2; B[i + 2][j + 1] = 7; }
      }
    }
    // bestes Ende: alle erkannten Wörter verbraucht
    var bj = 0, bs = NEG;
    for (j = 0; j <= m; j++) if (S[n][j] > bs) { bs = S[n][j]; bj = j; }
    // Rückverfolgung
    var st = [], said = [], ok = 0, bad = 0, miss = 0, extra = 0;
    i = n; j = bj;
    while (i > 0 || j > 0) {
      var b = B[i][j];
      if (b === 1) { st[j - 1] = 1; said[j - 1] = T[i - 1]; ok++; i--; j--; }
      else if (b === 2) { st[j - 1] = 2; said[j - 1] = T[i - 1]; bad++; i--; j--; }
      else if (b === 3) { extra++; i--; }
      else if (b === 4) { st[j - 1] = 3; miss++; j--; }
      else if (b === 5) { st[j - 1] = 0; j--; }
      else if (b === 6) { st[j - 1] = 1; st[j - 2] = 1; said[j - 2] = T[i - 1]; ok += 2; i--; j -= 2; }
      else if (b === 7) { st[j - 1] = 1; said[j - 1] = T[i - 2] + ' ' + T[i - 1]; ok++; i -= 2; j--; }
      else break;
    }
    // ausgelassene Wörter ganz am Ende zählen nicht (noch nicht gelesen)
    var end = bj; while (end > 0 && st[end - 1] === 3) { end--; miss--; }
    var first = 0; while (first < end && st[first] === 0) first++;
    return { g0: g0, end: g0 + end, first: g0 + first, st: st.slice(0, end), said: said, score: bs, ok: ok, bad: bad, miss: miss, extra: extra, n: n };
  }

  /* Stelle im ganzen Qur’ān suchen. Liefert die besten Kandidaten (Anfang, Ende, Güte). */
  function locate(T, opt) {
    opt = opt || {};
    var n = T.length; if (n < 2) return null;
    var votes = {};
    for (var i = 0; i < n; i++) {
      var ps = Q.idx[T[i]]; if (!ps || ps.length > 4000) continue;
      var wgt = 1 / Math.log(2 + ps.length);
      for (var k = 0; k < ps.length; k++) { var st = ps[k] - i; var key = st >> 1; votes[key] = (votes[key] || 0) + wgt; }
    }
    var cand = Object.keys(votes).map(function (k) { return [+k, votes[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, opt.cands || 25);
    if (opt.near !== undefined) cand.unshift([opt.near >> 1, 99]);
    var best = null, second = null, seen = {};
    cand.forEach(function (c) {
      var g0 = Math.max(0, c[0] * 2 - 3); if (seen[g0]) return; seen[g0] = 1;
      var r = align(T, g0, n + 10, { lead: 6, thr: opt.thr });
      if (!r) return;
      r.q = r.ok / n;
      if (!best || r.score > best.score) { if (best && Math.abs(best.first - r.first) > 3) second = best; best = r; }
      else if (Math.abs(best.first - r.first) > 3 && (!second || r.score > second.score)) second = r;
    });
    if (!best) return null;
    best.unique = !second || best.score - second.score >= 1.5;
    return best;
  }

  var api = { norm: norm, words: words, sim: sim1, build: build, align: align, locate: locate, vstart: vstart, vend: vend, at: at, Q: function () { return Q; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HMATCH = api;
})(this);
