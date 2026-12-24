/* Gebet: alles, was man im Gebet sagt. Arabisch in der Diyanet-Schrift, Umschrift, Bedeutung, Anhören, Wiederholen,
   Schritt für Schritt durchklicken und das ganze Gebet am Stück hören.
   Ton: Koran-Teile nur Maḥmūd Khalīl al-Ḥuṣarī. Gebete ohne Koranvers erst mit geprüfter Aufnahme (GAUD_OK). */
window.GEBET = function (api) {
  'use strict';
  var app = document.getElementById('app'), esc = api.esc, store = api.store;
  var GQ={"1:1":["بِسْمِ اللّٰهِ الرَّحْ",["مٰ",1],"نِ الرَّح۪يمِ"],"1:2":["اَلْحَمْدُ لِلّٰهِ رَبِّ الْ",["عَا",1],"لَم۪ينَۙ"],"1:3":["اَلرَّحْ",["مٰ",1],"نِ الرَّح۪يمِۙ"],"1:4":[["مَا",1],"لِكِ يَوْمِ الدّ۪ينِۜ"],"1:5":["اِ",["يَّا",1],"كَ نَعْبُدُ وَاِ",["يَّا",1],"كَ نَسْتَع۪ينُۜ"],"1:6":["اِهْدِنَا الصِّ",["رَا",1],"طَ الْمُسْتَق۪يمَۙ"],"1:7":["صِ",["رَا",1],"طَ الَّ",["ذ۪ي",1],"نَ اَنْعَمْتَ عَلَيْهِمْۙ غَيْرِ الْمَغْ",["ضُو",1],"بِ عَلَيْهِمْ وَلَا الضَّٓ",["ا",4],"لّ۪ينَ"],"2:201":["وَمِنْهُ",["مْ",10]," ",["مَ",10],["نْ",5]," ",["يَ",5],["قُو",1],"لُ رَبَّنَٓ",["ا",3]," ",["اٰ",1],"تِ",["نَا",1]," فِي الدُّنْ",["يَا",1]," حَسَنَ",["ةً",5]," ",["وَ",5],"فِي الْ",["اٰ",1],"خِرَةِ حَسَنَ",["ةً",5]," ",["وَ",5],"قِ",["نَا",1]," عَ",["ذَا",1],"بَ النَّارِ"],"14:41":["رَبَّنَا اغْفِرْ ",["ل۪ي",1]," وَلِ",["وَا",1],"لِدَيَّ وَلِلْمُؤْمِ",["ن۪ي",1],"نَ يَوْمَ يَ",["قُو",1],"مُ الْحِسَا",["بُ۟",13]],"103:1":["وَالْعَصْرِۙ"],"103:2":["اِنَّ الْاِ",["نْ",8],["سَا",1],"نَ لَ",["ف۪ي",1]," خُسْرٍۙ"],"103:3":["اِلَّا الَّ",["ذ۪ي",1],"نَ ",["اٰ",1],"مَ",["نُو",1],"ا وَعَمِلُوا ال",["صَّا",1],"لِ",["حَا",1],"تِ وَتَ",["وَا",1],"صَوْا بِالْحَقِّ وَتَ",["وَا",1],"صَوْا بِالصَّ",["بْ",13],"رِ"],"105:1":["اَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِاَصْ",["حَا",1],"بِ الْف۪يلِۜ"],"105:2":["اَلَمْ يَ",["جْ",13],"عَلْ كَيْدَهُمْ ",["ف۪ي",1]," تَضْل۪يلٍۙ"],"105:3":["وَاَرْسَلَ عَلَيْهِمْ طَيْرًا اَ",["بَا",1],"ب۪يلَۙ"],"105:4":["تَرْ",["م۪ي",1],"هِ",["مْ",9]," ",["بِ",9],"حِ",["جَا",1],"رَ",["ةٍ",5]," ",["مِ",5],["نْ",8]," ",["سِ",8],"جّ۪يلٍۖۙ"],"105:5":["فَجَعَلَهُمْ كَعَصْ",["فٍ",5]," ",["مَ",5],"أْكُولٍ"],"106:1":["لِ",["ا۪يلَا",1],"فِ قُرَيْشٍۙ"],"106:2":[["ا۪يلَا",1],"فِهِمْ رِحْلَةَ الشِّتَٓ",["ا",2],"ءِ وَالصَّيْفِۚ"],"106:3":["فَلْيَعْبُ",["دُو",1],"ا رَبَّ ",["هٰ",1],"ذَا الْبَيْتِۙ"],"106:4":["اَلَّذ۪ٓ",["ي",3]," اَ",["طْ",13],"عَمَهُ",["مْ",10]," ",["مِ",10],["نْ",8]," ",["جُ",8],"و",["عٍ",5]," ",["وَ",5],["اٰ",1],"مَنَهُ",["مْ",10]," ",["مِ",10],"نْ خَوْفٍ"],"107:1":["اَرَاَيْتَ الَّ",["ذ۪ي",1]," يُكَذِّبُ بِالدّ۪ينِۜ"],"107:2":["فَ",["ذٰ",1],"لِكَ الَّ",["ذ۪ي",1]," يَدُعُّ الْيَت۪يمَۙ"],"107:3":["وَ",["لَا",1]," يَحُضُّ عَ",["لٰى",1]," طَ",["عَا",1],"مِ الْمِسْك۪ينِۜ"],"107:4":["فَوَيْ",["لٌ",6]," ",["لِ",6],"لْمُصَلّ۪ينَۙ"],"107:5":["اَلَّ",["ذ۪ي",1],"نَ هُمْ عَ",["نْ",8]," ",["صَ",8],["لَا",1],"تِهِمْ ",["سَا",1],"هُونَۙ"],"107:6":["اَلَّ",["ذ۪ي",1],"نَ هُمْ يُرَٓ",["ا",2],"ؤُ۫نَۙ"],"107:7":["وَيَمْنَ",["عُو",1],"نَ الْ",["مَا",1],"عُونَ"],"108:1":["اِنَّٓ",["ا",3]," اَعْطَيْ",["نَا",1],"كَ الْكَوْثَرَۜ"],"108:2":["فَصَلِّ لِرَبِّكَ وَانْحَرْۜ"],"108:3":["اِنَّ ",["شَا",1],"نِئَكَ هُوَ الْاَ",["بْ",13],"تَرُ"],"109:1":["قُلْ ",["يَٓ",3],"ا اَيُّهَا الْ",["كَا",1],"فِرُونَۙ"],"109:2":["لَٓ",["ا",3]," اَعْبُدُ ",["مَا",1]," تَعْبُدُونَۙ"],"109:3":["وَلَٓ",["ا",3]," اَ",["نْتُ",8],"مْ ",["عَا",1],"بِ",["دُو",1],"نَ مَٓ",["ا",3]," اَعْبُ",["دُۚ",13]],"109:4":["وَلَٓ",["ا",3]," اَ",["نَا۬",1]," ",["عَا",1],"بِ",["دٌ",5]," ",["مَ",5],"ا عَبَ",["دْ",11],"تُمْۙ"],"109:5":["وَلَٓ",["ا",3]," اَ",["نْتُ",8],"مْ ",["عَا",1],"بِ",["دُو",1],"نَ مَٓ",["ا",3]," اَعْبُ",["دُۜ",13]],"109:6":["لَكُمْ ",["د۪ي",1],"نُكُمْ وَلِيَ د۪ينِ"],"110:1":["اِ",["ذَا",1]," جَٓ",["ا",2],"ءَ نَصْرُ اللّٰهِ وَالْفَتْحُۙ"],"110:2":["وَرَاَيْتَ ال",["نَّا",1],"سَ يَ",["دْ",13],"خُ",["لُو",1],"نَ ",["ف۪ي",1]," ",["د۪ي",1],"نِ اللّٰهِ اَفْ",["وَا",1],"جًاۙ"],"110:3":["فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُۜ اِنَّ",["هُ",1]," ",["كَا",1],"نَ تَ",["وَّا",1],"بًا"],"111:1":["تَبَّتْ يَدَٓ",["ا",3]," اَ",["ب۪ي",1]," لَهَ",["بٍ",5]," ",["وَ",5],"تَ",["بَّۜ",13]],"111:2":["مَٓ",["ا",3]," اَغْ",["نٰى",1]," عَنْهُ ",["مَا",1],"لُ",["هُ",1]," وَ",["مَا",1]," كَسَ",["بَۜ",13]],"111:3":["سَيَصْ",["لٰى",1]," ",["نَا",1],["رًا",8]," ",["ذَ",8],"اتَ لَهَ",["بٍۚ",13]],"111:4":["وَامْرَاَتُ",["هُۜ",1]," حَ",["مَّا",1],"لَةَ الْحَطَ",["بِۚ",13]],"111:5":[["ف۪ي",1]," ",["ج۪ي",1],"دِ",["هَا",1]," حَ",["بْ",13],["لٌ",5]," ",["مِنْ",5]," ",["مَ",5],"سَ",["دٍ",13]],"112:1":["قُلْ هُوَ اللّٰهُ اَحَ",["دٌۚ",13]],"112:2":["اَللّٰهُ الصَّمَ",["دُۚ",13]],"112:3":["لَمْ يَلِ",["دْ",13]," وَلَمْ ",["يُو",1],"لَ",["دْۙ",13]],"112:4":["وَلَمْ يَكُ",["نْ",6]," ",["لَ",6],["هُ",1]," كُفُوًا اَحَ",["دٌ",13]],"113:1":["قُلْ اَ",["عُو",1],"ذُ بِرَبِّ الْفَلَ",["قِۙ",13]],"113:2":["مِ",["نْ",8]," ",["شَ",8],"رِّ ",["مَا",1]," خَلَ",["قَۙ",13]],"113:3":["وَمِ",["نْ",8]," ",["شَ",8],"رِّ ",["غَا",1],"سِقٍ اِ",["ذَا",1]," وَقَ",["بَۙ",13]],"113:4":["وَمِ",["نْ",8]," ",["شَ",8],"رِّ النَّ",["فَّاثَا",1],"تِ فِي الْعُقَ",["دِۙ",13]],"113:5":["وَمِ",["نْ",8]," ",["شَ",8],"رِّ ",["حَا",1],"سِدٍ اِ",["ذَا",1]," حَسَ",["دَ",13]],"114:1":["قُلْ اَ",["عُو",1],"ذُ بِرَبِّ النَّاسِۙ"],"114:2":["مَلِكِ النَّاسِۙ"],"114:3":["اِ",["لٰ",1],"هِ النَّاسِۙ"],"114:4":["مِ",["نْ",8]," ",["شَ",8],"رِّ الْوَسْ",["وَا",1],"سِ الْخَنَّاسِۙ"],"114:5":["اَلَّ",["ذ۪ي",1]," يُوَسْوِسُ ",["ف۪ي",1]," صُ",["دُو",1],"رِ النَّاسِۙ"],"114:6":["مِنَ الْجِنَّةِ وَالنَّاسِ"]},GQR={"1:2":[2],"2:201":[3],"14:41":[0],"105:1":[4],"106:3":[1],"108:2":[1],"110:3":[2],"113:1":[2],"114:1":[2]};
  var AYAH = 'https://everyayah.com/data/Husary_128kbps/', AYAH2 = 'https://everyayah.com/data/Husary_64kbps/';
  var CLIP = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/';
  var REC = 'Maḥmūd Khalīl al-Ḥuṣarī';
  // Aufnahmen für Gebete ohne Koranvers (archive.org „Namaz Duaları“). Erst an, wenn Ertugrul sie geprüft hat.
  var GAUD_OK = false, GAUD = 'https://archive.org/download/namaz_dualari/';
  var GFILE = { subhaneke: 'subhaneke.mp3', tahiyyat: 'ettehiyyatu.mp3', salli: 'allahumme.salli.mp3', barik: 'allahumme.barik.mp3', kunut1: 'kunut1.mp3', kunut2: 'kunut2.mp3' };
  function pad(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }

  /* ---------- Die Texte ---------- */
  var SUREN = [108, 112, 103, 105, 106, 107, 109, 110, 111, 113, 114];
  var SUREN_AR = { 103: 'العَصْرِ', 105: 'الفِيلِ', 106: 'قُرَيْشٍ', 107: 'المَاعُونِ', 108: 'الكَوْثَرِ', 109: 'الكَافِرُونَ', 110: 'النَّصْرِ', 111: 'المَسَدِ', 112: 'الإِخْلَاصِ', 113: 'الفَلَقِ', 114: 'النَّاسِ' };
  var SUREN_DE = {
    103: '„Bei der Zeit! Der Mensch ist wahrlich im Verlust, außer denen, die glauben und Gutes tun, einander zur Wahrheit raten und einander zur Geduld raten.“',
    105: '„Hast du nicht gesehen, wie dein Herr mit den Leuten des Elefanten verfuhr? Hat Er ihre List nicht scheitern lassen? Er schickte Vögel in Scharen gegen sie, die sie mit Steinen aus gebranntem Lehm bewarfen. So machte Er sie wie abgefressene Halme.“',
    106: '„Für die Vertrautheit der Quraisch, ihre Vertrautheit mit der Reise im Winter und im Sommer: So sollen sie dem Herrn dieses Hauses dienen, der sie gegen den Hunger speiste und vor der Angst sicherte.“',
    107: '„Hast du den gesehen, der das Gericht leugnet? Das ist der, der die Waise zurückstößt und nicht zur Speisung des Armen anhält. Wehe den Betenden, die ihr Gebet vernachlässigen, die gesehen werden wollen und die Hilfe verweigern.“',
    108: '„Wir haben dir den Kauṯar gegeben. So bete zu deinem Herrn und opfere. Wahrlich, der dich hasst, der ist abgeschnitten.“',
    109: '„Sag: O ihr Ungläubigen! Ich diene nicht dem, dem ihr dient, und ihr dient nicht Dem, Dem ich diene. Ich werde nicht dem dienen, dem ihr gedient habt, und ihr werdet nicht Dem dienen, Dem ich diene. Euch eure Religion und mir meine Religion.“',
    110: '„Wenn die Hilfe Allahs kommt und der Sieg, und du siehst die Menschen in Scharen in Allahs Religion eintreten, dann preise deinen Herrn mit Lob und bitte Ihn um Vergebung. Er nimmt die Reue immer an.“',
    111: '„Zugrunde gehen sollen die Hände Abū Lahabs, und zugrunde geht er. Nicht nützt ihm sein Besitz und was er erworben hat. Er wird in ein loderndes Feuer kommen, und seine Frau, die Holzträgerin, mit einem Strick aus Palmfasern um den Hals.“',
    112: '„Sag: Er ist Allah, ein Einziger. Allah, der Absolute. Er zeugt nicht und wurde nicht gezeugt, und niemand ist Ihm gleich.“',
    113: '„Sag: Ich suche Zuflucht beim Herrn des Tagesanbruchs vor dem Übel dessen, was Er erschaffen hat, vor dem Übel der Nacht, wenn sie hereinbricht, vor dem Übel der Knotenbläserinnen und vor dem Übel des Neiders, wenn er neidet.“',
    114: '„Sag: Ich suche Zuflucht beim Herrn der Menschen, dem König der Menschen, dem Gott der Menschen, vor dem Übel des Einflüsterers, der sich zurückzieht, der in die Herzen der Menschen einflüstert, von den Dschinn und den Menschen.“'
  };
  function surKeys(s) { var o = []; for (var a = 1; GQ[s + ':' + a]; a++) o.push(s + ':' + a); return o; }

  // ar: Zeilen (Diyanet-Schreibweise), lat: Umschrift je Zeile, de: Bedeutung, r: rote Rabb-Wörter (Wortindex je Zeile)
  var T = {
    tekbir: { t: 'Takbīr', tk: 'Tekbir', ar: ['اَللّٰهُ اَكْبَرُ'], lat: ['Allāhu akbar'], de: '„Allah ist größer.“', when: 'Zu Beginn des Gebets und bei jedem Wechsel der Haltung.' },
    subhaneke: { t: 'Subḥānaka', tk: 'Sübhaneke', ar: ['سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ', 'وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ', 'وَلَٓا اِلٰهَ غَيْرُكَ'],
      lat: ['Subḥānaka llāhumma wa bi-ḥamdik,', 'wa tabāraka smuk, wa taʿālā ǧadduk,', 'wa lā ilāha ġairuk.'],
      de: '„Gepriesen bist Du, o Allah, und gelobt. Gesegnet ist Dein Name, erhaben ist Deine Majestät, und es gibt keinen Gott außer Dir.“', when: 'Im Stehen, gleich nach dem Eröffnungs-Takbīr. Nur in der 1. Rakʿa.' },
    euzu: { t: 'Taʿawwuḏ', tk: 'Eûzü', ar: ['اَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّج۪يمِ'], lat: ['Aʿūḏu billāhi mina š-šaiṭāni r-raǧīm.'],
      de: '„Ich suche Zuflucht bei Allah vor dem verfluchten Satan.“', when: 'Nach dem Subḥānaka, vor der Fātiḥa. Nur in der 1. Rakʿa.' },
    fatiha: { t: 'Al-Fātiḥa', tk: 'Fâtiha', q: surKeys(1), lat: ['Bismillāhi r-raḥmāni r-raḥīm.', 'Al-ḥamdu lillāhi rabbi l-ʿālamīn.', 'Ar-raḥmāni r-raḥīm.', 'Māliki yaumi d-dīn.', 'Iyyāka naʿbudu wa iyyāka nastaʿīn.', 'Ihdina ṣ-ṣirāṭa l-mustaqīm.', 'Ṣirāṭa llaḏīna anʿamta ʿalaihim, ġairi l-maġḍūbi ʿalaihim wa la ḍ-ḍāllīn.'],
      de: '„Im Namen Allahs, des Allerbarmers, des Barmherzigen. Alles Lob gehört Allah, dem Herrn der Welten, dem Allerbarmer, dem Barmherzigen, dem Herrscher am Tag des Gerichts. Dir allein dienen wir und Dich allein bitten wir um Hilfe. Führe uns den geraden Weg, den Weg derer, denen Du Gnade erwiesen hast, nicht derer, die Deinen Zorn erregt haben, und nicht der Irregehenden.“',
      when: 'In jeder Rakʿa, im Stehen. Vers 1 ist die Basmala.' },
    amin: { t: 'Āmīn', tk: 'Âmin', ar: ['اٰم۪ينَ'], lat: ['Āmīn.'], de: '„Erhöre uns.“', when: 'Leise, direkt nach der Fātiḥa.' },
    ruku: { t: 'Im Rukūʿ', tk: 'Rükû tesbihi', ar: ['سُبْحَانَ رَبِّيَ الْعَظ۪يمِ'], r: [[1]], lat: ['Subḥāna rabbiya l-ʿaẓīm.'], de: '„Gepriesen ist mein Herr, der Allmächtige.“', n: 3, when: 'In der Verbeugung, dreimal.' },
    semia: { t: 'Samiʿa llāh', tk: 'Semiallâhü limen hamideh', ar: ['سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ'], lat: ['Samiʿa llāhu li-man ḥamidah.'], de: '„Allah hört den, der Ihn lobt.“', when: 'Beim Aufrichten aus dem Rukūʿ.' },
    hamd: { t: 'Rabbanā laka l-ḥamd', tk: 'Rabbenâ lekel hamd', ar: ['رَبَّنَا لَكَ الْحَمْدُ'], r: [[0]], lat: ['Rabbanā laka l-ḥamd.'], de: '„Unser Herr, Dir gebührt das Lob.“', when: 'Wenn du nach dem Rukūʿ aufrecht stehst.' },
    secde: { t: 'In der Sajda', tk: 'Secde tesbihi', ar: ['سُبْحَانَ رَبِّيَ الْاَعْلٰى'], r: [[1]], lat: ['Subḥāna rabbiya l-aʿlā.'], de: '„Gepriesen ist mein Herr, der Höchste.“', n: 3, when: 'In jeder Niederwerfung, dreimal.' },
    tahiyyat: { t: 'Attaḥiyyāt', tk: 'Ettehiyyâtü', ar: ['اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ', 'اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ', 'اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِح۪ينَ', 'اَشْهَدُ اَنْ لَٓا اِلٰهَ اِلَّا اللّٰهُ', 'وَاَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ'],
      lat: ['At-taḥiyyātu lillāhi wa ṣ-ṣalawātu wa ṭ-ṭayyibāt.', 'As-salāmu ʿalaika ayyuha n-nabiyyu wa raḥmatu llāhi wa barakātuh.', 'As-salāmu ʿalainā wa ʿalā ʿibādi llāhi ṣ-ṣāliḥīn.', 'Ašhadu an lā ilāha illa llāh,', 'wa ašhadu anna Muḥammadan ʿabduhū wa rasūluh.'],
      de: '„Alle Ehrerbietung, alle Gebete und alles Gute gehören Allah. Friede sei mit dir, o Prophet, und die Barmherzigkeit Allahs und Sein Segen. Friede sei mit uns und mit den rechtschaffenen Dienern Allahs. Ich bezeuge, dass es keinen Gott gibt außer Allah, und ich bezeuge, dass Muḥammad Sein Diener und Gesandter ist.“',
      when: 'In jedem Sitzen (Qaʿda), nach der 2. Rakʿa und am Ende.' },
    salli: { t: 'Allāhumma ṣalli', tk: 'Allâhümme salli', ar: ['اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰٓى اٰلِ مُحَمَّدٍ', 'كَمَا صَلَّيْتَ عَلٰٓى اِبْرٰه۪يمَ وَعَلٰٓى اٰلِ اِبْرٰه۪يمَ', 'اِنَّكَ حَم۪يدٌ مَج۪يدٌ'],
      lat: ['Allāhumma ṣalli ʿalā Muḥammadin wa ʿalā āli Muḥammad,', 'kamā ṣallaita ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm,', 'innaka ḥamīdun maǧīd.'],
      de: '„O Allah, schenke Muḥammad und der Familie Muḥammads Deine Gnade, so wie Du sie Ibrāhīm und der Familie Ibrāhīms geschenkt hast. Du bist der Lobenswerte, der Ruhmreiche.“', when: 'Im letzten Sitzen, nach dem Attaḥiyyāt.' },
    barik: { t: 'Allāhumma bārik', tk: 'Allâhümme bârik', ar: ['اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰٓى اٰلِ مُحَمَّدٍ', 'كَمَا بَارَكْتَ عَلٰٓى اِبْرٰه۪يمَ وَعَلٰٓى اٰلِ اِبْرٰه۪يمَ', 'اِنَّكَ حَم۪يدٌ مَج۪يدٌ'],
      lat: ['Allāhumma bārik ʿalā Muḥammadin wa ʿalā āli Muḥammad,', 'kamā bārakta ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm,', 'innaka ḥamīdun maǧīd.'],
      de: '„O Allah, segne Muḥammad und die Familie Muḥammads, so wie Du Ibrāhīm und die Familie Ibrāhīms gesegnet hast. Du bist der Lobenswerte, der Ruhmreiche.“', when: 'Im letzten Sitzen, nach dem Allāhumma ṣalli.' },
    atina: { t: 'Rabbanā ātinā', tk: 'Rabbenâ âtinâ', q: ['2:201'], from: 3, clip: [7375210, 7395320], lat: ['Rabbanā ātinā fi d-dunyā ḥasanatan wa fi l-āḫirati ḥasanatan wa qinā ʿaḏāba n-nār.'],
      de: '„Unser Herr, gib uns im Diesseits Gutes und im Jenseits Gutes, und bewahre uns vor der Strafe des Feuers.“', when: 'Im letzten Sitzen, nach den Ṣalawāt.', src: 'Al-Baqara 2:201 (ab „Rabbanā“)' },
    gfirli: { t: 'Rabbanā-ġfir lī', tk: 'Rabbenağfirlî', q: ['14:41'], lat: ['Rabbanā-ġfir lī wa li-wālidayya wa li-l-muʾminīna yauma yaqūmu l-ḥisāb.'],
      de: '„Unser Herr, vergib mir, meinen Eltern und den Gläubigen an dem Tag, an dem die Abrechnung stattfindet.“', when: 'Direkt nach dem Rabbanā ātinā.', src: 'Ibrāhīm 14:41' },
    selam: { t: 'Salām', tk: 'Selâm', ar: ['اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ'], lat: ['As-salāmu ʿalaikum wa raḥmatu llāh.'], de: '„Friede sei mit euch und die Barmherzigkeit Allahs.“', when: 'Am Ende: einmal nach rechts, einmal nach links.' },
    entesselam: { t: 'Allāhumma anta s-salām', tk: 'Allâhümme ente’s-selâm', ar: ['اَللّٰهُمَّ اَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ', 'تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْاِكْرَامِ'],
      lat: ['Allāhumma anta s-salāmu wa minka s-salām,', 'tabārakta yā ḏa l-ǧalāli wa l-ikrām.'],
      de: '„O Allah, Du bist der Friede, und von Dir kommt der Friede. Gesegnet bist Du, o Besitzer der Majestät und der Ehre.“', when: 'Nach dem Salām, wenn das Gebet beendet ist.' },
    kunut1: { t: 'Qunūt 1', tk: 'Kunut duası 1', ar: ['اَللّٰهُمَّ اِنَّا نَسْتَع۪ينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْد۪يكَ', 'وَنُؤْمِنُ بِكَ وَنَتُوبُ اِلَيْكَ', 'وَنَتَوَكَّلُ عَلَيْكَ وَنُثْن۪ي عَلَيْكَ الْخَيْرَ كُلَّهُ', 'نَشْكُرُكَ وَلَا نَكْفُرُكَ', 'وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ'],
      lat: ['Allāhumma innā nastaʿīnuka wa nastaġfiruka wa nastahdīk,', 'wa nuʾminu bika wa natūbu ilaik,', 'wa natawakkalu ʿalaika wa nuṯnī ʿalaika l-ḫaira kullahū,', 'naškuruka wa lā nakfuruk,', 'wa naḫlaʿu wa natruku man yafǧuruk.'],
      de: '„O Allah, wir bitten Dich um Hilfe, um Vergebung und um Rechtleitung. Wir glauben an Dich, wenden uns Dir reumütig zu und vertrauen auf Dich. Wir loben Dich mit allem Guten, wir danken Dir und sind Dir nicht undankbar. Wir sagen uns los von dem, der sich gegen Dich auflehnt, und verlassen ihn.“',
      when: 'Im Witr-Gebet, in der 3. Rakʿa vor dem Rukūʿ.' },
    kunut2: { t: 'Qunūt 2', tk: 'Kunut duası 2', ar: ['اَللّٰهُمَّ اِيَّاكَ نَعْبُدُ وَلَكَ نُصَلّ۪ي وَنَسْجُدُ', 'وَاِلَيْكَ نَسْعٰى وَنَحْفِدُ', 'نَرْجُو رَحْمَتَكَ وَنَخْشٰى عَذَابَكَ', 'اِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ'],
      lat: ['Allāhumma iyyāka naʿbudu wa laka nuṣallī wa nasǧud,', 'wa ilaika nasʿā wa naḥfid,', 'narǧū raḥmataka wa naḫšā ʿaḏābak,', 'inna ʿaḏābaka bi-l-kuffāri mulḥiq.'],
      de: '„O Allah, Dir allein dienen wir, zu Dir beten wir und vor Dir werfen wir uns nieder. Zu Dir eilen wir und Dir dienen wir eifrig. Wir hoffen auf Deine Barmherzigkeit und fürchten Deine Strafe. Deine Strafe trifft gewiss die Ungläubigen.“',
      when: 'Gleich nach dem Qunūt 1.' }
  };
  SUREN.forEach(function (s) {
    T['s' + s] = { t: api.sname(s), tk: 'Sure ' + s, q: surKeys(s), de: SUREN_DE[s], when: 'Als Zusatzsure nach der Fātiḥa.', sura: s };
  });
  // Ḥiṣn al-Muslim (hisnmuslim.com, offene Schnittstelle für Entwickler): je Gebet eine Aufnahme. Am Anfang sagt der Sprecher den Titel
  // („Duʿāʾ ar-rukūʿ, yaqūlu …“), am Ende manchmal „ṯalāṯa marrāt“. Darum spielt nur genau der Gebetstext (Sekunden geprüft per Spracherkennung, 19.12.).
  var HISN = 'https://www.hisnmuslim.com/audio/ar/';
  var HCLIP = { subhaneke: [28, 0.55, 12.1], ruku: [33, 5.30, 7.95], semia: [38, 5.40, 7.85], secde: [41, 4.88, 7.50], tahiyyat: [52, 6.92, 32.75],
    salli: [53, 9.35, 22.30], barik: [53, 23.90, 36.85], entesselam: [66, 13.15, 20.30] };
  Object.keys(T).forEach(function (id) {
    T[id].id = id;
    if (HCLIP[id]) T[id].ext = { u: HISN + HCLIP[id][0] + '.mp3', a: HCLIP[id][1], b: HCLIP[id][2] };
    else if (GAUD_OK && GFILE[id]) T[id].file = GAUD + GFILE[id];
  });

  // Text für die Diyanet-Darstellung (gleiche Logik wie im Koran-Reiter: Allah rot, Medd-Strich rot, Tajwīd-Farben)
  window.DIY = window.DIY || {}; window.DIYR = window.DIYR || {};
  var G = window.DIY.g = {}, GR = window.DIYR.g = {};
  Object.keys(GQ).forEach(function (k) { G[k] = GQ[k]; if (GQR[k]) GR[k] = GQR[k]; });
  Object.keys(T).forEach(function (id) {
    var x = T[id]; if (!x.ar) return;
    x.ar.forEach(function (l, i) { G[id + ':' + i] = [l]; if (x.r && x.r[i]) GR[id + ':' + i] = x.r[i]; });
  });

  /* ---------- Ablauf: Gebet mit 2 Rakʿa (z. B. Farḍ des Morgengebets) ---------- */
  var sure1 = +(store('elifba-g-s1') || 108), sure2 = +(store('elifba-g-s2') || 112);
  if (SUREN.indexOf(sure1) < 0) sure1 = 108; if (SUREN.indexOf(sure2) < 0) sure2 = 112;
  function S1() { return 's' + sure1; } function S2() { return 's' + sure2; }
  var STEPS = [
    { t: 'Vorbereitung', pos: 'Bevor du beginnst', do: ['Du hast die Gebetswaschung (Wuḍūʾ) gemacht, Körper, Kleidung und Platz sind sauber.', 'Stell dich Richtung Qibla (Kaaba). Die Füße stehen etwa vier Finger breit auseinander.', 'Fasse im Herzen die Absicht (Niyya), welches Gebet du betest. Zum Beispiel: „Ich beabsichtige, für Allah das Farḍ des Morgengebets zu beten.“'], x: [] },
    { t: 'Eröffnungs-Takbīr', pos: 'Stehen', do: ['Heb die Hände, bis die Daumen die Ohrläppchen berühren. Die Handflächen zeigen zur Qibla. Frauen heben die Hände bis zu den Schultern.', 'Sprich dabei den Takbīr. Ab jetzt bist du im Gebet.', 'Leg die rechte Hand auf die linke, unterhalb des Nabels. Frauen legen die Hände auf die Brust.'], x: ['tekbir'] },
    { t: 'Subḥānaka', pos: 'Stehen (Qiyām)', do: ['Schau auf die Stelle, an der gleich deine Stirn den Boden berührt.', 'Sprich leise das Subḥānaka.'], x: ['subhaneke'] },
    { t: 'Taʿawwuḏ und Fātiḥa', pos: 'Stehen', do: ['Sprich leise den Taʿawwuḏ.', 'Dann liest du die Fātiḥa. Ihr erster Vers ist die Basmala. Ohne Fātiḥa ist das Gebet nicht vollständig.', 'Danach sagst du leise „Āmīn“.'], x: ['euzu', 'fatiha', 'amin'] },
    { t: 'Zusatzsure', pos: 'Stehen', do: ['Lies nach der Fātiḥa eine kurze Sure, mindestens aber drei kurze Verse. Wähle unten eine Sure aus.'], x: ['S1'], pick: 1 },
    { t: 'Rukūʿ · Verbeugung', pos: 'Verbeugen', do: ['Sprich den Takbīr und beug dich. Die Hände fassen die Knie, Rücken und Kopf bilden eine gerade Linie.', 'Sprich dreimal:'], x: ['tekbir', 'ruku'] },
    { t: 'Aufrichten', pos: 'Aufstehen (Qauma)', do: ['Richte dich auf und sprich dabei das Samiʿa llāh.', 'Wenn du ganz aufrecht stehst, sprich das Rabbanā laka l-ḥamd.'], x: ['semia', 'hamd'] },
    { t: 'Erste Sajda', pos: 'Niederwerfen', do: ['Sprich den Takbīr und wirf dich nieder: zuerst die Knie, dann die Hände, dann Nase und Stirn. Die Zehen zeigen zur Qibla.', 'Sprich dreimal:'], x: ['tekbir', 'secde'] },
    { t: 'Kurzes Sitzen', pos: 'Sitzen (Ǧalsa)', do: ['Sprich den Takbīr und setz dich auf. Bleib einen Moment ruhig sitzen, bis du ganz zur Ruhe kommst.'], x: ['tekbir'] },
    { t: 'Zweite Sajda', pos: 'Niederwerfen', do: ['Sprich den Takbīr und wirf dich ein zweites Mal nieder. Wieder dreimal:'], x: ['tekbir', 'secde'] },
    { t: 'Zweite Rakʿa', pos: 'Stehen', do: ['Steh mit dem Takbīr auf. Die 2. Rakʿa beginnt ohne Subḥānaka und ohne Taʿawwuḏ.', 'Lies die Fātiḥa, sag leise „Āmīn“ und lies eine andere Zusatzsure.'], x: ['tekbir', 'fatiha', 'amin', 'S2'], pick: 2 },
    { t: 'Rukūʿ und Sajdas', pos: 'Wie in der 1. Rakʿa', do: ['Jetzt genau wie in der 1. Rakʿa: Rukūʿ, Aufrichten, Sajda, kurzes Sitzen, zweite Sajda.'], x: ['tekbir', 'ruku', 'semia', 'hamd', 'tekbir', 'secde', 'tekbir', 'tekbir', 'secde'], short: 1 },
    { t: 'Sitzen · Attaḥiyyāt', pos: 'Sitzen (Qaʿda)', do: ['Steh nach der zweiten Sajda nicht auf, sondern setz dich mit dem Takbīr. Die Hände liegen auf den Oberschenkeln.', 'Sprich das Attaḥiyyāt.'], x: ['tekbir', 'tahiyyat'] },
    { t: 'Ṣalawāt', pos: 'Sitzen', do: ['Im letzten Sitzen sprichst du danach die beiden Ṣalawāt auf den Propheten ﷺ.'], x: ['salli', 'barik'] },
    { t: 'Bittgebete', pos: 'Sitzen', do: ['Zum Schluss sprichst du diese beiden Bittgebete aus dem Koran.'], x: ['atina', 'gfirli'] },
    { t: 'Salām', pos: 'Sitzen', do: ['Dreh den Kopf nach rechts und sprich den Salām. Dann nach links und sprich ihn noch einmal.', 'Damit ist das Gebet beendet.'], x: ['selam', 'selam'], lab: ['Nach rechts', 'Nach links'] },
    { t: 'Nach dem Gebet', pos: 'Wenn du möchtest', do: ['Viele sprechen nach dem Salām dieses kurze Bittgebet.'], x: ['entesselam'] }
  ];
  function ids(st) { return st.x.map(function (k) { return k === 'S1' ? S1() : k === 'S2' ? S2() : k; }); }

  /* ---------- Anzeige ---------- */
  function arnum(n) { return api.kArNum(n); }
  function words(key, from) { var w = api.qWords(key); return (from ? w.slice(from) : w).join(' '); }
  // Arabischer Block wie eine Mushaf-Seite: weiß, schlichter Rahmen, Versrosetten
  function arBlock(x, uid) {
    var h = '<div class="dpage gbq" dir="rtl" lang="ar">';
    if (x.sura) h += '<div class="gbh">سُورَةُ ' + SUREN_AR[x.sura] + '</div><div class="gbb">' + words('1:1') + '</div>';
    if (x.q) {
      h += '<p class="dtx">' + x.q.map(function (k, i) {
        return '<span class="t gw" data-u="' + uid + '" data-i="' + i + '">' + words(k, i === 0 ? x.from : 0) + '</span>' +
          (x.from ? '' : ' <span class="dn" data-u="' + uid + '" data-i="' + i + '" role="button" aria-label="Vers ' + k + ' anhören"><b>' + arnum(k.split(':')[1]) + '</b></span>');
      }).join(' ') + '</p>';
    } else {
      h += x.ar.map(function (l, i) { return '<p class="dtx gl"><span class="t gw" data-u="' + uid + '" data-i="' + i + '">' + words(x.id + ':' + i) + '</span></p>'; }).join('');
    }
    return h + '</div>';
  }
  function hasAudio(x) { return !!(x.q || x.file || x.ext); }
  function tracks(x) {
    if (x.clip) { var k = x.q[0].split(':'); var a0 = Math.max(0, x.clip[0]) / 1000, b0 = x.clip[1] / 1000; return [{ u: CLIP + k[0] + '.mp3#t=' + a0.toFixed(2) + ',' + b0.toFixed(2), a: a0, b: b0, i: 0 }]; }
    if (x.q) return x.q.map(function (k, i) { var p = k.split(':'); return { u: AYAH + pad(p[0]) + pad(p[1]) + '.mp3', u2: AYAH2 + pad(p[0]) + pad(p[1]) + '.mp3', i: i }; });
    if (x.ext) return [{ u: x.ext.u + '#t=' + x.ext.a.toFixed(2) + ',' + x.ext.b.toFixed(2), a: x.ext.a, b: x.ext.b, i: -1 }];
    if (x.file) return [{ u: x.file, i: -1 }];
    return [];
  }
  function recOf(x) { return x.q ? REC : x.ext ? 'Ḥiṣn al-Muslim (hisnmuslim.com)' : 'Namaz Duaları (archive.org)'; }
  var NOREC = 'Für diesen Text gibt es noch keine Aufnahme, die genau dazu passt. Lies ihn mit der Umschrift.';
  var uidN = 0, UID = {};
  // Ein Text als Karte: Titel, Arabisch, Umschrift, Bedeutung, Anhören
  function textCard(id, opt) {
    opt = opt || {};
    var x = T[id], uid = 'u' + (++uidN); UID[uid] = { id: id, n: opt.n };
    var n = opt.n || x.n || 1;
    var h = '<article class="gcard" id="' + uid + '"><div class="gch"><div><b>' + esc(opt.lab || x.t) + (n > 1 ? ' <span class="gx">' + n + '×</span>' : '') + '</b><small>' + esc(x.tk) + (x.src ? ' · ' + esc(x.src) : '') + '</small></div>' +
      (hasAudio(x) ? '<button class="gplay" data-u="' + uid + '" aria-label="' + esc(x.t) + ' anhören"><span class="play" aria-hidden="true">▶</span> Anhören</button>' : '') + '</div>' +
      arBlock(x, uid);
    if (!opt.compact) {
      if (x.lat && !x.sura) h += '<p class="glat">' + x.lat.map(esc).join(' ') + '</p>';
      if (x.de) h += '<p class="gde">' + esc(x.de) + '</p>';
      if (!hasAudio(x)) h += '<p class="gnote">' + NOREC + '</p>';
    }
    return h + '</article>';
  }
  function repBar() {
    var r = REP;
    return '<div class="grep"><span>Wiederholen</span><div class="seg" data-name="grep">' + [['1', '1×'], ['3', '3×'], ['5', '5×'], ['10', '10×'], ['0', '∞']].map(function (o) {
      return '<button data-v="' + o[0] + '"' + (String(r) === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>';
    }).join('') + '</div></div>';
  }

  /* ---------- Ton: eigene Abspielliste mit Mitlesen ---------- */
  var REP = +(store('elifba-g-rep') || 1); if ([0, 1, 3, 5, 10].indexOf(REP) < 0) REP = 1;
  var au = new Audio(); au.preload = 'none';
  var Q = [], qi = 0, qrep = 0, qBtn = null, qAll = false, qLoop = false, qOnItem = null, rate = +(store('elifba-rate') || 1) || 1;
  var bar = document.createElement('div'); bar.className = 'player gpl'; bar.hidden = true;
  bar.innerHTML = '<button class="pl-btn" id="g-tog" aria-label="Pause">❚❚</button><div class="pl-info"><span id="g-t"></span><span class="pl-sub" id="g-s"></span></div>' +
    '<button class="pl-chip" id="g-sp" aria-label="Geschwindigkeit">1×</button><button class="pl-chip" id="g-x" aria-label="Stopp">■</button>';
  document.body.appendChild(bar);
  var gT = bar.querySelector('#g-t'), gS = bar.querySelector('#g-s'), gTog = bar.querySelector('#g-tog'), gSp = bar.querySelector('#g-sp');
  function showRate() { gSp.textContent = (rate === 1 ? '1' : rate === 0.75 ? '¾' : '½') + '×'; gSp.classList.toggle('on', rate !== 1); au.playbackRate = rate; }
  showRate();
  gSp.onclick = function () { rate = rate === 1 ? 0.75 : rate === 0.75 ? 0.5 : 1; store('elifba-rate', String(rate)); showRate(); };
  gTog.onclick = function () { if (!Q.length) return; if (au.paused) au.play(); else au.pause(); };
  bar.querySelector('#g-x').onclick = function () { stop(); };
  au.addEventListener('play', function () { gTog.textContent = '❚❚'; gTog.setAttribute('aria-label', 'Pause'); if (qBtn) qBtn.classList.add('on'); });
  au.addEventListener('pause', function () { gTog.textContent = '▶'; gTog.setAttribute('aria-label', 'Abspielen'); if (qBtn) qBtn.classList.remove('on'); });
  function lit() {
    [].forEach.call(document.querySelectorAll('.gw.pl, .dn.pl, .gcard.pl'), function (e) { e.classList.remove('pl'); });
    var it = Q[qi]; if (!it) return;
    var card = document.getElementById(it.uid); if (card) card.classList.add('pl');
    [].forEach.call(document.querySelectorAll('[data-u="' + it.uid + '"]'), function (e) {
      if (e.classList.contains('gplay')) return;
      if (it.i < 0 || +e.dataset.i === it.i) e.classList.add('pl');
    });
  }
  function stop() {
    au.pause(); Q = []; qi = 0; if (qBtn) qBtn.classList.remove('on'); qBtn = null; qAll = false; qOnItem = null;
    bar.hidden = true; lit();
  }
  function subOf(it) { return it.sub + (it.n > 1 ? ' · ' + (qrep + 1) + ' von ' + it.n : (it.n === 0 ? ' · immer wieder' : '')); }
  function startTrack() {
    var it = Q[qi]; if (!it) return;
    it.tried2 = false;
    if (au.src === it.u || au.src === it.u2) { au.currentTime = it.a || 0; au.play().catch(function () {}); }
    else { au.src = it.u; au.playbackRate = rate; au.play().catch(function () {}); }
    gT.textContent = it.title; gS.textContent = subOf(it);
    if (qOnItem) qOnItem(it);
    lit();
  }
  au.addEventListener('loadedmetadata', function () { var it = Q[qi]; au.playbackRate = rate; if (it && it.a && Math.abs(au.currentTime - it.a) > 0.3) au.currentTime = it.a; });
  // Ausschnitt genau am Ende anhalten: timeupdate kommt nur alle 0,25 s, darum zusätzlich alle 10 ms nachsehen.
  function endCheck() { var it = Q[qi]; if (it && it.b && !au.paused && au.currentTime >= it.b - 0.012) { au.pause(); next(); } }
  au.addEventListener('timeupdate', endCheck);
  setInterval(function () { if (Q.length && !au.paused) endCheck(); }, 10);
  au.addEventListener('ended', function () { next(); });
  au.addEventListener('error', function () {
    var it = Q[qi]; if (!it || !au.getAttribute('src')) return;
    if (it.u2 && !it.tried2) { it.tried2 = true; au.src = it.u2; au.playbackRate = rate; au.play().catch(function () {}); return; }
    gS.textContent = 'Aufnahme konnte nicht geladen werden. Bitte Internetverbindung prüfen.';
  });
  // Eine Gruppe = ein Text (z. B. alle Verse der Fātiḥa). Wiederholt wird immer die ganze Gruppe.
  function next() {
    var it = Q[qi]; if (!it) return;
    if (Q[qi + 1] && Q[qi + 1].grp === it.grp) { qi++; startTrack(); return; }
    qrep++;
    if (it.n === 0 || qrep < it.n) { while (qi > 0 && Q[qi - 1].grp === it.grp) qi--; startTrack(); return; }
    qrep = 0; qi++;
    if (qi >= Q.length) { if (qLoop) { qi = 0; startTrack(); return; } stop(); return; }
    startTrack();
  }
  // list: [{id, uid, n, only, step, occ}] → Abspielliste. n = wie oft der ganze Text (0 = immer wieder)
  function playList(list, btn, opt) {
    opt = opt || {};
    if (qBtn && qBtn === btn && Q.length) { if (au.paused) au.play(); else au.pause(); return; }
    api.stopOthers();
    var q = [];
    list.forEach(function (e, g) {
      var x = T[e.id];
      tracks(x).forEach(function (t) {
        if (e.only != null && t.i !== e.only) return;
        q.push({ u: t.u, u2: t.u2, a: t.a, b: t.b, i: t.i, uid: e.uid, n: e.n, grp: g, gid: e.id, step: e.step, occ: e.occ || 0,
          title: x.t + (x.q && x.q.length > 1 && !x.clip ? ' · Vers ' + x.q[t.i].split(':')[1] : ''), sub: (opt.sub ? opt.sub + ' · ' : '') + recOf(x) });
      });
    });
    if (!q.length) { gT.textContent = 'Keine Aufnahme'; gS.textContent = NOREC; bar.hidden = false; return; }
    if (qBtn) qBtn.classList.remove('on');
    au.pause();
    Q = q; qi = 0; qrep = 0; qBtn = btn; qAll = !!opt.all; qLoop = !!opt.loop; qOnItem = opt.onItem || null;
    bar.hidden = false; startTrack();
  }
  function cardList(uid, only) {
    var c = UID[uid], x = T[c.id];
    return [{ id: c.id, uid: uid, n: repN(c.n || x.n || 1), only: only }];
  }
  // Tippen auf Vers, Zeile oder „Anhören“
  app.addEventListener('click', function (ev) {
    var t = ev.target;
    var pb = t.closest('.gplay'); if (pb) { playList(cardList(pb.dataset.u), pb); return; }
    var w = t.closest('.gw, .dn'); if (w && w.dataset.u) {
      var x = T[UID[w.dataset.u].id];
      if (!hasAudio(x)) return;
      if (x.q && !x.clip) playList(cardList(w.dataset.u, +w.dataset.i), w); else playList(cardList(w.dataset.u), w);
      return;
    }
    var sg = t.closest('.seg[data-name="grep"] button');
    if (sg) { REP = +sg.dataset.v; store('elifba-g-rep', String(REP)); [].forEach.call(document.querySelectorAll('.seg[data-name="grep"] button'), function (b) { b.classList.toggle('on', b.dataset.v === sg.dataset.v); }); return; }
  });

  /* ---------- Seiten ---------- */
  var GROUPS = [
    { t: 'Stehen', x: ['tekbir', 'subhaneke', 'euzu', 'fatiha', 'amin', 'suren'] },
    { t: 'Verbeugen und Niederwerfen', x: ['ruku', 'semia', 'hamd', 'secde'] },
    { t: 'Sitzen', x: ['tahiyyat', 'salli', 'barik', 'atina', 'gfirli'] },
    { t: 'Ende des Gebets', x: ['selam', 'entesselam'] },
    { t: 'Witr-Gebet', x: ['kunut1', 'kunut2'] }
  ];
  var RAKA = [
    ['Morgen (Ṣubḥ)', 'Sabah', '2 Sunna · 2 Farḍ'],
    ['Mittag (Ẓuhr)', 'Öğle', '4 Sunna · 4 Farḍ · 2 Sunna'],
    ['Nachmittag (ʿAṣr)', 'İkindi', '4 Sunna · 4 Farḍ'],
    ['Abend (Maġrib)', 'Akşam', '3 Farḍ · 2 Sunna'],
    ['Nacht (ʿIšāʾ)', 'Yatsı', '4 Sunna · 4 Farḍ · 2 Sunna · 3 Witr']
  ];
  function head(view) {
    document.body.classList.toggle('stepmode', view === 'ablauf');
    var sb = document.querySelector('.stepbar'); if (sb && view !== 'ablauf') sb.remove();
    var sl = document.querySelector('.steplist'); if (sl && view !== 'ablauf') sl.remove();
  }
  function overview() {
    head('');
    var h = '<div class="hero"><span class="ar">اَلصَّلَاةُ</span><h1>Das Gebet</h1><p>Alles, was du im Gebet sprichst: auf Arabisch lesen, anhören und so oft wiederholen, bis du es kannst.</p>' +
      '<a class="resume" href="gebet/#ablauf-1"><b>Gebet Schritt für Schritt</b><small>Vom Takbīr bis zum Salām, Beispiel mit 2 Rakʿa</small></a>' +
      '<button class="gall" id="g-all"><span class="play" aria-hidden="true">▶</span> Ganzes Gebet anhören</button></div>';
    GROUPS.forEach(function (g) {
      h += '<section class="gsec"><h2>' + esc(g.t) + '</h2><ul class="list glist">';
      g.x.forEach(function (id) {
        if (id === 'suren') { h += '<li><a href="gebet/#suren"><span class="t">Kurze Suren<small>Zusatzsuren · ' + SUREN.length + ' Suren</small></span><span class="ar">' + SUREN_AR[108] + '</span></a></li>'; return; }
        var x = T[id];
        h += '<li><a href="gebet/#t-' + id + '"><span class="t">' + esc(x.t) + '<small>' + esc(x.tk) + (hasAudio(x) ? ' · ▶' : '') + '</small></span><span class="ar">' + esc((x.ar ? x.ar[0] : '').split(' ').slice(0, 2).join(' ')) + '</span></a></li>';
      });
      h += '</ul></section>';
    });
    h += '<section class="gsec"><h2>Wie viele Rakʿa?</h2><table class="graka">' + RAKA.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b><small>' + esc(r[1]) + '</small></td><td>' + esc(r[2]) + '</td></tr>'; }).join('') + '</table>' +
      '<p class="gnote">Bei 3 oder 4 Rakʿa: Nach der 2. Rakʿa sitzt du, sprichst nur das Attaḥiyyāt und stehst mit dem Takbīr wieder auf. In der 3. und 4. Rakʿa eines Farḍ-Gebets liest du nur die Fātiḥa, ohne Zusatzsure. Erst im letzten Sitzen kommen Ṣalawāt, Bittgebete und Salām.</p></section>';
    h += '<footer>Nach der hanafitischen Rechtsschule, wie in den Gebetsbüchern der Diyanet. Rezitation der Koran-Teile: ' + REC + ' (everyayah.com, quranicaudio.com).' + ' Gebete ohne Koranvers: Aufnahmen von Ḥiṣn al-Muslim (hisnmuslim.com).' + '</footer>';
    app.innerHTML = h;
    document.title = 'Gebet · Elif Ba Ikra';
    document.getElementById('g-all').onclick = function () { playAll(this, null); };
    window.scrollTo(0, 0);
  }
  function back() { return '<a class="gback" href="gebet/">‹ Alle Gebetstexte</a>'; }
  function textPage(id) {
    head('');
    var x = T[id]; if (!x) return overview();
    var say = [x.t + '.', x.when || ''].concat(x.de ? ['Bedeutung: ' + x.de.replace(/[„“]/g, '')] : []);
    app.innerHTML = back() + '<div class="khead"><h1>' + esc(x.t) + '</h1><p class="hint">' + esc(x.tk) + ' · ' + esc(x.when || '') + '</p></div>' +
      '<button class="say" id="g-say">🔊 Erklärung anhören</button>' + repBar() + textCard(id) +
      '<p class="gtip">' + (hasAudio(x) ? 'Tipp: Tippe auf ' + (x.q && !x.clip ? 'einen Vers' : 'den arabischen Text') + ', um ihn zu hören.' : '') + '</p>';
    document.getElementById('g-say').onclick = function () { stop(); api.say(say, this); };
    document.title = x.t + ' · Gebet · Elif Ba Ikra';
    window.scrollTo(0, 0);
  }
  function surenPage() {
    head('');
    app.innerHTML = back() + '<div class="khead"><h1>Kurze Suren</h1><p class="hint">Nach der Fātiḥa liest du eine Zusatzsure. Diese kurzen Suren eignen sich gut.</p></div>' + repBar() +
      SUREN.map(function (s) { return textCard('s' + s); }).join('');
    document.title = 'Kurze Suren · Gebet · Elif Ba Ikra';
    window.scrollTo(0, 0);
  }

  /* Schritt für Schritt */
  var cur = 0;
  function stepSeq(i) {
    var st = STEPS[i], out = [];
    ids(st).forEach(function (id) { var x = T[id]; out.push({ id: id, n: x.n || 1, step: i }); });
    return out;
  }
  function stepHtml(i) {
    var st = STEPS[i], list = ids(st), seen = {};
    var h = '<div class="gstep"><div class="gpos">' + esc(st.pos) + '</div><h1>' + esc(st.t) + '</h1>' +
      '<ul class="gdo">' + st.do.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
      '<div class="gbtns"><button class="say" id="g-say">🔊 Erklärung anhören</button>' + (list.some(function (id) { return hasAudio(T[id]); }) ? '<button class="say" id="g-sall"><span class="play" aria-hidden="true">▶</span> Diesen Schritt anhören</button>' : '') + '</div>';
    if (st.pick) h += '<div class="gpick" data-p="' + st.pick + '">' + SUREN.map(function (s) { var on = (st.pick === 1 ? sure1 : sure2) === s; return '<button data-s="' + s + '"' + (on ? ' class="on"' : '') + '>' + esc(api.sname(s)) + '</button>'; }).join('') + '</div>';
    list.forEach(function (id, k) {
      if (st.short) { if (seen[id]) return; seen[id] = 1; }
      h += textCard(id, { lab: st.lab ? st.lab[k] : null, compact: !!st.short });
    });
    if (!list.length) h += '<p class="gnote">In diesem Schritt sprichst du noch nichts laut. Wenn du bereit bist, tippe auf „Weiter“.</p>';
    if (i === 0) h += '<p class="gnote">Dieses Beispiel hat 2 Rakʿa, wie das Farḍ des Morgengebets. Wie es bei 3 oder 4 Rakʿa geht, steht auf der Übersicht.</p>';
    if (i === STEPS.length - 1) h += '<div class="gend"><b>Geschafft.</b> Du hast das ganze Gebet einmal durchgeklickt. Möge Allah es annehmen.</div>';
    return h + '</div>';
  }
  function ablauf(i, keepAudio) {
    head('ablauf');
    i = Math.max(0, Math.min(STEPS.length - 1, i)); cur = i;
    if (!keepAudio && !qAll) stop();
    uidN = 0; UID = {};
    app.innerHTML = '<div class="gtop"><a class="gback" href="gebet/">‹ Übersicht</a><button class="gall sm" id="g-all"><span class="play" aria-hidden="true">▶</span> Ganzes Gebet</button></div>' + repBar() + stepHtml(i);
    var sb = document.querySelector('.stepbar');
    if (!sb) {
      sb = document.createElement('div'); sb.className = 'stepbar';
      sb.innerHTML = '<button id="st-prev" aria-label="Zurück">‹ Zurück</button><button id="st-pos" aria-label="Alle Schritte zeigen"></button><button id="st-next">Weiter ›</button>';
      document.body.appendChild(sb);
      var sl = document.createElement('div'); sl.className = 'steplist'; sl.hidden = true;
      sl.innerHTML = '<div class="sl-in"><b>Alle Schritte des Gebets</b><ol>' + STEPS.map(function (s, k) { return '<li><button data-s="' + k + '">' + esc(s.t) + '</button></li>'; }).join('') + '</ol><button class="sl-x">Schließen</button></div>';
      document.body.appendChild(sl);
      sb.querySelector('#st-prev').onclick = function () { go(cur - 1); };
      sb.querySelector('#st-next').onclick = function () { if (cur === STEPS.length - 1) { location.hash = ''; return; } go(cur + 1); };
      sb.querySelector('#st-pos').onclick = function () { sl.hidden = false; };
      sl.onclick = function (ev) { var b = ev.target.closest('button'); if (ev.target === sl || (b && b.classList.contains('sl-x'))) { sl.hidden = true; return; } if (b && b.dataset.s) { sl.hidden = true; go(+b.dataset.s); } };
    }
    sb.querySelector('#st-pos').textContent = (i + 1) + ' / ' + STEPS.length;
    sb.querySelector('#st-prev').disabled = i === 0;
    sb.querySelector('#st-next').textContent = i === STEPS.length - 1 ? 'Übersicht ›' : 'Weiter ›';
    [].forEach.call(document.querySelectorAll('.steplist button[data-s]'), function (b) { b.classList.toggle('on', +b.dataset.s === i); });
    var st = STEPS[i];
    document.getElementById('g-say').onclick = function () { stop(); api.say([st.t + '.'].concat(st.do), this); };
    var sa = document.getElementById('g-sall');
    if (sa) sa.onclick = function () { playList(stepList(cur, true).filter(function (e) { return hasAudio(T[e.id]); }).map(function (e) { e.n = repN(e.n); return e; }), sa, { sub: 'Schritt ' + (cur + 1) }); };
    document.getElementById('g-all').onclick = function () { playAll(this, cur); };
    var pk = app.querySelector('.gpick');
    if (pk) pk.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (pk.dataset.p === '1') { sure1 = +b.dataset.s; store('elifba-g-s1', String(sure1)); } else { sure2 = +b.dataset.s; store('elifba-g-s2', String(sure2)); }
      ablauf(cur);
    };
    if (qAll) { var b2 = document.getElementById('g-all'); b2.classList.toggle('on', !au.paused); qBtn = b2; relit(Q[qi]); }
    document.title = 'Gebet · Schritt ' + (i + 1) + ' · Elif Ba Ikra';
    if (!keepAudio) window.scrollTo(0, 0);
  }
  function repN(n) { return REP === 0 ? 0 : (REP === 1 ? n : REP * n); }
  // Abspielliste eines Schritts: jeder Text mit seiner Karte auf der Seite (gleicher Text zweimal → k-te Karte)
  function stepList(i, withCards) {
    var cnt = {};
    return stepSeq(i).map(function (e) { e.occ = cnt[e.id] = (cnt[e.id] === undefined ? 0 : cnt[e.id] + 1); if (withCards) e.uid = cardFor(e.id, e.occ); return e; });
  }
  function cardFor(id, occ) { var c = []; for (var u in UID) if (UID[u].id === id) c.push(u); return c[occ] || c[0] || null; }
  function go(i) { location.hash = 'ablauf-' + (i + 1); }
  // Ganzes Gebet am Stück. Im Schritt-für-Schritt-Modus blättert die Seite mit.
  function playAll(btn, from) {
    var onAbl = from !== null && from !== undefined, list = [];
    STEPS.forEach(function (st, i) { if (onAbl && i < from) return; stepList(i, false).forEach(function (e) { if (hasAudio(T[e.id])) list.push(e); }); });
    if (!list.length) return;
    playList(list, btn, { all: true, loop: REP === 0, sub: 'Ganzes Gebet', onItem: function (it) {
      if (!onAbl) return;
      if (it.step !== cur) { skipStop = true; location.hash = 'ablauf-' + (it.step + 1); return; }
      relit(it);
    } });
  }
  var skipStop = false;
  function relit(it) {
    if (!it) return;
    it.uid = cardFor(it.gid, it.occ); lit();
    var el = it.uid && document.getElementById(it.uid);
    if (el) { var r = el.getBoundingClientRect(); if (r.top > innerHeight * 0.65 || r.bottom < 60) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }

  function route() {
    var hsh = location.hash.replace('#', '');
    var keep = skipStop; skipStop = false;
    if (!keep && !/^ablauf-/.test(hsh)) { if (qAll || Q.length) stop(); }
    uidN = 0; UID = {};
    var m = /^ablauf-(\d+)$/.exec(hsh);
    if (m) return ablauf(+m[1] - 1, keep);
    if (hsh === 'ablauf') return ablauf(0);
    if (hsh === 'suren') return surenPage();
    m = /^t-(\w+)$/.exec(hsh);
    if (m && T[m[1]]) return textPage(m[1]);
    overview();
  }
  window.addEventListener('hashchange', route);
  route();
};
