/* Lernteil: eigene Sätze, angelehnt an die Reihenfolge von Madinah-Kurs Band 1
   und die Themen von al-ʿArabiyya bayna Yadayk 1. Keine Texte aus den Büchern kopiert. */
window.IQRA_LEKTIONEN = [
{ id: 1, de: 'Begrüßung und Vorstellen', ar: 'التَّحِيَّةُ وَالتَّعَارُفُ', book: 'Bayna Yadayk 1',
  phrases: [
    ['اَلسَّلَامُ عَلَيْكُمْ', 'as-salāmu ʿalaykum', 'Friede sei mit euch.'],
    ['وَعَلَيْكُمُ السَّلَامُ', 'wa-ʿalaykumu s-salām', 'Und mit euch sei Friede.'],
    ['صَبَاحَ الْخَيْرِ', 'ṣabāḥa l-khayr', 'Guten Morgen.'],
    ['صَبَاحَ النُّورِ', 'ṣabāḥa n-nūr', 'Guten Morgen (als Antwort).'],
    ['كَيْفَ حَالُكَ؟', 'kayfa ḥāluka?', 'Wie geht es dir?'],
    ['بِخَيْرٍ، وَالْحَمْدُ لِلّٰهِ', 'bi-khayrin, wa-l-ḥamdu li-llāh', 'Gut, Gott sei Dank.'],
    ['مَعَ السَّلَامَةِ', 'maʿa s-salāmah', 'Auf Wiedersehen.']
  ],
  rule: { title: 'Ich bin … ohne „bin“', text: 'In der Gegenwart gibt es im Arabischen kein „bin, ist, sind“. Man stellt zwei Wörter einfach nebeneinander: أَنَا (ich) und dann wer oder was man ist.',
    pattern: 'أَنَا + Name, Beruf oder Herkunft',
    ex: [
      ['أَنَا مُحَمَّدٌ.', 'anā Muḥammadun.', 'Ich bin Muhammad.'],
      ['أَنَا طَالِبٌ.', 'anā ṭālibun.', 'Ich bin Student.'],
      ['أَنَا مِنْ أَلْمَانِيَا.', 'anā min Almāniyā.', 'Ich bin aus Deutschland.']
    ] },
  dialog: [
    ['A', 'اَلسَّلَامُ عَلَيْكُمْ.', 'as-salāmu ʿalaykum.', 'Friede sei mit euch.'],
    ['B', 'وَعَلَيْكُمُ السَّلَامُ.', 'wa-ʿalaykumu s-salām.', 'Und mit euch sei Friede.'],
    ['A', 'مَا اسْمُكَ؟', 'mā smuka?', 'Wie heißt du?'],
    ['B', 'اِسْمِي يُوسُفُ. وَمَا اسْمُكَ أَنْتَ؟', 'ismī Yūsufu. wa-mā smuka anta?', 'Ich heiße Yusuf. Und wie heißt du?'],
    ['A', 'اِسْمِي أَحْمَدُ. مِنْ أَيْنَ أَنْتَ؟', 'ismī Aḥmadu. min ayna anta?', 'Ich heiße Ahmad. Woher kommst du?'],
    ['B', 'أَنَا مِنْ تُرْكِيَا.', 'anā min Turkiyā.', 'Ich komme aus der Türkei.'],
    ['A', 'أَهْلًا وَسَهْلًا.', 'ahlan wa-sahlan.', 'Herzlich willkommen.']
  ] },

{ id: 2, de: 'Was ist das? (هٰذَا und هٰذِهِ)', ar: 'مَا هٰذَا؟', book: 'Madinah Band 1',
  phrases: [
    ['مَا هٰذَا؟', 'mā hādhā?', 'Was ist das? (männlich)'],
    ['مَا هٰذِهِ؟', 'mā hādhihi?', 'Was ist das? (weiblich)'],
    ['مَنْ هٰذَا؟', 'man hādhā?', 'Wer ist das?'],
    ['نَعَمْ', 'naʿam', 'Ja.'],
    ['لَا', 'lā', 'Nein.'],
    ['لَا أَعْرِفُ', 'lā aʿrifu', 'Ich weiß es nicht.']
  ],
  rule: { title: 'Das ist ein …', text: 'هٰذَا steht vor männlichen Wörtern, هٰذِهِ vor weiblichen (die enden oft auf ـة). Ein unbestimmtes Wort trägt am Ende das Tanwīn: -un.',
    pattern: 'هٰذَا / هٰذِهِ + Nomen mit -un',
    ex: [
      ['هٰذَا بَيْتٌ.', 'hādhā baytun.', 'Das ist ein Haus.'],
      ['هٰذِهِ مَدْرَسَةٌ.', 'hādhihi madrasatun.', 'Das ist eine Schule.'],
      ['أَهٰذَا مَسْجِدٌ؟ لَا، هٰذَا بَيْتٌ.', 'a-hādhā masjidun? lā, hādhā baytun.', 'Ist das eine Moschee? Nein, das ist ein Haus.']
    ] },
  dialog: [
    ['A', 'مَا هٰذَا؟', 'mā hādhā?', 'Was ist das?'],
    ['B', 'هٰذَا كِتَابٌ.', 'hādhā kitābun.', 'Das ist ein Buch.'],
    ['A', 'وَمَا هٰذِهِ؟', 'wa-mā hādhihi?', 'Und was ist das?'],
    ['B', 'هٰذِهِ مِسْطَرَةٌ.', 'hādhihi misṭaratun.', 'Das ist ein Lineal.'],
    ['A', 'أَهٰذَا قَلَمٌ؟', 'a-hādhā qalamun?', 'Ist das ein Stift?'],
    ['B', 'لَا، هٰذَا مِفْتَاحٌ.', 'lā, hādhā miftāḥun.', 'Nein, das ist ein Schlüssel.'],
    ['A', 'مَنْ هٰذَا؟', 'man hādhā?', 'Wer ist das?'],
    ['B', 'هٰذَا مُدَرِّسٌ.', 'hādhā mudarrisun.', 'Das ist ein Lehrer.']
  ] },

{ id: 3, de: 'Nah und fern (ذٰلِكَ und تِلْكَ)', ar: 'ذٰلِكَ وَتِلْكَ', book: 'Madinah Band 1',
  phrases: [
    ['مَا ذٰلِكَ؟', 'mā dhālika?', 'Was ist das dort?'],
    ['هُنَا', 'hunā', 'hier'],
    ['هُنَاكَ', 'hunāka', 'dort'],
    ['اُنْظُرْ!', 'unẓur!', 'Schau!']
  ],
  rule: { title: 'Das dort ist …', text: 'Für Dinge in der Ferne nimmt man ذٰلِكَ (männlich) und تِلْكَ (weiblich). Der Satzbau bleibt gleich wie bei هٰذَا.',
    pattern: 'ذٰلِكَ / تِلْكَ + Nomen mit -un',
    ex: [
      ['ذٰلِكَ مَسْجِدٌ.', 'dhālika masjidun.', 'Das dort ist eine Moschee.'],
      ['تِلْكَ سَيَّارَةٌ.', 'tilka sayyāratun.', 'Das dort ist ein Auto.'],
      ['هٰذَا قَلَمٌ، وَذٰلِكَ كِتَابٌ.', 'hādhā qalamun, wa-dhālika kitābun.', 'Das hier ist ein Stift, und das dort ist ein Buch.']
    ] },
  dialog: [
    ['A', 'اُنْظُرْ! مَا ذٰلِكَ؟', 'unẓur! mā dhālika?', 'Schau! Was ist das dort?'],
    ['B', 'ذٰلِكَ مَسْجِدٌ.', 'dhālika masjidun.', 'Das ist eine Moschee.'],
    ['A', 'وَمَا تِلْكَ؟', 'wa-mā tilka?', 'Und was ist das dort?'],
    ['B', 'تِلْكَ مَدْرَسَةٌ.', 'tilka madrasatun.', 'Das ist eine Schule.'],
    ['A', 'وَمَنْ ذٰلِكَ؟', 'wa-man dhālika?', 'Und wer ist das dort?'],
    ['B', 'ذٰلِكَ إِمَامٌ.', 'dhālika imāmun.', 'Das ist ein Imam.']
  ] },

{ id: 4, de: 'Der Artikel und kurze Sätze', ar: 'أَلْ وَالْجُمْلَةُ الِاسْمِيَّةُ', book: 'Madinah Band 1',
  phrases: [
    ['كِتَابٌ / الْكِتَابُ', 'kitābun / al-kitābu', 'ein Buch / das Buch'],
    ['قَمَرٌ / الْقَمَرُ', 'qamarun / al-qamaru', 'ein Mond / der Mond'],
    ['شَمْسٌ / الشَّمْسُ', 'shamsun / ash-shamsu', 'eine Sonne / die Sonne']
  ],
  rule: { title: 'Das Haus ist groß', text: 'Mit الـ wird ein Wort bestimmt (der, die, das) und verliert das Tanwīn. Ein bestimmtes Nomen und danach ein unbestimmtes Adjektiv ergeben schon einen ganzen Satz.',
    pattern: 'الـ + Nomen (-u)   +   Adjektiv (-un)',
    ex: [
      ['الْبَيْتُ كَبِيرٌ.', 'al-baytu kabīrun.', 'Das Haus ist groß.'],
      ['الْكِتَابُ جَدِيدٌ.', 'al-kitābu jadīdun.', 'Das Buch ist neu.'],
      ['الْمَاءُ بَارِدٌ.', 'al-māʾu bāridun.', 'Das Wasser ist kalt.']
    ] },
  dialog: [
    ['A', 'أَهٰذَا الْكِتَابُ جَدِيدٌ؟', 'a-hādhā l-kitābu jadīdun?', 'Ist dieses Buch neu?'],
    ['B', 'نَعَمْ، الْكِتَابُ جَدِيدٌ.', 'naʿam, al-kitābu jadīdun.', 'Ja, das Buch ist neu.'],
    ['A', 'وَالْقَلَمُ؟', 'wa-l-qalamu?', 'Und der Stift?'],
    ['B', 'الْقَلَمُ قَدِيمٌ.', 'al-qalamu qadīmun.', 'Der Stift ist alt.'],
    ['A', 'الْجَوُّ الْيَوْمَ جَمِيلٌ.', 'al-jawwu l-yawma jamīlun.', 'Das Wetter ist heute schön.'],
    ['B', 'نَعَمْ، وَالسَّمَاءُ صَافِيَةٌ.', 'naʿam, wa-s-samāʾu ṣāfiyatun.', 'Ja, und der Himmel ist klar.']
  ] },

{ id: 5, de: 'Wo? (أَيْنَ und Präpositionen)', ar: 'أَيْنَ؟', book: 'Madinah Band 1',
  phrases: [
    ['أَيْنَ؟', 'ayna?', 'Wo?'],
    ['أَيْنَ الْحَمَّامُ؟', 'ayna l-ḥammāmu?', 'Wo ist die Toilette?'],
    ['عَلَى الْيَمِينِ', 'ʿalā l-yamīni', 'rechts'],
    ['عَلَى الْيَسَارِ', 'ʿalā l-yasāri', 'links'],
    ['شُكْرًا', 'shukran', 'Danke.']
  ],
  rule: { title: 'Auf dem Tisch, im Haus', text: 'Nach فِي (in), عَلَى (auf), تَحْتَ (unter) und anderen Präpositionen steht das Nomen im Genitiv. Man hört das an der Endung -i.',
    pattern: 'Nomen  +  فِي / عَلَى / تَحْتَ  +  Nomen mit -i',
    ex: [
      ['الْكِتَابُ عَلَى الْمَكْتَبِ.', 'al-kitābu ʿalā l-maktabi.', 'Das Buch ist auf dem Schreibtisch.'],
      ['الْقِطُّ تَحْتَ السَّرِيرِ.', 'al-qiṭṭu taḥta s-sarīri.', 'Die Katze ist unter dem Bett.'],
      ['أَبِي فِي الْمَسْجِدِ.', 'abī fī l-masjidi.', 'Mein Vater ist in der Moschee.']
    ] },
  dialog: [
    ['A', 'أَيْنَ الْمِفْتَاحُ؟', 'ayna l-miftāḥu?', 'Wo ist der Schlüssel?'],
    ['B', 'الْمِفْتَاحُ عَلَى الطَّاوِلَةِ.', 'al-miftāḥu ʿalā ṭ-ṭāwilati.', 'Der Schlüssel ist auf dem Tisch.'],
    ['A', 'لَا، لَيْسَ عَلَى الطَّاوِلَةِ.', 'lā, laysa ʿalā ṭ-ṭāwilati.', 'Nein, er ist nicht auf dem Tisch.'],
    ['B', 'إِذَنْ هُوَ فِي الْحَقِيبَةِ.', 'idhan huwa fī l-ḥaqībati.', 'Dann ist er in der Tasche.'],
    ['A', 'نَعَمْ، هُوَ فِي الْحَقِيبَةِ. شُكْرًا.', 'naʿam, huwa fī l-ḥaqībati. shukran.', 'Ja, er ist in der Tasche. Danke.']
  ] },

{ id: 6, de: 'Das Buch des Studenten (Iḍāfa)', ar: 'الْإِضَافَةُ', book: 'Madinah Band 1',
  phrases: [
    ['بَيْتُ اللّٰهِ', 'baytu llāhi', 'das Haus Allahs (die Kaaba)'],
    ['رَسُولُ اللّٰهِ', 'rasūlu llāhi', 'der Gesandte Allahs'],
    ['يَوْمُ الْجُمُعَةِ', 'yawmu l-jumuʿati', 'der Freitag'],
    ['لِمَنْ هٰذَا؟', 'li-man hādhā?', 'Wem gehört das?']
  ],
  rule: { title: 'Zwei Nomen hintereinander', text: 'Bei der Iḍāfa folgen zwei Nomen aufeinander. Das erste hat weder الـ noch Tanwīn, das zweite steht im Genitiv. So entsteht „das Buch des Studenten“.',
    pattern: 'Nomen ohne الـ (-u)   +   Nomen im Genitiv (-i)',
    ex: [
      ['كِتَابُ الطَّالِبِ', 'kitābu ṭ-ṭālibi', 'das Buch des Studenten'],
      ['بَابُ الْمَسْجِدِ', 'bābu l-masjidi', 'die Tür der Moschee'],
      ['اِسْمُ الْمُدَرِّسِ مُحَمَّدٌ.', 'ismu l-mudarrisi Muḥammadun.', 'Der Name des Lehrers ist Muhammad.']
    ] },
  dialog: [
    ['A', 'لِمَنْ هٰذَا الْكِتَابُ؟', 'li-man hādhā l-kitābu?', 'Wem gehört dieses Buch?'],
    ['B', 'هٰذَا كِتَابُ حَامِدٍ.', 'hādhā kitābu Ḥāmidin.', 'Das ist Hamids Buch.'],
    ['A', 'وَأَيْنَ حَامِدٌ؟', 'wa-ayna Ḥāmidun?', 'Und wo ist Hamid?'],
    ['B', 'هُوَ فِي بَيْتِ الْمُدَرِّسِ.', 'huwa fī bayti l-mudarrisi.', 'Er ist im Haus des Lehrers.'],
    ['A', 'وَمَا اسْمُ الْمُدَرِّسِ؟', 'wa-mā smu l-mudarrisi?', 'Und wie heißt der Lehrer?'],
    ['B', 'اِسْمُهُ عَلِيٌّ.', 'ismuhu ʿAliyyun.', 'Er heißt Ali.']
  ] },

{ id: 7, de: 'Familie: mein, dein, sein', ar: 'الْأُسْرَةُ', book: 'Bayna Yadayk 1',
  phrases: [
    ['هَلْ عِنْدَكَ إِخْوَةٌ؟', 'hal ʿindaka ikhwatun?', 'Hast du Geschwister?'],
    ['عِنْدِي أَخٌ وَأُخْتٌ.', 'ʿindī akhun wa-ukhtun.', 'Ich habe einen Bruder und eine Schwester.'],
    ['أَنَا مُتَزَوِّجٌ.', 'anā mutazawwijun.', 'Ich bin verheiratet.'],
    ['مَا شَاءَ اللّٰهُ!', 'mā shāʾa llāh!', 'Wie schön! (wörtlich: Was Allah wollte)']
  ],
  rule: { title: 'Endungen für mein, dein, sein', text: 'Besitz wird als Endung angehängt: ـِي mein, ـكَ dein (zu einem Mann), ـكِ dein (zu einer Frau), ـهُ sein, ـهَا ihr.',
    pattern: 'Nomen + ـِي / ـكَ / ـكِ / ـهُ / ـهَا',
    ex: [
      ['هٰذَا أَبِي.', 'hādhā abī.', 'Das ist mein Vater.'],
      ['هٰذِهِ أُمِّي.', 'hādhihi ummī.', 'Das ist meine Mutter.'],
      ['بَيْتُهُ كَبِيرٌ.', 'baytuhu kabīrun.', 'Sein Haus ist groß.'],
      ['بِنْتُهَا صَغِيرَةٌ.', 'bintuhā ṣaghīratun.', 'Ihre Tochter ist klein.']
    ] },
  dialog: [
    ['A', 'مَنْ هٰذَا فِي الصُّورَةِ؟', 'man hādhā fī ṣ-ṣūrati?', 'Wer ist das auf dem Foto?'],
    ['B', 'هٰذَا أَبِي، وَهٰذِهِ أُمِّي.', 'hādhā abī, wa-hādhihi ummī.', 'Das ist mein Vater, und das ist meine Mutter.'],
    ['A', 'وَمَنْ هٰذَا الْوَلَدُ؟', 'wa-man hādhā l-waladu?', 'Und wer ist dieser Junge?'],
    ['B', 'هٰذَا أَخِي الصَّغِيرُ.', 'hādhā akhī ṣ-ṣaghīru.', 'Das ist mein kleiner Bruder.'],
    ['A', 'مَا اسْمُهُ؟', 'mā smuhu?', 'Wie heißt er?'],
    ['B', 'اِسْمُهُ عُمَرُ.', 'ismuhu ʿUmaru.', 'Er heißt Umar.'],
    ['A', 'مَا شَاءَ اللّٰهُ!', 'mā shāʾa llāh!', 'Wie schön!']
  ] },

{ id: 8, de: 'Einkaufen', ar: 'التَّسَوُّقُ', book: 'Bayna Yadayk 1',
  phrases: [
    ['بِكَمْ هٰذَا؟', 'bi-kam hādhā?', 'Wie viel kostet das?'],
    ['هٰذَا غَالٍ.', 'hādhā ghālin.', 'Das ist teuer.'],
    ['هَلْ عِنْدَكَ حَلِيبٌ؟', 'hal ʿindaka ḥalībun?', 'Hast du Milch?'],
    ['تَفَضَّلْ', 'tafaḍḍal', 'Bitte sehr.'],
    ['شُكْرًا جَزِيلًا', 'shukran jazīlan', 'Vielen Dank.'],
    ['عَفْوًا', 'ʿafwan', 'Gern geschehen.']
  ],
  rule: { title: 'Ich möchte …', text: 'Nach أُرِيدُ (ich möchte) steht das Gewünschte im Akkusativ. Unbestimmt endet es dann auf -an (geschrieben mit ـًا).',
    pattern: 'أُرِيدُ + Nomen mit -an',
    ex: [
      ['أُرِيدُ خُبْزًا.', 'urīdu khubzan.', 'Ich möchte Brot.'],
      ['أُرِيدُ قَمِيصًا أَبْيَضَ.', 'urīdu qamīṣan abyaḍa.', 'Ich möchte ein weißes Hemd.'],
      ['أُرِيدُ هٰذَا.', 'urīdu hādhā.', 'Ich möchte das hier.']
    ] },
  dialog: [
    ['A', 'تَفَضَّلْ، مَاذَا تُرِيدُ؟', 'tafaḍḍal, mādhā turīdu?', 'Bitte, was möchtest du?'],
    ['B', 'أُرِيدُ خُبْزًا وَحَلِيبًا.', 'urīdu khubzan wa-ḥalīban.', 'Ich möchte Brot und Milch.'],
    ['A', 'تَفَضَّلْ.', 'tafaḍḍal.', 'Bitte sehr.'],
    ['B', 'بِكَمْ هٰذَا؟', 'bi-kam hādhā?', 'Wie viel kostet das?'],
    ['A', 'بِخَمْسَةِ رِيَالَاتٍ.', 'bi-khamsati riyālātin.', 'Fünf Riyal.'],
    ['B', 'تَفَضَّلْ، وَشُكْرًا.', 'tafaḍḍal, wa-shukran.', 'Bitte, und danke.'],
    ['A', 'عَفْوًا، مَعَ السَّلَامَةِ.', 'ʿafwan, maʿa s-salāmah.', 'Gern, auf Wiedersehen.']
  ] },

{ id: 9, de: 'Wohnung: es gibt …', ar: 'السَّكَنُ', book: 'Bayna Yadayk 1',
  phrases: [
    ['أَيْنَ تَسْكُنُ؟', 'ayna taskunu?', 'Wo wohnst du?'],
    ['أَسْكُنُ فِي بَرْلِينَ.', 'askunu fī Barlīna.', 'Ich wohne in Berlin.'],
    ['بَيْتِي قَرِيبٌ مِنَ الْمَسْجِدِ.', 'baytī qarībun mina l-masjidi.', 'Mein Haus ist nahe der Moschee.'],
    ['الشَّقَّةُ وَاسِعَةٌ.', 'ash-shaqqatu wāsiʿatun.', 'Die Wohnung ist geräumig.']
  ],
  rule: { title: 'Im Zimmer gibt es …', text: 'Für „es gibt“ beginnt man mit dem Ort und nennt danach das Ding, unbestimmt mit -un.',
    pattern: 'فِي + Ort (-i)   +   Nomen mit -un',
    ex: [
      ['فِي الْغُرْفَةِ سَرِيرٌ.', 'fī l-ghurfati sarīrun.', 'Im Zimmer gibt es ein Bett.'],
      ['فِي الْمَطْبَخِ ثَلَّاجَةٌ.', 'fī l-maṭbakhi thallājatun.', 'In der Küche gibt es einen Kühlschrank.'],
      ['فِي بَيْتِي حَدِيقَةٌ صَغِيرَةٌ.', 'fī baytī ḥadīqatun ṣaghīratun.', 'Bei meinem Haus gibt es einen kleinen Garten.']
    ] },
  dialog: [
    ['A', 'أَيْنَ تَسْكُنُ؟', 'ayna taskunu?', 'Wo wohnst du?'],
    ['B', 'أَسْكُنُ فِي شَقَّةٍ فِي وَسَطِ الْمَدِينَةِ.', 'askunu fī shaqqatin fī wasaṭi l-madīnati.', 'Ich wohne in einer Wohnung in der Stadtmitte.'],
    ['A', 'كَمْ غُرْفَةً فِي الشَّقَّةِ؟', 'kam ghurfatan fī sh-shaqqati?', 'Wie viele Zimmer hat die Wohnung?'],
    ['B', 'فِيهَا غُرْفَتَانِ وَمَطْبَخٌ وَحَمَّامٌ.', 'fīhā ghurfatāni wa-maṭbakhun wa-ḥammāmun.', 'Sie hat zwei Zimmer, eine Küche und ein Bad.'],
    ['A', 'هَلْ هِيَ كَبِيرَةٌ؟', 'hal hiya kabīratun?', 'Ist sie groß?'],
    ['B', 'لَا، هِيَ صَغِيرَةٌ، وَلٰكِنَّهَا جَمِيلَةٌ.', 'lā, hiya ṣaghīratun, wa-lākinnahā jamīlatun.', 'Nein, sie ist klein, aber schön.']
  ] },

{ id: 10, de: 'Tagesablauf: Gegenwart', ar: 'الْيَوْمُ', book: 'Bayna Yadayk 1',
  phrases: [
    ['كَمِ السَّاعَةُ؟', 'kami s-sāʿatu?', 'Wie spät ist es?'],
    ['السَّاعَةُ الثَّامِنَةُ.', 'as-sāʿatu th-thāminatu.', 'Es ist acht Uhr.'],
    ['فِي الصَّبَاحِ', 'fī ṣ-ṣabāḥi', 'am Morgen'],
    ['فِي الْمَسَاءِ', 'fī l-masāʾi', 'am Abend']
  ],
  rule: { title: 'Ich gehe, du gehst, er geht', text: 'Die Gegenwart erkennt man an der Vorsilbe: أَ für ich, تَ für du, يَ für er, نَ für wir. Die Endung ist meist -u.',
    pattern: 'أَذْهَبُ · تَذْهَبُ · يَذْهَبُ · نَذْهَبُ',
    ex: [
      ['أَسْتَيْقِظُ فِي السَّاعَةِ السَّادِسَةِ.', 'astayqiẓu fī s-sāʿati s-sādisati.', 'Ich stehe um sechs Uhr auf.'],
      ['أَذْهَبُ إِلَى الْعَمَلِ بِالْحَافِلَةِ.', 'adhhabu ilā l-ʿamali bi-l-ḥāfilati.', 'Ich fahre mit dem Bus zur Arbeit.'],
      ['يَشْرَبُ أَخِي الشَّايَ.', 'yashrabu akhī sh-shāya.', 'Mein Bruder trinkt Tee.']
    ] },
  dialog: [
    ['A', 'مَتَى تَسْتَيْقِظُ؟', 'matā tastayqiẓu?', 'Wann stehst du auf?'],
    ['B', 'أَسْتَيْقِظُ قَبْلَ الْفَجْرِ.', 'astayqiẓu qabla l-fajri.', 'Ich stehe vor dem Morgengebet auf.'],
    ['A', 'وَمَاذَا تَفْعَلُ بَعْدَ الصَّلَاةِ؟', 'wa-mādhā tafʿalu baʿda ṣ-ṣalāti?', 'Und was machst du nach dem Gebet?'],
    ['B', 'أَقْرَأُ الْقُرْآنَ، ثُمَّ أُفْطِرُ.', 'aqraʾu l-qurʾāna, thumma ufṭiru.', 'Ich lese Koran, dann frühstücke ich.'],
    ['A', 'مَتَى تَذْهَبُ إِلَى الْعَمَلِ؟', 'matā tadhhabu ilā l-ʿamali?', 'Wann gehst du zur Arbeit?'],
    ['B', 'أَذْهَبُ فِي السَّاعَةِ الثَّامِنَةِ.', 'adhhabu fī s-sāʿati th-thāminati.', 'Ich gehe um acht Uhr.']
  ] },

{ id: 11, de: 'In der Moschee: Vergangenheit', ar: 'فِي الْمَسْجِدِ', book: 'Madinah Band 1',
  phrases: [
    ['تَقَبَّلَ اللّٰهُ', 'taqabbala llāh', 'Möge Allah es annehmen.'],
    ['مِنَّا وَمِنْكُمْ', 'minnā wa-minkum', 'Von uns und von euch (Antwort).'],
    ['جَزَاكَ اللّٰهُ خَيْرًا', 'jazāka llāhu khayran', 'Allah möge es dir mit Gutem vergelten.'],
    ['إِنْ شَاءَ اللّٰهُ', 'in shāʾa llāh', 'So Allah will.'],
    ['بَارَكَ اللّٰهُ فِيكَ', 'bāraka llāhu fīka', 'Allah segne dich.']
  ],
  rule: { title: 'Ich ging, du gingst, er ging', text: 'Die Vergangenheit erkennt man an der Endung: -tu für ich, -ta für du (Mann), -a für er.',
    pattern: 'ذَهَبْتُ · ذَهَبْتَ · ذَهَبَ',
    ex: [
      ['ذَهَبْتُ إِلَى الْمَسْجِدِ.', 'dhahabtu ilā l-masjidi.', 'Ich bin in die Moschee gegangen.'],
      ['صَلَّيْتُ الظُّهْرَ.', 'ṣallaytu ẓ-ẓuhra.', 'Ich habe das Mittagsgebet gebetet.'],
      ['هَلْ قَرَأْتَ سُورَةَ الْكَهْفِ؟', 'hal qaraʾta sūrata l-kahfi?', 'Hast du Sure al-Kahf gelesen?']
    ] },
  dialog: [
    ['A', 'أَيْنَ كُنْتَ؟', 'ayna kunta?', 'Wo warst du?'],
    ['B', 'كُنْتُ فِي الْمَسْجِدِ. صَلَّيْتُ الْجُمُعَةَ.', 'kuntu fī l-masjidi. ṣallaytu l-jumuʿata.', 'Ich war in der Moschee. Ich habe das Freitagsgebet gebetet.'],
    ['A', 'تَقَبَّلَ اللّٰهُ.', 'taqabbala llāh.', 'Möge Allah es annehmen.'],
    ['B', 'مِنَّا وَمِنْكُمْ.', 'minnā wa-minkum.', 'Von uns und von euch.'],
    ['A', 'هَلْ سَمِعْتَ الْخُطْبَةَ؟', 'hal samiʿta l-khuṭbata?', 'Hast du die Predigt gehört?'],
    ['B', 'نَعَمْ، كَانَتِ الْخُطْبَةُ عَنِ الصَّبْرِ.', 'naʿam, kānati l-khuṭbatu ʿani ṣ-ṣabri.', 'Ja, die Predigt war über die Geduld.']
  ] },

{ id: 12, de: 'Reise: Zukunft', ar: 'السَّفَرُ', book: 'Bayna Yadayk 1',
  phrases: [
    ['مَتَى تُسَافِرُ؟', 'matā tusāfiru?', 'Wann reist du?'],
    ['أَيْنَ الْمَطَارُ؟', 'ayna l-maṭāru?', 'Wo ist der Flughafen?'],
    ['أُرِيدُ تَذْكِرَةً.', 'urīdu tadhkiratan.', 'Ich möchte eine Fahrkarte.'],
    ['عِنْدِي حَجْزٌ.', 'ʿindī ḥajzun.', 'Ich habe eine Reservierung.'],
    ['رِحْلَةً سَعِيدَةً!', 'riḥlatan saʿīdatan!', 'Gute Reise!']
  ],
  rule: { title: 'Ich werde reisen', text: 'Für die Zukunft setzt man سَـ vor die Gegenwartsform: أُسَافِرُ (ich reise) wird zu سَأُسَافِرُ (ich werde reisen).',
    pattern: 'سَـ + Gegenwart',
    ex: [
      ['سَأُسَافِرُ إِلَى مَكَّةَ.', 'sa-usāfiru ilā Makkata.', 'Ich werde nach Mekka reisen.'],
      ['سَنَذْهَبُ بِالطَّائِرَةِ.', 'sa-nadhhabu bi-ṭ-ṭāʾirati.', 'Wir werden mit dem Flugzeug fliegen.'],
      ['سَأَرْجِعُ بَعْدَ أُسْبُوعٍ.', 'sa-arjiʿu baʿda usbūʿin.', 'Ich werde in einer Woche zurückkommen.']
    ] },
  dialog: [
    ['A', 'إِلَى أَيْنَ تُسَافِرُ؟', 'ilā ayna tusāfiru?', 'Wohin reist du?'],
    ['B', 'سَأُسَافِرُ إِلَى الْمَدِينَةِ الْمُنَوَّرَةِ.', 'sa-usāfiru ilā l-madīnati l-munawwarati.', 'Ich werde nach Medina reisen.'],
    ['A', 'مَتَى؟', 'matā?', 'Wann?'],
    ['B', 'يَوْمَ السَّبْتِ، إِنْ شَاءَ اللّٰهُ.', 'yawma s-sabti, in shāʾa llāh.', 'Am Samstag, so Allah will.'],
    ['A', 'كَمْ يَوْمًا سَتَبْقَى هُنَاكَ؟', 'kam yawman sa-tabqā hunāka?', 'Wie viele Tage wirst du dort bleiben?'],
    ['B', 'سَأَبْقَى عَشَرَةَ أَيَّامٍ.', 'sa-abqā ʿasharata ayyāmin.', 'Ich werde zehn Tage bleiben.'],
    ['A', 'رِحْلَةً سَعِيدَةً!', 'riḥlatan saʿīdatan!', 'Gute Reise!']
  ] }
];
