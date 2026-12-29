/* Meine arabische Nachhilfe: was Ertugrul im Arabischunterricht lernt, als eigener Bereich der App.
   Jedes Thema = Kapitel in der Reihenfolge seiner Unterlagen + Übung am Ende. Neue Themen einfach in TOPICS anhängen.
   Arabisch in Diyanet-Schrift (kWords, eigener Satz 'n'), Ton NUR al-Ḥuṣarī und nur genau der gezeigte Ausschnitt
   (Wortzeiten quran.com, auf Diyanet-Wörter übertragen, siehe rezitieren/w/). Ohne passende Aufnahme: kein Ton. */
window.NH = function (api) {
  'use strict';
  var app = document.getElementById('app'); app.classList.add('nhc'); var esc = api.esc, store = api.store, ND = window.NH_D;
  window.DIY = window.DIY || {}; window.DIYR = window.DIYR || {};
  window.DIY.n = ND.seg; window.DIYR.n = ND.rr; window.NH_W = ND.w || {};
  var CLIP = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/';
  var REC = 'Maḥmūd Khalīl al-Ḥuṣarī';
  var C = { izhar: '#3d4975', igm: '#d17734', igb: '#d17734', iqlab: '#7b5f95', ikhfa: '#5c8745' };
  var RN = { izhar: 'Iẓhār', igm: 'Idghām mit Ghunna', igb: 'Idghām ohne Ghunna', iqlab: 'Iqlāb', ikhfa: 'Ikhfāʾ' };
  var RDE = { izhar: 'deutlich aussprechen', igm: 'verschmelzen, Nasalklang bleibt', igb: 'ganz verschmelzen, kein Nasalklang', iqlab: 'wird zu Mīm', ikhfa: 'verstecken, mit Ghunna' };
  var LET = { izhar: 'ء ه ع ح غ خ', igm: 'ي ن م و', igb: 'ر ل', iqlab: 'ب', ikhfa: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك' };
  function ruleOf(ch) { for (var r in LET) if (LET[r].split(' ').indexOf(ch) >= 0) return r; return ''; }
  function bdi(t) { return '\u200e<bdi class="nar">' + t + '</bdi>\u200e'; }

  /* ---------- Beispiele aus den Folien ---------- */
  function ex(g, i) { return ND.ex[g][i]; }
  function exText(e) { return api.qWords(e[0]).slice(e[1], e[2] + 1).join(' '); }
  function plain(h) { return h.replace(/<[^>]+>/g, ''); }
  function exRef(e) { return api.sname(+e[0].split(':')[0]) + ' ' + e[0]; }
  function playEx(e, el) {
    if (!e[4]) return;
    var whole = e[1] === 0 && e[2] === api.qWords(e[0]).length - 1;
    api.stopTTS();
    api.playClip(CLIP + e[0].split(':')[0] + '.mp3', e[3], e[4], exRef(e), (whole ? 'Ganzer Vers' : e[1] === e[2] ? 'Genau dieses Wort' : 'Genau diese Wörter') + ' · ' + REC, el);
  }
  // Kachel: Text ist genau das, was man hört
  function tile(g, i, cls) {
    var e = ex(g, i); if (!e || !e[4]) return '';
    var n = plain(exText(e)).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').length;
    if (!cls) cls = n > 22 ? 'w9' : n > 11 ? 'w2' : '';
    return '<button class="nh-t' + (cls ? ' ' + cls : '') + '" data-g="' + g + '" data-i="' + i + '" aria-label="' + esc(exRef(e)) + ' anhören"><span class="ar">' + exText(e) + '</span><small>' + esc(exRef(e)) + '</small></button>';
  }
  function tiles(g, from, to) {
    var h = '', n = ND.ex[g].length; for (var i = from || 0; i < (to === undefined ? n : to); i++) h += tile(g, i);
    return '<div class="nh-tiles">' + h + '</div>';
  }
  // Vers bzw. Versstück mit Bedeutung, ganze Breite
  function verse(g, i, de) {
    var e = ex(g, i); if (!e) return '';
    return '<button class="nh-v" data-g="' + g + '" data-i="' + i + '"' + (e[4] ? '' : ' disabled') + '>' + (e[4] ? '<span class="pl" aria-hidden="true">▶</span>' : '') +
      '<span class="ar">' + exText(e) + '</span>' + (de ? '<span class="de">' + esc(de) + '</span>' : '') + '<small>' + esc(exRef(e)) + '</small></button>';
  }
  function letters(r, big) {
    return '<div class="nh-lets' + (big ? ' big' : '') + '" style="--c:' + C[r] + '">' + LET[r].split(' ').map(function (x) { return '<span class="ar">' + x + '</span>'; }).join('') + '</div>';
  }

  /* ---------- Thema 1: Tajwīd, Istiʿāḏa und Basmala ---------- */
  var ISTI = 'اَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّج۪يمِ';
  var T1 = { id: 't1', short: 'اَلتَّجْو۪يدُ', t: 'Tajwīd, Istiʿāḏa und Basmala', ar: 'اَلتَّجْو۪يدُ وَالْاِسْتِعَاذَةُ وَالْبَسْمَلَةُ', sub: 'Was Tajwīd ist, warum es Pflicht ist, und wie du eine Sure richtig beginnst.',
    ch: [
      { h: 'Was bedeutet Tajwīd?', ar: 'اَلتَّجْو۪يدُ', b: [
        ['p', '<b>Sprachlich:</b> etwas schön machen, gut machen.'],
        ['p', '<b>Fachlich (im Islam):</b> jedem Laut sein Recht geben. Das heißt: jeden Buchstaben richtig aussprechen.'],
        ['note', 'Die Regeln der Qur’ān-Rezitation sind keine Musikregeln, sondern Ausspracheregeln.']
      ] },
      { h: 'Ist Tajwīd Pflicht?', ar: 'حُكْمُهُ', b: [
        ['p', 'Mit Tajwīd rezitieren ist Pflicht für jeden, der den Qur’ān liest: <b>Farḍ ʿAyn</b>.'],
        ['p', 'Die Regeln zu kennen und sie anderen beizubringen ist <b>Farḍ Kifāya</b>: keine Pflicht für jeden Einzelnen, wenn es genug Muslime gibt, die das tun.'],
        ['h', 'Die Belege'],
        ['v', 't1', 0, '„Und trage den Qur’ān wohlgeordnet vor.“'],
        ['v', 't1', 1, '„Diejenigen, denen Wir die Schrift gegeben haben, lesen sie, wie es ihr zusteht. Sie glauben daran.“'],
        ['p', 'Wohlgeordnet vortragen heißt: den Qur’ān so lesen, wie er offenbart wurde. Und das ist Lesen mit Tajwīd.']
      ] },
      { h: 'Die Istiʿāḏa', ar: 'اَلْاِسْتِعَاذَةُ', b: [
        ['big', ISTI, '„Ich suche Zuflucht bei Allah vor dem verfluchten Satan.“'],
        ['p', 'Das ist die bekannteste und die bevorzugte Form, denn sie stimmt direkt mit dem Qur’ān überein:'],
        ['words', 't1', 2, ['So wenn', 'du vorträgst', 'den Qur’ān', 'so suche Zuflucht', 'bei Allah', 'vor', 'dem Satan', 'dem verfluchten'], '„Wenn du nun den Qur’ān vortragen willst, dann suche Zuflucht bei Allah vor dem verfluchten Satan.“'],
        ['h', 'Weitere Formen der Istiʿāḏa'],
        ['ar', 'اَعُوذُ بِاللّٰهِ السَّم۪يعِ الْعَل۪يمِ مِنَ الشَّيْطَانِ الرَّج۪يمِ'],
        ['ar', 'اَعُوذُ بِاللّٰهِ السَّم۪يعِ الْعَل۪يمِ مِنَ الشَّيْطَانِ الرَّج۪يمِ مِنْ هَمْزِه۪ وَنَفْخِه۪ وَنَفْثِه۪'],
        ['ar', 'اَللّٰهُمَّ اِنّ۪ٓي اَعُوذُ بِكَ مِنَ الشَّيْطَانِ الرَّج۪يمِ وَهَمْزِه۪ وَنَفْخِه۪ وَنَفْثِه۪'],
        ['h', 'Laut oder leise?'],
        ['two', 'Laut ist erwünscht, wenn …', ['du in einer Gruppe vorliest und der Erste bist.', 'du willst, dass die Leute aufmerksam werden und zuhören, zum Beispiel als Lehrer vor seinen Schülern.'],
          'Leise ist erwünscht, wenn …', ['du für dich liest, leise oder laut.', 'du betest.', 'du in einer Gruppe vorliest und nicht der Erste bist.']]
      ] },
      { h: 'Die Basmala', ar: 'اَلْبَسْمَلَةُ', b: [
        ['v', 't1', 3, '„Im Namen Allahs, des Allerbarmers, des Barmherzigen.“'],
        ['p', 'Basmala heißt: „Bismillāhi r-raḥmāni r-raḥīm“ sagen.'],
        ['p', 'Die Gelehrten sind sich einig: Vor <b>jeder Sure</b> liest man die Basmala. Einzige Ausnahme ist <b>Sure 9, at-Tauba</b>. Dort gibt es keine Basmala.'],
        ['note', 'Liest du laut, sagst du Istiʿāḏa und Basmala laut. Liest du leise, sagst du sie leise. Das gilt für das Qur’ān-Lesen außerhalb des Gebets.']
      ] },
      { h: 'Wann sagt man Istiʿāḏa und Basmala?', b: [
        ['rows', [['Istiʿāḏa', 'immer vor dem Qur’ān-Lesen'], ['Beginn einer Sure', 'Istiʿāḏa und Basmala. Ausnahme: Sure 9, at-Tauba, nur Istiʿāḏa'], ['Mitten in einer Sure', 'Istiʿāḏa immer. Die Basmala darfst du wählen, dann gibt es 3 Fälle:']]],
        ['case', 'ok', '1. Wünschenswert', 'Der Vers danach erzählt von Allah.', 't1', 4, '„Allah, es gibt keinen Gott außer Ihm, dem Lebendigen, dem Beständigen.“'],
        ['case', 'no', '2. Verhasst', 'Der Vers danach erzählt vom Satan, von der Strafe oder von den Ungläubigen.', 't1', 5, '„Der Satan verspricht euch Armut und befiehlt euch das Schändliche.“'],
        ['case', 'eq', '3. Gleichgültig', 'Der Vers danach erzählt von den Gläubigen.', 't1', 6, '„O die ihr glaubt, wenn ihr auf diejenigen trefft, die ungläubig sind …“']
      ] },
      { h: 'Die Basmala im Gebet', b: [
        ['p', 'Die <b>Ḥanbaliten und Ḥanafiten</b> sagen: Bei der Fātiḥa liest man die Basmala leise, obwohl sie auch ein Vers ist. Der Grund ist der Hadith von Anas ibn Mālik:'],
        ['quote', '„Ich betete mit dem Gesandten Allahs ﷺ, mit Abū Bakr, ʿUmar und ʿUṯmān, und ich hörte keinen von ihnen Bismillāhi r-raḥmāni r-raḥīm rezitieren.“', 'Ṣaḥīḥ Muslim'],
        ['p', 'Die <b>Schāfiʿiten</b> sagen: In den lauten Gebeten (Fajr, Maghrib und ʿIschāʾ) liest man sie bei der Fātiḥa auch laut, genau wie bei den anderen Suren außer at-Tauba.'],
        ['note', 'Die stärkere Meinung ist jedoch, dass man sie leise liest. Wa llāhu aʿlam.']
      ] },
      { h: 'Eine Sure beginnen', b: [
        ['p', 'Du hast <b>4 Möglichkeiten</b>, Istiʿāḏa, Basmala und den Anfang der Sure zu lesen. Alle sind erlaubt. Tippe eine an, dann siehst und hörst du, wie es geht.'],
        ['flow', 'Alles verbinden', 'IBA', '++'],
        ['flow', 'Zweimal verbinden', 'IBA', '+|'],
        ['flow', 'Zweimal verbinden', 'IBA', '|+'],
        ['flow', 'Alles trennen', 'IBA', '||'],
        ['h', 'Ausnahme Sure at-Tauba: nur 2 Möglichkeiten'],
        ['flow', 'Alles verbinden', 'IT', '+'],
        ['flow', 'Alles trennen', 'IT', '|']
      ] },
      { h: 'Zwei Suren verbinden', b: [
        ['p', 'Liest du am Ende einer Sure gleich die nächste, sind <b>3 Wege erlaubt</b> und einer verboten.'],
        ['flow', 'Alles verbinden', 'EBN', '++'],
        ['flow', 'Verbinden 1×', 'EBN', '|+'],
        ['flow', 'Alles trennen', 'EBN', '||'],
        ['flow', 'Vorsicht, verboten', 'EBN', '+|', 'x'],
        ['note', 'Verboten ist: die letzte Aya mit der Basmala verbinden, dann anhalten und erst danach die nächste Sure beginnen. Dann klingt es, als gehöre die Basmala zur alten Sure. Sie gehört aber zur neuen.']
      ] }
    ],
    quiz: [
      ['Was heißt Tajwīd sprachlich?', ['etwas schön und gut machen', 'schnell lesen', 'schön singen'], 'Tajwīd kommt von „gut machen“.'],
      ['Tajwīd-Regeln sind …', ['Ausspracheregeln', 'Musikregeln', 'Schreibregeln'], 'Es geht darum, jeden Buchstaben richtig auszusprechen.'],
      ['Mit Tajwīd rezitieren ist …', ['Farḍ ʿAyn: Pflicht für jeden', 'Farḍ Kifāya: Pflicht für einige', 'freiwillig'], 'Jeder, der den Qur’ān liest, liest ihn mit Tajwīd.'],
      ['Die Tajwīd-Regeln kennen und lehren ist …', ['Farḍ Kifāya', 'Farḍ ʿAyn', 'nicht erlaubt'], 'Es reicht, wenn genug Muslime das tun.'],
      ['Wann sagst du die Istiʿāḏa?', ['immer vor dem Qur’ān-Lesen', 'nur im Gebet', 'nur am Ende'], 'Belege: Sure an-Naḥl 16:98.'],
      ['Warum ist أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّج۪يمِ die bevorzugte Form?', ['Sie stimmt direkt mit dem Qur’ān überein (16:98).', 'Sie ist die kürzeste.', 'Sie steht in der Fātiḥa.'], 'Im Vers 16:98 steht genau: فَاسْتَعِذْ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّج۪يمِ.'],
      ['Du liest in einer Gruppe als Erster vor. Wie sagst du die Istiʿāḏa?', ['laut', 'leise', 'gar nicht'], 'Laut, damit alle aufmerksam werden.'],
      ['Wie sagst du die Istiʿāḏa im Gebet?', ['leise', 'laut', 'gar nicht'], 'Im Gebet sagt man sie leise.'],
      ['Welche Sure beginnt ohne Basmala?', ['Sure 9, at-Tauba', 'Sure 1, al-Fātiḥa', 'Sure 112, al-Iḫlāṣ'], 'Bei at-Tauba sagst du nur die Istiʿāḏa.'],
      ['Mitten in der Sure, der nächste Vers erzählt von Allah (2:255). Die Basmala ist …', ['wünschenswert', 'verhasst', 'verboten'], 'Erzählt der Vers von Allah, ist die Basmala wünschenswert.'],
      ['Mitten in der Sure, der nächste Vers erzählt vom Satan (2:268). Die Basmala ist …', ['verhasst', 'wünschenswert', 'gleichgültig'], 'Vor Versen über den Satan, die Strafe oder die Ungläubigen liest man sie nicht.'],
      ['Mitten in der Sure, der nächste Vers erzählt von den Gläubigen (8:15). Die Basmala ist …', ['gleichgültig', 'verhasst', 'Pflicht'], 'Bei Versen über die Gläubigen ist es gleich.'],
      ['Wie liest man die Basmala im Gebet nach der stärkeren Meinung?', ['leise', 'laut', 'gar nicht'], 'Wegen des Hadiths von Anas ibn Mālik.'],
      ['Wie viele Möglichkeiten hast du, wenn du eine Sure beginnst?', ['4', '3', '2'], 'Alles verbinden, zweimal verbinden (2 Arten), alles trennen.'],
      ['Und bei Sure at-Tauba?', ['2', '4', '3'], 'Ohne Basmala bleiben nur: verbinden oder trennen.'],
      ['Welcher Weg ist beim Verbinden zweier Suren verboten?', ['letzte Aya + Basmala, Pause, 1. Aya', 'alles verbinden', 'alles trennen'], 'Sonst klingt die Basmala, als gehöre sie zur alten Sure.']
    ] };

  /* ---------- Thema 2: Nūn sākina und Tanwīn ---------- */
  var T2 = { id: 't2', short: 'نْ ـًـٍـٌ', t: 'Nūn sākina und Tanwīn', ar: 'اَحْكَامُ النُّونِ السَّاكِنَةِ وَالتَّنْو۪ينِ', sub: 'Die 4 Regeln: Iẓhār, Idghām, Iqlāb und Ikhfāʾ, mit Beispielen aus dem Qur’ān zum Anhören.',
    ch: [
      { h: 'Was ist Tanwīn?', ar: 'اَلتَّنْو۪ينُ', b: [
        ['p', 'Tanwīn heißt: Ans Wortende kommt ein Nūn sākina ' + bdi('نْ') + ' dazu. Dieses Nūn wird <b>gesprochen, aber nicht geschrieben</b>.'],
        ['p', 'Statt des Nūn schreiben wir zwei Fatḥa, zwei Ḍamma oder zwei Kasra auf bzw. unter den Buchstaben:'],
        ['forms'],
        ['p', 'Tanwīn kommt nur am Ende eines Wortes vor. Gesprochen wird es nur, wenn du <b>weiterliest</b>, nicht beim Anhalten.'],
        ['note', 'Nach einem Tanwīn mit Fatḥa steht meistens ein Alif. Dieses Alif sprichst du nicht, wenn du das Tanwīn liest.'],
        ['p', 'Für Nūn sākina und Tanwīn gibt es <b>4 Regeln</b>. Die lernst du jetzt.']
      ] },
      { h: 'Die 4 Regeln auf einen Blick', b: [
        ['p', 'Nūn sākina ' + bdi('نْ') + ' und Tanwīn ' + bdi('بً بٍ بٌ') + ' haben die gleichen Regeln, weil man beim Tanwīn ja auch ein Nūn sākina spricht.'],
        ['p', 'Wichtig ist nur: <b>Welcher Buchstabe kommt danach?</b> Der entscheidet, welche der 4 Regeln gilt.'],
        ['four']
      ] },
      { h: '1. Iẓhār · deutlich aussprechen', ar: 'اَلْاِظْهَارُ', r: 'izhar', b: [
        ['p', 'Kommt nach einem Nūn sākina oder Tanwīn einer der <b>6 Rachenbuchstaben</b>, wird das Nūn ganz normal und deutlich gesprochen, ohne es in die Länge zu ziehen und ohne es zu verstecken.'],
        ['lets', 'izhar'],
        ['p', 'Im Muṣḥaf (Madīna-Druck) erkennst du Iẓhār daran: Das Nūn trägt ein Sukūn-Köpfchen ' + bdi('نۡ') + ', und beim Tanwīn stehen die zwei Zeichen genau übereinander.'],
        ['h', 'Beispiele mit Nūn sākina'], ['tiles', 'izhar_n'],
        ['h', 'Beispiele mit Tanwīn'], ['tiles', 'izhar_t'],
        ['h', 'Auch in einem Wort'], ['tiles', 'izhar_w']
      ] },
      { h: '2. Idghām · verschmelzen', ar: 'اَلْاِدْغَامُ', r: 'igm', b: [
        ['p', 'Idghām heißt: <b>zwei Laute verschmelzen</b>. Das Nūn geht in den nächsten Buchstaben über. Manchmal verschwindet es ganz, manchmal bleibt seine Ghunna (der Nasalklang) erhalten.'],
        ['p', 'Idghām gibt es vor den 6 Buchstaben des Merkworts ' + bdi('يَرْمَلُونَ') + ' (yarmalūn).'],
        ['two2', 'Idghām mit Ghunna', 'igm', 'Merkwort ' + bdi('يَنْمُو') + ' (yanmū). Das Nūn verschmilzt, und du bleibst eine Ḥaraka lang mit Nasalklang auf dem Buchstaben.', 'Idghām ohne Ghunna', 'igb', 'Vor ر und ل. Das Nūn verschwindet ganz, der Buchstabe wird mit Shadda gelesen, ohne Nasalklang und ohne darauf zu bleiben.'],
        ['h', 'Vollständig oder unvollständig?'],
        ['rows', [['Vollständig (' + bdi('اِدْغَامٌ كَامِلٌ') + ')', 'Ton und Ghunna des Nūn verschwinden. Der Buchstabe danach bekommt eine Shadda, vom Nūn bleibt nichts übrig. Das gilt vor ر ل (ohne Ghunna) und vor ن م (die Ghunna gehört dann zum ن bzw. م mit Shadda).'],
          ['Unvollständig (' + bdi('اِدْغَامٌ نَاقِصٌ') + ')', 'Vor ي und و: Wir sprechen kein Nūn mehr, aber Yā und Wāw behalten die Ghunna vom Nūn und werden länger gezogen. Im Muṣḥaf steht hier keine Shadda.']]],
        ['h', 'Beispiele aus dem Unterricht'], ['tiles', 's7', 0, 8],
        ['h', 'Mit Ghunna vor ي'], ['tiles', 'ig_y'],
        ['h', 'Mit Ghunna vor ن'], ['tiles', 'ig_n'],
        ['h', 'Mit Ghunna vor م'], ['tiles', 'ig_m'],
        ['h', 'Mit Ghunna vor و'], ['tiles', 'ig_w'],
        ['h', 'Ohne Ghunna vor ر'], ['tiles', 'ib_r'],
        ['h', 'Ohne Ghunna vor ل'], ['tiles', 'ib_l'],
        ['h', 'In ganzen Versen: vor ن und م'], ['vlist', 'v_nm'],
        ['h', 'In ganzen Versen: vor ل und ر'], ['vlist', 'v_lr'],
        ['note', 'Idghām gilt nur über die Wortgrenze: Nūn am Ende des einen Wortes, der Buchstabe am Anfang des nächsten. Steht beides in einem Wort, bleibt das Nūn deutlich, z. B. ' + bdi('دُنْيَا') + ' (dunyā), ' + bdi('بُنْيَانٌ') + ' (bunyān), ' + bdi('صِنْوَانٌ') + ' (ṣinwān) und ' + bdi('قِنْوَانٌ') + ' (qinwān).']
      ] },
      { h: '3. Iqlāb · umwandeln', ar: 'اَلْاِقْلَابُ', r: 'iqlab', b: [
        ['p', 'Kommt nach einem Nūn sākina oder Tanwīn ein ' + bdi('ب') + ', <b>verwandeln wir das Nūn in ein Mīm</b>. Das Mīm wird versteckt, mit Ghunna eine Ḥaraka lang gezogen und dann mit dem ب verbunden.'],
        ['lets', 'iqlab'],
        ['p', 'Im Muṣḥaf (Madīna-Druck) steht dann ein kleines Mīm über dem Nūn bzw. beim Tanwīn.'],
        ['eq', [['iq', 1, 'مِمْ بَعْدِ'], ['iq', 7, 'يَمْبَغ۪ي'], ['iq', 8, 'خَب۪يرُمْ بَص۪يرٌ'], ['iq', 9, 'مَشَّٓاءِمْ بِنَم۪يمٍ'], ['iq', 5, 'سَم۪يعَمْ بَص۪يرًا']]],
        ['h', 'Weitere Beispiele'], ['tlist', 'iq', [0, 2, 3, 4, 6]],
        ['h', 'In ganzen Versen'], ['vlist', 'v_iq']
      ] },
      { h: '4. Ikhfāʾ · verbergen', ar: 'اَلْاِخْفَاءُ', r: 'ikhfa', b: [
        ['p', 'Ikhfāʾ heißt „verschleiern“: ein verstecktes Nūn mit Ghunna. Der Laut liegt zwischen Idghām und Iẓhār, also weder deutlich noch verschmolzen.'],
        ['p', 'Dazu gehören <b>alle restlichen 15 Buchstaben</b>:'],
        ['lets', 'ikhfa'],
        ['p', 'Wenn du das Nūn vor einem Ikhfāʾ-Buchstaben liest, berührst du mit der Zunge <b>nicht</b> die Stelle des Nūn, sondern gehst schon zur Aussprachestelle des nächsten Buchstabens.'],
        ['tiles', 'ik', 6, 8],
        ['h', 'Ghunna dunkel oder hell'],
        ['two2', 'Dunkel', 'ikhfa', 'Vor den dicken Buchstaben ' + bdi('ص ض ط ظ ق') + ' klingt die Ghunna dunkel und voll.', 'Hell', 'ikhfa', 'Vor allen anderen Ikhfāʾ-Buchstaben ' + bdi('ت ث ج د ذ ز س ش ف ك') + ' klingt sie hell.'],
        ['h', 'Dunkel'], ['tiles', 'ik', 0, 3],
        ['h', 'Hell'], ['tiles', 'ik', 3, 6],
        ['h', 'Alle 15 Buchstaben'], ['ltable'],
        ['h', 'In ganzen Versen'], ['vlist', 'v_ik']
      ] },
      { h: 'Zusammenfassung', b: [['sum']] }
    ] };

  var TOPICS = [T1, T2];

  /* ---------- Darstellung ---------- */
  var FL = { I: 'Istiʿāḏa', B: 'Basmala', A: '1. Aya', T: '1. Aya', E: 'Letzte Aya', N: '1. Aya' };
  // Bausteine der Abläufe: Istiʿāḏa ohne Ton (kein Qur’ān-Vers), sonst al-Ḥuṣarī
  var FX = { I: { ar: ISTI, tr: 'Aʿūḏu billāhi mina š-šaiṭāni r-raǧīm' }, B: { e: 3, tr: 'Bismillāhi r-raḥmāni r-raḥīm', sub: '' }, A: { e: 7, tr: 'Qul huwa llāhu aḥad', sub: 'Sure al-Iḫlāṣ' },
    T: { e: 10, tr: 'Barāʾatun mina llāhi wa rasūlihī …', sub: 'Sure at-Tauba' }, E: { e: 8, tr: 'Wa lam yakun lahū kufuwan aḥad', sub: 'Ende von al-Iḫlāṣ' }, N: { e: 9, tr: 'Qul aʿūḏu bi-rabbi l-falaq', sub: 'nächste Sure al-Falaq' } };
  function flowHtml(it) {
    var p = it[2].split(''), j = it[3].split('');
    var h = '<div class="iflow nh-flow' + (it[4] === 'x' ? ' bad' : '') + '"><b>' + esc(it[1]) + '</b><div class="fl">' + p.map(function (x, k) {
      return '<span class="fb">' + FL[x] + '</span>' + (k < j.length ? (j[k] === '|' ? '<span class="fp">Pause</span>' : '<span class="fj">+ verbinden</span>') : '');
    }).join('') + '</div><span class="ftip">Antippen: so liest du es</span><div class="fdet" hidden>';
    p.forEach(function (x, k) {
      var F = FX[x];
      h += '<div class="frow"><b>' + esc(FL[x] + (F.sub ? ' · ' + F.sub : '')) + '</b>' + (F.e !== undefined ? '<span class="ar">' + exText(ex('t1', F.e)) + '</span>' : '<span class="ar">' + F.ar + '</span>') + '<i>' + esc(F.tr) + '</i>' +
        (F.e !== undefined ? '<button class="fplay nh-x" data-g="t1" data-i="' + F.e + '"><span class="play" aria-hidden="true">▶</span> anhören</button>' : '<small class="nh-mute">Kein Qur’ān-Vers, darum ohne Aufnahme.</small>') + '</div>';
      if (k >= j.length) return;
      if (j[k] === '|') h += '<div class="fstep fpause"><b>Pause</b><span>Hier hältst du an und atmest kurz. Der letzte Buchstabe bekommt beim Anhalten ein Sukūn.</span></div>';
      else h += '<div class="fstep fjoin"><b>+ verbinden</b><span>' + (x === 'E' ? 'Ohne Pause weiter: Das Tanwīn von aḥadun liest du weiter, und vor dem ب wird das n zu m (Iqlāb): aḥadum-bismillāh.' : 'Ohne Atempause direkt weiter. Das م am Ende bekommt dabei eine Kasra: …r-raǧīmi bismillāh bzw. …r-raḥīmi qul.') + '</span></div>';
    });
    if (it[4] === 'x') h += '<div class="fstep fbad"><b>Warum nicht?</b><span>Dann klingt es, als gehöre die Basmala zum Ende der alten Sure. Sie gehört aber zum Anfang der neuen Sure.</span></div>';
    return h + '</div></div>';
  }
  function sumHtml() {
    return '<table class="nh-sum"><thead><tr><th>Regel</th><th>Buchstaben danach</th><th>So liest du</th></tr></thead><tbody>' +
      ['izhar', 'igm', 'igb', 'iqlab', 'ikhfa'].map(function (r) {
        return '<tr style="--c:' + C[r] + '"><td><b>' + RN[r] + '</b></td><td class="ar">' + LET[r] + '</td><td>' + RDE[r] + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  function fourHtml() {
    var order = [['izhar', 'Iẓhār', 'اِظْهَارٌ', 'deutlich aussprechen', 2], ['igm', 'Idghām', 'اِدْغَامٌ', 'verschmelzen', 3], ['iqlab', 'Iqlāb', 'اِقْلَابٌ', 'umwandeln', 4], ['ikhfa', 'Ikhfāʾ', 'اِخْفَاءٌ', 'verbergen', 5]];
    return '<div class="nh-four">' + order.map(function (o) {
      var l = o[0] === 'igm' ? '<span class="ar">ي ن م و</span><small>mit Ghunna</small><span class="ar">ر ل</span><small>ohne Ghunna</small>' : '<span class="ar">' + LET[o[0]] + '</span>';
      return '<a class="nh-r" href="nachhilfe/#t2-' + o[4] + '" style="--c:' + C[o[0]] + '"><span class="ar nh-rn">' + o[2] + '</span><b>' + o[1] + '</b><i>' + o[3] + '</i>' + l + '</a>';
    }).join('') + '</div>';
  }
  function ltable() {
    var L = LET.ikhfa.split(' '), h = '<div class="nh-lt">';
    L.forEach(function (x, i) { h += '<div class="row"><span class="ar l" style="--c:' + C.ikhfa + '">' + x + '</span>' + tile('ik_t', i * 2, 'x') + tile('ik_t', i * 2 + 1, 'x') + '</div>'; });
    return h + '</div>';
  }
  function block(it) {
    var t = it[0];
    if (t === 'p') return '<p>' + it[1] + '</p>';
    if (t === 'h') return '<h3 class="nh-h">' + esc(it[1]) + '</h3>';
    if (t === 'note') return '<p class="inote">' + it[1] + '</p>';
    if (t === 'quote') return '<blockquote class="nh-q">' + esc(it[1]) + '<small>' + esc(it[2]) + '</small></blockquote>';
    if (t === 'big') return '<div class="ibig"><span class="ar">' + it[1] + '</span><span class="de">' + esc(it[2]) + '</span></div>';
    if (t === 'ar') return '<p class="nh-ar ar">' + it[1] + '</p>';
    if (t === 'v') return verse(it[1], it[2], it[3]);
    if (t === 'vlist') { var h = ''; for (var i = 0; i < ND.ex[it[1]].length; i++) h += verse(it[1], i); return '<div class="nh-vl">' + h + '</div>'; }
    if (t === 'tiles') return tiles(it[1], it[2], it[3]);
    if (t === 'tlist') return '<div class="nh-tiles">' + it[2].map(function (i) { return tile(it[1], i); }).join('') + '</div>';
    if (t === 'lets') return letters(it[1], true);
    if (t === 'rows') return '<dl class="nh-rows">' + it[1].map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>';
    if (t === 'two') return '<div class="nh-two"><div><b>' + esc(it[1]) + '</b><ul>' + it[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div><div><b>' + esc(it[3]) + '</b><ul>' + it[4].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div>';
    if (t === 'two2') return '<div class="nh-two"><div style="--c:' + C[it[2]] + '"><b class="c">' + esc(it[1]) + '</b><p>' + it[3] + '</p></div><div style="--c:' + C[it[5]] + '"><b class="c">' + esc(it[4]) + '</b><p>' + it[6] + '</p></div></div>';
    if (t === 'case') return '<div class="icase ' + it[1] + '"><b>' + esc(it[2]) + '</b><span>' + esc(it[3]) + '</span>' + verse(it[4], it[5], it[6]) + '</div>';
    if (t === 'flow') return flowHtml(it);
    if (t === 'words') {
      var e = ex(it[1], it[2]), w = api.qWords(e[0]).slice(e[1], e[2] + 1);
      return '<div class="nh-words">' + w.map(function (x, k) { return '<button class="nh-w" data-g="' + it[1] + '" data-i="' + it[2] + '" data-w="' + k + '"><span class="ar">' + x + '</span><small>' + esc(it[3][k] || '') + '</small></button>'; }).join('') + '</div>' + verse(it[1], it[2], it[4]);
    }
    if (t === 'forms') return '<div class="nh-forms">' + [['بً', 'zwei Fatḥa', 'ban'], ['بٍ', 'zwei Kasra', 'bin'], ['بٌ', 'zwei Ḍamma', 'bun']].map(function (f) { return '<div><span class="ar">' + f[0] + '</span><b>' + f[2] + '</b><small>' + f[1] + '</small></div>'; }).join('') + '</div>';
    if (t === 'four') return fourHtml();
    if (t === 'eq') return '<div class="nh-eq">' + it[1].map(function (q) { var e = ex(q[0], q[1]); return '<div class="row">' + tile(q[0], q[1], 'x') + '<span class="is">wird gelesen wie</span><span class="ar said">' + q[2] + '</span></div>'; }).join('') + '</div>';
    if (t === 'ltable') return ltable();
    if (t === 'sum') return sumHtml();
    return '';
  }
  // Vorlesetext: nur der deutsche Text eines Kapitels
  var LN = { 'ء': 'Hamza', 'ا': 'Alif', 'ب': 'Bā', 'ت': 'Tā', 'ث': 'Thā', 'ج': 'Dschīm', 'ح': 'Ḥā', 'خ': 'Khā', 'د': 'Dāl', 'ذ': 'Dhāl', 'ر': 'Rā', 'ز': 'Zāy', 'س': 'Sīn', 'ش': 'Schīn', 'ص': 'Ṣād', 'ض': 'Ḍād', 'ط': 'Ṭā', 'ظ': 'Ẓā', 'ع': 'ʿAin', 'غ': 'Ghain', 'ف': 'Fā', 'ق': 'Qāf', 'ك': 'Kāf', 'ل': 'Lām', 'م': 'Mīm', 'ن': 'Nūn', 'ه': 'Hā', 'و': 'Wāw', 'ي': 'Yā' };
  // Arabisch im deutschen Text: einzelne Buchstaben werden mit Namen vorgelesen, Wörter fallen weg (Umschrift steht daneben)
  function sayAr(t) {
    if (t === 'نْ') return '';
    var ls = t.trim().split(/\s+/);
    if (ls.every(function (x) { return LN[x]; })) return ls.map(function (x) { return LN[x]; }).join(', ').replace(/, ([^,]+)$/, ' und $1');
    return '';
  }
  function deText(s) {
    return s.replace(/<bdi[^>]*>(.*?)<\/bdi>/g, function (m, a) { return sayAr(a); }).replace(/<[^>]+>/g, '').replace(/[\u0600-\u06FF]+/g, function (m) { return sayAr(m); })
.replace(/1\. Aya/g, 'erste Aya').replace(/^([123])\. /, function (m, n) { return ['Erstens', 'Zweitens', 'Drittens'][n - 1] + ': '; }).replace(/ …/g, ':').replace(/Verbinden 1×/g, 'Einmal verbinden')
      .replace(/[\u200e„“]/g, '').replace(/\(\s*\)/g, '').replace(/\s+([,.:])/g, '$1').replace(/\s+/g, ' ').trim();
  }
  function chSay(c) {
    var o = [c.h.replace(/^\d\.\s*/, '').replace(' · ', ', ') + '.'];
    c.b.forEach(function (it, k) {
      var t = it[0], s = '', nx = c.b[k + 1];
      if (t === 'p' || t === 'note') s = it[1];
      else if (t === 'h') s = nx && /^(tiles|tlist|vlist|ltable)$/.test(nx[0]) ? '' : it[1] + '.';
      else if (t === 'big') s = it[2];
      else if (t === 'quote') s = it[1]; else if (t === 'v' && it[3]) s = it[3]; else if (t === 'case') s = it[2] + '. ' + it[3];
      else if (t === 'two') s = it[1] + ' ' + it[2].join(' ') + ' ' + it[3] + ' ' + it[4].join(' ');
      else if (t === 'two2') s = it[1] + ': ' + it[3] + ' ' + it[4] + ': ' + it[6];
      else if (t === 'rows') s = it[1].map(function (r) { return r[0] + ': ' + r[1].replace(/[^.:]$/, '$&.'); }).join(' ');
      else if (t === 'lets') s = sayAr(LET[it[1]]) + '.';
      else if (t === 'flow') s = it[1] + ': ' + it[2].split('').map(function (x, i) { return FL[x] + (i < it[3].length ? (it[3][i] === '|' ? ', Pause,' : ' und') : ''); }).join(' ') + '.';
      else if (t === 'sum') s = ['izhar', 'igm', 'igb', 'iqlab', 'ikhfa'].map(function (r) { return RN[r] + ': ' + RDE[r] + '.'; }).join(' ');
      else if (t === 'four') s = 'Iẓhār: deutlich aussprechen. Idghām: verschmelzen. Iqlāb: umwandeln. Ikhfāʾ: verbergen.';
      else if (t === 'forms') s = 'Zwei Fatḥa: an. Zwei Kasra: in. Zwei Ḍamma: un.';
      s = deText(s);
      if (s) o.push(s);
    });
    return o;
  }

  /* ---------- Seiten ---------- */
  function prog() { try { return JSON.parse(store('elifba-nh') || '{}'); } catch (e) { return {}; } }
  function setProg(k, v) { var p = prog(); p[k] = v; store('elifba-nh', JSON.stringify(p)); }
  function home() {
    var p = prog();
    app.innerHTML = '<div class="nh-head"><span class="ar">دَرْسِي فِي الْعَرَبِيَّةِ</span><h1>Meine arabische Nachhilfe</h1><p>Was ich im Arabischunterricht lerne: jedes Thema Schritt für Schritt erklärt, mit Beispielen aus dem Qur’ān zum Anhören und einer Übung am Ende.</p></div>' +
      '<ul class="list nh-list">' + TOPICS.map(function (T, i) {
        var q = p[T.id + '-ue'];
        return '<li' + (q ? ' class="ok"' : '') + '><a href="nachhilfe/#' + T.id + '"><span class="num">' + (i + 1) + '</span><span class="t">' + esc(T.t) + '<small>' + esc(T.sub) + (q ? ' · Übung: ' + q : '') + '</small></span><span class="ar">' + T.short + '</span></a></li>';
      }).join('') + '</ul><footer>Rezitation: ' + REC + ' (quranicaudio.com, Wortzeiten quran.com). Arabisch in der Schrift des Diyanet-Muṣḥaf.</footer>';
    document.title = 'Meine arabische Nachhilfe · Elif Ba Ikra';
  }
  function topic(T, focus) {
    var ti = TOPICS.indexOf(T), h = '<a class="nh-back" href="nachhilfe/#">← Meine arabische Nachhilfe</a>' +
      '<div class="nh-head"><span class="ar">' + T.ar + '</span><h1>' + esc(T.t) + '</h1><p>' + esc(T.sub) + '</p></div>' +
      '<ol class="nh-toc">' + T.ch.map(function (c, i) { return '<li><a href="nachhilfe/#' + T.id + '-' + i + '">' + esc(c.h.replace(/^\d\.\s*/, '')) + '</a></li>'; }).join('') + '<li><a href="nachhilfe/#' + T.id + '-ue"><b>Übung</b></a></li></ol>';
    T.ch.forEach(function (c, i) {
      h += '<section class="nh-ch intro" id="' + T.id + '-' + i + '"' + (c.r ? ' style="--c:' + C[c.r] + '"' : '') + '>' + (c.ar ? '<span class="iar">' + c.ar + '</span>' : '') + '<h2>' + esc(c.h) + '</h2>' +
        '<button class="say" data-c="' + i + '">🔊 Anhören</button>' + c.b.map(block).join('') + '</section>';
    });
    h += '<a class="nh-go" href="nachhilfe/#' + T.id + '-ue">Zur Übung →</a>';
    var nx = TOPICS[ti + 1]; if (nx) h += '<a class="nh-next" href="nachhilfe/#' + nx.id + '">Nächstes Thema: ' + esc(nx.t) + '</a>';
    app.innerHTML = h;
    document.title = T.t + ' · Meine arabische Nachhilfe';
    app.querySelectorAll('.say[data-c]').forEach(function (el) { el.onclick = function () { api.stopOthers(); api.say(chSay(T.ch[+el.dataset.c]), el); }; });
    app.querySelectorAll('.nh-flow').forEach(function (el) {
      el.onclick = function (ev) { if (ev.target.closest('.nh-x')) return; if (ev.target.closest('.fdet')) return; var d = el.querySelector('.fdet'); d.hidden = !d.hidden; el.classList.toggle('open', !d.hidden); };
    });
    var f = focus && document.getElementById(focus); if (f) setTimeout(function () { f.scrollIntoView(); }, 30); else window.scrollTo(0, 0);
  }
  app.addEventListener('click', function (ev) {
    var b = ev.target.closest('.nh-t, .nh-v, .nh-x');
    if (b && b.dataset.g) { playEx(ex(b.dataset.g, +b.dataset.i), b); return; }
    var w = ev.target.closest('.nh-w');
    if (w) {
      var e = ex(w.dataset.g, +w.dataset.i), k = +w.dataset.w, s = +e[0].split(':')[0], a = +e[0].split(':')[1];
      var tm = window.NH_W[e[0]] ? window.NH_W[e[0]][e[1] + k] : 0;
      if (tm) { api.stopTTS(); api.playClip(CLIP + s + '.mp3', tm[0], tm[1], exRef(e), 'Genau dieses Wort · ' + REC, w); }
    }
  });

  /* ---------- Übungen ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // Pool „Welche Regel?“: nur kurze Beispiele mit genau EINER Nūn-Regel
  function pool2() {
    var P = [];
    [['ig_y', 'igm', 'ي'], ['ig_n', 'igm', 'ن'], ['ig_m', 'igm', 'م'], ['ig_w', 'igm', 'و'], ['ib_r', 'igb', 'ر'], ['ib_l', 'igb', 'ل']].forEach(function (g) { ND.ex[g[0]].forEach(function (e, i) { P.push({ g: g[0], i: i, r: g[1], l: g[2] }); }); });
    'ء ه ع ح غ خ'.split(' ').forEach(function (l, i) { P.push({ g: 'izhar_n', i: i, r: 'izhar', l: l }); P.push({ g: 'izhar_t', i: i, r: 'izhar', l: l }); });
    LET.ikhfa.split(' ').forEach(function (l, i) { P.push({ g: 'ik_t', i: i * 2, r: 'ikhfa', l: l }); P.push({ g: 'ik_t', i: i * 2 + 1, r: 'ikhfa', l: l }); });
    [0, 1, 2, 3, 4, 5].forEach(function (i) { P.push({ g: 'ik', i: i, r: 'ikhfa', l: 'ظ ص ق ز ت ك'.split(' ')[i] }); });
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (i) { P.push({ g: 'iq', i: i, r: 'iqlab', l: 'ب' }); });
    return P.filter(function (p) { var e = ex(p.g, p.i); return e && e[4]; });
  }
  function quizPage(T) {
    var h = '<a class="nh-back" href="nachhilfe/#' + T.id + '">← ' + esc(T.t) + '</a><div class="nh-head"><h1>Übung</h1><p>' + esc(T.t) + '</p></div>';
    if (T.id === 't2') h += '<div class="nh-tabs"><button data-m="regel" class="on">Welche Regel?</button><button data-m="buch">Buchstaben</button></div>';
    h += '<div id="nh-q"></div>';
    app.innerHTML = h; window.scrollTo(0, 0);
    document.title = 'Übung · ' + T.t + ' · Meine arabische Nachhilfe';
    var box = document.getElementById('nh-q');
    function run(mode) {
      var Q;
      if (T.id === 't1') Q = shuffle(T.quiz).map(function (q) { return { q: q[0], opts: q[1], ok: 0, why: q[2] }; });
      else if (mode === 'buch') Q = shuffle('ء ه ع ح غ خ ي ن م و ر ل ب ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك'.split(' ')).map(function (l) {
        return { q: 'Nach نْ oder Tanwīn kommt:', big: l, rule: ruleOf(l), why: 'Nach ' + l + ' gilt ' + RN[ruleOf(l)] + ': ' + RDE[ruleOf(l)] + '.' };
      });
      else Q = shuffle(pool2()).slice(0, 12).map(function (p) { return { q: 'Welche Regel gilt hier?', ex: p, rule: p.r, why: 'Nach dem Nūn bzw. Tanwīn kommt ' + p.l + '. Darum: ' + RN[p.r] + ', ' + RDE[p.r] + '.' }; });
      var n = 0, right = 0;
      function show() {
        if (n >= Q.length) {
          var res = right + ' von ' + Q.length; setProg(T.id + '-ue', res);
          box.innerHTML = '<div class="nh-done"><b>' + res + ' richtig</b><p>' + (right === Q.length ? 'Alles richtig. Sehr gut!' : right >= Q.length * 0.7 ? 'Gut gemacht. Schau dir die Fehler noch einmal an.' : 'Lies die Kapitel noch einmal und versuch es dann erneut.') + '</p><button class="nh-btn" id="nh-again">Noch einmal</button> <a class="nh-btn ghost" href="nachhilfe/#' + T.id + '">Zurück zum Thema</a></div>';
          document.getElementById('nh-again').onclick = function () { run(mode); };
          return;
        }
        var q = Q[n], opts, h = '<div class="nh-qq"><div class="nh-qn">Frage ' + (n + 1) + ' von ' + Q.length + '</div><p class="nh-qt">' + q.q.replace(/([\u0600-\u06FF][\u0600-\u06FF\u064B-\u065F\u0670\u06E1\u06EA-\u06ED\s]*[\u0600-\u06FF\u064B-\u065F\u0670\u06EA-\u06ED])/g, function (m) { return bdi(m); }) + '</p>';
        if (q.big) h += '<div class="nh-big ar">' + q.big + '</div>';
        if (q.ex) { var e = ex(q.ex.g, q.ex.i); h += '<div class="nh-qx ar" id="nh-qx">' + plain(exText(e)) + '</div>'; }
        if (q.rule) opts = ['izhar', 'igm', 'igb', 'iqlab', 'ikhfa'].map(function (r) { return [RN[r], r === q.rule, r]; });
        else opts = shuffle(q.opts.map(function (o, i) { return [o, i === q.ok]; }));
        h += '<div class="nh-opts">' + opts.map(function (o, i) { return '<button class="nh-o" data-i="' + i + '"' + (o[2] ? ' style="--c:' + C[o[2]] + '"' : '') + '>' + o[0].replace(/([\u0600-\u06FF][^A-Za-zÀ-ž(]*)/g, function (m) { return bdi(m.trim()) + ' '; }) + '</button>'; }).join('') + '</div><div class="nh-fb" hidden></div></div>';
        box.innerHTML = h;
        var done = false;
        box.querySelectorAll('.nh-o').forEach(function (b) {
          b.onclick = function () {
            if (done) return; done = true;
            var o = opts[+b.dataset.i]; if (o[1]) right++; else api.beep && api.beep();
            box.querySelectorAll('.nh-o').forEach(function (x) { var oo = opts[+x.dataset.i]; x.classList.add(oo[1] ? 'right' : x === b ? 'wrong' : 'off'); x.disabled = true; });
            var fb = box.querySelector('.nh-fb'); fb.hidden = false;
            fb.innerHTML = '<b>' + (o[1] ? 'Richtig!' : 'Leider falsch.') + '</b> ' + esc(q.why).replace(/([\u0600-\u06FF]+)/g, function (m) { return bdi(m); }) +
              (q.ex ? '<div class="nh-qa">' + tile(q.ex.g, q.ex.i, 'x') + '</div>' : '') + '<button class="nh-btn" id="nh-next">' + (n + 1 < Q.length ? 'Weiter' : 'Ergebnis') + '</button>';
            if (q.ex) { var x = document.getElementById('nh-qx'); x.innerHTML = exText(ex(q.ex.g, q.ex.i)); }
            document.getElementById('nh-next').onclick = function () { n++; show(); window.scrollTo(0, 0); };
          };
        });
      }
      show();
    }
    app.querySelectorAll('.nh-tabs button').forEach(function (b) {
      b.onclick = function () { app.querySelectorAll('.nh-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); run(b.dataset.m); };
    });
    run('regel');
  }

  function route() {
    api.stopOthers();
    var hsh = (location.hash || '').slice(1), m = /^(t\d+)(?:-(\w+))?$/.exec(hsh);
    var T = m && TOPICS.filter(function (x) { return x.id === m[1]; })[0];
    if (!T) return home();
    if (m[2] === 'ue') return quizPage(T);
    if (app.querySelector('#' + T.id + '-0') && m[2] !== undefined) { var f = document.getElementById(T.id + '-' + m[2]); if (f) { f.scrollIntoView(); return; } }
    topic(T, m[2] !== undefined ? T.id + '-' + m[2] : null);
  }
  window.addEventListener('hashchange', route);
  route();
};
