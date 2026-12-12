/**
 * main.js — Orquestador de escenas.
 * Escena 1 (invitación) → Escena 2 (vuelo, timeline GSAP) → Escena 3 (corazones).
 * Todo el contenido viene de src/data/content.js.
 */
import './style.css';
import { gsap } from 'gsap';
import confetti from 'canvas-confetti';
import { createElement, MailOpen, FastForward, RotateCcw, Play, Headphones } from 'lucide';

import { content, FLIGHT_DURATION, FLIGHT_DURATION_REDUCED, CONFETTI_COLORS } from './data/content.js';
import { createMapSvg } from './components/mapSvg.js';
import { stampSvg, heartRingSvg, equalizerSvg, playedBadgeSvg, sparkleSvg, envelopeSvg } from './components/postalSvgs.js';
import { preloadImages, waitForPreload } from './modules/preloader.js';
import { registerHearts, toggle, stop, unlock } from './modules/audio.js';
import { createFlight } from './modules/flight.js';
import { initLetters } from './modules/letters.js';
import sfx from './modules/sfx.js';

const { intro, flight: flightText, memories, celebration, hearts, letters, lettersIntro, lettersUi } = content;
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

function polaroidTemplate(m, i, cls = '') {
  return `
<figure class="polaroid ${cls}" ${cls.includes('stage-polaroid') ? `style="left:${POLAROID_SLOTS[i % 2].left};top:${POLAROID_SLOTS[i % 2].top}"` : `style="transform:rotate(${Number(m.rotation) || 0}deg)"`}>
  <span class="washi ${i % 2 ? 'washi--sky' : ''}" aria-hidden="true"></span>
  <img src="${esc(m.src)}" alt="${esc(m.caption)}" width="900" height="900" decoding="async" draggable="false"
       class="block w-full aspect-square object-cover bg-land" />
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
      ${memories.map((m, i) => polaroidTemplate(m, i, 'stage-polaroid')).join('')}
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

  <section class="hearts-rest mt-10" aria-labelledby="gallery-title">
    <div>
      <h3 id="gallery-title" class="font-display font-bold text-[1.3rem] leading-tight text-ink">${esc(celebration.galleryTitle)}</h3>
      <p class="mt-1 text-[0.85rem] text-ink-soft">${esc(celebration.galleryHint)}</p>
    </div>
    <div class="gallery" tabindex="0" aria-label="${esc(celebration.galleryTitle)}">
      ${memories.map((m, i) => polaroidTemplate(m, i, 'gallery-polaroid')).join('')}
    </div>
  </section>

  ${lettersTemplate()}

  <footer class="hearts-rest mt-8 pb-2 text-center">
    <p class="font-display italic text-[1rem] text-ink-soft">${esc(celebration.signature)}</p>
    <button id="replay-btn" type="button" class="btn-ghost mt-4 mx-auto">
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

// Precarga silenciosa desde el primer segundo
const preload = preloadImages(memories.map((m) => m.src));

sfx.configure(content.sfx);
registerHearts(hearts, grid, document.querySelector('#live'), celebration);

// Cartitas: un único modal y listeners delegados, creados una sola vez.
const lettersUiCtl = lettersList
  ? initLetters({ list: lettersList, letters, ui: lettersUi, inertRoot: document.querySelector('main.postal'), reduced: reducedMotion })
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
    rotations: memories.map((m) => Number(m.rotation) || 0),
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

replayBtn.addEventListener('click', () => {
  lettersUiCtl?.close(true); // si hubiera una carta abierta, se cierra sin animación
  stop();
  showScene('flight');
  getFlight().restart();
});

// Entrada suave de la postal
if (!reducedMotion) {
  gsap.from('.intro-item', { autoAlpha: 0, y: 18, duration: 0.8, ease: 'power3.out', delay: 0.1 });
}
