/* =====================================================================
   El Secreto de la Noche — contenido (OTO 2 de El Truco de la Insulina)
   Se edita aquí. Los audios van en audios/noche/audio-01.mp3 … audio-07.mp3
   (si un archivo no está, la app muestra el texto para leer).
   ===================================================================== */
window.NOCHE = {
  nombre: "El Secreto de la Noche",
  sub: "Sueño y cortisol: que la insulina baje mientras duermes",

  intro: "Durante el día el licuado te baja la insulina. Pero si a la noche duermes mal, tu cuerpo larga cortisol, el cortisol le pide azúcar al hígado y te levantas con la insulina alta antes de desayunar. Esto es lo que vas a hacer para apagar el cortisol antes de dormir y que tu cuerpo trabaje para ti también de noche.",

  /* ---------- 1. El Ritual de los 20 Minutos ---------- */
  ritual: {
    titulo: "El Ritual de los 20 Minutos",
    bajada: "Lo que haces antes de acostarte, paso a paso, para apagar el cortisol. Sin aparatos, sin gastar nada.",
    cuando: "Empiézalo 20 minutos antes de la hora en que quieres estar dormida. Si te acuestas a las 23, arranca a las 22:40.",
    pasos: [
      { n: 1, min: 3, titulo: "Luz baja, pantallas afuera", texto: "Apaga las luces fuertes de la casa y deja prendida solo una lámpara cálida. El celular, en modo avión o cargando lejos de la cama. La luz blanca de las pantallas le dice a tu cerebro que es de día y frena la melatonina.", tip: "Si necesitas el celular para el audio del paso 5, déjalo con el brillo al mínimo y boca abajo." },
      { n: 2, min: 5, titulo: "La infusión del día", texto: "Prepara la infusión que toca hoy (la ves en Las 7 Infusiones) y tómala tibia, despacio, sentada. Sin azúcar; si quieres, media cucharadita de miel cuando ya está tibia.", tip: "Tómala por lo menos 30 minutos antes de acostarte, así no te despiertas para ir al baño." },
      { n: 3, min: 5, titulo: "Respiración 4-7-8", texto: "Sentada o acostada: inhala por la nariz contando 4, aguanta el aire contando 7 y suéltalo por la boca, lento, contando 8. Repite 4 veces, descansa un minuto y haz 4 más. Es la forma más rápida de bajar el ritmo del corazón y avisarle a tu cuerpo que puede soltar.", tip: "Si te mareas, hazlo más corto (3-5-6). Lo importante es que la exhalación sea más larga que la inhalación." },
      { n: 4, min: 4, titulo: "Pies tibios", texto: "Una ducha tibia corta o, más simple todavía, los pies en un balde con agua tibia 4 minutos. Al salir, el cuerpo baja la temperatura y esa bajada es una de las señales que usa para dormirse.", tip: "Medias de algodón en la cama si eres de pies fríos: ayudan a dormirse más rápido." },
      { n: 5, min: 3, titulo: "El audio en la cama", texto: "Ya acostada, con la luz apagada, pon el audio de esta noche, cierra los ojos y sigue la voz. No hace falta escucharlo entero: si te duermes en el medio, funcionó.", tip: "Elige el audio según cómo te sientes, o el que te marca el Plan de 21 Noches." }
    ],
    corto: {
      titulo: "Versión de 10 minutos para noches difíciles",
      texto: "Para las noches en que llegas muerta: no te saltees todo, haz el mínimo.",
      pasos: ["Luces bajas y celular lejos (1 minuto).", "4 respiraciones 4-7-8 sentada en la cama (2 minutos).", "Acuéstate y pon el audio 2, \"Respirar\" (5 minutos o lo que dure hasta que te duermas)."]
    }
  },

  /* ---------- 2. Las 7 Infusiones de la Noche ---------- */
  infusiones: [
    { dia: "Lunes", emoji: "🌼", nombre: "Tilo", para: "Arrancar la semana bajando la ansiedad del lunes.", ingredientes: ["1 cucharada de flores de tilo (o 1 saquito)", "250 ml de agua"], prep: "Calienta el agua hasta que esté a punto de hervir, apaga y agrega el tilo. Tapa y deja reposar 5 minutos. Cuela.", cuidado: "Muy suave. Evita tomar más de 3 tazas por día.", donde: "Tienda naturista o súper" },
    { dia: "Martes", emoji: "🌿", nombre: "Manzanilla con cedrón", para: "Calmar la panza y la cabeza a la vez.", ingredientes: ["1 saquito de manzanilla", "4 o 5 hojas de cedrón (frescas o secas)", "250 ml de agua"], prep: "Agua caliente sin hervir sobre la manzanilla y el cedrón. Tapa 5 minutos y cuela.", cuidado: "Si eres alérgica a la margarita o al polen, prueba primero con poca cantidad.", donde: "Súper (manzanilla) y tienda naturista o vivero (cedrón)" },
    { dia: "Miércoles", emoji: "🍃", nombre: "Melisa", para: "El día del medio de la semana, cuando se acumula el estrés.", ingredientes: ["1 cucharada de hojas de melisa secas (o un puñado de frescas)", "250 ml de agua"], prep: "Agua caliente sobre la melisa, tapa 7 minutos y cuela. Tiene un aroma suave a limón.", cuidado: "Si tomas medicación para la tiroides, consulta con tu médico antes de tomarla todos los días.", donde: "Tienda naturista" },
    { dia: "Jueves", emoji: "💜", nombre: "Pasionaria", para: "Las noches en que te cuesta apagar los pensamientos.", ingredientes: ["1 cucharadita de pasionaria (pasiflora) seca", "250 ml de agua"], prep: "Agua caliente sobre la pasionaria, tapa 8 minutos y cuela.", cuidado: "No la combines con pastillas para dormir ni con alcohol. Evítala en el embarazo y la lactancia.", donde: "Tienda naturista o herboristería" },
    { dia: "Viernes", emoji: "🌱", nombre: "Hinojo", para: "Después de una cena más pesada: desinflama y ayuda a digerir.", ingredientes: ["1 cucharadita de semillas de hinojo (o de anís)", "250 ml de agua"], prep: "Machaca apenas las semillas con una cuchara, agrega el agua caliente, tapa 7 minutos y cuela.", cuidado: "Evita tomarla todos los días durante el embarazo.", donde: "Súper o tienda naturista" },
    { dia: "Sábado", emoji: "🥛", nombre: "Leche tibia con canela", para: "Una noche más mimosa, sin salirte de la rutina.", ingredientes: ["200 ml de leche (o leche vegetal sin azúcar)", "1 pizca generosa de canela", "Opcional: 1 pizca de nuez moscada"], prep: "Calienta la leche sin que hierva, agrega la canela, revuelve y tómala tibia.", cuidado: "Si la leche te inflama, usa leche vegetal sin azúcar.", donde: "Súper" },
    { dia: "Domingo", emoji: "🌙", nombre: "Valeriana", para: "La angustia del domingo a la noche o las noches de mucha ansiedad.", ingredientes: ["1 cucharadita de raíz de valeriana seca (o 1 saquito)", "250 ml de agua"], prep: "Agua caliente sobre la valeriana, tapa 10 minutos y cuela. El olor es fuerte; el sabor mejora con unas hojas de menta.", cuidado: "No la combines con pastillas para dormir, ansiolíticos ni alcohol. No la uses todas las noches más de 2 semanas seguidas. Evítala en el embarazo y la lactancia.", donde: "Tienda naturista o herboristería" }
  ],

  /* ---------- 3. Los 7 Audios para Dormir ---------- */
  audios: [
    { n: 1, titulo: "Soltar el día", para: "Para cerrar el día y dejar las preocupaciones afuera de la cama.",
      guion: "Hola. Soy Claudia. Acomódate en la cama... apaga la luz... y deja el celular boca abajo. Esta noche no tienes que hacer nada más. Ya hiciste suficiente por hoy.\n\nToma aire por la nariz, despacito... y suéltalo por la boca, largo, como si apagaras una vela. Otra vez... inhala... y suelta.\n\nAhora te propongo algo. Imagina que al lado de la cama hay una caja. Una caja de madera, con tapa. Ahí vamos a guardar el día.\n\nPiensa en lo primero que te preocupa. Puede ser el trabajo, una cuenta, algo que te dijeron. No hace falta resolverlo. Solo nómbralo en tu cabeza... y ponlo en la caja. Ya está guardado. Mañana va a seguir ahí, si lo necesitas.\n\nAhora piensa en lo segundo. Algo que quedó pendiente, algo que no salió como querías. También va a la caja. No es tuyo esta noche.\n\nY si aparece algo más, cualquier cosa... también va adentro.\n\nAhora cierra la tapa. Despacito. Escucha el clic. El día quedó adentro. Afuera de la cama.\n\nRespira otra vez... inhala... y suelta.\n\nSiente el peso de tu cuerpo sobre el colchón. Los talones... las piernas... la espalda... los hombros. Todo apoyado. No tienes que sostener nada.\n\nCada vez que vuelva un pensamiento, y va a volver, porque así funciona la cabeza, no te enojes. Dile: \"mañana\". Y ponlo en la caja.\n\nMientras duermes, tu cuerpo hace su trabajo. Baja el cortisol... baja la insulina... repara. No tienes que hacer nada para que eso pase. Solo descansar.\n\nInhala... y suelta.\n\nYa hiciste lo que tenías que hacer hoy. Ahora te toca descansar. Buenas noches." },
    { n: 2, titulo: "Respirar", para: "Respiración guiada 4-7-8. El más corto y el que más sirve en noches difíciles.",
      guion: "Hola. Soy Claudia. Esta noche vamos a hacer una sola cosa: respirar. Nada más.\n\nAcuéstate boca arriba, o de costado, como estés más cómoda. Apoya una mano sobre la panza.\n\nVamos a respirar en cuatro, aguantar en siete y soltar en ocho. Yo cuento contigo.\n\nInhala por la nariz... uno... dos... tres... cuatro.\nAguanta... uno... dos... tres... cuatro... cinco... seis... siete.\nY suelta por la boca, lento... uno... dos... tres... cuatro... cinco... seis... siete... ocho.\n\nMuy bien. Otra vez.\n\nInhala... dos... tres... cuatro.\nAguanta... dos... tres... cuatro... cinco... seis... siete.\nSuelta... dos... tres... cuatro... cinco... seis... siete... ocho.\n\nSiente cómo la mano sube y baja con la panza.\n\nUna vez más.\n\nInhala... dos... tres... cuatro.\nAguanta... dos... tres... cuatro... cinco... seis... siete.\nSuelta... dos... tres... cuatro... cinco... seis... siete... ocho.\n\nY la última de esta tanda.\n\nInhala... dos... tres... cuatro.\nAguanta... dos... tres... cuatro... cinco... seis... siete.\nSuelta... dos... tres... cuatro... cinco... seis... siete... ocho.\n\nAhora deja de contar. Respira como te salga, sin esfuerzo.\n\nCuando la exhalación es más larga que la inhalación, tu corazón baja el ritmo. Y tu cuerpo entiende que está a salvo. Que puede apagar el cortisol. Que puede dormir.\n\nSi en algún momento te despiertas esta noche, vuelve a esto: cuatro... siete... ocho.\n\nSigue respirando así, tranquila. Yo me quedo un ratito más en silencio contigo.\n\n...\n\nBuenas noches." },
    { n: 3, titulo: "Cuerpo pesado", para: "Relajación de pies a cabeza para cuando el cuerpo está tenso.",
      guion: "Hola. Soy Claudia. Acuéstate boca arriba, con los brazos al costado del cuerpo. Cierra los ojos.\n\nVamos a recorrer el cuerpo de abajo hacia arriba, aflojando cada parte.\n\nEmpezamos por los pies. Aprieta los dedos de los pies, fuerte... un poquito más... y suelta. Siente cómo los pies se ponen pesados. Muy pesados. Se hunden en el colchón.\n\nAhora las pantorrillas. Ténsalas... y suelta. El peso sube por las piernas.\n\nLos muslos. Apriétalos... aguanta... y suelta. Las piernas enteras están pesadas, tibias, quietas.\n\nLos glúteos y la cadera. Aprieta... y suelta. Siente cómo la cadera se apoya.\n\nLa panza. Ínflala con aire... y suéltala. Déjala blandita. No hay nada que sostener.\n\nLas manos. Cierra los puños fuerte... más... y ábrelos. Los dedos se aflojan.\n\nLos brazos. Ténsalos... y suelta. Caen pesados a los costados.\n\nLos hombros. Súbelos hacia las orejas... aguanta... y déjalos caer. Ahí se guarda mucho del día. Déjalo ir.\n\nLa cara. Aprieta los ojos, la boca, la frente... y suelta. Separa apenas los dientes. Afloja la lengua. Afloja el entrecejo.\n\nAhora todo tu cuerpo está pesado. Como si fuera de arena tibia.\n\nRespira... y con cada exhalación, el cuerpo se pone un poco más pesado. Un poco más quieto.\n\nSi alguna parte se volvió a tensar, vuelve a ella y suéltala.\n\nTu cuerpo ya sabe dormir. Solo necesitaba que lo dejaras.\n\nQuédate así... pesada... tranquila... y déjate ir. Buenas noches." },
    { n: 4, titulo: "La cabeza a mil", para: "Para cuando no puedes parar de pensar.",
      guion: "Hola. Soy Claudia. Si estás escuchando este audio, seguramente tu cabeza no para. Piensas en mañana, en lo que no hiciste, en lo que alguien dijo. Está bien. Le pasa a todo el mundo. No vamos a pelear con los pensamientos. Vamos a dejarlos pasar.\n\nRespira hondo... y suelta largo.\n\nImagina que estás acostada en el pasto, una noche de verano, mirando el cielo. Hay nubes que pasan despacio.\n\nCada pensamiento que aparece es una nube. La ves llegar... la miras... y la dejas pasar. No te subes a la nube. No la sigues. Solo la miras irse.\n\nAparece una: \"tengo que hacer tal cosa mañana\". Es una nube. Pasa.\n\nAparece otra: \"¿y si sale mal?\". Otra nube. Pasa.\n\nEntre nube y nube, hay cielo. Un cielo oscuro, tranquilo, con alguna estrella. Ese cielo eres tú. Las nubes pasan; el cielo se queda.\n\nAhora vamos a hacer algo para que la cabeza tenga en qué entretenerse. Vamos a contar para atrás, desde cien, de tres en tres. Cien... noventa y siete... noventa y cuatro... Sigue tú, despacito, a tu ritmo. Si te pierdes, no importa. Vuelve a empezar desde cien.\n\nMientras cuentas, respira lento.\n\n...\n\nLa cabeza a mil es cortisol. No es que seas así. Es tu cuerpo en modo alerta. Y cada respiración lenta lo saca de ese modo.\n\nSigue contando... o solo mirando las nubes pasar.\n\nNo tienes que dormirte. Solo descansar. El sueño llega solo cuando dejas de buscarlo.\n\nBuenas noches." },
    { n: 5, titulo: "Si te despiertas a las 3", para: "Para volver a dormirte cuando te despiertas en el medio de la noche.",
      guion: "Hola. Soy Claudia. Si te despertaste en el medio de la noche, primero lo más importante: no mires la hora. No hace falta saber qué hora es. Mirar el reloj activa la cabeza y empiezas a hacer cuentas.\n\nQuédate acostada. No prendas la luz.\n\nTe despiertas a las tres de la mañana muchas veces por el cortisol. Es normal. No significa que algo esté mal. Y no significa que la noche esté perdida.\n\nRespira conmigo. Inhala en cuatro... aguanta en siete... suelta en ocho. Otra vez... cuatro... siete... ocho.\n\nSi tienes la boca seca, toma un sorbo de agua y vuelve a acostarte.\n\nSi te despertaste con hambre, puede ser que la cena haya sido muy temprano o muy liviana. Para la próxima, suma una proteína a la cena. Esta noche, si el hambre no te deja, come unas pocas almendras o nueces, despacio, y vuelve a la cama.\n\nAhora afloja la cara. La frente... los ojos... la mandíbula. Separa los dientes.\n\nAfloja los hombros. Déjalos caer.\n\nY ahora no intentes dormirte. En serio. Proponte solo descansar con los ojos cerrados. Descansar también repara. Cuando dejas de pelear por dormirte, el sueño vuelve.\n\nSi después de un rato largo sigues despierta, levántate, ve a otro ambiente con luz bien baja, lee algo en papel unos minutos y vuelve a la cama cuando sientas sueño. La cama es para dormir, no para pelear con el insomnio.\n\nPor ahora, respira... inhala... y suelta largo.\n\nEstás bien. Estás a salvo. Tu cuerpo sabe volver a dormirse.\n\nBuenas noches." },
    { n: 6, titulo: "Ansiedad", para: "Para las noches de angustia o con el pecho apretado.",
      guion: "Hola. Soy Claudia. Si sientes el pecho apretado, el corazón rápido o un nudo en la panza, vamos a ir despacio. No estás sola.\n\nPrimero, apoya los pies en algo: el colchón, la sábana. Siente que estás aquí. En tu cama. En tu casa.\n\nVamos a usar los sentidos para traer a la cabeza al presente.\n\nNombra en silencio tres cosas que puedes tocar. La sábana. La almohada. Tu mano.\n\nAhora dos cosas que puedes escuchar. Puede ser mi voz. Puede ser un auto lejos, el refrigerador, tu respiración.\n\nY una cosa que puedes oler. El aroma de la infusión, la almohada, lo que sea.\n\nMuy bien. Estás aquí.\n\nAhora apoya una mano en el pecho y otra en la panza. Inhala por la nariz llevando el aire a la mano de la panza... y suelta largo por la boca. Otra vez. La mano del pecho casi no se mueve. La de la panza sube y baja.\n\nLa ansiedad es una ola. Sube... llega a un pico... y baja. Siempre baja. No hace falta hacer nada para que baje. Solo respirar mientras pasa.\n\nInhala... y suelta.\n\nDite, en silencio: \"esto es una sensación, no un peligro\". \"Esto va a pasar\". \"Estoy a salvo\".\n\nSigue respirando con la mano en la panza.\n\nSi la angustia es muy fuerte o aparece seguido, háblalo con tu médico. Pedir ayuda es parte de cuidarte.\n\nPor esta noche, alcanza con esto: respirar, estar aquí, y dejar que la ola baje.\n\nYa está bajando. Inhala... y suelta.\n\nBuenas noches." },
    { n: 7, titulo: "Gratitud", para: "Para terminar el día con algo lindo y dormirte con la cabeza en calma.",
      guion: "Hola. Soy Claudia. Esta noche vamos a cerrar el día de otra manera. No con lo que faltó, sino con lo que hubo.\n\nRespira hondo... y suelta.\n\nPiensa en una cosa buena que te pasó hoy. No tiene que ser grande. Un café rico. Un mensaje de alguien que quieres. Un rato de sol. Quédate un momento con esa imagen. Siente lo que sentiste.\n\nAhora piensa en algo que hiciste por ti hoy. Tomaste el licuado. Tomaste agua. Caminaste un poco. Te acostaste un rato más temprano. Lo que sea. Reconócelo. Eso lo hiciste tú.\n\nY ahora piensa en una persona. Alguien que te hace bien. Imagina su cara. Mándale, en silencio, un gracias.\n\nRespira... inhala... y suelta.\n\nCuando terminas el día pensando en lo que salió bien, el cuerpo baja la guardia. El cortisol baja. Y la noche se vuelve tu aliada.\n\nMañana es un día nuevo. No tiene que ser perfecto. Solo un poquito mejor que hoy.\n\nCada noche que duermes bien, tu insulina baja, tu cuerpo repara y te despiertas más liviana. Esto que estás haciendo está funcionando, aunque todavía no lo veas en el espejo.\n\nSiente el cuerpo pesado... tibio... tranquilo.\n\nGracias por cuidarte hoy. Buenas noches." }
  ],

  /* ---------- 4. La Cena que te Deja Dormir ---------- */
  cena: {
    titulo: "La Cena que te Deja Dormir",
    bajada: "Qué cenar y a qué hora para que la digestión no te despierte a las 3 de la mañana.",
    horario: "Cena entre 2 y 3 horas antes de acostarte. Si te acuestas a las 23, la cena ideal es entre las 20 y las 21. Si un día cenas más tarde, que sea más liviana.",
    errores: [
      { t: "Cenar tarde y pesado", d: "Acostarte con la digestión a pleno sube la temperatura del cuerpo y te hace despertar. Y una cena grande de harinas te sube la insulina justo antes de dormir." },
      { t: "El postre dulce antes de acostarte", d: "El azúcar a la noche sube la glucosa, después la baja de golpe, y esa bajada te despierta de madrugada con el corazón acelerado o con hambre." },
      { t: "La pantalla en la mesa", d: "Comer mirando el celular o la tele hace que comas más rápido y más cantidad, y la luz frena la melatonina." }
    ],
    plato: "En la cena también vale el orden del plato: primero la verdura, después la proteína y al final, si hay, el carbohidrato. Una porción chica de carbohidrato a la noche (media papa, un poco de arroz, una tostada) ayuda a dormir; lo que no ayuda es la montaña de fideos.",
    platos: [
      { n: "Sopa crema de calabaza con huevo duro", p: "Liviana, tibia, y el huevo aporta proteína para que no te despierte el hambre." },
      { n: "Merluza a la plancha con puré de calabaza", p: "El pescado es fácil de digerir y la calabaza es reconfortante." },
      { n: "Omelette de verduras con ensalada", p: "Lista en 10 minutos. Proteína completa y nada pesado." },
      { n: "Pollo al horno con calabacitas y media papa", p: "La porción chica de papa a la noche ayuda a dormir sin subir la insulina de más." },
      { n: "Tarta de verdura sin tapa con ensalada", p: "Una porción con la masa de abajo sola; las verduras, todas las que quieras." },
      { n: "Caldo de verduras con pollo desmenuzado", p: "Ideal después de un día de mucha comida o de panza hinchada." },
      { n: "Revuelto de calabacitas con queso fresco", p: "Simple, económico, y el queso aporta triptófano." },
      { n: "Ensalada tibia de lentejas con verduras", p: "Fibra y proteína vegetal: el azúcar entra despacio y no te despiertas." },
      { n: "Atún o caballa al natural con ensalada completa y huevo", p: "Para las noches sin ganas de cocinar." },
      { n: "Calabaza rellena con requesón y espinaca", p: "Rica, llenadora y suave para la digestión." }
    ],
    despertar: {
      titulo: "Si igual te despiertas",
      pasos: ["No mires la hora ni el celular.", "Un sorbo de agua y respiración 4-7-8, cuatro veces.", "Si es hambre de verdad: unas pocas almendras o nueces, y la próxima vez suma proteína a la cena.", "Si después de un rato sigues despierta, pon el audio 5, \"Si te despiertas a las 3\"."]
    }
  },

  /* ---------- 5. El Plan de 21 Noches ---------- */
  semanas: ["Semana 1 · Calmar", "Semana 2 · Regular", "Semana 3 · Sostener"],
  focos: [
    "Esta noche solo prueba el ritual completo, sin exigirte. Fíjate cuánto tardas.",
    "Elige tu hora de acostarte y respétala toda la semana, también el fin de semana.",
    "Celular afuera del cuarto o en modo avión desde el paso 1.",
    "Si te cuesta dormirte, suma la respiración 4-7-8 dos veces.",
    "Revisa la cena: ¿terminaste 2 horas antes de acostarte?",
    "Viernes: si sales o cenas afuera, haz al menos la versión de 10 minutos.",
    "Repasa la semana: ¿qué noche dormiste mejor? Repite lo que hiciste.",
    "Semana 2: empezamos a regular el reloj. Levántate a la misma hora todos los días.",
    "Toma un rato de luz natural a la mañana: ayuda a dormirte de noche.",
    "Cero café después de las 16 h.",
    "Si te despiertas a la madrugada, usa el audio 5 en vez de mirar el celular.",
    "Prueba cenar 15 minutos antes que de costumbre.",
    "Fin de semana: misma hora de acostarte, aunque sea más tarde, con margen de una hora.",
    "Mira tu evolución: ¿te levantas menos hinchada que en la semana 1?",
    "Semana 3: sostener. El ritual ya es un hábito; hazlo sin mirar la app.",
    "Noche de gratitud: escucha el audio 7 aunque no te toque.",
    "Si una noche se te pasa, no compenses: mañana vuelves al ritual y listo.",
    "Prueba dormir con el cuarto bien oscuro y un poco fresco.",
    "Elige tus 3 cosas del ritual que no vas a dejar nunca.",
    "Fin de semana largo o salida: versión de 10 minutos y a la cama.",
    "Última noche del plan. Lo que haces de día ya no se pierde de noche. Sigue así 💛"
  ]
};
