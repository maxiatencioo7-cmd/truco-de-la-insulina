/* =====================================================================
   El Secreto de la Noche — contenido (OTO 2 de El Truco de la Insulina) · versión HÚNGARA
   Se edita aquí. Los audios (ya en húngaro) están en audios/noche/audio-01.mp3 … audio-07.mp3
   (si un archivo no está, la app muestra el texto para leer).
   ===================================================================== */
window.NOCHE = {
  nombre: "Az Éjszaka Titka",
  sub: "Alvás és kortizol: hogy az inzulin alvás közben is lejjebb menjen",

  intro: "Napközben a turmix segít lejjebb vinni az inzulint. De ha éjjel rosszul alszol, a tested kortizolt termel, a kortizol cukrot kér a májtól, és már reggeli előtt magas inzulinnal ébredsz. Most megmutatom, mit tehetsz, hogy lefekvés előtt lekapcsold a kortizolt, és a tested éjjel is neked dolgozzon.",

  /* ---------- 1. El Ritual de los 20 Minutos ---------- */
  ritual: {
    titulo: "A 20 perces rituálé",
    bajada: "Amit lefekvés előtt csinálsz, lépésről lépésre, hogy lekapcsold a kortizolt. Eszközök nélkül, egy forint kiadás nélkül.",
    cuando: "Kezdd el 20 perccel azelőtt, hogy aludni szeretnél. Ha 23 órakor fekszel le, 22:40-kor indulj.",
    pasos: [
      { n: 1, min: 3, titulo: "Halk fények, képernyők el", texto: "Kapcsold le az erős lámpákat a lakásban, és csak egy meleg fényű lámpát hagyj égve. A telefon menjen repülőgép üzemmódba, vagy töltsön az ágytól távol. A képernyők fehér fénye azt üzeni az agyadnak, hogy nappal van, és fékezi a melatonint.", tip: "Ha az 5. lépés hanganyagához kell a telefon, tedd a fényerőt minimumra, és fordítsd lefelé." },
      { n: 2, min: 5, titulo: "A nap teája", texto: "Készítsd el a mai napra szóló teát (megtalálod Az éjszaka 7 teája résznél), és idd meg langyosan, lassan, ülve. Cukor nélkül; ha szeretnéd, fél teáskanál mézet tehetsz bele, amikor már langyos.", tip: "Legalább 30 perccel lefekvés előtt idd meg, így nem kell éjjel felkelned a mosdóba." },
      { n: 3, min: 5, titulo: "4-7-8 légzés", texto: "Ülve vagy fekve: lélegezz be az orrodon négyig számolva, tartsd bent a levegőt hétig számolva, majd fújd ki lassan a szádon nyolcig számolva. Ismételd meg négyszer, pihenj egy percet, és csináld meg még négyszer. Ez a leggyorsabb módja, hogy lelassuljon a szívverésed, és jelezd a testednek: most már elengedhet.", tip: "Ha szédülsz, csináld rövidebben (3-5-6). A lényeg, hogy a kilégzés hosszabb legyen, mint a belégzés." },
      { n: 4, min: 4, titulo: "Meleg láb", texto: "Egy rövid, langyos zuhany, vagy még egyszerűbben: tedd a lábad 4 percre egy lavór langyos vízbe. Utána a tested hőmérséklete csökken, és ez az egyik jel, amiből tudja, hogy ideje elaludni.", tip: "Ha fázós a lábad, vegyél pamutzoknit az ágyban: segít gyorsabban elaludni." },
      { n: 5, min: 3, titulo: "Hanganyag az ágyban", texto: "Amikor már fekszel és lekapcsoltad a villanyt, indítsd el a ma esti hanganyagot, csukd be a szemed, és kövesd a hangot. Nem kell végighallgatnod: ha közben elalszol, működött.", tip: "Válaszd a hanganyagot aszerint, hogy érzed magad, vagy azt, amit a 21 éjszakás terv mutat." }
    ],
    corto: {
      titulo: "10 perces változat a nehéz estékre",
      texto: "Azokra az estékre, amikor holtfáradt vagy: ne hagyj ki mindent, csináld meg a minimumot.",
      pasos: ["Halk fények, telefon messze (1 perc).", "4 darab 4-7-8 légzés az ágyon ülve (2 perc).", "Feküdj le, és indítsd el a 2. hanganyagot, „Lélegezz” (5 perc, vagy amíg el nem alszol)."]
    }
  },

  /* ---------- 2. Las 7 Infusiones de la Noche ---------- */
  infusiones: [
    { dia: "Hétfő", emoji: "🌼", nombre: "Hárs", para: "Hogy a hetet a hétfői feszültség oldásával kezdd.", ingredientes: ["1 evőkanál hársvirág (vagy 1 filter)", "250 ml víz"], prep: "Melegítsd a vizet forrás előttig, zárd el, és tedd bele a hársat. Fedd le, és hagyd állni 5 percig. Szűrd le.", cuidado: "Nagyon kíméletes. Naponta legfeljebb 3 csészével igyál.", donde: "Biobolt vagy szupermarket" },
    { dia: "Kedd", emoji: "🌿", nombre: "Kamilla citromverbénával", para: "Hogy egyszerre nyugodjon meg a hasad és a fejed.", ingredientes: ["1 filter kamilla", "4-5 levél citromverbéna (friss vagy szárított)", "250 ml víz"], prep: "Önts forró, de nem forrásban lévő vizet a kamillára és a citromverbénára. Fedd le 5 percre, majd szűrd le.", cuidado: "Ha allergiás vagy a fészkesekre vagy a pollenre, először kis mennyiséggel próbáld ki.", donde: "Szupermarket (kamilla), biobolt vagy kertészet (citromverbéna)" },
    { dia: "Szerda", emoji: "🍃", nombre: "Citromfű", para: "A hét közepére, amikor felgyűlik a stressz.", ingredientes: ["1 evőkanál szárított citromfű (vagy egy marék friss)", "250 ml víz"], prep: "Önts forró vizet a citromfűre, fedd le 7 percre, és szűrd le. Enyhe citromillata van.", cuidado: "Ha pajzsmirigy-problémád van, kérdezd meg az orvosodat, mielőtt mindennap innád.", donde: "Biobolt" },
    { dia: "Csütörtök", emoji: "💜", nombre: "Golgotavirág", para: "Azokra az éjszakákra, amikor nehezen kapcsolnak ki a gondolataid.", ingredientes: ["1 teáskanál szárított golgotavirág (passiflóra)", "250 ml víz"], prep: "Önts forró vizet a golgotavirágra, fedd le 8 percre, és szűrd le.", cuidado: "Ne kombináld altatóval vagy alkohollal. Terhesség és szoptatás alatt kerüld.", donde: "Biobolt vagy gyógynövénybolt" },
    { dia: "Péntek", emoji: "🌱", nombre: "Édeskömény", para: "Egy kiadósabb vacsora után: csökkenti a puffadást és segíti az emésztést.", ingredientes: ["1 teáskanál édesköménymag (vagy ánizs)", "250 ml víz"], prep: "Egy kanállal kicsit törd össze a magokat, öntsd fel forró vízzel, fedd le 7 percre, és szűrd le.", cuidado: "Terhesség alatt ne idd minden nap.", donde: "Szupermarket vagy biobolt" },
    { dia: "Szombat", emoji: "🥛", nombre: "Langyos fahéjas tej", para: "Egy kényeztetőbb estére, a rutinból való kilépés nélkül.", ingredientes: ["200 ml tej (vagy cukrozatlan növényi ital)", "1 bő csipet fahéj", "Ha szeretnéd: 1 csipet szerecsendió"], prep: "Melegítsd fel a tejet, de ne forrald fel, add hozzá a fahéjat, keverd meg, és idd langyosan.", cuidado: "Ha a tej puffaszt, használj cukrozatlan növényi italt.", donde: "Szupermarket" },
    { dia: "Vasárnap", emoji: "🌙", nombre: "Macskagyökér", para: "A vasárnap esti szorongásra vagy a nagyon nyugtalan éjszakákra.", ingredientes: ["1 teáskanál szárított macskagyökér (vagy 1 filter)", "250 ml víz"], prep: "Önts forró vizet a macskagyökérre, fedd le 10 percre, és szűrd le. Erős az illata; néhány mentalevéllel finomabb az íze.", cuidado: "Ne kombináld altatóval, nyugtatóval vagy alkohollal. Ne használd 2 hétnél tovább minden este egyfolytában. Terhesség és szoptatás alatt kerüld.", donde: "Biobolt vagy gyógynövénybolt" }
  ],

  /* ---------- 3. Los 7 Audios para Dormir ---------- */
  audios: [
    { n: 1, titulo: "Engedd el a napot", para: "Hogy lezárd a napot, és a gondokat az ágyon kívül hagyd.",
      guion: "Szia. Klaudia vagyok. Helyezkedj el kényelmesen az ágyban... kapcsold le a villanyt... és fordítsd le a telefont. Ma este már semmit nem kell csinálnod. Mára eleget tettél.\n\nVegyél levegőt az orrodon, lassan... és fújd ki a szádon, hosszan, mintha egy gyertyát fújnál el. Még egyszer... belégzés... és ki.\n\nMost javaslok valamit. Képzeld el, hogy az ágyad mellett van egy doboz. Egy fadoboz, tetővel. Ebbe tesszük el a napot.\n\nGondolj az első dologra, ami nyomaszt. Lehet a munka, egy számla, valami, amit mondtak neked. Nem kell megoldanod. Csak nevezd meg magadban... és tedd a dobozba. El van téve. Holnap is ott lesz, ha szükséged van rá.\n\nMost gondolj a másodikra. Valami, ami félbemaradt, valami, ami nem úgy sikerült, ahogy szeretted volna. Az is a dobozba kerül. Ma este nem a tiéd.\n\nÉs ha bármi más is eszedbe jut... az is mehet bele.\n\nMost csukd le a dobozt. Lassan. Halld a kattanást. A nap bent maradt. Az ágyon kívül.\n\nLélegezz újra... belégzés... és ki.\n\nÉrezd, ahogy a tested súlya a matracra nehezedik. A sarkad... a lábad... a hátad... a vállad. Minden megtámaszkodik. Semmit nem kell tartanod.\n\nValahányszor visszajön egy gondolat, és vissza fog jönni, mert így működik a fej, ne bosszankodj. Mondd neki: „holnap”. És tedd a dobozba.\n\nAmíg alszol, a tested elvégzi a dolgát. Csökken a kortizol... csökken az inzulin... regenerálódsz. Semmit nem kell tenned érte. Csak pihenni.\n\nBelégzés... és ki.\n\nMegtetted, amit ma meg kellett tenned. Most a pihenés jön. Jó éjszakát." },
    { n: 2, titulo: "Lélegezz", para: "Vezetett 4-7-8 légzés. A legrövidebb, és a nehéz éjszakákon a leghasznosabb.",
      guion: "Szia. Klaudia vagyok. Ma este csak egy dolgot csinálunk: lélegzünk. Semmi mást.\n\nFeküdj a hátadra vagy az oldaladra, ahogy kényelmesebb. Tedd az egyik kezed a hasadra.\n\nNégyig lélegzünk be, hétig tartjuk bent, és nyolcig fújjuk ki. Én számolok veled.\n\nBelégzés az orron... egy... kettő... három... négy.\nTartsd bent... egy... kettő... három... négy... öt... hat... hét.\nÉs fújd ki a szádon, lassan... egy... kettő... három... négy... öt... hat... hét... nyolc.\n\nNagyon jó. Még egyszer.\n\nBelégzés... kettő... három... négy.\nTartsd bent... kettő... három... négy... öt... hat... hét.\nKi... kettő... három... négy... öt... hat... hét... nyolc.\n\nÉrezd, ahogy a kezed emelkedik és süllyed a hasaddal.\n\nMég egyszer.\n\nBelégzés... kettő... három... négy.\nTartsd bent... kettő... három... négy... öt... hat... hét.\nKi... kettő... három... négy... öt... hat... hét... nyolc.\n\nÉs a kör utolsó légzése.\n\nBelégzés... kettő... három... négy.\nTartsd bent... kettő... három... négy... öt... hat... hét.\nKi... kettő... három... négy... öt... hat... hét... nyolc.\n\nMost hagyd abba a számolást. Lélegezz úgy, ahogy jólesik, erőlködés nélkül.\n\nAmikor a kilégzés hosszabb, mint a belégzés, a szíved lelassul. És a tested megérti, hogy biztonságban van. Hogy lekapcsolhatja a kortizolt. Hogy alhat.\n\nHa éjjel valamikor felébredsz, térj vissza ehhez: négy... hét... nyolc.\n\nLélegezz így tovább, nyugodtan. Én még egy kicsit itt maradok veled csendben.\n\n...\n\nJó éjszakát." },
    { n: 3, titulo: "Nehéz test", para: "Ellazítás tetőtől talpig, amikor feszült a tested.",
      guion: "Szia. Klaudia vagyok. Feküdj a hátadra, a karod a tested mellett. Csukd be a szemed.\n\nAlulról felfelé végigmegyünk a testeden, és minden részét ellazítjuk.\n\nA lábfejeddel kezdünk. Szorítsd össze erősen a lábujjaidat... még egy kicsit... és engedd el. Érezd, ahogy a lábfejed elnehezedik. Nagyon nehéz lesz. Belesüpped a matracba.\n\nMost a vádlid. Feszítsd meg... és engedd el. A nehézség felkúszik a lábadon.\n\nA combod. Szorítsd meg... tartsd... és engedd el. Az egész lábad nehéz, meleg, mozdulatlan.\n\nA feneked és a csípőd. Szorítsd... és engedd el. Érezd, ahogy a csípőd megtámaszkodik.\n\nA hasad. Fújd fel levegővel... és engedd el. Hagyd puhán. Nincs mit tartanod.\n\nA kezed. Szorítsd ökölbe erősen... még jobban... és nyisd ki. Az ujjaid ellazulnak.\n\nA karod. Feszítsd meg... és engedd el. Nehezen hullik a tested mellé.\n\nA vállad. Húzd fel a füledig... tartsd... és engedd le. Itt rengeteg minden megül a napból. Engedd el.\n\nAz arcod. Szorítsd össze a szemed, a szád, a homlokod... és engedd el. Kicsit nyisd szét a fogaidat. Lazítsd el a nyelved. Lazítsd el a szemöldököd közét.\n\nMost az egész tested nehéz. Mintha meleg homokból lenne.\n\nLélegezz... és minden kilégzéssel egy kicsit nehezebb leszel. Egy kicsit mozdulatlanabb.\n\nHa valamelyik részed újra megfeszült, térj vissza hozzá, és engedd el.\n\nA tested tud aludni. Csak arra volt szüksége, hogy hagyd.\n\nMaradj így... nehezen... nyugodtan... és engedd el magad. Jó éjszakát." },
    { n: 4, titulo: "Pörgő fej", para: "Amikor nem tudod abbahagyni a gondolkodást.",
      guion: "Szia. Klaudia vagyok. Ha ezt a hanganyagot hallgatod, valószínűleg nem áll meg a fejed. A holnapon gondolkodsz, azon, amit nem csináltál meg, azon, amit valaki mondott. Semmi baj. Mindenkivel megesik. Nem harcolunk a gondolatokkal. Hagyjuk, hogy elvonuljanak.\n\nVegyél mély levegőt... és fújd ki hosszan.\n\nKépzeld el, hogy egy nyári éjszakán a fűben fekszel, és az eget nézed. Felhők úsznak el lassan.\n\nMinden gondolat, ami felbukkan, egy felhő. Látod, ahogy jön... nézed... és hagyod elúszni. Nem ülsz fel rá. Nem követed. Csak nézed, ahogy elmegy.\n\nItt egy: „holnap meg kell csinálnom ezt meg ezt”. Ez egy felhő. Elúszik.\n\nItt egy másik: „és ha nem sikerül?”. Még egy felhő. Elúszik.\n\nA felhők között ott az ég. Sötét, nyugodt ég, néhány csillaggal. Az az ég te vagy. A felhők elmennek, az ég marad.\n\nMost adjunk a fejednek valami elfoglaltságot. Számoljunk visszafelé százról, hármasával. Száz... kilencvenhét... kilencvennégy... Folytasd te, lassan, a saját tempódban. Ha elveszted a fonalat, nem baj. Kezdd újra százról.\n\nSzámolás közben lélegezz lassan.\n\n...\n\nA pörgő fej a kortizol. Nem te vagy ilyen. A tested van riadókészültségben. És minden lassú légzés kihozza ebből az állapotból.\n\nSzámolj tovább... vagy csak nézd, ahogy a felhők elúsznak.\n\nNem kell elaludnod. Csak pihenned. Az alvás magától jön, amikor már nem keresed.\n\nJó éjszakát." },
    { n: 5, titulo: "Ha hajnali 3-kor felébredsz", para: "Hogy visszaaludj, ha az éjszaka közepén felébredsz.",
      guion: "Szia. Klaudia vagyok. Ha az éjszaka közepén felébredtél, először a legfontosabb: ne nézd meg, hány óra van. Nem kell tudnod. Az óra nézegetése beindítja a fejet, és elkezdesz számolgatni.\n\nMaradj fekve. Ne kapcsold fel a villanyt.\n\nA hajnali háromkor ébredés sokszor a kortizol miatt van. Ez normális. Nem jelenti, hogy valami baj van. És azt sem, hogy oda az éjszaka.\n\nLélegezz velem. Belégzés négyig... tartsd bent hétig... fújd ki nyolcig. Még egyszer... négy... hét... nyolc.\n\nHa száraz a szád, igyál egy korty vizet, és feküdj vissza.\n\nHa éhesen ébredtél, lehet, hogy túl korán vagy túl könnyűt vacsoráztál. Legközelebb tegyél fehérjét a vacsorába. Ma éjjel, ha nem hagy az éhség, egyél pár szem mandulát vagy diót, lassan, és bújj vissza az ágyba.\n\nMost lazítsd el az arcod. A homlokod... a szemed... az állkapcsod. Nyisd szét a fogaidat.\n\nLazítsd el a vállad. Hagyd leereszkedni.\n\nÉs most ne próbálj elaludni. Komolyan. Csak azt tűzd ki célul, hogy csukott szemmel pihensz. A pihenés is regenerál. Amikor abbahagyod a harcot az alvásért, az alvás visszatér.\n\nHa hosszabb idő után is ébren vagy, kelj fel, menj át egy másik szobába, nagyon halk fénynél olvass pár percig valamit papíron, és akkor feküdj vissza, amikor álmos vagy. Az ágy alvásra való, nem az álmatlansággal való küzdelemre.\n\nMost csak lélegezz... belégzés... és fújd ki hosszan.\n\nJól vagy. Biztonságban vagy. A tested tudja, hogyan aludjon vissza.\n\nJó éjszakát." },
    { n: 6, titulo: "Szorongás", para: "A nyugtalan éjszakákra, vagy amikor szorít a mellkasod.",
      guion: "Szia. Klaudia vagyok. Ha szorít a mellkasod, gyorsan ver a szíved, vagy gombóc van a gyomrodban, haladjunk lassan. Nem vagy egyedül.\n\nElőször is támaszd meg a lábad valamin: a matracon, a lepedőn. Érezd, hogy itt vagy. Az ágyadban. Az otthonodban.\n\nAz érzékeiddel hozzuk vissza a fejedet a jelenbe.\n\nNevezz meg csendben három dolgot, amit meg tudsz érinteni. A lepedő. A párna. A kezed.\n\nMost két dolgot, amit hallasz. Lehet az én hangom. Lehet egy távoli autó, a hűtő, a saját légzésed.\n\nÉs egy dolgot, aminek érzed az illatát. A tea illata, a párna, bármi.\n\nNagyon jó. Itt vagy.\n\nMost tedd az egyik kezed a mellkasodra, a másikat a hasadra. Lélegezz be az orrodon úgy, hogy a levegő a hasadon lévő kezedhez menjen... és fújd ki hosszan a szádon. Még egyszer. A mellkasodon lévő kéz alig mozdul. A hasadon lévő emelkedik és süllyed.\n\nA szorongás olyan, mint egy hullám. Felemelkedik... eléri a csúcsát... és lecsillapodik. Mindig lecsillapodik. Semmit nem kell tenned érte. Csak lélegezni, amíg elvonul.\n\nBelégzés... és ki.\n\nMondd magadban csendben: „ez egy érzés, nem veszély”. „Ez el fog múlni.” „Biztonságban vagyok.”\n\nLélegezz tovább, a kezed a hasadon.\n\nHa a szorongás nagyon erős, vagy gyakran visszatér, beszélj róla az orvosoddal. Segítséget kérni is része annak, hogy vigyázol magadra.\n\nMa éjjelre ennyi elég: lélegezni, itt lenni, és hagyni, hogy a hullám elcsituljon.\n\nMár csillapodik. Belégzés... és ki.\n\nJó éjszakát." },
    { n: 7, titulo: "Hála", para: "Hogy valami széppel zárd a napot, és nyugodt fejjel aludj el.",
      guion: "Szia. Klaudia vagyok. Ma este másképp zárjuk a napot. Nem azzal, ami hiányzott, hanem azzal, ami megvolt.\n\nVegyél mély levegőt... és fújd ki.\n\nGondolj egy jó dologra, ami ma történt veled. Nem kell nagynak lennie. Egy finom kávé. Egy üzenet valakitől, akit szeretsz. Egy kis napsütés. Maradj egy pillanatig ennél a képnél. Érezd, amit akkor éreztél.\n\nMost gondolj valamire, amit ma magadért tettél. Megittad a turmixot. Ittál vizet. Sétáltál egy kicsit. Kicsit korábban lefeküdtél. Bármi. Ismerd el. Ezt te csináltad.\n\nÉs most gondolj egy emberre. Valakire, aki jót tesz neked. Képzeld el az arcát. Küldj neki csendben egy köszönömöt.\n\nLélegezz... belégzés... és ki.\n\nAmikor úgy zárod a napot, hogy arra gondolsz, ami jól sikerült, a tested leengedi a védelmét. A kortizol csökken. És az éjszaka a szövetségeseddé válik.\n\nHolnap új nap. Nem kell tökéletesnek lennie. Csak egy kicsit jobbnak, mint a mai.\n\nMinden éjszaka, amikor jól alszol, csökken az inzulinod, a tested regenerálódik, és könnyebbnek érzed magad ébredéskor. Amit csinálsz, működik, még ha a tükörben egyelőre nem is látod.\n\nÉrezd, ahogy a tested nehéz... meleg... nyugodt.\n\nKöszönöm, hogy ma vigyáztál magadra. Jó éjszakát." }
  ],

  /* ---------- 4. La Cena que te Deja Dormir ---------- */
  cena: {
    titulo: "Vacsora a nyugodt alvásért",
    bajada: "Mit és mikor vacsorázz, hogy az emésztés ne ébresszen fel hajnali 3-kor.",
    horario: "Vacsorázz 2-3 órával lefekvés előtt. Ha 23 órakor fekszel le, az ideális vacsoraidő 20 és 21 óra között van. Ha egy nap később eszel, legyen könnyebb a vacsora.",
    errores: [
      { t: "Késői, nehéz vacsora", d: "Ha teljes gőzzel dolgozó emésztéssel fekszel le, megemelkedik a testhőmérsékleted, és felébredsz. Egy nagy, lisztes vacsora ráadásul épp lefekvés előtt emeli meg az inzulinodat." },
      { t: "Édes desszert lefekvés előtt", d: "Az esti cukor megemeli a vércukrot, aztán hirtelen leejti, és ez a zuhanás hajnalban felébreszt, szapora szívveréssel vagy éhesen." },
      { t: "Képernyő az asztalnál", d: "Ha a telefont vagy a tévét nézed evés közben, gyorsabban és többet eszel, a fény pedig fékezi a melatonint." }
    ],
    plato: "Vacsoránál is számít a tányérsorrend: először a zöldség, aztán a fehérje, a végén pedig, ha van, a szénhidrát. Egy kis adag szénhidrát este (fél burgonya, egy kevés rizs, egy szelet pirított rozskenyér) segít aludni; ami nem segít, az a tészta-hegy.",
    platos: [
      { n: "Sütőtökkrémleves főtt tojással", p: "Könnyű, meleg, a tojás pedig fehérjét ad, hogy ne ébresszen fel az éhség." },
      { n: "Serpenyős hekk sütőtökpürével", p: "A hal könnyen emészthető, a sütőtök pedig jólesően melengető." },
      { n: "Zöldséges omlett salátával", p: "10 perc alatt kész. Teljes értékű fehérje, semmi nehéz." },
      { n: "Sült csirke cukkinivel és fél burgonyával", p: "Egy kis adag burgonya este segít aludni, és nem emeli túl az inzulint." },
      { n: "Fedetlen zöldséges pite salátával", p: "Egy szelet, csak alsó tésztával; a zöldségből annyit ehetsz, amennyit szeretnél." },
      { n: "Zöldségleves tépett csirkehússal", p: "Ideális egy bőséges evéssel teli vagy puffadós nap után." },
      { n: "Cukkinis rántotta túróval", p: "Egyszerű, olcsó, a túró pedig triptofánt ad." },
      { n: "Langyos lencsesaláta zöldségekkel", p: "Rost és növényi fehérje: a cukor lassan szívódik fel, és nem ébredsz fel." },
      { n: "Natúr tonhal vagy makréla vegyes salátával és tojással", p: "Azokra az estékre, amikor nincs kedved főzni." },
      { n: "Túróval és spenóttal töltött sütőtök", p: "Finom, laktató és kíméletes az emésztéshez." }
    ],
    despertar: {
      titulo: "Ha mégis felébredsz",
      pasos: ["Ne nézd meg az órát, és ne vedd kézbe a telefont.", "Egy korty víz és négy 4-7-8 légzés.", "Ha tényleg éhes vagy: pár szem mandula vagy dió, és legközelebb tegyél több fehérjét a vacsorába.", "Ha egy idő után is ébren vagy, indítsd el az 5. hanganyagot: „Ha hajnali 3-kor felébredsz”."]
    }
  },

  /* ---------- 5. El Plan de 21 Noches ---------- */
  semanas: ["1. hét · Megnyugvás", "2. hét · Ritmus", "3. hét · Kitartás"],
  focos: [
    "Ma este csak próbáld ki a teljes rituálét, erőltetés nélkül. Figyeld meg, mennyi ideig tart.",
    "Válaszd ki, mikor fekszel le, és tartsd magad hozzá egész héten, hétvégén is.",
    "A telefon maradjon a hálószobán kívül, vagy legyen repülőgép üzemmódban már az 1. lépéstől.",
    "Ha nehezen alszol el, csináld meg kétszer a 4-7-8 légzést.",
    "Nézd át a vacsorádat: befejezted 2 órával lefekvés előtt?",
    "Péntek: ha elmész valahova vagy házon kívül vacsorázol, legalább a 10 perces változatot csináld meg.",
    "Nézd vissza a hetet: melyik éjszaka aludtál a legjobban? Ismételd meg, amit akkor csináltál.",
    "2. hét: elkezdjük beállítani a belső órát. Minden nap ugyanakkor kelj fel.",
    "Reggel tölts egy kis időt természetes fényben: segít, hogy este elaludj.",
    "16 óra után semmi kávé.",
    "Ha hajnalban felébredsz, a telefon nézegetése helyett hallgasd meg az 5. hanganyagot.",
    "Próbálj 15 perccel korábban vacsorázni, mint szoktál.",
    "Hétvége: ugyanakkor feküdj le, legfeljebb egy óra eltéréssel, akkor is, ha később.",
    "Nézd meg a fejlődésedet: kevésbé ébredsz puffadtan, mint az 1. héten?",
    "3. hét: kitartás. A rituálé már szokás; csináld meg anélkül, hogy az alkalmazást néznéd.",
    "A hála estéje: hallgasd meg a 7. hanganyagot, akkor is, ha nem az a soros.",
    "Ha egy este kimarad, ne kompenzálj: holnap visszatérsz a rituáléhoz, és kész.",
    "Próbálj teljesen sötét és kissé hűvös szobában aludni.",
    "Válaszd ki a rituálé 3 elemét, amiről soha nem mondasz le.",
    "Hosszú hétvége vagy program: 10 perces változat, és irány az ágy.",
    "A terv utolsó éjszakája. Amit napközben csinálsz, azt már nem veszíted el éjjel. Csak így tovább 💛"
  ]
};
