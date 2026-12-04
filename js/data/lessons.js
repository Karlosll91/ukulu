// Ruta de aprendizaje. Cada lección mezcla explicación, sonido y una pregunta para comprobar.
export const UNITS = [
  {
    id: 'u1', title: 'Conoce tu ukelele', color: 'lagoon',
    lessons: [
      {
        id: 'partes', title: 'Las partes del ukelele', mins: 3,
        blocks: [
          { t: 'p', html: 'El ukelele nació en Hawái a finales del siglo XIX, a partir de un instrumento portugués llamado <b>machete</b>. Su nombre se suele traducir como "pulga saltarina", por cómo saltan los dedos sobre las cuerdas.' },
          { t: 'anatomy' },
          { t: 'tip', html: 'Toca cada parte del dibujo para ver qué hace.' },
          { t: 'quiz', q: '¿Cómo se llaman las barritas de metal que dividen el mástil?', options: ['Clavijas', 'Trastes', 'Puente'], a: 1, why: 'Los trastes marcan dónde presionar para cambiar la nota.' },
        ],
      },
      {
        id: 'postura', title: 'Cómo sostenerlo', mins: 3,
        blocks: [
          { t: 'p', html: 'Apoya el cuerpo del ukelele contra tu pecho, a la altura de las costillas, y sujétalo suavemente con el antebrazo derecho. El mástil apunta hacia arriba y a la izquierda, en un ángulo de unos 15°.' },
          { t: 'p', html: 'La mano izquierda <b>no carga</b> el instrumento: el pulgar va detrás del mástil, más o menos detrás del dedo medio, como si sostuvieras una taza con delicadeza.' },
          { t: 'tip', html: 'Rasguea con la uña del índice hacia abajo y con la yema hacia arriba, justo donde termina el mástil y empieza el cuerpo (no sobre la boca). Ahí suena más dulce.' },
          { t: 'p', html: 'Si eres zurdo, puedes tocar invirtiendo el ukelele y cambiando el orden de las cuerdas. Activa el <b>modo zurdo</b> en ajustes y los diagramas se voltean.' },
          { t: 'quiz', q: '¿Qué mano sostiene el peso del ukelele?', options: ['La izquierda, desde el mástil', 'Ninguna: lo sostienen el pecho y el antebrazo derecho', 'Las dos por igual'], a: 1, why: 'Así la mano izquierda queda libre para moverse entre acordes.' },
        ],
      },
      {
        id: 'cuerdas', title: 'Las cuatro cuerdas', mins: 4,
        blocks: [
          { t: 'p', html: 'Mirando el ukelele de frente, de arriba hacia abajo, las cuerdas son <b>G C E A</b>: Sol, Do, Mi, La. Para recordarlo: <b>"Gatos Comen En Abril"</b>.' },
          { t: 'strings' },
          { t: 'p', html: '¿Notaste algo raro? La cuerda de arriba (Sol) suena <b>más aguda</b> que la de Do. Se llama afinación reentrante y es la que da al ukelele su brillo de campanitas.' },
          { t: 'quiz', q: '¿Qué cuerda suena más grave en la afinación estándar?', options: ['Sol (G)', 'Do (C)', 'La (A)'], a: 1, why: 'Do es la más grave; el Sol de arriba está una octava alta.' },
        ],
      },
      {
        id: 'afinar', title: 'Afina antes de tocar', mins: 4,
        blocks: [
          { t: 'p', html: 'Las cuerdas nuevas de nailon se estiran mucho durante la primera semana: tendrás que afinar cada vez que tomes el ukelele. Es normal.' },
          { t: 'p', html: 'Toca una cuerda y mira la aguja. Si está a la izquierda (<b>grave</b>), aprieta la clavija; si está a la derecha (<b>aguda</b>), aflójala. Llega siempre a la nota desde abajo: así la cuerda se queda quieta.' },
          { t: 'go', to: 'tuner', label: 'Abrir el afinador' },
          { t: 'tip', html: 'Gira la clavija despacito, un cuarto de vuelta cada vez. Una vuelta completa puede subir varias notas.' },
          { t: 'quiz', q: 'La aguja marca que la cuerda está grave. ¿Qué haces?', options: ['Aflojar la clavija', 'Apretar la clavija', 'Cambiar la cuerda'], a: 1, why: 'Más tensión = nota más aguda.' },
        ],
      },
    ],
  },
  {
    id: 'u2', title: 'Tus primeros acordes', color: 'pineapple',
    lessons: [
      {
        id: 'diagramas', title: 'Leer un diagrama de acordes', mins: 3,
        blocks: [
          { t: 'p', html: 'Un diagrama es una foto del mástil visto de frente. Las líneas verticales son las cuerdas (G C E A) y las horizontales, los trastes. La barra gruesa de arriba es la cejuela.' },
          { t: 'legend' },
          { t: 'p', html: 'Cada círculo indica dónde poner un dedo; el número y el color dicen cuál. Un círculo vacío encima significa cuerda al aire.' },
          { t: 'chord', id: 'C' },
          { t: 'quiz', q: 'En el diagrama de Do, ¿qué dedo usas y dónde?', options: ['Índice, traste 1 de Sol', 'Anular, traste 3 de La', 'Medio, traste 2 de Do'], a: 1, why: 'El círculo 3 está en la última cuerda, tercer traste.' },
        ],
      },
      {
        id: 'do-lam', title: 'Do y La menor', mins: 5,
        blocks: [
          { t: 'p', html: 'Empezamos con los dos acordes más fáciles. Presiona con la <b>punta</b> del dedo, justo detrás del traste (no encima), con el dedo bien arqueado.' },
          { t: 'chords', ids: ['C', 'Am'] },
          { t: 'p', html: 'Escucha la diferencia: los acordes mayores suenan alegres y los menores, nostálgicos.' },
          { t: 'pattern', id: 'down4', chords: ['C', 'C', 'Am', 'Am'], bpm: 60 },
          { t: 'quiz', q: '¿Cómo suena un acorde menor comparado con uno mayor?', options: ['Más alegre', 'Más triste o nostálgico', 'Igual pero más fuerte'], a: 1, why: 'Por eso Am se siente melancólico al lado de C.' },
        ],
      },
      {
        id: 'fa-do7', title: 'Fa y Do séptima', mins: 5,
        blocks: [
          { t: 'p', html: 'Fa es La menor + el índice en el primer traste de Mi. Pasar de Am a F es agregar un dedo: el medio <b>no se mueve</b>. Ese es un "dedo ancla".' },
          { t: 'chords', ids: ['F', 'C7'] },
          { t: 'pattern', id: 'down4', chords: ['C', 'C7', 'F', 'F'], bpm: 60 },
          { t: 'tip', html: 'Si una cuerda suena apagada, probablemente otro dedo la está rozando. Arquea más los dedos.' },
          { t: 'quiz', q: '¿Qué dedo se queda quieto al pasar de Am a F?', options: ['El medio, en Sol', 'El índice, en Mi', 'El anular, en La'], a: 0, why: 'Am y F comparten el dedo medio en el traste 2 de Sol.' },
        ],
      },
      {
        id: 'sol', title: 'Sol y Sol séptima', mins: 6,
        blocks: [
          { t: 'p', html: 'Sol es el primer acorde de tres dedos. Forma un triangulito: índice y medio en el traste 2, anular en el 3.' },
          { t: 'chords', ids: ['G', 'G7'] },
          { t: 'p', html: 'Con <b>C, Am, F y G</b> ya puedes tocar cientos de canciones. ¡En serio!' },
          { t: 'pattern', id: 'down4', chords: ['C', 'G', 'Am', 'F'], bpm: 60 },
          { t: 'quiz', q: '¿Cuántos dedos usa el acorde de Sol (G)?', options: ['Uno', 'Dos', 'Tres'], a: 2, why: 'Índice, medio y anular.' },
        ],
      },
    ],
  },
  {
    id: 'u3', title: 'Ritmo y rasgueo', color: 'hibiscus',
    lessons: [
      {
        id: 'pulso', title: 'Sentir el pulso', mins: 4,
        blocks: [
          { t: 'p', html: 'El pulso es el latido de la música. Casi todas las canciones se cuentan en grupos de 4: <b>1, 2, 3, 4</b>. Cada número es un tiempo.' },
          { t: 'p', html: 'Golpea el pie con el metrónomo y rasguea hacia abajo en cada tiempo. Lo importante no es la velocidad, es la <b>regularidad</b>.' },
          { t: 'pattern', id: 'down4', chords: ['C'], bpm: 70 },
          { t: 'quiz', q: '¿Qué es más importante al empezar?', options: ['Tocar rápido', 'Mantener un pulso parejo', 'Tocar fuerte'], a: 1, why: 'La velocidad llega sola cuando el pulso es estable.' },
        ],
      },
      {
        id: 'abajo-arriba', title: 'Abajo y arriba', mins: 5,
        blocks: [
          { t: 'p', html: 'Entre cada tiempo hay una "y": <b>1 y 2 y 3 y 4 y</b>. En los números la mano baja, en las "y" sube.' },
          { t: 'p', html: 'Tu mano es un péndulo: <b>nunca deja de moverse</b>, aunque a veces no toque las cuerdas. Ese es el secreto de todos los rasgueos.' },
          { t: 'pattern', id: 'du', chords: ['C', 'Am'], bpm: 65 },
          { t: 'quiz', q: 'En "1 y 2 y", ¿en qué dirección va la mano en las "y"?', options: ['Hacia abajo', 'Hacia arriba', 'Se queda quieta'], a: 1, why: 'Números abajo, "y" arriba.' },
        ],
      },
      {
        id: 'isla', title: 'El rasgueo de la isla', mins: 6,
        blocks: [
          { t: 'p', html: 'El ritmo más famoso del ukelele: <b>abajo, abajo-arriba, arriba-abajo-arriba</b>. Fíjate en el hueco del medio: la mano baja sin tocar.' },
          { t: 'pattern', id: 'island', chords: ['C', 'G', 'Am', 'F'], bpm: 70 },
          { t: 'tip', html: 'Dilo en voz alta: "a-ba-jo, a-ba-jo-a-rri-ba, (silencio) a-rri-ba-a-ba-jo-a-rri-ba". Suena ridículo, pero funciona.' },
          { t: 'quiz', q: '¿Qué pasa en el hueco (silencio) del rasgueo de la isla?', options: ['La mano se detiene', 'La mano baja sin tocar las cuerdas', 'Se toca con el pulgar'], a: 1, why: 'El péndulo no se detiene nunca.' },
        ],
      },
      {
        id: 'cambios', title: 'Cambios de acorde limpios', mins: 5,
        blocks: [
          { t: 'p', html: 'Al principio los cambios entre acordes cortan el ritmo. Tres trucos: <b>1)</b> mira el próximo acorde antes de llegar, <b>2)</b> mueve todos los dedos a la vez, como un bloque, <b>3)</b> usa dedos ancla cuando existan.' },
          { t: 'p', html: 'El ejercicio del <b>minuto</b>: alterna dos acordes durante 60 segundos y cuenta los cambios. Haz esto cada día y verás cómo sube el número.' },
          { t: 'go', to: 'practice:minute', label: 'Probar el reto de un minuto' },
          { t: 'quiz', q: '¿Cuándo debes pensar en el siguiente acorde?', options: ['Cuando ya tienes que tocarlo', 'Un poco antes de cambiar', 'Después de la canción'], a: 1, why: 'Anticiparse es la clave de un cambio sin cortes.' },
        ],
      },
    ],
  },
  {
    id: 'u4', title: 'Primeras canciones', color: 'leaf',
    lessons: [
      {
        id: 'cuatro', title: 'La progresión de los 4 acordes', mins: 5,
        blocks: [
          { t: 'p', html: '<b>C – G – Am – F</b> es una de las progresiones más usadas del pop. Muchísimas canciones famosas la repiten de principio a fin.' },
          { t: 'chords', ids: ['C', 'G', 'Am', 'F'] },
          { t: 'go', to: 'song:fourchords', label: 'Tocar con acompañamiento' },
          { t: 'quiz', q: '¿Cuál es el orden de la progresión pop?', options: ['C – F – G – Am', 'C – G – Am – F', 'Am – C – F – G'], a: 1, why: 'Do, Sol, La menor, Fa.' },
        ],
      },
      {
        id: 'vals', title: 'Tres por cuatro: Cumpleaños feliz', mins: 5,
        blocks: [
          { t: 'p', html: 'No todo va en 4. El vals se cuenta <b>1, 2, 3</b>, con el primer tiempo más fuerte. "Cumpleaños feliz" va en 3/4.' },
          { t: 'pattern', id: 'waltz', chords: ['C', 'G7'], bpm: 90 },
          { t: 'go', to: 'song:cumple', label: 'Tocar Cumpleaños feliz' },
          { t: 'quiz', q: '¿Cómo se cuenta un compás de vals?', options: ['1, 2', '1, 2, 3', '1, 2, 3, 4'], a: 1, why: 'Tres tiempos por compás.' },
        ],
      },
      {
        id: 'melodia', title: 'Tu primera melodía', mins: 6,
        blocks: [
          { t: 'p', html: 'Además de acordes, el ukelele toca melodías nota por nota. Se escriben en <b>tablatura</b>: cuatro líneas (las cuerdas) y números (el traste).' },
          { t: 'tab', id: 'estrellita' },
          { t: 'tip', html: 'Puntea con el pulgar o el índice. Casi toda la melodía va en cuerdas al aire.' },
          { t: 'quiz', q: 'En una tablatura, un 0 sobre la línea de La significa…', options: ['No tocar La', 'Tocar La al aire', 'Tocar La en el traste 10'], a: 1, why: '0 = cuerda al aire, sin presionar.' },
        ],
      },
      {
        id: 'blues', title: 'Blues de 12 compases', mins: 6,
        blocks: [
          { t: 'p', html: 'El blues tiene una forma fija de 12 compases con tres acordes. En La: <b>A7 A7 A7 A7 · D7 D7 A7 A7 · E7 D7 A7 E7</b>.' },
          { t: 'chords', ids: ['A7', 'D7', 'E7'] },
          { t: 'go', to: 'song:blues', label: 'Tocar el blues' },
          { t: 'quiz', q: '¿Cuántos compases tiene la forma clásica del blues?', options: ['8', '12', '16'], a: 1, why: 'Doce compases que se repiten.' },
        ],
      },
    ],
  },
  {
    id: 'u5', title: 'Subiendo de nivel', color: 'koa',
    lessons: [
      {
        id: 'nivel2', title: 'Re menor, Mi menor, Re y La', mins: 6,
        blocks: [
          { t: 'p', html: 'Con estos cuatro acordes abres la puerta a otras tonalidades. Practícalos uno por uno y luego en pares.' },
          { t: 'chords', ids: ['Dm', 'Em', 'D', 'A'] },
          { t: 'pattern', id: 'island', chords: ['Am', 'Dm', 'Em', 'Am'], bpm: 70 },
          { t: 'quiz', q: '¿Qué acorde se toca con tres dedos en fila en el traste 2?', options: ['Re mayor (D)', 'Mi menor (Em)', 'La mayor (A)'], a: 0, why: 'D = 2220.' },
        ],
      },
      {
        id: 'chuck', title: 'El chuck', mins: 5,
        blocks: [
          { t: 'p', html: 'El chuck es un golpe percusivo: al bajar, la palma de la mano toca las cuerdas a la vez que la uña, y las silencia. Suena como un tambor pequeño.' },
          { t: 'pattern', id: 'chuck', chords: ['C', 'Am'], bpm: 80 },
          { t: 'tip', html: 'Empieza lento. El chuck va siempre en los tiempos 2 y 4, como el redoblante de una batería.' },
          { t: 'quiz', q: '¿En qué tiempos suele ir el chuck?', options: ['1 y 3', '2 y 4', 'Solo en el 1'], a: 1, why: 'Igual que la caja de una batería.' },
        ],
      },
      {
        id: 'escala', title: 'La escala de Do', mins: 5,
        blocks: [
          { t: 'p', html: 'Do Re Mi Fa Sol La Si Do. Conocer la escala te ayuda a sacar melodías de oído e improvisar.' },
          { t: 'tab', id: 'escala' },
          { t: 'quiz', q: '¿En qué cuerda y traste está el Re de esta escala?', options: ['Do, traste 2', 'Mi, traste 1', 'La, traste 2'], a: 0, why: 'Cuerda de Do, segundo traste.' },
        ],
      },
      {
        id: 'cejilla', title: 'Tu primera cejilla', mins: 6,
        blocks: [
          { t: 'p', html: 'En una cejilla, un dedo (casi siempre el índice) presiona varias cuerdas a la vez. Usa el costado del dedo, que es más duro, y deja que el peso del brazo ayude.' },
          { t: 'chords', ids: ['Bb', 'Bm'] },
          { t: 'tip', html: 'Si suena feo al principio, es normal: la cejilla toma semanas. Practícala un minuto al día.' },
          { t: 'quiz', q: '¿Qué parte del índice es mejor para la cejilla?', options: ['La yema', 'El costado', 'La uña'], a: 1, why: 'El costado es más firme y presiona parejo.' },
        ],
      },
    ],
  },
];

export const ALL_LESSONS = UNITS.flatMap(u => u.lessons.map(l => ({ ...l, unit: u })));
