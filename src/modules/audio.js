/**
 * audio.js — Gestor singleton de los mensajes de voz.
 *
 * - UNA sola instancia de HTMLAudioElement: nunca suenan dos audios a la vez.
 * - toggle(id): mismo corazón → pausa y resetea; otro → corta el anterior y reproduce el nuevo.
 * - timeupdate → stroke-dashoffset del anillo de progreso.
 * - ended → data-played="true" en la tarjeta y reset del estado activo.
 * - unlock(): se llama de forma SÍNCRONA dentro del click de "Abrir regalo"
 *   (iOS/Safari/WhatsApp solo permiten audio iniciado por un gesto).
 */

// 10 ms de silencio en WAV (8 kHz, 8 bits). Solo para desbloquear: no suena nada.
const SILENT_SRC =
  'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';

export const RING_RADIUS = 46;
export const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

let audio = null;
let currentId = null;
let unlocking = false;
let unlocked = false;
let playToken = 0; // invalida promesas de play() antiguas (taps rápidos)
const cards = new Map(); // id -> { el, src, ring, item }
let liveEl = null;
let texts = {};

function getAudio() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = 'none';
  audio.playsInline = true;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');

  audio.addEventListener('timeupdate', onTimeUpdate);
  audio.addEventListener('ended', onEnded);
  audio.addEventListener('error', onError);
  return audio;
}

function announce(msg) {
  if (!liveEl) return;
  liveEl.textContent = '';
  // pequeño respiro para que los lectores de pantalla detecten el cambio
  requestAnimationFrame(() => {
    if (liveEl) liveEl.textContent = msg;
  });
}

function setRing(card, progress) {
  if (!card?.ring) return;
  const p = Math.min(Math.max(progress, 0), 1);
  card.ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - p));
}

function setActive(id, active) {
  const card = cards.get(id);
  if (!card) return;
  card.el.dataset.state = active ? 'playing' : 'idle';
  card.el.setAttribute('aria-pressed', active ? 'true' : 'false');
  const { label, sender } = card.item;
  card.el.setAttribute(
    'aria-label',
    `${active ? 'Pausar' : 'Escuchar'} mensaje: ${label}, de ${sender}`
  );
  if (!active) setRing(card, 0);
}

function onTimeUpdate() {
  if (!currentId || unlocking) return;
  const d = audio.duration;
  if (!Number.isFinite(d) || d <= 0) return; // NaN/Infinity: no romper el anillo
  setRing(cards.get(currentId), audio.currentTime / d);
}

function onEnded() {
  if (!currentId || unlocking) return;
  const id = currentId;
  const card = cards.get(id);
  currentId = null;
  if (card) {
    setRing(card, 1);
    card.el.dataset.played = 'true';
  }
  setActive(id, false);
  announce(texts.announceEnded || '');
}

function onError() {
  if (!currentId || unlocking) return;
  const id = currentId;
  currentId = null;
  setActive(id, false);
  announce(texts.announceError || '');
}

/**
 * Registra las tarjetas de corazones.
 * @param {Array<{id:string,label:string,sender:string,audioSrc:string}>} items
 * @param {HTMLElement} root contenedor con los <button data-heart-id>
 * @param {HTMLElement} live región aria-live
 * @param {object} t textos (content.celebration)
 */
export function registerHearts(items, root, live, t = {}) {
  cards.clear();
  liveEl = live;
  texts = t;
  items.forEach((item) => {
    const el = root.querySelector(`[data-heart-id="${item.id}"]`);
    if (!el) return;
    const ring = el.querySelector('.ring-progress');
    if (ring) {
      ring.style.strokeDasharray = String(RING_CIRCUMFERENCE);
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    }
    cards.set(item.id, { el, src: item.audioSrc, ring, item });
  });
}

/** Desbloqueo para iOS: reproducir/pausar en silencio dentro del gesto. Sin await antes. */
export function unlock() {
  if (unlocked) return;
  unlocked = true;
  const a = getAudio();
  try {
    unlocking = true;
    a.muted = true;
    a.src = SILENT_SRC;
    const p = a.play();
    const done = () => {
      if (!unlocking) return; // ya se pidió un mensaje real: no tocar nada
      try {
        a.pause();
        a.currentTime = 0;
      } catch {
        /* noop */
      }
      a.muted = false;
      unlocking = false;
    };
    if (p && typeof p.then === 'function') p.then(done).catch(done);
    else done();
  } catch {
    a.muted = false;
    unlocking = false;
  }
}

/** Reproduce/pausa el corazón indicado. */
export function toggle(id) {
  const card = cards.get(id);
  if (!card) return;
  const a = getAudio();

  if (currentId === id) {
    stop();
    announce(texts.announcePaused || '');
    return;
  }

  if (currentId) {
    a.pause();
    setActive(currentId, false);
  }

  unlocking = false;
  const token = ++playToken;
  currentId = id;
  setActive(id, true);
  a.muted = false;
  a.src = card.src;

  let p;
  try {
    p = a.play();
  } catch {
    p = Promise.reject();
  }
  announce(`${texts.announcePlaying || ''}: ${card.item.label}`);
  if (p && typeof p.catch === 'function') {
    p.catch(() => {
      // AbortError al cambiar rápido de corazón: ignorar si la promesa ya no es la vigente
      if (token !== playToken || currentId !== id) return;
      currentId = null;
      setActive(id, false);
      announce(texts.announceError || '');
    });
  }
}

/** Detiene cualquier audio y resetea la UI activa. */
export function stop() {
  if (!audio) return;
  playToken++;
  const id = currentId;
  currentId = null;
  try {
    audio.pause();
    audio.currentTime = 0;
  } catch {
    /* noop */
  }
  if (id) setActive(id, false);
}

export function isPlaying() {
  return currentId !== null;
}

// Pausar al ocultar la pestaña / salir de WhatsApp
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
}
