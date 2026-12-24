/* Iqra Arabischlehrer – eine Seite, kein Login, alles lokal gespeichert. */
(function () {
  'use strict';

  // ---------- Speicher ----------
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem('iqra.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('iqra.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var S = LS.get('settings', {});
  S = Object.assign({ prov: 'gemini', gkey: '', gmodel: 'auto', key: '', model: 'claude-haiku-5-5', proxy: '', showTr: true, showDe: true, theme: '', book: 'frei', kb: false, voice: '' }, S);
  var chats = LS.get('chats', {});   // szenario -> [{role, ...}]
  var vocab = LS.get('vocab', []);   // [{k, ar, tr, de, root, pos, box, due, t, ref?, clip?}]
  var asks = LS.get('asks', []);     // Fragen an den Lehrer [{q, a}]
  var vex = LS.get('vex', {});       // KI-Erklärungen von Versen, nach Versnummer
  var kwk = LS.get('kwk', {});       // Koranwörter: wie oft richtig im Quiz
  var done = LS.get('done', {});     // bearbeitete Lektionen
  function save() { LS.set('settings', S); LS.set('chats', chats); LS.set('vocab', vocab); }

  // ---------- Daten ----------
  var SCN = [
    { id: 'gruss', de: 'Begrüßung', ar: 'التَّحِيَّة', hint: 'Begrüßung und Kennenlernen: Name, Herkunft, Befinden.' },
    { id: 'familie', de: 'Familie', ar: 'الأُسْرَة', hint: 'Familie: Eltern, Geschwister, Kinder, wer was macht.' },
    { id: 'einkauf', de: 'Einkaufen', ar: 'التَّسَوُّق', hint: 'Einkaufen im Laden oder auf dem Markt: Wünsche, Preise, Mengen.' },
    { id: 'wohnung', de: 'Wohnung', ar: 'السَّكَن', hint: 'Wohnung und Wohnen: Zimmer, Möbel, wo man wohnt.' },
    { id: 'tag', de: 'Tagesablauf', ar: 'الحَيَاةُ اليَوْمِيَّة', hint: 'Tagesablauf: aufstehen, Arbeit oder Schule, Uhrzeiten, Gewohnheiten.' },
    { id: 'moschee', de: 'Moschee', ar: 'المَسْجِد', hint: 'Moschee und Gebet: Gebetszeiten, Freitagsgebet, Koran lesen.' },
    { id: 'koranunterricht', de: 'Im Koranunterricht', ar: 'دَرْسُ القُرْآن', hint: 'Im Koranunterricht: der Lehrer fragt nach Suren, die der Lerner kennt, nach Buchstaben, Ḥarakāt und Tajwīd-Regeln, nach dem Auswendiglernen und Üben. Einfache Fragen wie „Welche Sure liest du?“, „Wie viele Verse hat sie?“' },
    { id: 'essen', de: 'Essen und Trinken', ar: 'الطَّعَام', hint: 'Essen und Trinken: zu Hause oder im Restaurant, was man gern isst, bestellen, Hunger und Durst.' },
    { id: 'arzt', de: 'Beim Arzt', ar: 'عِنْدَ الطَّبِيب', hint: 'Beim Arzt: was weh tut, seit wann, einfache Ratschläge, Apotheke.' },
    { id: 'schule', de: 'Schule und Studium', ar: 'المَدْرَسَة', hint: 'Schule und Studium: Fächer, Lehrer, Klassenzimmer, Hausaufgaben, was man lernt.' },
    { id: 'reise', de: 'Reise', ar: 'السَّفَر', hint: 'Reise: Flughafen, Ticket, Hotel, Wohin und Wann. Auch Umra oder Hadsch.' },
    { id: 'frei', de: 'Freies Gespräch', ar: 'حِوَارٌ حُرّ', hint: 'Freies Gespräch über ein einfaches Alltagsthema, das der Lerner vorgibt oder das du vorschlägst.' }
  ];
  var UNITS = window.IQRA_LEKTIONEN || [];
  UNITS.forEach(function (u) {
    SCN.push({ id: 'u' + u.id, unit: u, de: u.de, ar: u.ar,
      hint: 'Gezielte Übung zur Lektion „' + u.de + '“. Satzmuster: ' + u.rule.pattern + ' (' + u.rule.text + ') ' +
        'Baue deine Sätze und Fragen nach diesem Muster und mit diesem Wortschatz: ' +
        u.phrases.concat(u.rule.ex).map(function (x) { return x[0]; }).join(' · ') + '. Bleib bei einfachen, kurzen Sätzen auf diesem Stand.' });
  });
  var KW = window.IQRA_KW || [];
  var BOOKS = {
    frei: { de: 'Frei, Anfänger (A1 bis A2)', p: 'Niveau A1 bis A2, häufiger Grundwortschatz.' },
    madinah: { de: 'Madinah-Kurs (Durūs al-Lugha, Band 1)', p: 'Orientiere dich bei Wortschatz, Satzmustern und Reihenfolge am Stoff von „Durūs al-Lugha al-ʿArabiyya li-ghayr an-nāṭiqīn bihā“ (Dr. V. Abdur Rahim), Band 1. Bilde eigene Sätze in diesem Stil, zitiere keine Texte aus dem Buch.' },
    yadayk: { de: 'al-ʿArabiyya bayna Yadayk (Buch 1)', p: 'Orientiere dich bei Wortschatz, Redewendungen und Dialogmustern am Stoff von „al-ʿArabiyya bayna Yadayk“, Schülerbuch 1. Bilde eigene Sätze in diesem Stil, zitiere keine Texte aus dem Buch.' },
    koran: { de: 'Koranwortschatz (Wörter aus dem Qur’ān)', p: 'Benutze bevorzugt Wörter, die im Qur’ān häufig vorkommen (zum Beispiel كِتَاب، رَبّ، قَالَ، عَلِمَ، أَرْض، سَمَاء، صَلَاة، يَوْم، خَيْر، عِلْم), aber in einfachen eigenen Alltagssätzen. Zitiere keine Verse.' }
  };
  // Reihenfolge bei „Automatisch“: was gerade frei ist, wird genommen.
  var GCHAIN = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest'];
  var gBusy = {};
  var GMODELS = [['auto', 'Automatisch (empfohlen)'], ['gemini-3.5-flash', 'Gemini 3.5 Flash (genauer, oft überlastet)'], ['gemini-3.5-flash-lite', 'Gemini 3.5 Flash-Lite (schnell)'], ['gemini-3.1-flash-lite', 'Gemini 3.1 Flash-Lite']];
  if (S.v !== 2) { S.v = 2; if (S.gmodel === 'gemini-3.5-flash') S.gmodel = 'auto'; }

  function ready() { return !!(S.proxy || (S.prov === 'gemini' ? S.gkey : S.key)); }
  var MODELS = [
    ['claude-opus-5-5', 'Beste Qualität (Claude Opus 5.5)'],
    ['claude-sonnet-5-5', 'Mittel (Claude Sonnet 5.5)'],
    ['claude-haiku-5-5', 'Günstig und schnell (Claude Haiku 5.5)']
  ];

  // Qur’ān: Surennamen, Verszahlen, Quellen (Text und Wortzeiten quran.com, Stimme al-Ḥuṣarī wie in der Elif-Ba-App)
  var SN = 'Al-Fātiḥa|Al-Baqara|Āl ʿImrān|An-Nisāʾ|Al-Māʾida|Al-Anʿām|Al-Aʿrāf|Al-Anfāl|At-Tauba|Yūnus|Hūd|Yūsuf|Ar-Raʿd|Ibrāhīm|Al-Ḥidschr|An-Naḥl|Al-Isrāʾ|Al-Kahf|Maryam|Ṭā-Hā|Al-Anbiyāʾ|Al-Ḥadsch|Al-Muʾminūn|An-Nūr|Al-Furqān|Asch-Schuʿarāʾ|An-Naml|Al-Qaṣaṣ|Al-ʿAnkabūt|Ar-Rūm|Luqmān|As-Sadschda|Al-Aḥzāb|Sabaʾ|Fāṭir|Yā-Sīn|Aṣ-Ṣāffāt|Ṣād|Az-Zumar|Ghāfir|Fuṣṣilat|Asch-Schūrā|Az-Zuchruf|Ad-Duchān|Al-Dschāthiya|Al-Aḥqāf|Muḥammad|Al-Fatḥ|Al-Ḥudschurāt|Qāf|Adh-Dhāriyāt|Aṭ-Ṭūr|An-Nadschm|Al-Qamar|Ar-Raḥmān|Al-Wāqiʿa|Al-Ḥadīd|Al-Mudschādala|Al-Ḥaschr|Al-Mumtaḥana|Aṣ-Ṣaff|Al-Dschumuʿa|Al-Munāfiqūn|At-Taghābun|Aṭ-Ṭalāq|At-Taḥrīm|Al-Mulk|Al-Qalam|Al-Ḥāqqa|Al-Maʿāridsch|Nūḥ|Al-Dschinn|Al-Muzzammil|Al-Muddaththir|Al-Qiyāma|Al-Insān|Al-Mursalāt|An-Nabaʾ|An-Nāziʿāt|ʿAbasa|At-Takwīr|Al-Infiṭār|Al-Muṭaffifīn|Al-Inschiqāq|Al-Burūdsch|Aṭ-Ṭāriq|Al-Aʿlā|Al-Ghāschiya|Al-Fadschr|Al-Balad|Asch-Schams|Al-Lail|Aḍ-Ḍuḥā|Asch-Scharḥ|At-Tīn|Al-ʿAlaq|Al-Qadr|Al-Bayyina|Az-Zalzala|Al-ʿĀdiyāt|Al-Qāriʿa|At-Takāthur|Al-ʿAṣr|Al-Humaza|Al-Fīl|Quraisch|Al-Māʿūn|Al-Kauthar|Al-Kāfirūn|An-Naṣr|Al-Masad|Al-Ichlāṣ|Al-Falaq|An-Nās'.split('|');
  var NV = [7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6];
  var QAPI = 'https://api.quran.com/api/v4/verses/by_key/';
  var QDC = 'https://api.qurancdn.com/api/qdc/audio/reciters/6/audio_files?segments=true&chapter=';
  var CLIP = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/';
  var PICKS = [['1:1', 'Al-Fātiḥa'], ['2:255', 'Āyat al-Kursī'], ['2:285', 'Ende von Al-Baqara'], ['103:1', 'Al-ʿAṣr'], ['108:1', 'Al-Kauthar'], ['112:1', 'Al-Ichlāṣ'], ['113:1', 'Al-Falaq'], ['114:1', 'An-Nās']];
  // Tajwīd-Regeln: Namen und Farben wie im Heft (Elif-Ba-Ikra), Einteilung aus den Tajwīd-Daten von quran.com
  var GRAY = '#8a8a8a';
  var TJ = {
    madda_normal: ['Madd ṭabīʿī', '#34568f', 'Natürliche Dehnung: Alif, Wāw oder Yāʾ als Dehnungsbuchstabe, ohne Hamza oder Sukūn danach. 2 Ḥarakāt lang.'],
    madda_obligatory: ['Madd muttaṣil', '#b83633', 'Nach dem Dehnungsbuchstaben folgt im selben Wort eine Hamza. 4 bis 5 Ḥarakāt.'],
    mun: ['Madd munfaṣil', '#b83633', 'Der Dehnungsbuchstabe steht am Wortende, das nächste Wort beginnt mit Hamza. 4 bis 5 Ḥarakāt (2 sind auch erlaubt).'],
    arid: ['Madd ʿāriḍ', GRAY, 'Beim Anhalten am Versende bekommt der letzte Buchstabe ein Sukūn, davor steht ein Dehnungsbuchstabe. 2, 4 oder 6 Ḥarakāt.'],
    madda_necessary: ['Madd lāzim', '#c16174', 'Nach dem Dehnungsbuchstaben folgt ein festes Sukūn oder eine Shadda. Immer 6 Ḥarakāt.'],
    ghunnah: ['Ghunna', GRAY, 'Nūn oder Mīm mit Shadda: 2 Ḥarakāt lang durch die Nase klingen lassen.'],
    ikhafa: ['Ikhfāʾ', '#5c8745', 'Nūn mit Sukūn oder Tanwīn vor einem der 15 Ikhfāʾ-Buchstaben: verborgen sprechen, mit Ghunna, 2 Ḥarakāt.'],
    ikhafa_shafawi: ['Ikhfāʾ shafawī', '#473e2e', 'Mīm mit Sukūn vor بـ: das Mīm mit leicht geschlossenen Lippen verbergen, mit Ghunna.'],
    iqlab: ['Iqlāb', '#7b5f95', 'Nūn mit Sukūn oder Tanwīn vor بـ: wird zu einem Mīm mit Ghunna.'],
    idgham_ghunnah: ['Idghām bi-Ghunna', '#d17734', 'Nūn mit Sukūn oder Tanwīn vor ي ن م و: geht in den nächsten Buchstaben über, mit Ghunna.'],
    idgham_wo_ghunnah: ['Idghām bilā Ghunna', '#d17734', 'Nūn mit Sukūn oder Tanwīn vor ل oder ر: geht ganz über, ohne Ghunna.'],
    idgham_shafawi: ['Idghām mithlayn', '#735437', 'Mīm mit Sukūn vor einem Mīm: beide werden ein Mīm mit Shadda und Ghunna.'],
    idgham_mutajanisayn: ['Idghām mutajānisayn', '#735437', 'Zwei Buchstaben mit derselben Aussprachestelle: der erste geht im zweiten auf.'],
    idgham_mutaqaribayn: ['Idghām mutaqāribayn', '#735437', 'Zwei Buchstaben mit nahen Aussprachestellen: der erste geht im zweiten auf.'],
    qalaqah: ['Qalqala', '#543b73', 'ق ط ب ج د mit Sukūn: mit einem kurzen Nachprall sprechen.'],
    laam_shamsiyah: ['Lām shamsiyya', GRAY, 'Das Lām des Artikels wird vor einem Sonnenbuchstaben nicht gesprochen, der Buchstabe danach wird verdoppelt.'],
    ham_wasl: ['Hamzat al-waṣl', GRAY, 'Verbindungs-Alif: am Anfang gesprochen, mitten im Lesen übersprungen.'],
    slnt: ['Stummer Buchstabe', GRAY, 'Wird geschrieben, aber nicht gesprochen.']
  };

  var I = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    spk: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    kb: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 100 18V3z" fill="currentColor"/><circle cx="12" cy="12" r="9"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5z"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M5 6h14M5 12h14M5 18h14"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 015.5 4H11v16H5.5A1.5 1.5 0 014 18.5v-13zM20 5.5A1.5 1.5 0 0018.5 4H13v16h5.5a1.5 1.5 0 001.5-1.5v-13z"/></svg>',
    quran: '<svg viewBox="0 0 24 24"><path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/><path d="M8 21l4-2 4 2"/></svg>',
    ask: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.2M12 17h.01"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'
  };

  // ---------- Helfer ----------
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'html') n.innerHTML = v;
      else if (k === 'text') n.textContent = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  var $ = function (id) { return document.getElementById(id); };
  var HARAKAT = /[ً-ْٰـٓ-ٕۖ-ۭ]/g;
  var PUNCT = /[،؛؟.,!?:;«»"'()\[\]…\-–]/g;
  function clean(w) { return (w || '').replace(PUNCT, '').trim(); }
  function bare(w) { return clean(w).replace(HARAKAT, '').replace(/ٱ/g, 'ا'); }
  var hasAr = function (s) { return /[؀-ۿ]/.test(s); };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sname(n) { return SN[n - 1] || ('Sure ' + n); }
  function arnum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function vref(k) { var p = k.split(':'); return sname(+p[0]) + ' ' + k; }
  function paras(t) { return String(t || '').split(/\n+/).filter(function (x) { return x.trim(); }).map(function (x) { return el('p', null, mixed(x)); }); }
  // Deutscher Text mit eingestreutem Arabisch: Arabisch in der arabischen Schrift setzen
  function mixed(t) {
    var out = [], re = /([؀-ۿ][؀-ۿ\s]*[؀-ۿ]|[؀-ۿ])/g, last = 0, m;
    while ((m = re.exec(t))) { if (m.index > last) out.push(t.slice(last, m.index)); out.push(el('span', { class: 'ar inl', lang: 'ar', text: m[1] })); last = re.lastIndex; }
    if (last < t.length) out.push(t.slice(last));
    return out;
  }

  function applyTheme() {
    // Ohne eigene Wahl gilt die Einstellung der Elif-Ba-App (gleiche Seite), sonst die des Geräts.
    var main = null; try { main = localStorage.getItem('elifba-dark'); } catch (e) {}
    var t = S.theme || (main === '1' ? 'dark' : main === '0' ? 'light' : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    document.documentElement.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'dark' ? '#000000' : '#ffffff');
    return t;
  }
  function toggleTheme() { S.theme = applyTheme() === 'dark' ? 'light' : 'dark'; save(); try { localStorage.setItem('elifba-dark', S.theme === 'dark' ? '1' : '0'); } catch (e) {} applyTheme(); }

  // ---------- Vorlesen (Gerätestimme, für eigene Sätze; Qur’ān nur al-Ḥuṣarī) ----------
  var voices = [];
  var MALE = /maged|majed|naayf|hamed|shakir|tarik|tarek|fahed|omar|hamdan|moaz|bassel|rami|taim|saleh|ali|male|männlich|ard|arc/i;
  function loadVoices() { try { voices = (speechSynthesis.getVoices() || []).filter(function (x) { return /^ar/i.test(x.lang); }); } catch (e) { voices = []; } }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function pickVoice() {
    loadVoices();
    if (S.voice) { var w = voices.filter(function (x) { return x.voiceURI === S.voice || x.name === S.voice; })[0]; if (w) return w; }
    var m = voices.filter(function (x) { return MALE.test(x.name) && !/female|weiblich|laila|mariam|zariyah|salma|hoda|amina|sana|layla/i.test(x.name); })[0];
    return m || voices[0] || null;
  }
  function speak(text, btn, queue) {
    if (!('speechSynthesis' in window)) { toast('Dieser Browser kann nicht vorlesen.'); return; }
    qStop();
    if (!queue && speechSynthesis.speaking) { speechSynthesis.cancel(); if (btn && btn.classList.contains('on')) { btn.classList.remove('on'); return; } }
    var v = pickVoice();
    if (!v && speechSynthesis.getVoices().length) { toast('Auf diesem Gerät ist keine arabische Stimme installiert. In den Geräte-Einstellungen unter Sprachausgabe lässt sich Arabisch nachladen.'); return; }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = v ? v.lang : 'ar-SA'; if (v) u.voice = v;
    u.rate = 0.6;
    document.querySelectorAll('.spk.on').forEach(function (b) { b.classList.remove('on'); });
    if (btn) { btn.classList.add('on'); u.onend = u.onerror = function () { btn.classList.remove('on'); }; }
    speechSynthesis.speak(u);
  }
  function ttsStop() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  var toastT;
  function toast(msg) {
    var t = $('toast') || document.body.appendChild(el('div', { id: 'toast', role: 'status' }));
    t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 6000);
  }

  // ---------- Qur’ān-Audio: genau der Ausschnitt aus der Surenaufnahme von al-Ḥuṣarī ----------
  var QA = new Audio(), qc = null, qb = null, qUrl = '';
  QA.preload = 'auto';
  function qStop() { if (!QA.paused) QA.pause(); var e = qc; qc = null; if (qb) { qb.classList.remove('on'); qb = null; } return e; }
  function qPlay(sura, a, b, btn, onend) {
    if (btn && btn === qb && !QA.paused) { qStop(); return; }
    ttsStop(); qStop();
    qc = { a: a / 1000, b: b / 1000, end: onend || null }; qb = btn || null;
    if (btn) btn.classList.add('on');
    var url = CLIP + sura + '.mp3';
    if (qUrl !== url) {
      qUrl = url; QA.src = url;
      QA.addEventListener('loadedmetadata', function () { if (qc) QA.currentTime = qc.a; }, { once: true });
    } else QA.currentTime = qc.a;
    var p = QA.play();
    if (p && p.catch) p.catch(function () { if (qc) { qStop(); toast('Die Aufnahme lädt nicht. Bitte Internet prüfen.'); } });
  }
  // genau am Wortende anhalten: timeupdate kommt nur alle 0,25 s, darum zusätzlich alle 10 ms nachsehen
  function qCheck() {
    if (!qc || QA.paused || QA.currentTime < qc.b - 0.012) return;
    var e = qc.end; qStop(); if (e) e();
  }
  QA.addEventListener('timeupdate', qCheck);
  setInterval(qCheck, 10);
  QA.addEventListener('error', function () { if (qc) { qStop(); toast('Die Aufnahme lädt nicht. Bitte Internet prüfen.'); } });

  function getJSON(u) {
    return fetch(u).then(function (r) { if (!r.ok) throw new Error('Die Daten von quran.com kamen nicht an (' + r.status + ').'); return r.json(); },
      function () { throw new Error('Keine Verbindung. Bitte Internet prüfen und nochmal versuchen.'); });
  }
  var segC = {}, verC = {};
  function qSeg(s) {
    if (!segC[s]) segC[s] = getJSON(QDC + s).then(function (j) {
      var m = {};
      j.audio_files[0].verse_timings.forEach(function (t) {
        var w = {};
        // Wiederholt al-Ḥuṣarī ein Wort, gilt die erste Stelle; ein Wort in zwei Stücken wird zusammengefügt
        var last = null;
        (t.segments || []).forEach(function (x) {
          if (x.length < 3) return;
          if (x[0] === last) { w[x[0]][1] = Math.round(x[2]); return; }
          if (w[x[0]]) { last = null; return; }
          last = x[0]; w[x[0]] = [Math.round(x[1]), Math.round(x[2])];
        });
        m[t.verse_key] = { a: t.timestamp_from, b: t.timestamp_to, w: w };
      });
      return m;
    }).catch(function (e) { delete segC[s]; throw e; });
    return segC[s];
  }
  function qVerse(k) {
    if (!verC[k]) verC[k] = getJSON(QAPI + k + '?words=true&word_fields=text_uthmani&translations=27&fields=text_uthmani,text_uthmani_tajweed').then(function (j) {
      var v = j.verse;
      var words = v.words.filter(function (w) { return w.char_type_name === 'word'; }).map(function (w) { return { p: w.position, t: w.text_uthmani || w.text, tr: (w.transliteration && w.transliteration.text) || '' }; });
      var de = ((v.translations || [])[0] || {}).text || '';
      de = de.replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '').trim();
      return { k: k, words: words, de: de, tj: tajweed(v.text_uthmani_tajweed || '', words.length) };
    }).catch(function (e) { delete verC[k]; throw e; });
    return verC[k];
  }
  // Tajwīd-Auszeichnung in Wörter zerlegen: [[{t, c}], …], c = Regel oder ''
  function tajweed(html, n) {
    html = html.replace(/<span class=end>.*?<\/span>/g, '').trim();
    var chars = [], re = /<tajweed class=([a-z_]+)>(.*?)<\/tajweed>|([^<]+)|<[^>]*>/g, m;
    while ((m = re.exec(html))) {
      if (m[1]) Array.from(m[2]).forEach(function (c) { chars.push([c, m[1]]); });
      else if (m[3]) Array.from(m[3]).forEach(function (c) { chars.push([c, '']); });
    }
    var words = [[]];
    chars.forEach(function (x) { if (/\s/.test(x[0])) { if (words[words.length - 1].length) words.push([]); } else words[words.length - 1].push(x); });
    if (!words[words.length - 1].length) words.pop();
    if (words.length !== n) return null;
    return words.map(function (w, wi) {
      var segs = [];
      w.forEach(function (x, i) {
        var c = x[1];
        if (c === 'madda_permissible') {
          var rest = w.slice(i + 1).every(function (y) { return /[ً-ْٰۖ-ۭ]/.test(y[0]) || y[1] === 'madda_permissible'; });
          c = rest && wi < n - 1 ? 'mun' : 'arid';
        }
        var last = segs[segs.length - 1];
        if (last && last.c === c) last.t += x[0]; else segs.push({ t: x[0], c: c });
      });
      return segs;
    });
  }

  // ---------- Sprachmodell ----------
  var WORD = { type: 'object', additionalProperties: false, required: ['ar', 'tr', 'de', 'root', 'pos'],
    properties: { ar: { type: 'string' }, tr: { type: 'string' }, de: { type: 'string' }, root: { type: 'string' }, pos: { type: 'string' } } };
  var LINE = { type: 'object', additionalProperties: false, required: ['ar', 'tr', 'de'],
    properties: { ar: { type: 'string' }, tr: { type: 'string' }, de: { type: 'string' } } };
  var CORR = { type: 'object', additionalProperties: false, required: ['status', 'corrected', 'note'],
    properties: { status: { type: 'string', enum: ['none', 'ok', 'fixed'] }, corrected: { type: 'string' }, note: { type: 'string' } } };
  var SCHEMA_TURN = { type: 'object', additionalProperties: false, required: ['correction', 'reply'], properties: {
    correction: CORR,
    reply: { type: 'object', additionalProperties: false, required: ['ar', 'tr', 'de', 'words'],
      properties: { ar: { type: 'string' }, tr: { type: 'string' }, de: { type: 'string' }, words: { type: 'array', items: WORD } } } } };
  var SCHEMA_HELP = { type: 'object', additionalProperties: false, required: ['suggestions'], properties: { suggestions: { type: 'array', items: LINE } } };
  var SCHEMA_ASK = { type: 'object', additionalProperties: false, required: ['answer', 'examples', 'more'], properties: {
    answer: { type: 'string' }, examples: { type: 'array', items: LINE }, more: { type: 'array', items: { type: 'string' } } } };
  var SCHEMA_PARSE = { type: 'object', additionalProperties: false, required: ['ar', 'tr', 'de', 'words', 'structure'], properties: {
    ar: { type: 'string' }, tr: { type: 'string' }, de: { type: 'string' }, structure: { type: 'string' },
    words: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['ar', 'tr', 'de', 'root', 'pos', 'role'],
      properties: { ar: { type: 'string' }, tr: { type: 'string' }, de: { type: 'string' }, root: { type: 'string' }, pos: { type: 'string' }, role: { type: 'string' } } } } } };
  var SCHEMA_CHECK = { type: 'object', additionalProperties: false, required: ['status', 'corrected', 'tr', 'note'], properties: {
    status: { type: 'string', enum: ['ok', 'fixed'] }, corrected: { type: 'string' }, tr: { type: 'string' }, note: { type: 'string' } } };
  var SCHEMA_VERSE = { type: 'object', additionalProperties: false, required: ['words', 'structure'], properties: {
    structure: { type: 'string' },
    words: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['de', 'root', 'form'],
      properties: { de: { type: 'string' }, root: { type: 'string' }, form: { type: 'string' } } } } } };
  var SCHEMA_ROOT = { type: 'object', additionalProperties: false, required: ['meaning', 'words'], properties: {
    meaning: { type: 'string' }, words: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['ar', 'tr', 'de', 'quran'],
      properties: { ar: { type: 'string' }, tr: { type: 'string' }, de: { type: 'string' }, quran: { type: 'boolean' } } } } } };

  var RULES = [
    'Sprache: ausschließlich Hocharabisch (Fuṣḥā), niemals Dialekt.',
    'Jedes arabische Wort ist vollständig vokalisiert: alle Ḥarakāt samt Kasusendungen, Shadda, Sukūn und Tanwīn.',
    'Umschrift (tr): lateinisch mit ā ī ū, ḥ ṣ ḍ ṭ ẓ, ʿ für ʿAyn, ʾ für Hamza, th dh kh sh gh. Sonnenbuchstaben angleichen (ash-shams).',
    'Übersetzung (de): natürliches, schlichtes Deutsch.',
    'Wurzel (root): die Radikale einzeln, durch Leerzeichen getrennt, zum Beispiel "ك ت ب". Leer lassen, wenn das Wort keine Wurzel hat (Partikel, Pronomen, Fremdwort).',
    'Prüfe jedes Wort vor der Ausgabe: Der Artikel الـ steht nur vor Nomen und Adjektiven, nie vor Partikeln wie نَعَمْ, لَا, هَلْ. Achte auf die richtige Kasusendung nach Präpositionen (Genitiv) und nach Verben (Akkusativ).',
    'Wortart (pos): ein deutsches Wort, zum Beispiel Nomen, Verb, Adjektiv, Pronomen, Präposition, Partikel, Fragewort, Zahlwort, Eigenname.'
  ].join('\n');
  var TEACHER = 'Du bist ein erfahrener, geduldiger Lehrer für Arabisch und Tajwīd. Deine Schüler sind deutschsprachige Muslime, die die arabische Schrift lesen können und den Qur’ān besser lesen und verstehen wollen. ' +
    'Tajwīd immer nach der Lesart Ḥafṣ ʿan ʿĀṣim. Benutze diese Regelnamen (wie im Heft der Schüler): Madd ṭabīʿī, Madd muttaṣil, Madd munfaṣil, Madd lāzim, Madd ʿāriḍ, Iẓhār, Idghām bi-Ghunna, Idghām bilā Ghunna, Iqlāb, Ikhfāʾ, Ikhfāʾ shafawī, Idghām mithlayn, Idghām mutajānisayn, Idghām mutaqāribayn, Qalqala, Tafkhīm und Tarqīq des Rāʾ, Ghunna, Lām shamsiyya und qamariyya. ' +
    'Sei ehrlich: Wenn du dir bei etwas nicht sicher bist, sag das klar. Erfinde keine Verse, keine Versnummern und keine Hadithe. Für religiöse Urteile (Fiqh, Fatwas) verweise freundlich auf Gelehrte und gib kein eigenes Urteil.';

  function sysTurn(scn) {
    return 'Du bist ein ruhiger, geduldiger Gesprächspartner für einen deutschsprachigen Lerner, der die arabische Schrift lesen kann, aber noch wenig versteht.\n' +
      'Szenario: ' + scn.de + '. ' + scn.hint + '\n' + BOOKS[S.book].p + '\n\n' + RULES + '\n\n' +
      'reply: Deine Antwort im Gespräch. Ein bis zwei kurze Sätze, und sie endet immer mit einer einfachen Anschlussfrage, damit das Gespräch weiterläuft. Bleib beim Szenario und geh auf das ein, was der Lerner gesagt hat. Kein Lob, keine Erklärungen in reply.\n' +
      'reply.words: genau ein Eintrag pro Wort von reply.ar, in derselben Reihenfolge. ar exakt wie im Satz, ohne Satzzeichen. de ist die Bedeutung dieses Wortes im Satz, tr seine Umschrift.\n' +
      'correction: bewertet die letzte Nachricht des Lerners. status "ok", wenn sie sprachlich richtig ist. Der Lerner tippt meist ohne Ḥarakāt: fehlende Vokalzeichen sind NIE ein Fehler, ein sonst richtiger Satz ohne Ḥarakāt ist "ok". status "fixed", wenn etwas falsch oder unnatürlich ist, auch wenn der Lerner Deutsch oder Lateinschrift benutzt hat. corrected ist immer die richtige Fassung seines Satzes, vollständig vokalisiert. note ist genau ein kurzer Satz auf Deutsch: bei "fixed" die Erklärung des wichtigsten Fehlers, bei "ok" ein knapper sachlicher Hinweis zu Form oder Bedeutung. Beim Gesprächsbeginn status "none" und leere Felder.';
  }

  function api(system, messages, schema) { return S.prov === 'gemini' && !S.proxy ? apiGemini(system, messages, schema) : apiClaude(system, messages, schema); }
  function fail(status, m) {
    return new Error(
      status === 401 || status === 403 || /API key not valid/i.test(m) ? 'Der Schlüssel wurde nicht angenommen. Bitte in den Einstellungen prüfen.' :
      status === 429 ? (S.prov === 'gemini' ? 'Das kostenlose Kontingent ist gerade ausgeschöpft. Kurz warten, bei Tageslimit erst morgen wieder.' : 'Im Moment zu viele Anfragen. Kurz warten und nochmal versuchen.') :
      status === 529 || status >= 500 ? 'Der Dienst ist gerade überlastet. Bitte gleich nochmal versuchen.' :
      /credit|billing/i.test(m) ? 'Auf dem API-Konto ist kein Guthaben. Das lässt sich in der Anthropic Console aufladen.' :
      'Die Anfrage ist fehlgeschlagen (' + status + '). ' + m);
  }
  function parse(txt) {
    txt = String(txt || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '');
    try { return JSON.parse(txt); } catch (e) { throw new Error('Die Antwort kam unvollständig an. Bitte nochmal versuchen.'); }
  }
  function noAP(o) { if (Array.isArray(o)) return o.map(noAP); if (o && typeof o === 'object') { var r = {}; Object.keys(o).forEach(function (k) { if (k !== 'additionalProperties') r[k] = noAP(o[k]); }); return r; } return o; }
  function apiGemini(system, messages, schema) {
    var sys = system + '\n\nAntworte ausschließlich mit einem JSON-Objekt nach diesem Schema, ohne Text davor oder danach:\n' + JSON.stringify(noAP(schema));
    var now = Date.now(), free = GCHAIN.filter(function (m) { return !(gBusy[m] > now); });
    if (!free.length) free = GCHAIN.slice();
    var first = S.gmodel === 'auto' ? free[0] : S.gmodel;
    var models = [first].concat(free.filter(function (m) { return m !== first; }));
    var round = 0;
    function go(mi, withSchema) {
      var cfg = { responseMimeType: 'application/json', maxOutputTokens: 8000 };
      if (withSchema) cfg.responseSchema = noAP(schema);
      var body = { systemInstruction: { parts: [{ text: sys }] }, generationConfig: cfg,
        contents: messages.map(function (m) { return { role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }; }) };
      return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[mi] + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': S.gkey }, body: JSON.stringify(body) })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (r.ok) return j;
            var m = (j.error && j.error.message) || '';
            if (r.status === 400 && withSchema && !/API key/i.test(m)) return go(mi, false);
            // Überlastet, Kontingent leer oder Modell nicht verfügbar: nächstes Modell probieren.
            if ([404, 429, 500, 503, 504].indexOf(r.status) >= 0) {
              gBusy[models[mi]] = Date.now() + (r.status === 404 ? 864e5 : 10 * 60e3);
              if (mi + 1 < models.length) return go(mi + 1, true);
              if (round++ < 1) return new Promise(function (ok) { setTimeout(ok, 2500); }).then(function () { return go(0, true); });
            }
            throw fail(r.status, m);
          });
        }, function () { throw new Error('Keine Verbindung. Bitte Internet prüfen und nochmal versuchen.'); });
    }
    return go(0, true).then(function (j) {
      var c = (j.candidates || [])[0];
      if (!c || !c.content) throw new Error('Das Modell hat diese Nachricht abgelehnt. Bitte anders formulieren.');
      return parse((c.content.parts || []).filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join(''));
    });
  }
  function apiClaude(system, messages, schema) {
    var body = { model: S.model, max_tokens: 8000, system: system, messages: messages,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: schema } } };
    var useFb = S.model !== 'claude-haiku-5-5';
    function go(fb) {
      var headers = { 'content-type': 'application/json' };
      var b = Object.assign({}, body);
      if (!S.proxy) {
        headers['x-api-key'] = S.key;
        headers['anthropic-version'] = '2023-06-01';
        headers['anthropic-dangerous-direct-browser-access'] = 'true';
        // Falls ein Sicherheitsfilter einmal ablehnt, übernimmt automatisch ein Ersatzmodell.
        if (fb) { headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; b.fallbacks = 'default'; }
      }
      return fetch(S.proxy || 'https://api.anthropic.com/v1/messages', { method: 'POST', headers: headers, body: JSON.stringify(b) })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (r.ok) return j;
            if (r.status === 400 && fb) return go(false);
            var m = (j.error && j.error.message) || '';
            throw fail(r.status, m);
          });
        }, function () { throw new Error('Keine Verbindung. Bitte Internet prüfen und nochmal versuchen.'); });
    }
    return go(useFb && !S.proxy).then(function (j) {
      if (j.stop_reason === 'refusal') throw new Error('Das Modell hat diese Nachricht abgelehnt. Bitte anders formulieren.');
      var txt = (j.content || []).filter(function (c) { return c.type === 'text'; }).map(function (c) { return c.text; }).join('');
      return parse(txt);
    });
  }

  function chatHistory(list) {
    var out = [{ role: 'user', content: 'Beginne das Gespräch.' }];
    list.forEach(function (m) {
      if (m.role === 'bot') out.push({ role: 'assistant', content: m.ar });
      else if (m.role === 'me') out.push({ role: 'user', content: m.text });
    });
    return out;
  }

  // ---------- Ansichten ----------
  var view = { name: 'learn', scn: null, busy: false, sugg: null, vmode: 'table', amode: 'ask' };
  var app = $('app'), top = $('top'), dock = $('dock'), tabs = $('tabs'), sheet = $('sheet');

  function header(title, back, extra) {
    top.innerHTML = '';
    if (back) top.appendChild(el('button', { class: 'ic', 'aria-label': 'Zurück', html: I.back, onclick: back }));
    top.appendChild(title);
    (extra || []).forEach(function (x) { top.appendChild(x); });
    top.appendChild(el('button', { class: 'ic', 'aria-label': 'Hell oder dunkel', title: 'Hell oder dunkel', html: I.sun, onclick: toggleTheme }));
    if (!back) top.appendChild(el('button', { class: 'ic', 'aria-label': 'Einstellungen', title: 'Einstellungen', html: I.gear, onclick: function () { show('settings'); } }));
  }
  var TABS = [['learn', 'Lernen', I.book], ['koran', 'Qur’ān', I.quran], ['home', 'Sprechen', I.chat], ['ask', 'Fragen', I.ask], ['vocab', 'Vokabeln', I.list]];
  function drawTabs(cur) {
    tabs.innerHTML = '';
    TABS.forEach(function (t) {
      tabs.appendChild(el('button', { 'aria-current': t[0] === cur ? 'page' : null, onclick: function () { show(t[0]); } }, [el('span', { html: t[2] }), t[1]]));
    });
    tabs.hidden = false;
  }
  function show(name, arg) {
    ttsStop(); qStop(); stopRec();
    view.name = name; dock.innerHTML = ''; app.className = ''; closeSheet();
    ({ home: home, chat: chat, vocab: vocabView, settings: settings, learn: learn, koran: koran, words: kwView, verse: verseView, ask: askView, rules: rulesView })[name](arg);
    window.scrollTo(0, name === 'chat' ? document.body.scrollHeight : 0);
  }
  function needKey(box) {
    box.appendChild(el('p', { class: 'note keyhint' }, ['Diese Funktion braucht einmalig einen kostenlosen Schlüssel für das Sprachmodell. ', el('a', { href: '#', text: 'Jetzt einrichten', onclick: function (e) { e.preventDefault(); show('settings'); } })]));
  }
  function busyP(t) { return el('p', { class: 'wait', text: t }); }
  function errBox(msg, retry) { return el('div', { class: 'err' }, [msg, retry ? el('br') : null, retry ? el('button', { text: 'Nochmal versuchen', onclick: retry }) : null]); }

  // ---------- Sprechen: Szenarien ----------
  function home() {
    header(el('h1', { text: 'Sprechen' }));
    drawTabs('home');
    app.innerHTML = '';
    app.appendChild(el('h2', { text: 'Worüber möchtest du sprechen?' }));
    app.appendChild(el('p', { class: 'lead', text: 'Dein Gesprächspartner antwortet nur auf Hocharabisch, in kurzen Sätzen, und korrigiert jede deiner Antworten. Tippe auf ein Wort für Bedeutung und Wurzel.' }));
    var g = el('div', { class: 'scn' });
    SCN.filter(function (s) { return !s.unit; }).forEach(function (s) {
      var n = (chats[s.id] || []).filter(function (m) { return m.role === 'me'; }).length;
      g.appendChild(el('button', { onclick: function () { show('chat', s.id); } }, [
        el('span', { class: 'ar', text: s.ar }),
        el('span', { class: 'de' }, [s.de, n ? el('span', { class: 'st', text: ' · ' + n + (n === 1 ? ' Antwort' : ' Antworten') }) : null])
      ]));
    });
    app.appendChild(g);
    app.appendChild(el('p', { class: 'note', style: 'margin-top:22px', text: 'Wortschatz: ' + BOOKS[S.book].de + '. Ändern in den Einstellungen.' }));
    if (!ready()) needKey(app);
  }

  // Gespräch
  function chat(id) {
    if (id) view.scn = SCN.filter(function (s) { return s.id === id; })[0];
    var scn = view.scn, list = chats[scn.id] || (chats[scn.id] = []);
    view.sugg = null; view.busy = false;
    function pill(lbl, key) {
      return el('button', { class: 'pill', 'aria-pressed': String(!!S[key]), text: lbl, onclick: function () { S[key] = !S[key]; save(); this.setAttribute('aria-pressed', String(S[key])); cls(); } });
    }
    function cls() { app.className = (S.showTr ? '' : 'hide-tr ') + (S.showDe ? '' : 'hide-de'); }
    header(el('h1', { text: scn.de }), function () { if (scn.unit) show('learn', scn.unit.id); else show('home'); }, [pill('Umschrift', 'showTr'), pill('Deutsch', 'showDe')]);
    tabs.hidden = true; cls();
    app.innerHTML = '';
    var box = el('div', { class: 'chat', 'aria-live': 'polite' });
    app.appendChild(box);
    list.forEach(function (m) { box.appendChild(renderMsg(m)); });
    if (list.length) app.appendChild(el('p', { class: 'note', style: 'margin-top:26px' }, [el('a', { href: '#', text: 'Gespräch neu beginnen', onclick: function (e) { e.preventDefault(); chats[scn.id] = []; save(); show('chat', scn.id); } })]));
    drawDock();
    if (!list.length) turn(null);

    function turn(text) {
      if (view.busy) return;
      if (!ready()) { keySheet(); return; }
      var mine = null, mineEl = null;
      if (text != null) { mine = { role: 'me', text: text }; list.push(mine); mineEl = box.appendChild(renderMsg(mine)); }
      var old = box.querySelector('.err'); if (old) old.remove();
      var wait = box.appendChild(busyP('Dein Gesprächspartner schreibt …'));
      view.busy = true; view.sugg = null; drawDock(); scrollEnd();
      api(sysTurn(scn), chatHistory(list), SCHEMA_TURN).then(function (r) {
        if (mine && r.correction && r.correction.status !== 'none') { mine.corr = r.correction; var n = renderMsg(mine); box.replaceChild(n, mineEl); }
        var bot = { role: 'bot', ar: r.reply.ar, tr: r.reply.tr, de: r.reply.de, words: r.reply.words || [] };
        list.push(bot); save(); wait.remove(); box.appendChild(renderMsg(bot));
      }).catch(function (e) {
        wait.remove();
        if (mine) { list.pop(); mineEl.remove(); var ta = $('inp'); if (ta && !ta.value) ta.value = text; }
        box.appendChild(errBox(e.message, function () { var t = mine ? text : null; if (mine) { var ta = $('inp'); if (ta) ta.value = ''; } turn(t); }));
      }).then(function () { view.busy = false; drawDock(true); scrollEnd(); });
    }
    function scrollEnd() { requestAnimationFrame(function () { window.scrollTo(0, document.body.scrollHeight); }); }

    function drawDock() {
      var prev = $('inp'), val = prev ? prev.value : '';
      dock.innerHTML = '';
      var inn = el('div', { class: 'dockin' });
      if (view.sugg) {
        var sg = el('div', { class: 'sugg' });
        view.sugg.forEach(function (s) {
          sg.appendChild(el('button', { onclick: function () { ta.value = s.ar; view.sugg = null; drawDock(); $('inp').focus(); } }, [
            el('span', { class: 'ar', text: s.ar }), el('small', { text: s.tr + ' · ' + s.de })]));
        });
        inn.appendChild(sg);
      }
      var helpBtn = el('button', { class: 'btn', text: view.helping ? 'Einen Moment …' : 'Hilf mir', disabled: view.busy || view.helping || !list.length, onclick: help });
      var kbBtn = el('button', { class: 'btn' + (S.kb ? ' on' : ''), 'aria-pressed': String(S.kb), html: I.kb + '<span>Tastatur</span>', onclick: function () { S.kb = !S.kb; save(); drawDock(); } });
      inn.appendChild(el('div', { class: 'tools' }, [helpBtn, el('span', { class: 'sp' }), kbBtn]));
      var ta = inputArea('Antwort auf Arabisch', send);
      ta.value = val;
      var row = el('div', { class: 'inrow' });
      if (REC) row.appendChild(el('button', { id: 'mic', class: 'btn sq', 'aria-label': 'Spracheingabe', title: 'Spracheingabe', html: I.mic, disabled: view.busy, onclick: function () { toggleRec(ta, this); } }));
      row.appendChild(ta);
      row.appendChild(el('button', { class: 'btn pri sq', 'aria-label': 'Senden', title: 'Senden', html: I.send, disabled: view.busy, onclick: send }));
      inn.appendChild(row);
      if (S.kb) inn.appendChild(keyboard(ta));
      dock.appendChild(inn);
      function send() { var t = ta.value.trim(); if (!t || view.busy) return; ta.value = ''; stopRec(); turn(t); }
    }
    function help() {
      if (!ready()) { keySheet(); return; }
      view.helping = true; drawDock();
      var sys = 'Der Lerner führt ein arabisches Übungsgespräch (Szenario: ' + scn.de + ') und weiß nicht, was er antworten soll. ' + BOOKS[S.book].p + '\n' + RULES +
        '\nGib genau drei verschiedene, kurze mögliche Antworten des Lerners auf die letzte Frage, von sehr einfach bis etwas ausführlicher.';
      var h = chatHistory(list); h.push({ role: 'user', content: 'Gib mir drei mögliche Antworten auf deine letzte Frage.' });
      api(sys, h, SCHEMA_HELP).then(function (r) { view.sugg = (r.suggestions || []).slice(0, 3); }, function (e) { toast(e.message); })
        .then(function () { view.helping = false; drawDock(); scrollEnd(); });
    }
  }
  function inputArea(ph, send, id) {
    return el('textarea', { id: id || 'inp', class: 'ar', dir: 'rtl', lang: 'ar', rows: '1', placeholder: ph, 'aria-label': ph, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      onkeydown: function (e) { if (e.key === 'Enter' && !e.shiftKey && send) { e.preventDefault(); send(); } } });
  }

  function renderMsg(m) {
    if (m.role === 'me') {
      var kids = [hasAr(m.text) ? arLine(m.text, null) : el('p', { class: 'lat', text: m.text })];
      if (m.corr) kids.push(corrBox(m.corr));
      return el('div', { class: 'msg me' }, kids);
    }
    return el('div', { class: 'msg bot' }, [el('div', { class: 'row' }, [
      el('div', { class: 'body' }, [arLine(m.ar, m.words), el('p', { class: 'tr', text: m.tr }), el('p', { class: 'de', text: m.de })]),
      el('button', { class: 'spk', 'aria-label': 'Langsam vorlesen', title: 'Langsam vorlesen', html: I.spk, onclick: function () { speak(m.ar, this); } })
    ])]);
  }
  function corrBox(c, tr) {
    var ok = c.status === 'ok';
    return el('div', { class: 'corr' }, [
      el('span', { class: 'lbl' + (ok ? ' ok' : ''), text: ok ? 'Richtig. Mit Ḥarakāt:' : 'Besser so:' }),
      el('div', { class: 'row' }, [el('div', { class: 'body' }, [arLine(c.corrected, null, true), tr ? el('p', { class: 'tr', text: tr }) : null]),
        el('button', { class: 'spk', 'aria-label': 'Vorlesen', html: I.spk, onclick: function () { speak(c.corrected, this); } })]),
      el('p', null, mixed(c.note || ''))
    ]);
  }
  // Arabische Zeile, jedes Wort antippbar
  function arLine(text, words, small) {
    var p = el('p', { class: 'ar arline' + (small ? ' sm' : ''), lang: 'ar' });
    var toks = String(text || '').split(/\s+/).filter(Boolean), idx = 0;
    var real = toks.filter(function (t) { return bare(t); });
    var aligned = words && words.length === real.length;
    toks.forEach(function (t, i) {
      if (i) p.appendChild(document.createTextNode(' '));
      if (!bare(t)) { p.appendChild(document.createTextNode(t)); return; }
      var info = null;
      if (aligned) info = words[idx];
      else if (words) info = words.filter(function (w) { return bare(w.ar) === bare(t); })[0] || null;
      idx++;
      p.appendChild(el('span', { class: 'w', role: 'button', tabindex: '0', text: t,
        onclick: function () { wordSheet(clean(t), info, text, this); },
        onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } } }));
    });
    return p;
  }

  // ---------- Wort-Blatt ----------
  function openSheet(card) { sheet.innerHTML = ''; sheet.appendChild(card); sheet.hidden = false; }
  function closeSheet() { sheet.hidden = true; sheet.innerHTML = ''; document.querySelectorAll('.w.on').forEach(function (w) { w.classList.remove('on'); }); }
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

  function addVocab(w) {
    var k = bare(w.ar);
    var entry = vocab.filter(function (v) { return v.k === k; })[0];
    if (entry) return entry;
    entry = { k: k, ar: clean(w.ar), tr: w.tr || '', de: w.de || '', root: w.root || '', pos: w.pos || '', box: 1, due: 0, t: Date.now() };
    if (w.ref) { entry.ref = w.ref; entry.clip = w.clip; }
    vocab.unshift(entry); save();
    return entry;
  }
  function sayEntry(v, btn) {
    if (v.clip && v.ref) qPlay(+v.ref.split(':')[0], v.clip[0], v.clip[1], btn);
    else speak(v.ar, btn);
  }
  function wordSheet(word, info, sentence, span) {
    if (span) span.classList.add('on');
    var known = vocab.filter(function (v) { return v.k === bare(word); })[0];
    if (!info && known) info = known;
    if (info) return fill(info);
    openSheet(el('div', { class: 'card' }, [el('p', { class: 'ar big', text: word }), el('p', { class: 'note', style: 'text-align:center', text: ready() ? 'Schlage nach …' : 'Zum Nachschlagen fehlt noch der Schlüssel.' })]));
    if (!ready()) return;
    api('Du bist ein arabisches Wörterbuch für deutschsprachige Anfänger.\n' + RULES + '\nGib das Wort vollständig vokalisiert zurück (ar), so wie es im Satz steht, und seine Bedeutung in diesem Satz.',
      [{ role: 'user', content: 'Wort: ' + word + '\nSatz: ' + sentence }], WORD)
      .then(function (r) { if (!sheet.hidden) fill(r); }, function (e) { if (!sheet.hidden) openSheet(el('div', { class: 'card' }, [el('p', { class: 'ar big', text: word }), el('p', { class: 'note', text: e.message })])); });

    function fill(w) {
      var entry = addVocab({ ar: clean(w.ar) || word, tr: w.tr, de: w.de, root: w.root, pos: w.pos, ref: w.ref, clip: w.clip });
      var st = el('p', { class: 'note', style: 'margin:0 0 16px', text: 'In deiner Vokabelliste gespeichert.' });
      var fam = el('div');
      openSheet(el('div', { class: 'card', role: 'dialog', 'aria-label': 'Wort' }, [
        el('p', { class: 'ar big', lang: 'ar', text: entry.ar }),
        el('dl', null, [
          el('dt', { text: 'Umschrift' }), el('dd', { text: w.tr || '', style: 'font-style:italic' }),
          el('dt', { text: 'Bedeutung' }), el('dd', { text: w.de }),
          el('dt', { text: 'Wurzel' }), w.root ? el('dd', { class: 'ar', lang: 'ar', text: w.root }) : el('dd', { text: 'keine' }),
          el('dt', { text: 'Wortart' }), el('dd', { text: w.pos || 'unbekannt' })
        ]),
        st, fam,
        el('div', { class: 'acts' }, [
          el('button', { class: 'btn', text: 'Anhören', onclick: function () { sayEntry(entry, this); } }),
          w.root ? el('button', { class: 'btn', text: 'Wortfamilie', onclick: function () { this.disabled = true; rootFamily(w.root, fam); } }) : null,
          el('button', { class: 'btn', text: 'Aus Liste entfernen', onclick: function () { vocab = vocab.filter(function (v) { return v !== entry; }); save(); st.textContent = 'Aus der Liste entfernt.'; this.disabled = true; } }),
          el('button', { class: 'btn pri', text: 'Schließen', onclick: closeSheet })
        ])
      ]));
    }
  }
  // Wortfamilie: weitere Wörter aus derselben Wurzel
  function rootFamily(root, box) {
    if (!ready()) { box.innerHTML = ''; needKey(box); return; }
    box.innerHTML = ''; box.appendChild(busyP('Der Lehrer sucht Wörter mit der Wurzel ' + root + ' …'));
    api(TEACHER + '\n' + RULES + '\nmeaning: ein Satz auf Deutsch zur Grundbedeutung der Wurzel. words: 5 bis 8 wichtige Wörter aus dieser Wurzel, die häufigsten zuerst, jeweils vollständig vokalisiert. quran: true nur, wenn du sicher bist, dass genau dieses Wort im Qur’ān vorkommt.',
      [{ role: 'user', content: 'Wurzel: ' + root }], SCHEMA_ROOT).then(function (r) {
      box.innerHTML = '';
      box.appendChild(el('div', { class: 'fam' }, [el('p', { class: 'note', text: r.meaning }),
        el('ul', null, (r.words || []).map(function (x) {
          return el('li', null, [el('span', { class: 'ar', lang: 'ar', text: x.ar }), el('span', { class: 'tr', text: x.tr }), el('span', { text: x.de + (x.quran ? ' · im Qur’ān' : '') }),
            el('button', { class: 'mini', text: '+', 'aria-label': x.de + ' in die Vokabeln', title: 'In die Vokabeln', onclick: function () { addVocab({ ar: x.ar, tr: x.tr, de: x.de, root: root }); this.textContent = '✓'; this.disabled = true; } })]);
        })),
        el('p', { class: 'hint', text: 'Vom Sprachmodell erstellt, kann Fehler enthalten.' })]));
    }, function (e) { box.innerHTML = ''; box.appendChild(el('p', { class: 'note', text: e.message })); });
  }

  function keySheet() {
    openSheet(el('div', { class: 'card' }, [
      el('h2', { text: 'Einmal einrichten' }),
      el('p', { class: 'note', text: 'Für diese Funktion braucht die App einen Schlüssel für ein Sprachmodell. Den gibt es kostenlos bei Google, das Einrichten dauert ein paar Minuten und wird nur einmal gemacht.' }),
      el('div', { class: 'acts', style: 'margin-top:18px' }, [
        el('button', { class: 'btn', text: 'Später', onclick: closeSheet }),
        el('button', { class: 'btn pri', text: 'Zu den Einstellungen', onclick: function () { show('settings'); } })
      ])
    ]));
  }

  // ---------- Spracheingabe ----------
  var REC = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
  function stopRec() { if (rec) { try { rec.stop(); } catch (e) {} rec = null; } }
  function toggleRec(ta, btn) {
    if (rec) { stopRec(); btn.classList.remove('on'); return; }
    var base = ta.value ? ta.value.trim() + ' ' : '';
    rec = new REC(); rec.lang = 'ar-SA'; rec.interimResults = true; rec.continuous = false;
    rec.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t; };
    rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Das Mikrofon ist für diese Seite nicht freigegeben.'); else if (e.error !== 'aborted' && e.error !== 'no-speech') toast('Die Spracheingabe hat nicht geklappt. Die Diktier-Taste der arabischen Tastatur geht auch.'); };
    rec.onend = function () { rec = null; btn.classList.remove('on'); };
    btn.classList.add('on');
    try { rec.start(); } catch (e) { rec = null; btn.classList.remove('on'); }
  }

  // ---------- Bildschirmtastatur ----------
  function keyboard(ta) {
    var rows = ['ض ص ث ق ف غ ع ه خ ح ج د', 'ش س ي ب ل ا ت ن م ك ط ذ', 'ئ ء ؤ ر ى ة و ز ظ أ إ آ', 'َ ُ ِ ْ ّ ً ٌ ٍ ؟ ،'];
    var kb = el('div', { class: 'kb', 'aria-label': 'Arabische Tastatur' });
    function ins(s) {
      var a = ta.selectionStart == null ? ta.value.length : ta.selectionStart, b = ta.selectionEnd == null ? a : ta.selectionEnd;
      ta.value = ta.value.slice(0, a) + s + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + s.length;
    }
    rows.forEach(function (r, ri) {
      var d = el('div', { class: 'r' });
      r.split(' ').forEach(function (c) {
        d.appendChild(el('button', { type: 'button', text: ri === 3 && c.charCodeAt(0) < 0x0660 && /[ً-ْ]/.test(c) ? 'ـ' + c : c, 'aria-label': c, onclick: function () { ins(c); } }));
      });
      if (ri === 3) {
        d.appendChild(el('button', { type: 'button', class: 'mid', text: 'Leer', onclick: function () { ins(' '); } }));
        d.appendChild(el('button', { type: 'button', class: 'mid', text: 'Löschen', onclick: function () {
          var a = ta.selectionStart == null ? ta.value.length : ta.selectionStart, b = ta.selectionEnd == null ? a : ta.selectionEnd;
          if (a === b && a > 0) a--; ta.value = ta.value.slice(0, a) + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a; } }));
      }
      kb.appendChild(d);
    });
    return kb;
  }

  // ---------- Übungs-Bausteine ----------
  // Auswahl-Quiz: qs = [{prompt: Node, opts: [{n: Node|String, ok}], say?: fn(btn)}]
  function quiz(box, qs, onDone) {
    var i = 0, right = 0;
    function draw() {
      box.innerHTML = '';
      if (i >= qs.length) {
        box.appendChild(el('div', { class: 'qz done' }, [
          el('p', { class: 'score', text: right + ' von ' + qs.length + ' richtig' }),
          el('p', { class: 'note', text: right === qs.length ? 'Alles richtig.' : right >= qs.length * 0.7 ? 'Gut. Die falschen kommen beim nächsten Mal wieder dran.' : 'Schau dir die Wörter nochmal an und versuch es dann erneut.' }),
          el('div', { class: 'acts' }, [el('button', { class: 'btn pri', text: 'Nochmal üben', onclick: function () { if (onDone) onDone(true); } })])
        ]));
        if (onDone) onDone(false, right);
        return;
      }
      var q = qs[i], answered = false;
      var sayBtn = q.say ? el('button', { class: 'spk', 'aria-label': 'Anhören', title: 'Anhören', html: I.spk, onclick: function () { q.say(this); } }) : null;
      var opts = el('div', { class: 'opts' });
      var fb = el('p', { class: 'fb', role: 'status' });
      var nxt = el('button', { class: 'btn pri', text: i + 1 < qs.length ? 'Weiter' : 'Ergebnis', hidden: true, onclick: function () { i++; draw(); } });
      q.opts.forEach(function (o) {
        var b = el('button', { class: 'opt' + (typeof o.n === 'string' && hasAr(o.n) ? ' ar' : ''), onclick: function () {
          if (answered) return; answered = true;
          if (o.ok) { right++; b.classList.add('ok'); fb.textContent = 'Richtig.'; }
          else { b.classList.add('no'); fb.textContent = 'Leider falsch. Richtig ist die markierte Antwort.'; opts.querySelectorAll('.opt').forEach(function (x, j) { if (q.opts[j].ok) x.classList.add('ok'); }); }
          if (q.after) q.after(o.ok);
          nxt.hidden = false; nxt.focus();
        } }, [o.n]);
        opts.appendChild(b);
      });
      box.appendChild(el('div', { class: 'qz' }, [
        el('p', { class: 'cnt', text: 'Frage ' + (i + 1) + ' von ' + qs.length }),
        el('div', { class: 'qp' }, [el('div', { class: 'body' }, [q.prompt]), sayBtn]),
        opts, fb, el('div', { class: 'acts' }, [nxt])
      ]));
      if (q.auto && q.say && sayBtn) q.say(sayBtn);
    }
    draw();
  }
  function mcFrom(items, n, mode) {
    // items: [{ar, de, tr, say}], gemischte Richtungen
    var pick = shuffle(items).slice(0, n);
    return pick.map(function (it, qi) {
      var dir = mode || (qi % 2 ? 'de2ar' : 'ar2de');
      var others = shuffle(items.filter(function (x) { return x !== it && x.de !== it.de && bare(x.ar) !== bare(it.ar); })).slice(0, 3);
      var all = shuffle(others.concat([it]));
      if (dir === 'ar2de') return { prompt: el('p', { class: 'ar qar', lang: 'ar', text: it.ar }), say: it.say, auto: false, it: it,
        opts: all.map(function (x) { return { n: x.de, ok: x === it }; }) };
      return { prompt: el('p', { class: 'qde', text: it.de }), say: null, it: it,
        opts: all.map(function (x) { return { n: x.ar, ok: x === it }; }), after: function () { if (it.say) it.say(null); } };
    });
  }
  // Satz bauen: Wörter in die richtige Reihenfolge tippen
  function builder(box, sents, onDone) {
    var i = 0, right = 0;
    function draw() {
      box.innerHTML = '';
      if (i >= sents.length) {
        box.appendChild(el('div', { class: 'qz done' }, [el('p', { class: 'score', text: right + ' von ' + sents.length + ' Sätzen richtig gebaut' }),
          el('div', { class: 'acts' }, [el('button', { class: 'btn pri', text: 'Nochmal üben', onclick: function () { onDone(); } })])]));
        return;
      }
      var s = sents[i], toks = s.ar.split(/\s+/).filter(Boolean), pool = shuffle(toks.map(function (t, j) { return { t: t, j: j }; }));
      if (toks.length > 1 && pool.every(function (p, j) { return p.j === j; })) pool.reverse();
      var picked = [];
      var line = el('div', { class: 'bline ar', lang: 'ar', dir: 'rtl' }), tiles = el('div', { class: 'tiles', dir: 'rtl' });
      var fb = el('p', { class: 'fb', role: 'status' });
      var check = el('button', { class: 'btn pri', text: 'Prüfen', disabled: true }), solve = el('button', { class: 'btn', text: 'Lösung zeigen' });
      var nxt = el('button', { class: 'btn pri', text: 'Weiter', hidden: true, onclick: function () { i++; draw(); } });
      function paint() {
        line.innerHTML = ''; tiles.innerHTML = '';
        picked.forEach(function (p, k) { line.appendChild(el('button', { class: 'tile on ar', text: p.t, onclick: function () { picked.splice(k, 1); paint(); } })); });
        if (!picked.length) line.appendChild(el('span', { class: 'ph', text: 'Tippe die Wörter in der richtigen Reihenfolge an' }));
        pool.forEach(function (p) { if (picked.indexOf(p) < 0) tiles.appendChild(el('button', { class: 'tile ar', text: p.t, onclick: function () { picked.push(p); paint(); } })); });
        check.disabled = picked.length !== toks.length;
      }
      function finish(ok) {
        check.hidden = true; solve.hidden = true; nxt.hidden = false;
        fb.innerHTML = ''; fb.appendChild(document.createTextNode(ok ? 'Richtig. ' : 'Noch nicht ganz. So heißt der Satz: '));
        fb.appendChild(el('span', { class: 'ar inl', lang: 'ar', text: s.ar }));
        if (ok) right++;
        speak(s.ar);
      }
      check.onclick = function () { finish(picked.map(function (p) { return p.t; }).join(' ') === toks.join(' ')); };
      solve.onclick = function () { picked = toks.map(function (t, j) { return pool.filter(function (p) { return p.j === j; })[0]; }); paint(); finish(false); };
      paint();
      box.appendChild(el('div', { class: 'qz' }, [el('p', { class: 'cnt', text: 'Satz ' + (i + 1) + ' von ' + sents.length }), el('p', { class: 'qde', text: s.de }), line, tiles, fb, el('div', { class: 'acts' }, [check, solve, nxt])]));
    }
    draw();
  }
  // Übersetzen: Deutsch vorgegeben, Lerner schreibt Arabisch, das Sprachmodell prüft
  function translator(box, pool) {
    var cur = null;
    function next() {
      cur = pool[Math.floor(Math.random() * pool.length)];
      box.innerHTML = '';
      var res = el('div');
      var ta = inputArea('Auf Arabisch schreiben', check, 'tinp');
      var btn = el('button', { class: 'btn pri', text: 'Prüfen lassen', onclick: check });
      var kbBox = el('div');
      box.appendChild(el('div', { class: 'qz' }, [
        el('p', { class: 'cnt', text: 'Übersetze ins Arabische' }), el('p', { class: 'qde', text: cur.de }),
        el('div', { class: 'inrow' }, [REC ? el('button', { class: 'btn sq', 'aria-label': 'Spracheingabe', html: I.mic, onclick: function () { toggleRec(ta, this); } }) : null, ta]),
        el('div', { class: 'acts' }, [btn, el('button', { class: 'btn', html: I.kb + '<span>Tastatur</span>', onclick: function () { kbBox.innerHTML = kbBox.innerHTML ? '' : ''; if (!kbBox.firstChild) kbBox.appendChild(keyboard(ta)); else kbBox.innerHTML = ''; } }),
          el('button', { class: 'btn', text: 'Anderer Satz', onclick: next })]),
        kbBox, res]));
      function check() {
        var t = ta.value.trim(); if (!t) { ta.focus(); return; }
        if (!ready()) { keySheet(); return; }
        btn.disabled = true; res.innerHTML = ''; res.appendChild(busyP('Der Lehrer prüft …'));
        api(TEACHER + '\n' + RULES + '\nDer Lerner übersetzt einen deutschen Satz ins Arabische. Eine Musterlösung ist angegeben, aber jede andere richtige und natürliche Übersetzung ist auch "ok". Fehlende Ḥarakāt sind kein Fehler. ' +
          'corrected: die richtige Fassung (möglichst nah an der Lösung des Lerners), vollständig vokalisiert. tr: ihre Umschrift. note: ein bis zwei kurze Sätze auf Deutsch, bei Fehlern die Erklärung des wichtigsten Fehlers.',
          [{ role: 'user', content: 'Deutsch: ' + cur.de + '\nMusterlösung: ' + cur.ar + '\nLösung des Lerners: ' + t }], SCHEMA_CHECK).then(function (r) {
          res.innerHTML = '';
          res.appendChild(corrBox(r, r.tr));
          if (r.status === 'fixed' && bare(r.corrected) !== bare(cur.ar)) res.appendChild(el('p', { class: 'note' }, ['Musterlösung: ', el('span', { class: 'ar inl', lang: 'ar', text: cur.ar })]));
          res.appendChild(el('div', { class: 'acts' }, [el('button', { class: 'btn pri', text: 'Nächster Satz', onclick: next })]));
        }, function (e) { res.innerHTML = ''; res.appendChild(errBox(e.message, check)); }).then(function () { btn.disabled = false; });
      }
    }
    next();
  }
  function lessonItems(u) {
    return u.phrases.concat(u.rule.ex).map(function (x) { return { ar: x[0], tr: x[1], de: x[2] }; })
      .concat(u.dialog.map(function (d) { return { ar: d[1], tr: d[2], de: d[3] }; }));
  }
  function allSentences() { var a = []; UNITS.forEach(function (u) { a = a.concat(lessonItems(u)); }); return a; }

  // ---------- Lernen ----------
  function learn(id) {
    var u = id && UNITS.filter(function (x) { return x.id === id; })[0];
    if (!u) return learnList();
    header(el('h1', { text: u.id + '. ' + u.de }), function () { show('learn'); });
    tabs.hidden = true;
    app.innerHTML = '';
    app.className = 'lesson' + (S.showTr ? '' : ' hide-tr') + (S.showDe ? '' : ' hide-de');
    app.appendChild(el('p', { class: 'note', text: 'Passt zu: ' + u.book + '. Tippe auf ein Wort für Bedeutung und Wurzel.' }));

    app.appendChild(el('h2', { class: 'sec', text: 'Redewendungen' }));
    u.phrases.forEach(function (x) { app.appendChild(lineCard(x[0], x[1], x[2])); });

    app.appendChild(el('h2', { class: 'sec', text: 'Satzbau: ' + u.rule.title }));
    app.appendChild(el('p', null, mixed(u.rule.text)));
    app.appendChild(el('p', { class: 'pattern ar', lang: 'ar', text: u.rule.pattern }));
    u.rule.ex.forEach(function (x) { app.appendChild(lineCard(x[0], x[1], x[2])); });

    app.appendChild(el('h2', { class: 'sec', text: 'Gespräch' }));
    app.appendChild(el('div', { class: 'acts' }, [
      el('button', { class: 'btn', html: I.play + '<span>Ganzes Gespräch anhören</span>', onclick: function () { speakAll(u.dialog.map(function (d) { return d[1]; })); } })
    ]));
    u.dialog.forEach(function (d) { app.appendChild(lineCard(d[1], d[2], d[3], d[0])); });

    // Üben
    app.appendChild(el('h2', { class: 'sec', text: 'Üben' }));
    app.appendChild(el('p', { class: 'note', text: 'Drei Übungen zu dieser Lektion. Die ersten beiden gehen ohne Internet.' }));
    var items = lessonItems(u).map(function (x) { x.say = function (b) { speak(x.ar, b); }; return x; });
    var exBox = el('div', { class: 'exbox' });
    var seg = el('div', { class: 'seg' });
    var modes = [['mc', 'Bedeutung wählen'], ['build', 'Satz bauen'], ['tr', 'Übersetzen']];
    function runEx(m) {
      seg.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', String(modes[j][0] === m)); });
      if (m === 'mc') quiz(exBox, mcFrom(items, 6), function (again) { if (again) runEx('mc'); });
      else if (m === 'build') builder(exBox, shuffle(items.filter(function (x) { var n = x.ar.split(/\s+/).length; return n >= 3 && n <= 8; })).slice(0, 4), function () { runEx('build'); });
      else translator(exBox, items.filter(function (x) { return x.ar.split(/\s+/).length >= 2; }));
    }
    modes.forEach(function (m) { seg.appendChild(el('button', { 'aria-pressed': 'false', text: m[1], onclick: function () { runEx(m[0]); } })); });
    app.appendChild(seg); app.appendChild(exBox);
    runEx('mc');

    app.appendChild(el('h2', { class: 'sec', text: 'Selbst sprechen' }));
    app.appendChild(el('p', { text: 'Jetzt antwortest du selbst. Dein Gesprächspartner fragt mit genau diesem Satzbau und korrigiert dich.' }));
    app.appendChild(el('div', { class: 'acts' }, [
      el('button', { class: 'btn pri', text: 'Im Gespräch üben', onclick: function () { done[u.id] = 1; LS.set('done', done); show('chat', 'u' + u.id); } }),
      u.id < UNITS.length ? el('button', { class: 'btn', text: 'Nächste Lektion', onclick: function () { done[u.id] = 1; LS.set('done', done); show('learn', u.id + 1); } }) : null
    ]));
  }
  function learnList() {
    header(el('h1', null, [el('span', { class: 'ar', text: 'اِقْرَأْ' }), 'Arabischlehrer']));
    drawTabs('learn');
    app.innerHTML = '';
    // Heute
    var due = vocab.filter(function (v) { return (v.due || 0) <= Date.now(); }).length;
    var nextU = UNITS.filter(function (x) { return !done[x.id]; })[0];
    var today = el('div', { class: 'today' });
    if (nextU) today.appendChild(el('button', { class: 'tb', onclick: function () { show('learn', nextU.id); } }, [el('small', { text: 'Weiter lernen' }), el('b', { text: nextU.id + '. ' + nextU.de })]));
    today.appendChild(el('button', { class: 'tb', onclick: function () { view.vmode = 'cards'; show('vocab'); } }, [el('small', { text: 'Vokabeln wiederholen' }), el('b', { text: due ? due + (due === 1 ? ' Karte fällig' : ' Karten fällig') : vocab.length ? 'Heute nichts fällig' : 'Noch keine Wörter' })]));
    today.appendChild(el('button', { class: 'tb', onclick: function () { show('words'); } }, [el('small', { text: 'Wörter aus dem Qur’ān' }), el('b', { text: kwCount() + ' von ' + kwTotal() + ' sicher' })]));
    app.appendChild(today);

    app.appendChild(el('h2', { text: 'Redewendungen und Satzbau' }));
    app.appendChild(el('p', { class: 'lead', text: 'Zwölf kurze Lektionen in der Reihenfolge der Anfängerbücher. Jede hat Wendungen, ein Satzmuster, ein kleines Gespräch und drei Übungen.' }));
    var ul = el('div', { class: 'units' });
    UNITS.forEach(function (x) {
      ul.appendChild(el('button', { onclick: function () { show('learn', x.id); } }, [
        el('span', { class: 'nr' + (done[x.id] ? ' dn' : ''), text: done[x.id] ? '✓' : String(x.id) }),
        el('span', { class: 'tx' }, [el('span', { class: 'de', text: x.de }), el('span', { class: 'st', text: x.book + (done[x.id] ? ' · bearbeitet' : '') })]),
        el('span', { class: 'ar', text: x.ar })
      ]));
    });
    app.appendChild(ul);
    app.appendChild(el('div', { class: 'acts', style: 'margin-top:22px' }, [el('button', { class: 'btn', text: 'Alle Satzmuster auf einen Blick', onclick: function () { show('rules'); } })]));
    app.appendChild(el('p', { class: 'note', style: 'margin-top:28px' }, [el('a', { href: '../', text: '← Zurück zu Elif Ba Ikra' })]));
  }
  function rulesView() {
    header(el('h1', { text: 'Alle Satzmuster' }), function () { show('learn'); });
    tabs.hidden = true; app.innerHTML = ''; app.className = 'lesson';
    app.appendChild(el('p', { class: 'lead', text: 'Die Satzmuster aller Lektionen zum schnellen Nachschlagen. Tippe auf ein Beispiel zum Anhören.' }));
    UNITS.forEach(function (u) {
      app.appendChild(el('div', { class: 'rbox' }, [
        el('p', { class: 'cnt', text: 'Lektion ' + u.id }),
        el('h3', { text: u.rule.title }),
        el('p', null, mixed(u.rule.text)),
        el('p', { class: 'pattern ar', lang: 'ar', text: u.rule.pattern }),
        el('div', { class: 'rex' }, u.rule.ex.map(function (x) {
          return el('button', { class: 'rexb', onclick: function () { speak(x[0], this); } }, [el('span', { class: 'ar', lang: 'ar', text: x[0] }), el('small', { text: x[2] })]);
        })),
        el('button', { class: 'lnk', text: 'Zur Lektion', onclick: function () { show('learn', u.id); } })
      ]));
    });
  }
  // Eine Zeile zum Lernen: Arabisch (Wörter antippbar), Umschrift, Deutsch, Anhören, Nachsprechen
  function lineCard(ar, tr, de, who) {
    var res = el('p', { class: 'say', role: 'status' });
    var mic = REC ? el('button', { class: 'spk', 'aria-label': 'Nachsprechen', title: 'Nachsprechen', html: I.mic, onclick: function () { sayCheck(ar, this, res); } }) : null;
    return el('div', { class: 'msg bot line' + (who ? ' who-' + who : '') }, [el('div', { class: 'row' }, [
      who ? el('span', { class: 'who', text: who }) : null,
      el('div', { class: 'body' }, [arLine(ar, null), el('p', { class: 'tr', text: tr }), el('p', { class: 'de', text: de }), res]),
      el('div', { class: 'btns' }, [
        el('button', { class: 'spk', 'aria-label': 'Langsam vorlesen', title: 'Langsam vorlesen', html: I.spk, onclick: function () { speak(ar, this); } }), mic])
    ])]);
  }
  function speakAll(list) {
    if (!('speechSynthesis' in window)) { toast('Dieser Browser kann nicht vorlesen.'); return; }
    speechSynthesis.cancel();
    list.forEach(function (t) { speak(t, null, true); });
  }
  // Nachsprechen: Spracherkennung vergleicht die Buchstaben (ohne Vokalzeichen) mit dem Satz
  function norm(t) { return (t || '').replace(HARAKAT, '').replace(PUNCT, ' ').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ـ/g, '').split(/\s+/).filter(Boolean); }
  function sayCheck(target, btn, out) {
    if (rec) { stopRec(); return; }
    var want = norm(target), heard = '';
    rec = new REC(); rec.lang = 'ar-SA'; rec.interimResults = false; rec.maxAlternatives = 3;
    btn.classList.add('on'); out.textContent = 'Sprich jetzt …'; out.className = 'say';
    rec.onresult = function (e) {
      var best = 0, bestT = '';
      for (var i = 0; i < e.results[0].length; i++) {
        var got = norm(e.results[0][i].transcript), hit = 0;
        want.forEach(function (w) { if (got.indexOf(w) >= 0) hit++; });
        var sc = want.length ? hit / want.length : 0;
        if (sc >= best) { best = sc; bestT = e.results[0][i].transcript; }
      }
      heard = bestT;
      out.textContent = best >= 0.8 ? 'Gut verstanden.' : best >= 0.5 ? 'Fast. Verstanden wurde: ' + heard : 'Noch nicht. Verstanden wurde: ' + heard;
      out.className = 'say ' + (best >= 0.8 ? 'ok' : '');
    };
    rec.onerror = function (e) { out.textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Das Mikrofon ist für diese Seite nicht freigegeben.' : e.error === 'no-speech' ? 'Nichts gehört. Tippe nochmal auf das Mikrofon.' : 'Die Spracherkennung hat nicht geklappt.'; };
    rec.onend = function () { rec = null; btn.classList.remove('on'); if (!heard && out.textContent === 'Sprich jetzt …') out.textContent = ''; };
    try { rec.start(); } catch (e) { rec = null; btn.classList.remove('on'); }
  }

  // ---------- Qur’ān ----------
  function kwAll() { var a = []; KW.forEach(function (g) { g.w.forEach(function (w) { a.push(w); }); }); return a; }
  function kwId(w) { return w.k + ':' + w.p; }
  function kwTotal() { return kwAll().length; }
  function kwCount() { return kwAll().filter(function (w) { return (kwk[kwId(w)] || 0) >= 2; }).length; }
  function kwSay(w, btn) { if (w.c) qPlay(+w.k.split(':')[0], w.c[0], w.c[1], btn); }

  function koran() {
    header(el('h1', { text: 'Qur’ān verstehen' }));
    drawTabs('koran');
    app.innerHTML = '';
    app.appendChild(el('h2', { text: 'Wörter und Verse verstehen' }));
    app.appendChild(el('p', { class: 'lead', text: 'Alle Aufnahmen sind von Maḥmūd Khalīl al-Ḥuṣarī, genau das Wort oder der Vers, den du siehst. Die deutsche Übersetzung ist von Bubenheim und Elyas.' }));
    app.appendChild(el('div', { class: 'big2' }, [
      el('button', { onclick: function () { show('words'); } }, [el('span', { class: 'ar', text: 'كَلِمَاتُ الْقُرْآنِ' }), el('b', { text: 'Häufige Wörter im Qur’ān' }),
        el('small', { text: kwTotal() + ' Wörter, die man in fast jeder Sure trifft. Mit Quiz. ' + kwCount() + ' davon kannst du sicher.' })]),
      el('button', { onclick: function () { show('verse', S.lastVerse || '1:1'); } }, [el('span', { class: 'ar', text: 'فَهْمُ الْآيَةِ' }), el('b', { text: 'Vers verstehen' }),
        el('small', { text: 'Jedes Wort antippen und anhören, Tajwīd-Regeln in Heftfarben, Wort-für-Wort-Erklärung vom Lehrer.' })])
    ]));
    app.appendChild(el('h2', { class: 'sec2', text: 'Schnell öffnen' }));
    var g = el('div', { class: 'picks' });
    PICKS.forEach(function (p) { g.appendChild(el('button', { onclick: function () { show('verse', p[0]); } }, [el('b', { text: p[1] }), el('small', { text: p[0] })])); });
    app.appendChild(g);
  }

  // Häufige Koranwörter
  function kwView(mode) {
    header(el('h1', { text: 'Häufige Wörter im Qur’ān' }), function () { show('koran'); });
    tabs.hidden = true; app.innerHTML = ''; app.className = 'kw';
    var seg = el('div', { class: 'seg' });
    [['list', 'Liste'], ['quiz', 'Quiz']].forEach(function (s) {
      seg.appendChild(el('button', { 'aria-pressed': String((mode || 'list') === s[0]), text: s[1], onclick: function () { kwView(s[0]); } }));
    });
    app.appendChild(seg);
    if (mode === 'quiz') return kwQuiz();
    app.appendChild(el('p', { class: 'lead', text: 'Tippe auf ein Wort: Du hörst genau dieses Wort aus dem Vers. Der Vers steht darunter, mit Tippen öffnest du ihn.' }));
    KW.forEach(function (g) {
      app.appendChild(el('h2', { class: 'sec2', text: g.t }));
      var grid = el('div', { class: 'kwg' });
      g.w.forEach(function (w) {
        var sure = (kwk[kwId(w)] || 0) >= 2;
        var card = el('div', { class: 'kwc' + (sure ? ' sure' : '') }, [
          el('button', { class: 'kwq ar', lang: 'ar', text: w.q, 'aria-label': 'Anhören: ' + w.de, onclick: function () { kwSay(w, this); } }),
          el('p', { class: 'kwd', text: w.de }),
          w.b ? el('p', { class: 'kwb' }, ['Grundform ', el('span', { class: 'ar inl', lang: 'ar', text: w.b }), ' ' + w.bd]) : null,
          w.r ? el('p', { class: 'kwr' }, ['Wurzel ', el('span', { class: 'ar inl', lang: 'ar', text: w.r })]) : null,
          el('div', { class: 'kwa' }, [
            el('button', { class: 'lnk', text: vref(w.k), onclick: function () { show('verse', w.k); } }),
            el('button', { class: 'mini', text: '+', title: 'In die Vokabeln', 'aria-label': w.de + ' in die Vokabeln', onclick: function () {
              addVocab({ ar: w.q, de: w.de, root: w.r, pos: 'Koranwort', ref: w.k, clip: w.c }); this.textContent = '✓'; this.disabled = true; toast('In den Vokabeln gespeichert.'); } })
          ])
        ]);
        grid.appendChild(card);
      });
      app.appendChild(grid);
    });
  }
  function kwQuiz() {
    var all = kwAll().filter(function (w) { return w.c; });
    // Unsichere Wörter zuerst
    var pool = shuffle(all).sort(function (a, b) { return (kwk[kwId(a)] || 0) - (kwk[kwId(b)] || 0); }).slice(0, 24);
    var items = pool.map(function (w) { return { ar: w.q, de: w.de, w: w, say: function (b) { kwSay(w, b); } }; });
    var box = el('div');
    app.appendChild(el('p', { class: 'lead', text: 'Zehn Fragen. Du hörst das Wort von al-Ḥuṣarī und wählst die Bedeutung. Wörter, die du zweimal richtig hattest, gelten als sicher.' }));
    app.appendChild(box);
    var qs = mcFrom(items, 10, 'ar2de');
    qs.forEach(function (q) {
      var all4 = items.filter(function (x) { return x !== q.it; });
      q.auto = true;
      q.after = function (ok) { var id = kwId(q.it.w); kwk[id] = ok ? (kwk[id] || 0) + 1 : 0; LS.set('kwk', kwk); };
      if (all4.length < 3) return;
    });
    quiz(box, qs, function (again) { if (again) kwView('quiz'); });
  }

  // Vers verstehen
  function verseView(k) {
    k = k || '1:1';
    var s = +k.split(':')[0], a = +k.split(':')[1];
    if (!(s >= 1 && s <= 114)) { s = 1; a = 1; }
    if (!(a >= 1 && a <= NV[s - 1])) a = 1;
    k = s + ':' + a; S.lastVerse = k; save();
    try { window.history.replaceState(null, '', '#v' + k); } catch (e) {}
    header(el('h1', { text: sname(s) + ' ' + k }), function () { try { window.history.replaceState(null, '', location.pathname); } catch (e) {} show('koran'); });
    tabs.hidden = true; app.innerHTML = ''; app.className = 'verse';
    // Auswahl
    var ss = el('select', { id: 'v-s', 'aria-label': 'Sure' }), as = el('select', { id: 'v-a', 'aria-label': 'Vers' });
    SN.forEach(function (n, i) { var o = el('option', { value: i + 1, text: (i + 1) + '. ' + n }); if (i + 1 === s) o.selected = true; ss.appendChild(o); });
    function fillA(n, sel) { as.innerHTML = ''; for (var i = 1; i <= NV[n - 1]; i++) { var o = el('option', { value: i, text: 'Vers ' + i }); if (i === sel) o.selected = true; as.appendChild(o); } }
    fillA(s, a);
    ss.onchange = function () { show('verse', ss.value + ':1'); };
    as.onchange = function () { show('verse', s + ':' + as.value); };
    var prev = el('button', { class: 'ic', 'aria-label': 'Vorheriger Vers', html: I.back, disabled: s === 1 && a === 1, onclick: function () { show('verse', a > 1 ? s + ':' + (a - 1) : (s - 1) + ':' + NV[s - 2]); } });
    var next = el('button', { class: 'ic', 'aria-label': 'Nächster Vers', html: I.next, disabled: s === 114 && a === NV[113], onclick: function () { show('verse', a < NV[s - 1] ? s + ':' + (a + 1) : (s + 1) + ':1'); } });
    app.appendChild(el('div', { class: 'vsel' }, [prev, ss, as, next]));
    var body = el('div', { class: 'vbody' }, [busyP('Vers wird geladen …')]);
    app.appendChild(body);
    Promise.all([qVerse(k), qSeg(s).catch(function () { return null; })]).then(function (r) { if (view.name === 'verse' && S.lastVerse === k) drawVerse(body, r[0], r[1] && r[1][k], s); },
      function (e) { body.innerHTML = ''; body.appendChild(errBox(e.message, function () { show('verse', k); })); });
  }
  function drawVerse(body, v, seg, s) {
    body.innerHTML = '';
    var k = v.k, ex = vex[k] || null, sel = -1, chips = [];
    var info = el('div', { class: 'winfo', hidden: true });
    var grid = el('div', { class: 'vwords', dir: 'rtl', lang: 'ar' });
    var used = {};
    v.words.forEach(function (w, i) {
      var parts = v.tj ? v.tj[i] : [{ t: w.t, c: '' }];
      var arEl = el('span', { class: 'ar vw' });
      parts.forEach(function (p) {
        if (p.c && TJ[p.c]) { used[p.c] = 1; arEl.appendChild(el('span', { class: 'tj', style: 'color:' + TJ[p.c][1], 'data-r': p.c, text: p.t })); }
        else arEl.appendChild(document.createTextNode(p.t));
      });
      var clip = seg && seg.w[w.p];
      var chip = el('button', { class: 'vchip', 'aria-label': 'Wort ' + (i + 1) }, [arEl, el('small', { class: 'vtr', text: w.tr }), el('small', { class: 'vde', text: ex && ex.words[i] ? ex.words[i].de : '' })]);
      chip.onclick = function () { select(i); if (clip) qPlay(s, clip[0], clip[1], chip); };
      chips.push(chip); grid.appendChild(chip);
    });
    if (v.words.length) grid.appendChild(el('span', { class: 'vend ar', text: '﴿' + arnum(+k.split(':')[1]) + '﴾' }));
    function select(i) {
      sel = i; chips.forEach(function (c, j) { c.classList.toggle('sel', j === i); });
      var w = v.words[i], e = ex && ex.words[i];
      info.hidden = false; info.innerHTML = '';
      info.appendChild(el('div', { class: 'row' }, [
        el('div', { class: 'body' }, [el('p', { class: 'ar wbig', lang: 'ar', text: w.t }), el('p', { class: 'tr', text: w.tr }),
          e ? el('p', { class: 'de', text: e.de }) : el('p', { class: 'note', text: 'Bedeutung, Wurzel und Form zeigt der Lehrer unten.' }),
          e && e.root ? el('p', { class: 'note' }, ['Wurzel ', el('span', { class: 'ar inl', lang: 'ar', text: e.root })]) : null,
          e && e.form ? el('p', { class: 'note', text: e.form }) : null]),
        seg && seg.w[w.p] ? el('button', { class: 'spk', 'aria-label': 'Wort anhören', html: I.spk, onclick: function () { qPlay(s, seg.w[w.p][0], seg.w[w.p][1], this); } }) : null
      ]));
      if (e) info.appendChild(el('div', { class: 'acts' }, [el('button', { class: 'btn', text: 'In die Vokabeln', onclick: function () {
        addVocab({ ar: w.t, tr: w.tr, de: e.de, root: e.root, pos: 'Koranwort', ref: k, clip: seg && seg.w[w.p] }); this.textContent = 'Gespeichert'; this.disabled = true; } })]));
    }
    body.appendChild(grid);
    // Abspielen
    var playV = el('button', { class: 'btn', html: I.play + '<span>Vers anhören</span>', disabled: !seg, onclick: function () { stepping = false; qPlay(s, seg.a, seg.b, this); } });
    var stepping = false;
    var stepB = el('button', { class: 'btn', html: I.play + '<span>Wort für Wort</span>', disabled: !seg, onclick: function () {
      if (stepping) { stepping = false; qStop(); chips.forEach(function (c) { c.classList.remove('on'); }); return; }
      stepping = true; var i = 0;
      (function go() {
        if (!stepping || i >= v.words.length || view.name !== 'verse') { stepping = false; return; }
        var c = seg.w[v.words[i].p]; var ch = chips[i]; i++;
        if (!c) return go();
        qPlay(s, c[0], c[1], ch, function () { setTimeout(go, 700); });
      })();
    } });
    body.appendChild(el('div', { class: 'acts vplay' }, [playV, stepB]));
    if (!seg) body.appendChild(el('p', { class: 'note', text: 'Die Wortzeiten für diesen Vers kamen nicht an, darum gibt es hier kein Audio.' }));
    body.appendChild(info);
    // Übersetzung
    body.appendChild(el('div', { class: 'vde' }, [el('p', { class: 'cnt', text: 'Übersetzung (Bubenheim und Elyas)' }), el('p', { text: v.de })]));
    // Tajwīd
    var keys = Object.keys(used).filter(function (c) { return c !== 'ham_wasl' && c !== 'slnt'; });
    if (keys.length) {
      var tl = el('div', { class: 'tjl' });
      keys.forEach(function (c) {
        var d = el('p', { class: 'tjd', hidden: true, text: TJ[c][2] });
        tl.appendChild(el('div', { class: 'tji' }, [el('button', { class: 'tjb', onclick: function () {
          d.hidden = !d.hidden;
          grid.querySelectorAll('.tj').forEach(function (x) { x.classList.toggle('hl', !d.hidden && x.getAttribute('data-r') === c); });
        } }, [el('span', { class: 'dot', style: 'background:' + TJ[c][1] }), TJ[c][0]]), d]));
      });
      body.appendChild(el('div', { class: 'vtj' }, [el('p', { class: 'cnt', text: 'Tajwīd in diesem Vers' }), el('p', { class: 'note', text: 'Tippe auf eine Regel: Sie wird erklärt und im Vers markiert. Farben wie im Heft, Grau = Regel ohne Heftfarbe.' }), tl]));
    }
    // Lehrer
    var exBox = el('div', { class: 'vex' });
    body.appendChild(el('h2', { class: 'sec2', text: 'Der Lehrer erklärt' }));
    body.appendChild(exBox);
    function drawEx() {
      exBox.innerHTML = '';
      if (!ex) {
        exBox.appendChild(el('p', { class: 'note', text: 'Bedeutung jedes Wortes, Wurzel, Wortform und der Satzbau des Verses, auf Deutsch.' }));
        exBox.appendChild(el('div', { class: 'acts' }, [el('button', { class: 'btn pri', text: 'Wort für Wort erklären', onclick: explain })]));
        if (!ready()) needKey(exBox);
        return;
      }
      var tb = el('tbody');
      v.words.forEach(function (w, i) {
        var e = ex.words[i] || {};
        tb.appendChild(el('tr', { onclick: function () { select(i); var c = seg && seg.w[w.p]; if (c) qPlay(s, c[0], c[1], chips[i]); } }, [
          el('td', { class: 'ar', lang: 'ar', text: w.t }), el('td', { text: e.de || '' }), el('td', { class: 'root', lang: 'ar', text: e.root || '' }), el('td', { class: 'form', text: e.form || '' })]));
      });
      exBox.appendChild(el('div', { class: 'tblw' }, [el('table', { class: 'vt' }, [el('thead', null, [el('tr', null, [el('th', { class: 'arh', text: 'Wort' }), el('th', { text: 'Bedeutung' }), el('th', { text: 'Wurzel' }), el('th', { text: 'Form' })])]), tb])]));
      exBox.appendChild(el('div', { class: 'satz' }, [el('p', { class: 'cnt', text: 'Satzbau' })].concat(paras(ex.structure))));
      exBox.appendChild(el('p', { class: 'hint', text: 'Die Wort-Erklärung stammt vom Sprachmodell und kann Fehler enthalten. Maßgeblich ist die Übersetzung oben.' }));
      exBox.appendChild(el('div', { class: 'acts' }, [el('button', { class: 'btn', text: 'Neu erklären lassen', onclick: function () { delete vex[k]; ex = null; explain(); } }),
        el('button', { class: 'btn', text: 'Frage zu diesem Vers', onclick: function () { view.amode = 'ask'; view.askPre = 'Zu ' + vref(k) + ': '; show('ask'); } })]));
    }
    function explain() {
      if (!ready()) { keySheet(); return; }
      exBox.innerHTML = ''; exBox.appendChild(busyP('Der Lehrer schaut sich den Vers an …'));
      var list = v.words.map(function (w, i) { return (i + 1) + '. ' + w.t; }).join('\n');
      api(TEACHER + '\nErkläre einen Qur’ān-Vers sprachlich für Anfänger. Halte dich bei der Bedeutung an die angegebene deutsche Übersetzung (Bubenheim/Elyas).\n' +
        'words: GENAU ' + v.words.length + ' Einträge, einer pro nummeriertem Wort, in derselben Reihenfolge. de: deutsche Bedeutung genau dieses Wortes im Vers, mit angehängten Teilen (zum Beispiel "und", "ihnen", "der/die/das"). root: Wurzelbuchstaben durch Leerzeichen getrennt, leer bei Partikeln. form: sehr kurz auf Deutsch, zum Beispiel "Verb, Vergangenheit, 3. Person Plural" oder "Nomen, Genitiv, mit Artikel" oder "Präposition + Pronomen ihm".\n' +
        'structure: zwei bis vier kurze Absätze auf Deutsch: Wie ist der Satz gebaut (Nominal- oder Verbalsatz, Subjekt, Prädikat, Objekt, Iḍāfa, Präpositionalausdrücke)? Was fällt grammatisch auf? Keine Auslegung (Tafsīr), nur Sprache.',
        [{ role: 'user', content: 'Vers ' + vref(k) + '\nArabisch: ' + v.words.map(function (w) { return w.t; }).join(' ') + '\nÜbersetzung: ' + v.de + '\nWörter:\n' + list }], SCHEMA_VERSE).then(function (r) {
        if (!r.words || r.words.length !== v.words.length) throw new Error('Die Erklärung passte nicht zu den Wörtern des Verses. Bitte nochmal versuchen.');
        ex = r; vex[k] = r;
        var ks = Object.keys(vex); if (ks.length > 150) delete vex[ks[0]];
        LS.set('vex', vex);
        chips.forEach(function (c, i) { c.querySelector('.vde').textContent = r.words[i].de; });
        drawEx(); if (sel >= 0) select(sel);
      }).catch(function (e) { exBox.innerHTML = ''; exBox.appendChild(errBox(e.message, explain)); });
    }
    drawEx();
  }

  // ---------- Fragen an den Lehrer ----------
  var QUICK = ['Was ist der Unterschied zwischen Sonnen- und Mondbuchstaben?', 'Wie funktioniert die Iḍāfa (Genitivverbindung)?', 'Wann wird Nūn mit Sukūn verborgen gelesen (Ikhfāʾ)?',
    'Wie erkenne ich die Wurzel eines Wortes?', 'Was bedeutet das kleine Zeichen ـٰ (Dolchalif)?', 'Wie bildet man die Mehrzahl im Arabischen?', 'Was ist der Unterschied zwischen هٰذَا und ذٰلِكَ?', 'Welche Waqf-Zeichen gibt es im Qur’ān?'];
  function askView() {
    header(el('h1', { text: 'Fragen an den Lehrer' }));
    drawTabs('ask');
    app.innerHTML = ''; app.className = 'askv'; dock.innerHTML = '';
    var seg = el('div', { class: 'seg' });
    [['ask', 'Frage stellen'], ['parse', 'Satz zerlegen'], ['trans', 'Übersetzen üben']].forEach(function (m) {
      seg.appendChild(el('button', { 'aria-pressed': String(view.amode === m[0]), text: m[1], onclick: function () { view.amode = m[0]; askView(); } }));
    });
    app.appendChild(seg);
    if (!ready()) needKey(app);
    if (view.amode === 'parse') return parseView();
    if (view.amode === 'trans') {
      app.appendChild(el('p', { class: 'lead', text: 'Ein deutscher Satz aus den Lektionen, du schreibst ihn auf Arabisch. Der Lehrer prüft und erklärt den wichtigsten Fehler. Jede richtige Variante zählt.' }));
      var b = el('div'); app.appendChild(b); translator(b, allSentences()); return;
    }
    app.appendChild(el('p', { class: 'lead', text: 'Frag auf Deutsch alles zu arabischer Grammatik, Wörtern, Schrift und Tajwīd. Der Lehrer antwortet kurz, mit Beispielen zum Anhören.' }));
    var box = el('div', { class: 'asks' });
    app.appendChild(box);
    asks.forEach(function (x) { box.appendChild(askItem(x)); });
    if (!asks.length) {
      app.appendChild(el('p', { class: 'cnt', text: 'Zum Beispiel' }));
      var q = el('div', { class: 'quick' });
      QUICK.forEach(function (t) { q.appendChild(el('button', { text: t, onclick: function () { send(t); } })); });
      app.appendChild(q);
    } else app.appendChild(el('p', { class: 'note', style: 'margin-top:20px' }, [el('a', { href: '#', text: 'Verlauf löschen', onclick: function (e) { e.preventDefault(); asks = []; LS.set('asks', asks); askView(); } })]));
    // Eingabe
    var ta = el('textarea', { id: 'ainp', rows: '2', placeholder: 'Deine Frage auf Deutsch', 'aria-label': 'Deine Frage', onkeydown: function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } } });
    if (view.askPre) { ta.value = view.askPre; view.askPre = ''; setTimeout(function () { ta.focus(); }, 50); }
    var sb = el('button', { class: 'btn pri sq', 'aria-label': 'Fragen', html: I.send, onclick: go });
    dock.appendChild(el('div', { class: 'dockin' }, [el('div', { class: 'inrow' }, [ta, sb])]));
    function go() { var t = ta.value.trim(); if (t) { ta.value = ''; send(t); } }
    function send(t) {
      if (!ready()) { keySheet(); return; }
      var qd = el('div', { class: 'aq', text: t });
      box.appendChild(qd);
      var w = box.appendChild(busyP('Der Lehrer antwortet …'));
      sb.disabled = true; window.scrollTo(0, document.body.scrollHeight);
      var msgs = [];
      asks.slice(-3).forEach(function (x) { msgs.push({ role: 'user', content: x.q }); msgs.push({ role: 'assistant', content: x.a.answer }); });
      msgs.push({ role: 'user', content: t });
      api(TEACHER + '\n' + RULES + '\nanswer: die Antwort auf Deutsch, klar und freundlich, in kurzen Absätzen (getrennt durch Zeilenumbruch), höchstens etwa 180 Wörter. Arabische Wörter im Text vokalisiert in arabischer Schrift, Fachbegriffe mit Umschrift. ' +
        'examples: zwei bis vier kurze Beispiele (Wörter oder Sätze), die die Antwort zeigen. Beispiele aus dem Qur’ān nur, wenn du dir beim Wortlaut ganz sicher bist, sonst eigene Sätze. more: zwei bis drei sinnvolle Anschlussfragen, die der Schüler als Nächstes stellen könnte (auf Deutsch, kurz).',
        msgs, SCHEMA_ASK).then(function (r) {
        var x = { q: t, a: r }; asks.push(x); if (asks.length > 40) asks.shift(); LS.set('asks', asks);
        w.remove(); qd.remove(); box.appendChild(askItem(x));
        var qk = app.querySelector('.quick'); if (qk) { qk.previousSibling.remove(); qk.remove(); }
      }, function (e) { w.remove(); qd.remove(); ta.value = t; box.appendChild(errBox(e.message)); }).then(function () { sb.disabled = false; });
    }
    function askItem(x) {
      return el('div', { class: 'ai' }, [
        el('div', { class: 'aq', text: x.q }),
        el('div', { class: 'aa' }, paras(x.a.answer)),
        (x.a.examples || []).length ? el('div', { class: 'aex' }, x.a.examples.map(function (e) {
          return el('div', { class: 'msg bot line' }, [el('div', { class: 'row' }, [el('div', { class: 'body' }, [arLine(e.ar, null, true), el('p', { class: 'tr', text: e.tr }), el('p', { class: 'de', text: e.de })]),
            el('button', { class: 'spk', 'aria-label': 'Vorlesen', html: I.spk, onclick: function () { speak(e.ar, this); } })])]);
        })) : null,
        (x.a.more || []).length ? el('div', { class: 'more' }, x.a.more.map(function (m) { return el('button', { text: m, onclick: function () { send(m); } }); })) : null
      ]);
    }
  }
  function parseView() {
    app.appendChild(el('p', { class: 'lead', text: 'Gib einen arabischen Satz ein, mit oder ohne Ḥarakāt. Der Lehrer setzt die Vokalzeichen, übersetzt und erklärt jedes Wort und den Satzbau.' }));
    var ta = inputArea('Arabischer Satz', go, 'pinp');
    ta.value = view.pval || '';
    var kbBox = el('div');
    var res = el('div', { class: 'pres' });
    app.appendChild(el('div', { class: 'inrow' }, [REC ? el('button', { class: 'btn sq', 'aria-label': 'Spracheingabe', html: I.mic, onclick: function () { toggleRec(ta, this); } }) : null, ta]));
    var gb = el('button', { class: 'btn pri', text: 'Zerlegen', onclick: go });
    app.appendChild(el('div', { class: 'acts' }, [gb, el('button', { class: 'btn', html: I.kb + '<span>Tastatur</span>', onclick: function () { if (kbBox.firstChild) kbBox.innerHTML = ''; else kbBox.appendChild(keyboard(ta)); } })]));
    app.appendChild(kbBox); app.appendChild(res);
    if (view.pres) draw(view.pres);
    function go() {
      var t = ta.value.trim(); if (!t) { ta.focus(); return; }
      if (!hasAr(t)) { res.innerHTML = ''; res.appendChild(el('p', { class: 'note', text: 'Bitte einen Satz in arabischer Schrift eingeben.' })); return; }
      if (!ready()) { keySheet(); return; }
      view.pval = t; gb.disabled = true;
      res.innerHTML = ''; res.appendChild(busyP('Der Lehrer zerlegt den Satz …'));
      api(TEACHER + '\n' + RULES + '\nZerlege den arabischen Satz des Schülers. Ist er ein Qur’ān-Vers, behalte den Wortlaut genau bei. Hat er Fehler, nimm die richtige Fassung und sag das in structure.\n' +
        'ar: der ganze Satz vollständig vokalisiert. words: ein Eintrag pro Wort von ar, in derselben Reihenfolge. role: die Rolle im Satz kurz auf Deutsch (zum Beispiel Subjekt, Prädikat, Objekt, Präposition, Genitivattribut). structure: zwei bis drei kurze Absätze auf Deutsch zum Satzbau.',
        [{ role: 'user', content: t }], SCHEMA_PARSE).then(function (r) { view.pres = r; draw(r); }, function (e) { res.innerHTML = ''; res.appendChild(errBox(e.message, go)); }).then(function () { gb.disabled = false; });
    }
    function draw(r) {
      res.innerHTML = '';
      res.appendChild(el('div', { class: 'msg bot' }, [el('div', { class: 'row' }, [el('div', { class: 'body' }, [arLine(r.ar, r.words.map(function (w) { return { ar: w.ar, tr: w.tr, de: w.de, root: w.root, pos: w.pos }; })), el('p', { class: 'tr', text: r.tr }), el('p', { class: 'de', text: r.de })]),
        el('button', { class: 'spk', 'aria-label': 'Vorlesen', html: I.spk, onclick: function () { speak(r.ar, this); } })])]));
      var tb = el('tbody');
      r.words.forEach(function (w) {
        tb.appendChild(el('tr', null, [el('td', { class: 'ar', lang: 'ar' }, [el('span', { class: 'w', role: 'button', tabindex: '0', text: w.ar, onclick: function () { wordSheet(clean(w.ar), w, r.ar, this); } })]),
          el('td', { text: w.de }), el('td', { class: 'root', lang: 'ar', text: w.root }), el('td', { class: 'form', text: w.pos + (w.role ? ' · ' + w.role : '') })]));
      });
      res.appendChild(el('div', { class: 'tblw' }, [el('table', { class: 'vt' }, [el('thead', null, [el('tr', null, [el('th', { class: 'arh', text: 'Wort' }), el('th', { text: 'Bedeutung' }), el('th', { text: 'Wurzel' }), el('th', { text: 'Wortart · Rolle' })])]), tb])]));
      res.appendChild(el('div', { class: 'satz' }, [el('p', { class: 'cnt', text: 'Satzbau' })].concat(paras(r.structure))));
      res.appendChild(el('p', { class: 'hint', text: 'Vom Sprachmodell erstellt, kann Fehler enthalten. Tippe auf ein Wort, um es in die Vokabeln zu übernehmen.' }));
    }
  }

  // ---------- Vokabeln ----------
  var DAYS = [0, 1, 3, 7, 14, 30];
  function vocabView() {
    header(el('h1', { text: 'Vokabeln' }));
    drawTabs('vocab');
    app.innerHTML = '';
    if (!vocab.length) {
      app.appendChild(el('h2', { text: 'Noch keine Wörter' }));
      app.appendChild(el('p', { class: 'lead', text: 'Tippe im Gespräch, in den Lektionen oder beim Satz zerlegen auf ein arabisches Wort. Es landet dann automatisch hier. Wörter aus dem Qur’ān nimmst du mit + auf.' }));
      app.appendChild(el('button', { class: 'btn', text: 'Häufige Koranwörter ansehen', onclick: function () { show('words'); } }));
      return;
    }
    var seg = el('div', { class: 'seg' });
    [['table', 'Liste'], ['cards', 'Karteikarten'], ['quiz', 'Quiz']].forEach(function (s) {
      seg.appendChild(el('button', { 'aria-pressed': String(view.vmode === s[0]), text: s[1], onclick: function () { view.vmode = s[0]; vocabView(); } }));
    });
    app.appendChild(seg);
    if (view.vmode === 'cards') return cards();
    if (view.vmode === 'quiz') {
      if (vocab.length < 4) { app.appendChild(el('p', { class: 'lead', text: 'Für das Quiz braucht es mindestens vier Wörter in der Liste.' })); return; }
      var box = el('div'); app.appendChild(box);
      var items = vocab.map(function (v) { return { ar: v.ar, de: v.de, v: v, say: function (b) { sayEntry(v, b); } }; });
      quiz(box, mcFrom(items, Math.min(10, items.length)), function (again) { if (again) vocabView(); });
      return;
    }
    var tb = el('tbody');
    vocab.forEach(function (v) {
      tb.appendChild(el('tr', null, [
        el('td', { class: 'ar', lang: 'ar' }, [el('span', { class: 'w', role: 'button', tabindex: '0', text: v.ar, onclick: function () { sayEntry(v, this); } })]),
        el('td', { class: 'tr', text: v.tr }), el('td', null, [v.de, v.ref ? el('small', { class: 'src', text: ' ' + vref(v.ref) }) : null]), el('td', { class: 'root', lang: 'ar', text: v.root || '' }),
        el('td', null, [el('button', { class: 'x', 'aria-label': v.de + ' entfernen', html: I.x, onclick: function () { vocab = vocab.filter(function (x) { return x !== v; }); save(); vocabView(); } })])
      ]));
    });
    app.appendChild(el('div', { class: 'tblw' }, [el('table', null, [
      el('thead', null, [el('tr', null, [el('th', { class: 'arh', text: 'Arabisch' }), el('th', { text: 'Umschrift' }), el('th', { text: 'Deutsch' }), el('th', { text: 'Wurzel' }), el('th', { 'aria-label': 'Entfernen' })])]), tb])]));
    app.appendChild(el('p', { class: 'note', style: 'margin-top:18px', text: vocab.length + (vocab.length === 1 ? ' Wort' : ' Wörter') + '. Tippen auf das arabische Wort liest es vor, Koranwörter mit der Stimme von al-Ḥuṣarī.' }));
  }
  function cards() {
    var now = Date.now();
    var due = vocab.filter(function (v) { return (v.due || 0) <= now; }).sort(function (a, b) { return (a.due || 0) - (b.due || 0); });
    if (!due.length) {
      app.appendChild(el('h2', { text: 'Für heute alles wiederholt' }));
      app.appendChild(el('p', { class: 'lead', text: 'Die nächsten Karten sind später wieder dran.' }));
      app.appendChild(el('button', { class: 'btn', text: 'Trotzdem alle wiederholen', onclick: function () { vocab.forEach(function (v) { v.due = 0; }); save(); vocabView(); } }));
      return;
    }
    var v = due[0], open = false;
    var card = el('div', { class: 'fc' }), bar = el('div', { class: 'fcb' });
    app.appendChild(el('p', { class: 'note', text: 'Noch ' + due.length + (due.length === 1 ? ' Karte' : ' Karten') }));
    app.appendChild(card); app.appendChild(bar);
    draw();
    function draw() {
      card.innerHTML = ''; bar.innerHTML = '';
      card.appendChild(el('p', { class: 'ar', lang: 'ar', text: v.ar }));
      if (open) {
        card.appendChild(el('p', { class: 'tr', text: v.tr }));
        card.appendChild(el('p', { class: 'de', text: v.de }));
        card.appendChild(el('p', { class: 'root' }, [v.root ? 'Wurzel: ' : '', v.root ? el('span', { class: 'ar', lang: 'ar', style: 'font-size:22px;letter-spacing:.2em', text: v.root }) : null, v.pos ? (v.root ? ' · ' : '') + v.pos : '']));
        if (v.ref) card.appendChild(el('p', { class: 'root', text: vref(v.ref) }));
        bar.appendChild(el('button', { class: 'btn', text: 'Noch nicht', onclick: function () { rate(false); } }));
        bar.appendChild(el('button', { class: 'btn pri', text: 'Wusste ich', onclick: function () { rate(true); } }));
      } else {
        bar.appendChild(el('button', { class: 'btn', text: 'Anhören', onclick: function () { sayEntry(v, this); } }));
        bar.appendChild(el('button', { class: 'btn pri', text: 'Aufdecken', onclick: function () { open = true; draw(); } }));
      }
    }
    function rate(ok) {
      v.box = ok ? Math.min((v.box || 1) + 1, 5) : 1;
      v.due = ok ? Date.now() + DAYS[v.box] * 864e5 : Date.now() + 60e3;
      save(); vocabView();
    }
  }

  // ---------- Einstellungen ----------
  function settings() {
    header(el('h1', { text: 'Einstellungen' }), function () { show('learn'); });
    tabs.hidden = true;
    app.innerHTML = '';
    app.appendChild(select('prov', 'Sprachmodell', [['gemini', 'Google Gemini (kostenlos)'], ['claude', 'Anthropic Claude (bezahlt, genauer)']], null, settings));
    var g = S.prov === 'gemini', kf = g ? 'gkey' : 'key';
    var key = el('input', { type: 'password', id: 'key', autocomplete: 'off', spellcheck: 'false', placeholder: g ? 'AQ.… oder AIza…' : 'sk-ant-…' }); key.value = S[kf];
    var st = el('p', { class: 'hint', role: 'status', text: S[kf] ? 'Ein Schlüssel ist gespeichert.' : 'Noch kein Schlüssel gespeichert.' });
    app.appendChild(el('div', { class: 'field' }, [
      el('label', { for: 'key', text: g ? 'Gemini-Schlüssel' : 'Claude-Schlüssel' }),
      el('div', { class: 'rowf' }, [key, el('button', { class: 'btn pri', text: 'Speichern', onclick: function () { S[kf] = key.value.trim(); save(); st.textContent = S[kf] ? 'Gespeichert. Alle Lehrer-Funktionen sind jetzt bereit.' : 'Schlüssel entfernt.'; } })]),
      st,
      el('ol', { class: 'steps' }, g ? [
        el('li', null, ['Auf ', el('a', { href: 'https://aistudio.google.com/apikey', target: '_blank', rel: 'noopener', text: 'aistudio.google.com/apikey' }), ' mit einem Google-Konto anmelden.']),
        el('li', { text: 'Auf „API-Schlüssel erstellen“ tippen. Eine Kreditkarte ist dafür nicht nötig.' }),
        el('li', { text: 'Den Schlüssel kopieren und hier einfügen.' })
      ] : [
        el('li', null, ['Auf ', el('a', { href: 'https://platform.claude.com/', target: '_blank', rel: 'noopener', text: 'platform.claude.com' }), ' ein Konto anlegen (das ist getrennt von einem Claude-Abo).']),
        el('li', { text: 'Unter „Billing“ ein kleines Guthaben aufladen, zum Beispiel 5 Dollar.' }),
        el('li', { text: 'Unter „API Keys“ einen Schlüssel erstellen, kopieren und hier einfügen.' })
      ]),
      el('p', { class: 'hint', text: g
        ? 'Kostenlos heißt bei Google: begrenzte Anfragen pro Minute und Tag, und Google darf die Gespräche zur Verbesserung seiner Produkte auswerten. Schreib also nichts Privates hinein.'
        : 'Mit dem günstigen Modell kostet eine Antwort weit unter einem Cent, 5 Dollar reichen für mehrere tausend Antworten.' }),
      el('p', { class: 'hint', text: 'Der Schlüssel bleibt nur in diesem Browser auf diesem Gerät gespeichert und geht ausschließlich an ' + (g ? 'Google' : 'Anthropic') + ', wenn du eine Anfrage schickst. Trage ihn nicht auf fremden Geräten ein.' })
    ]));
    if (g) app.appendChild(select('gmodel', 'Modell', GMODELS));
    else app.appendChild(select('model', 'Modell', MODELS, 'Das beste Modell setzt die Ḥarakāt am zuverlässigsten, kostet aber grob 1 bis 2 Cent pro Antwort.'));
    app.appendChild(select('book', 'Wortschatz und Satzmuster im Gespräch', Object.keys(BOOKS).map(function (k) { return [k, BOOKS[k].de]; }), 'Das Modell lehnt sich an den Stoff des Buches an, so gut es ihn kennt. Es zitiert keine Texte daraus.'));
    loadVoices();
    var vo = [['', voices.length ? 'Automatisch (Männerstimme, wenn vorhanden)' : 'Keine arabische Stimme gefunden']].concat(voices.map(function (v) { return [v.voiceURI || v.name, v.name + ' (' + v.lang + ')']; }));
    var vf = select('voice', 'Vorlesestimme für eigene Sätze', vo, 'Gilt für Gespräche, Lektionen und Beispiele. Der Qur’ān wird immer mit der Aufnahme von al-Ḥuṣarī abgespielt, nie mit der Gerätestimme.');
    vf.appendChild(el('button', { class: 'btn', style: 'margin-top:10px', text: 'Stimme testen', onclick: function () { speak('السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ؟', this); } }));
    app.appendChild(vf);
    app.appendChild(select('theme', 'Farbschema', [['', 'Wie das Gerät'], ['light', 'Hell'], ['dark', 'Dunkel']], null, applyTheme));
    app.appendChild(el('hr'));
    app.appendChild(el('div', { class: 'field' }, [
      el('label', { text: 'Daten auf diesem Gerät' }),
      el('p', { class: 'hint', style: 'margin:0 0 12px', text: 'Gespräche, Fragen, Vokabeln und Lernstand liegen nur hier im Browser. Wer die Browserdaten löscht, löscht auch sie.' }),
      el('button', { class: 'btn', text: 'Alles löschen', onclick: function () {
        if (this.dataset.sure) { chats = {}; vocab = []; asks = []; vex = {}; kwk = {}; done = {}; save(); ['asks', 'vex', 'kwk', 'done'].forEach(function (k) { LS.set(k, k === 'asks' ? [] : {}); }); this.textContent = 'Gelöscht'; this.disabled = true; }
        else { this.dataset.sure = '1'; this.textContent = 'Wirklich alles löschen? Nochmal tippen'; } } })
    ]));
    app.appendChild(el('p', { class: 'note', style: 'margin-top:28px' }, [el('a', { href: '../', text: '← Zurück zu Elif Ba Ikra' })]));
  }
  function select(key, label, opts, hint, after) {
    var s = el('select', { id: 'f-' + key, onchange: function () { S[key] = this.value; save(); if (after) after(); } });
    opts.forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (S[key] === o[0]) op.selected = true; s.appendChild(op); });
    return el('div', { class: 'field' }, [el('label', { for: 'f-' + key, text: label }), s, hint ? el('p', { class: 'hint', text: hint }) : null]);
  }

  applyTheme();
  var hm = /^#v(\d+:\d+)$/.exec(location.hash);
  if (hm) show('verse', hm[1]); else show('learn');
})();
