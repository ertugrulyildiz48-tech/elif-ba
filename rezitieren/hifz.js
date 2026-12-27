/* Reiter „Rezitieren“: Diyanet-Mushaf mit Tajwīd-Farben, Vers-für-Vers-Ansicht, Hören mit Wortmarkierung,
   Rezitieren mit Spracherkennung (springt zur Stelle, liest Wort für Wort mit), Test und Auswendiglernen.
   Nutzt Daten und Hilfsfunktionen aus app.js (window.HIFZ(api)). */
window.HIFZ = function (A) {
  'use strict';
  var app = A.app, esc = A.esc, store = A.store, M = window.HMATCH, K = A.K;
  var KS = A.KSURA(), KLAST = A.KLAST;
  var KSN = {}; for (var s0 = 1; s0 <= 114; s0++) KSN[s0] = KS[s0][1];
  var Q = null;
  var CHAP = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/';

  /* ---------- Einstellungen ---------- */
  function g(k, d) { var v = store('elifba-h-' + k); return v === null || v === undefined ? d : v; }
  function sset(k, v) { store('elifba-h-' + k, String(v)); }
  var P = {
    view: g('view', 'mushaf'),          // mushaf | vers
    tr: g('tr', '0') === '1',           // deutsche Bedeutung
    col: A.PREF.tj ? (store('elifba-tjs') || 'medina') : 'aus', // aus | heft | medina (gemeinsam mit dem Koran-Reiter)
    size: +g('size', '1'),              // 1 … 2
    rate: +g('rate', '1'),
    reps: +g('reps', '1'),              // jeden Vers n× hören
    until: g('until', 'sura'),          // page | sura | end
    strict: g('strict', 'n'),           // l | n | g
    cur: g('cur', '1') === '1',         // aktuelles Wort markieren
    turn: g('turn', '1') === '1',       // automatisch umblättern
    buzz: g('buzz', '1') === '1',       // Vibration bei Fehler
    beep: g('beep', '1') === '1',       // kurzer Ton bei Fehler
    recme: g('recme', '1') === '1',     // eigene Stimme mitschneiden
    eold: g('eold', '1') === '1',       // frühere Fehler auf der Seite markieren
    esort: g('esort', 'n'),             // Fehler-Liste: n häufigste | r neueste | q Koran-Reihenfolge
    lreps: +g('lreps', '3')             // Auswendig lernen: so oft vorher anhören
  };
  function thr() { return P.strict === 'l' ? 0.6 : P.strict === 'g' ? 0.8 : 0.7; }
  function applyCol() {
    var r = document.documentElement;
    A.PREF.tj = P.col !== 'aus'; store('elifba-tj', A.PREF.tj ? '1' : '0'); if (A.PREF.tj) store('elifba-tjs', P.col);
    A.applyPrefs(); r.classList.toggle('tjm', P.col === 'medina');
  }

  /* ---------- Tajwīd-Farben: Namen, Erklärung, Medina-Farbschema ---------- */
  var RN = {
    'M.T.': 'Natürliche Dehnung', 'M.Mut.': 'Verbundene Dehnung', 'M.Mun.': 'Getrennte Dehnung', 'M.Lazım': 'Notwendige Dehnung',
    'İ.M.Günne': 'Verschmelzen mit Nasalklang', 'İ.B.Günne': 'Verschmelzen ohne Nasalklang', 'İklab': 'Nūn wird zu Mīm',
    'İhfa': 'Verbergen mit Nasalklang', 'Dudak İ.': 'Verbergen an den Lippen', 'İ.Misl.': 'Gleiche Buchstaben verschmelzen',
    'İ.Mütec.': 'Verwandte Buchstaben verschmelzen', 'İ.Mütek.': 'Nahe Buchstaben verschmelzen', 'Kalkale': 'Nachprall'
  };
  var RT = { // türkische Bezeichnung wie im Diyanet-Unterricht
    'M.T.': 'Medd-i tabîî', 'M.Mut.': 'Medd-i muttasıl', 'M.Mun.': 'Medd-i munfasıl', 'M.Lazım': 'Medd-i lâzım',
    'İ.M.Günne': 'İdğâm maʿal-ğunne', 'İ.B.Günne': 'İdğâm bilâ ğunne', 'İklab': 'İklâb', 'İhfa': 'İhfâ', 'Dudak İ.': 'İhfâ-i şefevî',
    'İ.Misl.': 'İdğâm-ı misleyn', 'İ.Mütec.': 'İdğâm-ı mütecâniseyn', 'İ.Mütek.': 'İdğâm-ı mütekâribeyn', 'Kalkale': 'Kalkale'
  };
  var MED = A.KMED; // Medina-Farbschema (Farben und CSS kommen aus app.js)
  (function () {
    var css = '';
    for (var i = 1; i < A.KDRULE.length; i++) { var r = A.D.rules[A.KDRULE[i]]; if (r) css += 'html.tj .hz-w i.r' + i + '{color:' + r.color + '}html.dark.tj .hz-w i.r' + i + '{filter:brightness(1.7)}'; }
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  })();
  function ruleColor(k) {
    if (/^m\d$/.test(k)) return MED[+k.slice(1)].c;
    return (A.D.rules[k] || {}).color || '#111';
  }
  function legendItems() {
    if (P.col === 'medina') return MED.map(function (m) { return { c: m.c, t: m.t, d: m.d, sub: m.s }; });
    var by = {}, out = [];
    A.KDRULE.slice(1).forEach(function (k) {
      var r = A.D.rules[k]; if (!r) return;
      if (!by[r.color]) { by[r.color] = { c: r.color, ks: [] }; out.push(by[r.color]); }
      by[r.color].ks.push(k);
    });
    return out.map(function (x) {
      return { c: x.c, t: x.ks.map(function (k) { return RN[k]; }).join(' / '), d: x.ks.map(function (k) { return (x.ks.length > 1 ? RN[k] + ': ' : '') + (A.KDESC[k] || ''); }).join(' '), sub: x.ks.map(function (k) { return RT[k]; }).join(' · ') };
    });
  }
  function legendSheet() {
    var it = legendItems();
    sheet('Tajwīd-Farben', '<p class="hz-note">' + (P.col === 'medina' ? 'Farben wie im Tajwīd-Mushaf aus Medina, eingesetzt in deinen Diyanet-Mushaf.' : 'Farben wie in deinem Heft Elif Ba Ikra, eingesetzt in deinen Diyanet-Mushaf.') + ' Jede Farbe steht für eine Regel.</p>' +
      '<ul class="hz-leg">' + it.map(function (x) { return '<li><i style="background:' + x.c + '"></i><div><b>' + esc(x.t) + '</b><small class="hz-lt">' + esc(x.sub) + '</small><p>' + esc(x.d) + '</p></div></li>'; }).join('') + '</ul>' +
      (P.col === 'medina' ? '<p class="hz-note">Die natürliche Dehnung mit vollem Buchstaben (Medd-i tabîî) bleibt wie im Medina-Mushaf schwarz. Das Farbschema „Wie im Heft“ stellst du am Zahnrad ein.</p>' : '<p class="hz-note">Noch ohne Farbe: Dehnung beim Anhalten, schwere und stumme Buchstaben. Die gibt es im Farbschema „Medina-Farben“ am Zahnrad.</p>'));
  }
  function wordRules(html) {
    var o = [], re = /class="([rx])(\d+)"/g, m;
    if (P.col === 'medina') {
      var h = html.replace(/<span class="lfz">[\s\S]*?<\/span>/g, function (x) { return x.replace(/class="r\d+"/g, ''); });
      while ((m = re.exec(h))) {
        var n = +m[2], key = m[1] === 'x' ? n : A.KDRULE[n];
        for (var i = 0; i < MED.length; i++) if ((m[1] === 'x' ? MED[i].x : MED[i].r).indexOf(key) > -1 && o.indexOf('m' + i) < 0) o.push('m' + i);
      }
      return o.sort();
    }
    while ((m = re.exec(html))) { if (m[1] !== 'r') continue; var k = A.KDRULE[+m[2]]; if (k && o.indexOf(k) < 0) o.push(k); }
    return o;
  }
  /* Arabische Erklärung je Regel, nur im Wort-Fenster. Aufnahme rezitieren/ar/<datei>.mp3 liest GENAU diesen Text vor
     (Piper ar_JO-kareem, Bau: rezitieren/ar/LIESMICH.txt). Text geändert = neu aufnehmen. */
  var RAR = {"m0": ["m0", "الْمَدُّ اللَّازِمْ. يَأْتِي بَعْدَ حَرْفِ الْمَدِّ سُكُونٌ أَصْلِيٌّ أَوْ شَدَّةْ، فَيُمَدُّ سِتَّ حَرَكَاتْ."], "m1": ["m1", "الْمَدُّ الْمُتَّصِلُ وَالْمَدُّ الْمُنْفَصِلْ. يَأْتِي بَعْدَ حَرْفِ الْمَدِّ هَمْزَةْ، فَيُمَدُّ أَرْبَعَ أَوْ خَمْسَ حَرَكَاتْ."], "m2": ["m2", "الْمَدُّ الْعَارِضُ لِلسُّكُونِ وَمَدُّ اللِّينْ. إِذَا وَقَفْتَ عَلَى الْكَلِمَةْ، يُمَدُّ حَرَكَتَيْنِ أَوْ أَرْبَعًا أَوْ سِتًّا."], "m3": ["m3", "مَدٌّ طَبِيعِيٌّ يُكْتَبُ بِعَلَامَةٍ صَغِيرَةْ، كَالْأَلِفِ الصَّغِيرَةِ وَمَدِّ الصِّلَةْ، فَيُمَدُّ حَرَكَتَيْنْ."], "m4": ["m4", "الْغُنَّةْ. صَوْتٌ يَخْرُجُ مِنَ الْأَنْفِ مِقْدَارَ حَرَكَتَيْنْ، فِي الْإِخْفَاءِ وَالْإِدْغَامِ بِغُنَّةٍ وَالْإِقْلَابْ، وَفِي النُّونِ وَالْمِيمِ الْمُشَدَّدَتَيْنْ."], "m5": ["m5", "التَّفْخِيمْ. تُنْطَقُ حُرُوفُ الِاسْتِعْلَاءِ مُفَخَّمَةً، يَمْتَلِئُ بِهَا الْفَمْ، وَكَذَلِكَ الرَّاءُ الْمُفَخَّمَةْ."], "m6": ["m6", "الْقَلْقَلَةْ. إِذَا سَكَنَ حَرْفٌ مِنْ حُرُوفِ الْقَلْقَلَةْ، نُطِقَ بِنَبْرَةٍ خَفِيفَةْ."], "m7": ["m7", "حُرُوفٌ لَا تُنْطَقْ. تُكْتَبُ وَلَا تُقْرَأْ، مِثْلُ هَمْزَةِ الْوَصْلِ فِي وَسَطِ الْكَلَامْ، وَاللَّامِ الشَّمْسِيَّةْ، وَالْحَرْفِ الْمُدْغَمِ إِدْغَامًا كَامِلًا."], "M.T.": ["h1", "الْمَدُّ الطَّبِيعِيُّ. أَلِفٌ بَعْدَ فَتْحَةْ، أَوْ وَاوٌ بَعْدَ ضَمَّةْ، أَوْ يَاءٌ بَعْدَ كَسْرَةْ، فَيُمَدُّ حَرَكَتَيْنْ."], "M.Mut.": ["h2", "الْمَدُّ الْوَاجِبُ الْمُتَّصِلْ. حَرْفُ الْمَدِّ وَالْهَمْزَةُ فِي كَلِمَةٍ وَاحِدَةْ، فَيُمَدُّ أَرْبَعَ أَوْ خَمْسَ حَرَكَاتْ."], "M.Mun.": ["h3", "الْمَدُّ الْجَائِزُ الْمُنْفَصِلْ. حَرْفُ الْمَدِّ فِي آخِرِ الْكَلِمَةْ، وَالْهَمْزَةُ فِي أَوَّلِ الْكَلِمَةِ الَّتِي بَعْدَهَا، فَيُمَدُّ أَرْبَعَ أَوْ خَمْسَ حَرَكَاتْ."], "M.Lazım": ["h4", "الْمَدُّ اللَّازِمْ. بَعْدَ حَرْفِ الْمَدِّ سُكُونٌ أَصْلِيٌّ أَوْ شَدَّةْ، فَيُمَدُّ سِتَّ حَرَكَاتْ."], "İ.M.Günne": ["h5", "الْإِدْغَامُ بِغُنَّةْ. النُّونُ السَّاكِنَةُ أَوِ التَّنْوِينُ قَبْلَ الْيَاءِ أَوِ النُّونِ أَوِ الْمِيمِ أَوِ الْوَاوْ، تُدْغَمُ مَعَ غُنَّةْ."], "İ.B.Günne": ["h6", "الْإِدْغَامُ بِلَا غُنَّةْ. النُّونُ السَّاكِنَةُ أَوِ التَّنْوِينُ قَبْلَ اللَّامِ أَوِ الرَّاءْ، تُدْغَمُ إِدْغَامًا كَامِلًا بِلَا غُنَّةْ."], "İklab": ["h7", "الْإِقْلَابْ. النُّونُ السَّاكِنَةُ أَوِ التَّنْوِينُ قَبْلَ الْبَاءْ، تُقْلَبُ مِيمًا مَعَ غُنَّةْ."], "İhfa": ["h8", "الْإِخْفَاءْ. النُّونُ السَّاكِنَةُ أَوِ التَّنْوِينُ قَبْلَ حُرُوفِ الْإِخْفَاءْ، تُخْفَى مَعَ غُنَّةْ."], "Dudak İ.": ["h9", "الْإِخْفَاءُ الشَّفَوِيُّ. الْمِيمُ السَّاكِنَةُ قَبْلَ الْبَاءْ، تُخْفَى مَعَ غُنَّةْ."], "İ.Misl.": ["h10", "إِدْغَامُ الْمِثْلَيْنْ. الْمِيمُ السَّاكِنَةُ قَبْلَ الْمِيمْ، تُدْغَمُ فِيهَا مَعَ غُنَّةْ."], "İ.Mütec.": ["h11", "إِدْغَامُ الْمُتَجَانِسَيْنْ. حَرْفَانِ مِنْ مَخْرَجٍ وَاحِدْ، مِثْلُ التَّاءِ وَالطَّاءْ، فَيُدْغَمُ الْأَوَّلُ فِي الثَّانِي."], "İ.Mütek.": ["h12", "إِدْغَامُ الْمُتَقَارِبَيْنْ. حَرْفَانِ مَخْرَجُهُمَا قَرِيبْ، مِثْلُ اللَّامِ وَالرَّاءْ، أَوِ الْقَافِ وَالْكَافْ، فَيُدْغَمُ الْأَوَّلُ فِي الثَّانِي."], "Kalkale": ["h13", "الْقَلْقَلَةْ. إِذَا سَكَنَ حَرْفٌ مِنْ حُرُوفِ الْقَلْقَلَةْ، نُطِقَ بِنَبْرَةٍ خَفِيفَةْ."]};
  /* Deutsche Übersetzung derselben Erklärung (je Aufnahme-Datei). Ton rezitieren/de/<datei>.mp3 (Piper Thorsten) liest GENAU diesen Text. */
  var RDE = {"m0": "Die notwendige Dehnung. Nach dem Dehnungsbuchstaben folgt ein ursprüngliches Sukūn oder eine Schadda, deshalb wird sechs Zählzeiten lang gedehnt.", "m1": "Die verbundene und die getrennte Dehnung. Nach dem Dehnungsbuchstaben folgt ein Hamza, deshalb wird vier oder fünf Zählzeiten lang gedehnt.", "m2": "Die Dehnung wegen des Anhaltens und die weiche Dehnung. Wenn du auf dem Wort anhältst, wird zwei, vier oder sechs Zählzeiten lang gedehnt.", "m3": "Eine natürliche Dehnung, die mit einem kleinen Zeichen geschrieben wird, zum Beispiel mit dem kleinen Alif oder als Verbindungs-Dehnung. Sie wird zwei Zählzeiten lang gedehnt.", "m4": "Die Ghunna. Ein Klang aus der Nase, zwei Zählzeiten lang. Sie kommt beim Verbergen, bei der Verschmelzung mit Ghunna und bei der Umwandlung vor, außerdem bei Nūn und Mīm mit Schadda.", "m5": "Die schwere Aussprache. Die erhobenen Buchstaben werden schwer ausgesprochen, sodass sie den Mund füllen. Das gilt auch für das schwere Rā.", "m6": "Die Qalqala. Wenn ein Qalqala-Buchstabe ein Sukūn trägt, wird er mit einem leichten Nachhall ausgesprochen.", "m7": "Buchstaben, die nicht ausgesprochen werden. Sie werden geschrieben, aber nicht gelesen, zum Beispiel das Verbindungs-Hamza mitten im Satz, das Lām vor einem Sonnenbuchstaben und der Buchstabe, der ganz verschmolzen wird.", "h1": "Die natürliche Dehnung. Ein Alif nach Fatha, ein Wāw nach Damma oder ein Yā nach Kasra wird zwei Zählzeiten lang gedehnt.", "h2": "Die pflichtmäßige verbundene Dehnung. Der Dehnungsbuchstabe und das Hamza stehen im selben Wort, deshalb wird vier oder fünf Zählzeiten lang gedehnt.", "h3": "Die erlaubte getrennte Dehnung. Der Dehnungsbuchstabe steht am Ende des Wortes und das Hamza am Anfang des nächsten Wortes, deshalb wird vier oder fünf Zählzeiten lang gedehnt.", "h4": "Die notwendige Dehnung. Nach dem Dehnungsbuchstaben folgt ein ursprüngliches Sukūn oder eine Schadda, deshalb wird sechs Zählzeiten lang gedehnt.", "h5": "Die Verschmelzung mit Ghunna. Ein Nūn mit Sukūn oder ein Tanwīn vor Yā, Nūn, Mīm oder Wāw wird mit Ghunna verschmolzen.", "h6": "Die Verschmelzung ohne Ghunna. Ein Nūn mit Sukūn oder ein Tanwīn vor Lām oder Rā wird ganz und ohne Ghunna verschmolzen.", "h7": "Die Umwandlung. Ein Nūn mit Sukūn oder ein Tanwīn vor Bā wird mit Ghunna in ein Mīm umgewandelt.", "h8": "Das Verbergen. Ein Nūn mit Sukūn oder ein Tanwīn vor einem der Verbergungs-Buchstaben wird mit Ghunna verborgen.", "h9": "Das Verbergen mit den Lippen. Ein Mīm mit Sukūn vor Bā wird mit Ghunna verborgen.", "h10": "Die Verschmelzung gleicher Buchstaben. Ein Mīm mit Sukūn vor einem Mīm wird mit Ghunna in dieses verschmolzen.", "h11": "Die Verschmelzung verwandter Buchstaben. Zwei Buchstaben haben dieselbe Aussprachestelle, zum Beispiel das Tā und das schwere Tā. Der erste wird in den zweiten verschmolzen.", "h12": "Die Verschmelzung naher Buchstaben. Zwei Buchstaben haben eine nahe Aussprachestelle, zum Beispiel Lām und Rā oder Qāf und Kāf. Der erste wird in den zweiten verschmolzen.", "h13": "Die Qalqala. Wenn ein Qalqala-Buchstabe ein Sukūn trägt, wird er mit einem leichten Nachhall ausgesprochen."};
  function rKey(r) { return r === 'm1a' ? 'M.Mut.' : r === 'm1b' ? 'M.Mun.' : r; }
  var arA = null, arB = null;
  function arStop() { if (arA) { arA.pause(); arA.onended = arA.onerror = null; } if (arB) arB.classList.remove('on'); arB = null; }
  function arPlay(r, b, de) {
    var x = RAR[rKey(r)]; if (!x) return;
    if (arB === b) { arStop(); return; }
    arStop(); A.stopOthers(); stopPlay(true);
    arA = arA || new Audio(); arA.src = de ? 'rezitieren/de/' + x[0] + '.mp3?v=d1' : 'rezitieren/ar/' + x[0] + '.mp3?v=a1'; arB = b; b.classList.add('on');
    arA.onended = arStop; arA.onerror = function () { arStop(); toast(de ? 'Die deutsche Erklärung konnte nicht geladen werden.' : 'Die arabische Erklärung konnte nicht geladen werden.'); };
    var pr = arA.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  // Deutsche Wortbedeutung (aus dem Englischen von quran.com übertragen), Ton: Piper Thorsten
  function wmPlay(h, b) {
    if (arB === b) { arStop(); return; }
    arStop(); A.stopOthers(); stopPlay(true);
    arA = arA || new Audio(); arA.src = 'rezitieren/wde/a/' + h + '.mp3?v=w1'; arB = b; b.classList.add('on');
    arA.onended = arStop; arA.onerror = function () { arStop(); toast('Die Wortbedeutung konnte nicht geladen werden.'); };
    var pr = arA.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  function wmHash(t) { var h = 0x811c9dc5; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  var wdWait = {};
  function needWD(s, cb) {
    if (window.HWD && window.HWD[s]) return cb(true);
    if (wdWait[s]) { wdWait[s].push(cb); return; }
    wdWait[s] = [cb];
    loadScript('rezitieren/wde/' + s + '.js?v=w1', function () { var l = wdWait[s]; wdWait[s] = null; l.forEach(function (f) { f(!!(window.HWD && window.HWD[s])); }); });
  }
  function ruleAr(r) {
    var x = RAR[rKey(r)]; if (!x) return '';
    var de = RDE[x[0]];
    return '<p class="hz-arx" dir="rtl" lang="ar">' + esc(x[1]) + '</p>' + (de ? '<p class="hz-dex" lang="de">' + esc(de) + '</p>' : '') +
      '<div class="hz-acts two hz-arbs"><button class="hz-btn ghost hz-arb" data-act="ar-say" data-r="' + esc(r) + '">' + ic('spk') + ' Arabisch anhören</button>' +
      (de ? '<button class="hz-btn ghost hz-arb" data-act="de-say" data-r="' + esc(r) + '">' + ic('spk') + ' Deutsch anhören</button>' : '') + '</div>';
  }
  function ruleLi(r, ar) {
    var xa = ar ? ruleAr(r) : '';
    if (r === 'm1a' || r === 'm1b') { var y = MED[1], mt = r === 'm1a'; return '<li><i style="background:' + y.c + '"></i><div><b>' + (mt ? 'Verbundene Dehnung' : 'Getrennte Dehnung') + '</b><small class="hz-lt">' + (mt ? 'Medd-i muttasıl' : 'Medd-i munfasıl') + '</small><p>' + (mt ? 'Dehnungsbuchstabe und Hamza im selben Wort: ' : 'Dehnungsbuchstabe am Wortende, Hamza am Anfang des nächsten Wortes: ') + esc(y.d) + '</p>' + xa + '</div></li>'; }
    if (/^m\d$/.test(r)) { var x = MED[+r.slice(1)]; return '<li><i style="background:' + x.c + '"></i><div><b>' + esc(x.t) + '</b><small class="hz-lt">' + esc(x.s) + '</small><p>' + esc(x.d) + '</p>' + xa + '</div></li>'; }
    return '<li><i style="background:' + ruleColor(r) + '"></i><div><b>' + esc(RN[r]) + '</b><small class="hz-lt">' + esc(RT[r]) + '</small><p>' + esc(A.KDESC[r] || '') + '</p>' + xa + '</div></li>';
  }

  /* ---------- Daten ---------- */
  function loadScript(src, cb) { var sc = document.createElement('script'); sc.src = src; sc.onload = function () { cb(true); }; sc.onerror = function () { cb(false); }; document.head.appendChild(sc); }
  var qWait = null;
  function needQ(cb) {
    if (Q) return cb(true);
    if (qWait) { qWait.push(cb); return; }
    qWait = [cb];
    loadScript('rezitieren/q.js?v=h1', function (ok) {
      if (ok && window.HQ) { Q = M.build(window.HQ, KSN); Q.hzv = window.HQ.hz.map(function (k) { return Q.kv[k]; }); }
      var l = qWait; qWait = null; l.forEach(function (f) { f(!!Q); });
    });
  }
  var wWait = {};
  function needW(s, cb) {
    if (window.HW && window.HW[s]) return cb(true);
    if (wWait[s]) { wWait[s].push(cb); return; }
    wWait[s] = [cb];
    loadScript('rezitieren/w/' + s + '.js?v=h1', function () { var l = wWait[s]; wWait[s] = null; l.forEach(function (f) { f(!!(window.HW && window.HW[s])); }); });
  }
  function needSet(set, cb) { A.kLoadD(set, cb); }
  function withVerse(k, cb) { // Diyanet-Text des Verses (Juz-Datei) laden
    var s = +k.split(':')[0], a = +k.split(':')[1], p = A.kPageOf(s, a), set = A.kSetOf(p);
    needSet(set, function (ok) { if (!ok) return cb(false); cb(true, set, p); });
  }
  function wordsOf(k, set) { var o = K.set; K.set = set || K.set; var W = A.kWords(k); K.set = o; return W.w; }
  function hizbOf(key) { if (!Q) return 0; var vi = Q.kv[key], h = 0; while (h + 1 < Q.hzv.length && Q.hzv[h + 1] <= vi) h++; return h + 1; }
  function gOf(key, d) { // Wortplatz der Anzeige -> fortlaufende Wortnummer
    if (!Q) return -1; var vi = Q.kv[key]; if (vi === undefined) return -1;
    for (var x = Q.vs[vi]; x < Q.vs[vi + 1]; x++) if (Q.d[x] === +d) return x;
    return -1;
  }
  function ref(k) { var p = k.split(':'); return A.sname(+p[0]) + ' ' + k; }
  function nextKey(k, d) {
    var p = k.split(':'), s = +p[0], a = +p[1] + (d || 1);
    if (a < 1) { s--; if (s < 1) return null; a = KSN[s]; }
    if (a > KSN[s]) { s++; a = 1; if (s > 114) return null; }
    return s + ':' + a;
  }
  function cmpKey(x, y) { var a = x.split(':'), b = y.split(':'); return (+a[0] - +b[0]) || (+a[1] - +b[1]); }

  /* ---------- Zustand ---------- */
  var H = { page: 0, sel: null, mode: null, hide: false, st: {}, cur: -1, mist: [], play: null };
  /* Fehler-Verlauf: jedes Wort, das je nicht gepasst hat (Sure:Vers/Wort), wie oft und wann zuletzt. H.mist = nur diese Sitzung */
  var EH = null;
  try { EH = JSON.parse(store('elifba-h-err') || 'null'); } catch (e) { EH = null; }
  if (!EH || typeof EH !== 'object') {
    EH = {}; var old = []; try { old = JSON.parse(store('elifba-h-mist') || '[]') || []; } catch (e) {}
    old.forEach(function (m) { if (m && m.k) EH[m.k + '/' + m.w] = { k: m.k, w: m.w, n: 1, t: m.t, said: m.said || '', f: 0, l: 0 }; });
  }
  function saveEH() {
    var ks = Object.keys(EH);
    if (ks.length > 3000) ks.sort(function (a, b) { return (EH[a].l || 0) - (EH[b].l || 0); }).slice(0, ks.length - 3000).forEach(function (x) { delete EH[x]; });
    store('elifba-h-err', JSON.stringify(EH));
  }
  function ehCount() { return Object.keys(EH).length; }
  saveEH();
  function bms() { try { return JSON.parse(store('elifba-h-bm') || '[]') || []; } catch (e) { return []; } }
  function learnDb() { try { return JSON.parse(store('elifba-h-learn') || '{}') || {}; } catch (e) { return {}; } }
  function saveLearn(d) { store('elifba-h-learn', JSON.stringify(d)); }

  /* ---------- Gerüst ---------- */
  var ICON = {
    menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
    bm: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" class="f"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z" class="f"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.5" class="f"/></svg>',
    test: '<svg viewBox="0 0 24 24"><path d="M9 11.5l2.2 2.2L15.5 9"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/></svg>',
    learn: '<svg viewBox="0 0 24 24"><path d="M12 6.5c-1.8-1.4-4.6-2-8-2v13c3.4 0 6.2.6 8 2 1.8-1.4 4.6-2 8-2v-13c-3.4 0-6.2.6-8 2zM12 6.5v13"/></svg>',
    tr: '<svg viewBox="0 0 24 24"><path d="M3.5 5.5h9M8 3.5v2M5 5.5c.8 3.2 3 5.6 6 7M11 5.5c-.8 3.6-3.4 6.6-7 8"/><path d="M12.5 20.5l4-9.5 4 9.5M14 17h5"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeoff: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20 20 4"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6M12 17h.01"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.6" class="f"/><circle cx="12" cy="12" r="1.6" class="f"/><circle cx="12" cy="19" r="1.6" class="f"/></svg>',
    wave: '<svg viewBox="0 0 24 24"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>',
    spk: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M12 6.5c-1.8-1.4-4.6-2-8-2v13c3.4 0 6.2.6 8 2 1.8-1.4 4.6-2 8-2v-13c-3.4 0-6.2.6-8 2zM12 6.5v13"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    head: '<svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4.5" height="6.5" rx="1.6"/><rect x="16" y="14" width="4.5" height="6.5" rx="1.6"/></svg>',
    rec: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4" class="f"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 13.5h9l1-13.5"/></svg>'
  };
  function ic(n) { return '<span class="hz-ic" aria-hidden="true">' + ICON[n] + '</span>'; }

  document.body.classList.add('hz-on');
  var pl = document.getElementById('player'); if (pl) pl.classList.add('koff');
  var bar = document.createElement('div'); bar.className = 'hz-bar'; bar.id = 'hz-bar';
  bar.innerHTML = '<div class="hz-status" id="hz-status" hidden><div class="hz-st-i"><b id="hz-st-t"></b><span id="hz-st-s"></span></div><button class="hz-st-x" id="hz-st-x" aria-label="Beenden">' + ic('x') + '</button></div>' +
    '<div class="hz-bar-in"><div class="hz-tools">' +
    '<button class="hz-tool hz-fbtn" id="hz-err" aria-label="Fehler ansehen">Fehler<span class="hz-cnt" id="hz-cnt" hidden></span></button>' +
    '<button class="hz-tool" id="hz-trb" aria-label="Deutsche Bedeutung ein- oder ausblenden" aria-pressed="false">' + ic('tr') + '</button>' +
    '<button class="hz-tool" id="hz-hide" aria-label="Text verdecken zum Auswendig-Aufsagen" aria-pressed="false">' + ic('eye') + '</button>' +
    '<button class="hz-tool" id="hz-recs" aria-label="Meine Aufnahmen anhören">' + ic('head') + '</button>' +
    '<button class="hz-tool" id="hz-help" aria-label="Tajwīd-Farben erklärt">' + ic('help') + '</button>' +
    '</div><button class="hz-fab" id="hz-fab" aria-label="Hören, Rezitieren, Test, Auswendig lernen" aria-expanded="false">' + ic('mic') + '</button></div>' +
    '<div class="hz-menu" id="hz-menu" hidden>' +
    '<button data-m="listen"><span>Hören</span>' + ic('play') + '</button>' +
    '<button data-m="recite"><span>Rezitieren</span>' + ic('mic') + '</button>' +
    '<button data-m="hide"><span>Verdeckt rezitieren</span>' + ic('eyeoff') + '</button>' +
    '<button data-m="test"><span>Test</span>' + ic('test') + '</button>' +
    '<button data-m="learn"><span>Auswendig lernen</span>' + ic('learn') + '</button>' +
    '<button data-m="rec"><span>Nur aufnehmen</span>' + ic('rec') + '</button></div>';
  document.body.appendChild(bar);
  var $ = function (id) { return document.getElementById(id); };
  var gear = $('open-set'); if (gear) gear.onclick = settings;

  /* ---------- Blatt (Fenster) ---------- */
  function sheet(title, html, cls) {
    closeSheet();
    var v = document.createElement('div'); v.className = 'hz-sheet' + (cls ? ' ' + cls : '');
    v.innerHTML = '<div class="hz-sh-in" role="dialog" aria-label="' + esc(title) + '"><div class="hz-sh-h"><b>' + esc(title) + '</b><button class="hz-sh-x" aria-label="Schließen">' + ic('x') + '</button></div><div class="hz-sh-b">' + html + '</div></div>';
    document.body.appendChild(v);
    v.addEventListener('click', function (ev) { if (ev.target === v || ev.target.closest('.hz-sh-x')) closeSheet(); });
    return v;
  }
  function closeSheet() { var o = document.querySelector('.hz-sheet'); if (o) o.remove(); arStop(); }
  function toast(t, ms) {
    var o = document.querySelector('.hz-toast'); if (o) o.remove();
    var n = document.createElement('div'); n.className = 'hz-toast'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n);
    setTimeout(function () { n.remove(); }, ms || 3200);
  }

  /* ---------- Seite zeichnen ---------- */
  function firstKey(p) { var L = A.kStartList(p); return L.length ? L[0][0] + ':' + L[0][1] : '1:1'; }
  function pageKeys(p) { return A.kStartList(p).map(function (x) { return x[0] + ':' + x[1]; }); }
  function render(p, keepScroll) {
    p = Math.max(1, Math.min(KLAST, p));
    var set = A.kSetOf(p);
    if (!(window.DIY && window.DIY[set])) {
      app.innerHTML = '<p class="hint kload">Seite wird geladen …</p>';
      needSet(set, function (ok) { if (!ok) { app.innerHTML = '<div class="stale"><b>Diese Seite konnte nicht geladen werden.</b> Bitte Internetverbindung prüfen.</div>'; return; } render(p, keepScroll); });
      return;
    }
    K.set = set; K.page = p; H.page = p;
    var y = window.scrollY, fk = firstKey(p), s = +fk.split(':')[0];
    var hk = H.sel ? H.sel.k : fk;
    var head = '<div class="hz-head"><button class="hz-hb" id="hz-list" aria-label="Suren und Juz">' + ic('menu') + '</button>' +
      '<button class="hz-title" id="hz-tt"><span class="hz-tt-i"><b>' + esc(A.sname(s)) + '</b><small>Seite ' + p + ' | Juz ' + A.kJuz(p) + ' | Hizb <span id="hz-hz">' + (Q ? hizbOf(hk) : '…') + '</span></small></span>' +
      '<span class="hz-bmk' + (bms().indexOf(hk) > -1 ? ' on' : '') + '" id="hz-bm" role="button" aria-label="Lesezeichen">' + ic('bm') + '</span></button>' +
      '<button class="hz-hb" id="hz-search" aria-label="Suchen">' + ic('search') + '</button></div>';
    var body = P.view === 'vers' ? versesHtml(p) : mushafHtml(p);
    var nav = '<div class="knav hz-nav"><button class="kpn" id="hz-next"' + (p >= KLAST ? ' disabled' : '') + '>‹ Nächste</button>' +
      '<button class="kpos" id="hz-pos" aria-label="Seite wählen">' + p + ' <small>/ ' + KLAST + '</small></button>' +
      '<button class="kpn" id="hz-prev"' + (p <= 1 ? ' disabled' : '') + '>Vorherige ›</button></div>';
    app.innerHTML = head + '<div id="hz-body" class="hz-body hz-' + P.view + '">' + body + '</div>' + nav;
    if (P.view === 'mushaf') { A.kFitD(); }
    else { app.querySelector('.hz-body').style.setProperty('--hzs', P.size); }
    if (P.tr) trFill(p);
    paint();
    store('elifba-h-pos', JSON.stringify({ p: p, k: H.sel ? H.sel.k : null }));
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#p' + p);
    document.title = 'Rezitieren · Seite ' + p + ' · Elif Ba Ikra';
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
    if (!Q) needQ(function () { var e = $('hz-hz'); if (e) e.textContent = hizbOf(hk); });
    prefetch(p);
  }
  function prefetch(p) { [p + 2, p - 2].forEach(function (q) { var k = A.kSetOf(q); if (k && !(window.DIY && window.DIY[k])) needSet(k, function () {}); }); }
  function mushafHtml(p) {
    return '<div class="mwrap"><div class="mpage dpage book hz-w" dir="rtl" lang="ar">' + A.kDiyBook(p) + '<div class="mno' + (p % 2 ? ' odd' : ' even') + '">' + A.arnum(p) + '</div></div></div>' +
      (P.tr ? '<div class="hz-trl" id="hz-trl" lang="de"></div>' : '');
  }
  function versesHtml(p) {
    var h = '';
    pageKeys(p).forEach(function (k) {
      var q = k.split(':'), s = +q[0], a = +q[1];
      if (a === 1) {
        h += '<div class="hz-sura"><span class="ar">سُورَةُ ' + (A.KNAME_AR[s] || '') + '</span><small>' + esc(A.sname(s)) + ' · ' + KSN[s] + ' Verse</small></div>';
        if (s !== 1 && s !== 9) h += '<div class="hz-bas ar">' + 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ' + '</div>';
      }
      var W = wordsOf(k);
      h += '<article class="hz-v" data-a="' + k + '"><div class="hz-vh"><span class="hz-vn">' + k + '</span><button class="hz-more" data-a="' + k + '" aria-label="Mehr zu Vers ' + k + '">' + ic('more') + '</button></div>' +
        '<p class="hz-ar hz-w" dir="rtl" lang="ar">' + W.map(function (w, i) { return '<span class="t" data-a="' + k + '" data-w="' + i + '">' + w + '</span>'; }).join(' ') +
        ' <span class="dn" data-a="' + k + '" role="button" aria-label="Vers ' + k + ' anhören"><b>' + A.kArNum(a) + '</b></span></p>' +
        (P.tr ? '<p class="hz-de" lang="de" data-de="' + k + '"></p>' : '') + '</article>';
    });
    return '<div class="dpage hz-vlist">' + h + '</div>';
  }
  function trFill(p) {
    var ks = pageKeys(p), js = [];
    ks.forEach(function (k) { var q = k.split(':'), j = A.kDeJuz(+q[0], +q[1]); if (js.indexOf(j) < 0) js.push(j); });
    A.kDeLoad(js, function () {
      if (H.page !== p) return;
      if (P.view === 'vers') { [].forEach.call(app.querySelectorAll('.hz-de'), function (e) { var q = e.dataset.de.split(':'); e.textContent = A.kDeText(+q[0], +q[1]); }); return; }
      var box = $('hz-trl'); if (!box) return;
      box.innerHTML = '<h3 class="ktrh">Bedeutung auf Deutsch</h3>' + ks.map(function (k) { var q = k.split(':'); return '<p class="ktv" data-a="' + k + '"><span class="ktn">' + esc(ref(k)) + '</span> ' + esc(A.kDeText(+q[0], +q[1])) + '</p>'; }).join('') +
        '<p class="ktrq">Übersetzung: Frank Bubenheim und Nadeem Elyas. Sie gibt die Bedeutung wieder und ersetzt den arabischen Wortlaut nicht.</p>';
    });
  }
  function go(p, keep) { if (p < 1 || p > KLAST) return; render(p, keep); }

  /* Wortzustände malen: 1 richtig, 2 falsch, 3 ausgelassen; verdecken; aktuelles Wort */
  function paint() {
    var hideOn = H.hide || H.mode === 'test' || (H.mode === 'learn' && L && L.hide);
    var spans = app.querySelectorAll('.hz-w .t[data-w]');
    var curKey = H.cur >= 0 && Q ? Q.keys[Q.v[H.cur]] : null, curD = H.cur >= 0 && Q ? Q.d[H.cur] : -1;
    var plK = H.play && H.play.k, plW = H.play ? H.play.w : -1;
    for (var i = 0; i < spans.length; i++) {
      var e = spans[i], k = e.dataset.a, d = +e.dataset.w, gx = Q ? gOf(k, d) : -1, st = gx >= 0 ? H.st[gx] || 0 : 0;
      e.classList.toggle('hw-ok', st === 1); e.classList.toggle('hw-bad', st === 2); e.classList.toggle('hw-miss', st === 3);
      var hid = hideOn && !st;
      if (hid && H.mode === 'learn' && L && L.half) hid = d % 2 === 1;
      if (hid && L && L.scope && (cmpKey(k, L.scope[0]) < 0 || cmpKey(k, L.scope[1]) > 0)) hid = false;
      if (hid && H.mode === 'test' && T && T.scope && (cmpKey(k, T.scope[0]) < 0 || cmpKey(k, T.scope[1]) > 0)) hid = false;
      if (hid && H.mode === 'test' && T && T.show && T.show[gx]) hid = false;
      e.classList.toggle('hw-hid', hid);
      e.classList.toggle('hw-old', P.eold && !st && !hid && !!EH[k + '/' + d]);
      e.classList.toggle('hw-cur', P.cur && k === curKey && d === curD);
      e.classList.toggle('hw-pl', k === plK && d === plW);
      e.classList.toggle('sel', !!(H.sel && H.sel.k === k && H.sel.w === d && !H.mode && document.querySelector('.hz-sheet')));
    }
    [].forEach.call(app.querySelectorAll('.hz-v'), function (v) { v.classList.toggle('pl', !!(H.play && H.play.k === v.dataset.a)); });
    var n = ehCount(), c = $('hz-cnt'); if (c) { c.hidden = !n; c.textContent = n > 999 ? '999+' : n; }
    var hb = $('hz-hide'); if (hb) { hb.innerHTML = ic(H.hide ? 'eyeoff' : 'eye'); hb.classList.toggle('on', H.hide); hb.setAttribute('aria-pressed', String(H.hide)); }
    var tb = $('hz-trb'); if (tb) { tb.classList.toggle('on', P.tr); tb.setAttribute('aria-pressed', String(P.tr)); }
  }
  function scrollToWord(k, d) {
    var e = app.querySelector('.hz-w .t[data-a="' + k + '"][data-w="' + d + '"]') || app.querySelector('.hz-w .t[data-a="' + k + '"]');
    if (!e) return;
    var r = e.getBoundingClientRect(), barH = bar.offsetHeight + 20;
    if (r.top < 110 || r.bottom > window.innerHeight - barH) window.scrollTo({ top: r.top + window.scrollY - window.innerHeight * 0.35, behavior: 'smooth' });
  }
  function headUpd(k) { // Kopfzeile: Sure und Hizb der aktuellen Stelle
    var t = app.querySelector('.hz-tt-i b'), s = +k.split(':')[0]; if (t && t.textContent !== A.sname(s)) t.textContent = A.sname(s);
    var hz = $('hz-hz'); if (hz && Q) hz.textContent = hizbOf(k);
    var bm = $('hz-bm'); if (bm) bm.classList.toggle('on', bms().indexOf(k) > -1);
  }
  function show(k, d, cb) { // zu Vers k (Wort d) blättern
    var q = k.split(':'), p = A.kPageOf(+q[0], +q[1]); if (!p) return;
    if (p !== H.page) { var set = A.kSetOf(p); needSet(set, function () { render(p); headUpd(k); paint(); scrollToWord(k, d || 0); if (cb) cb(); }); return; }
    headUpd(k); paint(); scrollToWord(k, d || 0); if (cb) cb();
  }

  /* ---------- Hören: Kapiteldatei von al-Ḥuṣarī, Wort für Wort markiert ---------- */
  var au = new Audio(); au.preload = 'auto';
  var PL = null, plTimer = null;
  function stopPlay(quiet) {
    clearInterval(plTimer); plTimer = null; au.pause(); PL = null; H.play = null;
    if (!quiet) { paint(); status(); }
  }
  function playRange(from, to, opt) {
    opt = opt || {};
    A.stopOthers(); arStop(); stopPlay(true); stopRec(true);
    var s = +from.split(':')[0];
    needW(s, function (ok) {
      if (!ok) { toast('Die Aufnahme konnte nicht geladen werden. Bitte Internetverbindung prüfen.'); return; }
      var Wd = window.HW[s];
      PL = { s: s, k: from, to: to, rep: 1, reps: opt.reps || P.reps, onEnd: opt.onEnd || null, label: opt.label || 'Hören', word: opt.word || null };
      au.src = Wd.f; au.playbackRate = P.rate;
      var v = Wd.v[from.split(':')[1]], startAt = opt.word ? opt.word[0] : v[0];
      var go2 = function () { try { au.currentTime = startAt / 1000; } catch (e) {} au.play().catch(function () { toast('Abspielen nicht möglich. Bitte Internetverbindung prüfen.'); }); };
      if (au.readyState >= 1) go2(); else au.addEventListener('loadedmetadata', function once() { au.removeEventListener('loadedmetadata', once); go2(); });
      clearInterval(plTimer); plTimer = setInterval(plTick, 30);
      if (!opt.word) { H.mode = H.mode || null; }
      status();
    });
  }
  function plTick() {
    if (!PL) return;
    var Wd = window.HW[PL.s], t = au.currentTime * 1000;
    if (PL.word) { if (t >= PL.word[1]) { au.pause(); var f = PL.onEnd; stopPlay(); if (f) f(); } return; }
    var a = +PL.k.split(':')[1], v = Wd.v[a]; if (!v) return;
    if (t >= v[1] - 15) { // Versende
      if (PL.rep < PL.reps) { PL.rep++; au.currentTime = v[0] / 1000; return; }
      if (PL.k === PL.to) { au.pause(); var cb = PL.onEnd; stopPlay(); if (cb) cb(); return; }
      var nk = nextKey(PL.k);
      if (!nk) { stopPlay(); return; }
      if (+nk.split(':')[0] !== PL.s) { // nächste Sure: neue Datei
        var to = PL.to, cb2 = PL.onEnd, rp = PL.reps, lb = PL.label;
        stopPlay(true); playRange(nk, to, { reps: rp, onEnd: cb2, label: lb }); return;
      }
      PL.k = nk; PL.rep = 1; v = Wd.v[nk.split(':')[1]];
      if (Math.abs(t - v[0]) > 400) au.currentTime = v[0] / 1000;
    }
    var w = -1; v[2].forEach(function (x, i) { if (x && t >= x[0] - 20 && t < x[1]) w = i; });
    if (!H.play || H.play.k !== PL.k || H.play.w !== w) {
      var pageChange = H.play && H.play.k !== PL.k;
      H.play = { k: PL.k, w: w };
      var q = PL.k.split(':'), p = A.kPageOf(+q[0], +q[1]);
      if (p !== H.page) { if (P.turn) show(PL.k, w); } else { headUpd(PL.k); paint(); if (pageChange || w === 0) scrollToWord(PL.k, Math.max(0, w)); }
      status();
    }
  }
  au.addEventListener('pause', function () { status(); });
  au.addEventListener('play', function () { status(); });
  au.addEventListener('error', function () { if (PL) { toast('Die Aufnahme konnte nicht geladen werden.'); stopPlay(); } });
  function rangeEnd(k) {
    var q = k.split(':'), s = +q[0];
    if (P.until === 'page') { var ks = pageKeys(A.kPageOf(s, +q[1])); return ks[ks.length - 1]; }
    if (P.until === 'end') return '114:6';
    return s + ':' + KSN[s];
  }
  function playWord(k, d) {
    var s = +k.split(':')[0];
    needW(s, function (ok) {
      var v = ok && window.HW[s].v[k.split(':')[1]], w = v && v[2][d];
      if (!w) { toast('Für dieses Wort gibt es keinen genau passenden Ausschnitt.'); return; }
      playRange(k, k, { word: w, label: 'Wort' });
    });
  }

  /* ---------- Spracherkennung ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var STT = {
    kind: function () { return window.AndroidSTT ? 'android' : SR ? 'web' : null; },
    on: false, rec: null, cb: null,
    start: function (cb) {
      this.cb = cb; this.on = true;
      if (window.AndroidSTT) { window.__stt = function (kind, text) { if (!STT.on) return; STT.android(kind, text); }; window.AndroidSTT.start('ar-SA'); return; }
      this.web();
    },
    web: function () {
      var r = new SR(); this.rec = r;
      r.lang = 'ar-SA'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
      r.onresult = function (ev) {
        var fin = '', tmp = '';
        for (var i = 0; i < ev.results.length; i++) { var x = ev.results[i][0].transcript; if (ev.results[i].isFinal) fin += ' ' + x; else tmp += ' ' + x; }
        if (STT.cb) STT.cb('res', fin, tmp);
      };
      r.onerror = function (ev) { if (STT.cb) STT.cb('err', ev.error || ''); if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture') STT.on = false; };
      r.onend = function () { if (STT.cb) STT.cb('end'); if (STT.on && STT.rec === r) { try { STT.web(); } catch (e) { STT.on = false; if (STT.cb) STT.cb('stop'); } } else if (STT.cb && !STT.on) STT.cb('stop'); };
      try { r.start(); } catch (e) { this.on = false; if (this.cb) this.cb('err', 'start'); }
    },
    android: function (kind, text) {
      if (kind === 'p') this.cb('res', '', text || '');
      else if (kind === 'f') { this.cb('res', text || '', ''); this.cb('end'); }
      else if (kind === 'e') { this.cb('err', text || ''); if (text === 'not-allowed') { this.on = false; this.cb('stop'); } }
      else if (kind === 'x') { this.on = false; this.cb('stop'); }
    },
    stop: function () {
      var was = this.on; this.on = false;
      if (window.AndroidSTT) { try { window.AndroidSTT.stop(); } catch (e) {} }
      if (this.rec) { var r = this.rec; this.rec = null; try { r.abort(); } catch (e) {} }
      return was;
    }
  };
  function noStt() {
    sheet('Spracherkennung fehlt', '<p>Dieser Browser kann keine Sprache erkennen. So geht es:</p><ul class="hz-ul"><li><b>Android:</b> die Elif-Ba-App (neueste Fassung) oder Google Chrome</li><li><b>iPhone/iPad:</b> Safari</li><li><b>PC:</b> Google Chrome oder Microsoft Edge</li></ul><p class="hz-note">Firefox hat keine Spracherkennung eingebaut.</p>');
  }

  /* Mitlesen: R = laufende Erkennung */
  var R = null;
  var actx = null;
  function beep() { // kurzer tiefer Ton „dut“ bei einem Fehler
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      actx = actx || new C(); if (actx.state === 'suspended') actx.resume();
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'sine'; o.frequency.value = 330; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.start(t); o.stop(t + 0.25);
    } catch (e) {}
  }
  function recStart(opt) {
    if (!STT.kind()) { noStt(); return false; }
    stopPlay(true); A.stopOthers();
    R = { anchor: opt.anchor, base: opt.anchor, skip: 0, locked: !!opt.locked, lo: opt.lo, hi: opt.hi, onWord: opt.onWord || null, onSession: opt.onSession || null, last: '', heard: '' , lost: 0};
    H.cur = R.base; paint();
    STT.start(function (type, fin, tmp) {
      if (!R) return;
      if (type === 'res') onHeard(fin, tmp);
      else if (type === 'end') { commit(); if (R && R.onSession) R.onSession(); }
      else if (type === 'err') {
        if (fin === 'not-allowed' || fin === 'service-not-allowed') { toast('Kein Zugriff auf das Mikrofon. Bitte in den Einstellungen des Geräts erlauben.', 5000); endMode(); }
        else if (fin === 'network') toast('Die Spracherkennung braucht eine Internetverbindung.', 4000);
        else if (fin === 'audio-capture') { if (RC.on) recOnlyFallback(); else { toast('Kein Mikrofon gefunden.'); endMode(); } }
        else if (fin === 'unavailable') { toast('Auf diesem Gerät ist keine Spracherkennung eingerichtet. Bitte die Google-App installieren oder aktualisieren.', 6000); endMode(); }
        else if (fin === 'language-not-supported') { toast('Arabisch wird von der Spracherkennung dieses Geräts nicht unterstützt.', 5000); endMode(); }
      }
      else if (type === 'stop') { if (RC.on && H.mode) { recOnlyFallback(); return; } if (H.mode) status(); }
    });
    var a0 = M.at(opt.anchor); rcStart(a0 ? a0.key : firstKey(H.page), H.mode);
    return true;
  }
  function stopRec(quiet) { if (R) { commit(); R = null; } STT.stop(); rcStop(); H.cur = -1; if (!quiet) paint(); }
  function onHeard(fin, tmp) {
    var all = M.words(fin + ' ' + tmp), T = all.slice(R.skip);
    R.heard = (fin + ' ' + tmp).trim();
    status();
    if (!T.length) return;
    var hi = R.hi !== undefined ? R.hi : Q.w.length;
    var r = M.align(T, R.base, Math.min(T.length + 25, hi - R.base), { thr: thr(), lead: R.base === R.anchor ? 4 : 2 });
    var good = r && (r.ok >= Math.max(1, r.n * 0.45));
    if (!good && !R.locked && T.length >= 4) {
      // vermutlich woanders: im ganzen Qur’ān suchen (bevorzugt in der Nähe)
      var tail = T.slice(-8), r2 = M.locate(tail, { near: R.base, thr: thr() });
      if (r2 && r2.unique && r2.ok >= Math.min(4, tail.length - 1)) {
        R.skip = all.length - tail.length; R.base = r2.g0; R.anchor = r2.g0;
        r = M.align(tail, R.base, tail.length + 25, { thr: thr(), lead: 6 });
        var at = M.at(r.first); if (at) toast('Gefunden: ' + ref(at.key));
        good = true;
      }
    }
    if (!r || !good) { R.lost++; if (R.lost === 3) status('Ich finde die Stelle noch nicht. Lies einfach weiter …'); return; }
    R.lost = 0; R.pending = r;
    // anzeigen (vorläufig)
    for (var x = r.first; x < r.end; x++) { var st = r.st[x - r.g0]; if (st) H.st[x] = st; }
    var newCur = r.end;
    if (R.hi !== undefined && newCur >= R.hi) newCur = R.hi;
    var moved = newCur !== H.cur; H.cur = newCur;
    if (moved) {
      var at2 = M.at(Math.min(H.cur, Q.w.length - 1));
      if (at2) { var q = at2.key.split(':'), p = A.kPageOf(+q[0], +q[1]); if (p !== H.page && P.turn) show(at2.key, at2.w); else { headUpd(at2.key); paint(); scrollToWord(at2.key, at2.w); } }
      if (at2) rcMark(at2.key, at2.w);
      if (R.onWord) R.onWord(r);
    }
  }
  function commit() {
    if (!R || !R.pending) return;
    var r = R.pending; R.pending = null;
    var newMist = 0;
    for (var x = r.first; x < r.end; x++) {
      var st = r.st[x - r.g0];
      if (st === 2 || st === 3) {
        var at = M.at(x); if (!at) continue;
        var dup = H.mist.some(function (m) { return m.g === x; });
        if (!dup) {
          var said = r.said[x - r.g0] || '', id = at.key + '/' + at.w, now = Date.now();
          H.mist.push({ g: x, k: at.key, w: at.w, t: st, said: said, ts: now }); newMist++;
          var e = EH[id] || (EH[id] = { k: at.key, w: at.w, n: 0, f: now });
          e.n++; e.l = now; e.t = st; e.said = said;
        }
      }
    }
    if (newMist) { saveEH(); if (P.buzz && navigator.vibrate) navigator.vibrate(120); if (P.beep) beep(); }
    R.base = H.cur; R.anchor = R.anchor; R.skip = 0;
    paint();
  }

  /* ---------- Modi ---------- */
  var T = null, L = null; // Test, Lernen
  function endMode(msg) {
    stopRec(true); stopPlay(true); rcStop();
    H.mode = null; T = null; L = null; closePanel();
    paint(); status(); if (msg) toast(msg);
  }
  function status(sub) {
    var box = $('hz-status'), fab = $('hz-fab');
    var listening = !!R && STT.on, playing = !!PL && !au.paused;
    var label = '', s2 = sub || '';
    if (H.mode === 'recite' || H.mode === 'single') { label = listening ? 'Ich höre zu …' : 'Rezitieren'; if (!s2) s2 = R && R.heard ? R.heard.split(' ').slice(-6).join(' ') : (H.mode === 'single' ? 'Lies den Vers vor.' : 'Fang irgendwo an zu lesen. Ich springe zur Stelle.'); }
    else if (H.mode === 'rec') { label = 'Aufnahme läuft ' + (RC.on ? '●' : '…'); if (!s2) s2 = 'Lies laut vor. Zum Beenden auf ■ tippen.'; }
    else if (H.mode === 'test') { label = 'Test' + (T ? ' · ' + T.title : ''); if (!s2) s2 = listening ? (R && R.heard ? R.heard.split(' ').slice(-6).join(' ') : 'Ich höre zu …') : ''; }
    else if (H.mode === 'learn') { label = 'Auswendig lernen' + (L ? ' · ' + ref(L.k) : ''); if (!s2) s2 = L ? L.stepName : ''; }
    else if (PL) { label = (playing ? 'Hören · ' : 'Pausiert · ') + (H.play ? ref(H.play.k) : ref(PL.k)); if (!s2) s2 = A.KREC + (PL.reps > 1 ? ' · jeder Vers ' + PL.reps + '×' : ''); }
    var on = !!label;
    if (box) { box.hidden = !on; $('hz-st-t').textContent = label; $('hz-st-s').textContent = s2; box.classList.toggle('live', listening || (H.mode === 'rec' && RC.on)); }
    if (fab) { fab.innerHTML = ic(on ? (PL && !H.mode ? (playing ? 'pause' : 'play') : 'stop') : 'mic'); fab.classList.toggle('live', listening); fab.setAttribute('aria-label', on ? 'Anhalten' : 'Hören, Rezitieren, Test, Auswendig lernen'); }
    document.body.classList.toggle('hz-busy', on);
  }

  function startRecite(fromKey, single) {
    needQ(function (ok) {
      if (!ok) { toast('Der Abgleich-Text konnte nicht geladen werden.'); return; }
      var k = fromKey || (H.sel ? H.sel.k : firstKey(H.page));
      H.st = {}; H.mode = single ? 'single' : 'recite';
      var g0 = M.vstart(k);
      var opt = { anchor: g0 };
      if (single) { opt.locked = true; opt.hi = M.vend(k); opt.onWord = function () { if (H.cur >= opt.hi) setTimeout(function () { singleDone(k); }, 300); }; }
      if (recStart(opt)) { status(); show(k, 0); }
      else H.mode = null;
    });
  }
  function singleDone(k) {
    if (H.mode !== 'single') return;
    commit(); stopRec(true);
    var a = M.vstart(k), b = M.vend(k), ok = 0, bad = [];
    for (var x = a; x < b; x++) { if (H.st[x] === 1) ok++; else bad.push(x); }
    H.mode = null; status(); paint();
    var W = null;
    withVerse(k, function (okv, set) {
      W = wordsOf(k, set);
      sheet('Ergebnis · ' + ref(k), '<p class="hz-big">' + (bad.length ? ok + ' von ' + (b - a) + ' Wörtern richtig' : 'Alles richtig gelesen. Māshāʾallāh!') + '</p>' +
        (bad.length ? '<p>Schau dir diese Wörter noch einmal an:</p><div class="hz-chips">' + bad.map(function (x) { return '<button class="hz-wchip quran hz-w" data-a="' + k + '" data-w="' + Q.d[x] + '">' + W[Q.d[x]] + '</button>'; }).join('') + '</div>' : '') +
        '<div class="hz-acts"><button class="hz-btn" data-act="again" data-a="' + k + '">' + ic('mic') + ' Noch einmal</button><button class="hz-btn ghost" data-act="listen1" data-a="' + k + '">' + ic('spk') + ' Vers anhören</button>' + rcBtn() + '</div>');
    });
  }

  /* Test */
  function testSheet() {
    var k = H.sel ? H.sel.k : firstKey(H.page), s = +k.split(':')[0];
    var v = sheet('Test', '<p class="hz-note">Zwei Arten, dich zu prüfen. Die App hört zu und zeigt dir jedes Wort, das stimmt.</p>' +
      '<div class="hz-opt"><b>Aus dem Gedächtnis</b><p>Der Text ist verdeckt. Du sagst die Verse auf, richtige Wörter erscheinen, Fehler werden rot.</p>' + rangePick('t1', s, 1, s, KSN[s]) + '<button class="hz-btn" data-act="t-mem">' + ic('mic') + ' Test starten</button></div>' +
      '<div class="hz-opt"><b>Wie geht es weiter?</b><p>Du siehst den Anfang eines zufälligen Verses und liest ab dort weiter bis zum Versende.</p>' +
      '<label class="hz-lab">Aus</label><select id="tw-scope" class="hz-sel"><option value="s">Sure ' + esc(A.sname(s)) + '</option><option value="j">Juz ' + A.kJuz(H.page) + '</option><option value="p">dieser Seite</option><option value="l">meinen gelernten Versen</option></select>' +
      '<label class="hz-lab">Fragen</label><select id="tw-n" class="hz-sel"><option>5</option><option selected>10</option><option>20</option></select>' +
      '<button class="hz-btn" data-act="t-next">' + ic('test') + ' Test starten</button></div>');
    bindRange(v, 't1');
  }
  function suraOpts(sel) { var o = ''; for (var i = 1; i <= 114; i++) o += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + i + ' · ' + esc(A.sname(i)) + '</option>'; return o; }
  function ayaOpts(s, sel) { var o = ''; for (var i = 1; i <= KSN[s]; i++) o += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>Vers ' + i + '</option>'; return o; }
  function rangePick(id, s, a, s2, a2) {
    return '<label class="hz-lab">Von</label><div class="hz-row2"><select class="hz-sel" id="' + id + '-fs">' + suraOpts(s) + '</select><select class="hz-sel" id="' + id + '-fa">' + ayaOpts(s, a) + '</select></div>' +
      '<label class="hz-lab">Bis</label><div class="hz-row2"><select class="hz-sel" id="' + id + '-ts">' + suraOpts(s2) + '</select><select class="hz-sel" id="' + id + '-ta">' + ayaOpts(s2, a2) + '</select></div>';
  }
  function bindRange(v, id) {
    var q = function (x) { return v.querySelector('#' + id + '-' + x); };
    q('fs').onchange = function () { var s = +this.value; q('fa').innerHTML = ayaOpts(s, 1); if (+q('ts').value < s) { q('ts').value = s; } q('ta').innerHTML = ayaOpts(+q('ts').value, KSN[+q('ts').value]); };
    q('ts').onchange = function () { var s = +this.value; q('ta').innerHTML = ayaOpts(s, KSN[s]); };
  }
  function readRange(v, id) {
    var q = function (x) { return +v.querySelector('#' + id + '-' + x).value; };
    var a = q('fs') + ':' + q('fa'), b = q('ts') + ':' + q('ta');
    if (cmpKey(b, a) < 0) { var t = a; a = b; b = t; }
    return [a, b];
  }
  function startMemTest(a, b) {
    needQ(function () {
      H.st = {}; H.mode = 'test'; T = { kind: 'mem', scope: [a, b], title: ref(a) + ' bis ' + b.replace(':', ':'), show: {} };
      var g0 = M.vstart(a), g1 = M.vend(b);
      T.g0 = g0; T.g1 = g1;
      var opt = { anchor: g0, locked: true, hi: g1, onWord: function () { if (H.cur >= g1) setTimeout(testDone, 400); } };
      if (recStart(opt)) { status(); show(a, 0); panel('<b>Test aus dem Gedächtnis</b><p>Sag die Verse ab ' + esc(ref(a)) + ' auf. Wenn du nicht weiterweißt:</p><div class="hz-acts"><button class="hz-btn ghost" data-act="hint">Nächstes Wort zeigen</button><button class="hz-btn" data-act="t-done">Fertig</button></div>'); }
    });
  }
  function testDone() {
    if (H.mode !== 'test' || !T) return;
    commit(); stopRec(true);
    var ok = 0, bad = 0, miss = 0, hints = Object.keys(T.show).length;
    for (var x = T.g0; x < T.g1; x++) { if (H.st[x] === 1) ok++; else if (H.st[x] === 2) bad++; else miss++; }
    var tot = T.g1 - T.g0, pct = Math.round(100 * ok / tot);
    var title = T.title; T.show = {}; H.mode = null; var sc = T.scope; T = null; closePanel(); status(); paint();
    var hist = []; try { hist = JSON.parse(store('elifba-h-tests') || '[]'); } catch (e) {}
    hist.push({ t: Date.now(), r: title, p: pct }); store('elifba-h-tests', JSON.stringify(hist.slice(-30)));
    sheet('Ergebnis', '<p class="hz-big">' + pct + ' %</p><p>' + ok + ' von ' + tot + ' Wörtern richtig' + (bad ? ', ' + bad + ' falsch' : '') + (miss ? ', ' + miss + ' nicht gesagt' : '') + (hints ? ', ' + hints + '× Hilfe' : '') + '.</p>' +
      '<p class="hz-note">Die falschen Stellen sind auf der Seite rot markiert und stehen unter „Fehler“.</p>' +
      '<div class="hz-acts"><button class="hz-btn" data-act="t-again" data-a="' + sc[0] + '" data-b="' + sc[1] + '">' + ic('mic') + ' Noch einmal</button><button class="hz-btn ghost" data-act="errs">Fehler ansehen</button>' + rcBtn() + '</div>');
  }
  function startNextTest(scope, n) {
    needQ(function () {
      var pool = [];
      if (scope === 'l') { var d = learnDb(); pool = Object.keys(d).filter(function (k) { return d[k].lv >= 4; }); }
      else {
        var k0 = H.sel ? H.sel.k : firstKey(H.page), s = +k0.split(':')[0], from, to;
        if (scope === 's') { from = s + ':1'; to = s + ':' + KSN[s]; }
        else if (scope === 'p') { var ks = pageKeys(H.page); from = ks[0]; to = ks[ks.length - 1]; }
        else { var j = A.kJuz(H.page), J = A.juzRange(j); from = J[0]; to = J[1]; }
        for (var k = from; k; k = nextKey(k)) { pool.push(k); if (k === to) break; }
      }
      pool = pool.filter(function (k) { var vi = Q.kv[k]; return Q.vs[vi + 1] - Q.vs[vi] >= 4; });
      if (!pool.length) { toast(scope === 'l' ? 'Du hast noch keine Verse fertig gelernt.' : 'Hier gibt es keine passenden Verse.'); return; }
      var qs = []; while (qs.length < Math.min(n, pool.length)) { var c = pool[Math.floor(Math.random() * pool.length)]; if (qs.indexOf(c) < 0) qs.push(c); }
      H.st = {}; H.mode = 'test'; T = { kind: 'next', qs: qs, i: -1, pts: [], title: 'Wie geht es weiter?', show: {} };
      nextQ();
    });
  }
  function nextQ() {
    if (!T) return;
    if (R) { commit(); stopRec(true); }
    if (T.i >= 0) { // letzte Frage werten
      var k = T.qs[T.i], a = M.vstart(k) + T.pre, b = M.vend(k), ok = 0;
      for (var x = a; x < b; x++) if (H.st[x] === 1) ok++;
      T.pts.push({ k: k, p: ok / (b - a) });
    }
    T.i++;
    if (T.i >= T.qs.length) {
      var sum = 0; T.pts.forEach(function (x) { sum += x.p; });
      var pct = Math.round(100 * sum / T.pts.length), pts = T.pts;
      H.mode = null; T = null; closePanel(); status(); paint();
      var hist = []; try { hist = JSON.parse(store('elifba-h-tests') || '[]'); } catch (e) {}
      hist.push({ t: Date.now(), r: 'Wie geht es weiter?', p: pct }); store('elifba-h-tests', JSON.stringify(hist.slice(-30)));
      sheet('Ergebnis', '<p class="hz-big">' + pct + ' %</p><ul class="hz-res">' + pts.map(function (x) { return '<li><button data-go="' + x.k + '"><span>' + esc(ref(x.k)) + '</span><b>' + Math.round(x.p * 100) + ' %</b></button></li>'; }).join('') + '</ul>');
      return;
    }
    var k2 = T.qs[T.i], vi = Q.kv[k2], len = Q.vs[vi + 1] - Q.vs[vi];
    T.pre = Math.min(3, Math.max(1, Math.floor(len / 4)));
    T.scope = [k2, k2]; T.show = {};
    for (var y = Q.vs[vi]; y < Q.vs[vi] + T.pre; y++) T.show[y] = 1;
    show(k2, 0, function () {
      panel('<b>Frage ' + (T.i + 1) + ' von ' + T.qs.length + '</b><p>Lies ab dem sichtbaren Anfang weiter bis zum Ende des Verses.</p><div class="hz-acts"><button class="hz-btn ghost" data-act="hint">Nächstes Wort zeigen</button><button class="hz-btn" data-act="t-skip">' + (T.i + 1 < T.qs.length ? 'Weiter' : 'Auswerten') + '</button></div>');
      var g0 = Q.vs[vi] + T.pre, g1 = Q.vs[vi + 1];
      recStart({ anchor: g0, locked: true, hi: g1, onWord: function () { if (H.cur >= g1) setTimeout(nextQ, 600); } });
      status();
    });
  }
  function hint() {
    if (H.cur < 0 || !T) return;
    var x = H.cur; while (H.st[x] === 1) x++;
    T.show[x] = 1; paint();
  }

  /* Auswendig lernen: Vers für Vers in vier Stufen, danach verbinden */
  var STEPS = ['Anhören', 'Mitlesen und nachsprechen', 'Halb verdeckt aufsagen', 'Ganz verdeckt aufsagen', 'Mit den Versen davor verbinden'];
  function learnSheet() {
    var k = H.sel ? H.sel.k : firstKey(H.page), s = +k.split(':')[0], a = +k.split(':')[1];
    var d = learnDb(), done = Object.keys(d).filter(function (x) { return d[x].lv >= 4; });
    var due = done.filter(function (x) { return d[x].due && d[x].due <= Date.now(); });
    var v = sheet('Auswendig lernen', '<p class="hz-note">Jeder Vers in Stufen: anhören, mitlesen, halb verdeckt, ganz verdeckt. Danach verbindest du ihn mit den Versen davor. Die App hört bei jeder Stufe zu.</p>' +
      rangePick('l1', s, a, s, Math.min(KSN[s], a + 4)) +
      '<label class="hz-lab">Vorher anhören</label><select id="l-reps" class="hz-sel">' + [1, 2, 3, 5, 7].map(function (n) { return '<option value="' + n + '"' + (n === P.lreps ? ' selected' : '') + '>' + n + '×</option>'; }).join('') + '</select>' +
      '<button class="hz-btn" data-act="l-go">' + ic('learn') + ' Lernen starten</button>' +
      '<div class="hz-opt"><b>Dein Stand</b><p>' + done.length + ' Verse gelernt' + (due.length ? ', ' + due.length + ' zum Wiederholen fällig' : '') + '.</p>' +
      (due.length ? '<button class="hz-btn ghost" data-act="l-due">Fällige wiederholen</button>' : '') + '</div>');
    bindRange(v, 'l1');
  }
  function startLearn(a, b) {
    needQ(function () {
      H.st = {}; H.mode = 'learn';
      L = { from: a, to: b, k: a, step: 0, half: false, hide: false, scope: null, stepName: '' };
      learnStep();
    });
  }
  function learnStep() {
    if (!L) return;
    if (R) { commit(); stopRec(true); }
    stopPlay(true);
    var k = L.k; L.stepName = 'Stufe ' + (L.step + 1) + ' von 5 · ' + STEPS[L.step];
    L.hide = L.step >= 2; L.half = L.step === 2;
    L.scope = L.step === 4 ? [L.from, k] : [k, k];
    H.st = {};
    var go1 = M.vstart(L.scope[0]), g1 = M.vend(k);
    show(L.scope[0], 0, function () {
      status();
      if (L.step === 0) {
        panel('<b>' + esc(ref(k)) + ' · ' + STEPS[0] + '</b><p>Hör genau hin und lies leise mit.</p><div class="hz-acts"><button class="hz-btn ghost" data-act="l-replay">' + ic('play') + ' Noch einmal</button><button class="hz-btn" data-act="l-next">Weiter</button></div>');
        playRange(k, k, { reps: P.lreps, label: 'Lernen', onEnd: function () { if (L && L.step === 0) { L.step = 1; learnStep(); } } });
        return;
      }
      panel('<b>' + esc(ref(L.step === 4 ? L.from : k)) + (L.step === 4 ? ' bis ' + k : '') + ' · ' + STEPS[L.step] + '</b><p>' + (L.step === 1 ? 'Lies den Vers laut vor.' : L.step === 4 ? 'Sag alle bisher gelernten Verse am Stück auf.' : 'Sag den Vers auf. Richtige Wörter erscheinen.') + '</p>' +
        '<div class="hz-acts"><button class="hz-btn ghost" data-act="l-replay">' + ic('play') + ' Anhören</button>' + (L.step >= 2 ? '<button class="hz-btn ghost" data-act="l-peek">Kurz zeigen</button>' : '') + '<button class="hz-btn ghost" data-act="l-next">Überspringen</button></div>');
      recStart({ anchor: go1, locked: true, hi: g1, onWord: function () { if (H.cur >= g1) setTimeout(learnCheck, 400); } });
      status();
    });
  }
  function learnCheck() {
    if (!L || !R) return;
    commit(); stopRec(true);
    var a = M.vstart(L.scope[0]), b = M.vend(L.k), ok = 0;
    for (var x = a; x < b; x++) if (H.st[x] === 1) ok++;
    var pass = ok / (b - a) >= (L.step >= 3 ? 0.9 : 0.8);
    if (!pass) { toast('Noch nicht ganz: ' + ok + ' von ' + (b - a) + ' Wörtern. Noch einmal.'); setTimeout(learnStep, 1400); return; }
    if (L.step === 3) { var d = learnDb(); var e = d[L.k] || {}; e.lv = 4; e.n = (e.n || 0) + 1; e.due = Date.now() + [1, 3, 7, 14, 30][Math.min(4, e.n - 1)] * 864e5; d[L.k] = e; saveLearn(d); }
    var lastStep = L.k === L.from ? 3 : 4;
    if (L.step < lastStep) { L.step++; toast('Gut! Weiter zur nächsten Stufe.'); setTimeout(learnStep, 900); return; }
    if (L.k === L.to) { var f = L.from, t = L.to; endMode(); sheet('Geschafft', '<p class="hz-big">Māshāʾallāh!</p><p>Du hast ' + esc(ref(f)) + ' bis ' + t + ' gelernt. Morgen wiederholen hilft, dass es sitzt.</p><div class="hz-acts"><button class="hz-btn" data-act="t-again" data-a="' + f + '" data-b="' + t + '">' + ic('test') + ' Gleich testen</button></div>'); return; }
    L.k = nextKey(L.k); L.step = 0; toast('Sehr gut! Nächster Vers.'); setTimeout(learnStep, 900);
  }

  /* Hinweisfeld über der Leiste (für Test und Lernen) */
  function panel(html) {
    var p = $('hz-panel');
    if (!p) { p = document.createElement('div'); p.id = 'hz-panel'; p.className = 'hz-panel'; bar.insertBefore(p, bar.firstChild); }
    p.innerHTML = html; p.hidden = false;
  }
  function closePanel() { var p = $('hz-panel'); if (p) p.remove(); }

  /* ---------- Fenster: Wort, Vers, Liste, Suche, Fehler, Einstellungen ---------- */
  function wordPop(k, d) {
    withVerse(k, function (ok, set) {
      var W = wordsOf(k, set), w = W[d] || '', plain = w.replace(/<[^>]+>/g, '');
      var rules = wordRules(w), s = +k.split(':')[0];
      // Verbundene oder getrennte Dehnung: im Wort-Fenster nur die Regel nennen, die hier wirklich gilt
      var mi = rules.indexOf('m1'); if (mi > -1) { var h2 = /class="r2"/.test(w), h3 = /class="r3"/.test(w); if (h2 !== h3) rules[mi] = h2 ? 'm1a' : 'm1b'; }
      var v = sheet(plain, '<div class="hz-wbig quran hz-w" dir="rtl">' + w + '</div>' + '<div class="hz-wmean" id="hz-wm" hidden></div>' +
        '<div class="hz-acts two"><button class="hz-btn ghost" data-act="w-play" data-a="' + k + '" data-w="' + d + '" id="hz-wp">' + ic('wave') + ' Wort anhören</button><button class="hz-btn ghost" data-act="listen1" data-a="' + k + '">' + ic('spk') + ' Vers anhören</button></div>' +
        '<button class="hz-btn ghost wide" data-act="vdet" data-a="' + k + '">' + ic('book') + ' Versdetails öffnen</button>' +
        '<div class="hz-de-box" id="hz-wde"></div>' +
        '<button class="hz-card" data-act="single" data-a="' + k + '"><span class="hz-card-ic">' + ic('mic') + '</span><span><b>Im Einzelversmodus rezitieren</b><small>' + esc(ref(k)) + '</small></span>' + ic('chev') + '</button>' +
        (rules.length ? '<b class="hz-sub">Tajwīd in diesem Wort</b><ul class="hz-leg sm">' + rules.map(function (r) { return ruleLi(r, 1); }).join('') + '</ul>' : ''), 'pop');
      needW(s, function (okw) { var b = v.querySelector('#hz-wp'); var vv = okw && window.HW[s].v[k.split(':')[1]]; if (b && !(vv && vv[2][d])) { b.disabled = true; b.title = 'Kein genau passender Ausschnitt'; } });
      var q = k.split(':');
      needWD(s, function (okd) {
        var e = v.querySelector('#hz-wm'), r = okd && window.HWD[s][q[1]], t = r && r[d];
        if (!e || !t) return;
        e.innerHTML = '<small>Bedeutung des Wortes</small><p class="hz-wmt" lang="de">' + esc(t) + '</p>' +
          '<button class="hz-btn ghost" data-act="wm-say" data-h="' + wmHash(t) + '">' + ic('spk') + ' Bedeutung anhören</button>' +
          '<small class="hz-wsrc">Wortbedeutung aus dem Englischen übertragen (quran.com)</small>';
        e.hidden = false;
      });
      A.kDeLoad([A.kDeJuz(+q[0], +q[1])], function () { var e = v.querySelector('#hz-wde'); if (e) e.innerHTML = '<small>Bedeutung des Verses</small><p>' + esc(A.kDeText(+q[0], +q[1])) + '</p>'; });
    });
  }
  function verseDetails(k) {
    withVerse(k, function (ok, set) {
      var W = wordsOf(k, set), q = k.split(':'), rules = [];
      W.forEach(function (w) { wordRules(w).forEach(function (r) { if (rules.indexOf(r) < 0) rules.push(r); }); });
      var marked = bms().indexOf(k) > -1;
      var v = sheet(ref(k), '<p class="hz-ar hz-w quran" dir="rtl">' + W.map(function (w, i) { return '<span class="t" data-a="' + k + '" data-w="' + i + '">' + w + '</span>'; }).join(' ') + ' <span class="hz-vno">' + A.kArNum(+q[1]) + '</span></p>' +
        '<div class="hz-de-box" id="hz-vde"></div>' +
        (rules.length ? '<b class="hz-sub">Tajwīd in diesem Vers</b><ul class="hz-leg sm">' + rules.map(ruleLi).join('') + '</ul>' : '') +
        '<div class="hz-acts two"><button class="hz-btn ghost" data-act="listen1" data-a="' + k + '">' + ic('spk') + ' Vers anhören</button><button class="hz-btn ghost" data-act="de-say" data-a="' + k + '">' + ic('spk') + ' Deutsch anhören</button>' +
        '<button class="hz-btn ghost" data-act="from" data-a="' + k + '">' + ic('play') + ' Ab hier hören</button><button class="hz-btn ghost" data-act="bm" data-a="' + k + '">' + (marked ? '★ Gemerkt' : '☆ Merken') + '</button>' +
        '<button class="hz-btn ghost" data-act="rec-from" data-a="' + k + '">' + ic('mic') + ' Ab hier rezitieren</button><button class="hz-btn ghost" data-act="learn-from" data-a="' + k + '">' + ic('learn') + ' Auswendig lernen</button></div>');
      A.kDeLoad([A.kDeJuz(+q[0], +q[1])], function () { var e = v.querySelector('#hz-vde'); if (e) e.innerHTML = '<p>' + esc(A.kDeText(+q[0], +q[1])) + '</p><small>Übersetzung: Bubenheim/Elyas</small>'; });
    });
  }
  function listSheet() {
    var d = learnDb(), bm = bms();
    var h = '<div class="seg hz-tabs"><button data-tab="s" class="on">Suren</button><button data-tab="j">Juz</button><button data-tab="b">Gemerkt</button></div><ul class="hz-list" data-l="s">';
    for (var s = 1; s <= 114; s++) h += '<li><button data-go="' + s + ':1"><span class="num">' + s + '</span><span class="t">' + esc(A.sname(s)) + '<small>' + KSN[s] + ' Verse · Seite ' + A.kPageOf(s, 1) + '</small></span><span class="ar">' + (A.KNAME_AR[s] || '') + '</span></button></li>';
    h += '</ul><ul class="hz-list" data-l="j" hidden>';
    for (var j = 1; j <= 30; j++) { var J = A.juzRange(j); h += '<li><button data-go="' + J[0] + '"><span class="num">' + j + '</span><span class="t">' + j + '. Juz<small>ab ' + esc(ref(J[0])) + '</small></span></button></li>'; }
    h += '</ul><ul class="hz-list" data-l="b" hidden>' + (bm.length ? bm.map(function (k) { return '<li><button data-go="' + k + '"><span class="num">★</span><span class="t">' + esc(ref(k)) + '<small>Seite ' + A.kPageOf(+k.split(':')[0], +k.split(':')[1]) + '</small></span></button></li>'; }).join('') : '<li class="hz-empty">Noch nichts gemerkt. Tipp auf das Lesezeichen oben oder in den Versdetails auf „Merken“.</li>') + '</ul>';
    var v = sheet('Suren und Juz', h, 'side');
    v.querySelector('.hz-tabs').onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); });
      [].forEach.call(v.querySelectorAll('.hz-list'), function (l) { l.hidden = l.dataset.l !== b.dataset.tab; });
    };
    var cur = v.querySelector('[data-go="' + firstKey(H.page).split(':')[0] + ':1"]'); if (cur) cur.scrollIntoView({ block: 'center' });
  }
  function searchSheet() {
    var v = sheet('Suchen', '<input class="hz-inp" id="hz-q" type="search" placeholder="Sure, Vers (z. B. 2:255), Seite oder arabisches Wort" autocomplete="off" dir="auto"><ul class="hz-list" id="hz-qr"></ul><p class="hz-note">Arabisch geht auch ohne Vokalzeichen, zum Beispiel الرحمن.</p>');
    var inp = v.querySelector('#hz-q'), out = v.querySelector('#hz-qr');
    setTimeout(function () { inp.focus(); }, 50);
    var tm = null;
    inp.oninput = function () { clearTimeout(tm); tm = setTimeout(run, 180); };
    function run() {
      var q = inp.value.trim(), h = '', m;
      if (!q) { out.innerHTML = ''; return; }
      if ((m = /^(\d{1,3})\s*[:.,\s]\s*(\d{1,3})$/.exec(q)) && KSN[+m[1]] && +m[2] >= 1 && +m[2] <= KSN[+m[1]]) h += item(m[1] + ':' + m[2], 'Vers ' + m[1] + ':' + m[2], A.sname(+m[1]));
      if ((m = /^(?:s(?:eite)?\.?\s*)?(\d{1,3})$/i.exec(q)) && +m[1] >= 1 && +m[1] <= KLAST) h += '<li><button data-page="' + m[1] + '"><span class="num">S</span><span class="t">Seite ' + m[1] + '<small>' + esc(ref(firstKey(+m[1]))) + '</small></span></button></li>';
      if (/^\d{1,3}$/.test(q) && KSN[+q]) h += item(q + ':1', A.sname(+q), 'Sure ' + q);
      var ql = q.toLowerCase().replace(/[^a-zäöüß]/g, '');
      if (ql.length >= 2) for (var s = 1; s <= 114; s++) { var n = A.sname(s).toLowerCase().replace(/[^a-zäöüß]/g, ''); if (n.indexOf(ql) > -1 || n.replace(/^(al|an|as|at|ar|az|ash|ad)/, '').indexOf(ql) === 0) h += item(s + ':1', A.sname(s), 'Sure ' + s + ' · ' + KSN[s] + ' Verse'); }
      var nq = M.words(q);
      if (nq.length) {
        needQ(function () {
          var hits = [], pat = nq.join(' ');
          var lines = window.HQ.t.split('\n');
          for (var i = 0; i < lines.length && hits.length < 40; i++) {
            var ln = lines[i].replace(/\|[^ ]+/g, '').replace(/_ ?/g, ''), l2 = lines[i].replace(/[^ |]+\|/g, '').replace(/_ ?/g, '');
            if ((' ' + ln + ' ').indexOf(' ' + pat) > -1 || (' ' + l2 + ' ').indexOf(' ' + pat) > -1 || (pat.length >= 4 && (ln.indexOf(pat) > -1 || l2.indexOf(pat) > -1))) hits.push(i);
          }
          out.innerHTML = h + (hits.length ? hits.map(function (i) { var k = Q.keys[i]; var ln = lines[i].replace(/\|[^ ]+/g, '').replace(/_ ?/g, ''); var ws = ln.split(' '), at = 0; for (var x = 0; x < ws.length; x++) if (ws[x].indexOf(nq[0]) > -1) { at = x; break; } return '<li><button data-go="' + k + '" data-hl="' + esc(pat) + '"><span class="num">' + k + '</span><span class="t">' + esc(A.sname(+k.split(':')[0])) + '<small class="ar">' + esc(ws.slice(Math.max(0, at - 2), at + 5).join(' ')) + '</small></span></button></li>'; }).join('') : '<li class="hz-empty">Kein Vers mit diesem Wort gefunden.</li>');
        });
        return;
      }
      out.innerHTML = h || '<li class="hz-empty">Nichts gefunden.</li>';
    }
    function item(k, t, sub) { return '<li><button data-go="' + k + '"><span class="num">' + k.split(':')[0] + '</span><span class="t">' + esc(t) + '<small>' + esc(sub) + '</small></span></button></li>'; }
  }
  function dstr(t) { if (!t) return 'früher'; var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function errSheet(tab) {
    var all = Object.keys(EH).map(function (id) { var e = EH[id]; e.id = id; return e; });
    tab = tab === 's' || tab === 'a' ? tab : (H.mist.length ? 's' : 'a');
    if (!all.length && !H.mist.length) { sheet('Meine Fehler', '<p>Noch keine Fehler. Beim Rezitieren, im Test und beim Lernen sammelt die App hier jedes Wort, das nicht gepasst hat, und merkt sich, wie oft das passiert ist.</p>'); return; }
    var list;
    if (tab === 's') list = H.mist.slice().reverse().map(function (m) { var e = EH[m.k + '/' + m.w] || { k: m.k, w: m.w, n: 1, l: m.ts, t: m.t, said: m.said }; e.id = m.k + '/' + m.w; return e; });
    else {
      list = all.slice();
      if (P.esort === 'r') list.sort(function (a, b) { return (b.l || 0) - (a.l || 0); });
      else if (P.esort === 'q') list.sort(function (a, b) { return cmpKey(a.k, b.k) || a.w - b.w; });
      else list.sort(function (a, b) { return b.n - a.n || (b.l || 0) - (a.l || 0); });
    }
    var more = list.length > 300 ? list.length - 300 : 0; list = list.slice(0, 300);
    var keys = []; list.forEach(function (m) { if (keys.indexOf(m.k) < 0) keys.push(m.k); });
    var sets = {}, left = keys.length;
    var tabs = '<div class="seg hz-etab"><button data-act="err-tab" data-v="a"' + (tab === 'a' ? ' class="on"' : '') + '>Alle (' + all.length + ')</button><button data-act="err-tab" data-v="s"' + (tab === 's' ? ' class="on"' : '') + '>Diese Sitzung (' + H.mist.length + ')</button></div>';
    var sorts = tab === 'a' ? '<div class="seg hz-esort"><button data-act="err-sort" data-v="n"' + (P.esort === 'n' ? ' class="on"' : '') + '>Häufigste</button><button data-act="err-sort" data-v="r"' + (P.esort === 'r' ? ' class="on"' : '') + '>Neueste</button><button data-act="err-sort" data-v="q"' + (P.esort === 'q' ? ' class="on"' : '') + '>Nach Sure</button></div>' : '';
    var draw = function () {
      var rows = list.map(function (m) {
        var W = sets[m.k] ? wordsOf(m.k, sets[m.k]) : null;
        var info = (m.n > 1 ? m.n + '× falsch' : '1× falsch') + ' · zuletzt ' + dstr(m.l) + ' · ' + (m.t === 3 ? 'ausgelassen' : 'anders gehört' + (m.said ? ': ' + esc(m.said) : ''));
        return '<li class="hz-erow"><button data-go="' + m.k + '" data-gw="' + m.w + '"><span class="hz-ew quran hz-w">' + (W ? W[m.w] || '' : '') + '</span><span class="t">' + esc(ref(m.k)) + '<small>' + info + '</small></span></button>' +
          '<button class="hz-eok" data-act="err-ok" data-id="' + esc(m.id) + '" aria-label="Geübt, aus der Liste nehmen" title="Geübt, aus der Liste nehmen">✓</button></li>';
      }).join('') || '<li class="hz-empty">In dieser Sitzung noch keine Fehler.</li>';
      sheet('Meine Fehler', tabs + sorts + '<ul class="hz-list hz-errs">' + rows + '</ul>' + (more ? '<p class="hz-note">… und ' + more + ' weitere.</p>' : '') +
        '<p class="hz-note">Antippen springt zur Stelle. Mit ✓ nimmst du ein Wort heraus, wenn es jetzt sitzt. Die Spracherkennung vergleicht Wörter, nicht die Tajwīd-Aussprache. Manchmal hört sie falsch, dann einfach noch einmal lesen.</p>' +
        '<div class="hz-acts"><button class="hz-btn ghost" data-act="err-old" data-tab="' + tab + '">' + (P.eold ? 'Frühere Fehler auf der Seite ausblenden' : 'Frühere Fehler auf der Seite zeigen') + '</button>' +
        (all.length ? '<button class="hz-btn ghost" data-act="err-clear">Ganzen Verlauf löschen</button>' : '') + '</div>');
    };
    if (!keys.length) draw();
    keys.forEach(function (k) { withVerse(k, function (ok, set) { sets[k] = set; if (--left === 0) draw(); }); });
  }

  /* ---------- Eigene Stimme mitschneiden und anhören (MediaRecorder, gespeichert in IndexedDB, nur auf dem Gerät) ---------- */
  var RC = { on: false, want: false, mr: null, stream: null, chunks: [], t0: 0, marks: [], info: null };
  function recOk() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && window.indexedDB); }
  function rcBtn() { return P.recme && recOk() ? '<button class="hz-btn ghost" data-act="rc-last">' + ic('head') + ' Meine Aufnahme anhören</button>' : ''; }
  function idb(cb) {
    if (idb.db) { cb(idb.db); return; }
    try {
      var r = indexedDB.open('elifba-rec', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('r', { keyPath: 'id', autoIncrement: true }); };
      r.onsuccess = function () { idb.db = r.result; cb(idb.db); };
      r.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function recAll(cb) { idb(function (db) { if (!db) { cb([]); return; } var q = db.transaction('r').objectStore('r').getAll(); q.onsuccess = function () { cb((q.result || []).sort(function (a, b) { return b.ts - a.ts; })); }; q.onerror = function () { cb([]); }; }); }
  function recGet(id, cb) { idb(function (db) { if (!db) { cb(null); return; } var q = db.transaction('r').objectStore('r').get(id); q.onsuccess = function () { cb(q.result || null); }; q.onerror = function () { cb(null); }; }); }
  function recDel(id, cb) { idb(function (db) { if (!db) return; var t = db.transaction('r', 'readwrite'); t.objectStore('r').delete(id); t.oncomplete = function () { if (cb) cb(); }; }); }
  function recPut(o, cb) {
    idb(function (db) {
      if (!db) { toast('Die Aufnahme konnte nicht gespeichert werden.'); return; }
      var t = db.transaction('r', 'readwrite'), q = t.objectStore('r').add(o);
      q.onsuccess = function () { o.id = q.result; };
      t.oncomplete = function () { recAll(function (L) { L.slice(40).forEach(function (x) { recDel(x.id); }); }); if (cb) cb(o); };
      t.onerror = function () { toast('Kein Platz für die Aufnahme auf dem Gerät.'); };
    });
  }
  function rcMime() { var c = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus']; for (var i = 0; i < c.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i]; return ''; }
  function rcStart(fromKey, mode) {
    if (!P.recme || !recOk() || RC.on || RC.want) return;
    if (mode === 'learn' || (mode === 'test' && T && T.kind !== 'mem')) return; // viele kurze Stücke: hier nicht mitschneiden
    RC.want = true;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      if (!RC.want) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
      var mime = rcMime(), mr;
      try { mr = mime ? new MediaRecorder(st, { mimeType: mime, audioBitsPerSecond: 32000 }) : new MediaRecorder(st); } catch (e) { mr = new MediaRecorder(st); }
      RC.stream = st; RC.mr = mr; RC.chunks = []; RC.t0 = Date.now(); RC.marks = [[0, fromKey, 0]]; RC.info = { from: fromKey, mode: mode || H.mode || 'recite' }; RC.on = true;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) RC.chunks.push(e.data); };
      mr.onstop = rcSave;
      mr.start(1000); status();
    }).catch(function () { RC.want = false; if (H.mode === 'rec') endMode(); toast('Aufnahme nicht möglich: kein Zugriff aufs Mikrofon.', 4500); });
  }
  function rcMark(k, w) { if (!RC.on) return; var l = RC.marks[RC.marks.length - 1]; if (!l || l[1] !== k || l[2] !== w) RC.marks.push([Date.now() - RC.t0, k, w]); }
  function rcStop() {
    RC.want = false; if (!RC.on) return; RC.on = false;
    RC.dur = Date.now() - RC.t0;
    try { RC.mr.stop(); } catch (e) {}
    try { RC.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
  }
  function rcSave() {
    var mr = RC.mr, chunks = RC.chunks; RC.mr = null; RC.chunks = [];
    if (!chunks.length || RC.dur < 1500) return;
    var marks = RC.marks, info = RC.info, to = info.from;
    marks.forEach(function (m) { if (cmpKey(m[1], to) > 0) to = m[1]; });
    var o = { ts: RC.t0, dur: RC.dur, from: info.from, to: to, mode: info.mode, marks: marks, mime: mr.mimeType || 'audio/webm', blob: new Blob(chunks, { type: mr.mimeType || 'audio/webm' }) };
    recPut(o, function () { toast('Deine Aufnahme ist gespeichert. Anhören unten beim Kopfhörer.', 3500); });
  }
  function recOnlyFallback() { // Erkennung und Aufnahme gleichzeitig gehen nicht: weiter nur aufnehmen
    if (R) { R = null; } STT.stop(); H.cur = -1; T = null; L = null; closePanel(); H.mode = 'rec';
    toast('Erkennung und Aufnahme gleichzeitig gehen auf diesem Gerät nicht. Ich nehme jetzt nur auf. Wenn du Erkennung willst: Zahnrad, „Meine Stimme mitschneiden“ aus.', 7000);
    paint(); status();
  }
  function startRecOnly(k) {
    if (!recOk()) { toast('Dieser Browser kann nicht aufnehmen. Nimm Chrome, Edge, Safari oder die Android-App.', 5000); return; }
    stopPlay(true); A.stopOthers(); stopRec(true); rcClose();
    H.mode = 'rec'; var was = P.recme; P.recme = true; rcStart(k, 'rec'); P.recme = was; status(); show(k, 0);
  }
  function mmss(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  var MODE_N = { recite: 'Rezitiert', single: 'Einzelvers', test: 'Test', learn: 'Lernen', rec: 'Nur aufgenommen' };
  function recSheet() {
    recAll(function (L) {
      if (!L.length) { sheet('Meine Aufnahmen', '<p>Noch keine Aufnahmen. Beim Rezitieren nimmt die App deine Stimme mit auf, wenn am Zahnrad „Meine Stimme mitschneiden“ an ist. Oder im runden Menü „Nur aufnehmen“ wählen.</p>' + (recOk() ? '' : '<p class="hz-note">Dieser Browser kann nicht aufnehmen.</p>')); return; }
      var rows = L.map(function (r) {
        var d = new Date(r.ts), when = dstr(r.ts) + ', ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
        var rg = ref(r.from) + (r.to && r.to !== r.from ? ' bis ' + r.to : '');
        return '<li class="hz-erow"><button data-act="rc-play" data-id="' + r.id + '"><span class="hz-rcp">' + ic('play') + '</span><span class="t">' + esc(rg) + '<small>' + when + ' · ' + mmss(r.dur) + ' · ' + (MODE_N[r.mode] || '') + '</small></span></button>' +
          '<button class="hz-eok" data-act="rc-del" data-id="' + r.id + '" aria-label="Aufnahme löschen">' + ic('trash') + '</button></li>';
      }).join('');
      sheet('Meine Aufnahmen', '<ul class="hz-list hz-errs">' + rows + '</ul><p class="hz-note">Beim Anhören läuft die Markierung mit, so siehst du, wo du gerade warst. Danach kannst du dieselbe Stelle von al-Ḥuṣarī hören und vergleichen. Die Aufnahmen bleiben nur auf diesem Gerät, die letzten 40 werden behalten.</p>');
    });
  }
  var OWN = null, ownAu = null, ownTm = null;
  function rcPlayLast() { recAll(function (L) { if (L.length) rcPlay(L[0]); else toast('Noch keine Aufnahme gespeichert.'); }); }
  function rcPlayId(id) { recGet(id, function (r) { if (r) rcPlay(r); }); }
  function rcPlay(r) {
    endMode(); stopPlay(true); A.stopOthers(); rcClose();
    OWN = r; ownAu = new Audio(URL.createObjectURL(r.blob)); ownAu.playbackRate = 1;
    ownAu.onended = function () { rcPanel(); };
    ownAu.play().catch(function () { toast('Abspielen nicht möglich.'); });
    show(r.from, 0);
    ownTm = setInterval(rcTick, 120); rcPanel();
  }
  function rcTick() {
    if (!OWN || !ownAu) return;
    var t = ownAu.currentTime * 1000, m = null;
    for (var i = 0; i < OWN.marks.length; i++) { if (OWN.marks[i][0] <= t) m = OWN.marks[i]; else break; }
    if (m && (!H.play || H.play.k !== m[1] || H.play.w !== m[2])) {
      H.play = { k: m[1], w: m[2] };
      var q = m[1].split(':'), p = A.kPageOf(+q[0], +q[1]);
      if (p !== H.page) show(m[1], m[2]); else { paint(); scrollToWord(m[1], m[2]); }
    }
    var pr = $('hz-rc-t'); if (pr) pr.textContent = mmss(t) + ' / ' + mmss(OWN.dur);
  }
  function rcPanel() {
    if (!OWN) return;
    var playing = ownAu && !ownAu.paused && !ownAu.ended;
    panel('<b>Meine Aufnahme · ' + esc(ref(OWN.from)) + (OWN.to !== OWN.from ? ' bis ' + OWN.to : '') + '</b><p><span id="hz-rc-t">' + mmss(ownAu ? ownAu.currentTime * 1000 : 0) + ' / ' + mmss(OWN.dur) + '</span> · hör genau hin, wo es hakt.</p>' +
      '<div class="hz-acts"><button class="hz-btn" data-act="rc-pp">' + ic(playing ? 'pause' : 'play') + (playing ? ' Pause' : (ownAu && ownAu.ended ? ' Noch einmal' : ' Weiter')) + '</button><button class="hz-btn ghost" data-act="rc-husari">' + ic('spk') + ' Ḥuṣarī zum Vergleich</button><button class="hz-btn ghost" data-act="rc-x">Schließen</button></div>');
  }
  function rcToggle() { if (!ownAu) return; if (ownAu.paused || ownAu.ended) { if (ownAu.ended) ownAu.currentTime = 0; ownAu.play(); } else ownAu.pause(); rcPanel(); }
  function rcClose() {
    clearInterval(ownTm); ownTm = null;
    if (ownAu) { try { ownAu.pause(); URL.revokeObjectURL(ownAu.src); } catch (e) {} }
    var had = !!OWN; ownAu = null; OWN = null;
    if (had) { H.play = null; closePanel(); paint(); }
  }
  function settings() {
    var seg = function (name, opts, val) { return '<div class="seg" data-name="' + name + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '"' + (String(val) === String(o[0]) ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>'; };
    var row = function (l, c, note) { return '<div class="sh-row"><span>' + l + '</span>' + c + (note ? '<p class="sh-note">' + note + '</p>' : '') + '</div>'; };
    var kind = STT.kind();
    var v = sheet('Einstellungen · Rezitieren',
      '<b class="hz-sub">Anzeige</b>' +
      row('Ansicht', seg('view', [['mushaf', 'Mushaf (wie im Buch)'], ['vers', 'Vers für Vers']], P.view)) +
      row('Deutsche Bedeutung', seg('tr', [['0', 'Aus'], ['1', 'An']], P.tr ? '1' : '0')) +
      row('Tajwīd-Farben', seg('col', [['aus', 'Aus'], ['heft', 'Wie im Heft'], ['medina', 'Medina-Farben']], P.col), '<button class="sh-link" data-act="legend">Was bedeuten die Farben?</button>') +
      row('Schriftgröße', seg('size', [['1', 'Normal'], ['1.25', 'Groß'], ['1.5', 'Größer'], ['2', 'Sehr groß']], P.size)) +
      row('Hell oder dunkel', seg('dark', [['0', 'Hell'], ['1', 'Dunkel']], A.PREF.dark ? '1' : '0')) +
      '<b class="hz-sub">Hören</b>' +
      row('Tempo', seg('rate', [['1', 'Normal'], ['0.75', 'Langsam'], ['0.5', 'Sehr langsam']], P.rate)) +
      row('Jeden Vers', seg('reps', [['1', '1×'], ['2', '2×'], ['3', '3×'], ['5', '5×'], ['10', '10×']], P.reps)) +
      row('Hören bis', seg('until', [['page', 'Seitenende'], ['sura', 'Surenende'], ['end', 'Weiter']], P.until)) +
      '<b class="hz-sub">Rezitieren und Test</b>' +
      row('Genauigkeit', seg('strict', [['l', 'Locker'], ['n', 'Normal'], ['g', 'Genau']], P.strict), 'Locker verzeiht mehr, wenn die Erkennung ein Wort nicht ganz trifft.') +
      row('Aktuelles Wort unterstreichen', seg('cur', [['0', 'Aus'], ['1', 'An']], P.cur ? '1' : '0')) +
      row('Automatisch umblättern', seg('turn', [['0', 'Aus'], ['1', 'An']], P.turn ? '1' : '0')) +
      row('Ton bei Fehler', seg('beep', [['0', 'Aus'], ['1', 'An']], P.beep ? '1' : '0')) +
      row('Vibration bei Fehler', seg('buzz', [['0', 'Aus'], ['1', 'An']], P.buzz ? '1' : '0')) +
      row('Meine Stimme mitschneiden', seg('recme', [['0', 'Aus'], ['1', 'An']], P.recme ? '1' : '0'), 'Beim Rezitieren wird deine Stimme aufgenommen. Anhören unten beim Kopfhörer. Die Aufnahmen bleiben nur auf diesem Gerät.') +
      row('Frühere Fehler auf der Seite zeigen', seg('eold', [['0', 'Aus'], ['1', 'An']], P.eold ? '1' : '0'), 'Wörter, die du früher falsch hattest, sind leicht rot umrandet.') +
      '<b class="hz-sub">Auswendig lernen</b>' +
      row('Vor dem Aufsagen anhören', seg('lreps', [['1', '1×'], ['2', '2×'], ['3', '3×'], ['5', '5×']], P.lreps)) +
      '<b class="hz-sub">Spracherkennung</b><p class="sh-note">' + (kind === 'android' ? 'Läuft über die Spracherkennung deines Android-Geräts.' : kind === 'web' ? 'Läuft über die Spracherkennung deines Browsers (bei Chrome über Google, braucht Internet).' : 'Dieser Browser hat keine Spracherkennung. Nimm Chrome, Edge, Safari oder die Android-App.') +
      ' Geprüft wird, ob die Wörter stimmen, nicht die Tajwīd-Aussprache.</p>' +
      '<button class="hz-btn ghost wide" data-act="app-set">Weitere Einstellungen der App</button>' +
      '<p class="sh-foot">Rezitation: Maḥmūd Khalīl al-Ḥuṣarī (Wortzeiten: quran.com). Schrift: Diyanet-Mushaf. Übersetzung: Bubenheim/Elyas.</p>', 'side');
    v.addEventListener('click', function (ev) {
      var b = ev.target.closest('.seg button'); if (!b) return;
      var name = b.parentNode.dataset.name, val = b.dataset.v;
      [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); });
      if (name === 'dark') { A.PREF.dark = val === '1'; store('elifba-dark', val); A.applyPrefs(); return; }
      if (name === 'tr' || name === 'cur' || name === 'turn' || name === 'buzz' || name === 'beep' || name === 'recme' || name === 'eold') P[name] = val === '1';
      else if (name === 'size' || name === 'rate' || name === 'reps' || name === 'lreps') P[name] = +val;
      else P[name] = val;
      sset(name, P[name] === true ? '1' : P[name] === false ? '0' : P[name]);
      if (name === 'col') applyCol();
      if (name === 'size') { A.zoom(P.size); }
      if (name === 'rate') au.playbackRate = P.rate;
      if (name === 'view' || name === 'tr' || name === 'col' || name === 'size') render(H.page, true);
      paint();
    });
  }

  /* ---------- Klicks ---------- */
  function act(b) {
    var a = b.dataset.act, k = b.dataset.a;
    if (a === 'wm-say') { wmPlay(b.dataset.h, b); return; }
    if (a !== 'ar-say' && a !== 'de-say') arStop();
    if (a === 'ar-say' || a === 'de-say') arPlay(b.dataset.r, b, a === 'de-say');
    else if (a === 'w-play') playWord(k, +b.dataset.w);
    else if (a === 'listen1') { closeSheet(); playRange(k, k, { reps: 1, label: 'Vers' }); }
    else if (a === 'from') { closeSheet(); playRange(k, rangeEnd(k)); }
    else if (a === 'vdet') verseDetails(k);
    else if (a === 'single' || a === 'again') { closeSheet(); startRecite(k, true); }
    else if (a === 'rec-from') { closeSheet(); H.sel = { k: k, w: 0 }; startRecite(k, false); }
    else if (a === 'learn-from') { closeSheet(); H.sel = { k: k, w: 0 }; learnSheet(); }
    else if (a === 'de-say') A.kDeSay([k], b);
    else if (a === 'bm') { var m = bms(), i = m.indexOf(k); if (i > -1) m.splice(i, 1); else m.push(k); store('elifba-h-bm', JSON.stringify(m)); b.textContent = i > -1 ? '☆ Merken' : '★ Gemerkt'; var t = $('hz-bm'); if (t) t.classList.toggle('on', m.indexOf(H.sel ? H.sel.k : firstKey(H.page)) > -1); }
    else if (a === 'legend') legendSheet();
    else if (a === 'app-set') { closeSheet(); A.openSettings(); }
    else if (a === 't-mem') { var r1 = readRange(b.closest('.hz-sheet'), 't1'); closeSheet(); startMemTest(r1[0], r1[1]); }
    else if (a === 't-next') { var sh = b.closest('.hz-sheet'), sc = sh.querySelector('#tw-scope').value, n = +sh.querySelector('#tw-n').value; closeSheet(); startNextTest(sc, n); }
    else if (a === 't-again') { closeSheet(); startMemTest(b.dataset.a, b.dataset.b); }
    else if (a === 't-done') testDone();
    else if (a === 't-skip') nextQ();
    else if (a === 'hint') hint();
    else if (a === 'l-go') { var sh2 = b.closest('.hz-sheet'), r2 = readRange(sh2, 'l1'); P.lreps = +sh2.querySelector('#l-reps').value; sset('lreps', P.lreps); closeSheet(); startLearn(r2[0], r2[1]); }
    else if (a === 'l-due') { var d = learnDb(), due = Object.keys(d).filter(function (x) { return d[x].lv >= 4 && d[x].due <= Date.now(); }).sort(cmpKey); closeSheet(); if (due.length) startMemTest(due[0], due[due.length - 1]); }
    else if (a === 'l-replay') { if (L) { if (R) { stopRec(true); } playRange(L.k, L.k, { reps: L.step === 0 ? P.lreps : 1, label: 'Lernen', onEnd: function () { if (L && L.step === 0) { L.step = 1; learnStep(); } else if (L) learnStep(); } }); } }
    else if (a === 'l-next') { if (L) { if (L.step === 0) { L.step = 1; learnStep(); } else { learnSkip(); } } }
    else if (a === 'l-peek') { if (L) { L.hide = false; paint(); setTimeout(function () { if (L) { L.hide = L.step >= 2; paint(); } }, 2000); } }
    else if (a === 'errs') errSheet();
    else if (a === 'err-clear') {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Wirklich alle Fehler löschen? Nochmal tippen'; return; }
      EH = {}; saveEH(); H.mist = []; H.st = {}; closeSheet(); paint(); toast('Fehler-Verlauf gelöscht.');
    }
    else if (a === 'err-tab') errSheet(b.dataset.v);
    else if (a === 'err-sort') { P.esort = b.dataset.v; sset('esort', P.esort); errSheet('a'); }
    else if (a === 'err-old') { P.eold = !P.eold; sset('eold', P.eold ? '1' : '0'); paint(); errSheet(b.dataset.tab); }
    else if (a === 'err-ok') { delete EH[b.dataset.id]; saveEH(); var li = b.closest('li'); if (li) li.remove(); paint(); toast('Als geübt entfernt.'); }
    else if (a === 'rc-list') recSheet();
    else if (a === 'rc-play') { closeSheet(); rcPlayId(+b.dataset.id); }
    else if (a === 'rc-last') { closeSheet(); rcPlayLast(); }
    else if (a === 'rc-del') {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Löschen?'; return; }
      recDel(+b.dataset.id, function () { var li = b.closest('li'); if (li) li.remove(); });
    }
    else if (a === 'rc-pp') rcToggle();
    else if (a === 'rc-x') rcClose();
    else if (a === 'rc-husari') { var o = OWN; rcClose(); if (o) playRange(o.from, o.to, { reps: 1, label: 'Vergleich' }); }
  }
  function learnSkip() { var lastStep = L.k === L.from ? 3 : 4; if (L.step < lastStep) { L.step++; learnStep(); } else if (L.k !== L.to) { L.k = nextKey(L.k); L.step = 0; learnStep(); } else endMode('Fertig.'); }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var ab = t.closest('[data-act]'); if (ab && ab.closest('.hz-sheet, .hz-panel')) { act(ab); return; }
    var gb = t.closest('.hz-sheet [data-go]');
    if (gb) { var k = gb.dataset.go, w = +(gb.dataset.gw || 0); closeSheet(); H.sel = { k: k, w: w }; show(k, w); return; }
    var pg = t.closest('.hz-sheet [data-page]'); if (pg) { closeSheet(); go(+pg.dataset.page); return; }
    var wc = t.closest('.hz-sheet .t[data-w], .hz-sheet .hz-wchip'); if (wc) { wordPop(wc.dataset.a, +wc.dataset.w); return; }
  });
  app.addEventListener('click', function (ev) {
    var t = ev.target, id = (t.closest('button, [role="button"]') || {}).id;
    if (id === 'hz-bm') { ev.stopPropagation(); var k0 = H.sel ? H.sel.k : firstKey(H.page), m = bms(), i = m.indexOf(k0); if (i > -1) m.splice(i, 1); else m.push(k0); store('elifba-h-bm', JSON.stringify(m)); $('hz-bm').classList.toggle('on', i < 0); toast(i > -1 ? 'Lesezeichen entfernt' : 'Gemerkt: ' + ref(k0)); return; }
    if (id === 'hz-list' || id === 'hz-tt') { listSheet(); return; }
    if (id === 'hz-search') { searchSheet(); return; }
    if (id === 'hz-next') { go(H.page + 1); return; }
    if (id === 'hz-prev') { go(H.page - 1); return; }
    if (id === 'hz-pos') { listSheet(); return; }
    var more = t.closest('.hz-more'); if (more) { verseDetails(more.dataset.a); return; }
    var dn = t.closest('.hz-w .dn'); if (dn) { H.sel = { k: dn.dataset.a, w: 0 }; playRange(dn.dataset.a, dn.dataset.a, { reps: 1, label: 'Vers' }); return; }
    var sb = t.closest('.ksura'); if (sb) { var s = +sb.dataset.s; playRange(s + ':1', s + ':' + KSN[s], { label: 'Sure' }); return; }
    var w = t.closest('.hz-w .t[data-w]');
    if (w) {
      if (H.mode === 'test' || (H.mode === 'learn' && w.classList.contains('hw-hid'))) return;
      H.sel = { k: w.dataset.a, w: +w.dataset.w }; paint(); wordPop(w.dataset.a, +w.dataset.w); return;
    }
    var tv = t.closest('.ktv'); if (tv) { H.sel = { k: tv.dataset.a, w: 0 }; show(tv.dataset.a, 0); return; }
  });
  bar.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var menu = $('hz-menu');
    if (b.id === 'hz-fab') {
      if (H.mode) { if (H.mode === 'test' && T && T.kind === 'mem') testDone(); else endMode(); return; }
      if (PL) { if (au.paused) au.play(); else au.pause(); return; }
      var open = menu.hidden; menu.hidden = !open; b.setAttribute('aria-expanded', String(open)); bar.classList.toggle('menu', open); return;
    }
    if (b.closest('#hz-menu')) {
      menu.hidden = true; bar.classList.remove('menu'); $('hz-fab').setAttribute('aria-expanded', 'false');
      var m = b.dataset.m, k = H.sel ? H.sel.k : firstKey(H.page);
      if (m === 'listen') playRange(k, rangeEnd(k));
      else if (m === 'recite') startRecite(null, false);
      else if (m === 'hide') { H.hide = true; paint(); startRecite(null, false); }
      else if (m === 'test') testSheet();
      else if (m === 'learn') learnSheet();
      else if (m === 'rec') startRecOnly(k);
      return;
    }
    if (b.id === 'hz-st-x') { if (H.mode === 'test' && T && T.kind === 'mem') { testDone(); return; } endMode(); stopPlay(); return; }
    if (b.closest('.hz-panel [data-act]')) { act(b); return; }
    if (b.id === 'hz-err') errSheet();
    else if (b.id === 'hz-recs') recSheet();
    else if (b.id === 'hz-trb') { P.tr = !P.tr; sset('tr', P.tr ? '1' : '0'); render(H.page, true); }
    else if (b.id === 'hz-hide') { H.hide = !H.hide; paint(); toast(H.hide ? 'Text verdeckt. Beim Rezitieren erscheinen die Wörter, die du richtig sagst.' : 'Text wieder sichtbar.'); }
    else if (b.id === 'hz-help') legendSheet();
  });
  document.addEventListener('keydown', function (e) {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'Escape') { closeSheet(); return; }
    if (document.querySelector('.hz-sheet')) return;
    if (e.key === 'ArrowLeft') go(H.page + 1); else if (e.key === 'ArrowRight') go(H.page - 1);
  });
  (function swipe() {
    var sx = 0, sy = 0, st = 0;
    app.addEventListener('touchstart', function (e) { if (e.touches.length !== 1 || !e.target.closest('.hz-body')) { st = 0; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
    app.addEventListener('touchend', function (e) {
      if (!st || A.zoom() > 1) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; st = 0;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 50) go(H.page + (dx > 0 ? 1 : -1));
    }, { passive: true });
  })();
  window.addEventListener('resize', function () { if (P.view === 'mushaf' && H.page) A.kFitD(); });
  // Mit zwei Fingern zoomen: neue Größe merken (wie Schriftgröße am Zahnrad)
  if (A.pinch) A.pinch(function (z) { if (P.view !== 'mushaf') return; P.size = z; sset('size', z); }, true);
  window.addEventListener('hashchange', function () { var m = /^#p(\d+)$/.exec(location.hash); if (m && +m[1] !== H.page) go(+m[1]); });

  /* ---------- Start ---------- */
  applyCol(); A.zoom(P.view === 'mushaf' ? P.size : 1);
  var start = 1, mh;
  if ((mh = /^#p(\d+)$/.exec(location.hash))) start = +mh[1];
  else if ((mh = /^#a(\d+):(\d+)$/.exec(location.hash)) && KSN[+mh[1]]) { H.sel = { k: mh[1] + ':' + mh[2], w: 0 }; start = A.kPageOf(+mh[1], +mh[2]); }
  else if ((mh = /^#s(\d+)$/.exec(location.hash)) && KSN[+mh[1]]) start = A.kPageOf(+mh[1], 1);
  else { try { var lp = JSON.parse(store('elifba-h-pos') || 'null'); if (lp && lp.p) { start = lp.p; if (lp.k) H.sel = { k: lp.k, w: 0 }; } } catch (e) {} }
  render(start);
  status();
  // Aufruf aus dem Koran-Reiter: gewählte Funktion gleich starten
  var go0 = null; try { go0 = sessionStorage.getItem('elifba-h-go'); sessionStorage.removeItem('elifba-h-go'); } catch (e) {}
  needQ(function () {
    if (!go0) return;
    var b0 = document.querySelector('#hz-menu button[data-m="' + go0 + '"]'); if (b0) b0.click();
  });
};
