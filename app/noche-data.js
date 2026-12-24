/* =====================================================================
   El Secreto de la Noche — contenido (OTO 2 de El Truco de la Insulina) · versión CROATA
   Se edita aquí. Los audios están en audios/noche/audio-01.mp3 … audio-07.mp3
   (OJO: los mp3 actuales están en croata; si un archivo no está, la app muestra el texto para leer).
   ===================================================================== */
window.NOCHE = {
  nombre: "Tajna noći",
  sub: "San i kortizol: kako bi inzulin padao i dok spavaš",

  intro: "Danju ti smoothie pomaže sniziti inzulin. Ali ako loše spavaš noću, tijelo proizvodi kortizol, kortizol traži šećer od jetre i budiš se s visokim skokom inzulina i prije doručka. Ovdje ti pokazujem što možeš učiniti da smiriš kortizol prije spavanja, kako bi tijelo radilo za tebe i noću.",

  /* ---------- 1. El Ritual de los 20 Minutos ---------- */
  ritual: {
    titulo: "Ritual od 20 minuta",
    bajada: "Ono što radiš prije spavanja, korak po korak, da isključiš kortizol. Bez uređaja, bez trošenja ijednog centa.",
    cuando: "Započni 20 minuta prije nego što želiš spavati. Ako ideš u krevet u 23:00, počni u 22:40.",
    pasos: [
      { n: 1, min: 3, titulo: "Priguši svjetla, isključi ekrane", texto: "Ugasi jaka svjetla u kući i ostavi samo jednu lampu s toplim svjetlom. Stavi mobitel u zrakoplovni način rada ili ga ostavi da se puni daleko od kreveta. Bijelo svjetlo s ekrana govori tvom mozgu da je dan i usporava melatonin.", tip: "Ako ti treba mobitel za zvučni zapis u 5. koraku, smanji svjetlinu na minimum i stavi ga ekranom prema dolje." },
      { n: 2, min: 5, titulo: "Dnevni biljni čaj", texto: "Napravi dnevni biljni čaj (naći ćeš ga u „7 biljnih čajeva noći”) i pij ga mlakog, polako, dok sjediš. Bez šećera; ako želiš, možeš dodati pola žličice meda kad postane mlak.", tip: "Popij ga barem 30 minuta prije spavanja kako ne bi morala ustajati noću na WC." },
      { n: 3, min: 5, titulo: "Diši 4-7-8", texto: "Sjedeći ili ležeći: udiši kroz nos dok brojiš do četiri, zadrži dah dok brojiš do sedam i polako izdiši kroz usta dok brojiš do osam. Ponovi četiri puta, odmori se jednu minutu i napravi to još četiri puta. To je najbrži način da smiriš srce i kažeš svom tijelu: sada se možeš opustiti.", tip: "Ako ti se zavrti u glavi, napravi kraću verziju (3-5-6). Najvažnije je da je izdisaj duži od udisaja." },
      { n: 4, min: 4, titulo: "Tople noge", texto: "Brzo, mlako tuširanje ili, još jednostavnije: drži noge 4 minute u lavoru s mlakom vodom. Nakon toga tvoja tjelesna temperatura pada, a to je jedan od signala koji mu govori da je vrijeme za spavanje.", tip: "Ako često imaš hladne noge, ostavi pamučne čarape u krevetu: brže ćeš zaspati." },
      { n: 5, min: 3, titulo: "Zvučni zapis u krevetu", texto: "Kad legneš, s ugašenim svjetlom, pusti večernji zvučni zapis, zatvori oči i dopusti da te glas vodi. Ne moraš ga slušati do kraja: ako zaspiš prije, znači da je djelovalo.", tip: "Odaberi zvučni zapis prema svom raspoloženju ili onaj koji predlaže plan za 21 noć." }
    ],
    corto: {
      titulo: "10-minutna verzija za teške večeri",
      texto: "Za večeri kada si iscrpljena: nemoj odustati od svega, napravi barem minimum.",
      pasos: ["Priguši svjetlo, odloži telefon (1 minuta).", "4 udaha 4-7-8 sjedeći na krevetu (2 minute).", "Legni i pusti zvučni zapis 2, „Diši” (5 minuta, ili dok ne zaspiš)."]
    }
  },

  /* ---------- 2. Las 7 Infusiones de la Noche ---------- */
  infusiones: [
    { dia: "Ponedjeljak", emoji: "🌼", nombre: "Lipa", para: "Za početak tjedna i otpuštanje ponedjeljne napetosti.", ingredientes: ["1 žlica lipe (ili 1 vrećica čaja)", "2,5 dl vode"], prep: "Zagrij vodu do pred vrenje, makni s vatre i dodaj lipu. Ostavi poklopljeno 5 minuta. Procijedi.", cuidado: "Vrlo blago. Ne više od 3 šalice dnevno.", donde: "Trgovina zdrave hrane ili supermarket" },
    { dia: "Utorak", emoji: "🌿", nombre: "Kamilica i limunovac", para: "Za smirivanje i trbuha i glave.", ingredientes: ["1 vrećica čaja od kamilice", "4-5 listova limunovca (svježih ili suhih)", "2,5 dl vode"], prep: "Prelij kamilicu i limunovac toplom, ali ne kipućom vodom. Ostavi poklopljeno 5 minuta i procijedi.", cuidado: "Ako si alergična na glavočike ili pelud, počni s malom količinom.", donde: "Supermarket (kamilica), trgovina zdrave hrane ili vrtni centar (limunovac)" },
    { dia: "Srijeda", emoji: "🍃", nombre: "Matičnjak", para: "Za sredinu tjedna, kada se stres nakuplja.", ingredientes: ["1 žlica suhog matičnjaka (ili šaka svježeg)", "2,5 dl vode"], prep: "Prelij matičnjak toplom vodom, ostavi poklopljeno 7 minuta i procijedi. Ima blag miris limuna.", cuidado: "Ako imaš problema sa štitnjačom, pitaj svog liječnika prije nego što ga piješ svaki dan.", donde: "Trgovina zdrave hrane" },
    { dia: "Četvrtak", emoji: "💜", nombre: "Pasiflora", para: "Za noći kada ti misli ne daju mira.", ingredientes: ["1 žličica suhe pasiflore", "2,5 dl vode"], prep: "Prelij pasifloru toplom vodom, ostavi poklopljeno 8 minuta i procijedi.", cuidado: "Ne kombiniraj s lijekovima za spavanje ili alkoholom. Izbjegavati tijekom trudnoće i dojenja.", donde: "Trgovina zdrave hrane" },
    { dia: "Petak", emoji: "🌱", nombre: "Komorač", para: "Nakon teže večere: smanjuje nadutost i pomaže probavi.", ingredientes: ["1 žličica sjemenki komorača (ili anisa)", "2,5 dl vode"], prep: "Lagano zgnječi sjemenke žlicom, prelij toplom vodom, ostavi poklopljeno 7 minuta i procijedi.", cuidado: "Nemoj ga piti svaki dan tijekom trudnoće.", donde: "Supermarket ili trgovina zdrave hrane" },
    { dia: "Subota", emoji: "🥛", nombre: "Mlačno mlijeko s cimetom", para: "Za mirniju večer, bez prekidanja rutine.", ingredientes: ["2 dl mlijeka (ili nezaslađenog biljnog napitka)", "1 dobar prstohvat cimeta", "Ako želiš: 1 prstohvat muškatnog oraščića"], prep: "Zagrij mlijeko bez da prokuha, dodaj cimet, promiješaj i popij mlačno.", cuidado: "Ako te mlijeko nadima, odaberi nezaslađeni biljni napitak.", donde: "Supermarket" },
    { dia: "Nedjelja", emoji: "🌙", nombre: "Odoljen", para: "Za nedjeljnu tjeskobu ili vrlo nemirne noći.", ingredientes: ["1 žličica suhog odoljena (ili 1 vrećica čaja)", "2,5 dl vode"], prep: "Prelij odoljen toplom vodom, ostavi poklopljeno 10 minuta i procijedi. Miris je jak; s nekoliko listića mente okus postaje blaži.", cuidado: "Ne kombiniraj s lijekovima za spavanje, sedativima ili alkoholom. Ne više od 2 tjedna zaredom svaku večer. Izbjegavati tijekom trudnoće i dojenja.", donde: "Trgovina zdrave hrane" }
  ],

  /* ---------- 3. Los 7 Audios para Dormir ---------- */
  audios: [
    { n: 1, titulo: "Otpusti dan", para: "Za završetak dana i ostavljanje briga izvan kreveta.",
      guion: "Dobra večer. Ovdje Claudia. Udobno se smjesti u krevet... ugasi svjetlo... i okreni telefon. Večeras više nemaš što raditi. Za danas si učinila dovoljno.\n\nPolako udahni kroz nos... i dugo izdahni kroz usta, kao da pušeš u svijeću. Još jednom... udahni... i izdahni.\n\nSada ti nešto predlažem. Zamisli da pored tvog kreveta stoji kutija. Drvena kutija s poklopcem. Tamo ćemo pospremiti dan.\n\nPomisli na prvu stvar koja te tišti. To može biti posao, račun, nešto što ti je netko rekao. Ne moraš to riješiti. Samo to spomeni u sebi... i stavi u kutiju. Pospremljeno je. Sutra će i dalje biti tamo ako ti zatreba.\n\nSada pomisli na drugu stvar. Nešto što visi u zraku, nešto što nije išlo kako si htjela. I to, u kutiju. Večeras to nije tvoj problem.\n\nI ako ti još nešto padne na pamet... i to možeš staviti tamo.\n\nSada zatvori kutiju. Pažljivo. Čuj taj mali klik. Dan je ostao unutra. Izvan kreveta.\n\nPonovno... udahni... i izdahni.\n\nOsjeti kako težina tvog tijela tone u madrac. Tvoje pete... tvoje noge... tvoja leđa... tvoja ramena. Sve je podržano. Ne moraš ništa zadržavati.\n\nSvaki put kada se neka misao vrati, a hoće, jer tako glava radi, nemoj se uzrujavati. Reci joj: „sutra”. I stavi je u kutiju.\n\nDok spavaš, tvoje tijelo radi svoj posao. Kortizol pada... inzulin pada... obnavljaš se. Ne moraš ništa učiniti za to. Samo se odmaraj.\n\nUdahni... i izdahni.\n\nUčinila si što si trebala danas. Sada je vrijeme za odmor. Laku noć." },
    { n: 2, titulo: "Diši", para: "Vođeno disanje 4-7-8. Najkraće i najkorisnije u teškim noćima.",
      guion: "Dobra večer. Ovdje Claudia. Večeras ćemo raditi samo jednu stvar: disati. Ništa drugo.\n\nLegni na leđa ili na bok, kako ti je najudobnije. Stavi jednu ruku na trbuh.\n\nUdišemo na četiri, zadržavamo na sedam i izdišemo na osam. Ja brojim s tobom.\n\nUdahni kroz nos... jedan... dva... tri... četiri.\nZadrži... jedan... dva... tri... četiri... pet... šest... sedam.\nI izdahni kroz usta, polako... jedan... dva... tri... četiri... pet... šest... sedam... osam.\n\nJako dobro. Još jednom.\n\nUdahni... dva... tri... četiri.\nZadrži... dva... tri... četiri... pet... šest... sedam.\nIzdahni... dva... tri... četiri... pet... šest... sedam... osam.\n\nOsjeti kako ti se ruka diže i spušta s trbuhom.\n\nJoš jednom.\n\nUdahni... dva... tri... četiri.\nZadrži... dva... tri... četiri... pet... šest... sedam.\nIzdahni... dva... tri... četiri... pet... šest... sedam... osam.\n\nI posljednji udah u ciklusu.\n\nUdahni... dva... tri... četiri.\nZadrži... dva... tri... četiri... pet... šest... sedam.\nIzdahni... dva... tri... četiri... pet... šest... sedam... osam.\n\nSada možeš prestati brojati. Diši kako ti odgovara, bez forsiranja.\n\nKada je izdah duži od udaha, srce se smiruje. I tvoje tijelo shvaća da je sigurno. Da može isključiti kortizol. Da može spavati.\n\nAko se probudiš noću, vrati se na ovo: četiri... sedam... osam.\n\nNastavi tako disati, mirno. Ostat ću još malo s tobom, u tišini.\n\n...\n\nLaku noć." },
    { n: 3, titulo: "Teško tijelo", para: "Opuštanje od glave do pete, kada ti je tijelo napeto.",
      guion: "Dobra večer. Ovdje Claudia. Legni na leđa, s rukama uz tijelo. Zatvori oči.\n\nProći ćemo kroz tvoje tijelo odozdo prema gore i opustiti svaki dio.\n\nPočinjemo sa stopalima. Čvrsto stisni nožne prste... još malo... i opusti. Osjeti kako ti stopala postaju teška. Jako teška. Tonu u madrac.\n\nSada, tvoji listovi. Stisni ih... i opusti. Težina se penje uz tvoje noge.\n\nTvoja bedra. Stisni... zadrži... i opusti. Cijele su ti noge teške, tople, nepomične.\n\nTvoja stražnjica i bokovi. Stisni... i opusti. Osjeti kako se tvoji bokovi smiruju.\n\nTvoj trbuh. Napuni ga zrakom... i opusti. Neka bude potpuno mekan. Ne moraš ništa zadržavati.\n\nTvoje šake. Stisni ih jako čvrsto... još više... i otvori. Tvoji se prsti opuštaju.\n\nTvoje ruke. Stisni ih... i opusti. Teško padaju uz tvoje tijelo.\n\nTvoja ramena. Podigni ih do ušiju... zadrži... i pusti ih da padnu. Ovdje se skuplja velik dio dana. Pusti to.\n\nTvoje lice. Stisni oči, usta, čelo... i opusti. Malo razdvoji zube. Opusti jezik. Opusti područje između obrva.\n\nSada je cijelo tvoje tijelo teško. Kao da je napravljeno od toplog pijeska.\n\nDiši... i sa svakim izdahom postaješ malo teža. Malo nepomičnija.\n\nAko se neki dio tvog tijela ponovno stisne, vrati se na njega i opusti ga.\n\nTvoje tijelo zna kako spavati. Samo je trebalo da mu to dopustiš.\n\nOstani ležati tako... teška... mirna... i prepusti se. Laku noć." },
    { n: 4, titulo: "Glava ti radi sto na sat", para: "Kada ne možeš prestati razmišljati.",
      guion: "Dobra večer. Ovdje Claudia. Ako slušaš ovaj audio, glava ti vjerojatno radi sto na sat. Razmišljaš o sutrašnjem danu, o onome što nisi napravila, o nečemu što ti je netko rekao. Nema veze. To se svima događa. Nećemo se boriti protiv misli. Pustit ćemo ih da prođu.\n\nDuboko udahni... i polako izdahni.\n\nZamisli da ležiš u travi jedne ljetne noći i gledaš u nebo. Oblaci polako prolaze.\n\nSvaka misao koja se pojavi je jedan oblak. Vidiš ga kako dolazi... gledaš ga... i pustiš ga da prođe. Ne uskačeš u njega. Ne slijediš ga. Samo gledaš kako nestaje.\n\nEvo jednog: „sutra moram napraviti to i to”. To je oblak. Prolazi.\n\nEvo još jednog: „što ako ne uspijem?”. Još jedan oblak. Prolazi.\n\nIzmeđu oblaka je nebo. Tamno, mirno nebo s nekoliko zvijezda. To nebo si ti. Oblaci prolaze, nebo ostaje.\n\nSada ćemo tvojoj glavi dati nešto čime će se baviti. Brojat ćemo unatrag od sto, po tri. Sto... devedeset sedam... devedeset četiri... Nastavi sama, polako, u svom ritmu. Ako izgubiš nit, nema veze. Kreni opet od sto.\n\nDok brojiš, polako diši.\n\n...\n\nGlava koja radi u petoj brzini, to je kortizol. To nisi ti. To je tvoje tijelo u stanju pripravnosti. I svaki miran udah pomaže mu da izađe iz toga.\n\nNastavi brojati... ili samo gledaj oblake kako prolaze.\n\nNe moraš zaspati. Samo se odmaraj. San dolazi sam od sebe kada ga prestaneš tražiti.\n\nLaku noć." },
    { n: 5, titulo: "Ako se probudiš u 3 ujutro", para: "Kako bi ponovno zaspala ako se probudiš usred noći.",
      guion: "Dobra večer. Ovdje Claudia. Ako si se probudila usred noći, prvo ono najvažnije: ne gledaj na sat. Ne moraš znati koliko je sati. Gledanje na sat pokreće glavu i počinješ računati.\n\nOstani ležati. Ne pali svjetlo.\n\nBuđenje u tri ujutro često je posljedica kortizola. To je normalno. Ne znači da nešto nije u redu. Ili da je noć uništena.\n\nDiši sa mnom. Udahni na četiri... zadrži na sedam... izdahni na osam. Još jednom... četiri... sedam... osam.\n\nAko su ti usta suha, popij gutljaj vode i ponovno lezi.\n\nAko si se probudila gladna, možda si večerala prerano ili prelagano. Sljedeći put dodaj malo proteina u večeru. Noćas, ako ti glad ne da mira, pojedi nekoliko badema ili oraha, polako, i vrati se u krevet.\n\nSada opusti lice. Čelo... oči... čeljust. Opusti zube.\n\nOpusti ramena. Neka potonu.\n\nI sada, ne pokušavaj zaspati. Stvarno. Neka ti cilj bude samo odmaranje zatvorenih očiju. Odmor također obnavlja. Kada se prestaneš boriti da zaspiš, san će se vratiti.\n\nAko si i nakon dužeg vremena budna, ustani, otiđi u drugu sobu, čitaj nekoliko minuta papirnatu knjigu uz vrlo prigušeno svjetlo i ponovno lezi kada postaneš pospana. Krevet služi za spavanje, a ne za borbu protiv nesanice.\n\nSada samo diši... udahni... i dugo izdahni.\n\nDobro si. Na sigurnom si. Tvoje tijelo zna kako ponovno zaspati.\n\nLaku noć." },
    { n: 6, titulo: "Nemir", para: "Za nemirne noći ili kada te steže u prsima.",
      guion: "Dobra večer. Ovdje Claudia. Ako te steže u prsima, ako ti srce ubrzano kuca ili ako imaš knedlu u želucu, smirit ćemo se. Nisi sama.\n\nPrvo, pritisni stopala o nešto: madrac, plahtu. Osjeti da si ovdje. U svom krevetu. U svom domu.\n\nVratit ćemo tvoju glavu u sadašnjost uz pomoć tvojih osjetila.\n\nU tišini nabroji tri stvari koje možeš dodirnuti. Plahta. Jastuk. Tvoja ruka.\n\nSada, dvije stvari koje čuješ. To može biti moj glas. Automobil u daljini, hladnjak, tvoj vlastiti dah.\n\nI jedna stvar koju mirišeš. Miris biljnog čaja, jastuka, bilo čega.\n\nJako dobro. Ovdje si.\n\nSada stavi jednu ruku na prsa, a drugu na trbuh. Udahni kroz nos tako da zrak ide dolje prema ruci na trbuhu... i dugo izdahni kroz usta. Još jednom. Ruka na prsima jedva se pomiče. Ona na trbuhu se diže i spušta.\n\nTjeskoba je poput vala. Raste... doseže vrhunac... i povlači se. Uvijek se povlači. Ne moraš ništa učiniti za to. Samo diši dok ne prođe.\n\nUdahni... i izdahni.\n\nReci sebi u tišini: „to je osjećaj, a ne opasnost”. „Proći će.” „Na sigurnom sam.”\n\nNastavi disati, s rukom na trbuhu.\n\nAko je tjeskoba vrlo jaka ili se često vraća, razgovaraj sa svojim liječnikom o tome. Traženje pomoći također je briga o sebi.\n\nZa noćas je dovoljno: disati, biti ovdje i pustiti da se val smiri.\n\nVeć se smiruje. Udahni... i izdahni.\n\nLaku noć." },
    { n: 7, titulo: "Zahvalnost", para: "Za lijep završetak dana i spavanje s mirnim umom.",
      guion: "Dobra večer. Ovdje Claudia. Večeras ćemo dan završiti na drugačiji način. Ne s onim što je nedostajalo, već s onim što je bilo.\n\nDuboko udahni... i izdahni.\n\nRazmisli o jednoj dobroj stvari koja ti se danas dogodila. Ne mora biti velika. Dobra kava. Poruka od nekoga koga voliš. Zraka sunca. Zadrži se trenutak na toj slici. Osjeti ono što si osjećala baš tada.\n\nSada razmisli o nečemu što si danas učinila za sebe. Popila si svoj smoothie. Pila si vodu. Otišla si u kratku šetnju. Legla si malo ranije. Bilo što. Priznaj si to. Ti si to učinila.\n\nI sada pomisli na jednu osobu. Nekoga tko ti čini dobro. Zamisli njezino lice. Pošalji joj tihu zahvalu.\n\nDiši... udahni... i izdahni.\n\nKada završiš dan razmišljajući o onome što je bilo dobro, tijelo spušta gard. Kortizol pada. I noć postaje tvoja saveznica.\n\nSutra je novi dan. Ne mora biti savršen. Samo malo bolji od današnjeg.\n\nSvake noći kada dobro spavaš, tvoj inzulin pada, tvoje se tijelo obnavlja i budiš se osjećajući se lakše. To što radiš djeluje, čak i ako to još ne vidiš u ogledalu.\n\nOsjeti kako ti je tijelo teško... toplo... mirno.\n\nHvala ti što si se danas brinula o sebi. Laku noć." }
  ],

  /* ---------- 4. La Cena que te Deja Dormir ---------- */
  cena: {
    titulo: "Večera koja ti daje da spavaš",
    bajada: "Što bi trebala jesti za večeru i kada, kako te probava ne bi probudila u 3 ujutro.",
    horario: "Večeraj 2 do 3 sata prije spavanja. Ako ideš spavati u 23:00, idealno je jesti između 20:00 i 21:00. Onih dana kada jedeš kasnije, trebala bi pojesti lakšu večeru.",
    errores: [
      { t: "Kasna i teška večera", d: "Ako legneš usred probave, tjelesna temperatura raste i budiš se. A obilna večera s puno ugljikohidrata uzrokuje skok inzulina neposredno prije spavanja." },
      { t: "Sladak desert prije spavanja", d: "Šećer navečer uzrokuje skok šećera u krvi prije nego što naglo padne, a taj pad te budi rano ujutro s lupanjem srca ili glađu." },
      { t: "Ekrani za stolom", d: "Ako gledaš u mobitel ili televizor dok jedeš, jedeš brže i više, a svjetlost usporava melatonin." }
    ],
    plato: "I za večeru je važan redoslijed na tanjuru: prvo povrće, zatim proteini, a na kraju, ako ih imaš, ugljikohidrati. Mala porcija ugljikohidrata navečer (pola krumpira, malo riže, kriška tostiranog integralnog kruha) pomaže ti da spavaš; ono što ne pomaže je brdo tjestenine.",
    platos: [
      { n: "Juha od bundeve s tvrdo kuhanim jajetom", p: "Lagana, topla, a jaje daje proteine kako te glad ne bi probudila." },
      { n: "Pečeni bakalar i pire od bundeve", p: "Riba je lako probavljiva, a bundeva lijepo grije." },
      { n: "Omlet s povrćem i salata", p: "Gotovo za 10 minuta. Cjeloviti proteini, ništa teško." },
      { n: "Piletina iz pećnice, tikvice i pola krumpira", p: "Mala porcija krumpira navečer pomaže ti da spavaš bez velikog skoka inzulina." },
      { n: "Tanka pita od povrća i salata", p: "Jedan komad, samo s donjom korom; povrća koliko god želiš." },
      { n: "Juha od povrća s natrganom piletinom", p: "Savršeno nakon dana s obilnim obrocima ili nadutosti." },
      { n: "Kajgana s tikvicama i posnim svježim sirom", p: "Jednostavno, jeftino, a posni svježi sir daje triptofan." },
      { n: "Mlaka salata od leće s povrćem", p: "Vlakna i biljni proteini: šećer se apsorbira polako i ne budiš se." },
      { n: "Tuna ili skuša u vodi, miješana salata i jaje", p: "Za večeri kada ti se ne da kuhati." },
      { n: "Punjena tikva s posnim svježim sirom i špinatom", p: "Fino, zasitno i blago za probavu." }
    ],
    despertar: {
      titulo: "Ako se ipak probudiš",
      pasos: ["Ne gledaj na sat i ne uzimaj mobitel.", "Gutljaj vode i četiri udisaja 4-7-8.", "Ako si jako gladna: nekoliko badema ili oraha, a sljedeći put dodaj više proteina za večeru.", "Ako si nakon nekog vremena i dalje budna, pusti zvučni zapis 5: „Ako se probudiš u 3 ujutro”"]
    }
  },

  /* ---------- 5. El Plan de 21 Noches ---------- */
  semanas: ["1. tjedan · Mir", "2. tjedan · Ritam", "3. tjedan · Stabilnost"],
  focos: [
    "Večeras možeš samo isprobati cijelu rutinu, bez prisiljavanja. Pogledaj koliko ti vremena treba.",
    "Odaberi kada ćeš ići spavati i drži se toga cijeli tjedan, uključujući vikend.",
    "Mobitel ostaje izvan spavaće sobe ili ga stavi u zrakoplovni način rada od 1. koraka.",
    "Ako teško zaspiš, napravi vježbu disanja 4-7-8 dva puta.",
    "Pogledaj svoju večeru: jesi li završila 2 sata prije spavanja?",
    "Petak: ako ideš van ili jedeš u restoranu, napravi barem verziju od 10 minuta.",
    "Ocijeni tjedan: koju si noć najbolje spavala? Napravi isto što si napravila i tog dana.",
    "2. tjedan: počinjemo namještati tvoj unutarnji sat. Budi se u isto vrijeme svaki dan.",
    "Provedi malo vremena na prirodnom dnevnom svjetlu ujutro: to ti pomaže da lakše zaspiš navečer.",
    "Nema kave nakon 16:00 sati.",
    "Ako se probudiš rano ujutro, poslušaj zvučni zapis 5 umjesto da gledaš u mobitel.",
    "Pokušaj večerati 15 minuta ranije nego inače.",
    "Vikend: idi spavati u isto vrijeme, s najviše sat vremena odstupanja, čak i ako je kasnije.",
    "Pogledaj svoj napredak: budiš li se manje naduta nego u 1. tjednu?",
    "3. tjedan: kontinuitet. Rutina je postala navika; odradi je bez gledanja u aplikaciju.",
    "Večer zahvalnosti: poslušaj zvučni zapis 7, čak i ako nije na redu.",
    "Ako preskočiš jednu večer, nemoj nadoknađivati: sutra samo nastavi s rutinom, to je sve.",
    "Pokušaj spavati u potpuno mračnoj i malo hladnijoj sobi.",
    "Odaberi 3 dijela rutine kojih se nikada nećeš odreći.",
    "Produženi vikend ili izlazak: verzija od 10 minuta, a zatim u krevet.",
    "Posljednja noć u planu. Ono što napraviš danju, više ne gubiš noću. Samo tako nastavi 💛"
  ]
};
