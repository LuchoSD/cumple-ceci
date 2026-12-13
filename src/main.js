/**
 * main.js — Orquestador de escenas.
 * Escena 1 (invitación) → Escena 2 (vuelo, timeline GSAP) → Escena 3 (corazones).
 * Todo el contenido viene de src/data/content.js.
 */
import './style.css';
import { gsap } from 'gsap';
import confetti from 'canvas-confetti';
import { createElement, MailOpen, FastForward, RotateCcw, Play, Headphones, Rotate3d, Sun, Moon } from 'lucide';

import { content, FLIGHT_DURATION, FLIGHT_DURATION_REDUCED, CONFETTI_COLORS } from './data/content.js';
import { createMapSvg } from './components/mapSvg.js';
import { stampSvg, heartRingSvg, equalizerSvg, playedBadgeSvg, sparkleSvg, envelopeSvg, candleIconSvg } from './components/postalSvgs.js';
import { preloadImages, waitForPreload } from './modules/preloader.js';
import { registerHearts, toggle, stop, unlock } from './modules/audio.js';
import { createFlight } from './modules/flight.js';
import { initLetters } from './modules/letters.js';
import { initFinale } from './modules/finale.js';
import { initClock } from './modules/clock.js';
import { initGalleryFlip } from './modules/gallery.js';
import sfx from './modules/sfx.js';

const { intro, flight: flightText, memories, flightOrder, celebration, hearts, letters, lettersIntro, lettersUi, distance, finale } = content;

// Fotos del vuelo: subconjunto ordenado de memories (flightOrder = nombres de archivo, 'foto-7.jpg').
// Sin flightOrder válido, vuelan todas. La inclinación alterna de signo en el orden del vuelo.
const fileName = (src) => String(src).split('/').pop();
const flightMemories = (() => {
  const picked = (Array.isArray(flightOrder) ? flightOrder : [])
    .map((name) => memories.find((m) => fileName(m.src) === fileName(name)))
    .filter(Boolean);
  return (picked.length ? picked : memories).map((m, i) => {
    const r = Math.abs(Number(m.rotation) || 0);
    return { ...m, rotation: i % 2 ? r : -r };
  });
})();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Utilidades ───────────────────────────────────────────────────────────────
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const icon = (node, size = 20, cls = '') =>
  createElement(node, { width: size, height: size, 'stroke-width': 2, class: cls, 'aria-hidden': 'true' }).outerHTML;

// Posiciones de las Polaroid sobre el escenario (alternan para esquivar la ruta)
const POLAROID_SLOTS = [
  { left: '52%', top: '57%' },
  { left: '4%', top: '6%' },
];
// Polaroids apaisadas en el vuelo: más anchas, así que se corren a la izquierda.
const POLAROID_SLOTS_WIDE = [
  { left: '36%', top: '59%' },
  { left: '4%', top: '6%' },
];

/** Proporción de la foto según memories[].aspect ('16/9', '4/3', '1.5'...). Por defecto 1 (cuadrada). */
function photoRatio(m) {
  const [w, h = 1] = String(m.aspect || '1').split(/[/:]/).map(Number);
  const r = w / h;
  return Number.isFinite(r) && r > 0.4 && r < 3 ? r : 1;
}
const isWide = (m) => photoRatio(m) > 1.15;

/** <img> de la Polaroid: respeta la proporción real (sin recortar caras) y el encuadre opcional. */
function photoImg(m, alt) {
  const r = photoRatio(m);
  const pos = m.objectPosition ? `;object-position:${esc(m.objectPosition)}` : '';
  return `<img src="${esc(m.src)}" alt="${esc(alt)}" width="900" height="${Math.round(900 / r)}" decoding="async" draggable="false"
       class="block w-full object-cover bg-land" style="aspect-ratio:${r.toFixed(4)}${pos}" />`;
}

// ── Plantillas ───────────────────────────────────────────────────────────────
function introTemplate() {
  return `
<section id="scene-intro" class="scene flex flex-col justify-center" aria-labelledby="intro-title">
  <div class="envelope intro-item">
    <div class="relative rounded-[16px] bg-white px-6 pt-6 pb-7">
      <div class="flex items-start justify-between gap-2">
        <div class="pt-1 min-w-0">
          <p class="text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta">${esc(intro.kicker)}</p>
          <dl class="mt-6 space-y-3">
            <div>
              <dt class="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">${esc(intro.toLabel)}</dt>
              <dd class="address-line font-display italic text-[1.9rem] leading-tight text-ink">${esc(intro.to)}</dd>
            </div>
            <div>
              <dt class="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">${esc(intro.fromLabel)}</dt>
              <dd class="address-line font-display italic text-[1.02rem] leading-snug text-ink">${esc(intro.from)}</dd>
            </div>
          </dl>
        </div>
        <div class="stamp w-[124px] shrink-0 -mr-4 -mt-3 rotate-[4deg]">${stampSvg(intro.stamp)}</div>
      </div>

      <h1 id="intro-title" class="mt-8 font-display font-bold text-[2.35rem] leading-[1.04] tracking-[-0.01em] text-ink">${esc(intro.title)}</h1>
      <p class="mt-4 text-[1.02rem] leading-relaxed text-ink-soft">${esc(intro.subtitle)}</p>

      <button id="open-btn" type="button" class="btn-primary mt-8">
        <span class="btn-label inline-flex items-center gap-2.5">${icon(MailOpen, 20)}<span>${esc(intro.buttonLabel)}</span></span>
      </button>
    </div>
  </div>
</section>`;
}

const slot = (m, i) => (isWide(m) ? POLAROID_SLOTS_WIDE : POLAROID_SLOTS)[i % 2];

function polaroidTemplate(m, i, cls = '') {
  return `
<figure class="polaroid ${cls} ${isWide(m) ? 'polaroid--wide' : ''}" ${cls.includes('stage-polaroid') ? `style="left:${slot(m, i).left};top:${slot(m, i).top}"` : `style="transform:rotate(${Number(m.rotation) || 0}deg)"`}>
  <span class="washi ${i % 2 ? 'washi--sky' : ''}" aria-hidden="true"></span>
  ${photoImg(m, m.caption)}
  <figcaption class="polaroid-caption">${esc(m.caption)}</figcaption>
</figure>`;
}

function flightTemplate() {
  return `
<section id="scene-flight" class="scene flex flex-col justify-center" hidden aria-labelledby="flight-title">
  <header class="flex items-center justify-between gap-3">
    <div class="min-w-0">
      <p class="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta">
        <span class="live-dot" aria-hidden="true"></span>${esc(flightText.kicker)}
      </p>
      <h2 id="flight-title" class="mt-1 font-display font-bold text-[1.6rem] leading-tight text-ink">${esc(flightText.title)}</h2>
    </div>
    <button id="skip-btn" type="button" class="btn-ghost shrink-0">
      <span>${esc(flightText.skipLabel)}</span>${icon(FastForward, 16)}
    </button>
  </header>

  <div class="stage relative mx-auto mt-4">
    ${createMapSvg(flightText)}
    <div class="absolute inset-0 pointer-events-none">
      ${flightMemories.map((m, i) => polaroidTemplate(m, i, 'stage-polaroid')).join('')}
    </div>
  </div>

  <p class="mt-4 text-center font-display italic text-[0.98rem] text-ink-soft">${esc(flightText.flyingStatus)}</p>
</section>`;
}

function heartCardTemplate(h) {
  return `
<button type="button" class="heart-card" data-heart-id="${esc(h.id)}" data-theme="${h.theme === 'amber' ? 'amber' : 'terracotta'}"
        data-state="idle" aria-pressed="false" aria-label="Escuchar mensaje: ${esc(h.label)}, de ${esc(h.sender)}">
  <span class="played-badge" title="${esc(celebration.playedLabel)}">${playedBadgeSvg()}</span>
  <span class="heart-visual">${heartRingSvg()}</span>
  <span class="heart-status" aria-hidden="true">
    <span class="status-idle">${icon(Play, 12, 'fill-current')}${esc(celebration.listenHint)}</span>
    <span class="status-playing">${equalizerSvg()}${esc(celebration.playingHint)}</span>
  </span>
  <span class="mt-2 font-display font-medium text-[1.08rem] leading-[1.15] text-ink">${esc(h.label)}</span>
  <span class="mt-1 text-[0.82rem] font-semibold text-ink-soft">${esc(h.sender)}</span>
</button>`;
}

// Marca de agua del dorso ("laboratorio fotográfico"), como fondo SVG: sin nodos hijos
// transformados dentro de la cara (en Safari podrían ignorar backface-visibility).
const photoLabBg = (label) => {
  const t = esc(String(label || '').toUpperCase());
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='120'><g transform='rotate(-24 130 60)' font-family='Helvetica,Arial,sans-serif' font-size='8.5' font-weight='700' letter-spacing='2.2' fill='#8BB8E8' fill-opacity='.14'><text x='-60' y='30'>${t}</text><text x='0' y='72'>${t}</text><text x='-90' y='114'>${t}</text></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
};
const PHOTO_LAB_BG = photoLabBg(celebration.photoLab);

function flipCardTemplate(m, i) {
  const n = String(i + 1).padStart(2, '0');
  const total = String(memories.length).padStart(2, '0');
  return `
<div class="flip-card ${isWide(m) ? 'flip-card--wide' : ''}" style="--tilt:${Number(m.rotation) || 0}deg">
  <button type="button" class="flip-btn" data-flip-index="${i}" aria-pressed="false"
          aria-label="${esc(celebration.flipAriaFront)}: ${esc(m.caption)}">
    <span class="flip-inner">
      <span class="flip-face flip-front polaroid">
        <span class="washi ${i % 2 ? 'washi--sky' : ''}" aria-hidden="true"></span>
        ${photoImg(m, '')}
        <span class="polaroid-caption">${esc(m.caption)}</span>
        <span class="flip-corner" aria-hidden="true">${icon(Rotate3d, 14)}</span>
      </span>
      <span class="flip-face flip-back" aria-hidden="true" style="--lab:${PHOTO_LAB_BG.replace(/"/g, '&quot;')}">
        <span class="back-meta"><span>N.º ${n}/${total}</span><span class="back-mark"></span></span>
        <span class="back-date">${esc(m.date || '')}</span>
        <svg class="back-pencil" viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden="true">
          <path d="M2 5 C 18 3 30 6.2 46 4.4 S 78 2.8 92 4.6 S 110 5.4 118 3.6" fill="none" stroke="#8C7F77" stroke-width="1.3" stroke-linecap="round" stroke-opacity=".7"/>
        </svg>
        <span class="back-note ${String(m.backNote || '').length > 120 ? 'back-note--long' : ''}">${esc(m.backNote || '')}</span>
        <svg class="back-heart" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 19.5c-.9-.6-7.5-4.6-7.5-9.6 0-2.4 1.8-4.2 4-4.2 1.5 0 2.7.8 3.4 1.9.7-1.1 1.9-1.9 3.4-1.9 2.2 0 4 1.8 4 4.2 0 5-6.4 9-7.3 9.6Z" fill="none" stroke="#D95D4E" stroke-width="1.4" stroke-linejoin="round" stroke-opacity=".75"/>
        </svg>
      </span>
    </span>
  </button>
</div>`;
}

function distanceTemplate() {
  if (!distance) return '';
  const [a, b] = distance.cities || [];
  const city = (c, side) => `
      <div class="dist-clock dist-clock--${side}" data-clock-city="${esc(c.id)}" data-daypart="day">
        <span class="dist-clock-row">
          <span class="dist-dayicon dist-dayicon--sun">${icon(Sun, 15)}</span>
          <span class="dist-dayicon dist-dayicon--moon">${icon(Moon, 14)}</span>
          <span class="dist-time">--:--</span>
        </span>
        <span class="dist-clock-sub"><span class="dist-daypart-label">${esc(distance.dayLabel)}</span> · ${esc(c.country || c.name)}</span>
      </div>`;
  return `
  <section class="hearts-rest mt-10" aria-label="${esc(distance.ariaLabel)}">
    <div class="dist-stamp">
      <div class="dist-inner">
        <p class="dist-kicker">${esc(distance.kicker)}</p>
        <p class="dist-km">${esc(distance.km)}</p>
        <div class="dist-route">
          <span class="dist-city">${esc(a?.name)}</span>
          <svg class="dist-arc" viewBox="0 0 120 22" preserveAspectRatio="none" aria-hidden="true">
            <path d="M3 18 Q 60 -4 117 18" fill="none" stroke="#D95D4E" stroke-width="1.4" stroke-dasharray="3 3.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
            <circle cx="3" cy="18" r="2.6" fill="#E09F3E"/><circle cx="117" cy="18" r="2.6" fill="#D95D4E"/>
          </svg>
          <span class="dist-city">${esc(b?.name)}</span>
        </div>
        <div class="dist-times" hidden>
          ${a ? city(a, 'a') : ''}
          <span class="dist-now">${esc(distance.nowLabel)}</span>
          ${b ? city(b, 'b') : ''}
        </div>
        <p class="dist-phrase">${esc(distance.phrase)}</p>
      </div>
      <svg class="dist-postmark" viewBox="0 0 70 70" aria-hidden="true">
        <g fill="none" stroke="#2C2523" stroke-opacity=".28" stroke-width="1.1">
          <circle cx="35" cy="35" r="24"/><circle cx="35" cy="35" r="17" stroke-dasharray="2 2.6"/>
        </g>
        <path d="M27 36.5 L41.5 31 L43.5 33 L35 37.5 L37 43 L35.4 43.6 L32.2 38.8 L28.6 39.6 Z" fill="#2C2523" fill-opacity=".3"/>
      </svg>
    </div>
  </section>`;
}

const ENVELOPE_TILTS = [-3, 2, -1.5];

function envelopeTemplate(l, i) {
  return `
<button type="button" class="envelope-btn" data-letter-id="${esc(l.id)}" data-read="false"
        aria-haspopup="dialog" aria-label="${esc(lettersUi.openPrefix)} ${esc(l.from)}">
  <span class="envelope-art" style="--tilt:${ENVELOPE_TILTS[i % ENVELOPE_TILTS.length]}deg">${envelopeSvg(esc(l.id))}</span>
  <span class="envelope-check" aria-hidden="true">${playedBadgeSvg()}</span>
  <span class="envelope-name">${esc(l.from)}</span>
</button>`;
}

function lettersTemplate() {
  if (!letters?.length) return '';
  return `
  <section class="hearts-rest letters mt-2" aria-labelledby="letters-title">
    <p id="letters-title" class="letters-pd">${esc(lettersIntro)}</p>
    <div id="letters-list" class="mt-4 grid grid-cols-3 gap-3" role="group" aria-label="${esc(lettersUi.sectionAria)}">
      ${letters.map(envelopeTemplate).join('')}
    </div>
  </section>`;
}

function heartsTemplate() {
  return `
<section id="scene-hearts" class="scene flex flex-col" hidden aria-labelledby="hearts-title">
  <header class="hearts-head relative text-center pt-3">
    ${sparkleSvg('deco-sparkle deco-sparkle--a')}
    ${sparkleSvg('deco-sparkle deco-sparkle--b')}
    <h2 id="hearts-title" class="font-display font-bold text-[2.5rem] leading-[1.02] tracking-[-0.01em] text-ink">${esc(celebration.title)}</h2>
    <p class="mt-3 inline-flex items-center justify-center gap-2 text-[1rem] font-semibold text-ink-soft">
      ${icon(Headphones, 18, 'text-terracotta')}${esc(celebration.subtitle)}
    </p>
  </header>

  <div id="hearts-grid" class="mt-7 grid grid-cols-2 gap-3.5" role="group" aria-label="${esc(celebration.heartsAria)}">
    ${hearts.map(heartCardTemplate).join('')}
  </div>

  ${distanceTemplate()}

  <section class="hearts-rest mt-10" aria-labelledby="gallery-title">
    <div>
      <h3 id="gallery-title" class="font-display font-bold text-[1.3rem] leading-tight text-ink">${esc(celebration.galleryTitle)}</h3>
      <p class="mt-1 text-[0.85rem] text-ink-soft">${esc(celebration.galleryHint)}</p>
    </div>
    <div class="gallery" tabindex="0" role="group" aria-label="${esc(celebration.galleryTitle)}">
      ${memories.map(flipCardTemplate).join('')}
    </div>
    <p class="flip-hint">${icon(Rotate3d, 15)}<span>${esc(celebration.flipHint)}</span></p>
  </section>

  ${lettersTemplate()}

  <footer class="hearts-rest mt-8 pb-2 text-center">
    <p class="font-display italic text-[1rem] text-ink-soft">${esc(celebration.signature)}</p>
    ${
      finale
        ? `<button id="finale-btn" type="button" class="btn-primary finale-btn mt-6" aria-haspopup="dialog">
      <span class="inline-flex items-center gap-2.5">${candleIconSvg(22)}<span>${esc(finale.buttonLabel)}</span></span>
    </button>`
        : ''
    }
    <button id="replay-btn" type="button" class="btn-ghost mt-3 mx-auto">
      ${icon(RotateCcw, 16)}<span>${esc(celebration.replayLabel)}</span>
    </button>
  </footer>
</section>`;
}

// ── Montaje ──────────────────────────────────────────────────────────────────
const app = document.querySelector('#app');
app.innerHTML = `
<main class="postal paper">
  ${introTemplate()}
  ${flightTemplate()}
  ${heartsTemplate()}
  <p id="live" class="sr-only" aria-live="polite" aria-atomic="true"></p>
</main>`;

const scenes = {
  intro: document.querySelector('#scene-intro'),
  flight: document.querySelector('#scene-flight'),
  hearts: document.querySelector('#scene-hearts'),
};
const openBtn = document.querySelector('#open-btn');
const skipBtn = document.querySelector('#skip-btn');
const replayBtn = document.querySelector('#replay-btn');
const grid = document.querySelector('#hearts-grid');
const lettersList = document.querySelector('#letters-list');
const finaleBtn = document.querySelector('#finale-btn');
const postalRoot = document.querySelector('main.postal');

// Precarga silenciosa desde el primer segundo
// (primero las del vuelo, que son las que no pueden parpadear; luego el resto de la galería)
const preload = preloadImages(flightMemories.map((m) => m.src));
preload.then(() => preloadImages(memories.map((m) => m.src)));

sfx.configure(content.sfx);
registerHearts(hearts, grid, document.querySelector('#live'), celebration);

// Cartitas: un único modal y listeners delegados, creados una sola vez.
const lettersUiCtl = lettersList
  ? initLetters({ list: lettersList, letters, ui: lettersUi, inertRoot: postalRoot, reduced: reducedMotion })
  : null;

// Galería: Polaroids con dorso (giro 3D al tocar).
const galleryFlip = initGalleryFlip({
  gallery: scenes.hearts.querySelector('.gallery'),
  memories,
  ui: celebration,
  reduced: reducedMotion,
});

// Sello de distancia: hora en vivo de ambas ciudades (un único temporizador).
const distRoot = scenes.hearts.querySelector('.dist-stamp');
const clock = distRoot ? initClock({ root: distRoot, cities: distance.cities, labels: distance }) : null;

// Vela final: un único modal, creado una vez.
const finaleCtl = finale
  ? initFinale({ text: finale, colors: CONFETTI_COLORS, inertRoot: postalRoot, reduced: reducedMotion, onReplay: () => replayJourney() })
  : null;

function showScene(name) {
  Object.entries(scenes).forEach(([key, el]) => {
    el.hidden = key !== name;
  });
  window.scrollTo(0, 0);
}

function fireConfetti() {
  const base = {
    colors: CONFETTI_COLORS,
    disableForReducedMotion: true,
    ticks: 220,
    gravity: 0.85,
    scalar: 0.82,
    zIndex: 60,
  };
  confetti({ ...base, particleCount: 70, spread: 75, startVelocity: 36, origin: { x: 0.5, y: 0.3 } });
  setTimeout(() => {
    confetti({ ...base, particleCount: 26, angle: 60, spread: 55, startVelocity: 40, origin: { x: 0, y: 0.55 } });
    confetti({ ...base, particleCount: 26, angle: 120, spread: 55, startVelocity: 40, origin: { x: 1, y: 0.55 } });
  }, 180);
}

let flight = null;
function getFlight() {
  if (flight) return flight;
  flight = createFlight({
    svg: scenes.flight.querySelector('.map-svg'),
    polaroids: [...scenes.flight.querySelectorAll('.stage-polaroid')],
    rotations: flightMemories.map((m) => m.rotation),
    flightScene: scenes.flight,
    heartsHead: scenes.hearts.querySelector('.hearts-head'),
    heartCards: [...grid.querySelectorAll('.heart-card')],
    heartsRest: [...scenes.hearts.querySelectorAll('.hearts-rest')],
    envelopes: lettersList ? [...lettersList.querySelectorAll('.envelope-btn')] : [],
    duration: reducedMotion ? Math.min(FLIGHT_DURATION, FLIGHT_DURATION_REDUCED) : FLIGHT_DURATION,
    reduced: reducedMotion,
    onReveal: () => {
      showScene('hearts');
      fireConfetti();
      clock?.refresh();
      galleryFlip.armHint();
    },
  });
  return flight;
}

// ── Escena 1 → 2 ────────────────────────────────────────────────────────────
let opening = false;
openBtn.addEventListener('click', () => {
  if (opening) return;
  opening = true;

  // Gesto del usuario: desbloquear audio y Web Audio ANTES de cualquier await.
  unlock();
  sfx.init();

  openBtn.disabled = true;
  openBtn.setAttribute('aria-busy', 'true');
  openBtn.querySelector('.btn-label span').textContent = intro.loadingLabel;

  waitForPreload(preload, 1500).then(() => {
    gsap.to(scenes.intro, {
      autoAlpha: 0,
      y: reducedMotion ? 0 : -14,
      duration: 0.45,
      ease: 'power2.in',
      onComplete: () => {
        showScene('flight');
        getFlight().play();
      },
    });
  });
});

skipBtn.addEventListener('click', () => flight?.skip());

// ── Escena 3 ────────────────────────────────────────────────────────────────
grid.addEventListener('click', (e) => {
  const card = e.target.closest('[data-heart-id]');
  if (card) toggle(card.dataset.heartId);
});

function replayJourney() {
  lettersUiCtl?.close(true); // si hubiera una carta abierta, se cierra sin animación
  finaleCtl?.close(true); // ídem con la vela
  galleryFlip.reset(); // todas las fotos vuelven al frente
  stop();
  showScene('flight');
  getFlight().restart();
}
replayBtn.addEventListener('click', replayJourney);
finaleBtn?.addEventListener('click', () => finaleCtl?.open(finaleBtn));

// Entrada suave de la postal
if (!reducedMotion) {
  gsap.from('.intro-item', { autoAlpha: 0, y: 18, duration: 0.8, ease: 'power3.out', delay: 0.1 });
}
