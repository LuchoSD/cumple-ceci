/**
 * content.js — ÚNICA fuente de verdad de la postal.
 *
 * Todo lo editable (textos, fotos, audios, tiempos y volumen) vive aquí.
 * Reglas:
 *  - Rutas SIEMPRE relativas: './assets/...' (nunca '/assets/...'), requisito de GitHub Pages.
 *  - Las fotos/audios reales van en public/assets/img y public/assets/audio.
 *  - Mientras no existan, se usan los placeholders actuales (comentada al lado la ruta final).
 *  - memories admite entre 4 y 6 fotos: el vuelo reparte las apariciones solo.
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
    from: `En España · ${SENDERS}`,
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

  // Fotos del vuelo y de la galería (6). rotation en grados (inclinación alterna).
  // caption: corto (máx. ~18 caracteres) para que entre en la Polaroid del vuelo sin cortarse.
  // date + backNote: el "dorso" de la foto en la galería de la Escena 3 (se ve al tocarla).
  //   backNote: 1–2 líneas cortas (~90 caracteres) para que entren en el dorso sin cortarse.
  memories: [
    {
      src: './assets/img/placeholder-1.svg', // final: './assets/img/foto-1.jpg'
      caption: 'Aquel verano juntos',
      rotation: -2,
      date: 'Verano 2024',
      backNote: 'Ese día no paramos de reírnos. Todavía tengo arena en las zapatillas.',
    },
    {
      src: './assets/img/placeholder-2.svg', // final: './assets/img/foto-2.jpg'
      caption: 'Tu risa de siempre',
      rotation: 2,
      date: 'Otoño 2023',
      backNote: 'Con esa risa se te ilumina la cara entera. No la cambies nunca.',
    },
    {
      src: './assets/img/placeholder-3.svg', // final: './assets/img/foto-3.jpg'
      caption: 'Mates y charlas',
      rotation: -1.5,
      date: 'Invierno 2023',
      backNote: 'El mate se enfrió tres veces y la charla seguía. Así son las buenas tardes.',
    },
    {
      src: './assets/img/placeholder-4.svg', // final: './assets/img/foto-4.jpg'
      caption: 'La familia entera',
      rotation: 1.5,
      date: 'Navidad 2023',
      backNote: 'Costó un montón que saliéramos todos mirando. Valió la pena.',
    },
    {
      src: './assets/img/placeholder-5.svg', // final: './assets/img/foto-5.jpg'
      caption: 'Domingos en casa',
      rotation: -2,
      date: 'Primavera 2024',
      backNote: 'Olor a asado, sobremesa larga y nadie con ganas de irse.',
    },
    {
      src: './assets/img/placeholder-6.svg', // final: './assets/img/foto-6.jpg'
      caption: 'Hasta muy pronto',
      rotation: 2,
      date: 'Diciembre 2024',
      backNote: 'La despedida en el aeropuerto. Ya falta menos para el próximo abrazo.',
    },
  ],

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
      label: 'Te extraño, Abu',
      audioSrc: './assets/audio/placeholder-nieto-1.wav', // final: './assets/audio/nieto-1.mp3'
      theme: 'amber',
    },
    {
      id: 'nieto-2',
      sender: GRANDSON_NAME,
      label: '¡Feliz cumple, Abu!',
      audioSrc: './assets/audio/placeholder-nieto-2.wav', // final: './assets/audio/nieto-2.mp3'
      theme: 'amber',
    },
    {
      id: 'pareja-1',
      sender: PARTNER_NAME,
      label: 'Un abrazo enorme',
      audioSrc: './assets/audio/placeholder-pareja-1.wav', // final: './assets/audio/pareja-1.mp3'
      theme: 'terracotta',
    },
    {
      id: 'pareja-2',
      sender: PARTNER_NAME,
      label: 'Te esperamos por acá',
      audioSrc: './assets/audio/placeholder-pareja-2.wav', // final: './assets/audio/pareja-2.mp3'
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
      title: 'Querida Abu',
      body: [
        'Te escribo desde acá, del otro lado del mar, para decirte que te extraño un montón y que cada vez que veo una foto tuya me acuerdo de tus abrazos.',
        'Prometo contarte todo cuando nos veamos: lo que aprendí, lo que juego y todo lo que te guardé para mostrarte.',
        '¡Que tengas el cumple más lindo del mundo!',
      ],
      signature: `Te quiere, ${GRANDSON_NAME}`,
    },
    {
      id: 'carta-gonza',
      from: PARTNER_NAME,
      title: `Para vos, ${RECIPIENT_NAME}`,
      body: [
        'Un año más y la distancia sigue sin poder con el cariño. Gracias por estar siempre, aunque sea del otro lado de la pantalla.',
        'Ojalá este día venga lleno de mate, risas y gente linda alrededor. Acá te estamos pensando y brindando por vos.',
      ],
      signature: `Un abrazo enorme, ${PARTNER_NAME}`,
    },
    {
      id: 'carta-lucho',
      from: THIRD_SENDER_NAME,
      title: `¡Feliz cumple, ${RECIPIENT_NAME}!`,
      body: [
        'No quería quedarme sin escribirte unas líneas. Sos de esas personas que hacen que todo se sienta más cerca, aunque haya un océano en el medio.',
        'Te mando un abrazo bien apretado y las ganas de festejarlo juntos muy pronto.',
        'Que se cumplan todos tus deseos.',
      ],
      signature: `Con cariño, ${THIRD_SENDER_NAME}`,
    },
  ],
};
