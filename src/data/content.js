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

/** Cómo llamamos a la homenajeada en los textos. */
export const RECIPIENT_NAME = 'Abu';
/** Nombres de quienes mandan los audios. */
export const GRANDSON_NAME = 'Noha';
export const PARTNER_NAME = 'Gonzalo';

/** Duración del vuelo en segundos (Escena 2). */
export const FLIGHT_DURATION = 10;

/** Duración del vuelo si el sistema pide "reducir movimiento". */
export const FLIGHT_DURATION_REDUCED = 4;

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
    from: `España · ${GRANDSON_NAME} y ${PARTNER_NAME}`,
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
    originCity: 'Madrid',
    destination: 'Argentina',
    destinationCity: 'Buenos Aires',
    skipLabel: 'Saltar viaje',
    flyingStatus: 'Cruzando el océano con un montón de recuerdos',
  },

  // Fotos del vuelo y de la galería. rotation en grados (inclinación alterna).
  memories: [
    { src: './assets/img/placeholder-1.svg', caption: 'Aquel verano juntos', rotation: -2 }, // final: './assets/img/foto-1.jpg'
    { src: './assets/img/placeholder-2.svg', caption: 'Tu risa de siempre', rotation: 2 }, // final: './assets/img/foto-2.jpg'
    { src: './assets/img/placeholder-3.svg', caption: 'Mates y charlas largas', rotation: -1.5 }, // final: './assets/img/foto-3.jpg'
    { src: './assets/img/placeholder-4.svg', caption: 'La familia entera', rotation: 1.5 }, // final: './assets/img/foto-4.jpg'
    { src: './assets/img/placeholder-5.svg', caption: 'Hasta el próximo abrazo', rotation: -2 }, // final: './assets/img/foto-5.jpg'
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
    replayLabel: 'Volver a ver el viaje',
    signature: `Con todo nuestro amor, ${GRANDSON_NAME} y ${PARTNER_NAME}`,
    // Mensajes para el lector de pantalla (aria-live)
    announcePlaying: 'Reproduciendo',
    announcePaused: 'Mensaje pausado',
    announceEnded: 'Mensaje terminado',
    announceError: 'No se pudo reproducir este mensaje',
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
};
