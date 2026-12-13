/**
 * content.js — ÚNICA fuente de verdad de la postal.
 *
 * Todo lo editable (textos, fotos, audios, tiempos y volumen) vive aquí.
 * Reglas:
 *  - Rutas SIEMPRE relativas: './assets/...' (nunca '/assets/...'), requisito de GitHub Pages.
 *  - Las fotos/audios reales van en public/assets/img y public/assets/audio.
 *  - Audios: .mp3 normalizados con la skill media-prep (originales en raw/, fuera del repo).
 *  - memories = galería completa; flightOrder elige qué fotos (y en qué orden) salen en el vuelo.
 *
 * Nota: las etiquetas Open Graph (og:title, og:image...) viven en index.html
 * porque WhatsApp las lee sin ejecutar JavaScript. Si cambiás textos aquí,
 * revisalas allí también.
 */

/** Cómo llamamos a la homenajeada en los textos generales.
 *  (Excepción: los corazones de Noha dicen "Abu", que es como la llama él.) */
export const RECIPIENT_NAME = 'Ceci';
/** Quienes mandan la postal. */
export const GRANDSON_NAME = 'Noha';
export const PARTNER_NAME = 'Gonza';
export const THIRD_SENDER_NAME = 'Lucho';
/** "Noha, Gonza y Lucho" — para remitente y firma. */
const SENDERS = `${GRANDSON_NAME}, ${PARTNER_NAME} y ${THIRD_SENDER_NAME}`;

/** Duración del vuelo en segundos (Escena 2). Las fotos se reparten solas en este tiempo. */
export const FLIGHT_DURATION = 15.5;

/** Duración del vuelo si el sistema pide "reducir movimiento". */
export const FLIGHT_DURATION_REDUCED = 5;

/** Colores del confeti al aterrizar (paleta DESIGN.md + guiño celeste). */
export const CONFETTI_COLORS = ['#D95D4E', '#E09F3E', '#FAF6F0', '#8BB8E8'];

export const content = {
  // Micro-efectos de sonido (Web Audio): whoosh al despegar y campanita al aterrizar.
  // volume: ganancia maestra (recomendado 0.12–0.18).
  sfx: { enabled: true, volume: 0.15 },

  // ── Escena 1: La invitación ─────────────────────────────────────────────
  intro: {
    kicker: 'Correo aéreo · Por avión',
    title: 'Desde España hasta Argentina…',
    subtitle: `${RECIPIENT_NAME}, te mandamos un viaje cortito, lleno de fotos y de voces que te quieren muchísimo.`,
    to: RECIPIENT_NAME,
    toLabel: 'Para',
    fromLabel: 'Desde',
    from: `España · ${SENDERS}`,
    buttonLabel: 'Abrir regalo',
    loadingLabel: 'Preparando el viaje…',
    stamp: {
      top: 'CORREO AÉREO',
      bottom: 'ES → AR',
      postmark: 'ESPAÑA • ARGENTINA •',
    },
  },

  // ── Escena 2: El viaje ──────────────────────────────────────────────────
  flight: {
    kicker: 'En vuelo',
    title: `Rumbo a vos, ${RECIPIENT_NAME}`,
    origin: 'España',
    originCity: 'Valencia',
    destination: 'Argentina',
    destinationCity: 'Mendoza',
    recipient: RECIPIENT_NAME, // solo para el aria-label del mapa
    skipLabel: 'Saltar viaje',
    flyingStatus: 'Cruzando el océano con un montón de recuerdos',
  },

  // Las 11 fotos de la galería de la Escena 3 (en este orden). rotation en grados.
  // caption: corto (máx. ~18 caracteres) para que entre en la Polaroid sin cortarse.
  // date + backNote: el "dorso" de la foto en la galería (se ve al tocarla).
  //   backNote: 1–2 líneas cortas (~90 caracteres) para que entren en el dorso sin cortarse.
  // TODO: caption / date / backNote son provisionales (las fechas salen de info.txt).
  // aspect (opcional): proporción de la foto, 'ancho/alto' (p. ej. '4/3', '16/9'). Sin él, cuadrada.
  //   Si es apaisada (> ~1.15) la Polaroid usa un marco horizontal en el vuelo y en la galería.
  // objectPosition (opcional): encuadre CSS si algo queda cortado (p. ej. '30% 50%', 'left center').
  memories: [
    {
      src: './assets/img/portada.jpg',
      aspect: '4/3', // horizontal: marco apaisado, sin recortar caras
      caption: 'Todos juntos',
      rotation: 1.5,
      date: '16/06/2026',
      backNote: 'Un atardecer en la Albufera, los cuatro juntos.', // TODO: texto provisional
    },
    {
      src: './assets/img/foto-1.jpg',
      caption: 'Bioparc Valencia',
      rotation: -2,
      date: '18/06/2026',
      backNote: 'Un día que disfruté mucho pasar tiempo con vos.',
    },
    {
      src: './assets/img/foto-2.jpg',
      caption: 'Verano del 2022',
      rotation: 2,
      date: '18/12/2022',
      backNote: 'Una de tantas en casa.',
    },
    {
      src: './assets/img/foto-3.jpg',
      caption: 'Sorpresa 2022',
      rotation: -1.5,
      date: '18/12/2022',
      backNote: 'Disfrutando del reencuentro en tu cumple del 2022, luego de un año sin vernos.',
    },
    {
      src: './assets/img/foto-4.jpg',
      aspect: '4/3', // horizontal: marco apaisado, sin recortar caras
      caption: 'Una de nuestro comienzo',
      rotation: 1.5,
      date: '27/07/2022',
      backNote: 'El año en que empezaste a ser mi abuela, la mejor abuela.',
    },
    {
      src: './assets/img/foto-5.jpg',
      aspect: '4/3', // horizontal: marco apaisado, sin recortar caras
      caption: 'Vacaciones en San Luis',
      rotation: -2,
      date: '08/02/2024',
      backNote: 'Cuando fuimos juntos a San Luis y subimos al Noha a los caballos.',
    },
    {
      src: './assets/img/foto-6.jpg',
      aspect: '16/9', // horizontal: marco apaisado, sin recortar caras
      caption: 'Nuestros desayunos fuera',
      rotation: 2,
      date: '12/07/2024',
      backNote: 'El café es otra cosa que tenemos en común, y los mejores son los que compartimos juntos, fuera y en casa.',
    },
    {
      src: './assets/img/foto-7.jpg',
      aspect: '16/9', // horizontal: marco apaisado, sin recortar caras
      caption: 'Almuerzo en Madrid',
      rotation: -1.5,
      date: '16/06/2026',
      backNote: 'De las mejores últimas fotos que tenemos: disfrutando, recorriendo y conociendo juntos.',
    },
    {
      src: './assets/img/foto-8.jpg',
      aspect: '16/9', // horizontal: marco apaisado, sin recortar caras
      caption: 'Primeras vistas europeas',
      rotation: 1.5,
      date: '25/06/2026',
      backNote: 'Ese día viajamos en metro, conocimos el centro de Valencia y disfrutamos entre risas y calor. P.D.: la mano infaltable del Noha.',
    },
    {
      src: './assets/img/foto-9.jpg',
      caption: 'Abu y nieto en Madrid',
      rotation: -2,
      date: '04/07/2026',
      backNote: 'Nuestra visita por Madrid antes de despedirnos.',
    },
    {
      src: './assets/img/foto-10.jpg',
      aspect: '16/9', // horizontal: marco apaisado, sin recortar caras
      caption: 'Verano en Madrid',
      rotation: 2,
      date: '04/07/2026',
      backNote: 'Ese fue nuestro último día juntos, aprovechando a recorrer y conocer todo lo que más pudimos, entre felicidad, cansancio y mucho calor. Uno de los momentos que más aprecio y extraño, de los tantos que tenemos juntos.',
    },
    {
      src: './assets/img/foto-11.jpg',
      aspect: '16/9', // horizontal: marco apaisado, sin recortar caras
      caption: 'Paisaje Valencia 2026',
      rotation: -1.5,
      date: '16/06/2026',
      backNote: 'La complicidad, el entendimiento y la calidez junto al atardecer.',
    },
  ],

  // Fotos que aparecen durante el vuelo (Escena 2), en orden de aparición.
  // Nombres de archivo de `memories` (así no cambia si agregás o reordenás fotos en la galería).
  // Recomendado: 4–6 fotos para que cada una se vea ~2 s con D = 15.5 s.
  flightOrder: ['foto-7.jpg', 'foto-11.jpg', 'foto-1.jpg', 'foto-5.jpg', 'foto-3.jpg', 'foto-4.jpg'],

  // ── Escena 3: El aterrizaje y los 4 corazones ───────────────────────────
  celebration: {
    title: `¡Feliz cumple, ${RECIPIENT_NAME}!`,
    subtitle: 'Tocá cada corazón para escucharnos',
    listenHint: 'Escuchar',
    playingHint: 'Sonando',
    playedLabel: 'Escuchado',
    galleryTitle: 'Las fotos del viaje',
    galleryHint: 'Deslizá para verlas con calma',
    flipHint: 'Tocá una foto para darla vuelta',
    flipAriaFront: 'Dar vuelta la foto', // aria-label: "Dar vuelta la foto: Aquel verano juntos"
    flipAriaBack: 'Volver al frente de la foto',
    photoLab: 'Laboratorio fotográfico · Revelado con cariño', // marca de agua del dorso
    replayLabel: 'Volver a ver el viaje',
    signature: `Con todo nuestro amor, ${SENDERS}`,
    heartsAria: `Mensajes de voz para ${RECIPIENT_NAME}`,
    // Mensajes para el lector de pantalla (aria-live)
    announcePlaying: 'Reproduciendo',
    announcePaused: 'Mensaje pausado',
    announceEnded: 'Mensaje terminado',
    announceError: 'No se pudo reproducir este mensaje',
  },

  // ── Escena 3: sello de distancia y hora en vivo (entre corazones y galería) ──
  // km: texto tal cual se muestra. Nota: la distancia ortodrómica (círculo máximo)
  // Valencia–Mendoza es ≈ 10.690 km; se dejó 10.270 km a pedido. Cambiala acá si querés.
  // timeZone: identificadores IANA. Si el navegador no los soporta, se ocultan las horas
  // y quedan la distancia y la frase.
  distance: {
    km: '10.270 km',
    kicker: 'Correo aéreo · Distancia',
    phrase: 'A 10.270 km, pero siempre cerquita tuyo',
    nowLabel: 'Ahora mismo',
    dayLabel: 'de día',
    nightLabel: 'de noche',
    ariaLabel: 'Distancia y hora actual en Valencia y Mendoza',
    cities: [
      { id: 'valencia', name: 'Valencia', country: 'España', timeZone: 'Europe/Madrid' },
      { id: 'mendoza', name: 'Mendoza', country: 'Argentina', timeZone: 'America/Argentina/Mendoza' },
    ],
  },

  // theme: 'amber' (nieto) | 'terracotta' (pareja)
  hearts: [
    {
      id: 'nieto-1',
      sender: GRANDSON_NAME,
      label: 'Directo del corazón de Noha',
      audioSrc: './assets/audio/nieto-1.mp3',
      theme: 'amber',
    },
    {
      id: 'nieto-2',
      sender: GRANDSON_NAME,
      label: 'Amor de tu nieto',
      audioSrc: './assets/audio/nieto-2.mp3',
      theme: 'amber',
    },
    {
      id: 'pareja-1',
      sender: PARTNER_NAME,
      label: 'Directo del corazón de Gonza',
      audioSrc: './assets/audio/pareja-1.mp3',
      theme: 'terracotta',
    },
    {
      id: 'pareja-2',
      sender: PARTNER_NAME,
      label: 'Unas palabras de amor de tu hijo',
      audioSrc: './assets/audio/pareja-2.mp3',
      theme: 'terracotta',
    },
  ],

  // ── Escena 3: las 3 cartitas (debajo de la galería) ─────────────────────
  // Textos provisionales: reemplazá title/body/signature por las cartas reales.
  // body: array de párrafos (cada string es un párrafo).
  lettersIntro: 'P.D. Guardamos 3 cartitas para vos',
  lettersUi: {
    sectionAria: `Cartitas para ${RECIPIENT_NAME}`,
    openPrefix: 'Abrir la carta de', // aria-label: "Abrir la carta de Noha"
    readSuffix: 'ya leída',
    fromLabel: 'Carta de', // encabezado pequeño del papel: "Carta de Noha"
    closeLabel: 'Cerrar',
    closeAria: 'Cerrar la carta',
  },
  // ── Escena 3: la vela de cumpleaños (el final de la postal) ────────────
  finale: {
    buttonLabel: 'Terminar este viaje',
    kicker: 'Antes de despedirnos',
    prompt: 'Antes de irte, pedí un deseo y tocá la llama para apagarla',
    tapHint: 'Tocá la llama',
    promptSignature: `Con todo nuestro amor · ${SENDERS}`,
    flameAria: 'Apagar la vela',
    wishKicker: 'Deseo pedido',
    wishMessage: `¡Deseo pedido! Feliz cumple, ${RECIPIENT_NAME}. Te queremos muchísimo.`,
    signature: SENDERS,
    backLabel: 'Volver a la postal',
    replayLabel: 'Volver a ver el viaje',
    closeAria: 'Cerrar',
    dialogAria: 'La vela de cumpleaños',
  },

  letters: [
    {
      id: 'carta-noha',
      from: GRANDSON_NAME,
      title: 'Querida abuela',
      body: [
        'Hola, abuela. ¡Feliz cumpleaños!',
        'Espero que la pases bien. Te amo y te extraño mucho, y quiero que sepas que cuando yo la estaba pasando mal, justo llegaste vos. Desde que llegaste, me cambió totalmente la vida. Aunque me haya venido para España, eso no significa que no te quiera. Siempre te he querido y te he amado mucho. Y que sepas que, si alguna vez necesitás algo, me podés decir a mí. Y que sepas que te amo y te extraño, y siempre vas a estar bienvenida en España.',
      ],
      signature: `Te amo, ${GRANDSON_NAME}`,
    },
    {
      id: 'carta-gonza',
      from: PARTNER_NAME,
      title: `Para vos, ma`,
      body: [
        '¡Feliz cumpleaños, mami!',
        'Disfrutá mucho en tu día. Sabés que, a pesar de la distancia, estoy/estamos para toda la vida en lo que necesites. Ojalá pudiera estar ahora con vos para abrazarte y poder compartir, pero ya habrá otros momentos. Te quiero y te amo muchísimo. Gracias por ser la mejor compañera/amiga/madre de todas.',
      ],
      signature: `Con mucho amor, ${PARTNER_NAME}`,
    },
    {
      id: 'carta-lucho',
      from: THIRD_SENDER_NAME,
      title: `¡Feliz cumple, ${RECIPIENT_NAME}!`,
      body: [
        'Te deseo que tengas un hermoso día, y que esta nueva etapa sea hermosa y llena de cosas lindas para vos.',
        'No alcanzan las palabras para expresarme, pero gracias por ser la gran persona que sos y por haber llegado a nuestras vidas. Te merecés todo lo mejor.',
        'Espero que te guste este pequeño regalito, y deseo que se cumplan todos tus deseos.',
      ],
      signature: `Con cariño, ${THIRD_SENDER_NAME}`,
    },
  ],
};
