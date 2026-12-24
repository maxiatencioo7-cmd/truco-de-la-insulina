/* =====================================================================
   El Secreto de la Noche — contenido (OTO 2 de El Truco de la Insulina) · versión FRANCESA
   Se edita aquí. Los audios están en audios/noche/audio-01.mp3 … audio-07.mp3
   (OJO: los mp3 actuales siguen en húngaro; si un archivo no está, la app muestra el texto para leer).
   ===================================================================== */
window.NOCHE = {
  nombre: "Nattens hemmelighet",
  sub: "Søvn og kortisol: slik at insulinet synker også mens du sover",

  intro: "Om dagen hjelper smoothien deg med å senke insulinet. Men hvis du sover dårlig om natten, produserer kroppen kortisol, kortisolet ber leveren om sukker, og du våkner med høy insulintopp allerede før frokost. Her viser jeg deg hva du kan gjøre for å dempe kortisolet før du legger deg, slik at kroppen jobber for deg også om natten.",

  /* ---------- 1. El Ritual de los 20 Minutos ---------- */
  ritual: {
    titulo: "20-minuttersritualet",
    bajada: "Det du gjør før du legger deg, steg for steg, for å skru av kortisolet. Uten apparater, uten å bruke en krone.",
    cuando: "Start 20 minutter før du vil sove. Hvis du legger deg kl. 23.00, starter du kl. 22.40.",
    pasos: [
      { n: 1, min: 3, titulo: "Demp belysningen, skjermer av", texto: "Slå av sterke lys i huset og behold bare en lampe med varmt lys. Sett telefonen i flymodus eller la den lade langt unna sengen. Det hvite lyset fra skjermer forteller hjernen din at det er dag og bremser melatoninet.", tip: "Hvis du trenger telefonen til lydsporet i trinn 5, sett lysstyrken på det laveste og legg den med skjermen ned." },
      { n: 2, min: 5, titulo: "Dagens urtete", texto: "Lag dagens urtete (du finner den i «Nattens 7 urteteer») og drikk den lunken, sakte, mens du sitter. Uten sukker; hvis du vil, kan du tilsette en halv teskje honning når den har blitt lunken.", tip: "Drikk den minst 30 minutter før du legger deg, slik at du ikke må stå opp om natten for å gå på do." },
      { n: 3, min: 5, titulo: "Pust 4-7-8", texto: "Sittende eller liggende: pust inn gjennom nesen mens du teller til fire, hold pusten mens du teller til syv, og pust sakte ut gjennom munnen mens du teller til åtte. Gjenta fire ganger, hvil i ett minutt og gjør det fire ganger til. Det er den raskeste måten å roe ned hjertet på og fortelle kroppen din: nå kan du gi slipp.", tip: "Hvis du blir svimmel, gjør en kortere versjon (3-5-6). Det viktigste er at utpusten er lengre enn innpusten." },
      { n: 4, min: 4, titulo: "Varme føtter", texto: "En rask, lunken dusj eller, enda enklere: ha føttene i 4 minutter i en balje med lunkent vann. Etterpå synker kroppstemperaturen din, og det er et av signalene som forteller den at det er på tide å sove.", tip: "Hvis du ofte har kalde føtter, behold bomullssokker på i sengen: du vil sovne raskere." },
      { n: 5, min: 3, titulo: "Lydspor i sengen", texto: "Når du har lagt deg, med lyset av, sett på kveldens lydspor, lukk øynene og la stemmen veilede deg. Du trenger ikke å høre det helt til slutt: hvis du sovner før, betyr det at det fungerte.", tip: "Velg lydspor etter humøret ditt, eller det som planen for de 21 nettene foreslår." }
    ],
    corto: {
      titulo: "10-minuttersversjonen for tøffe kvelder",
      texto: "For kveldene du er utslitt: ikke dropp alt, gjør det minste.",
      pasos: ["Demp belysningen, legg bort telefonen (1 minutt).", "4 pust 4-7-8 sittende på sengen (2 minutter).", "Legg deg ned og sett på lydspor 2, «Pust» (5 minutter, eller til du sovner)."]
    }
  },

  /* ---------- 2. Las 7 Infusiones de la Noche ---------- */
  infusiones: [
    { dia: "Mandag", emoji: "🌼", nombre: "Lindeblomst", para: "For å starte uken med å slippe mandagsspenningen.", ingredientes: ["1 ss lindeblomst (eller 1 tepose)", "2,5 dl vann"], prep: "Varm opp vannet til rett før kokepunktet, ta av varmen og tilsett lindeblomst. La trekke under lokk i 5 minutter. Sil.", cuidado: "Veldig mild. Ikke mer enn 3 kopper om dagen.", donde: "Helsekostbutikk eller matbutikk" },
    { dia: "Tirsdag", emoji: "🌿", nombre: "Kamille og sitronverbena", para: "For å roe både magen og hodet.", ingredientes: ["1 tepose kamille", "4-5 blader sitronverbena (friske eller tørkede)", "2,5 dl vann"], prep: "Hell varmt, men ikke kokende, vann over kamille og verbena. La trekke under lokk i 5 minutter, og sil.", cuidado: "Hvis du er allergisk mot kurvplantefamilien eller pollen, start med en liten mengde.", donde: "Matbutikk (kamille), helsekost eller hagesenter (verbena)" },
    { dia: "Onsdag", emoji: "🍃", nombre: "Sitronmelisse", para: "For midten av uken, når stresset bygger seg opp.", ingredientes: ["1 ss tørket sitronmelisse (eller en håndfull frisk)", "2,5 dl vann"], prep: "Hell varmt vann over sitronmelissen, la trekke under lokk i 7 minutter og sil. Den har en mild duft av sitron.", cuidado: "Hvis du har problemer med skjoldbruskkjertelen, spør legen din før du drikker det hver dag.", donde: "Helsekostbutikk" },
    { dia: "Torsdag", emoji: "💜", nombre: "Pasjonsblomst", para: "For netter der tankene kverner.", ingredientes: ["1 ts tørket pasjonsblomst", "2,5 dl vann"], prep: "Hell varmt vann over pasjonsblomsten, la trekke under lokk i 8 minutter og sil.", cuidado: "Ikke kombiner med sovemedisin eller alkohol. Unngås under graviditet og amming.", donde: "Helsekostbutikk" },
    { dia: "Fredag", emoji: "🌱", nombre: "Fennikel", para: "Etter en tyngre middag: reduserer oppblåsthet og hjelper fordøyelsen.", ingredientes: ["1 ts fennikelfrø (eller anis)", "2,5 dl vann"], prep: "Knus frøene lett med en skje, hell over varmt vann, la trekke under lokk i 7 minutter og sil.", cuidado: "Ikke drikk det hver dag under graviditet.", donde: "Matbutikk eller helsekostbutikk" },
    { dia: "Lørdag", emoji: "🥛", nombre: "Lunken melk med kanel", para: "For en roligere kveld, uten å bryte rutinen.", ingredientes: ["2 dl melk (eller usøtet plantedrikk)", "1 god klype kanel", "Hvis du vil: 1 klype muskatnøtt"], prep: "Varm melken uten å koke den, tilsett kanel, rør om og drikk lunken.", cuidado: "Hvis melk gir deg oppblåst mage, velg en usøtet plantedrikk.", donde: "Matbutikk" },
    { dia: "Søndag", emoji: "🌙", nombre: "Vendelrot", para: "For søndagsangst eller svært urolige netter.", ingredientes: ["1 ts tørket vendelrot (eller 1 tepose)", "2,5 dl vann"], prep: "Hell varmt vann over vendelroten, la trekke under lokk i 10 minutter og sil. Lukten er sterk; med noen mynteblader blir smaken mildere.", cuidado: "Ikke kombiner med sovemedisin, beroligende midler eller alkohol. Ikke mer enn 2 uker i strekk hver kveld. Unngås under graviditet og amming.", donde: "Helsekostbutikk" }
  ],

  /* ---------- 3. Los 7 Audios para Dormir ---------- */
  audios: [
    { n: 1, titulo: "Gi slipp på dagen", para: "For å avslutte dagen og legge bekymringene igjen utenfor sengen.",
      guion: "God kveld. Det er Claudia. Legg deg godt til rette i sengen... slukk lyset... og snu telefonen din. I kveld har du ikke mer du skal gjøre. For i dag har du gjort nok.\n\nPust sakte inn gjennom nesen... og pust lenge ut gjennom munnen, som om du blåser ut et lys. En gang til... pust inn... og pust ut.\n\nNå foreslår jeg noe for deg. Se for deg at det står en boks ved siden av sengen din. En treboks med lokk. Det er der vi skal rydde bort dagen.\n\nTenk på den første tingen som tynger deg. Det kan være jobben, en regning, noe noen sa til deg. Du trenger ikke å løse det. Bare nevn det inni deg... og legg det i boksen. Den er ryddet bort. I morgen vil den fortsatt være der hvis du trenger den.\n\nTenk nå på den andre tingen. Noe som henger i luften, noe som ikke gikk som du ville. Det også, ned i boksen. I kveld er det ikke ditt problem.\n\nOg hvis noe annet dukker opp i tankene... det kan også legges der.\n\nLukk nå boksen. Forsiktig. Hør det lille klikket. Dagen ble igjen der inne. Utenfor sengen.\n\nPust igjen... pust inn... og pust ut.\n\nKjenn tyngden av kroppen din synke ned i madrassen. Hælene dine... bena dine... ryggen din... skuldrene dine. Alt støttes opp. Du trenger ikke å holde igjen noe.\n\nHver gang en tanke kommer tilbake, og det vil den, for det er slik hodet fungerer, ikke bli irritert. Si til den: «i morgen». Og legg den i boksen.\n\nMens du sover, gjør kroppen din jobben sin. Kortisolet synker... insulinet synker... du fornyer deg. Du trenger ikke å gjøre noe for det. Bare hvile.\n\nPust inn... og pust ut.\n\nDu har gjort det du skulle i dag. Nå er det tid for hvile. God natt." },
    { n: 2, titulo: "Pust", para: "Guidet 4-7-8-pusting. Den korteste og mest nyttige på vanskelige netter.",
      guion: "God kveld. Det er Claudia. I kveld skal vi bare gjøre én ting: puste. Ingenting annet.\n\nLegg deg på ryggen eller på siden, slik du ligger best. Legg en hånd på magen.\n\nVi puster inn på fire, holder på syv og puster ut på åtte. Jeg teller med deg.\n\nPust inn gjennom nesen... en... to... tre... fire.\nHold... en... to... tre... fire... fem... seks... syv.\nOg pust ut gjennom munnen, sakte... en... to... tre... fire... fem... seks... syv... åtte.\n\nVeldig bra. En gang til.\n\nPust inn... to... tre... fire.\nHold... to... tre... fire... fem... seks... syv.\nPust ut... to... tre... fire... fem... seks... syv... åtte.\n\nKjenn at hånden din hever og senker seg med magen.\n\nEn gang til.\n\nPust inn... to... tre... fire.\nHold... to... tre... fire... fem... seks... syv.\nPust ut... to... tre... fire... fem... seks... syv... åtte.\n\nOg den siste pusten i syklusen.\n\nPust inn... to... tre... fire.\nHold... to... tre... fire... fem... seks... syv.\nPust ut... to... tre... fire... fem... seks... syv... åtte.\n\nNå kan du slutte å telle. Pust slik det føles godt for deg, uten å tvinge det frem.\n\nNår utpusten er lengre enn innpusten, roer hjertet seg. Og kroppen din forstår at den er trygg. At den kan skru av kortisolet. At den kan sove.\n\nHvis du våkner om natten, kom tilbake til dette: fire... syv... åtte.\n\nFortsett å puste slik, rolig. Jeg blir litt til med deg, i stillhet.\n\n...\n\nGod natt." },
    { n: 3, titulo: "Tung kropp", para: "Avslapning fra topp til tå, når kroppen din er anspent.",
      guion: "God kveld. Det er Claudia. Legg deg på ryggen, med armene langs siden. Lukk øynene.\n\nVi skal gå gjennom kroppen din fra bunn til topp og slappe av i hver del.\n\nVi starter med føttene. Klem tærne hardt sammen... litt til... og slipp. Kjenn at føttene dine blir tunge. Veldig tunge. De synker ned i madrassen.\n\nNå, leggene dine. Stram dem... og slipp. Tyngden stiger oppover bena dine.\n\nLårene dine. Stram... hold... og slipp. Hele bena dine er tunge, varme, urørlige.\n\nRumpa og hoftene dine. Stram... og slipp. Kjenn at hoftene dine faller til ro.\n\nMagen din. Fyll den med luft... og slipp. La den være helt myk. Du trenger ikke å holde noe tilbake.\n\nHendene dine. Knytt nevene veldig hardt... enda mer... og åpne. Fingrene dine slapper av.\n\nArmene dine. Stram dem... og slipp. De faller tungt ned langs kroppen din.\n\nSkuldrene dine. Løft dem opp til ørene... hold... og la dem synke ned. Det er her mye av dagen samler seg. La det gå.\n\nAnsiktet ditt. Knip sammen øynene, munnen, pannen... og slipp. Løsne tennene litt. Slapp av i tungen. Slapp av i området mellom øyenbrynene.\n\nNå er hele kroppen din tung. Som om den var laget av varm sand.\n\nPust... og for hver utpust blir du litt tyngre. Litt mer urørlig.\n\nHvis en del av kroppen din strammer seg igjen, gå tilbake til den og slipp opp.\n\nKroppen din vet hvordan den skal sove. Den trengte bare at du lot den gjøre det.\n\nBli liggende slik... tung... rolig... og gi slipp. God natt." },
    { n: 4, titulo: "Hodet spinner", para: "Når du ikke klarer å slutte å tenke.",
      guion: "God kveld. Det er Claudia. Hvis du hører på denne lyden, går nok hodet ditt i ett sett. Du tenker på morgendagen, på det du ikke har gjort, på noe noen sa til deg. Det gjør ingenting. Det skjer med alle. Vi skal ikke kjempe mot tankene. Vi skal la dem passere.\n\nPust dypt inn... og pust sakte ut.\n\nSe for deg at du ligger i gresset en sommernatt og ser opp på himmelen. Skyene glir sakte forbi.\n\nHver tanke som dukker opp, er en sky. Du ser den komme... du ser på den... og du lar den passere. Du hopper ikke på den. Du følger ikke etter den. Du ser bare at den forsvinner.\n\nDer er en: «i morgen må jeg gjøre ditt og datt». Det er en sky. Den passerer.\n\nDer er en til: «hva om jeg ikke klarer det?». Enda en sky. Den passerer.\n\nMellom skyene er himmelen. En mørk, rolig himmel med noen stjerner. Den himmelen er deg. Skyene passerer, himmelen blir værende.\n\nNå skal vi gi hodet ditt noe å holde på med. Vi teller nedover fra hundre, tre og tre. Hundre... nittisyv... nittifire... Fortsett på egen hånd, sakte, i ditt eget tempo. Hvis du mister tråden, gjør det ingenting. Begynn på hundre igjen.\n\nMens du teller, pust sakte.\n\n...\n\nHodet som går på høygir, det er kortisol. Det er ikke deg. Det er kroppen din som er i beredskap. Og hvert rolige pust hjelper den ut av det.\n\nFortsett å telle... eller bare se skyene passere.\n\nDu trenger ikke å sovne. Bare å hvile. Søvnen kommer av seg selv når du slutter å lete etter den.\n\nGod natt." },
    { n: 5, titulo: "Hvis du våkner klokken 3 om natten", para: "For å sovne igjen hvis du våkner midt på natten.",
      guion: "God kveld. Det er Claudia. Hvis du har våknet midt på natten, først det viktigste: ikke se på klokken. Du trenger ikke å vite hva den er. Å se på klokken setter i gang hodet, og du begynner å regne på ting.\n\nBli liggende. Ikke slå på lyset.\n\nÅ våkne klokken tre om natten skyldes ofte kortisol. Det er normalt. Det betyr ikke at noe er galt. Eller at natten er ødelagt.\n\nPust med meg. Pust inn på fire... hold på syv... pust ut på åtte. En gang til... fire... syv... åtte.\n\nHvis du er tørr i munnen, ta en slurk vann og legg deg igjen.\n\nHvis du våknet og var sulten, spiste du kanskje middag for tidlig eller for lett. Neste gang, legg til litt proteiner i middagen. I natt, hvis sulten ikke gir deg fred, spis noen mandler eller valnøtter, sakte, og gå tilbake til sengen.\n\nSlapp nå av i ansiktet. Pannen... øynene... kjeven. Slipp opp tennene.\n\nSlapp av i skuldrene. La dem synke ned.\n\nOg nå, ikke prøv å sove. Virkelig. Ha bare som mål å hvile med lukkede øyne. Hvile fornyer også. Når du slutter å kjempe for å sove, kommer søvnen tilbake.\n\nHvis du fortsatt er våken etter en god stund, stå opp, gå til et annet rom, les noen minutter i en papirbok i veldig dempet belysning, og legg deg igjen når du blir trøtt. Sengen er til for å sove i, ikke for å kjempe mot søvnløshet.\n\nNå, bare pust... pust inn... og pust lenge ut.\n\nDet går bra med deg. Du er trygg. Kroppen din vet hvordan den skal sovne igjen.\n\nGod natt." },
    { n: 6, titulo: "Uro", para: "For urolige netter, eller når det knyter seg i brystet.",
      guion: "God kveld. Det er Claudia. Hvis brystet snører seg, hvis hjertet slår fort eller hvis du har en klump i magen, skal vi ta det med ro. Du er ikke alene.\n\nFørst, press føttene mot noe: madrassen, lakenet. Kjenn at du er her. I sengen din. Hjemme hos deg selv.\n\nVi skal hente hodet ditt tilbake til nåtiden ved hjelp av sansene dine.\n\nNevn i stillhet tre ting du kan ta på. Lakenet. Puten. Hånden din.\n\nNå, to ting du hører. Det kan være stemmen min. En bil i det fjerne, kjøleskapet, din egen pust.\n\nOg én ting du lukter. Lukten av urtete, puten, hva som helst.\n\nVeldig bra. Du er her.\n\nLegg nå en hånd på brystet og den andre på magen. Pust inn gjennom nesen slik at luften går ned mot hånden på magen... og pust lenge ut gjennom munnen. En gang til. Hånden på brystet beveger seg knapt. Den på magen hever og senker seg.\n\nAngst er som en bølge. Den bygger seg opp... når toppen... og trekker seg tilbake. Den trekker seg alltid tilbake. Du trenger ikke å gjøre noe for det. Bare puste til den går over.\n\nPust inn... og pust ut.\n\nSi til deg selv i stillhet: «det er en følelse, ikke en fare». «Det går over.» «Jeg er trygg.»\n\nFortsett å puste, med hånden på magen.\n\nHvis angsten er veldig sterk eller kommer ofte tilbake, snakk med legen din om det. Å be om hjelp er også å ta vare på seg selv.\n\nFor i natt er det nok: å puste, være her, og la bølgen roe seg.\n\nDen roer seg allerede. Pust inn... og pust ut.\n\nGod natt." },
    { n: 7, titulo: "Takknemlighet", para: "For å avslutte dagen på en fin måte og sovne med et rolig sinn.",
      guion: "God kveld. Det er Claudia. I kveld skal vi avslutte dagen på en annen måte. Ikke med det som manglet, men med det som var.\n\nPust dypt inn... og pust ut.\n\nTenk på en god ting som skjedde med deg i dag. Det trenger ikke å være stort. En god kaffe. En melding fra noen du er glad i. En solstråle. Bli et øyeblikk med dette bildet. Kjenn på det du følte akkurat da.\n\nTenk nå på noe du gjorde for deg selv i dag. Du drakk smoothien din. Du drakk vann. Du gikk en liten tur. Du la deg litt tidligere. Hva som helst. Anerkjenn det. Det var du som gjorde det.\n\nOg tenk nå på en person. Noen som gjør deg godt. Se for deg ansiktet deres. Send dem en stille takk.\n\nPust... pust inn... og pust ut.\n\nNår du avslutter dagen med å tenke på det som gikk bra, senker kroppen guarden. Kortisolet synker. Og natten blir din allierte.\n\nI morgen er en ny dag. Den trenger ikke å være perfekt. Bare litt bedre enn i dag.\n\nHver natt du sover godt, synker insulinet ditt, kroppen din fornyer seg og du våkner og føler deg lettere. Det du gjør fungerer, selv om du ikke ser det i speilet ennå.\n\nKjenn at kroppen din er tung... varm... rolig.\n\nTakk for at du tok vare på deg selv i dag. God natt." }
  ],

  /* ---------- 4. La Cena que te Deja Dormir ---------- */
  cena: {
    titulo: "Middagen som lar deg sove",
    bajada: "Hva du bør spise til middag og når, slik at fordøyelsen ikke vekker deg klokken 3 om natten.",
    horario: "Spis middag 2 til 3 timer før du legger deg. Hvis du legger deg kl. 23.00, er det ideelt å spise mellom kl. 20.00 og 21.00. De dagene du spiser senere, bør du spise en lettere middag.",
    errores: [
      { t: "En sen og tung middag", d: "Hvis du legger deg midt i fordøyelsen, stiger kroppstemperaturen og du våkner. Og en stor middag med mye karbohydrater gir en insulintopp rett før du skal sove." },
      { t: "En søt dessert før sengetid", d: "Sukker om kvelden gir en blodsukkertopp før det faller brått, og dette fallet vekker deg tidlig om morgenen med hjertebank eller sult." },
      { t: "Skjermer ved bordet", d: "Hvis du ser på telefonen eller TV-en mens du spiser, spiser du raskere og mer, og lyset bremser melatoninet." }
    ],
    plato: "Også til middag teller rekkefølgen på tallerkenen: først grønnsaker, så proteiner, og til slutt, hvis du har det, karbohydrater. En liten porsjon karbohydrater om kvelden (en halv potet, litt ris, en skive ristet grovt brød) hjelper deg med å sove; det som ikke hjelper, er et fjell av pasta.",
    platos: [
      { n: "Gresskarsuppe med et hardkokt egg", p: "Lett, varm, og egget gir proteiner slik at sulten ikke vekker deg." },
      { n: "Stekt torsk og gresskarpuré", p: "Fisken er lett å fordøye og gresskaret varmer godt." },
      { n: "Grønnsaksomelett og salat", p: "Klar på 10 minutter. Fullverdige proteiner, ingenting tungt." },
      { n: "Ovnsbakt kylling, squash og en halv potet", p: "En liten porsjon potet om kvelden hjelper deg med å sove uten å gi en stor insulintopp." },
      { n: "Tynn grønnsakspai og salat", p: "Et stykke, med bare bunn; så mye grønnsaker du vil." },
      { n: "Grønnsakssuppe med revet kylling", p: "Perfekt etter en dag med store måltider eller oppblåst mage." },
      { n: "Eggerøre med squash og mager kesam", p: "Enkelt, billig, og mager kesam gir tryptofan." },
      { n: "Lunken linsesalat med grønnsaker", p: "Fiber og planteproteiner: sukkeret tas opp sakte og du våkner ikke." },
      { n: "Tunfisk eller makrell i vann, blandet salat og egg", p: "For kveldene du ikke har lyst til å lage mat." },
      { n: "Fylt gresskar med mager kesam og spinat", p: "Godt, mettende og skånsomt for fordøyelsen." }
    ],
    despertar: {
      titulo: "Hvis du våkner likevel",
      pasos: ["Ikke se på klokken og ikke ta telefonen.", "En slurk vann og fire pust 4-7-8.", "Hvis du er skikkelig sulten: noen mandler eller valnøtter, og neste gang, legg til mer proteiner til middag.", "Hvis du fortsatt er våken etter en stund, sett på lydspor 5: «Hvis du våkner klokken 3 om natten»."]
    }
  },

  /* ---------- 5. El Plan de 21 Noches ---------- */
  semanas: ["Uke 1 · Ro", "Uke 2 · Rytme", "Uke 3 · Stabilitet"],
  focos: [
    "I kveld kan du bare prøve hele rutinen, uten å tvinge deg selv. Se hvor lang tid den tar.",
    "Velg når du skal legge deg, og hold deg til det hele uken, inkludert helgen.",
    "Telefonen blir igjen utenfor soverommet, eller settes i flymodus fra trinn 1.",
    "Hvis du har problemer med å sovne, gjør 4-7-8-pusteøvelsen to ganger.",
    "Se på middagen din: var du ferdig 2 timer før du la deg?",
    "Fredag: hvis du skal ut eller spise ute, gjør i det minste 10-minuttersversjonen.",
    "Gjør opp status for uken: hvilken natt sov du best? Gjør det samme som du gjorde den dagen.",
    "Uke 2: vi begynner å stille den indre klokken din. Stå opp til samme tid hver dag.",
    "Bruk litt tid i naturlig dagslys om morgenen: det hjelper deg å sovne om kvelden.",
    "Ingen kaffe etter kl. 16.00.",
    "Hvis du våkner tidlig om morgenen, lytt til lydspor 5 i stedet for å se på telefonen.",
    "Prøv å spise middag 15 minutter tidligere enn vanlig.",
    "Helg: legg deg til samme tid, med maks én times avvik, selv om det er senere.",
    "Se på fremgangen din: våkner du mindre oppblåst enn i uke 1?",
    "Uke 3: kontinuitet. Rutinen har blitt en vane; gjør den uten å se på appen.",
    "Takknemlighetskveld: lytt til lydspor 7, selv om det ikke er dens tur.",
    "Hvis du hopper over en kveld, ikke kompenser: i morgen gjenopptar du bare rutinen, det er alt.",
    "Prøv å sove i et helt mørkt og litt kjølig rom.",
    "Velg 3 deler av rutinen som du aldri vil gi slipp på.",
    "Langhelg eller en tur ut: 10-minuttersversjonen, og så i seng.",
    "Siste natt i planen. Det du gjør om dagen, mister du ikke lenger om natten. Fortsett slik 💛"
  ]
};
