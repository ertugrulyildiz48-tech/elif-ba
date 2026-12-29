(function () {
  'use strict';
  var D = window.ELIFBA, app = document.getElementById('app');
  var IMG = window.ELIFBA_IMG || {};
  var AYAH = 'https://everyayah.com/data/Husary_128kbps/';
  var SURAH = 'https://download.quranicaudio.com/quran/mahmood_khaleel_al-husaree/';
  var LETTER = 'https://www.islamcan.com/learn-arabic/arabic-alphabets/';
  var CLIP = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/';

  var SN = 'Al-Fātiḥa|Al-Baqara|Āl ʿImrān|An-Nisāʾ|Al-Māʾida|Al-Anʿām|Al-Aʿrāf|Al-Anfāl|At-Tauba|Yūnus|Hūd|Yūsuf|Ar-Raʿd|Ibrāhīm|Al-Ḥidschr|An-Naḥl|Al-Isrāʾ|Al-Kahf|Maryam|Ṭā-Hā|Al-Anbiyāʾ|Al-Ḥadsch|Al-Muʾminūn|An-Nūr|Al-Furqān|Asch-Schuʿarāʾ|An-Naml|Al-Qaṣaṣ|Al-ʿAnkabūt|Ar-Rūm|Luqmān|As-Sadschda|Al-Aḥzāb|Sabaʾ|Fāṭir|Yā-Sīn|Aṣ-Ṣāffāt|Ṣād|Az-Zumar|Ghāfir|Fuṣṣilat|Asch-Schūrā|Az-Zuchruf|Ad-Duchān|Al-Dschāthiya|Al-Aḥqāf|Muḥammad|Al-Fatḥ|Al-Ḥudschurāt|Qāf|Adh-Dhāriyāt|Aṭ-Ṭūr|An-Nadschm|Al-Qamar|Ar-Raḥmān|Al-Wāqiʿa|Al-Ḥadīd|Al-Mudschādala|Al-Ḥaschr|Al-Mumtaḥana|Aṣ-Ṣaff|Al-Dschumuʿa|Al-Munāfiqūn|At-Taghābun|Aṭ-Ṭalāq|At-Taḥrīm|Al-Mulk|Al-Qalam|Al-Ḥāqqa|Al-Maʿāridsch|Nūḥ|Al-Dschinn|Al-Muzzammil|Al-Muddaththir|Al-Qiyāma|Al-Insān|Al-Mursalāt|An-Nabaʾ|An-Nāziʿāt|ʿAbasa|At-Takwīr|Al-Infiṭār|Al-Muṭaffifīn|Al-Inschiqāq|Al-Burūdsch|Aṭ-Ṭāriq|Al-Aʿlā|Al-Ghāschiya|Al-Fadschr|Al-Balad|Asch-Schams|Al-Lail|Aḍ-Ḍuḥā|Asch-Scharḥ|At-Tīn|Al-ʿAlaq|Al-Qadr|Al-Bayyina|Az-Zalzala|Al-ʿĀdiyāt|Al-Qāriʿa|At-Takāthur|Al-ʿAṣr|Al-Humaza|Al-Fīl|Quraisch|Al-Māʿūn|Al-Kauthar|Al-Kāfirūn|An-Naṣr|Al-Masad|Al-Ichlāṣ|Al-Falaq|An-Nās'.split('|');
  function sname(n) { return SN[n - 1] || ('Sure ' + n); }
  function arnum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var LES = null;
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function src(p) { return IMG[p] || p; }

  /* Regelkürzel und Regelnamen im Text in ihrer Heft-Farbe */
  var ruleRe = null, ruleOf = {};
  (function () {
    var keys = [];
    Object.keys(D.rules).forEach(function (k) {
      var r = D.rules[k]; ruleOf[esc(k)] = r.color; keys.push(esc(k));
      if (r.name && r.name.length > 4) { ruleOf[esc(r.name)] = r.color; keys.push(esc(r.name)); }
    });
    keys.sort(function (a, b) { return b.length - a.length; });
    ruleRe = new RegExp('(' + keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'g');
  })();
  function txt(s) {
    return esc(s).replace(ruleRe, function (m) { return '<b class="rk" style="--c:' + ruleOf[m] + '">' + m + '</b>'; })
      .replace(/([؀-ۿﹰ-﻿][؀-ۿﹰ-﻿\s]*[؀-ۿﹰ-﻿]|[؀-ۿ])/g, '<span class="ar">$1</span>');
  }

  /* ---------- Fortschritt (nur auf diesem Gerät) ---------- */
  var KEY = 'elifba-done';
  function getDone() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function setDone(id, v) { var d = getDone(); if (v) d[id] = 1; else delete d[id]; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }

  /* ---------- Audio ---------- */
  var audio = new Audio(), current = null, rate = +(store('elifba-rate') || 1) || 1, queue = [], onStep = null, loopPref = store('elifba-loop') === '1';
  audio.preload = 'none';
  var pl = document.getElementById('player'), plT = document.getElementById('pl-title'), plS = document.getElementById('pl-sub'),
      plBtn = document.getElementById('pl-toggle'), plSpeed = document.getElementById('pl-speed'), plLoop = document.getElementById('pl-loop');
  function mark(el, on) { if (el) el.classList.toggle('on', on); }
  function play(urls, title, subtitle, el) {
    if (current === el && !audio.paused) { audio.pause(); return; }
    mark(current, false); current = el;
    queue = urls.slice(1); onStep = null; audio.loop = loopPref && urls.length === 1; clip = null;
    audio.src = urls[0]; audio.playbackRate = rate;
    audio.play().catch(function () { plS.textContent = 'Audio konnte nicht geladen werden. Bitte Internetverbindung prüfen.'; });
    plT.textContent = title; plS.textContent = subtitle; pl.hidden = false; mark(el, true);
  }
  audio.addEventListener('play', function () { plBtn.textContent = '❚❚'; plBtn.setAttribute('aria-label', 'Pause'); mark(current, true); });
  audio.addEventListener('pause', function () { plBtn.textContent = '▶'; plBtn.setAttribute('aria-label', 'Abspielen'); mark(current, false); });
  audio.addEventListener('ended', function () {
    if (queue.length) { audio.src = queue.shift(); audio.playbackRate = rate; audio.play(); if (onStep) onStep(queue.length); return; }
    mark(current, false); if (onStep) onStep(-1);
  });
  plBtn.onclick = function () { if (audio.paused) audio.play(); else audio.pause(); };
  function showRate() { audio.playbackRate = rate; plSpeed.textContent = (rate === 1 ? '1' : rate === 0.75 ? '¾' : '½') + '×'; plSpeed.classList.toggle('on', rate !== 1); plLoop.classList.toggle('on', loopPref); }
  function setRate(r) { rate = r; store('elifba-rate', String(r)); showRate(); }
  function setLoop(v) { loopPref = v; audio.loop = v && !queue.length; store('elifba-loop', v ? '1' : '0'); showRate(); }
  plSpeed.onclick = function () { setRate(rate === 1 ? 0.75 : rate === 0.75 ? 0.5 : 1); };
  plLoop.onclick = function () { setLoop(!loopPref); };
  showRate();
  function ayahUrl(s, a) { return AYAH + pad(s, 3) + pad(a, 3) + '.mp3'; }

  /* Jede Karte hat beim Bauen geprüft bekommen, welche Aufnahme genau zu ihrem Text passt (ex.aud).
     Ohne geprüfte Zuordnung wird nichts abgespielt. */
  function playCard(ex, el) {
    var a = ex.aud; if (!a) return;
    var k = a.k.split(':'), ref = sname(+k[0]) + ' ' + a.k;
    // Nur al-Ḥuṣarī: Wörter werden genau aus seiner Surenaufnahme ausgeschnitten (Wortzeiten von quran.com).
    // Ohne Wortzeit bleibt die Karte stumm. Ganzer Vers nur bei Verskarten.
    if (a.t === 'w' && a.c) playClip(CLIP + (+k[0]) + '.mp3', a.c[0], a.c[1], ref, (a.u.length === 1 ? 'Genau dieses Wort' : 'Genau diese Wörter') + ' · Maḥmūd Khalīl al-Ḥuṣarī', el);
    else if (a.t === 'w') return;
    else play([ayahUrl(+k[0], +k[1])], ref, 'Ganzer Vers · Maḥmūd Khalīl al-Ḥuṣarī', el);
  }
  /* Ausschnitt aus einer Surenaufnahme: Start und Ende in Millisekunden */
  var clip = null;
  function playClip(url, a, b, title, sub, el) {
    if (current === el && !audio.paused) { audio.pause(); return; }
    // Start und Ende sind am Ton nachgemessen (Dezember 2026): genau diese Wörter, nichts davor und nichts danach.
    var s0 = Math.max(0, a) / 1000, s1 = b / 1000;
    play([url + '#t=' + s0.toFixed(2) + ',' + s1.toFixed(2)], title, sub, el);
    audio.loop = false; clip = { a: s0, b: s1 };
    var seek = function () { if (clip && Math.abs(audio.currentTime - clip.a) > 0.05) audio.currentTime = clip.a; };
    audio.addEventListener('loadedmetadata', seek, { once: true });
    clipWatch();
  }
  // timeupdate kommt nur alle 0,25 s. Damit kein Stück vom nächsten Wort zu hören ist, wird beim Ausschnitt alle 10 ms nachgesehen.
  var clipTimer = 0;
  function clipCheck() {
    if (!clip || audio.paused) return;
    if (audio.currentTime < clip.b - 0.012) return;
    if (loopPref) { audio.currentTime = clip.a; return; }
    audio.pause(); mark(current, false);
  }
  function clipWatch() { clearInterval(clipTimer); clipTimer = setInterval(function () { if (!clip) { clearInterval(clipTimer); return; } clipCheck(); }, 10); }
  audio.addEventListener('timeupdate', clipCheck);
  audio.addEventListener('emptied', function () { if (clip && audio.src.indexOf('#t=') < 0) clip = null; });

  /* ---------- Bausteine ---------- */
  function chips(rules) {
    if (!rules || !rules.length) return '';
    return '<div class="chips">' + rules.map(function (k) {
      var r = D.rules[k]; return '<span class="chip" style="--c:' + r.color + '"><b>' + esc(k) + '</b>' + esc(r.name) + '</span>';
    }).join('') + '</div>';
  }
  function cardFs(ex, kind) { return ex.fs >= 12 ? ex.fs : (kind === 'u' ? 19 : 24); }
  function cardHtml(ex, i, kind) {
    var key = (ex.aud && ex.aud.k) || (ex.s + ':' + ex.a), title = sname(+key.split(':')[0]) + ' ' + key, has = !!ex.aud && (ex.aud.t !== 'w' || !!ex.aud.c);
    var em = (ex.w / (cardFs(ex, kind) * 4.1667)).toFixed(2);
    return '<button class="card' + (has ? '' : ' still') + '" data-k="' + kind + '" data-i="' + i + '"' + (ex.img2 ? ' data-two="1"' : '') + (has ? ' aria-label="' + esc(title) + ' anhören"' : ' aria-label="' + esc(title) + '" disabled') + '>' +
      (has ? '<span class="play" aria-hidden="true">▶</span>' : '') +
      '<span class="cl">' + (ex.vm ? '<span class="vn" aria-hidden="true">' + arnum(key.split(':')[1]) + '</span>' : '') +
      '<img src="' + src(ex.img) + '" width="' + ex.w + '" height="' + ex.h + '" alt="' + esc(title) + '" style="width:calc(' + em + ' * var(--apx))"></span>' +
      (kind === 'u' ? '<span class="ref">' + esc(title) + '</span>' : '') + '</button>';
  }
  /* Lange Verse: in einer Reihe, wenn der Platz reicht, sonst die Fassung in zwei Zeilen. Das Verszeichen bleibt immer am Versende. */
  function fitCards() {
    if (!LES) return;
    var apx = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--apx')) || 28;
    [].forEach.call(app.querySelectorAll('.card[data-two]'), function (el) {
      var cl = el.querySelector('.cl'); if (!cl || !cl.clientWidth) return;
      var kind = el.dataset.k, ex = (kind === 'u' ? LES.practice : LES.examples)[+el.dataset.i], im = el.querySelector('img'), vn = el.querySelector('.vn');
      var unit = cardFs(ex, kind) * 4.1667, avail = cl.clientWidth - (vn ? vn.offsetWidth + 12 : 0);
      var st = ex.w / unit * apx <= avail + 1 ? '1' : '2';
      if (el.dataset.st === st) return; el.dataset.st = st;
      var one = st === '1', w = one ? ex.w : ex.w2, h = one ? ex.h : ex.h2;
      im.src = src(one ? ex.img : ex.img2); im.width = w; im.height = h; im.style.width = 'calc(' + (w / unit).toFixed(2) + ' * var(--apx))';
      el.classList.toggle('two', !one);
      if (vn) vn.style.marginBottom = one ? '' : 'calc(' + Math.max(0, ex.h2 / Math.max(2, Math.round(ex.h2 / ex.h)) / unit / 2 - 0.5).toFixed(2) + ' * var(--apx))';
    });
  }
  window.addEventListener('resize', fitCards);
  function bindCards(L) {
    app.querySelectorAll('.card[data-k]').forEach(function (el) {
      el.onclick = function () { playCard((el.dataset.k === 'u' ? L.practice : L.examples)[+el.dataset.i], el); };
    });
  }

  /* ---------- Buchstaben und Makhārij (Lektion 1) ---------- */
  var LETTER_MP3 = {'ا':'001-alif','ب':'ba','ت':'003-taa','ث':'004-tha','ج':'005-jeem','ح':'006-haa','خ':'007-khaa','د':'008-dal','ذ':'009-dhal','ر':'010-raa','ز':'011-jaa','س':'012-seen','ش':'013-sheen','ص':'014-saad','ض':'015-dhaad','ط':'016-toa','ظ':'017-dhaa','ع':'018-ain','غ':'019-ghain','ف':'020-faa','ق':'021-qaaf','ك':'022-kaaf','ل':'023-laam','م':'024-meem','ن':'025-noon','و':'026-waw','ه':'027-ha','ء':'028-hamza','ي':'029-yaa'};
  var REGION_LETTERS = { hohlraum: 'ا و ي', kehle: 'ء ه ع ح غ خ', zunge: 'ق ك ج ش ي ض ل ن ر ط د ت ظ ذ ث ص ز س', lippen: 'ف ب م و', nase: 'ن م' };
  var REGION_ORDER = ['kehle', 'zunge', 'lippen', 'nase', 'hohlraum'];
  function letterInfo(ch) { for (var i = 0; i < D.letters.length; i++) if (D.letters[i][0] === ch) return D.letters[i]; return null; }
  function tilesFor(L, ch) {
    var out = [];
    (L.sections || []).forEach(function (s) { s.parts.forEach(function (p) { (p.tiles || []).forEach(function (t) { if (t.letters.indexOf(ch) > -1) out.push(t); }); }); });
    return out;
  }
  function headImage(L) {
    var best = null;
    (L.sections || []).forEach(function (s) { if (s.page === 14) s.parts.forEach(function (p) { if (p.img && (!best || p.h > best.h)) best = p; }); });
    return best;
  }
  function lettersBlock(L) {
    var head = headImage(L);
    var heavy = D.heavy.split(' ');
    var grid = D.letters.map(function (l) {
      return '<button class="letter' + (heavy.indexOf(l[0]) > -1 ? ' heavy' : '') + '" data-ch="' + l[0] + '" style="--c:' + D.areas[l[3]].color + '">' +
        '<span class="ar">' + l[0] + '</span><span class="nm">' + esc(l[1]) + '</span></button>';
    }).join('');
    var legend = REGION_ORDER.map(function (k) { var a = D.areas[k]; return '<button class="mleg" data-area="' + k + '" style="--c:' + a.color + '"><i></i>' + esc(a.name.replace('Mund- und Rachenraum', 'Hohlraum')) + '</button>'; }).join('');
    return '<section id="buchstaben"><h2>Woher kommen die Buchstaben?</h2>' +
      '<p class="hint">Tipp auf einen Buchstaben oder auf eine Stelle im Bild. Die Stelle leuchtet auf, und du hörst den Buchstaben.</p>' +
      '<div class="mstick">' + (head ? makHead(head) : '') + '<div class="mlegs">' + legend + '</div><div class="ldetail" id="ldetail" hidden></div></div>' +
      '<div class="letters">' + grid + '</div>' +
      '<p class="hint">Fett: die dicken Buchstaben (خ ص ض غ ط ق ظ). Aufnahmen der Buchstaben: IslamCan.com.</p></section>';
  }
  /* Austrittsorte im Heftbild (Koordinaten im Originalbild 1100×1273): Punkt, Beschriftungsfeld, Buchstaben */
  var MAK = {
    nase: { p: [517, 607], r: [895, 465, 205, 55], ch: 'ن م', a: 'nase' },
    d: { p: [456, 702], r: [895, 540, 205, 45], ch: 'ض', a: 'zunge' },
    jsy: { p: [499, 699], r: [895, 605, 205, 50], ch: 'ج ش ي', a: 'zunge' },
    k: { p: [570, 699], r: [895, 675, 205, 45], ch: 'ك', a: 'zunge' },
    q: { p: [620, 716], r: [895, 740, 205, 50], ch: 'ق', a: 'zunge' },
    gh: { p: [698, 743], r: [895, 815, 205, 40], ch: 'غ خ', a: 'kehle' },
    ah: { p: [713, 861], r: [895, 880, 205, 45], ch: 'ع ح', a: 'kehle' },
    hz: { p: [662, 1015], r: [895, 1010, 205, 45], ch: 'ء ه', a: 'kehle' },
    mad: { p: [598, 733], r: [895, 1075, 205, 50], ch: 'ا و ي', a: 'hohlraum', path: 'M385 737 Q490 722 590 730 T680 770 Q695 840 690 915 T675 985' },
    l: { p: [415, 694], r: [0, 475, 300, 65], ch: 'ل', a: 'zunge' },
    r: { p: [399, 694], r: [0, 550, 300, 50], ch: 'ر', a: 'zunge' },
    n: { p: [384, 694], r: [0, 615, 300, 50], ch: 'ن', a: 'zunge' },
    td: { p: [369, 698], r: [0, 680, 300, 45], ch: 'ت ط د', a: 'zunge' },
    tz: { p: [357, 744], r: [0, 740, 300, 55], ch: 'ث ذ ظ', a: 'zunge' },
    zs: { p: [368, 759], r: [0, 810, 300, 50], ch: 'ز س ص', a: 'zunge' },
    f: { p: [342, 749], r: [0, 875, 300, 50], ch: 'ف', a: 'lippen' },
    bmw: { p: [319, 753], r: [0, 940, 300, 50], ch: 'ب م و', a: 'lippen' }
  };
  function makKey(ch) { var o = null; for (var k in MAK) if (k !== 'nase' && k !== 'mad' && MAK[k].ch.split(' ').indexOf(ch) > -1) o = o || k; return o || (ch === 'ا' ? 'mad' : null); }
  function makHead(head) {
    var g = Object.keys(MAK).map(function (k) {
      var m = MAK[k], c = D.areas[m.a].color;
      return '<g class="mk-s" data-mk="' + k + '" style="--c:' + c + '">' + (m.path ? '<path class="mglow" d="' + m.path + '"/>' : '') +
        '<circle class="mglow" cx="' + m.p[0] + '" cy="' + m.p[1] + '" r="30"/><circle class="mring" cx="' + m.p[0] + '" cy="' + m.p[1] + '" r="15"/>' +
        '<rect class="mlab" x="' + m.r[0] + '" y="' + m.r[1] + '" width="' + m.r[2] + '" height="' + m.r[3] + '" rx="10"/>' +
        '<circle class="mhit" cx="' + m.p[0] + '" cy="' + m.p[1] + '" r="22"/></g>';
    }).join('');
    return '<div class="mhead"><svg viewBox="0 395 1100 830" role="img" aria-label="Kopf im Schnitt mit den Austrittsorten"><image href="' + src(head.img) + '" x="0" y="0" width="1100" height="1273"/>' + g + '</svg></div>';
  }
  function makGlow(keys) {
    app.querySelectorAll('.mk-s').forEach(function (g) { g.classList.toggle('on', keys.indexOf(g.dataset.mk) > -1); });
  }
  function showLetter(L, ch, el) {
    var l = letterInfo(ch), det = document.getElementById('ldetail');
    if (!l) return;
    var a = D.areas[l[3]], k = makKey(ch);
    makGlow(k ? [k] : []);
    det.hidden = false;
    det.style.setProperty('--c', a.color);
    det.innerHTML = '<span class="ar big">' + ch + '</span><div><b>' + esc(l[1]) + '</b> <span class="tag" style="--c:' + a.color + '">' + esc(a.name) + '</span><p>' + txt(l[2]) + '</p></div>';
    var f = LETTER_MP3[ch];
    if (f) play([LETTER + f + '.mp3'], l[1], 'Aufnahme: IslamCan.com', el);
  }
  function bindLetters(L) {
    function sel(ch) { app.querySelectorAll('.letter').forEach(function (x) { x.classList.toggle('sel', x.dataset.ch === ch); }); }
    app.querySelectorAll('.letter[data-ch]').forEach(function (el) {
      el.onclick = function () { sel(el.dataset.ch); showLetter(L, el.dataset.ch, el); };
    });
    app.querySelectorAll('.mk-s').forEach(function (g) {
      g.addEventListener('click', function () {
        var m = MAK[g.dataset.mk], chs = m.ch.split(' '), det = document.getElementById('ldetail');
        makGlow([g.dataset.mk]);
        app.querySelectorAll('.letter').forEach(function (x) { x.classList.toggle('sel', chs.indexOf(x.dataset.ch) > -1); });
        var a = D.areas[m.a];
        det.hidden = false; det.style.setProperty('--c', a.color);
        det.innerHTML = '<div class="mlist">' + chs.map(function (c) { return '<button class="rlet" data-c="' + c + '" style="color:' + a.color + '">' + c + '</button>'; }).join('') + '</div><div><span class="tag" style="--c:' + a.color + '">' + esc(a.name) + '</span><p>Tipp auf einen Buchstaben zum Anhören.</p></div>';
        det.querySelectorAll('.rlet').forEach(function (b) { b.onclick = function () { showLetter(L, b.dataset.c, b); sel(b.dataset.c); }; });
        if (chs.length === 1 || g.dataset.mk === 'mad') { var c0 = g.dataset.mk === 'mad' ? 'ا' : chs[0]; var f = LETTER_MP3[c0]; if (f) play([LETTER + f + '.mp3'], letterInfo(c0)[1], 'Aufnahme: IslamCan.com', null); }
      });
    });
    app.querySelectorAll('.mleg').forEach(function (b) {
      b.onclick = function () {
        var keys = Object.keys(MAK).filter(function (k) { return MAK[k].a === b.dataset.area; });
        makGlow(keys); var a = D.areas[b.dataset.area], det = document.getElementById('ldetail');
        det.hidden = false; det.style.setProperty('--c', a.color);
        det.innerHTML = '<div><b>' + esc(a.name) + '</b> <span class="ar">' + a.ar + '</span><p>' + txt(a.text) + '</p></div>';
        app.querySelectorAll('.letter').forEach(function (x) { x.classList.toggle('sel', D.letters.some(function (l) { return l[0] === x.dataset.ch && l[3] === b.dataset.area; })); });
      };
    });
  }
  var SURAH_AR = { 105: 'سُورَةُ الْفِيلِ', 106: 'سُورَةُ قُرَيْشٍ', 107: 'سُورَةُ الْمَاعُونِ', 108: 'سُورَةُ الْكَوْثَرِ', 109: 'سُورَةُ الْكَافِرُونَ',
    110: 'سُورَةُ النَّصْرِ', 111: 'سُورَةُ الْمَسَدِ', 112: 'سُورَةُ الْإِخْلَاصِ', 113: 'سُورَةُ الْفَلَقِ', 114: 'سُورَةُ النَّاسِ' };
  function surahBlock() {
    return '<section id="suren"><h2>Die letzten zehn Suren · anhören</h2><p class="hint">Tipp auf eine Sure, dann hörst du sie ganz (al-Ḥuṣarī). Den Text findest du weiter unten bei den Heftseiten.</p><div class="surahs">' +
      D.surahs.map(function (s, i) {
        return '<button class="surah" data-i="' + i + '"><span class="n">' + s[0] + '</span><span class="sn"><b>' + esc(s[1]) + '</b><small>Heft S. ' + s[2] + '</small></span><span class="play" aria-hidden="true">▶</span></button>';
      }).join('') + '</div></section>';
  }
  function mushafPart(img) {
    var found = null;
    (D.lessons || []).forEach(function (L) { (L.sections || []).forEach(function (s) { s.parts.forEach(function (p) { if (p.img === img) found = p; }); }); });
    return found;
  }
  function bindMushaf() {
    app.querySelectorAll('.surah-play[data-m]').forEach(function (el) {
      el.onclick = function () {
        var p = mushafPart(el.dataset.m), urls = [];
        if (p.ganz) urls = [SURAH + pad(p.mushaf, 3) + '.mp3'];
        else for (var v = p.von; v <= p.bis; v++) urls.push(ayahUrl(p.mushaf, v));
        play(urls, sname(p.mushaf) + (p.ganz ? '' : ' ' + p.mushaf + ':' + p.von + '–' + p.bis), (p.ganz ? 'Ganze Sure' : 'Vers für Vers') + ' · Maḥmūd Khalīl al-Ḥuṣarī', el);
      };
    });
    app.querySelectorAll('.vmark').forEach(function (el) {
      el.onclick = function () { var p = mushafPart(el.dataset.m), v = +el.dataset.v; play([ayahUrl(p.mushaf, v)], sname(p.mushaf) + ' ' + p.mushaf + ':' + v, 'Ganzer Vers · Maḥmūd Khalīl al-Ḥuṣarī', el); };
    });
  }
  function bindSurahs() {
    bindMushaf();
    app.querySelectorAll('.surah, .surah-play:not([data-m])').forEach(function (el) {
      el.onclick = function () { var s = D.surahs[+el.dataset.i]; play([SURAH + pad(s[0], 3) + '.mp3'], 'Sure ' + s[1], 'Ganze Sure · Maḥmūd Khalīl al-Ḥuṣarī', el); };
    });
  }

  /* ---------- Hörstellen ohne Karte im Heft (Sakta, Imāla …) ---------- */
  function versesBlock(L) {
    if (!L.audio_verses || !L.audio_verses.length) return '';
    return '<section id="hoeren"><h2>Hören · die Stellen im Qur’ān</h2><div class="verses">' + L.audio_verses.map(function (v, i) {
      return '<button class="verse" data-i="' + i + '"><span class="play" aria-hidden="true">▶</span><span class="vt quran">' + esc(v.text) + ' ﴿' + v.k.split(':')[1].replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) + '﴾</span><small>' + esc(sname(+v.k.split(':')[0])) + ' ' + v.k + '</small></button>';
    }).join('') + '</div></section>';
  }
  function bindVerses(L) {
    app.querySelectorAll('.verse[data-i]').forEach(function (el) {
      el.onclick = function () { var v = L.audio_verses[+el.dataset.i], p = v.k.split(':'); play([ayahUrl(+p[0], +p[1])], sname(+p[0]) + ' ' + v.k, 'Ganzer Vers · Maḥmūd Khalīl al-Ḥuṣarī', el); };
    });
  }

  /* ---------- Markier-Aufgaben: Farbe wählen, Buchstaben antippen, korrigieren ----------
     Text: Tanzil Uthmani. Lösung: Tajwīd-Stellen aus cpfair/quran-tajweed (CC BY 4.0), beim Bauen gegen die Zählung im Heft geprüft. */
  var MK_RULES = { 'M.T.': ['madd_2'], 'M.Mut.': ['madd_muttasil'], 'M.Mun.': ['madd_munfasil'], 'M.Lazım': ['madd_6'], 'İ.M.Günne': ['idghaam_ghunnah'], 'İ.B.Günne': ['idghaam_no_ghunnah'],
    'İklab': ['iqlab'], 'İhfa': ['ikhfa'], 'Dudak İ.': ['ikhfa_shafawi'], 'İ.Misl.': ['idghaam_shafawi'], 'İ.Mütec.': ['idghaam_mutajanisayn'], 'İ.Mütek.': ['idghaam_mutaqaribayn'], 'Kalkale': ['qalqalah'] };
  var MK_COMB = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿ]/;
  var MK_BAS = '\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064e\u0647\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0650\u064a\u0645\u0650 ';
  function mkFor(L, page) { return (D.mark || []).filter(function (e) { return e.l === L.id && e.page === page; })[0] || null; }
  function mkGroups(L) {
    var known = {}, groups = [], byColor = {};
    D.lessons.forEach(function (X) { if (X.id <= L.id) (X.rules || []).forEach(function (k) { known[k] = 1; }); });
    Object.keys(known).forEach(function (k) {
      var r = D.rules[k]; if (!r || !MK_RULES[k]) return;
      var g = byColor[r.color]; if (!g) { g = byColor[r.color] = { color: r.color, keys: [], rules: [] }; groups.push(g); }
      g.keys.push(k); g.rules = g.rules.concat(MK_RULES[k]);
    });
    var unchecked = Object.keys(known).filter(function (k) { return D.rules[k] && !MK_RULES[k]; });
    return { groups: groups, unchecked: unchecked };
  }
  function mkUnits(t) {
    var u = [];
    for (var i = 0; i < t.length; i++) {
      var ch = t[i];
      if (MK_COMB.test(ch) && u.length && u[u.length - 1].sp === false) { u[u.length - 1].t += ch; u[u.length - 1].b = i + 1; continue; }
      u.push({ t: ch, a: i, b: i + 1, sp: ch === ' ' });
    }
    return u;
  }
  function mkHtml(E, L, sec) {
    var G = mkGroups(L);
    var h = '<div class="mk" data-mk="' + E.l + '-' + E.page + '"><div class="mk-h"><b>Selbst markieren</b><span>' + esc(sname(E.s)) + ' ' + E.s + ':' + E.a + (E.b > E.a ? '–' + E.b : '') + '</span></div>' +
      '<p class="hint">1. Farbe antippen. 2. Buchstaben antippen, die zu dieser Regel gehören (nochmal tippen nimmt die Farbe weg). 3. „Korrigieren“.</p>' +
      '<div class="mk-leg">' + G.groups.map(function (g, i) { return '<button class="mk-c" data-g="' + i + '" style="--c:' + g.color + '"><i></i>' + g.keys.map(esc).join(' · ') + '</button>'; }).join('') +
      '<button class="mk-c mk-er" data-g="-1"><i></i>Radierer</button></div>' +
      (G.unchecked.length ? '<p class="mk-note">' + G.unchecked.map(function (k) { return esc(D.rules[k].name); }).join(', ') + ': kannst du hier nicht markieren, die prüft die App nicht.</p>' : '') +
      '<div class="mk-t quran" dir="rtl">' + E.v.map(function (v, vi) {
        var bas = (v[0] === 1 && E.s !== 1 && v[1].indexOf(MK_BAS) === 0) ? MK_BAS.length : 0, inB = false;
        return mkUnits(v[1]).map(function (u, ui) {
          var o = '';
          if (bas && ui === 0) { o = '<span class="mk-bas">'; inB = true; }
          if (inB && u.a >= bas) { o += '</span>'; inB = false; }
          return o + (u.sp ? ' ' : '<span class="u" data-v="' + vi + '" data-u="' + ui + '">' + u.t + '</span>');
        }).join('') + (inB ? '</span>' : '') + ' <span class="mk-n">﴿' + arnum(v[0]) + '﴾</span> ';
      }).join('') + '</div>' +
      '<div class="mk-b"><button class="mk-go">Korrigieren</button><button class="mk-sol" hidden>Lösung zeigen</button><button class="mk-clr">Alles löschen</button></div><div class="mk-res" aria-live="polite"></div></div>';
    return h;
  }
  function mkBind(L) {
    [].forEach.call(app.querySelectorAll('.mk'), function (box) {
      var id = box.dataset.mk.split('-'), sec = null, E = (D.mark || []).filter(function (e) { return e.l === +id[0] && e.page === +id[1]; })[0];
      if (!E) return;
      var G = mkGroups(L).groups, cur = 0, key = 'elifba-mk-' + box.dataset.mk, marks = {};
      try { marks = JSON.parse(store(key) || '{}') || {}; } catch (e) { marks = {}; }
      var U = E.v.map(function (v) { return mkUnits(v[1]); });
      function paint() {
        [].forEach.call(box.querySelectorAll('.u'), function (s) {
          var g = marks[s.dataset.v + ':' + s.dataset.u];
          if (g !== undefined && G[g]) { s.style.setProperty('--c', G[g].color); s.classList.add('on'); } else { s.classList.remove('on'); s.style.removeProperty('--c'); }
        });
        [].forEach.call(box.querySelectorAll('.mk-c'), function (b) { b.classList.toggle('sel', +b.dataset.g === cur); });
      }
      function clearCheck() { [].forEach.call(box.querySelectorAll('.u.bad, .u.miss'), function (s) { s.classList.remove('bad', 'miss'); }); box.querySelector('.mk-res').textContent = ''; box.querySelector('.mk-sol').hidden = true; }
      // Lösung: welche Buchstaben gehören zu welcher Gruppe (Madd: auch der Buchstabe davor zählt)
      function sol() {
        var occ = [];
        E.v.forEach(function (v, vi) {
          v[2].forEach(function (an) {
            var gi = -1; G.forEach(function (g, i) { if (g.rules.indexOf(an[2]) > -1) gi = i; }); if (gi < 0) return;
            var us = []; U[vi].forEach(function (u, ui) { if (!u.sp && u.a < an[1] && u.b > an[0]) us.push(ui); });
            if (/^madd/.test(an[2]) && us.length) { var p = us[0] - 1; if (p >= 0 && !U[vi][p].sp) us.unshift(p); }
            // Toleranz: ein Buchstabe daneben im selben Wort zählt auch (verbundene Schrift ist schwer genau zu treffen)
            var near = us.slice(); if (us.length) { var lo = us[0] - 1, hi = us[us.length - 1] + 1; if (lo >= 0 && !U[vi][lo].sp) near.push(lo); if (hi < U[vi].length && !U[vi][hi].sp) near.push(hi); }
            occ.push({ g: gi, v: vi, us: us, near: near });
          });
        });
        return occ;
      }
      box.onclick = function (ev) {
        var c = ev.target.closest('.mk-c'); if (c) { cur = +c.dataset.g; paint(); return; }
        var s = ev.target.closest('.u');
        if (s) {
          var k = s.dataset.v + ':' + s.dataset.u;
          if (cur < 0 || marks[k] === cur) delete marks[k]; else marks[k] = cur;
          store(key, JSON.stringify(marks)); clearCheck(); paint(); return;
        }
        if (ev.target.closest('.mk-clr')) { marks = {}; store(key, '{}'); clearCheck(); paint(); return; }
        if (ev.target.closest('.mk-go')) {
          clearCheck();
          var occ = sol(), ok = {}, wrong = 0;
          occ.forEach(function (o) { o.near.forEach(function (ui) { ok[o.v + ':' + ui + ':' + o.g] = 1; }); });
          Object.keys(marks).forEach(function (k) {
            if (!ok[k + ':' + marks[k]]) { wrong++; var p = k.split(':'), el = box.querySelector('.u[data-v="' + p[0] + '"][data-u="' + p[1] + '"]'); if (el) el.classList.add('bad'); }
          });
          var used = {}; Object.keys(marks).forEach(function (k) { used[marks[k]] = 1; });
          var own = {}; (L.rules || []).forEach(function (k) { G.forEach(function (g, i) { if (g.keys.indexOf(k) > -1) own[i] = 1; }); });
          var lines = [];
          G.forEach(function (g, i) {
            if (!used[i] && !own[i]) return;
            var all = occ.filter(function (o) { return o.g === i; }), found = all.filter(function (o) { return o.near.some(function (ui) { return marks[o.v + ':' + ui] === i; }); });
            found.forEach(function (o) { o.found = true; });
            lines.push(g.keys.join(' · ') + ': ' + found.length + ' von ' + all.length + ' gefunden');
          });
          occ = occ.filter(function (o) { return used[o.g] || own[o.g]; });
          var r = box.querySelector('.mk-res');
          r.innerHTML = (wrong ? '<b class="bad">' + wrong + (wrong === 1 ? ' Buchstabe ist' : ' Buchstaben sind') + ' falsch markiert (rot umkreist).</b>' : (Object.keys(marks).length ? '<b class="good">Keine falsche Markierung.</b>' : '')) +
            lines.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
          box.querySelector('.mk-sol').hidden = !occ.some(function (o) { return !o.found; });
          var sb = box.querySelector('.mk-sol'); sb.onclick = function (e2) { e2.stopPropagation(); occ.forEach(function (o) { if (!o.found) o.us.forEach(function (ui) { var el = box.querySelector('.u[data-v="' + o.v + '"][data-u="' + ui + '"]'); if (el) { el.classList.add('miss'); el.style.setProperty('--m', G[o.g].color); } }); }); };
        }
      };
      paint();
    });
  }

  /* Kleine Zwischenüberschriften, die im Heft als Bild ausgeschnitten wurden: als Text */
  var SUBHEAD = { 'img/x13-005.webp': 'Vor ن', 'img/x13-006.webp': 'Vor م', 'img/x13-007.webp': 'Vor و',
    'img/x22-005.webp': 'Gruppe ث ذ ظ', 'img/x22-006.webp': 'Gruppe م ب', 'img/x23-005.webp': 'Gruppe ق ك',
    'img/x19-005.webp': 'Al-Muṭaffifīn 83:3', 'img/x24-003.webp': 'Al-Inschiqāq 84:14–84:15',
    'img/x10-010.webp': 'تَمْرِينٌ', 'img/x10-016.webp': 'تَمْرِينٌ', 'img/x19-012.webp': 'تَمْرِينٌ', 'img/x20-012.webp': 'تَمْرِينٌ', 'img/x20-001.webp': 'اَلْمِيمُ السَّاكِنَةُ' };
  /* ---------- Das Heft, Abschnitt für Abschnitt ---------- */
  function shortTitle(t, L, mk) {
    var seg = t.split(' · ');
    if (mk) return 'Selbst markieren';
    if (/Finde/.test(t)) return 'Finde die Regel im Vers';
    if (seg[0] === 'Zusatzübung') return seg[1] || 'Zusatzübung';
    if (/^Tamrīn/.test(seg[0])) return seg.slice(0, 2).join(' · ');
    if (seg[0] === 'Aufgabe') return seg[1] || 'Aufgabe';
    var o = t;
    L.title.split(' · ').forEach(function (x) { if (x.length > 3) o = o.split(x).join(''); });
    o = o.replace(/(\s*·\s*)+/g, ' · ').replace(/^\s*·\s*|\s*·\s*$/g, '').trim();
    return o || 'Beispiele anhören';
  }
  /* Aus dem Heft kommt nur, was man antippen und anhören oder selbst üben kann. Reine Heftbilder bleiben im Heft,
     doppelte Karten erscheinen nur einmal, Wiederholungsseiten entfallen. Alte Sprungmarken (QR-Codes) bleiben erhalten. */
  var LOOSE = [], DROPPED = 0;
  function sectionsHtml(L) {
    LOOSE = []; DROPPED = 0;
    if (!L.sections || !L.sections.length) return '';
    var seenCard = {}, pending = [], out = [];
    function cardKey(e) { return e.aud ? e.aud.k + '|' + (e.aud.x || e.aud.t) : 'i' + e.img; }
    L.sections.forEach(function (s, i) {
      var id = s.anchor || 'abschnitt-' + (i + 1), auf = s.kind === 'aufgabe', MK = auf ? mkFor(L, s.page) : null;
      var pages = {}; pages[s.page] = 1; s.parts.forEach(function (p) { if (p.page) pages[p.page] = 1; });
      var marks = [id].concat(Object.keys(pages).map(function (pg) { return 's-' + pg; }));
      // Wiederholungen entfallen; in der Einleitung gibt es noch keine Leseübungen (man kennt die Regeln ja noch nicht)
      if (/Wiederholung/.test(s.title) || L.id === 0 || (L.special === 'letters' && s.page === 14)) { pending = pending.concat(marks); return; }
      var body = [], live = !!MK;
      s.parts.forEach(function (p, pi) {
        if (p._in) return;
        if (p.img && ('mushaf' in p)) {
          live = true;
          var head = '';
          if (p.mushaf) {
            var nm = SURAH_AR[p.mushaf] || ('سُورَةُ ' + p.sname);
            head = '<div class="mh"><span class="quran">' + esc(nm) + '</span><span class="mref">' + esc(sname(p.mushaf)) + ' · ' + (p.ganz ? 'Sure ' + p.mushaf : p.mushaf + ':' + p.von + (p.bis > p.von ? '–' + p.bis : '')) + '</span>' +
              '<button class="surah-play" data-m="' + p.img + '"><span class="play" aria-hidden="true">▶</span> ' + (p.ganz ? 'ganze Sure anhören' : 'Abschnitt anhören') + '</button></div>';
          }
          var hot = (p.marks || []).map(function (m, k) {
            return '<button class="vmark" data-m="' + p.img + '" data-v="' + (p.von + k) + '" style="left:' + (m[0] * 100) + '%;top:' + (m[1] * 100) + '%;width:' + (m[2] * 360) + '%" aria-label="Vers ' + (p.von + k) + ' anhören"></button>';
          }).join('');
          if (MK) { if (head) body.push('<div class="mushafw mkplay">' + head + '</div>'); return; }
          body.push('<div class="mushafw">' + head + '<div class="mimg"><img alt="Sure" width="' + p.w + '" height="' + p.h + '" src="' + src(p.img) + '">' + hot + '</div>' +
            (p.marks ? '<p class="mtip">Tipp auf ein Verszeichen, dann hörst du genau diesen Vers.</p>' : '') + '</div>');
          return;
        }
        if (p.img && p.plain) {
          if (p.box) return;
          var tx = p.plain.filter(function (x) { return x.replace(/\s/g, '') !== s.title.replace(/\s/g, ''); });
          if (tx.length) body.push('<div class="ptext">' + tx.map(function (x) { return '<p>' + txt(x) + '</p>'; }).join('') + '</div>');
          return;
        }
        if (p.img && SUBHEAD[p.img]) { body.push({ sub: '<p class="subh">' + txt(SUBHEAD[p.img]) + '</p>' }); return; }
        // Grundübungen aus dem Heft (Silben, Wörter, Formen) bleiben drin, nur ohne Zoom
        if (p.tiles) { live = true; body.push('<div class="tiles">' + p.tiles.map(function (t) { return '<div class="pg tile"><img alt="' + esc(t.letters) + '" width="' + t.w + '" height="' + t.h + '" src="' + src(t.img) + '"></div>'; }).join('') + '</div>'); return; }
        if (p.img) { live = true; body.push('<div class="pg"' + (p.w < 1100 ? ' style="width:' + (100 * p.w / 1100).toFixed(1) + '%"' : '') + '><img alt="Heft Seite ' + p.page + '" width="' + p.w + '" height="' + p.h + '" src="' + src(p.img) + '"></div>'); return; }
        var list = p.kind === 'u' ? L.practice : L.examples;
        var cs = p.cards.filter(function (ci) { var k = cardKey(list[ci]); if (seenCard[k]) return false; seenCard[k] = 1; return true; });
        if (!cs.length) return;
        live = true;
        body.push('<div class="' + (p.kind === 'u' ? 'rows' : 'cards') + '">' + cs.map(function (ci) { return cardHtml(list[ci], ci, p.kind); }).join('') + '</div>');
      });
      if (!live) { pending = pending.concat(marks); return; }
      // Zwischenüberschrift nur, wenn danach wirklich Karten kommen
      var html = body.map(function (b, k) { if (typeof b === 'string') return b; var nx = body[k + 1]; return nx && typeof nx === 'string' && /class="(rows|cards)"/.test(nx) ? b.sub : ''; }).join('');
      if (!out.length) { LOOSE = pending; pending = []; }
      var anchors = pending.concat(marks.slice(1)).map(function (a) { return '<span class="anc" id="' + a + '"></span>'; }).join('');
      pending = [];
      out.push('<article class="hs ' + (auf ? 'auf' : 'erk') + '" id="' + id + '">' + anchors + '<header><span class="tag">' + (auf ? 'Üben' : 'Anhören') + '</span><small>Heft S. ' + s.page + '</small></header><h3>' + esc(shortTitle(s.title, L, MK)) + '</h3>' +
        (TTS.ok ? '<button class="say ssay" data-sec="' + i + '">🔊 ' + (auf ? 'Aufgabe anhören' : 'Erklärung anhören') + '</button>' : '') +
        (MK ? mkHtml(MK, L, s) : '') + html + '</article>');
    });
    LOOSE = LOOSE.concat(pending);
    out = out.concat(diyHtml().filter(Boolean));
    if (!out.length) return '';
    return '<section id="heft">' + out.join('') + '</section>';
  }

  /* ---------- Aus dem Diyanet-Elifba (Tecvidli Elifba, Deutsch 1): Erklärung + Übungskacheln wie im Buch ----------
     Kachel antippen: steht das Wort genau so im Qur'ān, spielt der passende Ausschnitt aus al-Ḥuṣarīs Kapitelaufnahme;
     einzelne Buchstaben: IslamCan; sonst (Silben) still, die Kachel wird nur als gelesen markiert. */
  function diySay(S) { var o = ['Aus dem Diyanet-Elifba. ' + S.t + '.'].concat(S.x); S.g.forEach(function (g) { if (g.h) o.push(g.h + '.'); if (g.d) o.push(g.d); }); return o; }
  function diyHtml() {
    var DY = window.ELIFBA_DIY; if (!DY) return [];
    return DY.map(function (S, si) {
      if (!S.g.length) return '';
      return '<article class="hs auf diy" id="diyanet-' + (si + 1) + '"><header><span class="tag">Diyanet-Elifba</span><small>Tecvidli Elifba</small></header><h3>' + esc(S.t) + '</h3>' +
        (TTS.ok ? '<button class="say ssay" data-diy="' + si + '">🔊 Erklärung anhören</button>' : '') +
        S.x.map(function (x) { return '<p>' + txt(x) + '</p>'; }).join('') +
        S.g.map(function (g, gi) {
          return (g.h ? '<h4 class="dgh">' + esc(g.h) + '</h4>' : '') + (g.d ? '<p class="dgd">' + txt(g.d) + '</p>' : '') +
            '<div class="dgrid">' + g.i.map(function (e, ii) {
              return '<button class="dt' + (e.l ? ' let' : '') + '" data-s="' + si + '" data-g="' + gi + '" data-i="' + ii + '" aria-label="' + esc(e.t) + ' anhören">' +
                '<span class="dtx ar">' + esc(e.t) + '</span><span class="dpl" aria-hidden="true">▶</span></button>';
            }).join('') + '</div>';
        }).join('') + '<p class="dsrc">Übungen: Tecvidli Elifba, Präsidium für Religionsangelegenheiten (Diyanet), Ankara 2025.</p></article>';
    });
  }
  /* Kacheln ordentlich verteilen: jedes Beispiel bleibt in EINER Zeile, langes Beispiel bekommt 2, 3 oder alle Spalten,
     jede Reihe wird ganz gefüllt (Restplatz auf die Kacheln der Reihe verteilt), alle Kacheln gleich hoch */
  function packGrid(g) {
    var W = g.clientWidth; if (!W) return;
    var N = W < 560 ? 4 : W < 820 ? 6 : 8, gap = 8, cw = (W - gap * (N - 1)) / N, pad = 30;
    g.style.gridTemplateColumns = 'repeat(' + N + ', minmax(0, 1fr))';
    var ts = [].slice.call(g.children);
    ts.forEach(function (t) { t.style.gridColumn = 'span ' + N; var x = t.querySelector('.dtx'); if (x) x.style.fontSize = ''; });
    var tw = [], need = ts.map(function (t, i) {
      var x = t.querySelector('.dtx'), w = (x ? x.getBoundingClientRect().width : 0) + pad, sp = 1; tw[i] = w;
      while (sp < N && sp * cw + (sp - 1) * gap < w) sp++;
      if (x && W < w) x.style.fontSize = Math.floor(parseFloat(getComputedStyle(x).fontSize) * (W - pad) / (w - pad)) + 'px';
      return sp;
    });
    var row = [], used = 0;
    function flush() {
      // Restspalten bekommt jeweils die Kachel, deren Text am engsten sitzt
      for (var left = N - used; left > 0 && row.length; left--) {
        var b = row[0]; row.forEach(function (j) { if (tw[j] / need[j] > tw[b] / need[b]) b = j; }); need[b]++;
      }
      row = []; used = 0;
    }
    // Reihen füllen: passt die nächste Kachel nicht mehr, rückt eine der nächsten passenden nach (Reihenfolge bleibt fast gleich)
    var rest = need.map(function (_, i) { return i; }), ord = 0;
    while (rest.length) {
      for (var j = 0; j < rest.length && j < 8 && used < N; j++) {
        var i = rest[j]; if (used + need[i] > N) continue;
        row.push(i); used += need[i]; ts[i].style.order = ord++; rest.splice(j, 1); j--;
      }
      if (!row.length) { var i0 = rest.shift(); row.push(i0); used = need[i0]; ts[i0].style.order = ord++; }
      flush();
    }
    ts.forEach(function (t, i) { t.style.gridColumn = 'span ' + need[i]; });
  }
  var packRO = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { packGrid(e.target); }); }) : null;
  function bindDiy() {
    var DY = window.ELIFBA_DIY; if (!DY) return;
    app.querySelectorAll('.dgrid').forEach(function (g) {
      if (packRO) packRO.observe(g); else packGrid(g);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { packGrid(g); });
    });
    app.querySelectorAll('.say[data-diy]').forEach(function (el) { el.onclick = function () { say(diySay(DY[+el.dataset.diy]), el); }; });
    app.querySelectorAll('.dt').forEach(function (el) {
      el.onclick = function () {
        var e = DY[+el.dataset.s].g[+el.dataset.g].i[+el.dataset.i]; TTS.stop();
        if (e.a) playClip(CLIP + e.a.c + '.mp3', e.a.a, e.a.b, sname(e.a.c) + ' ' + e.a.k, (e.t.indexOf(' ') > 0 ? 'Genau diese Wörter' : 'Genau dieses Wort') + ' · Maḥmūd Khalīl al-Ḥuṣarī', el);
        else if (e.l && LETTER_MP3[e.l]) play([LETTER + LETTER_MP3[e.l] + '.mp3'], (letterInfo(e.l) || [0, e.l])[1], 'Aufnahme: IslamCan.com', el);
      };
    });
  }

  /* ---------- Erklärung zum Abschnitt: anhören oder lesen ---------- */
  /* Vorlesetext eines Abschnitts: Titel, Erklärung bzw. Arbeitsauftrag aus dem Heft, dazu ein Satz, wie man in der App übt */
  function secSay(L, s) {
    var auf = s.kind === 'aufgabe', MK = auf ? mkFor(L, s.page) : null;
    // nur ganze Sätze: keine Bildbeschriftungen, Versangaben oder Buchstabenlisten aus dem Heftbild
    var t = secText(s).map(function (x) { return x.replace(/^Aufgabe\s*·\s*/, '').replace(/\(\s*[,;]\s*/g, '(').trim(); }).filter(function (x) {
      if (!/[a-zäöüß]/.test(x) || /^Aufgabe\s*·?$/.test(x) || /^[^.!?]{0,40}\d+\s*:\s*\d+[\s\d:A-Za-zÀ-ž'’ʿ-]*$/.test(x)) return false;
      if (/[.!?:]$/.test(x)) return true;
      return x.split(/\s+/).length >= 5 && /(^|\s)[a-zäöü]/.test(x);
    });
    var out = [shortTitle(s.title, L, MK) + '.'].concat(t);
    if (MK) out.push('So übst du hier: Tippe zuerst eine Farbe an. Dann tippe die Buchstaben an, die zu dieser Regel gehören. Zum Schluss drückst du auf Korrigieren.');
    else if (auf) {
      var cards = s.parts.some(function (p) { return p.cards && p.cards.length; }), tiles = s.parts.some(function (p) { return p.tiles || (p.img && !('mushaf' in p) && !p.plain); });
      if (cards) out.push('Tippe auf eine Karte, dann hörst du genau diese Stelle. Hör gut zu und lies sie danach selbst laut nach.');
      else if (tiles) out.push('Lies jede Zeile langsam von rechts nach links und achte auf die Zeichen.');
    }
    return out;
  }
  function secText(s) { return (s.text || []).filter(function (t) { return t !== s.title && t.replace(/\s/g, '') !== s.title.replace(/\s/g, ''); }); }
  function secTools(s, i) {
    var t = secText(s); if (!t.length) return '';
    return '<div class="stools">' + (TTS.ok ? '<button class="say" data-sec="' + i + '">🔊 Anhören</button>' : '') +
      '<button class="readbtn" data-sec="' + i + '" aria-expanded="false">📖 Text lesen</button></div>' +
      '<div class="stext" id="stext-' + i + '" hidden>' + t.map(function (x) { return '<p>' + txt(x) + '</p>'; }).join('') + '</div>';
  }
  function bindSecTools(L) {
    app.querySelectorAll('.say[data-sec]').forEach(function (el) {
      el.onclick = function () { say(secSay(L, L.sections[+el.dataset.sec]), el); };
    });
    app.querySelectorAll('.readbtn').forEach(function (el) {
      el.onclick = function () { var b = document.getElementById('stext-' + el.dataset.sec); b.hidden = !b.hidden; el.classList.toggle('on', !b.hidden); el.setAttribute('aria-expanded', String(!b.hidden)); };
    });
  }

  /* ---------- Wiederholung: jede Regel zum Anhören ---------- */
  function recapRules(L) {
    var out = [], seen = {};
    D.lessons.forEach(function (X) {
      if (X.id > L.id || !X.rules) return;
      X.rules.forEach(function (k) {
        if (seen[k] || !D.rules[k]) return; seen[k] = 1;
        var ex = null, all = X.examples.concat(X.practice);
        // nur ein Beispiel, das im Heft genau mit dieser Regel beschriftet ist; bei Lektionen mit einer einzigen Regel das erste
        all.forEach(function (e) { if (!ex && e.aud && (e.aud.t !== 'w' || e.aud.c) && e.rule === k) ex = e; });
        if (!ex && X.rules.length === 1) all.forEach(function (e) { if (!ex && e.aud && (e.aud.t !== 'w' || e.aud.c) && !e.rule) ex = e; });
        out.push({ k: k, r: D.rules[k], les: X, ex: ex });
      });
    });
    return out;
  }
  function recapBlock(L) {
    var rs = recapRules(L);
    if (!rs.length) return '';
    return '<div class="recap"><h4>Jede Regel zum Anhören</h4><p class="hint">„Erklärung“ liest dir die Regel auf Deutsch vor (Stimme deines Geräts). „Beispiel“ spielt eine echte Aufnahme aus dem Qur’ān.</p>' +
      rs.map(function (x, i) {
        return '<div class="rrule" style="--c:' + x.r.color + '"><div class="rh"><b class="rk" style="--c:' + x.r.color + '">' + esc(x.k) + '</b><span>' + esc(x.r.name) + '</span></div>' +
          '<p>' + txt(x.r.short || '') + '</p><div class="rb">' +
          (TTS.ok ? '<button class="rsay" data-i="' + i + '">🔊 Erklärung</button>' : '') +
          (x.ex ? '<button class="rex" data-i="' + i + '"><span class="play" aria-hidden="true">▶</span> Beispiel ' + esc(sname(+x.ex.aud.k.split(':')[0]) + ' ' + x.ex.aud.k) + '</button>' : '') +
          '<a class="rgo" href="l/' + x.les.id + '/">Lektion ' + x.les.id + '</a></div></div>';
      }).join('') + '</div>';
  }
  function bindRecap(L) {
    var rs = recapRules(L);
    function clean(t) { return (t || '').replace(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]+/g, ' ').replace(/\s+/g, ' '); }
    app.querySelectorAll('.rsay').forEach(function (el) {
      el.onclick = function () {
        var x = rs[+el.dataset.i];
        say([x.r.name + '.', x.r.short || '', x.les.when ? 'Wann? ' + x.les.when : '', x.les.how ? 'Wie? ' + x.les.how : ''], el);
      };
    });
    app.querySelectorAll('.rex').forEach(function (el) {
      el.onclick = function () { TTS.stop(); playCard(rs[+el.dataset.i].ex, el); };
    });
  }

  function bindZoom(root) { return;
    [].forEach.call(root.querySelectorAll('.pg'), function (b) {
      b.onclick = function () {
        var im = b.querySelector('img'), z = 2;
        var v = document.createElement('div'); v.className = 'viewer' + (b.classList.contains('tile') || b.classList.contains('head') ? ' nofilter' : '');
        v.innerHTML = '<div class="vbar"><button class="vz" data-d="-1" aria-label="Kleiner">−</button><button class="vz" data-d="1" aria-label="Größer">+</button><button class="close">Schließen ✕</button></div><div class="vscroll"><img alt="" src="' + im.src + '"></div>';
        var vi = v.querySelector('img');
        function set() { vi.style.width = (z * 100) + '%'; }
        set();
        v.onclick = function (ev) {
          var zb = ev.target.closest('.vz');
          if (zb) { z = Math.max(1, Math.min(5, z + (+zb.dataset.d) * 0.75)); set(); }
          else if (ev.target.closest('.close')) { v.remove(); document.body.style.overflow = ''; }
        };
        document.body.appendChild(v); document.body.style.overflow = 'hidden';
      };
    });
  }
  var STEPS = null;
  function scrollToId(id) {
    var el = document.getElementById(id); if (!el) return;
    var st = el.closest && el.closest('.step');
    if (STEPS && st) { STEPS.show(+st.dataset.step, true); if (el === st || el.classList.contains('hs')) { window.scrollTo(0, 0); return; } }
    var t = document.querySelector('.top'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - (t ? t.offsetHeight : 0) - 12);
  }

  /* ---------- Vorlesen auf Deutsch: Satz für Satz, mit Pausen, Start · Pause · Weiter · Stopp ----------
     Im Browser die Stimme des Geräts (speechSynthesis), in der Android-App die Android-Sprachausgabe (window.AndroidTTS).
     Die Stimme kann in den Einstellungen gewählt werden; ohne Wahl nimmt die App die natürlichste männliche deutsche Stimme. */
  /* Vorab aufgenommene deutsche Erklärungen: stimme/<hash>.mp3, Liste in stimme/index.js.
     Der Hash wird über den Originaltext gebildet, so passt die Aufnahme immer genau zum Text. */
  var DE = (function () {
    var set = null;
    function fnv(t) { var h = 0x811c9dc5; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
    function load() {
      if (window.ELIFBA_DE) { set = {}; window.ELIFBA_DE.h.forEach(function (h) { set[h] = 1; }); return; }
      var sc = document.createElement('script'); sc.src = 'stimme/index.js?v=' + Math.floor(Date.now() / 864e5);
      sc.onload = load; document.head.appendChild(sc);
    }
    try { load(); } catch (e) {}
    return {
      has: function (blocks) { if (!set) return null; var h = fnv(blocks.join('\n')); return set[h] ? h : null; },
      fnv: function (blocks) { return fnv(blocks.join('\n')); },
      url: function (h) { return 'stimme/' + h + '.mp3'; },
      any: function () { return !!(window.ELIFBA_DE && window.ELIFBA_DE.h.length); }
    };
  })();
  var TTS = (function () {
    var A = window.AndroidTTS || null, sy = window.speechSynthesis || null;
    var parts = [], idx = 0, state = 'idle', btn = null, timer = null, uid = 0, bar = null;
    var MALE = /conrad|killian|florian|ralf|stefan|klaus|markus|yannick|martin|hans|jonas|bernd|christoph|kasper|tobias|lukas|male|männlich|mann/i;
    var GOOD = /natural|online|neural|premium|enhanced|verbessert|network|wavenet/i;
    function voices() {
      if (A) { try { return JSON.parse(A.voices() || '[]'); } catch (e) { return []; } }
      if (!sy) return [];
      return (sy.getVoices() || []).filter(function (v) { return /^de([-_]|$)/i.test(v.lang); }).map(function (v) { return { id: v.voiceURI || v.name, name: v.name, lang: v.lang, v: v }; });
    }
    function score(v) { var s = 0; if (MALE.test(v.name) && !/female|weiblich|frau/i.test(v.name)) s += 4; if (GOOD.test(v.name)) s += 3; if (/de-DE|de_DE/i.test(v.lang)) s += 1; return s; }
    function pick() {
      var vs = voices(), want = store('elifba-voice');
      for (var i = 0; i < vs.length; i++) if (vs[i].id === want) return vs[i];
      // Nur eine männliche Stimme (Ertugrul: keine Frauenstimme). Ohne männliche Stimme liest das Gerät nicht vor.
      var best = vs.slice().sort(function (a, b) { return score(b) - score(a); })[0] || null;
      return best && score(best) >= 4 ? best : null;
    }
    var AB = [[/\bz\.\s?B\./g, 'zum Beispiel'], [/\bd\.\s?h\./g, 'das heißt'], [/\bu\.\s?a\./g, 'unter anderem'], [/\bbzw\./g, 'beziehungsweise'], [/\busw\./g, 'und so weiter'],
      [/\bggf\./g, 'gegebenenfalls'], [/\bca\./g, 'circa'], [/\bNr\./g, 'Nummer'], [/\bS\.\s?(?=\d)/g, 'Seite '], [/\bvgl\./g, 'vergleiche'], [/(\d)\s?[–-]\s?(\d)/g, '$1 bis $2'],
      [/[·•→]/g, ', '], [/[„“”"«»]/g, ''], [/…/g, '.'], [/\(\s*\)/g, '']];
    function clean(t) {
      t = String(t || '');
      Object.keys(D.rules).sort(function (a, b) { return b.length - a.length; }).forEach(function (k) { if (t.indexOf(k) > -1) t = t.split(k).join(D.rules[k].name || k); });
      AB.forEach(function (r) { t = t.replace(r[0], r[1]); });
      t = t.replace(/[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]+/g, ' ');
      t = t.normalize ? t.normalize('NFD').replace(/[\u0300-\u0307\u0309-\u036f]/g, '').normalize('NFC') : t;
      return t.replace(/[ʿʾ‘’`´]/g, '').replace(/\s+([,.!?;:])/g, '$1').replace(/([,.!?;:]){2,}/g, '$1').replace(/\s+/g, ' ').trim();
    }
    // in Sätze teilen; ein Abschnitt (Absatz) bekommt eine längere Pause
    function split(blocks) {
      var out = [];
      blocks.forEach(function (b, bi) {
        var s = clean(b); if (!s) return;
        var ss = s.match(/[^.!?:]+[.!?:]*/g) || [s];
        ss.forEach(function (x, i) { x = x.trim(); if (x.length > 1) out.push({ t: x, p: i === ss.length - 1 ? 650 : 320, b: bi }); });
      });
      return out;
    }
    function ui() {
      if (btn) btn.classList.toggle('on', state !== 'idle');
      if (!bar) return;
      bar.hidden = state === 'idle';
      bar.querySelector('.tt-s').textContent = (state === 'paused' ? 'Pausiert · ' : '') + (pl ? 'Vers ' + (pi + 1) + ' von ' + pl.length : rec ? fmt(rec.currentTime) + ' / ' + fmt(rec.duration) : 'Satz ' + (idx + 1) + ' von ' + parts.length);
      var pb = bar.querySelector('#tt-p'); pb.textContent = state === 'paused' ? '▶ Weiter' : '❚❚ Pause';
    }
    function speakOne() {
      if (state !== 'on') return;
      if (idx >= parts.length) { stop(); return; }
      var my = ++uid, t = parts[idx].t, v = pick();
      if (onb) try { onb(parts[idx].b); } catch (e) {}
      if (!v) { state = 'idle'; ui(); noMale(); if (onb) { var f0 = onb; onb = null; try { f0(-1); } catch (e) {} } return; }
      var done = function () { if (my !== uid || state !== 'on') return; var p = parts[idx].p; idx++; ui(); timer = setTimeout(speakOne, p); };
      if (A) { window.__ttsDone = function (id) { if (+id === my) done(); }; A.speak(t, 0.95, v ? v.id : '', String(my)); }
      else {
        var u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; u.rate = 0.95; u.pitch = 0.96;
        if (v && v.v) u.voice = v.v;
        u.onend = done; u.onerror = function () { if (my === uid && state === 'on') done(); };
        sy.cancel(); sy.speak(u);
      }
      ui();
    }
    function noMale() {
      var n = document.createElement('div'); n.className = 'toast'; n.textContent = 'Auf diesem Gerät gibt es keine männliche deutsche Stimme. Eine Frauenstimme benutzt die App nicht.';
      document.body.appendChild(n); setTimeout(function () { n.remove(); }, 4500);
    }
    var rec = null; // aufgenommene Stimme (mp3), sonst Gerätestimme
    var onb = null; // Rückmeldung: welcher Abschnitt gerade gelesen wird (-1 = fertig)
    function fmt(t) { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
    function hush() { uid++; clearTimeout(timer); if (rec) rec.pause(); if (A) A.stop(); else if (sy) sy.cancel(); }
    // Wiedergabeliste fertiger Aufnahmen (z. B. ein Vers je Datei); fehlt eine, liest die Gerätestimme ab dort weiter
    var pl = null, pi = 0, pblocks = null, pA = null, ptok = 0;
    function playPl() {
      if (state !== 'on' || !pl) return;
      if (pi >= pl.length) { stop(); return; }
      if (onb) try { onb(pi); } catch (e) {}
      var tok = ++ptok;
      pA = pA || new Audio(); var r = rec = pA;
      r.ontimeupdate = function () { if (tok === ptok) ui(); };
      r.onended = function () { if (tok !== ptok) return; pi++; playPl(); };
      r.onerror = function () {
        if (tok !== ptok) return; ptok++; rec = null; var off = pi; pl = null;
        parts = split(pblocks.slice(off)).map(function (x) { x.b += off; return x; }); idx = 0;
        if ((A || sy) && state === 'on') speakOne(); else stop();
      };
      r.src = pl[pi];
      var pr = r.play(); if (pr && pr.catch) pr.catch(function () { if (tok === ptok && r.error) r.onerror(); });
      ui();
    }
    function start(blocks, el, cb, urls) {
      if (btn === el && state !== 'idle') { stop(); return; }
      if (onb) try { onb(-1); } catch (e) {}
      onb = cb || null;
      ptok++; pl = null;
      hush(); audio.pause();
      if (btn) btn.classList.remove('on');
      if (rec) { rec.onended = rec.onerror = rec.ontimeupdate = null; rec = null; }
      parts = split(blocks); idx = 0; btn = el || null; state = 'on';
      if (window.__sayLog) window.__sayLog.push({ h: DE.fnv(blocks), s: parts.map(function (x) { return x.t; }) });
      bar = bar || makeBar();
      if (urls && urls.length === blocks.length) { pl = urls; pi = 0; pblocks = blocks; playPl(); return; }
      var h = DE.has(blocks);
      if (h) {
        // Aufnahme genau dieses Textes vorhanden: abspielen; geht sie nicht, Gerätestimme
        var r = rec = new Audio(DE.url(h));
        r.ontimeupdate = function () { if (rec === r) ui(); };
        r.onended = function () { if (rec === r) stop(); };
        r.onerror = function () { if (rec !== r) return; rec = null; if ((A || sy) && state === 'on') speakOne(); else stop(); };
        var pr = r.play(); if (pr && pr.catch) pr.catch(function () { if (rec === r && r.error) r.onerror(); });
        ui(); return;
      }
      if (!(A || sy)) { state = 'idle'; ui(); return; }
      speakOne();
    }
    function pause() { if (state !== 'on') return; hush(); state = 'paused'; ui(); }
    function resume() { if (state !== 'paused') return; state = 'on'; if (rec) { rec.play(); ui(); } else speakOne(); }
    function stop() { ptok++; pl = null; hush(); if (rec) { rec.onended = rec.onerror = rec.ontimeupdate = null; rec = null; } state = 'idle'; ui(); btn = null; if (onb) { var f = onb; onb = null; try { f(-1); } catch (e) {} } }
    function makeBar() {
      var b = document.createElement('div'); b.className = 'ttsbar'; b.hidden = true;
      b.innerHTML = '<div class="tt-i"><b>Vorlesen</b><span class="tt-s"></span></div><button class="tt-b" id="tt-p">❚❚ Pause</button><button class="tt-b" id="tt-x">■ Stopp</button>';
      b.onclick = function (ev) { var x = ev.target.closest('button'); if (!x) return; if (x.id === 'tt-x') stop(); else if (state === 'paused') resume(); else pause(); };
      document.body.appendChild(b); return b;
    }
    audio.addEventListener('play', function () { if (state !== 'idle') stop(); });
    if (sy && sy.getVoices) { sy.getVoices(); if ('onvoiceschanged' in sy) sy.onvoiceschanged = function () {}; }
    return { ok: !!(A || sy) || DE.any(), start: start, stop: stop, voices: voices, pick: pick, clean: clean, split: split, test: function () { start(['Assalāmu ʿalaikum. So klingt diese Stimme beim Vorlesen der Erklärungen.'], null); } };
  })();
  function say(text, el) { TTS.start(Array.isArray(text) ? text : [text], el); }

  /* ---------- Schritt für Schritt: ein Abschnitt pro Bildschirm ---------- */
  function makeSteps(L, next) {
    var groups = [], first = document.createElement('div');
    first.id = 'start';
    var names = { buchstaben: 'Woher die Buchstaben kommen', alphabet: 'Das Alphabet', hoeren: 'Hören', suren: 'Die Suren anhören', istiadha: 'Istiʿāḏa', basmala: 'Basmala', anfang: 'Eine Sure beginnen', verbinden: 'Zwei Suren verbinden' };
    var lead = [];
    [].some.call(app.children, function (c) { if (names[c.id] || c.id === 'heft' || c.classList.contains('done') || c.tagName === 'FOOTER') return true; lead.push(c); });
    app.insertBefore(first, lead[0]); lead.forEach(function (c) { first.appendChild(c); });
    groups.push({ el: first, label: L.id === 0 ? 'Was ist Tajwīd?' : 'Verstehen' });
    [].forEach.call(app.children, function (c) { if (names[c.id]) groups.push({ el: c, label: names[c.id] }); });
    [].forEach.call(app.querySelectorAll('#heft > article.hs'), function (a) {
      var h3 = a.querySelector('h3'); groups.push({ el: a, label: h3 ? h3.textContent : 'Abschnitt' });
    });
    var end = document.createElement('div'); end.id = 'fertig';
    end.innerHTML = '<h2>Geschafft</h2><p>Du bist am Ende dieser Lektion. Wenn du alles sicher kannst, hak sie ab.</p>';
    [].filter.call(app.children, function (c) { return c.classList.contains('done') || c.classList.contains('pager') || c.tagName === 'FOOTER'; }).forEach(function (c) { end.appendChild(c); });
    app.appendChild(end); groups.push({ el: end, label: 'Fertig' });
    groups.forEach(function (g, i) { g.el.classList.add('step'); g.el.dataset.step = i; });
    document.body.classList.add('stepmode');
    var bar = document.createElement('div'); bar.className = 'stepbar';
    bar.innerHTML = '<button id="st-prev" aria-label="Zurück">‹ Zurück</button><button id="st-pos" aria-label="Alle Schritte zeigen"></button><button id="st-next">Weiter ›</button>';
    document.body.appendChild(bar);
    var list = document.createElement('div'); list.className = 'steplist'; list.hidden = true;
    list.innerHTML = '<div class="sl-in"><b>Alle Schritte dieser Lektion</b><ol>' + groups.map(function (g, i) { return '<li><button data-s="' + i + '">' + esc(g.label) + '</button></li>'; }).join('') + '</ol><button class="sl-x">Schließen</button></div>';
    document.body.appendChild(list);
    var cur = -1, key = 'elifba-step-' + L.id;
    var api = {
      groups: groups,
      show: function (i, quiet) {
        i = Math.max(0, Math.min(groups.length - 1, i)); if (i === cur) return;
        TTS.stop();
        groups.forEach(function (g, k) { g.el.classList.toggle('cur', k === i); });
        cur = i;
        document.getElementById('st-pos').textContent = (i + 1) + ' / ' + groups.length;
        document.getElementById('st-prev').disabled = i === 0;
        var nb = document.getElementById('st-next');
        nb.textContent = i === groups.length - 1 ? (next ? 'Lektion ' + next.id + ' ›' : 'Übersicht ›') : 'Weiter ›';
        [].forEach.call(list.querySelectorAll('button[data-s]'), function (b) { b.classList.toggle('on', +b.dataset.s === i); });
        store(key, String(i)); store('elifba-last', JSON.stringify({ l: L.id, s: i, n: groups.length }));
        if (!quiet) window.scrollTo(0, 0);
        fitCards();
      },
      go: function (d) {
        if (d > 0 && cur === groups.length - 1) { location.href = next ? 'l/' + next.id + '/' : './'; return; }
        api.show(cur + d);
      }
    };
    document.getElementById('st-prev').onclick = function () { api.go(-1); };
    document.getElementById('st-next').onclick = function () { api.go(1); };
    document.getElementById('st-pos').onclick = function () { list.hidden = false; };
    list.onclick = function (ev) {
      var b = ev.target.closest('button[data-s]');
      if (b) { api.show(+b.dataset.s); list.hidden = true; }
      else if (ev.target === list || ev.target.classList.contains('sl-x')) list.hidden = true;
    };
    // Wischen: nach links = weiter, nach rechts = zurück
    var sx = 0, sy = 0, st = 0;
    app.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { st = 0; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
    app.addEventListener('touchend', function (e) {
      if (!st) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Date.now() - st < 700 && Math.abs(dx) > 80 && Math.abs(dy) < 45) api.go(dx < 0 ? 1 : -1);
      st = 0;
    }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') api.go(1); else if (e.key === 'ArrowLeft') api.go(-1);
    });
    var startAt = 0;
    if (!location.hash) startAt = +store(key) || 0;
    if (startAt >= groups.length - 1) startAt = 0;
    api.show(startAt, true);
    return api;
  }

  /* ---------- Einleitung (Lektion 0): Was ist Tajwīd · Istiʿāḏa · Basmala · Sure beginnen · Suren verbinden ----------
     Inhalt nach Ertugruls Unterlagen (18.12.). Verse zum Anhören: al-Ḥuṣarī, ganzer Vers. */
  var IV = {
    '73:4': 'أَوۡ زِدۡ عَلَيۡهِ وَرَتِّلِ ٱلۡقُرۡءَانَ تَرۡتِيلًا',
    '2:121': 'ٱلَّذِينَ ءَاتَيۡنَٰهُمُ ٱلۡكِتَٰبَ يَتۡلُونَهُۥ حَقَّ تِلَاوَتِهِۦٓ أُوْلَٰٓئِكَ يُؤۡمِنُونَ بِهِۦ',
    '16:98': 'فَإِذَا قَرَأۡتَ ٱلۡقُرۡءَانَ فَٱسۡتَعِذۡ بِٱللَّهِ مِنَ ٱلشَّيۡطَٰنِ ٱلرَّجِيمِ',
    '1:1': 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ',
    '2:255': 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلۡحَيُّ ٱلۡقَيُّومُ',
    '2:268': 'ٱلشَّيۡطَٰنُ يَعِدُكُمُ ٱلۡفَقۡرَ وَيَأۡمُرُكُم بِٱلۡفَحۡشَآءِ',
    '8:15': 'يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوٓاْ إِذَا لَقِيتُمُ ٱلَّذِينَ كَفَرُواْ'
  };
  var INTRO = [
    { id: 'erklaerung', h: 'Was ist Tajwīd?', ar: 'اَلتَّجْوِيدُ', items: [
      ['p', '<b>Sprachlich:</b> etwas schön und gut machen.', 'Sprachlich heißt Tajwīd: etwas schön und gut machen.'],
      ['p', '<b>Im Islam:</b> jedem Laut sein Recht geben, also jeden Buchstaben richtig aussprechen.', 'Im Islam heißt Tajwīd: jedem Laut sein Recht geben, also jeden Buchstaben richtig aussprechen.'],
      ['note', 'Tajwīd-Regeln sind Ausspracheregeln, keine Musikregeln.', 'Wichtig: Tajwīd-Regeln sind Ausspracheregeln, keine Musikregeln.'],
      ['h', 'Ist das Pflicht?'],
      ['p', 'Mit Tajwīd lesen ist Pflicht für jeden, der den Qur’ān liest (<i>Farḍ ʿAyn</i>).', 'Mit Tajwīd lesen ist Pflicht für jeden, der den Koran liest. Das nennt man Fard Ain.'],
      ['p', 'Die Regeln genau kennen und lehren ist <i>Farḍ Kifāya</i>: Es reicht, wenn genug Muslime das tun.', 'Die Regeln genau kennen und lehren ist Fard Kifaya. Es reicht, wenn genug Muslime das tun.'],
      ['h', 'Die Belege'],
      ['v', '73:4', '„… und trage den Qur’ān wohlgeordnet vor.“'],
      ['v', '2:121', '„Diejenigen, denen Wir die Schrift gegeben haben, lesen sie, wie es ihr zusteht. Sie glauben daran.“'],
      ['p', 'Wohlgeordnet vortragen heißt: so lesen, wie der Qur’ān offenbart wurde. Und genau das ist Tajwīd.', 'Wohlgeordnet vortragen heißt: so lesen, wie der Koran offenbart wurde. Und genau das ist Tajwid.']
    ] },
    { id: 'istiadha', h: 'Istiʿāḏa · Zuflucht suchen', ar: 'اَلْاِسْتِعَاذَةُ', items: [
      ['big', 'أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', '„Ich suche Zuflucht bei Allah vor dem verfluchten Satan.“', 'Audhu billahi minasch-schaitanir-radschim. Ich suche Zuflucht bei Allah vor dem verfluchten Satan.'],
      ['p', '<b>Wann?</b> Immer bevor du den Qur’ān liest. Einmal am Anfang reicht.', 'Wann? Immer bevor du den Koran liest. Einmal am Anfang reicht.'],
      ['p', 'Diese Form ist die bekannteste, weil sie genau mit diesem Vers übereinstimmt:', 'Diese Form ist die bekannteste, weil sie genau mit diesem Vers übereinstimmt.'],
      ['v', '16:98', '„Wenn du den Qur’ān vorträgst, so suche Zuflucht bei Allah vor dem verfluchten Satan.“'],
      ['h', 'Laut oder leise?'],
      ['p', '<b>Laut</b>, wenn du in einer Gruppe als Erster liest, oder als Lehrer, damit alle zuhören.', 'Laut, wenn du in einer Gruppe als Erster liest, oder als Lehrer, damit alle zuhören.'],
      ['p', '<b>Leise</b> im Gebet und wenn in der Gruppe schon jemand vor dir gelesen hat.', 'Leise im Gebet, und wenn in der Gruppe schon jemand vor dir gelesen hat.']
    ] },
    { id: 'basmala', h: 'Basmala', ar: 'اَلْبَسْمَلَةُ', items: [
      ['v', '1:1', '„Im Namen Allahs, des Allerbarmers, des Barmherzigen.“', 'Bismillahir-rahmanir-rahim. Im Namen Allahs, des Allerbarmers, des Barmherzigen.'],
      ['p', '<b>Am Anfang jeder Sure</b> liest du die Basmala. Einzige Ausnahme: Sure 9, <i>at-Tauba</i>. Dort gibt es keine Basmala, nur die Istiʿāḏa.', 'Am Anfang jeder Sure liest du die Basmala. Einzige Ausnahme ist Sure neun, at-Tauba. Dort gibt es keine Basmala, nur die Istiada.'],
      ['p', '<b>Mitten in einer Sure</b> darfst du wählen. Wenn du sie liest, schau auf den Vers, der danach kommt:', 'Mitten in einer Sure darfst du wählen. Wenn du sie liest, schau auf den Vers, der danach kommt.'],
      ['case', 'ok', 'Gut', 'Der Vers spricht über Allah.', '2:255', 'Gut ist es, wenn der Vers über Allah spricht.'],
      ['case', 'no', 'Lieber nicht', 'Der Vers spricht über den Satan, die Strafe oder die Ungläubigen.', '2:268', 'Lieber nicht, wenn der Vers über den Satan, die Strafe oder die Ungläubigen spricht.'],
      ['case', 'eq', 'Egal', 'Der Vers spricht über die Gläubigen.', '8:15', 'Egal ist es, wenn der Vers über die Gläubigen spricht.'],
      ['note', 'Im Gebet liest man die Basmala vor der Fātiḥa nach der stärkeren Meinung leise.', 'Im Gebet liest man die Basmala vor der Fatiha nach der stärkeren Meinung leise.']
    ] },
    { id: 'anfang', h: 'Eine Sure beginnen', items: [
      ['p', 'Du hast <b>4 Möglichkeiten</b>. Alle sind richtig:', 'Wenn du eine Sure beginnst, hast du vier Möglichkeiten. Alle sind richtig.'],
      ['flow', 'Alles verbinden', ['I', 'B', 'A'], [0, 0], 'Erstens: alles verbinden. Istiada, Basmala und erster Vers in einem Atem.'],
      ['flow', 'Zweimal verbinden', ['I', 'B', 'A'], [0, 1], 'Zweitens: Istiada und Basmala verbinden, Pause, dann der erste Vers.'],
      ['flow', 'Zweimal verbinden', ['I', 'B', 'A'], [1, 0], 'Drittens: Istiada, Pause, dann Basmala und erster Vers verbunden.'],
      ['flow', 'Alles trennen', ['I', 'B', 'A'], [1, 1], 'Viertens: alles trennen. Istiada, Pause, Basmala, Pause, erster Vers.'],
      ['h', 'Bei Sure at-Tauba nur 2'],
      ['flow', 'Verbinden', ['I', 'A'], [0], 'Bei at-Tauba gibt es nur zwei Möglichkeiten: Istiada und erster Vers verbunden,'],
      ['flow', 'Trennen', ['I', 'A'], [1], 'oder Istiada, Pause, erster Vers.']
    ] },
    { id: 'verbinden', h: 'Zwei Suren verbinden', items: [
      ['p', 'Wenn du am Ende einer Sure direkt die nächste liest, sind <b>3 Wege</b> erlaubt:', 'Wenn du am Ende einer Sure direkt die nächste liest, sind drei Wege erlaubt.'],
      ['flow', 'Alles verbinden', ['E', 'B', 'A'], [0, 0], 'Erstens: alles verbinden. Letzter Vers, Basmala und erster Vers der nächsten Sure.'],
      ['flow', 'Zweimal verbinden', ['E', 'B', 'A'], [1, 0], 'Zweitens: letzter Vers, Pause, dann Basmala und erster Vers verbunden.'],
      ['flow', 'Alles trennen', ['E', 'B', 'A'], [1, 1], 'Drittens: alles trennen. Letzter Vers, Pause, Basmala, Pause, erster Vers.'],
      ['flow', 'Nicht erlaubt', ['E', 'B', 'A'], [0, 1], 'Nicht erlaubt ist: letzter Vers und Basmala verbinden und dann Pause.', 'x'],
      ['note', 'Warum nicht? Dann klingt die Basmala, als gehöre sie zur alten Sure. Sie gehört aber zur neuen.', 'Warum nicht? Dann klingt die Basmala, als gehöre sie zur alten Sure. Sie gehört aber zur neuen.']
    ] }
  ];
  var FLOWN = { I: 'Istiʿāḏa', B: 'Basmala', A: '1. Vers', E: 'Letzter Vers' };
  /* Was beim Antippen eines Ablaufs erscheint: jeder Baustein auf Arabisch, dazu wie verbunden oder angehalten wird.
     Beispiele: Istiʿāḏa, Basmala, Sure al-Iḫlāṣ (112) und al-Falaq (113), bei at-Tauba 9:1. */
  var FLOWT = {
    I: { ar: 'أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', tr: 'Aʿūḏu billāhi mina š-šaiṭāni r-raǧīm', end: 'الرَّجِيمْ', endTr: 'ar-raǧīm', last: 'الرَّجِيمِ', lastTr: 'ar-raǧīmi' },
    B: { ar: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ', tr: 'Bismillāhi r-raḥmāni r-raḥīm', k: '1:1', end: 'الرَّحِيمْ', endTr: 'ar-raḥīm', last: 'الرَّحِيمِ', lastTr: 'ar-raḥīmi' },
    A: { ar: 'قُلْ هُوَ اللّٰهُ اَحَدٌ', tr: 'Qul huwa llāhu aḥad', k: '112:1', first: 'قُلْ', firstTr: 'qul' },
    T: { ar: 'بَرَٓاءَةٌ مِنَ اللّٰهِ وَرَسُولِهٖٓ', tr: 'Barāʾatun mina llāhi wa rasūlihī …', k: '9:1', first: 'بَرَٓاءَةٌ', firstTr: 'barāʾatun' },
    E: { ar: 'وَلَمْ يَكُنْ لَهُ كُفُوًا اَحَدٌ', tr: 'Wa lam yakun lahū kufuwan aḥad', k: '112:4', end: 'اَحَدْ', endTr: 'aḥad', last: 'اَحَدٌ', lastTr: 'aḥadun' },
    N: { ar: 'قُلْ اَعُوذُ بِرَبِّ الْفَلَقِ', tr: 'Qul aʿūḏu bi-rabbi l-falaq', k: '113:1', first: 'قُلْ', firstTr: 'qul' }
  };
  function flowDetail(it) {
    var tauba = it[2].length === 2, keys = it[2].map(function (x) { return x === 'A' ? (tauba ? 'T' : (it[2][0] === 'E' ? 'N' : 'A')) : x; });
    var h = '';
    keys.forEach(function (x, k) {
      var T = FLOWT[x];
      h += '<div class="frow"><b>' + esc(FLOWN[it[2][k]] + (x === 'A' ? ' · Sure al-Iḫlāṣ' : x === 'N' ? ' · nächste Sure al-Falaq' : x === 'T' ? ' · Sure at-Tauba' : x === 'E' ? ' · Ende von al-Iḫlāṣ' : '')) + '</b>' +
        '<span class="quran">' + T.ar + '</span><i>' + esc(T.tr) + '</i>' +
        (T.k ? '<button class="fplay" data-k="' + T.k + '"><span class="play" aria-hidden="true">▶</span> anhören</button>' : '') + '</div>';
      if (k >= it[3].length) return;
      var N = FLOWT[keys[k + 1]];
      if (it[3][k]) {
        h += '<div class="fstep fpause"><b>Pause</b><span>Hier hältst du an. Beim Anhalten bekommt der letzte Buchstabe ein Sukūn: <span class="quran">' + T.end + '</span> (' + esc(T.endTr) + '). Atme kurz, dann liest du weiter.</span></div>';
      } else {
        var nx = keys[k + 1] === 'B' ? 'بِسْمِ' : N.first, nxTr = keys[k + 1] === 'B' ? 'bismillāh' : N.firstTr;
        var why = x === 'E' ? 'Das Tanwīn von aḥadun liest du weiter. Vor dem ب wird das n zu m (Iqlāb): aḥadum-bismillāh.'
          : 'Das م am Ende bekommt eine Kasra, und du liest ohne Atempause direkt weiter: ' + T.lastTr + ' ' + nxTr + '.';
        h += '<div class="fstep fjoin"><b>+ verbinden</b><span>' + esc(why) + '</span><span class="quran">' + T.last + ' ' + nx + '</span></div>';
      }
    });
    if (it[6] === 'x') h += '<div class="fstep fbad"><b>Warum nicht?</b><span>Dann klingt es, als gehöre die Basmala zum Ende der alten Sure. Die Basmala gehört aber zum Anfang der neuen Sure.</span></div>';
    return h;
  }
  function introVerse(k, de) {
    var p = k.split(':');
    return '<button class="verse iv" data-k="' + k + '"><span class="play" aria-hidden="true">▶</span><span class="vt quran">' + esc(IV[k]) + ' ﴿' + arnum(p[1]) + '﴾</span>' +
      (de ? '<span class="de">' + esc(de) + '</span>' : '') + '<small>' + esc(sname(+p[0])) + ' ' + k + '</small></button>';
  }
  function introHtml() {
    return INTRO.map(function (S, si) {
      var h = '<section id="' + S.id + '" class="intro">' + (si && S.ar ? '<span class="iar">' + S.ar + '</span>' : '') + (si ? '<h2>' + esc(S.h) + '</h2>' : '') +
        (TTS.ok ? '<button class="say" data-intro="' + si + '">🔊 Anhören</button>' : '');
      S.items.forEach(function (it) {
        if (it[0] === 'p') h += '<p>' + it[1] + '</p>';
        else if (it[0] === 'h') h += '<h3 class="ih">' + esc(it[1]) + '</h3>';
        else if (it[0] === 'note') h += '<p class="inote">' + esc(it[1]) + '</p>';
        else if (it[0] === 'big') h += '<div class="ibig"><span class="quran">' + it[1] + '</span><span class="de">' + esc(it[2]) + '</span></div>';
        else if (it[0] === 'v') h += introVerse(it[1], it[2]);
        else if (it[0] === 'case') h += '<div class="icase ' + it[1] + '"><b>' + esc(it[2]) + '</b><span>' + esc(it[3]) + '</span>' + introVerse(it[4]) + '</div>';
        else if (it[0] === 'flow') {
          h += '<div class="iflow' + (it[6] === 'x' ? ' bad' : '') + '"><b>' + esc(it[1]) + '</b><div class="fl">' + it[2].map(function (x, k) {
            return '<span class="fb">' + FLOWN[x] + '</span>' + (k < it[3].length ? (it[3][k] ? '<span class="fp">Pause</span>' : '<span class="fj">+ verbinden</span>') : '');
          }).join('') + '</div><span class="ftip">Antippen: so liest du es</span><div class="fdet" hidden>' + flowDetail(it) + '</div></div>';
        }
      });
      return h + '</section>';
    }).join('');
  }
  function introSay(si) {
    var S = INTRO[si], out = [S.h + '.'];
    S.items.forEach(function (it) {
      var t = it[0] === 'p' || it[0] === 'note' ? it[2] : it[0] === 'h' ? it[1] + '.' : it[0] === 'big' ? it[3] : it[0] === 'v' ? (it[3] || it[2]) : it[0] === 'case' ? it[5] : it[0] === 'flow' ? it[4] : '';
      if (t) out.push(t.replace(/[„“]/g, ''));
    });
    return out;
  }
  function bindIntro() {
    app.querySelectorAll('.iflow').forEach(function (el) {
      el.onclick = function (ev) {
        var b = ev.target.closest('.fplay');
        if (b) { TTS.stop(); var p = b.dataset.k.split(':'); play([ayahUrl(+p[0], +p[1])], sname(+p[0]) + ' ' + b.dataset.k, 'Maḥmūd Khalīl al-Ḥuṣarī', b); return; }
        if (ev.target.closest('.fdet')) return;
        var d = el.querySelector('.fdet'); d.hidden = !d.hidden; el.classList.toggle('open', !d.hidden);
      };
    });
    app.querySelectorAll('.say[data-intro]').forEach(function (el) { el.onclick = function () { say(introSay(+el.dataset.intro), el); }; });
    app.querySelectorAll('.iv').forEach(function (el) {
      el.onclick = function () { TTS.stop(); var p = el.dataset.k.split(':'); play([ayahUrl(+p[0], +p[1])], sname(+p[0]) + ' ' + el.dataset.k, 'Ganzer Vers · Maḥmūd Khalīl al-Ḥuṣarī', el); };
    });
  }

  /* ---------- Lektionsseite ---------- */
  function lessonPage(L) {
    LES = L;
    var idx = D.lessons.indexOf(L), prev = D.lessons[idx - 1], next = D.lessons[idx + 1];
    var label = L.id === 0 ? 'Einleitung' : 'Lektion ' + L.id;
    var rc = (L.rules && L.rules.length && D.rules[L.rules[0]]) ? D.rules[L.rules[0]].color : 'var(--ink)';
    var h = '';
    if (window.ELIFBA_IMG_V !== D.version) {
      h += '<div class="stale"><b>Die Bilder dieser Seite fehlen oder sind veraltet.</b> Beim Hochladen auf GitHub muss auch der Ordner „l“ mit hochgeladen werden. Danach die Seite neu laden.</div>';
    }
    h += '<div class="lhead"><span class="ar">' + L.ar + '</span><h1>' + esc(L.title) + '</h1>' +
      '<div class="meta">' + label + ' · Heft S. ' + L.pages[0] + (L.pages[1] !== L.pages[0] ? '–' + L.pages[1] : '') + '</div></div>';
    if (L.id === 0) h += introHtml(); else h += '<section id="erklaerung"><h2>Kurz erklärt</h2>' + (TTS.ok ? '<button class="say" id="say-intro">🔊 Erklärung vorlesen</button>' : '') + L.intro.map(function (p) { return '<p>' + txt(p) + '</p>'; }).join('');
    if (L.id !== 0 && (L.when || L.how)) h += '<dl class="kv">' + (L.when ? '<dt>Wann?</dt><dd>' + txt(L.when) + '</dd>' : '') + (L.how ? '<dt>Wie?</dt><dd>' + txt(L.how) + '</dd>' : '') + '</dl>';
    if (L.id !== 0) h += '</section>';
    if (L.id !== 0 && L.steps && !(L.when && L.how)) h += '<section id="anwenden"><h2>So wendest du es an</h2><ol class="steps">' + L.steps.map(function (s) { return '<li>' + txt(s) + '</li>'; }).join('') + '</ol></section>';
    if (L.mistake) h += '<div class="warn"><b>Typischer Fehler</b>' + txt(L.mistake) + '</div>';
    // Verweis auf „Meine arabische Nachhilfe“ (nachhilfe/), wo dasselbe Thema aus dem Unterricht steht
    var NHL = { 0: ['t1', 'Tajwīd, Istiʿāḏa und Basmala'], 12: ['t2-0', 'Nūn sākina und Tanwīn'], 13: ['t2-3', 'Idghām'], 14: ['t2-3', 'Idghām'], 15: ['t2-4', 'Iqlāb'], 16: ['t2-2', 'Iẓhār'], 17: ['t2-5', 'Ikhfāʾ'] }[L.id];
    if (NHL) h += '<a class="nhlink" href="nachhilfe/#' + NHL[0] + '"><b>Meine arabische Nachhilfe</b><span>' + esc(NHL[1]) + ': mehr Beispiele zum Anhören und eine Übung →</span></a>';
    var heft = sectionsHtml(L);
    if (DROPPED) h += '<p class="hint heftnote">Die Lese- und Silbenübungen ohne Ton machst du im Heft (S. ' + L.pages[0] + (L.pages[1] !== L.pages[0] ? '–' + L.pages[1] : '') + ').</p>';
    h += LOOSE.map(function (a) { return '<span class="anc" id="' + a + '"></span>'; }).join('');
    if (L.special === 'letters') h += lettersBlock(L);
    h += versesBlock(L);
    if (L.special === 'surahs') h += surahBlock();
    h += heft;
    var done = !!getDone()[L.id];
    h += '<label class="done"><input type="checkbox" id="done"' + (done ? ' checked' : '') + '> Kann ich sicher, Lektion abhaken</label>';
    h += '<footer>Begleit-App zum Heft „Elif Ba Ikra“ · Rezitation: Maḥmūd Khalīl al-Ḥuṣarī (everyayah.com, quranicaudio.com, Wortzeiten quran.com) · Buchstaben: IslamCan.com</footer>';
    app.innerHTML = h;
    app.style.setProperty('--rc', rc);
    document.title = label + ' · ' + L.title + ' · Elif Ba Ikra';
    app.addEventListener('click', function (ev) {
      var a = ev.target.closest('a[data-go]'); if (!a) return; ev.preventDefault(); scrollToId(a.dataset.go);
    });
    bindZoom(app);
    bindCards(L); bindRecap(L); bindSecTools(L); mkBind(L); bindDiy();
    if (L.special === 'letters') bindLetters(L);
    if (L.id === 0) bindIntro();
    bindSurahs();
    var si = document.getElementById('say-intro');
    if (si) si.onclick = function () {
      say([L.title + '.'].concat(L.intro, L.when ? ['Wann? ' + L.when] : [], L.how ? ['Wie? ' + L.how] : [], L.steps ? ['So wendest du es an.'].concat(L.steps) : [], L.mistake ? ['Typischer Fehler. ' + L.mistake] : []), si);
    };
    STEPS = makeSteps(L, next);
    bindVerses(L);
    exercise();
    document.getElementById('done').onchange = function (e) { setDone(L.id, e.target.checked); };
  }

  /* ---------- Leiste oben: Lektionen · Koran · Gebet · Bittgebete · Vokabeln · Einstellungen ---------- */
  var GEAR = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  function topBar(view) {
    var top = document.querySelector('.top'); if (!top) return;
    var nav = document.createElement('nav'); nav.className = 'tnav';
    nav.innerHTML = '<a class="tb' + (view === 'lektionen' ? ' on' : '') + '" href="./">Lektionen</a>' +
      '<a class="tb' + (view === 'koran' ? ' on' : '') + '" href="koran/">Koran</a>' +
      '<a class="tb' + (view === 'hifz' ? ' on' : '') + '" href="rezitieren/">Rezitieren</a>' +
      '<a class="tb' + (view === 'gebet' ? ' on' : '') + '" href="gebet/">Gebet</a>' +
      '<a class="tb' + (view === 'dua' ? ' on' : '') + '" href="dua/">Bittgebete</a>' +
      '<a class="tb' + (view === 'vok' ? ' on' : '') + '" href="vok/">Vokabeln</a>' +
      '<a class="tb' + (view === 'nh' ? ' on' : '') + '" href="nachhilfe/">Nachhilfe</a>' +
      '<button class="tb gear" id="open-set" aria-label="Einstellungen">' + GEAR + '</button>';
    top.appendChild(nav);
    document.getElementById('open-set').onclick = openSettings;
    // schmale Bildschirme: Leiste ist wischbar, aktiven Reiter sichtbar machen
    var onb = nav.querySelector('.tb.on'); if (onb && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, onb.offsetLeft - nav.offsetLeft - 50);
  }
  function lastPos() {
    try { var p = JSON.parse(store('elifba-last') || 'null'); if (!p) return null; var L = D.lessons.filter(function (x) { return x.id === p.l; })[0]; return L ? { L: L, s: p.s, n: p.n } : null; } catch (e) { return null; }
  }
  var PREF = { dark: store('elifba-dark') === '1', size: store('elifba-size') || '1', tj: store('elifba-tj') !== '0' };
  function applyPrefs() {
    var r = document.documentElement;
    r.classList.toggle('dark', PREF.dark); r.classList.toggle('tj', PREF.tj); r.style.setProperty('--as', PREF.size);
    var vw = document.body && document.body.dataset.view; r.classList.toggle('tjm', PREF.tj && kTjs() === 'medina' && (vw === 'koran' || vw === 'hifz'));
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = PREF.dark ? '#000000' : '#ffffff';
    fitCards();
  }
  applyPrefs();
  function voiceSel() {
    var vs = TTS.voices(), cur = TTS.pick();
    if (!vs.length) return '<p class="sh-note">Auf diesem Gerät ist keine deutsche Stimme installiert. Unter Android: Einstellungen › Sprachausgabe › Google-Sprachausgabe › Deutsch.</p>';
    return '<div class="vrow"><select id="set-voice" aria-label="Stimme">' + vs.map(function (x) { return '<option value="' + esc(x.id) + '"' + (cur && cur.id === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
      '<button class="sh-mini" id="set-vtest">Probe hören</button></div><p class="sh-note">Die Stimme kommt von deinem Gerät. Am natürlichsten klingen Stimmen mit „Natural“, „Online“ oder „Premium“ im Namen.</p>';
  }
  function openSettings() {
    var old = document.querySelector('.sheet'); if (old) old.remove();
    var d = getDone(), n = D.lessons.filter(function (l) { return d[l.id]; }).length, last = lastPos();
    function seg(name, opts, val) {
      return '<div class="seg" data-name="' + name + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '"' + (String(val) === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>';
    }
    function row(label, ctl) { return '<div class="sh-row"><span>' + label + '</span>' + ctl + '</div>'; }
    var v = document.createElement('div'); v.className = 'sheet';
    v.innerHTML = '<div class="sh-in" role="dialog" aria-label="Einstellungen"><div class="sh-h"><b>Einstellungen</b><button class="sh-x" aria-label="Schließen">✕</button></div>' +
      row('Ansicht', seg('dark', [['0', 'Hell'], ['1', 'Dunkel']], PREF.dark ? '1' : '0')) +
      row('Arabische Schrift', seg('size', [['0.85', 'Klein'], ['1', 'Normal'], ['1.2', 'Groß']], PREF.size)) +
      row('Tempo beim Anhören', seg('rate', [['1', 'Normal'], ['0.75', 'Langsam'], ['0.5', 'Sehr langsam']], rate)) +
      row('Aufnahme wiederholen', seg('loop', [['0', 'Aus'], ['1', 'An']], loopPref ? '1' : '0')) +
      row('Farben im Koran', seg('tj', [['0', 'Schlicht'], ['1', 'Tajwīd-Farben']], PREF.tj ? '1' : '0')) +
      row('Farbschema', seg('tjs', [['medina', 'Medina-Farben'], ['heft', 'Wie im Heft']], kTjs())) +
      (TTS.ok ? row('Deutsche Vorlesestimme', voiceSel()) : '') +
      '<div class="sh-sec"><b>Dein Fortschritt</b><div class="progress"><i style="width:' + Math.round(100 * n / D.lessons.length) + '%"></i></div>' +
      '<p>' + n + ' von ' + D.lessons.length + ' Lektionen abgehakt.' + (last ? ' Zuletzt: ' + (last.L.id ? 'Lektion ' + last.L.id : 'Einleitung') + ', Schritt ' + (last.s + 1) + ' von ' + last.n + '.' : '') + '</p>' +
      (last ? '<a class="sh-btn" href="l/' + last.L.id + '/">Dort weiter lernen</a>' : '') +
      '<button class="sh-link" id="set-reset">Fortschritt zurücksetzen</button></div>' +
      '<a class="sh-big" href="iqra/"><span><b>Arabisch KI-Lehrer</b><small>Arabisch sprechen üben, im Gespräch</small></span><span aria-hidden="true">›</span></a>' +
      '<p class="sh-foot">Rezitation: Maḥmūd Khalīl al-Ḥuṣarī. Alles wird nur auf diesem Gerät gespeichert.</p></div>';
    document.body.appendChild(v);
    var vsel = v.querySelector('#set-voice');
    if (vsel) vsel.onchange = function () { store('elifba-voice', vsel.value); TTS.test(); };
    v.onclick = function (ev) {
      var t = ev.target;
      if (t === v || t.closest('.sh-x')) { v.remove(); return; }
      if (t.id === 'set-vtest') { TTS.test(); return; }
      var b = t.closest('.seg button');
      if (b) {
        var name = b.parentNode.dataset.name, val = b.dataset.v;
        [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); });
        if (name === 'dark') { PREF.dark = val === '1'; store('elifba-dark', val); }
        else if (name === 'size') { PREF.size = val; store('elifba-size', val); }
        else if (name === 'tj') { PREF.tj = val === '1'; store('elifba-tj', val); }
        else if (name === 'tjs') { store('elifba-tjs', val); if (view === 'koran' && KDIY && K.page) { applyPrefs(); var y0 = window.scrollY; kRender(K.page, 0); window.scrollTo(0, y0); } }
        else if (name === 'rate') setRate(+val);
        else if (name === 'loop') setLoop(val === '1');
        applyPrefs();
        return;
      }
      if (t.id === 'set-reset') {
        if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'Wirklich alles zurücksetzen? Noch einmal tippen.'; return; }
        try { Object.keys(localStorage).forEach(function (k) { if (k === KEY || k === 'elifba-last' || /^elifba-step-/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
        location.reload();
      }
    };
  }

  /* ---------- Koran: Seiten wie im Madinah-Mushaf (King-Fahd-Druckerei, 15 Zeilen), Seite für Seite umblättern ---------- */
  // 30 Dateien, eine je Juz (Seitengrenzen wie im Madinah-Mushaf). Geladen wird nur, was gerade gebraucht wird.
  var KJUZ = [1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582, 605], KSETS = {}, KLAST = 604, KMAX = 17;
  for (var kj = 1; kj <= 30; kj++) KSETS[kj] = { juz: kj, from: KJUZ[kj - 1], to: KJUZ[kj] - 1, file: 'koran/m' + kj + '.js', name: kj + '. Juz' };
  // erster Vers, der auf der Seite beginnt (Seite 1 bis 604)
  var KSTART = [[1,1],[2,1],[2,6],[2,17],[2,25],[2,30],[2,38],[2,49],[2,58],[2,62],[2,70],[2,77],[2,84],[2,89],[2,94],[2,102],[2,106],[2,113],[2,120],[2,127],[2,135],[2,142],[2,146],[2,154],[2,164],[2,170],[2,177],[2,182],[2,187],[2,191],[2,197],[2,203],[2,211],[2,216],[2,220],[2,225],[2,231],[2,234],[2,238],[2,246],[2,249],[2,253],[2,257],[2,260],[2,265],[2,270],[2,275],[2,282],[2,283],[3,1],[3,10],[3,16],[3,23],[3,30],[3,38],[3,46],[3,53],[3,62],[3,71],[3,78],[3,84],[3,92],[3,101],[3,109],[3,116],[3,122],[3,133],[3,141],[3,149],[3,154],[3,158],[3,166],[3,174],[3,181],[3,187],[3,195],[4,1],[4,7],[4,12],[4,15],[4,20],[4,24],[4,27],[4,34],[4,38],[4,45],[4,52],[4,60],[4,66],[4,75],[4,80],[4,87],[4,92],[4,95],[4,102],[4,106],[4,114],[4,122],[4,128],[4,135],[4,141],[4,148],[4,155],[4,163],[4,171],[4,176],[5,3],[5,6],[5,10],[5,14],[5,18],[5,24],[5,32],[5,37],[5,42],[5,46],[5,51],[5,58],[5,65],[5,71],[5,78],[5,84],[5,91],[5,96],[5,104],[5,109],[5,114],[6,1],[6,9],[6,19],[6,28],[6,36],[6,45],[6,53],[6,60],[6,69],[6,74],[6,82],[6,91],[6,95],[6,102],[6,111],[6,119],[6,125],[6,131],[6,138],[6,143],[6,147],[6,152],[6,158],[7,1],[7,12],[7,23],[7,31],[7,38],[7,44],[7,52],[7,58],[7,68],[7,74],[7,82],[7,88],[7,96],[7,105],[7,121],[7,131],[7,138],[7,144],[7,150],[7,156],[7,160],[7,164],[7,171],[7,179],[7,188],[7,196],[8,1],[8,9],[8,17],[8,26],[8,34],[8,41],[8,46],[8,53],[8,62],[8,70],[9,1],[9,7],[9,14],[9,21],[9,27],[9,32],[9,37],[9,41],[9,48],[9,55],[9,62],[9,69],[9,73],[9,80],[9,87],[9,94],[9,100],[9,107],[9,112],[9,118],[9,123],[10,1],[10,7],[10,15],[10,21],[10,26],[10,34],[10,43],[10,54],[10,62],[10,71],[10,79],[10,89],[10,98],[10,107],[11,6],[11,13],[11,20],[11,29],[11,38],[11,46],[11,54],[11,63],[11,72],[11,82],[11,89],[11,98],[11,109],[11,118],[12,5],[12,15],[12,23],[12,31],[12,38],[12,44],[12,53],[12,64],[12,70],[12,79],[12,87],[12,96],[12,104],[13,1],[13,6],[13,14],[13,19],[13,29],[13,35],[13,43],[14,6],[14,11],[14,19],[14,25],[14,34],[14,43],[15,1],[15,16],[15,32],[15,52],[15,71],[15,91],[16,7],[16,15],[16,27],[16,35],[16,43],[16,55],[16,65],[16,73],[16,80],[16,88],[16,94],[16,103],[16,111],[16,119],[17,1],[17,8],[17,18],[17,28],[17,39],[17,50],[17,59],[17,67],[17,76],[17,87],[17,97],[17,105],[18,5],[18,16],[18,21],[18,28],[18,35],[18,46],[18,54],[18,62],[18,75],[18,84],[18,98],[19,1],[19,12],[19,26],[19,39],[19,52],[19,65],[19,77],[19,96],[20,13],[20,38],[20,52],[20,65],[20,77],[20,88],[20,99],[20,114],[20,126],[21,1],[21,11],[21,25],[21,36],[21,45],[21,58],[21,73],[21,82],[21,91],[21,102],[22,1],[22,6],[22,16],[22,24],[22,31],[22,39],[22,47],[22,56],[22,65],[22,73],[23,1],[23,18],[23,28],[23,43],[23,60],[23,75],[23,90],[23,105],[24,1],[24,11],[24,21],[24,28],[24,32],[24,37],[24,44],[24,54],[24,59],[24,62],[25,3],[25,12],[25,21],[25,33],[25,44],[25,56],[25,68],[26,1],[26,20],[26,40],[26,61],[26,84],[26,112],[26,137],[26,160],[26,184],[26,207],[27,1],[27,14],[27,23],[27,36],[27,45],[27,56],[27,64],[27,77],[27,89],[28,6],[28,14],[28,22],[28,29],[28,36],[28,44],[28,51],[28,60],[28,71],[28,78],[28,85],[29,7],[29,15],[29,24],[29,31],[29,39],[29,46],[29,53],[29,64],[30,6],[30,16],[30,25],[30,33],[30,42],[30,51],[31,1],[31,12],[31,20],[31,29],[32,1],[32,12],[32,21],[33,1],[33,7],[33,16],[33,23],[33,31],[33,36],[33,44],[33,51],[33,55],[33,63],[34,1],[34,8],[34,15],[34,23],[34,32],[34,40],[34,49],[35,4],[35,12],[35,19],[35,31],[35,39],[35,45],[36,13],[36,28],[36,41],[36,55],[36,71],[37,1],[37,25],[37,52],[37,77],[37,103],[37,127],[37,154],[38,1],[38,17],[38,27],[38,43],[38,62],[38,84],[39,6],[39,11],[39,22],[39,32],[39,41],[39,48],[39,57],[39,68],[39,75],[40,8],[40,17],[40,26],[40,34],[40,41],[40,50],[40,59],[40,67],[40,78],[41,1],[41,12],[41,21],[41,30],[41,39],[41,47],[42,1],[42,11],[42,16],[42,23],[42,32],[42,45],[42,52],[43,11],[43,23],[43,34],[43,48],[43,61],[43,74],[44,1],[44,19],[44,40],[45,1],[45,14],[45,23],[45,33],[46,6],[46,15],[46,21],[46,29],[47,1],[47,12],[47,20],[47,30],[48,1],[48,10],[48,16],[48,24],[48,29],[49,5],[49,12],[50,1],[50,16],[50,36],[51,7],[51,31],[51,52],[52,15],[52,32],[53,1],[53,27],[53,45],[54,7],[54,28],[54,50],[55,19],[55,42],[55,70],[56,17],[56,51],[56,77],[57,4],[57,12],[57,19],[57,25],[58,1],[58,7],[58,12],[58,22],[59,4],[59,10],[59,17],[60,1],[60,6],[60,12],[61,6],[62,1],[62,9],[63,5],[64,1],[64,10],[65,1],[65,6],[66,1],[66,8],[67,1],[67,13],[67,27],[68,17],[68,43],[69,9],[69,36],[70,11],[70,41],[71,11],[72,1],[72,14],[73,1],[73,20],[74,19],[74,48],[75,20],[76,6],[76,26],[77,20],[78,1],[78,31],[79,17],[80,1],[80,41],[82,1],[83,5],[83,34],[84,25],[86,1],[87,11],[88,23],[89,23],[90,19],[92,10],[94,3],[96,13],[98,6],[100,6],[103,1],[106,1],[109,1],[112,1]];
  // erste Seite und Zahl der Verse je Sure (aus den Seitendaten)
  var KSURA = {"1":[1,7],"2":[2,286],"3":[50,200],"4":[77,176],"5":[106,120],"6":[128,165],"7":[151,206],"8":[177,75],"9":[187,129],"10":[208,109],"11":[221,123],"12":[235,111],"13":[249,43],"14":[255,52],"15":[262,99],"16":[267,128],"17":[282,111],"18":[293,110],"19":[305,98],"20":[312,135],"21":[322,112],"22":[332,78],"23":[342,118],"24":[350,64],"25":[359,77],"26":[367,227],"27":[377,93],"28":[385,88],"29":[396,69],"30":[404,60],"31":[411,34],"32":[415,30],"33":[418,73],"34":[428,54],"35":[434,45],"36":[440,83],"37":[446,182],"38":[453,88],"39":[458,75],"40":[467,85],"41":[477,54],"42":[483,53],"43":[489,89],"44":[496,59],"45":[499,37],"46":[502,35],"47":[507,38],"48":[511,29],"49":[515,18],"50":[518,45],"51":[520,60],"52":[523,49],"53":[526,62],"54":[528,55],"55":[531,78],"56":[534,96],"57":[537,29],"58":[542,22],"59":[545,24],"60":[549,13],"61":[551,14],"62":[553,11],"63":[554,11],"64":[556,18],"65":[558,12],"66":[560,12],"67":[562,30],"68":[564,52],"69":[566,52],"70":[568,44],"71":[570,28],"72":[572,28],"73":[574,20],"74":[575,56],"75":[577,40],"76":[578,31],"77":[580,50],"78":[582,40],"79":[583,46],"80":[585,42],"81":[586,29],"82":[587,19],"83":[587,36],"84":[589,25],"85":[590,22],"86":[591,17],"87":[591,19],"88":[592,26],"89":[593,30],"90":[594,20],"91":[595,15],"92":[595,21],"93":[596,11],"94":[596,8],"95":[597,8],"96":[597,19],"97":[598,5],"98":[598,8],"99":[599,8],"100":[599,11],"101":[600,11],"102":[600,8],"103":[601,3],"104":[601,9],"105":[601,5],"106":[602,4],"107":[602,7],"108":[602,3],"109":[603,6],"110":[603,3],"111":[603,5],"112":[604,4],"113":[604,5],"114":[604,6]};
  var KNAME_AR = { 1: 'الفَاتِحَةِ', 2: 'البَقَرَةِ', 3: 'آلِ عِمْرَانَ', 4: 'النِّسَاءِ', 5: 'المَائِدَةِ', 6: 'الأَنْعَامِ', 7: 'الأَعْرَافِ', 8: 'الأَنْفَالِ', 9: 'التَّوْبَةِ', 10: 'يُونُسَ', 11: 'هُودٍ', 12: 'يُوسُفَ', 13: 'الرَّعْدِ', 14: 'إِبْرَاهِيمَ', 15: 'الحِجْرِ', 16: 'النَّحْلِ', 17: 'الإِسْرَاءِ', 18: 'الكَهْفِ', 19: 'مَرْيَمَ', 20: 'طه', 21: 'الأَنْبِيَاءِ', 22: 'الحَجِّ', 23: 'المُؤْمِنُونَ', 24: 'النُّورِ', 25: 'الفُرْقَانِ', 26: 'الشُّعَرَاءِ', 27: 'النَّمْلِ', 28: 'القَصَصِ', 29: 'العَنْكَبُوتِ', 30: 'الرُّومِ', 31: 'لُقْمَانَ', 32: 'السَّجْدَةِ', 33: 'الأَحْزَابِ', 34: 'سَبَإٍ', 35: 'فَاطِرٍ', 36: 'يسٓ', 37: 'الصَّافَّاتِ', 38: 'صٓ', 39: 'الزُّمَرِ', 40: 'غَافِرٍ', 41: 'فُصِّلَتْ', 42: 'الشُّورَى', 43: 'الزُّخْرُفِ', 44: 'الدُّخَانِ', 45: 'الجَاثِيَةِ', 46: 'الأَحْقَافِ', 47: 'مُحَمَّدٍ', 48: 'الفَتْحِ', 49: 'الحُجُرَاتِ', 50: 'قٓ', 51: 'الذَّارِيَاتِ', 52: 'الطُّورِ', 53: 'النَّجْمِ', 54: 'القَمَرِ', 55: 'الرَّحْمَنِ', 56: 'الوَاقِعَةِ', 57: 'الحَدِيدِ', 58: 'المُجَادَلَةِ', 59: 'الحَشْرِ', 60: 'المُمْتَحَنَةِ', 61: 'الصَّفِّ', 62: 'الجُمُعَةِ', 63: 'المُنَافِقُونَ', 64: 'التَّغَابُنِ', 65: 'الطَّلَاقِ', 66: 'التَّحْرِيمِ', 67: 'المُلْكِ', 68: 'القَلَمِ', 69: 'الحَاقَّةِ', 70: 'المَعَارِجِ', 71: 'نُوحٍ', 72: 'الجِنِّ', 73: 'المُزَّمِّلِ', 74: 'المُدَّثِّرِ', 75: 'القِيَامَةِ', 76: 'الإِنْسَانِ', 77: 'المُرْسَلَاتِ', 78: 'النَّبَإِ', 79: 'النَّازِعَاتِ', 80: 'عَبَسَ', 81: 'التَّكْوِيرِ', 82: 'الانْفِطَارِ', 83: 'المُطَفِّفِينَ', 84: 'الانْشِقَاقِ', 85: 'البُرُوجِ', 86: 'الطَّارِقِ', 87: 'الأَعْلَى', 88: 'الغَاشِيَةِ', 89: 'الفَجْرِ', 90: 'البَلَدِ', 91: 'الشَّمْسِ', 92: 'اللَّيْلِ', 93: 'الضُّحَى', 94: 'الشَّرْحِ', 95: 'التِّينِ', 96: 'العَلَقِ', 97: 'القَدْرِ', 98: 'البَيِّنَةِ', 99: 'الزَّلْزَلَةِ', 100: 'العَادِيَاتِ', 101: 'القَارِعَةِ', 102: 'التَّكَاثُرِ', 103: 'العَصْرِ', 104: 'الهُمَزَةِ', 105: 'الفِيلِ', 106: 'قُرَيْشٍ', 107: 'المَاعُونِ', 108: 'الكَوْثَرِ', 109: 'الكَافِرُونَ', 110: 'النَّصْرِ', 111: 'المَسَدِ', 112: 'الإِخْلَاصِ', 113: 'الفَلَقِ', 114: 'النَّاسِ' };
  var KAUDIO = 'https://everyayah.com/data/Husary_128kbps/', KAUDIO2 = 'https://everyayah.com/data/Husary_64kbps/', KREC = 'Maḥmūd Khalīl al-Ḥuṣarī';
  function kUrl(s, a) { return KAUDIO + pad(s, 3) + pad(a, 3) + '.mp3'; }
  // Schrift: Diyanet (türkischer Mushaf, Shaikh Hamdullah) oder Madinah-Mushaf. Standard: Diyanet.
  var KDIY = store('elifba-kfont') !== 'm';
  // Diyanet-Ausgabe (Rahle Boy, 604 Seiten): eigene Seiten- und Juz-Grenzen, aus der gedruckten PDF übernommen
  var KJUZ_D = [1, 21, 41, 61, 81, 101, 120, 141, 161, 181, 200, 221, 241, 261, 281, 301, 321, 341, 361, 381, 401, 421, 441, 461, 481, 501, 521, 541, 561, 581, 605], KSTART_D = [[1,1],[2,6],[2,17],[2,25],[2,30],[2,38],[2,49],[2,58],[2,62],[2,70],[2,77],[2,84],[2,89],[2,94],[2,102],[2,106],[2,113],[2,120],[2,127],[2,135],[2,142],[2,146],[2,154],[2,164],[2,170],[2,177],[2,182],[2,187],[2,191],[2,197],[2,203],[2,211],[2,216],[2,220],[2,225],[2,231],[2,234],[2,238],[2,246],[2,249],[2,253],[2,257],[2,260],[2,265],[2,270],[2,275],[2,282],[2,283],[3,1],[3,10],[3,16],[3,23],[3,30],[3,38],[3,46],[3,53],[3,62],[3,71],[3,78],[3,84],[3,92],[3,101],[3,109],[3,116],[3,122],[3,133],[3,141],[3,149],[3,154],[3,158],[3,166],[3,174],[3,181],[3,187],[3,195],[4,1],[4,7],[4,12],[4,15],[4,20],[4,24],[4,27],[4,34],[4,38],[4,45],[4,52],[4,60],[4,66],[4,75],[4,80],[4,87],[4,92],[4,95],[4,102],[4,106],[4,114],[4,122],[4,128],[4,135],[4,141],[4,148],[4,155],[4,163],[4,171],[4,176],[5,3],[5,6],[5,10],[5,14],[5,18],[5,24],[5,32],[5,37],[5,42],[5,46],[5,51],[5,58],[5,65],[5,71],[5,77],[5,83],[5,90],[5,96],[5,104],[5,109],[5,114],[6,1],[6,9],[6,19],[6,28],[6,36],[6,45],[6,53],[6,60],[6,69],[6,74],[6,82],[6,91],[6,95],[6,102],[6,111],[6,119],[6,125],[6,132],[6,138],[6,143],[6,147],[6,152],[6,158],[7,1],[7,12],[7,23],[7,31],[7,38],[7,44],[7,52],[7,58],[7,68],[7,74],[7,82],[7,88],[7,96],[7,105],[7,121],[7,131],[7,138],[7,144],[7,150],[7,156],[7,160],[7,164],[7,171],[7,179],[7,188],[7,196],[8,1],[8,9],[8,17],[8,26],[8,34],[8,41],[8,46],[8,53],[8,62],[8,70],[9,1],[9,7],[9,14],[9,21],[9,27],[9,32],[9,37],[9,41],[9,48],[9,55],[9,62],[9,69],[9,73],[9,80],[9,87],[9,94],[9,100],[9,107],[9,112],[9,118],[9,123],[10,1],[10,7],[10,15],[10,21],[10,26],[10,34],[10,43],[10,54],[10,62],[10,71],[10,79],[10,89],[10,98],[10,107],[11,6],[11,13],[11,20],[11,29],[11,38],[11,46],[11,54],[11,63],[11,72],[11,82],[11,89],[11,98],[11,109],[11,118],[12,5],[12,15],[12,23],[12,31],[12,38],[12,44],[12,53],[12,64],[12,70],[12,79],[12,87],[12,96],[12,104],[13,1],[13,6],[13,14],[13,19],[13,29],[13,35],[13,43],[14,6],[14,11],[14,19],[14,25],[14,34],[14,43],[15,1],[15,16],[15,32],[15,52],[15,71],[15,91],[16,7],[16,15],[16,27],[16,35],[16,43],[16,55],[16,65],[16,73],[16,80],[16,88],[16,94],[16,103],[16,111],[16,119],[17,1],[17,8],[17,18],[17,28],[17,39],[17,50],[17,59],[17,67],[17,76],[17,87],[17,97],[17,105],[18,5],[18,16],[18,21],[18,28],[18,35],[18,46],[18,54],[18,62],[18,75],[18,84],[18,98],[19,1],[19,12],[19,26],[19,39],[19,52],[19,65],[19,77],[19,96],[20,13],[20,38],[20,52],[20,65],[20,77],[20,88],[20,99],[20,114],[20,126],[21,1],[21,11],[21,25],[21,36],[21,45],[21,58],[21,73],[21,82],[21,91],[21,102],[22,1],[22,6],[22,16],[22,24],[22,31],[22,39],[22,47],[22,56],[22,65],[22,73],[23,1],[23,18],[23,28],[23,43],[23,60],[23,75],[23,90],[23,105],[24,1],[24,11],[24,21],[24,28],[24,32],[24,37],[24,44],[24,54],[24,59],[24,62],[25,3],[25,12],[25,21],[25,33],[25,44],[25,56],[25,68],[26,1],[26,20],[26,40],[26,61],[26,84],[26,112],[26,137],[26,160],[26,184],[26,207],[27,1],[27,14],[27,23],[27,36],[27,45],[27,56],[27,64],[27,77],[27,89],[28,6],[28,14],[28,22],[28,29],[28,36],[28,44],[28,51],[28,60],[28,71],[28,78],[28,85],[29,7],[29,15],[29,24],[29,31],[29,39],[29,46],[29,53],[29,64],[30,6],[30,16],[30,25],[30,33],[30,42],[30,51],[31,1],[31,12],[31,20],[31,29],[32,1],[32,12],[32,21],[33,1],[33,7],[33,16],[33,23],[33,31],[33,36],[33,44],[33,51],[33,55],[33,63],[34,1],[34,8],[34,15],[34,23],[34,32],[34,40],[34,49],[35,4],[35,12],[35,19],[35,31],[35,39],[35,45],[36,13],[36,28],[36,41],[36,55],[36,71],[37,1],[37,25],[37,52],[37,77],[37,103],[37,127],[37,154],[38,1],[38,17],[38,27],[38,43],[38,62],[38,84],[39,6],[39,11],[39,22],[39,32],[39,41],[39,48],[39,57],[39,68],[39,75],[40,8],[40,17],[40,26],[40,34],[40,41],[40,50],[40,59],[40,67],[40,78],[41,1],[41,12],[41,21],[41,30],[41,39],[41,47],[42,1],[42,11],[42,16],[42,23],[42,32],[42,45],[42,52],[43,11],[43,23],[43,34],[43,48],[43,61],[43,74],[44,1],[44,19],[44,40],[45,1],[45,14],[45,23],[45,33],[46,6],[46,15],[46,21],[46,29],[47,1],[47,12],[47,20],[47,30],[48,1],[48,10],[48,16],[48,24],[48,29],[49,5],[49,12],[50,1],[50,16],[50,36],[51,7],[51,31],[51,52],[52,15],[52,32],[53,1],[53,27],[53,45],[54,7],[54,28],[54,50],[55,17],[55,41],[55,68],[56,17],[56,51],[56,77],[57,4],[57,12],[57,19],[57,25],[58,1],[58,7],[58,12],[58,22],[59,4],[59,10],[59,17],[60,1],[60,6],[60,12],[61,6],[62,1],[62,9],[63,5],[64,1],[64,10],[65,1],[65,6],[66,1],[66,8],[67,1],[67,13],[67,27],[68,16],[68,43],[69,9],[69,35],[70,11],[70,40],[71,11],[72,1],[72,14],[73,1],[73,20],[74,18],[74,48],[75,20],[76,6],[76,26],[77,20],[78,1],[78,31],[79,15],[80,1],[80,34],[81,21],[83,1],[83,27],[84,14],[85,12],[87,1],[88,12],[89,15],[90,8],[92,1],[93,4],[95,6],[97,1],[99,1],[101,1],[103,1],[106,1],[109,1],[112,1]], KSURA_DP = [1,1,49,76,105,127,150,176,186,207,220,234,248,254,261,266,281,292,304,311,321,331,341,349,358,366,376,384,395,403,410,414,417,427,433,439,445,452,457,466,476,482,488,495,498,501,506,510,514,517,519,522,525,527,530,533,536,541,544,548,550,552,553,555,557,559,561,563,565,567,569,571,573,574,576,577,579,581,582,584,585,586,587,588,589,590,591,591,592,593,594,595,595,596,596,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
  var KJUZ_M = KJUZ, KSTART_M = KSTART, KSURA_M = KSURA, KSURA_D = {};
  for (var ksd = 1; ksd <= 114; ksd++) KSURA_D[ksd] = [KSURA_DP[ksd - 1], KSURA_M[ksd][1]];
  function kMode() {
    KJUZ = KDIY ? KJUZ_D : KJUZ_M; KSTART = KDIY ? KSTART_D : KSTART_M; KSURA = KDIY ? KSURA_D : KSURA_M;
    for (var j = 1; j <= 30; j++) KSETS[j] = { juz: j, from: KJUZ[j - 1], to: KJUZ[j] - 1, file: 'koran/' + (KDIY ? 'e' : 'm') + j + '.js', name: j + '. Juz' };
  }
  kMode();
  var KBOOK = store('elifba-kbook') !== '0';               // Diyanet: Zeilen wie im gedruckten Mushaf (15 Zeilen)
  var KZOOM = +(store('elifba-kzoom') || 1) || 1;          // Lupe: 1 … 2.5
  var kWordCache = {};
  // wie in der Diyanet-PDF: Lafẓatullāh ganz rot, Medd-Strich (Maddah) rot
  function kRed(w) { return '<span class="lfz">' + w + '</span>'; } // innere Farben blendet das CSS aus (.lfz i)
  function kDeco(w) {
    var t = w.replace(/<[^>]+>/g, '');
    return /لّٰه/.test(t) && !/لّٰهُمَّ/.test(t) ? kRed(w) : w;
  }
  function kIsBase(c) { var o = c.charCodeAt(0); return (o >= 0x621 && o <= 0x64A) || o === 0x671; }
  // Medina-Farbschema wie im Tajwīd-Mushaf des König-Fahd-Komplexes: Farbe, Regel, Erklärung, Diyanet-Regeln (r) und abgeleitete Zeichen (x)
  var KMED = [
    { c: '#a51d1d', t: 'Notwendige Dehnung', d: 'Halte den Vokal sechs Zählzeiten lang.', s: 'Medd-i lâzım', r: [], x: [21] },
    { c: '#e3342b', t: 'Verbundene und getrennte Dehnung', d: 'Halte den Vokal vier oder fünf Zählzeiten lang.', s: 'Medd-i muttasıl · Medd-i munfasıl', r: [], x: [22] },
    { c: '#ef7d22', t: 'Dehnung beim Anhalten', d: 'Halte den Vokal länger (2, 4 oder 6 Zählzeiten), wenn du auf diesem Wort anhältst.', s: 'Medd-i ârız · Medd-i lîn', r: [], x: [14, 23] },
    { c: '#c8961c', t: 'Gedehnt, aber nicht geschrieben', d: 'Ein langer Vokal, der als kleines Zeichen statt als voller Buchstabe geschrieben ist. 2 Zählzeiten.', s: 'Medd-i tabîî (kleines Elif, Sıla)', r: [], x: [15, 24] },
    { c: '#2f9e44', t: 'Nasalierung', d: 'Zwei Zählzeiten Nasalklang: Ghunna, Ikhfāʾ, Idghām mit Ghunna und Iqlāb.', s: 'Ğunne · İhfâ · İdğâm maʿal-ğunne · İklâb', r: [], x: [18, 25] },
    { c: '#3236c9', t: 'Schwere Buchstaben', d: 'Voll und schwer ausgesprochen, sodass sie den Mund füllen: خ ص ض غ ط ق ظ und das schwere Rā.', s: 'Tefhîm', r: [], x: [16] },
    { c: '#3d9be9', t: 'Nachhallende Buchstaben', d: 'Ein leichter Nachhall bei ق ط ب ج د, wenn sie ein Sukūn tragen.', s: 'Kalkale', r: [], x: [26] },
    { c: '#9a9a9a', t: 'Stumme Buchstaben', d: 'Im Text geschrieben, aber nicht ausgesprochen (Verbindungs-Elif, Lām vor Sonnenbuchstaben, Buchstabe vor einem Idghām ohne Ghunna).', s: 'Hemze-i vasl · Lâm-ı şemsiyye · İdğâm bilâ ğunne', r: [], x: [17, 27] }
  ];
  function kTjs() { return store('elifba-tjs') || 'medina'; } // Farbschema: medina (Standard) | heft
  /* Medina-Farbschema: Regeln, die die Diyanet-Daten nicht kennzeichnen, aus der Schreibung ableiten.
     x14 Dehnung beim Anhalten, x15 gedehnt aber nicht geschrieben, x16 schwere Buchstaben, x17 stumme Buchstaben, x18 Ghunna (نّ مّ).
     Sichtbar nur mit html.tjm (Koran und Rezitieren), sonst erben die Zeichen die Farbe. */
  var MV_F = /[\u064E\u064B\u0670]/, MV_D = /[\u064F\u064C\u0657]/, MV_K = /[\u0650\u064D\u06EA\u0656]/,
    MV_ANY = /[\u064B-\u0652\u0654\u0656\u0657\u0670\u06EA]/, MV_SUK = /\u0652/, HEAVY = 'خصضغطقظ';
  function kMedMark(C, T) {
    var Lt = [], wi = 0, i, q;
    for (i = 0; i < C.length; i++) {
      var c = C[i].c;
      if (c === ' ') { if (Lt.length && Lt[Lt.length - 1]) { Lt.push(null); wi++; } continue; }
      if (kIsBase(c)) Lt.push({ i: i, e: i + 1, mk: '', w: wi, c: c, r: C[i].r, x: 0 });
      else if (Lt.length && Lt[Lt.length - 1]) { Lt[Lt.length - 1].mk += c; Lt[Lt.length - 1].e = i + 1; }
    }
    while (Lt.length && !Lt[Lt.length - 1]) Lt.pop();
    if (!Lt.length) return;
    var last = Lt.length - 1, words = {};
    Lt.forEach(function (L) { if (L) words[L.w] = (words[L.w] || '') + C.slice(L.i, L.e).map(function (o) { return o.c; }).join(''); });
    function at(q) { return q >= 0 && q < Lt.length ? Lt[q] : null; }
    function bare(L) { return !MV_ANY.test(L.mk); }
    function isMadd(q) {
      var L = at(q), P = at(q - 1); if (!L || !P || !bare(L)) return false;
      return ('اى'.indexOf(L.c) >= 0 && MV_F.test(P.mk)) || (L.c === 'و' && MV_D.test(P.mk)) || ('يى'.indexOf(L.c) >= 0 && MV_K.test(P.mk));
    }
    function free(L) { return L.r === 0 || L.r === 1; }
    function rHeavy(q) {
      var L = Lt[q], end = q === last;
      if (!end && /[\u064E\u064F\u064B\u064C\u0670\u0657]/.test(L.mk)) return true;
      if (!end && MV_K.test(L.mk)) return false;
      var j = q - 1; if (!at(j)) j--;
      var P = at(j); if (!P) return true;
      if (MV_SUK.test(P.mk) || bare(P)) { if (P.c === 'ي' || P.c === 'ى') return false; j--; if (!at(j)) j--; P = at(j); if (!P) return true; }
      if (MV_K.test(P.mk)) { var N = at(q + 1); return !!(N && HEAVY.indexOf(N.c) >= 0); }
      return true;
    }
    var prevR = -1;
    for (q = 0; q < Lt.length; q++) {
      var L = Lt[q]; if (!L) continue;
      var allah = /لّٰه/.test(words[L.w]) && !/لّٰهُمَّ/.test(words[L.w]);
      var P = at(q - 1), N = at(q + 1), ws = !P;
      if (free(L) && !allah) {
        if (HEAVY.indexOf(L.c) >= 0 || (L.c === 'ر' && rHeavy(q))) L.x = 16;
        if ((L.c === 'ن' || L.c === 'م') && L.mk.indexOf('\u0651') >= 0) L.x = 18;
        if (L.mk.indexOf('\u0670') >= 0 && L.c !== 'ا') { L.x = 15; if (N && bare(N) && 'ىيو'.indexOf(N.c) >= 0 && free(N)) N.gold = 1; }
        if (L.mk.indexOf('\u06EA') >= 0 && !(N && 'يى'.indexOf(N.c) >= 0)) L.x = 15;
        if (L.gold) L.x = 15;
        if (bare(L)) {
          if (L.c === 'ا' && (ws || (P && !at(q - 2) && 'وفبلك'.indexOf(P.c) >= 0 && N && ((N.c === 'ل' && (MV_SUK.test(N.mk) || bare(N))) || MV_SUK.test(N.mk))))) L.x = 17;
          else if (L.c === 'ل' && N && N.mk.indexOf('\u0651') >= 0) L.x = 17;
          else if (L.c === 'ا' && P && P.c === 'و' && !MV_F.test(P.mk) && !N) L.x = 17;
          else if (L.c === 'و' && P && P.c === 'ا' && !at(q - 2) && N && N.c === 'ل') L.x = 17;
        }
      }
      // Idghām ohne Ghunna / verwandte / nahe Buchstaben: der erste Buchstabe wird nicht gesprochen
      if ((L.r === 6 || L.r === 11 || L.r === 12) && prevR !== L.r) L.x = 17;
      prevR = L.r;
    }
    if (T !== null && T !== undefined) {
      // Medina-Färbung aus den quran.com-Tajwīd-Daten (Buchstabe für Buchstabe auf den Diyanet-Text übertragen):
      // nur die schweren Buchstaben (x16) bleiben aus der eigenen Regel, alles andere kommt aus den Daten
      var bi = [], CODE = { a: 21, b: 22, c: 23, d: 24, e: 25, f: 26, g: 27 };
      for (q = 0; q < Lt.length; q++) {
        var L2 = Lt[q]; if (!L2) continue; if (L2.c !== '\u0640') bi.push(L2);
        L2.x = (HEAVY.indexOf(L2.c) >= 0 || (L2.c === 'ر' && rHeavy(q))) ? 16 : 0;
      }
      String(T).split(',').forEach(function (it) { if (!it) return; var L = bi[parseInt(it.slice(0, -1), 16)]; if (L) L.x = CODE[it.slice(-1)]; });
      Lt.forEach(function (L) { if (L && L.x) for (var k = L.i; k < L.e; k++) C[k].x = L.x; });
      return;
    }
    // Dehnung beim Anhalten: Dehnungsbuchstabe (oder Līn) vor dem letzten Buchstaben des Verses
    var E = Lt[last], M = at(last - 1);
    if (M && free(M) && free(E) && E.c !== 'ا' && E.mk.indexOf('\u0651') < 0) {
      var MP = at(last - 2);
      if (isMadd(last - 1) || ('وي'.indexOf(M.c) >= 0 && MV_SUK.test(M.mk) && MP && MV_F.test(MP.mk))) { M.x = 14; E.x = 14; }
    }
    Lt.forEach(function (L) { if (L && L.x) for (var k = L.i; k < L.e; k++) C[k].x = L.x; });
  }
  var KWQ = /[\u06D6-\u06DC\u06DF\u06E0\u06E2]/;
  function kWords(k) {
    if (kWordCache[k]) return kWordCache[k];
    var seg = window.DIY[K.set][k] || [], used = {}, C = [];
    seg.forEach(function (g) {
      var txt = typeof g === 'string' ? g : g[0], r = typeof g === 'string' ? 0 : g[1];
      for (var q = 0; q < txt.length; q++) C.push({ c: txt[q], r: r, m: 0 });
      if (r) used[r] = 1;
    });
    // Medd: das Maddah-Zeichen bleibt, wo der Font es setzt (genau über dem gedehnten Buchstaben wie in der PDF),
    // und ist im Font koran/shm3.ttf rot (COLR); der gedehnte Buchstabe bekommt die Farbe seiner Medd-Regel
    for (var i = 0; i < C.length; i++) {
      if (C[i].c !== '\u0653') continue;
      var b = i; while (b > 0 && !kIsBase(C[b].c)) b--;
      var n = i + 1; while (n < C.length && C[n].c !== ' ' && !kIsBase(C[n].c)) n++;
      var t = (n < C.length && C[n].c !== ' ' && 'اويى'.indexOf(C[n].c) >= 0) ? n : b;
      // Der gedehnte Buchstabe trägt immer die Farbe seiner Medd-Regel (Ertugrul 27.12.)
      if (!(C[t].r >= 1 && C[t].r <= 4)) {
        var e = t + 1; while (e < C.length && C[e].c !== ' ' && !kIsBase(C[e].c)) e++;
        var nx = e; while (nx < C.length && C[nx].c !== ' ' && !kIsBase(C[nx].c)) nx++;
        var rr;
        if (nx >= C.length || C[nx].c === ' ') rr = 3; // Wortende, Hamza im nächsten Wort: Medd-i munfasıl
        else if ('ءئؤأإ'.indexOf(C[nx].c) >= 0) rr = 2; // Hamza im selben Wort: Medd-i muttasıl
        else { var f = nx + 1, mk = ''; while (f < C.length && C[f].c !== ' ' && !kIsBase(C[f].c)) mk += C[f++].c; rr = /[\u0651\u0652\u06E1]/.test(mk) ? 4 : 2; }
        for (var z = t; z < e; z++) if (!C[z].skip) C[z].r = rr;
        used[rr] = 1;
      }
    }
    kMedMark(C, /^\d+$/.test(String(K.set)) && window.DIYT ? window.DIYT[k] : null);
    var out = [''], cur = null, buf = '';
    function flush() { if (!buf) return; var h = cur.x ? '<i class="x' + cur.x + '">' + buf + '</i>' : buf; h = cur.r ? '<i class="r' + cur.r + '">' + h + '</i>' : h; out[out.length - 1] += cur.m ? '<span class="mdl">' + h + '</span>' : h; buf = ''; }
    // Pausezeichen getrennt über das Wortende setzen, damit sie nicht in Tanwīn und Haraka ragen
    var wq = '';
    function wqf() { if (wq) { out[out.length - 1] += '<span class="wq" aria-hidden="true">\u00a0' + wq + '</span>'; wq = ''; } }
    for (i = 0; i < C.length; i++) {
      var x = C[i]; if (x.skip) continue;
      if (KWQ.test(x.c)) { wq += x.c; continue; }
      if (x.c === ' ') { flush(); wqf(); cur = null; if (out[out.length - 1] !== '') out.push(''); continue; }
      // Markierung gilt für den ganzen Buchstaben samt Zeichen
      var m = x.m; if (!kIsBase(x.c) && cur) m = cur.m;
      if (!cur || cur.r !== x.r || cur.m !== m || cur.x !== (x.x || 0)) { flush(); cur = { r: x.r, m: m, x: x.x || 0 }; }
      buf += x.c;
    }
    flush(); wqf();
    if (out[out.length - 1] === '') out.pop();
    // Rabb (wenn Allah gemeint ist) rot wie in der PDF: Wortliste aus der PDF
    var rb = (window.DIYR && window.DIYR[K.set] && window.DIYR[K.set][k]) || [];
    return (kWordCache[k] = { w: out.map(function (w, i) { return rb.indexOf(i) >= 0 ? kRed(w) : kDeco(w); }), used: used });
  }
  // Offenbarungsort je Sure (1 = Medina) wie in den Surenköpfen des Diyanet-Mushafs (Rahle Boy 2018); 55 = „mekkanisch oder medinensisch“
  var KMDN = '011110011000000000000101000000001000000000000011100000101111111111000000000100000000000000000000011000000000010011';
  var KICON = {
    mekka: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.2 12 4.2l8.5 3-8.5 3.1z" class="c" opacity=".55"/><path d="M3.5 7.2 12 10.3v11L3.5 18.2z" class="c" opacity=".85"/><path d="M12 10.3 20.5 7.2v11L12 21.3z" class="c"/><path d="M3.5 9.4 12 12.5v1.5L3.5 10.9z" fill="#d1ac45"/><path d="M12 12.5 20.5 9.4v1.5L12 14z" fill="#bf9a35"/><path d="M14.6 15v4.6l2.6-.95v-4.6z" fill="#bf9a35"/></svg>',
    medina: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.8 21.5h20.4" class="s" stroke-width="1.2" stroke-linecap="round"/><path d="M3.2 21.5v-6.3h12.6v6.3z" class="b s" stroke-width="1.1" stroke-linejoin="round"/><path d="M5.2 15.2c0-3 1.9-4.9 4.3-5.6 2.4.7 4.3 2.6 4.3 5.6z" fill="#2f7d4f"/><path d="M9.5 9.6V7.4" class="s"/><circle cx="9.5" cy="6.9" r=".9" class="c"/><path d="M7.6 21.5v-2.6a1.9 1.9 0 0 1 3.8 0v2.6zM4.6 19.8v-1.5a.8.8 0 0 1 1.6 0v1.5zM12.8 19.8v-1.5a.8.8 0 0 1 1.6 0v1.5z" class="c"/><path d="M17.6 21.5V9.8h2.2v11.7z" class="b s" stroke-width="1.1" stroke-linejoin="round"/><path d="M17 9.8h3.4M17.2 13.6h3" class="s" stroke-width="1.1" stroke-linecap="round"/><path d="M17.9 9.8V7.6h1.6v2.2z" class="c"/><path d="M17.9 7.6l.8-3.6.8 3.6z" fill="#2f7d4f"/></svg>'
  };
  // Verszahl als arabisches Zahlwort wie im Diyanet-Surenkopf („وَهِيَ اَرْبَعُ اٰيَاتٍ“, „وَهِيَ مِائَتَانِ وَسِتٌّ وَثَمَانُونَ اٰيَةً“)
  function kAyahWords(n) {
    var U3 = ['', '', '', 'ثَلَاثُ', 'اَرْبَعُ', 'خَمْسُ', 'سِتُّ', 'سَبْعُ', 'ثَمَانِي', 'تِسْعُ', 'عَشْرُ'],
      U13 = ['', '', '', 'ثَلَاثَ', 'اَرْبَعَ', 'خَمْسَ', 'سِتَّ', 'سَبْعَ', 'ثَمَانِيَ', 'تِسْعَ'],
      UC = ['', 'اِحْدٰى', 'اثْنَتَانِ', 'ثَلَاثٌ', 'اَرْبَعٌ', 'خَمْسٌ', 'سِتٌّ', 'سَبْعٌ', 'ثَمَانٍ', 'تِسْعٌ'],
      T = ['', '', 'عِشْرُونَ', 'ثَلَاثُونَ', 'اَرْبَعُونَ', 'خَمْسُونَ', 'سِتُّونَ', 'سَبْعُونَ', 'ثَمَانُونَ', 'تِسْعُونَ'];
    function lt100(x) {
      if (x >= 3 && x <= 10) return U3[x] + ' اٰيَاتٍ';
      if (x === 11) return 'اِحْدٰى عَشْرَةَ اٰيَةً';
      if (x === 12) return 'اثْنَتَا عَشْرَةَ اٰيَةً';
      if (x < 20) return U13[x - 10] + ' عَشْرَةَ اٰيَةً';
      var u = x % 10, t = Math.floor(x / 10);
      return (u ? UC[u] + ' وَ' : '') + T[t] + ' اٰيَةً';
    }
    var h = Math.floor(n / 100), r = n % 100;
    if (!h) return lt100(r);
    if (!r) return h === 1 ? 'مِائَةُ اٰيَةٍ' : 'مِائَتَا اٰيَةٍ';
    return (h === 1 ? 'مِائَةٌ' : 'مِائَتَانِ') + ' وَ' + lt100(r);
  }
  function kSuraBox(s) {
    var c = KMDN.charAt(s - 1), md = c === '1', both = s === 55,
      ort = both ? 'Mekka oder Medina' : md ? 'Medina' : 'Mekka',
      pl = both ? 'مَكِّيَّةٌ اَوْ مَدَنِيَّةٌ' : md ? 'مَدَنِيَّةٌ' : 'مَكِّيَّةٌ';
    var ic = both ? KICON.mekka + KICON.medina : KICON[md ? 'medina' : 'mekka'];
    return '<span class="dhb orn"><span class="dhn" dir="ltr">' + esc(sname(s)) + '</span><span class="dhc"><span class="ar">سُورَةُ ' + (KNAME_AR[s] || '') + ' ' + pl + '</span><span class="ar ar2">وَهِيَ ' + kAyahWords(KSURA[s][1]) + '</span></span>' +
      '<span class="dhr" title="' + esc(sname(s)) + ' · offenbart in ' + ort + '" aria-label="' + esc(sname(s)) + ', offenbart in ' + ort + '"><span class="dhi' + (both ? ' two' : '') + '">' + ic + '</span></span></span>';
  }
  function kDiyBook(p) {
    var Ls = window.DIYL[K.set][p], h = '', used = {}, nh = 0;
    Ls.forEach(function (l) {
      if (l[0] === 'h') {
        nh++;
        // Fātiḥa und Baqara-Anfang wie im gedruckten Mushaf auf getrennten Seiten
        if (p === 1 && nh === 2) h += '</div><div class="dsplit" aria-hidden="true"></div><div class="dtop"><span>اَلسُّورَةُ ' + kArNum(l[1]) + '</span><span>سُورَةُ ' + (KNAME_AR[l[1]] || '') + '</span><span>اَلْجُزْءُ ' + kArNum(1) + '</span></div><div class="dfr">';
        h += '<div class="dh' + (l[2] === 1 ? ' h1' : '') + '"><button class="ksura" data-s="' + l[1] + '" aria-label="Sure ' + esc(sname(l[1])) + ' anhören">' + kSuraBox(l[1]) + '</button></div>'; return;
      }
      if (l[0] === 'b') { h += '<div class="db"><button class="kbas" data-s="' + l[1] + '" aria-label="Basmala anhören">' + KDBAS.split(' ').map(kDeco).join(' ') + '</button></div>'; return; }
      var parts = [];
      l[1].forEach(function (x) {
        var W = kWords(x[0]); for (var u in W.used) used[u] = 1;
        for (var i = x[1]; i < x[2]; i++) parts.push('<span class="t" data-a="' + x[0] + '" data-w="' + i + '">' + W.w[i] + '</span>');
        if (x[2] >= W.w.length) parts.push('<span class="dn" data-a="' + x[0] + '" role="button" aria-label="Vers ' + x[0] + ' anhören"><b>' + kArNum(x[0].split(':')[1]) + '</b></span>');
      });
      h += '<div class="dl">' + parts.join('') + '</div>';
    });
    K.used = used;
    var fs = Ls.filter(function (l) { return l[0] === 'l' && l[1].length; })[0], s0 = fs ? +fs[1][0][0].split(':')[0] : 1;
    var sj = kMargHas(p, 's') ? '<div class="dsj" dir="ltr" title="Auf dieser Seite steht ein Secde-Vers (Niederwerfung)">' + KSJ_SVG + '<span>Secde</span></div>' : '';
    return sj + '<div class="dtop"><span>اَلسُّورَةُ ' + kArNum(s0) + '</span><span>سُورَةُ ' + (KNAME_AR[s0] || '') + '</span><span>اَلْجُزْءُ ' + kArNum(kJuz(p)) + '</span></div><div class="dfr">' + h + '</div>';
  }
  // Buch-Ansicht: Schrift so groß, dass die längste Zeile genau passt; Lupe vergrößert darüber hinaus
  /* Mit zwei Fingern zoomen (Koran- und Rezitieren-Reiter): während der Geste nur transform (flüssig, per requestAnimationFrame),
     der Punkt zwischen den Fingern bleibt unter den Fingern; beim Loslassen einmal neu setzen und genau dorthin scrollen */
  function kPinch(done, noStore) {
    var on = false, d0 = 0, z0 = 1, z = 1, pg = null, wrap = null, r0 = null, fx = 0, fy = 0, sx = 0, sy = 0, cx = 0, cy = 0, raf = 0;
    function mid(t) { return [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2]; }
    function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1; }
    function start(e) {
      if (e.touches.length !== 2) return;
      wrap = e.target.closest && e.target.closest('.mwrap'); if (!wrap) return;
      pg = wrap.querySelector('.mpage'); if (!pg) return;
      on = true; d0 = dist(e.touches); z0 = z = KZOOM;
      var m = mid(e.touches); sx = cx = m[0]; sy = cy = m[1];
      r0 = pg.getBoundingClientRect();
      fx = (sx - r0.left) / r0.width; fy = (sy - r0.top) / r0.height;
      pg.style.transformOrigin = (sx - r0.left) + 'px ' + (sy - r0.top) + 'px';
      pg.style.willChange = 'transform';
      if (e.cancelable) e.preventDefault();
    }
    function paint() {
      raf = 0; if (!on) return;
      pg.style.transform = 'translate(' + (cx - sx).toFixed(1) + 'px,' + (cy - sy).toFixed(1) + 'px) scale(' + (z / z0).toFixed(4) + ')';
    }
    app.addEventListener('touchstart', start, { passive: false });
    app.addEventListener('touchmove', function (e) {
      if (!on) { if (e.touches.length === 2) start(e); return; }
      if (e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();
      z = Math.max(1, Math.min(3, z0 * dist(e.touches) / d0));
      var m = mid(e.touches); cx = m[0]; cy = m[1];
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: false });
    function end(e) {
      if (!on || (e.touches && e.touches.length >= 2)) return;
      on = false; if (raf) { cancelAnimationFrame(raf); raf = 0; }
      z = Math.round(z * 20) / 20; if (Math.abs(z - z0) < 0.04) z = z0;
      pg.style.transform = ''; pg.style.transformOrigin = ''; pg.style.willChange = '';
      if (z !== z0) { KZOOM = z; if (!noStore) store('elifba-kzoom', String(KZOOM)); kFitD(); }
      // gleicher Textpunkt wieder unter die Finger
      var np = wrap.querySelector('.mpage') || pg, r1 = np.getBoundingClientRect();
      if (KZOOM > 1) wrap.scrollLeft += r1.left + fx * r1.width - cx;
      window.scrollBy(0, r1.top + fy * r1.height - cy);
      if (z !== z0 && done) done(KZOOM);
    }
    app.addEventListener('touchend', end, { passive: true }); app.addEventListener('touchcancel', end, { passive: true });
  }
  function kFitD() {
    var pg = app.querySelector('.dpage'); if (!pg) return;
    pg.classList.add('nomd'); kFitD2(pg); pg.classList.remove('nomd'); kFitOvf(pg);
    // Surenkopf: lange Zeilen (z. B. „مِائَتَانِ وَسَبْعٌ وَعِشْرُونَ اٰيَةً“) verkleinern, damit sie in die Kartusche passen
    [].forEach.call(pg.querySelectorAll('.dhb.orn'), function (b) {
      var c = b.querySelector('.dhc'), n = b.querySelector('.dhn'), r = b.querySelector('.dhr'); if (!c) return;
      c.style.fontSize = ''; if (n) n.style.fontSize = '';
      var bw = b.clientWidth;
      if (n && n.scrollWidth > bw * 0.24) n.style.fontSize = (parseFloat(getComputedStyle(n).fontSize) * bw * 0.24 / n.scrollWidth).toFixed(1) + 'px';
      var side = Math.max(n ? n.offsetWidth + bw * 0.03 : 0, r ? r.offsetWidth + bw * 0.025 : 0) + bw * 0.03;
      var room = bw - 2 * side, w = c.scrollWidth;
      if (w > room) c.style.fontSize = (room / w).toFixed(3) + 'em';
    });
    kMarg(pg);
  }
  // Randzeichen wie im Diyanet-Mushaf (Rahle Boy 2018): Seite -> [[Zeile 0-14, j=Cüz-Anfang | h=Hizb | s=Secde]], Lage aus der PDF übernommen
  var KMARG = {"6":[[8,"h"]],"10":[[10,"h"]],"16":[[1,"h"]],"21":[[0,"j"]],"26":[[0,"h"]],"31":[[0,"h"]],"36":[[9,"h"]],"41":[[0,"j"]],"45":[[4,"h"]],"50":[[11,"h"]],"55":[[12,"h"]],"61":[[0,"j"]],"66":[[0,"h"]],"71":[[10,"h"]],"76":[[1,"h"]],"81":[[0,"j"]],"86":[[9,"h"]],"91":[[0,"h"]],"96":[[0,"h"]],"101":[[0,"j"]],"106":[[0,"h"]],"111":[[5,"h"]],"116":[[0,"h"]],"121":[[0,"j"]],"125":[[0,"h"]],"131":[[0,"h"]],"136":[[0,"h"]],"141":[[0,"j"]],"145":[[8,"h"]],"150":[[3,"h"]],"155":[[5,"h"]],"161":[[0,"j"]],"166":[[7,"h"]],"172":[[0,"h"]],"175":[[14,"s"]],"176":[[3,"h"]],"181":[[0,"j"]],"186":[[2,"h"]],"191":[[3,"h"]],"195":[[11,"h"]],"201":[[0,"j"]],"206":[[0,"h"]],"211":[[9,"h"]],"216":[[0,"h"]],"221":[[0,"j"]],"225":[[5,"h"]],"230":[[2,"h"]],"235":[[10,"h"]],"241":[[0,"j"]],"246":[[9,"h"]],"250":[[2,"s"]],"251":[[0,"h"]],"256":[[0,"h"]],"261":[[3,"j"]],"266":[[9,"h"]],"271":[[8,"s"],[10,"h"]],"276":[[7,"h"]],"281":[[3,"j"]],"286":[[0,"h"]],"291":[[8,"h"]],"292":[[3,"s"]],"296":[[10,"h"]],"301":[[0,"j"]],"306":[[12,"h"]],"308":[[7,"s"]],"311":[[7,"h"]],"316":[[8,"h"]],"321":[[3,"j"]],"325":[[7,"h"]],"331":[[1,"h"]],"333":[[4,"s"]],"335":[[13,"h"]],"341":[[1,"j"]],"346":[[0,"h"]],"351":[[0,"h"]],"355":[[13,"h"]],"361":[[0,"j"]],"364":[[5,"s"]],"366":[[1,"h"]],"370":[[14,"h"]],"376":[[1,"h"]],"378":[[3,"s"]],"381":[[0,"j"]],"385":[[11,"h"]],"391":[[0,"h"]],"395":[[9,"h"]],"401":[[0,"j"]],"406":[[12,"h"]],"412":[[4,"h"]],"415":[[6,"s"]],"417":[[1,"h"]],"421":[[0,"j"]],"425":[[4,"h"]],"430":[[2,"h"]],"435":[[8,"h"]],"441":[[0,"j"]],"445":[[13,"h"]],"450":[[12,"h"]],"453":[[10,"s"]],"455":[[9,"h"]],"461":[[0,"j"]],"466":[[5,"h"]],"471":[[0,"h"]],"476":[[3,"h"]],"479":[[12,"s"]],"481":[[0,"j"]],"486":[[0,"h"]],"491":[[2,"h"]],"496":[[8,"h"]],"501":[[0,"j"]],"506":[[1,"h"]],"512":[[5,"h"]],"517":[[3,"h"]],"521":[[0,"j"]],"526":[[4,"h"]],"527":[[7,"s"]],"530":[[7,"h"]],"535":[[13,"h"]],"541":[[3,"j"]],"546":[[2,"h"]],"551":[[6,"h"]],"557":[[1,"h"]],"561":[[3,"j"]],"565":[[11,"h"]],"571":[[3,"h"]],"576":[[7,"h"]],"581":[[3,"j"]],"587":[[3,"h"]],"589":[[2,"s"]],"592":[[9,"h"]],"597":[[12,"s"]],"598":[[7,"h"]]};
  var KSJ_SVG = '<svg viewBox="0 0 34 20" aria-hidden="true"><circle cx="27.6" cy="14.6" r="2.9" fill="currentColor"/><path d="M8.5 6.5 C13 3.2 19.5 6 23.6 11.6 M8.5 6.5 L11.2 17.2 L3 17.2 M22.6 12.4 L24.2 17.4 L31 17.6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function kMargHas(p, t) { return (KMARG[p] || []).some(function (m) { return m[1] === t; }); }
  function kMarg(pg) {
    [].forEach.call(pg.querySelectorAll('.kmg'), function (e) { e.remove(); });
    if (!pg.classList.contains('book')) return;
    var p = K.page, ms = KMARG[p]; if (!ms) return;
    var fr = pg.querySelector('.dfr'); if (!fr) return;
    // Zeilen-Slots: Surenkasten 2 (bzw. 1), Basmala 1, Textzeile 1
    var rows = []; [].forEach.call(fr.children, function (c) { var n = c.classList.contains('dh') && !c.classList.contains('h1') ? 2 : 1; for (var i = 0; i < n; i++) rows.push({ e: c, i: i, n: n }); });
    var juzSeen = 0, hz = 1;
    // Hizb-Nummer: Zählung innerhalb der Cüz (2, 3, 4)
    var j = kJuz(p), st = KJUZ_D[j - 1] || 1;
    for (var q = st; q < p; q++) (KMARG[q] || []).forEach(function (m) { if (m[1] === 'h') hz++; });
    var pr = pg.getBoundingClientRect(), odd = p % 2 === 1;
    ms.forEach(function (m) {
      var r = rows[Math.min(m[0], rows.length - 1)]; if (!r) return;
      var b = r.e.getBoundingClientRect(), y = b.top - pr.top + b.height * (r.i + .5) / r.n;
      var el = document.createElement('span'), txt;
      if (m[1] === 'h') { hz++; txt = '<b>حِزْبٌ</b><b>' + kArNum(hz) + '</b>'; }
      else if (m[1] === 'j') txt = '<b>اَلْجُزْءُ</b><b>' + kArNum(j) + '</b>';
      else txt = '<b>سَجْدَةٌ</b>';
      el.className = 'kmg kmg-' + m[1] + (odd ? ' l' : ' r'); el.setAttribute('aria-label', m[1] === 's' ? 'Secde-Vers (Niederwerfung)' : m[1] === 'j' ? 'Anfang Cüz ' + j : 'Hizb ' + hz);
      el.innerHTML = txt; el.style.top = y.toFixed(1) + 'px';
      pg.appendChild(el);
    });
  }
  function kFitD2(pg) {
    var wrap = pg.parentNode, avail = wrap.clientWidth - 2;
    if (!pg.classList.contains('book')) { pg.style.fontSize = (24 * KZOOM).toFixed(1) + 'px'; pg.style.width = ''; return; }
    pg.style.fontSize = '20px'; pg.classList.add('meas');
    var mx = 0; [].forEach.call(pg.querySelectorAll('.dl'), function (l) { mx = Math.max(mx, l.scrollWidth); });
    pg.classList.remove('meas');
    var pad = 0.08 * 20 * 2 + 2.1 * 20, fs = Math.min(40, 20 * (Math.min(avail, 640) - 24) / (mx + pad)) * KZOOM;
    pg.style.fontSize = fs.toFixed(2) + 'px';
    pg.style.width = KZOOM > 1 ? Math.round(Math.min(avail, 640) * KZOOM) + 'px' : ''; pg.style.maxWidth = KZOOM > 1 ? 'none' : '';
    wrap.classList.toggle('zoomed', KZOOM > 1);
    // Rahmen und Abstände: nachmessen und verkleinern, bis keine Zeile übersteht
    kFitOvf(pg);
  }
  function kFitOvf(pg) {
    if (!pg.classList.contains('book')) return;
    var fs = parseFloat(pg.style.fontSize) || 20;
    for (var it = 0; it < 6; it++) {
      // Breite aus den Wortkästen (scrollWidth zählt überhängende Haraka mit und würde die Schrift unnötig verkleinern)
      var r = 1; [].forEach.call(pg.querySelectorAll('.dl'), function (l) {
        var k = l.children, w = 0, gap = parseFloat(getComputedStyle(l).columnGap) || 0;
        for (var i = 0; i < k.length; i++) w += k[i].getBoundingClientRect().width;
        w += gap * Math.max(0, k.length - 1);
        if (w > l.clientWidth) r = Math.min(r, l.clientWidth / w);
      });
      if (r >= 1) break; fs = fs * r * 0.985; pg.style.fontSize = fs.toFixed(2) + 'px';
    }
  }
  window.addEventListener('resize', function () { if (KDIY) kFitD(); });
  var KDBAS = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ";
  var KDRULE = ['', 'M.T.', 'M.Mut.', 'M.Mun.', 'M.Lazım', 'İ.M.Günne', 'İ.B.Günne', 'İklab', 'İhfa', 'Dudak İ.', 'İ.Misl.', 'İ.Mütec.', 'İ.Mütek.', 'Kalkale'];
  (function () {
    var css = '';
    for (var i = 1; i < KDRULE.length; i++) { var r = D.rules[KDRULE[i]]; if (r) css += 'html.tj .dpage i.r' + i + ',html.tj .nhc i.r' + i + '{color:' + r.color + '}html.dark.tj .dpage i.r' + i + ',html.dark.tj .nhc i.r' + i + '{color:' + r.color + ';filter:brightness(1.7)}'; }
    // Medina-Farbschema (html.tjm): Regel-Nummern auf die 8 Medina-Farben, abgeleitete Zeichen x14–x18
    var SC = '.dpage,html.tj.tjm .hz-w'.split(',');
    KMED.forEach(function (m) {
      var sel = [];
      m.r.forEach(function (k) { var n = KDRULE.indexOf(k); if (n > 0) sel.push('i.r' + n); });
      m.x.forEach(function (n) { sel.push('i.x' + n); });
      css += sel.map(function (q) { return 'html.tj.tjm .dpage ' + q + ',html.tj.tjm .hz-w ' + q; }).join(',') + '{color:' + m.c + ';filter:none}';
    });
    KDRULE.slice(1).forEach(function (k) { var n = KDRULE.indexOf(k); css += 'html.tj.tjm .dpage i.r' + n + ',html.tj.tjm .hz-w i.r' + n + '{color:inherit;filter:none}'; });
    css += 'html.tj.tjm .dpage .lfz,html.tj.tjm .dpage .lfz i,html.tj.tjm .hz-w .lfz i{color:inherit!important}';
    KMED.forEach(function (m) { css += m.x.map(function (n) { return 'html.tj.tjm .dpage .lfz i.x' + n + ',html.tj.tjm .hz-w .lfz i.x' + n; }).join(',') + '{color:' + m.c + '!important}'; });
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  })();
  function kArNum(n) { return String(n).replace(/\d/g, function (d) { return String.fromCharCode(0x660 + +d); }); }
  var kdLoading = {};
  function kLoadD(set, cb) {
    if (window.DIY && window.DIY[set]) return cb(true);
    if (!kdLoading[set]) {
      kdLoading[set] = [];
      var sc = document.createElement('script'); sc.src = 'koran/e' + set + '.js?v=e4';
      var done = function (ok) { var l = kdLoading[set]; kdLoading[set] = null; var go = function () { l.forEach(function (f) { f(ok); }); }; if (ok && document.fonts && document.fonts.load) Promise.all([document.fonts.load('30px KDiy', 'بسم'), document.fonts.load('30px KDiyQ', 'آ')]).then(go, go); else go(); };
      // danach die Medina-Tajwīd-Daten (koran/t*.js) für denselben Juz
      sc.onload = function () { var t = document.createElement('script'); t.src = 'koran/t' + set + '.js?v=t1'; t.onload = t.onerror = function () { done(true); }; document.head.appendChild(t); };
      sc.onerror = function () { done(false); };
      document.head.appendChild(sc);
    }
    kdLoading[set].push(cb);
  }
  function kReady(set) { return KDIY ? !!(window.DIY && window.DIY[set]) : !!(window.MUSHAF && window.MUSHAF[set] && kFontDone.ready && kFontDone.ready[set]); }
  function kLoadAny(set, cb) { if (KDIY) kLoadD(set, cb); else kLoad(set, cb); }
  // Verse, die auf Seite p beginnen
  function kStartList(p) {
    var out = [], x = KSTART[p - 1], y = KSTART[p] || [115, 1], s = x[0], a = x[1];
    while (s < y[0] || (s === y[0] && a < y[1])) { out.push([s, a]); a++; if (a > KSURA[s][1]) { s++; a = 1; if (!KSURA[s]) break; } }
    return out;
  }
  function kDiyPage(p) {
    var V = window.DIY[K.set], A = kStartList(p), h = '', open = false, used = {};
    A.forEach(function (x) {
      var s = x[0], a = x[1];
      if (a === 1) {
        if (open) { h += '</p>'; open = false; }
        h += '<div class="dh"><button class="ksura" data-s="' + s + '" aria-label="Sure ' + esc(sname(s)) + ' anhören"><span class="ar">سُورَةُ ' + (KNAME_AR[s] || '') + '</span></button></div>';
        if (s !== 1 && s !== 9) h += '<div class="db"><button class="kbas" data-s="' + s + '" aria-label="Basmala anhören">' + KDBAS.split(' ').map(kDeco).join(' ') + '</button></div>';
      }
      if (!open) { h += '<p class="dtx">'; open = true; }
      var seg = V[s + ':' + a] || [];
      h += '<span class="t" data-a="' + s + ':' + a + '">' + (function () { var W = kWords(s + ':' + a); for (var u in W.used) used[u] = 1; return W.w.join(' '); })() + '</span> <span class="dn" data-a="' + s + ':' + a + '" role="button" aria-label="Vers ' + s + ':' + a + ' anhören"><b>' + kArNum(a) + '</b></span> ';
    });
    if (open) h += '</p>';
    K.used = used;
    return h;
  }
  var KDESC = {
    'M.T.': 'Natürliche Dehnung: Elif nach Fetha, Vav nach Damme oder Ye nach Kesra ohne Hamza oder Sukun danach. 2 Zählzeiten (1 Elif) dehnen.',
    'M.Mut.': 'Dehnungsbuchstabe und Hamza im selben Wort. Pflicht: 4 bis 5 Zählzeiten dehnen.',
    'M.Mun.': 'Dehnungsbuchstabe am Wortende, Hamza am Anfang des nächsten Wortes. 4 bis 5 Zählzeiten dehnen (2 sind auch erlaubt).',
    'M.Lazım': 'Nach dem Dehnungsbuchstaben folgt ein fester Sukun oder eine Şedde. Immer 6 Zählzeiten (3 Elif) dehnen.',
    'İ.M.Günne': 'Sakines Nun oder Tanwin vor ي ن م و: das Nun verschmilzt mit dem nächsten Buchstaben, mit Ghunna (Nasalklang) ca. 2 Zählzeiten.',
    'İ.B.Günne': 'Sakines Nun oder Tanwin vor ل oder ر: das Nun verschmilzt ganz, ohne Ghunna.',
    'İklab': 'Sakines Nun oder Tanwin vor ب: das Nun wird zu einem leisen Mim, mit Ghunna.',
    'İhfa': 'Sakines Nun oder Tanwin vor einem der 15 İhfa-Buchstaben: das Nun wird versteckt, durch die Nase mit Ghunna gelesen.',
    'Dudak İ.': 'Sakines Mim vor ب: das Mim wird leicht versteckt, Lippen schließen sanft, mit Ghunna.',
    'İ.Misl.': 'Sakines Mim vor Mim: beide verschmelzen zu einem Mim mit Şedde, mit Ghunna.',
    'İ.Mütec.': 'Zwei Buchstaben mit gleichem Austrittsort (z. B. ت und ط): der erste verschmilzt in den zweiten.',
    'İ.Mütek.': 'Zwei Buchstaben mit nahem Austrittsort (z. B. ل und ر, ق und ك): der erste verschmilzt in den zweiten.',
    'Kalkale': 'Bei ق ط ب ج د mit Sukun: der Buchstabe wird mit einem kurzen Nachprallen gelesen.'
  };
  function kLegend() {
    if (!KDIY || !PREF.tj || !K.used) return '';
    if (kTjs() === 'medina') return '<div class="klm"><b class="klm-h">Tajwīd-Farben (wie im Medina-Mushaf)</b><ul class="hz-leg sm">' + KMED.map(function (m) {
      return '<li><i style="background:' + m.c + '"></i><div><b>' + esc(m.t) + '</b><small class="hz-lt">' + esc(m.s) + '</small><p>' + esc(m.d) + '</p></div></li>'; }).join('') +
      '</ul><p class="sh-note">Die natürliche Dehnung mit vollem Buchstaben bleibt schwarz. Farbschema „Wie im Heft“: Zahnrad oben rechts.</p></div>';
    var seen = {}, items = [];
    Object.keys(K.used).sort(function (a, b) { return a - b; }).forEach(function (i) {
      var k = KDRULE[i], r = D.rules[k]; if (!r) return;
      var key = r.color + (r.name || k); if (seen[key]) return; seen[key] = 1;
      items.push('<button class="klg-i" data-k="' + esc(k) + '" aria-expanded="false"><i style="background:' + r.color + '"></i>' + esc(k) + ' <small>' + esc(r.name || '') + '</small></button>');
    });
    return items.length ? '<div class="klg" aria-label="Tajwīd-Regeln auf dieser Seite">' + items.join('') + '</div><div class="klg-d" hidden aria-live="polite"></div>' : '';
  }
  function kVerseRules(s, a) {
    if (!KDIY || !window.DIY || !window.DIY[K.set]) return '';
    var seg = window.DIY[K.set][s + ':' + a] || [], o = [];
    seg.forEach(function (g) { if (typeof g !== 'string') { var k = KDRULE[g[1]]; if (o.indexOf(k) < 0) o.push(k); } });
    return o.length ? 'Regeln: ' + o.join(', ') : '';
  }
  function kSetOf(p) { for (var k in KSETS) if (p >= KSETS[k].from && p <= KSETS[k].to) return k; return null; }
  function kRef(s, a) { return sname(s) + ' ' + s + ':' + a; }
  function kGet(k, def) { try { return JSON.parse(store(k) || 'null') || def; } catch (e) { return def; } }
  function kMarks() { return kGet('elifba-k-marks', []); }
  function kSaveMarks(m) { store('elifba-k-marks', JSON.stringify(m)); }

  var kLoading = {};
  function kLoad(set, cb) {
    var M = window.MUSHAF || {};
    if (M[set]) return kFonts(set, cb);
    if (!kLoading[set]) {
      kLoading[set] = [];
      var sc = document.createElement('script'); sc.src = KSETS[set].file + '?v=m2';
      sc.onload = function () { var l = kLoading[set]; kLoading[set] = null; kFonts(set, function () { l.forEach(function (f) { f(true); }); }); };
      sc.onerror = function () { var l = kLoading[set]; kLoading[set] = null; l.forEach(function (f) { f(false); }); };
      document.head.appendChild(sc);
    }
    kLoading[set].push(cb);
  }
  var kFontDone = {};
  function kFonts(set, cb) {
    var M = window.MUSHAF[set], css = '', jobs = [];
    Object.keys(M.fonts).forEach(function (p) {
      if (kFontDone[p]) { jobs.push(kFontDone[p]); return; }
      var b = atob(M.fonts[p]), u = new Uint8Array(b.length);
      for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      var ff = new FontFace('mp' + p, u.buffer);
      document.fonts.add(ff);
      kFontDone[p] = ff.load().catch(function () {});
      jobs.push(kFontDone[p]);
      // Farben: Tajwīd-Farben der Druckerei, oder schlicht in Schriftfarbe. Dunkel: Palette 1 der Schrift.
      var plain = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15];
      css += '@font-palette-values --k' + p + '{font-family:mp' + p + ';base-palette:0}' +
        '@font-palette-values --kd' + p + '{font-family:mp' + p + ';base-palette:1}' +
        '@font-palette-values --ks' + p + '{font-family:mp' + p + ';base-palette:0;override-colors:' + plain.map(function (i) { return i + ' #111111'; }).join(',') + ',12 #ffffff}' +
        '@font-palette-values --ksd' + p + '{font-family:mp' + p + ';base-palette:1;override-colors:' + plain.map(function (i) { return i + ' #f2f2f2'; }).join(',') + ',12 #000000}' +
        '.mp' + p + '{font-family:mp' + p + ';font-palette:--ks' + p + '}html.dark .mp' + p + '{font-palette:--ksd' + p + '}' +
        'html.tj .mp' + p + '{font-palette:--k' + p + '}html.dark.tj .mp' + p + '{font-palette:--kd' + p + '}';
    });
    if (css) { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
    Promise.all(jobs).then(function () { (kFontDone.ready = kFontDone.ready || {})[set] = 1; cb(true); });
  }

  var K = { set: null, page: 0, sel: null, mode: null, list: null, idx: -1, max: KMAX };
  // Deutsche Übersetzung (Bubenheim/Elyas, King-Fahd-Komplex), Dateien koran/de1–de30.js je Juz
  var KTR = store('elifba-ktr') !== '0';
  var KDEJ = [[1,1],[2,142],[2,253],[3,92],[4,24],[4,148],[5,78],[6,111],[7,88],[8,41],[9,87],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[45,33],[51,31],[58,1],[67,1],[78,1]];
  function kDeJuz(s, a) { var j = 0; while (j + 1 < 30 && (s > KDEJ[j + 1][0] || (s === KDEJ[j + 1][0] && a >= KDEJ[j + 1][1]))) j++; return j + 1; }
  var kdeLoading = {};
  function kDeLoad(js, cb) {
    var need = js.filter(function (j) { return !(window.KDE && window.KDE[j]); }), left = need.length;
    if (!left) return cb();
    need.forEach(function (j) {
      if (!kdeLoading[j]) {
        kdeLoading[j] = [];
        var sc = document.createElement('script'); sc.src = 'koran/de' + j + '.js?v=de1';
        var fin = function () { var l = kdeLoading[j]; kdeLoading[j] = null; l.forEach(function (f) { f(); }); };
        sc.onload = fin; sc.onerror = fin; document.head.appendChild(sc);
      }
      kdeLoading[j].push(function () { if (--left === 0) cb(); });
    });
  }
  function kDeText(s, a) { var j = kDeJuz(s, a); return window.KDE && window.KDE[j] ? window.KDE[j][s + ':' + a] || '' : ''; }
  // Deutsch vorlesen (männliche Stimme wie im Rest der App); der gelesene Vers wird markiert
  function kDeSay(keys, el) {
    audio.pause();
    var txt = keys.map(function (k) { var q = k.split(':'); return kDeText(+q[0], +q[1]); });
    var urls = keys.map(function (k) { var q = k.split(':'); return 'koran/dt/' + q[0] + '/' + q[1] + '.mp3?v=dt1'; });
    TTS.start(txt, el, function (b) {
      [].forEach.call(app.querySelectorAll('.ktv.rd'), function (e) { e.classList.remove('rd'); });
      if (b < 0 || !keys[b]) return;
      var e = app.querySelector('.ktv[data-a="' + keys[b] + '"]'); if (e) { e.classList.add('rd'); if (keys.length > 1 && e.scrollIntoView) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    }, urls);
  }
  function kTrFill(p) {
    var box = document.getElementById('k-trl'); if (!box) return;
    var A = kPageAyahs(p), js = [];
    A.forEach(function (x) { var j = kDeJuz(x[0], x[1]); if (js.indexOf(j) < 0) js.push(j); });
    kDeLoad(js, function () {
      if (K.page !== p || !document.getElementById('k-trl')) return;
      var h = '<div class="ktrt"><h3 class="ktrh">Bedeutung auf Deutsch</h3><button class="kbtn" id="k-trall"><span class="play" aria-hidden="true">▶</span> Seite auf Deutsch anhören</button></div><div class="ktrb">';
      A.forEach(function (x) {
        h += '<p class="ktv" data-a="' + x[0] + ':' + x[1] + '" role="button"><button class="ktsay" data-a="' + x[0] + ':' + x[1] + '" aria-label="Vers ' + x[0] + ':' + x[1] + ' auf Deutsch anhören">▶</button><span class="ktn">' + esc(sname(x[0])) + ' ' + x[0] + ':' + x[1] + '</span> ' + esc(kDeText(x[0], x[1])) + '</p>';
      });
      h += '<p class="ktrq">Übersetzung: Frank Bubenheim und Nadeem Elyas (King-Fahd-Komplex, Medina). Eine Übersetzung gibt die Bedeutung wieder, sie ersetzt den arabischen Wortlaut nicht.</p></div>';
      box.innerHTML = h; kPaint();
    });
  }
  function kPageAyahs(p) {
    if (KDIY) return kStartList(p);
    var out = [], seen = {}, L = window.MUSHAF[kSetOf(p)].pages[p];
    L.forEach(function (l) { if (l[0] === 'l') l[1].forEach(function (t) { var k = t[1] + ':' + t[2]; if (!seen[k]) { seen[k] = 1; out.push([t[1], t[2]]); } }); });
    return out;
  }
  function kPageOf(s, a) {
    if (!KSURA[s] || a < 1 || a > KSURA[s][1]) return 0;
    var lo = 0, hi = KSTART.length - 1;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1, x = KSTART[mid]; if (x[0] < s || x[0] === s && x[1] <= a) lo = mid; else hi = mid - 1; }
    return lo + 1;
  }
  function kJuz(p) { var k = kSetOf(p); return k ? KSETS[k].juz : 0; }
  // Seite zeigen; liegt sie in einem anderen Juz, erst dessen Datei laden
  function kShow(p, dir, then) {
    var set = kSetOf(p); if (!set) return;
    if (kReady(set)) { K.set = set; kRender(p, dir); if (then) then(); return; }
    kLoadAny(set, function (ok) {
      if (!ok) { app.innerHTML = '<div class="stale"><b>Diese Koran-Seite konnte nicht geladen werden.</b> Bitte Internetverbindung prüfen.</div>'; return; }
      K.set = set; kRender(p, dir); if (then) then();
    });
  }
  function kPrefetch(p) {
    [p + 2, p - 2].forEach(function (q) { var k = kSetOf(q); if (k && k !== K.set && !kReady(k)) kLoadAny(k, function () {}); });
  }
  function kPageSuras(p) { var o = []; kPageAyahs(p).forEach(function (x) { if (o.indexOf(x[0]) < 0) o.push(x[0]); }); return o; }
  function kSave() { if (K.page) store('elifba-k', JSON.stringify({ p: K.page, s: K.sel ? K.sel[0] : 0, a: K.sel ? K.sel[1] : 0 })); }

  function kLine(l, p) {
    if (l[0] === 'h') return '<div class="ml mh-s"><button class="ksura" data-s="' + l[1] + '" aria-label="Sure ' + esc(sname(l[1])) + ' anhören"><span class="ar">سُورَةُ ' + (KNAME_AR[l[1]] || '') + '</span></button></div>';
    if (l[0] === 'b') return '<div class="ml mb-s"><button class="kbas mp1" data-s="' + l[1] + '" aria-label="Basmala anhören">' + window.MUSHAF[K.set].basmala.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</button></div>';
    var short = l[2] < K.max * 0.8;
    return '<div class="ml' + (short ? ' short' : '') + '">' + l[1].map(function (t) {
      return '<span class="t' + (t[3] ? ' e' : '') + '" data-a="' + t[1] + ':' + t[2] + '">' + t[0] + '</span>';
    }).join('') + '</div>';
  }
  function kFit() {
    var pg = app.querySelector('.mpage'); if (!pg || KDIY) return;
    var w = pg.parentNode.clientWidth - 2 * 12, top = document.querySelector('.top');
    var hAvail = window.innerHeight - (top ? top.offsetHeight : 0) - 190;
    var fw = w / K.max, fh = hAvail / (15 * 1.8);
    pg.style.setProperty('--kw', K.max.toFixed(3));
    pg.style.fontSize = Math.max(12, Math.min(fw, Math.max(26, fh), 44)).toFixed(2) + 'px';
  }
  window.addEventListener('resize', kFit);

  function kTitle(p) {
    var su = kPageSuras(p).filter(function (s) { return KSURA[s] && KSURA[s][0] <= p; });
    return su.map(sname).join(' · ');
  }
  // Seite 1 und 2 haben im Mushaf nur 8 Zeilen, mittig: leere Zeilen davor und danach
  function kPad(n, after) { var k = 15 - n; if (k <= 0) return ''; k = after ? k - (k >> 1) : k >> 1; return new Array(k + 1).join('<div class="ml"></div>'); }
  function kNav(p, n) {
    return '<div class="knav' + (n ? ' knav2' : '') + '"><button class="kpn" id="k-next' + n + '"' + (p >= KLAST ? ' disabled' : '') + '>‹ Nächste Seite</button>' +
      '<button class="kpos" id="k-pos' + n + '" aria-label="Seite wählen">' + p + ' <small>/ ' + KLAST + '</small></button>' +
      '<button class="kpn" id="k-prev' + n + '"' + (p <= 1 ? ' disabled' : '') + '>Vorherige ›</button></div>';
  }
  function kRender(p, dir) {
    K.page = p; var set = K.set;
    var L = KDIY ? null : window.MUSHAF[set].pages[p];
    var bm = kBms().indexOf(p) > -1;
    var h = '<div class="ktop"><a class="kround" href="koran/#" aria-label="Start">' + kic('home') + '</a><span class="ksp"></span>' +
      '<button class="kpill" id="k-juz" aria-label="Juz wählen">' + kJuz(p) + '. Juz</button>' +
      '<button class="kpill" id="k-pg" aria-label="Seite wählen">' + p + '</button>' +
      '<button class="kround' + (bm ? ' on' : '') + '" id="k-bm" aria-pressed="' + bm + '" aria-label="' + (bm ? 'Lesezeichen entfernen' : 'Lesezeichen setzen') + '">' + kic(bm ? 'bmon' : 'bm') + '</button></div>' +
      '<div class="kbot"><button class="kround' + (KTR ? ' on' : '') + '" id="k-tr" aria-pressed="' + KTR + '" aria-label="Deutsche Bedeutung">' + kic('doc') + '</button>' +
      '<a class="kround" href="koran/#suren" aria-label="Suren">' + kic('list') + '</a>' +
      '<button class="kround" id="k-view" aria-label="Ansicht und Anhören">' + kic('book') + '</button>' +
      '<button class="kround" id="k-page" aria-label="Seite anhören">' + kic('play') + '</button></div>' +
      '<div class="steplist ksheet kview" id="k-vsheet" hidden><div class="sl-in"><b>Ansicht und Anhören</b>' +
      '<div class="ktools"><button class="kbtn" id="k-page2"><span class="play" aria-hidden="true">▶</span> Seite anhören</button>' +
      '<button class="kbtn" id="k-sura"><span class="play" aria-hidden="true">▶</span> Sure anhören</button>' +
      '<button class="kbtn" id="k-range"><span class="play" aria-hidden="true">▶</span> Von … bis</button>' +
      '<button class="kbtn kfont' + (PREF.tj ? ' on' : '') + '" id="k-col" aria-pressed="' + PREF.tj + '">Tajwīd-Farben</button>' +
      '<button class="kbtn kfont" id="k-font" aria-label="Schrift wechseln">' + (KDIY ? 'Schrift: Diyanet' : 'Schrift: Medina') + '</button>' +
      (KDIY ? '<button class="kbtn kfont' + (KBOOK ? ' on' : '') + '" id="k-book" aria-pressed="' + KBOOK + '">Wie im Buch</button>' : '') +
      '<button class="kbtn kfont' + (KTR ? ' on' : '') + '" id="k-tr2" aria-pressed="' + KTR + '">Deutsch</button>' +
      (KDIY ? '<span class="kzoom"><button class="kbtn kz" id="k-zm" aria-label="Schrift kleiner"' + (KZOOM <= 1 ? ' disabled' : '') + '>A−</button><button class="kbtn kz" id="k-zp" aria-label="Schrift größer"' + (KZOOM >= 3 ? ' disabled' : '') + '>A+</button></span>' : '') + '</div>' +
      '<button class="sl-x" id="k-vx">Schließen</button></div></div>' +
      '<h1 class="vh">' + esc(kTitle(p)) + ', Seite ' + p + '</h1>' +
      '<div class="mwrap"><div class="mpage' + (dir ? ' turn' + (dir > 0 ? 'n' : 'p') : '') + '" dir="rtl" lang="ar">' + (KDIY ? (KBOOK && window.DIYL && window.DIYL[set] ? kDiyBook(p) : kDiyPage(p)) : kPad(L.length, 0) + L.map(function (l) { return kLine(l, p); }).join('') + kPad(L.length, 1)) +
      '<div class="mno' + (p % 2 ? ' odd' : ' even') + '">' + arnum(p) + '</div></div></div>' + kNav(p, '') + kLegend() + (KTR ? '<div class="ktr" id="k-trl" lang="de"></div>' : '') +
      kNav(p, '2') +
      '<p class="hint kh">' + (KDIY ? 'Tipp auf die Versrosette, dann wird der Vers sofort vorgelesen. Tipp auf den Text, um ihn zu markieren. A+ vergrößert die Schrift.' : 'Tipp auf einen Vers, dann kannst du ihn anhören und markieren. Zum Umblättern nach rechts wischen.') + '</p>';
    app.innerHTML = h;
    app.querySelector('.mpage').className += KDIY ? ' dpage' + (KBOOK ? ' book' : '') + (p <= (KDIY ? 0 : 2) ? ' p12' : '') : ' mp' + p;
    if (KDIY) kFitD(); else kFit(); kPaint(); kSave(); kPrefetch(p); if (KTR) kTrFill(p);
    document.title = 'Koran · Seite ' + p + ' · Elif Ba Ikra';
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#p' + p);
  }
  function kPaint() {
    var marks = kMarks(), sel = K.sel ? K.sel[0] + ':' + K.sel[1] : '', pl = K.list && K.idx >= 0 && K.list[K.idx] && !K.list[K.idx].bas ? K.list[K.idx].s + ':' + K.list[K.idx].a : '';
    [].forEach.call(app.querySelectorAll('.mpage .t'), function (el) {
      var a = el.dataset.a;
      el.classList.toggle('sel', a === sel); el.classList.toggle('pl', a === pl); el.classList.toggle('mk', marks.indexOf(a) > -1);
    });
    [].forEach.call(app.querySelectorAll('.ktv'), function (el) { var a = el.dataset.a; el.classList.toggle('sel', a === sel); el.classList.toggle('pl', a === pl); });
    var basPl = K.list && K.idx >= 0 && K.list[K.idx] && K.list[K.idx].bas ? K.list[K.idx].s : 0;
    [].forEach.call(app.querySelectorAll('.kbas'), function (el) { el.classList.toggle('pl', +el.dataset.s === basPl); });
    kBar();
  }
  function kGo(p, dir) {
    if (p < 1 || p > KLAST || p === K.page) return;
    kShow(p, dir, function () { window.scrollTo(0, 0); });
  }

  /* Abspielen: Liste aus Versen; vor Vers 1 einer Sure die Basmala (eigene Aufnahme 1:1) */
  function kItems(from, untilS, untilA, withBas) {
    var out = [], s = from[0], a = from[1];
    while (true) {
      if (!KSURA[s] || a > KSURA[s][1]) break;
      if (a === 1 && withBas && s !== 9 && s !== 1) out.push({ bas: true, s: s });
      out.push({ s: s, a: a });
      if (s === untilS && a === untilA) break;
      a++; if (a > KSURA[s][1]) { if (untilS === s) break; s++; a = 1; if (!KSURA[s]) break; }
    }
    return out;
  }
  function kStart(list, label) {
    K.list = list; K.idx = 0; K.label = label;
    var urls = list.map(function (x) { return x.bas ? kUrl(1, 1) : kUrl(x.s, x.a); });
    current = null;
    play(urls, '', KREC, document.createElement('span'));
    onStep = function (left) {
      if (left < 0) { K.idx = -1; kPaint(); return; }
      K.idx = list.length - 1 - left; kFollow();
    };
    kFollow();
  }
  function kFollow() {
    var x = K.list && K.list[K.idx]; if (!x) { kPaint(); return; }
    var p = x.bas ? KSURA[x.s] && KSURA[x.s][0] : kPageOf(x.s, x.a);
    if (!x.bas) K.sel = [x.s, x.a];
    if (p && p !== K.page) { kShow(p, p > K.page ? 1 : -1, kFollowScroll); return; }
    kFollowScroll();
  }
  function kFollowScroll() {
    kSave(); kPaint();
    var el = app.querySelector('.mpage .pl');
    if (el) { var r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > window.innerHeight - 170) window.scrollTo({ top: r.top + window.scrollY - window.innerHeight * 0.35, behavior: 'smooth' }); }
  }
  function kStop() { audio.pause(); K.list = null; K.idx = -1; onStep = null; }
  function kOne(s, a) { kStart([{ s: s, a: a }], kRef(s, a)); }

  /* Leiste unten: Vers ausgewählt oder Wiedergabe läuft */
  /* ---------- Koran-Reiter: runder Knopf mit Hören / Rezitieren / Test (öffnet den Reiter Rezitieren an derselben Stelle) ---------- */
  function kQuick() {
    if (document.getElementById('kq')) return;
    var I = {
      play: '<path d="M8 5.5v13l10.5-6.5z" class="f"/>',
      mic: '<rect x="9" y="3" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
      eyeoff: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20 20 4"/>',
      test: '<path d="M9 4h6M9 4a2 2 0 0 0-2 2H5.5v14.5h13V6H17a2 2 0 0 0-2-2"/><path d="M8.5 13l2.3 2.3 4.7-4.8"/>',
      learn: '<path d="M3 8.5 12 4l9 4.5-9 4.5z"/><path d="M7 10.6V15c0 1.6 2.2 3 5 3s5-1.4 5-3v-4.4"/>',
      x: '<path d="M6 6l12 12M18 6 6 18"/>'
    };
    function ic(n) { return '<span class="hz-ic"><svg viewBox="0 0 24 24">' + I[n] + '</svg></span>'; }
    var d = document.createElement('div'); d.id = 'kq'; d.className = 'kq';
    d.innerHTML = '<div class="hz-menu" id="kq-menu" hidden>' +
      '<button data-m="listen"><span>Hören</span>' + ic('play') + '</button>' +
      '<button data-m="recite"><span>Rezitieren</span>' + ic('mic') + '</button>' +
      '<button data-m="hide"><span>Verdeckt rezitieren</span>' + ic('eyeoff') + '</button>' +
      '<button data-m="test"><span>Test</span>' + ic('test') + '</button>' +
      '<button data-m="learn"><span>Auswendig lernen</span>' + ic('learn') + '</button></div>' +
      '<button class="hz-fab" id="kq-fab" aria-label="Hören, Rezitieren, Test" aria-expanded="false">' + ic('mic') + '</button>';
    document.body.appendChild(d);
    var menu = d.querySelector('#kq-menu'), fab = d.querySelector('#kq-fab');
    function close() { menu.hidden = true; fab.innerHTML = ic('mic'); fab.setAttribute('aria-expanded', 'false'); }
    fab.onclick = function () {
      if (!menu.hidden) { close(); return; }
      menu.hidden = false; fab.innerHTML = ic('x'); fab.setAttribute('aria-expanded', 'true');
    };
    menu.onclick = function (ev) {
      var b = ev.target.closest('button[data-m]'); if (!b) return;
      close(); audio.pause(); TTS.stop();
      var x = K.sel || (KSTART[(K.page || 1) - 1]) || [1, 1];
      try { sessionStorage.setItem('elifba-h-go', b.dataset.m); } catch (e) {}
      location.href = 'rezitieren/#a' + x[0] + ':' + x[1];
    };
    document.addEventListener('click', function (ev) { if (!menu.hidden && ev.target.isConnected && !d.contains(ev.target)) close(); });
  }
  function kBar() {
    var bar = document.getElementById('kplayer'); if (!bar) return;
    var x = K.sel, playing = K.list && K.idx >= 0;
    if (!x && !playing) { bar.hidden = true; document.body.style.setProperty('--kph', '0px'); return; }
    bar.hidden = false;
    requestAnimationFrame(function () { document.body.style.setProperty('--kph', (bar.hidden ? 0 : bar.offsetHeight) + 'px'); });
    var cur = playing ? K.list[K.idx] : null;
    var t = cur && cur.bas ? 'Basmala · vor ' + sname(cur.s) : x ? kRef(x[0], x[1]) : '';
    var marked = x && kMarks().indexOf(x[0] + ':' + x[1]) > -1;
    bar.querySelector('.kp-t').textContent = t;
    var vr = x ? kVerseRules(x[0], x[1]) : '';
    bar.querySelector('.kp-s').textContent = playing ? (K.list.length > 1 ? K.label + ' · ' : '') + KREC + (audio.paused ? ' · pausiert' : '') : (vr || 'Vers ausgewählt');
    var pb = bar.querySelector('#kp-play'); pb.textContent = playing && !audio.paused ? '❚❚' : '▶'; pb.setAttribute('aria-label', playing && !audio.paused ? 'Pause' : 'Vers anhören');
    var mb = bar.querySelector('#kp-mark'); mb.classList.toggle('on', !!marked); mb.textContent = marked ? '★ Markiert' : '☆ Markieren'; mb.disabled = !x;
    bar.querySelector('#kp-rate').textContent = (rate === 1 ? '1' : rate === 0.75 ? '¾' : '½') + '×';
  }
  function kNeighbour(d) {
    var x = K.sel; if (!x) return null;
    var s = x[0], a = x[1] + d;
    if (a < 1) { s--; if (!KSURA[s] || !kSetOf(KSURA[s][0])) return null; a = KSURA[s][1]; }
    if (a > KSURA[s][1]) { s++; a = 1; }
    if (!KSURA[s] || !kPageOf(s, a)) return null;
    return [s, a];
  }
  function kSelect(s, a, andPlay) {
    K.sel = [s, a]; var p = kPageOf(s, a);
    if (p && p !== K.page) kShow(p, p > K.page ? 1 : -1);
    kSave(); kPaint();
    if (andPlay) kOne(s, a);
  }

  function kBindPage() {
    app.onclick = function (ev) {
      var lg = ev.target.closest('.klg-i');
      if (lg) {
        var box = app.querySelector('.klg-d'), on = lg.getAttribute('aria-expanded') === 'true';
        [].forEach.call(app.querySelectorAll('.klg-i'), function (b) { b.setAttribute('aria-expanded', 'false'); });
        if (on) { box.hidden = true; return; }
        lg.setAttribute('aria-expanded', 'true'); var rr = D.rules[lg.dataset.k] || {};
        box.innerHTML = '<b style="color:' + rr.color + '">' + esc(lg.dataset.k) + ' · ' + esc(rr.name || '') + '</b><p>' + esc(KDESC[lg.dataset.k] || rr.short || '') + '</p>';
        box.hidden = false; return;
      }
      var dn = ev.target.closest('.mpage .dn, .mpage .t.e');
      if (dn) { var q = dn.dataset.a.split(':'); kSelect(+q[0], +q[1], true); return; }
      var t = ev.target.closest('.mpage .t');
      if (t) { var k = t.dataset.a.split(':'); var same = K.sel && K.sel[0] === +k[0] && K.sel[1] === +k[1]; kSelect(+k[0], +k[1], false); if (same) kOne(+k[0], +k[1]); return; }
      var ks = ev.target.closest('.ktsay');
      if (ks) { kDeSay([ks.dataset.a], ks); return; }
      var tg = ev.target.closest('#k-trtog');
      if (tg) { var tb = app.querySelector('.ktrb'), o = tb.hidden; tb.hidden = !o; tg.setAttribute('aria-expanded', String(o)); store('elifba-k-tropen', o ? '1' : '0'); return; }
      if (ev.target.closest('#k-trall')) { kDeSay(kPageAyahs(K.page).map(function (x) { return x[0] + ':' + x[1]; }), document.getElementById('k-trall')); return; }
      var tv = ev.target.closest('.ktv');
      if (tv) { var kq = tv.dataset.a.split(':'); var same2 = K.sel && K.sel[0] === +kq[0] && K.sel[1] === +kq[1]; kSelect(+kq[0], +kq[1], false); if (same2) kOne(+kq[0], +kq[1]); var el2 = app.querySelector('.mpage .t[data-a="' + tv.dataset.a + '"]'); if (el2 && el2.scrollIntoView) el2.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      var hs = ev.target.closest('.ksura'); if (hs) { var s = +hs.dataset.s; kStart(kItems([s, 1], s, KSURA[s][1], true), 'Ganze Sure ' + sname(s)); return; }
      var bs = ev.target.closest('.kbas'); if (bs) { K.sel = null; kStart([{ bas: true, s: +bs.dataset.s }], 'Basmala'); return; }
      var id = ev.target.closest('button, a') && ev.target.closest('button, a').id;
      var vs = document.getElementById('k-vsheet');
      if (vs && ev.target === vs) { vs.hidden = true; return; }
      if (id === 'k-view') { vs.hidden = false; return; }
      if (id === 'k-vx') { vs.hidden = true; return; }
      if (id === 'k-page2' || id === 'k-sura' || id === 'k-range') vs.hidden = true;
      if (id === 'k-page2') id = 'k-page';
      if (id === 'k-tr2') id = 'k-tr';
      if (id === 'k-bm') { var on = kBmToggle(K.page), bb = document.getElementById('k-bm'); bb.classList.toggle('on', on); bb.setAttribute('aria-pressed', String(on)); bb.setAttribute('aria-label', on ? 'Lesezeichen entfernen' : 'Lesezeichen setzen'); bb.innerHTML = kic(on ? 'bmon' : 'bm'); toastK(on ? 'Seite ' + K.page + ' gemerkt' : 'Lesezeichen entfernt'); return; }
      if (id === 'k-juz') { kPicker(); return; }
      if (id === 'k-pg') { kPageAsk(); return; }
      if (id === 'k-next' || id === 'k-next2') kGo(K.page + 1, 1);
      else if (id === 'k-prev' || id === 'k-prev2') kGo(K.page - 1, -1);
      else if (id === 'k-col') { PREF.tj = !PREF.tj; store('elifba-tj', PREF.tj ? '1' : '0'); applyPrefs(); if (KDIY) { var y = window.scrollY; kRender(K.page, 0); window.scrollTo(0, y); } else { var b = document.getElementById('k-col'); b.classList.toggle('on', PREF.tj); b.setAttribute('aria-pressed', String(PREF.tj)); } }
      else if (id === 'k-tr') { KTR = !KTR; store('elifba-ktr', KTR ? '1' : '0'); var y2 = window.scrollY; kRender(K.page, 0); window.scrollTo(0, y2); }
      else if (id === 'k-book') { KBOOK = !KBOOK; store('elifba-kbook', KBOOK ? '1' : '0'); kRender(K.page, 0); }
      else if (id === 'k-zm' || id === 'k-zp') {
        KZOOM = Math.max(1, Math.min(3, Math.round((KZOOM + (id === 'k-zp' ? 0.25 : -0.25)) * 100) / 100)); store('elifba-kzoom', String(KZOOM));
        kFitD(); var zm = document.getElementById('k-zm'), zp = document.getElementById('k-zp'); zm.disabled = KZOOM <= 1; zp.disabled = KZOOM >= 3;
        var w = app.querySelector('.mwrap'); if (w) w.scrollLeft = w.scrollWidth;
      }
      else if (id === 'k-font') { var kv = K.sel || KSTART[K.page - 1]; KDIY = !KDIY; store('elifba-kfont', KDIY ? 'd' : 'm'); kMode(); var pp = kPageOf(kv[0], kv[1]) || 1; K.page = 0; K.max = KMAX; kShow(pp, 0); }
      else if (id === 'k-page') { var A = kPageAyahs(K.page); kStart(kItems(A[0], A[A.length - 1][0], A[A.length - 1][1], true), 'Seite ' + K.page); }
      else if (id === 'k-sura') {
        var su = K.sel ? K.sel[0] : kPageSuras(K.page).filter(function (s) { return KSURA[s][0] === K.page; })[0] || kPageSuras(K.page)[0];
        if (!kPageOf(su, 1)) su = kPageSuras(K.page).filter(function (s) { return kPageOf(s, 1); })[0];
        if (!su) return;
        kStart(kItems([su, 1], su, KSURA[su][1], true), 'Ganze Sure ' + sname(su));
      }
      else if (id === 'k-pos' || id === 'k-pos2') kPicker();
      else if (id === 'k-range') kRange();
    };
  }
  // Surennamen, die auf einer Seite beginnen (ohne Seitendaten)
  function kStarts(p) { var o = []; for (var ss in KSURA) if (KSURA[ss][0] === p) o.push(sname(+ss)); return o.join(' · '); }
  function kPickTitle(p) { var x = KSTART[p - 1]; return kStarts(p) || (x ? sname(x[0]) + ' ' + x[0] + ':' + x[1] : ''); }
  /* Von–bis anhören: Sure und Vers frei wählen, auch über mehrere Suren; jeden Vers auf Wunsch mehrmals */
  function kRange() {
    var A = kPageAyahs(K.page), x = K.sel || A[0], last = kGet('elifba-k-range', null);
    var f = x, t = [x[0], KSURA[x[0]][1]], rep = last && last.r || 1;
    var v = document.createElement('div'); v.className = 'steplist';
    var suraOpts = function (sel) { var o = ''; for (var i = 1; i <= 114; i++) o += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + i + ' · ' + esc(sname(i)) + '</option>'; return o; };
    var ayaOpts = function (s, sel) { var o = ''; for (var i = 1; i <= KSURA[s][1]; i++) o += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>Vers ' + i + '</option>'; return o; };
    v.innerHTML = '<div class="sl-in krange"><b>Von … bis anhören</b>' +
      '<label>Von</label><div class="krow"><select id="kr-fs">' + suraOpts(f[0]) + '</select><select id="kr-fa">' + ayaOpts(f[0], f[1]) + '</select></div>' +
      '<label>Bis</label><div class="krow"><select id="kr-ts">' + suraOpts(t[0]) + '</select><select id="kr-ta">' + ayaOpts(t[0], t[1]) + '</select></div>' +
      '<label>Jeden Vers</label><div class="krow"><select id="kr-r">' + [1, 2, 3, 5, 7, 10].map(function (n) { return '<option value="' + n + '"' + (n === rep ? ' selected' : '') + '>' + n + '× anhören</option>'; }).join('') + '</select></div>' +
      '<p class="kr-msg" aria-live="polite"></p>' +
      '<button class="kr-go">▶ Abspielen</button><button class="sl-x">Schließen</button></div>';
    document.body.appendChild(v);
    var $ = function (id) { return v.querySelector('#' + id); };
    $('kr-fs').onchange = function () { var s = +this.value; $('kr-fa').innerHTML = ayaOpts(s, 1); if (+$('kr-ts').value < s) { $('kr-ts').value = s; $('kr-ta').innerHTML = ayaOpts(s, KSURA[s][1]); } };
    $('kr-ts').onchange = function () { var s = +this.value; $('kr-ta').innerHTML = ayaOpts(s, KSURA[s][1]); };
    v.onclick = function (ev) {
      if (ev.target.classList.contains('kr-go')) {
        var fs = +$('kr-fs').value, fa = +$('kr-fa').value, ts = +$('kr-ts').value, ta = +$('kr-ta').value, r = +$('kr-r').value;
        if (ts < fs || (ts === fs && ta < fa)) { v.querySelector('.kr-msg').textContent = '„Bis“ muss nach „Von“ liegen.'; return; }
        store('elifba-k-range', JSON.stringify({ r: r }));
        var items = kItems([fs, fa], ts, ta, true), out = [];
        items.forEach(function (it) { for (var i = 0; i < (it.bas ? 1 : r); i++) out.push(it); });
        v.remove();
        kStart(out, kRef(fs, fa) + ' bis ' + kRef(ts, ta) + (r > 1 ? ' · je ' + r + '×' : ''));
      } else if (ev.target === v || ev.target.classList.contains('sl-x')) v.remove();
    };
  }
  function kPicker() {
    var v = document.createElement('div'); v.className = 'steplist';
    var fill = function (set) {
      var S = KSETS[set];
      var h = '<div class="sl-in"><b>Seite wählen · ' + esc(S.name) + ' · Seite ' + S.from + ' bis ' + S.to + '</b>' +
        '<div class="kjnav"><button data-j="' + (S.juz - 1) + '"' + (S.juz <= 1 ? ' style="visibility:hidden"' : '') + '>‹ ' + (S.juz - 1) + '. Juz</button>' +
        '<button data-j="' + (S.juz + 1) + '"' + (S.juz >= 30 ? ' style="visibility:hidden"' : '') + '>' + (S.juz + 1) + '. Juz ›</button></div><div class="kgrid">';
      for (var p = S.from; p <= S.to; p++) h += '<button data-p="' + p + '"' + (p === K.page ? ' class="on"' : '') + '><b>' + p + '</b><small>' + esc(kPickTitle(p)) + '</small></button>';
      v.innerHTML = h + '</div><button class="sl-x">Schließen</button></div>';
    };
    fill(kSetOf(K.page));
    document.body.appendChild(v);
    v.onclick = function (ev) {
      var b = ev.target.closest('button[data-p]'), j = ev.target.closest('button[data-j]');
      if (b) { v.remove(); kGo(+b.dataset.p, +b.dataset.p > K.page ? 1 : -1); }
      else if (j) { fill(String(+j.dataset.j)); var sc = v.querySelector('.sl-in'); if (sc) sc.scrollTop = 0; }
      else if (ev.target === v || ev.target.classList.contains('sl-x')) v.remove();
    };
  }
  function kPlayerEl() {
    var bar = document.getElementById('kplayer'); if (bar) return bar;
    bar = document.createElement('div'); bar.id = 'kplayer'; bar.className = 'kplayer'; bar.hidden = true;
    bar.innerHTML = '<div class="kp-top"><div class="kp-i"><span class="kp-t"></span><span class="kp-s"></span></div>' +
      '<button class="kp-c" id="kp-mark">☆ Markieren</button><button class="kp-c kp-x" id="kp-x" aria-label="Schließen">✕</button></div>' +
      '<div class="kp-row"><button class="kp-b" id="kp-prev" aria-label="Vorheriger Vers">⏮</button>' +
      '<button class="kp-b" id="kp-again" aria-label="Vers noch einmal">↺</button>' +
      '<button class="kp-b kp-main" id="kp-play" aria-label="Vers anhören">▶</button>' +
      '<button class="kp-b" id="kp-next" aria-label="Nächster Vers">⏭</button>' +
      '<button class="kp-b kp-txt" id="kp-from" aria-label="Ab hier weiter anhören">Ab hier</button>' +
      '<button class="kp-b kp-txt" id="kp-rate" aria-label="Tempo">1×</button></div>';
    document.body.appendChild(bar);
    bar.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var playing = K.list && K.idx >= 0, x = K.sel;
      if (b.id === 'kp-x') { kStop(); K.sel = null; kPaint(); kSave(); }
      else if (b.id === 'kp-play') {
        if (playing) { if (audio.paused) audio.play(); else audio.pause(); }
        else if (x) kOne(x[0], x[1]);
      }
      else if (b.id === 'kp-again') { if (playing && K.list.length === 1 || !playing) { if (x) kOne(x[0], x[1]); } else { audio.currentTime = 0; audio.play(); } }
      else if (b.id === 'kp-prev' || b.id === 'kp-next') {
        var n = kNeighbour(b.id === 'kp-next' ? 1 : -1); if (!n) return;
        var cont = playing && K.list.length > 1;
        kSelect(n[0], n[1], false);
        if (cont) kStart(kItems(n, n[0], KSURA[n[0]][1], true), 'Ab ' + kRef(n[0], n[1]));
        else if (playing) kOne(n[0], n[1]);
      }
      else if (b.id === 'kp-from') { if (x) kStart(kItems(x, x[0], KSURA[x[0]][1], false), 'Ab ' + kRef(x[0], x[1])); }
      else if (b.id === 'kp-mark') {
        if (!x) return; var m = kMarks(), k = x[0] + ':' + x[1], i = m.indexOf(k);
        if (i > -1) m.splice(i, 1); else m.push(k);
        kSaveMarks(m); kPaint();
      }
      else if (b.id === 'kp-rate') { setRate(rate === 1 ? 0.75 : rate === 0.75 ? 0.5 : 1); kBar(); }
    };
    ['play', 'pause', 'ended'].forEach(function (e) { audio.addEventListener(e, function () { if (view === 'koran') setTimeout(kBar, 0); }); });
    // Lädt eine Versaufnahme nicht, derselbe Vers von al-Ḥuṣarī aus der zweiten Fassung (64 kbps)
    audio.addEventListener('error', function () {
      var src = audio.currentSrc || audio.src || '';
      if (view === 'koran' && src.indexOf(KAUDIO) === 0) { audio.src = KAUDIO2 + src.slice(KAUDIO.length); audio.playbackRate = rate; audio.play().catch(function () {}); }
    });
    return bar;
  }
  function kSwipe() {
    var sx = 0, sy = 0, st = 0;
    app.addEventListener('touchstart', function (e) { if (e.touches.length !== 1 || !e.target.closest('.mwrap')) { st = 0; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
    app.addEventListener('touchend', function (e) {
      if (!st || !K.page || (KDIY && KZOOM > 1)) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; st = 0;
      // wie in einem arabischen Buch: nach rechts wischen = nächste Seite
      if (Math.abs(dx) > 60 && Math.abs(dy) < 50) kGo(K.page + (dx > 0 ? 1 : -1), dx > 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (!K.page || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') kGo(K.page + 1, 1); else if (e.key === 'ArrowRight') kGo(K.page - 1, -1);
    });
  }

  /* ---------- Koran-Reiter im Aufbau einer Mushaf-App (Ertugrul 28.12.): schlicht weiß, schwarz umrandet ---------- */
  var KIC = {
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5"/>',
    bm: '<path d="M7 3.5h10v17l-5-3.6-5 3.6z"/>',
    bmon: '<path d="M7 3.5h10v17l-5-3.6-5 3.6z" fill="currentColor"/>',
    doc: '<path d="M6.5 3.5h7.5l4 4v13h-11.5z"/><path d="M14 3.5v4h4M9.5 12h5M9.5 15h5M9.5 18h3"/>',
    list: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12"/><circle cx="4.5" cy="6.5" r=".9" fill="currentColor"/><circle cx="4.5" cy="12" r=".9" fill="currentColor"/><circle cx="4.5" cy="17.5" r=".9" fill="currentColor"/>',
    lines: '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5V20M14.5 9h3.5M14.5 12h3.5M14.5 15h3.5"/>',
    page: '<path d="M8 4.5h8M6 6.5h12v14H6z"/><path d="M9.5 3.5v3M14.5 3.5v3M10 14h6M13.5 11.5 16 14l-2.5 2.5"/>',
    play: '<path d="M8.5 5.5v13l10-6.5z" fill="currentColor"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  function kic(n) { return '<svg class="kic" viewBox="0 0 24 24" aria-hidden="true">' + KIC[n] + '</svg>'; }
  function toastK(t) { var n = document.createElement('div'); n.className = 'toast'; n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2200); }
  function kBms() { var b = kGet('elifba-k-bm', []); return Array.isArray(b) ? b : []; }
  function kBmToggle(p) { var b = kBms(), i = b.indexOf(p); if (i > -1) b.splice(i, 1); else b.unshift(p); store('elifba-k-bm', JSON.stringify(b)); return i < 0; }
  function kSheet(html) {
    var v = document.createElement('div'); v.className = 'steplist ksheet';
    v.innerHTML = '<div class="sl-in">' + html + '<button class="sl-x">Schließen</button></div>';
    document.body.appendChild(v);
    v.addEventListener('click', function (ev) { if (ev.target === v || ev.target.classList.contains('sl-x')) v.remove(); });
    return v;
  }
  // Seite eingeben (1 bis 604)
  function kPageAsk() {
    var v = kSheet('<b>Seite öffnen</b><form class="kask"><input type="number" inputmode="numeric" min="1" max="' + KLAST + '" placeholder="1 bis ' + KLAST + '" aria-label="Seitenzahl"' + (K.page ? ' value="' + K.page + '"' : '') + '><button type="submit" class="kwide">Öffnen</button></form>');
    var f = v.querySelector('form'), inp = f.querySelector('input');
    setTimeout(function () { inp.focus(); inp.select && inp.select(); }, 50);
    f.onsubmit = function (e) { e.preventDefault(); var n = Math.round(+inp.value); if (!(n >= 1 && n <= KLAST)) { inp.focus(); return; } v.remove(); if (K.page) kGo(n, n > K.page ? 1 : -1); else location.hash = 'p' + n; };
  }
  // Suche: Surenname oder -nummer, Sure:Vers (z. B. 2:255) oder Seitenzahl
  function kSearch() {
    var v = kSheet('<b>Suchen</b><input class="kq-in" type="search" placeholder="Sure, z. B. Yāsīn, 36 oder 2:255" aria-label="Suche"><ul class="list ksres"></ul>');
    var inp = v.querySelector('input'), ul = v.querySelector('.ksres');
    var norm = function (t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u02bf\u02be'’ʿʾ\- ]/g, ''); };
    var row = function (href, num, t, small) { return '<li><a href="' + href + '"><span class="num">' + num + '</span><span class="t">' + esc(t) + '<small>' + esc(small) + '</small></span></a></li>'; };
    var run = function () {
      var q = inp.value.trim(), h = '', m;
      if ((m = /^(\d{1,3})\s*[:.,]\s*(\d{1,3})$/.exec(q)) && KSURA[m[1]] && +m[2] >= 1 && +m[2] <= KSURA[m[1]][1]) h += row('koran/#a' + (+m[1]) + ':' + (+m[2]), '→', kRef(+m[1], +m[2]), 'Vers öffnen');
      if (/^\d+$/.test(q) && +q >= 1 && +q <= KLAST) h += row('koran/#p' + (+q), '→', 'Seite ' + (+q), 'Seite öffnen');
      if (q) { var nq = norm(q), n = 0; for (var s = 1; s <= 114 && n < 30; s++) if (String(s) === q || norm(sname(s)).indexOf(nq) > -1 || (KNAME_AR[s] || '').indexOf(q) > -1) { h += row('koran/#s' + s, s, sname(s), KSURA[s][1] + ' Verse · Seite ' + KSURA[s][0]); n++; } }
      ul.innerHTML = h || (q ? '<li class="kempty">Nichts gefunden.</li>' : '');
    };
    inp.oninput = run; setTimeout(function () { inp.focus(); }, 50);
    ul.onclick = function (ev) { if (ev.target.closest('a')) v.remove(); };
  }
  // Menü: alle Reiter der App und die Einstellungen
  function kMenu() {
    var v = kSheet('<b>Elif Ba Ikra</b><ul class="list kmenu">' +
      [['./', 'Lektionen'], ['koran/', 'Koran'], ['rezitieren/', 'Rezitieren'], ['gebet/', 'Gebet'], ['dua/', 'Bittgebete'], ['vok/', 'Vokabeln'], ['nachhilfe/', 'Meine arabische Nachhilfe']].map(function (x) { return '<li><a href="' + x[0] + '"><span class="t">' + x[1] + '</span></a></li>'; }).join('') +
      '<li><button class="kmset"><span class="t">Einstellungen</span></button></li></ul>');
    v.querySelector('.kmset').onclick = function () { v.remove(); openSettings(); };
  }
  function kSub(title, body) {
    return '<div class="khbar"><a class="kround" href="koran/#" aria-label="Zurück zum Start">' + kic('back') + '</a><h1>' + esc(title) + '</h1><span class="kround ghost"></span></div>' + body;
  }
  function kHome(sub) {
    K.page = 0; K.sel = null; kBar();
    var last = kGet('elifba-k', null), marks = kMarks(), bms = kBms(), h = '';
    document.body.classList.toggle('khome', !sub);
    if (sub === 'suren') {
      h = '<ul class="list ksl">';
      for (var s = 1; s <= 114; s++) h += '<li><a href="koran/#s' + s + '"><span class="num">' + s + '</span><span class="t">' + esc(sname(s)) + '<small>' + KSURA[s][1] + ' Verse · Seite ' + KSURA[s][0] + '</small></span><span class="ar">' + KNAME_AR[s] + '</span></a></li>';
      h = kSub('Suren', h + '</ul>');
    } else if (sub === 'juz') {
      h = '<ul class="list kpl">';
      for (var j = 1; j <= 30; j++) { var S = KSETS[j], x = KSTART[S.from - 1]; h += '<li><a href="koran/#p' + S.from + '"><span class="num">' + j + '</span><span class="t">' + j + '. Juz<small>Seite ' + S.from + ' bis ' + S.to + ' · ab ' + esc(kRef(x[0], x[1])) + '</small></span></a></li>'; }
      h = kSub('Juz', h + '</ul>');
    } else if (sub === 'lz') {
      h = '<h2 class="ksub">Gemerkte Seiten</h2>' + (bms.length ? '<ul class="list">' + bms.map(function (p) { return '<li><a href="koran/#p' + p + '"><span class="num">' + p + '</span><span class="t">Seite ' + p + '<small>' + esc(kPickTitle(p)) + '</small></span></a></li>'; }).join('') + '</ul>' : '<p class="hint">Noch keine. Tipp in der Lese-Ansicht oben rechts auf das Lesezeichen.</p>') +
        '<h2 class="ksub">Markierte Verse</h2>' + (marks.length ? '<ul class="list kmk">' + marks.map(function (k) { var x = k.split(':'), p = kPageOf(+x[0], +x[1]); return '<li><a href="koran/#a' + k + '"><span class="num">★</span><span class="t">' + esc(kRef(+x[0], +x[1])) + '<small>' + (p ? 'Seite ' + p : '') + '</small></span></a></li>'; }).join('') + '</ul>' : '<p class="hint">Noch keine. Tipp auf einen Vers und dann auf „Markieren“.</p>');
      h = kSub('Lesezeichen', h);
    } else {
      h = '<div class="khbar"><button class="kround" id="kh-menu" aria-label="Menü">' + kic('menu') + '</button><span></span><button class="kround" id="kh-search" aria-label="Suchen">' + kic('search') + '</button></div>' +
        '<div class="khome-in"><div class="klogo"><svg class="klogo-i" viewBox="0 0 64 64" aria-hidden="true"><rect x="2.5" y="2.5" width="59" height="59" rx="13" fill="none" stroke="currentColor" stroke-width="2.6"/><text x="32" y="43" text-anchor="middle" font-size="30" fill="currentColor" style="font-family:KDiy,Amiri,serif">ا ب</text></svg><b>Elif Ba Ikra</b><small>Der Koran</small></div>' +
        '<nav class="kmain"><a href="koran/#suren">' + kic('list') + 'Suren</a>' +
        '<button id="kh-page">' + kic('page') + 'Seite</button>' +
        '<a href="koran/#juz">' + kic('lines') + 'Juz</a>' +
        '<a href="koran/#lz">' + kic('bmon') + 'Lesezeichen</a>' +
        '<a href="koran/#p' + (last && last.p ? last.p : 1) + '">' + kic('book') + 'Weiterlesen' + (last && last.p ? '<small>Seite ' + last.p + '</small>' : '') + '</a></nav></div>' +
        '<footer>Diyanet-Schrift: Shaikh Hamdullah Mushaf (Muhammet Abay), Text wie im Mushaf der Diyanet. Tajwīd-Stellen: cpfair/quran-tajweed (CC BY 4.0). Medina-Schrift: King-Fahd-Druckerei (Ausgabe 1441, über das Quranic Universal Library). Rezitation: ' + KREC + ' (everyayah.com).</footer>';
    }
    app.innerHTML = h; app.onclick = null;
    document.title = 'Koran · Elif Ba Ikra';
    window.scrollTo(0, 0);
    var b;
    if ((b = document.getElementById('kh-menu'))) b.onclick = kMenu;
    if ((b = document.getElementById('kh-search'))) b.onclick = kSearch;
    if ((b = document.getElementById('kh-page'))) b.onclick = kPageAsk;
  }
  function koranRoute() {
    var hsh = (location.hash || '').slice(1), m, p = 0, sel = null;
    if ((m = /^p(\d+)$/.exec(hsh))) p = +m[1];
    else if ((m = /^s(\d+)$/.exec(hsh)) && KSURA[m[1]]) p = KSURA[m[1]][0];
    else if ((m = /^a(\d+):(\d+)$/.exec(hsh)) && KSURA[m[1]]) { sel = [+m[1], +m[2]]; p = kPageOf(sel[0], sel[1]) || KSURA[m[1]][0]; }
    var set = kSetOf(p);
    if (!set) { kHome(/^(suren|juz|lz)$/.test(hsh) ? hsh : ''); return; }
    document.body.classList.remove('khome');
    app.innerHTML = '<p class="hint kload">Seite wird geladen …</p>';
    kLoadAny(set, function (ok) {
      if (!ok) { app.innerHTML = '<div class="stale"><b>Die Koran-Seiten fehlen (' + esc(KSETS[set].file) + ').</b> Beim Hochladen auf GitHub muss der Ordner „koran“ mit allen 31 Dateien dabei sein. Ohne Internet gehen nur die Seiten, die schon einmal geladen wurden.</div>'; return; }
      K.set = set; K.max = KMAX;
      K.sel = sel; kBindPage(); kRender(p, 0);
    });
  }
  function koranPage() {
    kPlayerEl(); kSwipe();
    document.getElementById('player').classList.add('koff');
    window.addEventListener('hashchange', function () { if (!/^#p\d+$/.test(location.hash) || +location.hash.slice(2) !== K.page) koranRoute(); });
    koranRoute();
  }

  /* ---------- Sprung zu einer Übung (QR-Code neben der Aufgabe im Heft) ---------- */
  function exercise() {
    var k = (location.hash || '').replace('#', '');
    if (!k) return;
    var el = document.getElementById(k) || document.getElementById(k.replace(/-\d+$/, '')) || document.getElementById('heft');
    if (!el) return;
    if (el.classList.contains('hs')) el.classList.add('hl');
    setTimeout(function () { scrollToId(el.id); }, 120);
  }
  window.addEventListener('hashchange', function () { if (view !== 'koran') exercise(); });

  /* ---------- Übersicht: sechs Stufen zum Aufklappen, die aktuelle ist offen ---------- */
  var STAGES = [
    { t: 'Erste Schritte', d: 'Tajwīd, Istiʿāḏa, Basmala, Buchstaben', from: 0, to: 1 },
    { t: 'Lesen lernen', d: 'Rā’, Dehnung, Sukūn, Shadda', from: 2, to: 9 },
    { t: 'Dehnung und Nūn-Regeln', d: 'Madd, Tanwīn, Idghām, Iqlāb, Ikhfā’', from: 10, to: 17 },
    { t: 'Weitere Regeln', d: 'Qalqala, Mīm sākina, Verschmelzen', from: 18, to: 25 },
    { t: 'Besondere Zeichen', d: 'Kurze Sonderfälle im Muṣḥaf', from: 26, to: 31 },
    { t: 'Wissen und Praxis', d: 'Anhalten, einzelne Buchstaben, zehn Suren', from: 32, to: 36 }
  ];
  function overview() {
    var done = getDone(), n = D.lessons.filter(function (l) { return done[l.id]; }).length;
    var last = lastPos(), nextL = D.lessons.filter(function (l) { return !done[l.id]; })[0] || null;
    var go = last && !done[last.L.id] ? last.L : (nextL || D.lessons[0]);
    var h = '<div class="hero"><span class="ar">اِقْرَأْ</span><h1>Elif Ba Ikra</h1>' +
      '<a class="resume" href="l/' + go.id + '/"><b>' + (last ? 'Weiter lernen' : 'Jetzt anfangen') + '</b><small>' + (go.id ? 'Lektion ' + go.id + ' · ' : '') + esc(go.title) + '</small></a>' +
      '<div class="progress"><i style="width:' + Math.round(100 * n / D.lessons.length) + '%"></i></div><small>' + n + ' von ' + D.lessons.length + ' Lektionen geschafft</small></div>';
    STAGES.forEach(function (st, si) {
      var ls = D.lessons.filter(function (L) { return L.id >= st.from && L.id <= st.to; });
      var k = ls.filter(function (L) { return done[L.id]; }).length, open = ls.indexOf(go) > -1, all = k === ls.length;
      h += '<details class="stage' + (all ? ' full' : '') + '"' + (open ? ' open' : '') + '><summary><span class="sn">' + (all ? '✓' : si + 1) + '</span><span class="st"><b>' + esc(st.t) + '</b><small>' + esc(st.d) + '</small></span>' +
        '<span class="sc">' + k + '/' + ls.length + '</span></summary><ul class="list">';
      ls.forEach(function (L) {
        var c = (L.rules && L.rules.length && D.rules[L.rules[0]]) ? D.rules[L.rules[0]].color : '#111';
        var seg = L.title.split(' · '), main = seg.length > 1 ? seg.slice(1).join(' · ') : seg[0], sub = seg.length > 1 ? seg[0] + ' · ' : '';
        h += '<li class="' + (done[L.id] ? 'ok' : '') + (L === go ? ' now' : '') + '"><a href="l/' + L.id + '/"><span class="num" style="--c:' + c + '">' + (done[L.id] ? '✓' : (L.id || 'E')) + '</span><span class="t">' + esc(main) +
          '<small>' + esc(sub) + 'S. ' + L.pages[0] + (L.pages[1] !== L.pages[0] ? '–' + L.pages[1] : '') + (L === go ? ' · <b>Als Nächstes</b>' : '') + '</small></span><span class="ar">' + L.ar + '</span></a></li>';
      });
      h += '</ul></details>';
    });
    app.innerHTML = h + '<footer>Dein Fortschritt wird nur auf diesem Gerät gespeichert.</footer>';
  }

  var id = document.body.dataset.lesson, view = document.body.dataset.view || '';
  var q = new URLSearchParams(location.search).get('l');
  if (id === '' && q !== null) id = q;
  var L = id === '' || id === undefined ? null : D.lessons.filter(function (x) { return String(x.id) === String(id); })[0];
  // alte Koran-Links ohne „koran/“ (z. B. …/elif-ba/#p1) auf die Koran-Seite umleiten
  if (view !== 'koran' && view !== 'hifz' && /^#(p\d+|s\d+|a\d+:\d+)$/.test(location.hash)) { location.replace('koran/' + location.hash); return; }
  if (view === 'koran') { topBar('koran'); koranPage(); kQuick(); kPinch(function () { var zm = document.getElementById('k-zm'), zp = document.getElementById('k-zp'); if (zm) zm.disabled = KZOOM <= 1; if (zp) zp.disabled = KZOOM >= 3; }); }
  else if (view === 'dua' && window.DUAS) {
    // Bittgebete (dua/dua.js, Ḥiṣn al-Muslim): Diyanet-Schrift über kWords mit eigenem Satz 'h'
    topBar('dua');
    window.DUAS({ esc: esc, store: store, kArNum: kArNum,
      qWords: function (k) { var o = K.set; K.set = 'h'; var r = kWords(k).w; K.set = o; return r; },
      stopOthers: function () { audio.pause(); TTS.stop(); } });
  }
  else if (view === 'vok' && window.VOK) {
    // Vokabeln (vok/vok.js): häufigste Koranwörter, Diyanet-Schrift über kWords mit eigenem Satz 'v'
    topBar('vok');
    window.VOK({ esc: esc, store: store, sname: sname, kArNum: kArNum,
      qWords: function (k) { var o = K.set; K.set = 'v'; var r = kWords(k).w; K.set = o; return r; },
      stopOthers: function () { audio.pause(); TTS.stop(); } });
  }
  else if (view === 'nh' && window.NH) {
    // Meine arabische Nachhilfe (nachhilfe/nh.js): Themen aus Ertugruls Arabischunterricht, Diyanet-Schrift über kWords mit eigenem Satz 'n'
    topBar('nh');
    window.NH({ esc: esc, store: store, sname: sname, say: say, playClip: playClip,
      qWords: function (k) { var o = K.set; K.set = 'n'; var r = kWords(k).w; K.set = o; return r; },
      stopTTS: function () { TTS.stop(); },
      stopOthers: function () { audio.pause(); TTS.stop(); } });
  }
  else if (view === 'hifz' && window.HIFZ && window.HMATCH) {
    // Reiter „Rezitieren“ (rezitieren/hifz.js): immer Diyanet-Mushaf, nutzt die Koran-Funktionen von hier
    topBar('hifz');
    KDIY = true; kMode(); K.max = KMAX;
    window.HIFZ({ app: app, esc: esc, store: store, sname: sname, arnum: arnum, kArNum: kArNum, D: D, K: K, PREF: PREF, applyPrefs: applyPrefs, openSettings: openSettings,
      KSURA: function () { return KSURA; }, KLAST: KLAST, KNAME_AR: KNAME_AR, KDRULE: KDRULE, KDESC: KDESC, KMED: KMED, KREC: KREC,
      kSetOf: kSetOf, kLoadD: kLoadD, kWords: kWords, kDiyBook: kDiyBook, kFitD: kFitD, kPageOf: kPageOf, kStartList: kStartList, kJuz: kJuz,
      kDeLoad: kDeLoad, kDeText: kDeText, kDeJuz: kDeJuz, kDeSay: kDeSay,
      juzRange: function (j) { var a = KSTART[KJUZ[j - 1] - 1], b = KJUZ[j] <= KLAST ? KSTART[KJUZ[j] - 1] : [115, 1], s = b[0], n = b[1] - 1; if (n < 1) { s--; n = KSURA[s][1]; } return [a[0] + ':' + a[1], s + ':' + n]; },
      zoom: function (v) { if (v !== undefined) KZOOM = v; return KZOOM; }, pinch: kPinch,
      stopOthers: function () { audio.pause(); TTS.stop(); } });
  }
  else if (view === 'gebet' && window.GEBET) {
    // Gebet-Reiter (gebet.js): nutzt Diyanet-Schrift, Vorlesestimme und Hilfsfunktionen von hier
    topBar('gebet');
    window.GEBET({ esc: esc, store: store, say: say, sname: sname, kArNum: kArNum,
      qWords: function (k) { var o = K.set; K.set = 'g'; var r = kWords(k).w; K.set = o; return r; },
      stopOthers: function () { audio.pause(); TTS.stop(); } });
  }
  else if (L) { topBar(''); lessonPage(L); }
  else { topBar('lektionen'); overview(); }
})();
