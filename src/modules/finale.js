/**
 * finale.js — La vela de cumpleaños: el cierre de la postal (Escena 3).
 *
 * - Un único modal creado una vez (como las cartitas) sobre el controlador compartido
 *   modal.js: scroll lock iOS-safe, inert, focus trap, Escape, X, guardia anti doble-tap.
 * - La llama parpadea con CSS (scale/skew + opacidad del halo, solo transform/opacity).
 * - Tocar la llama (solo tap, sin micrófono): la llama se encoge y se apaga, el halo se va,
 *   sube un hilo de humo, suena sfx.chime() y cae un confeti suave en un canvas PROPIO
 *   dentro del modal (queda por encima de la hoja). Luego aparece el mensaje final.
 * - Apagada, no responde a más toques. Al reabrir, la vela vuelve a estar encendida.
 * - No toca audio.js: si un corazón está sonando, sigue sonando.
 */
import { gsap } from 'gsap';
import confetti from 'canvas-confetti';
import sfx from './sfx.js';
import { createDialog } from './modal.js';
import { candleSceneSvg } from '../components/postalSvgs.js';

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const CLOSE_X = `
<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;

/**
 * @param {object} o
 * @param {object}      o.text       content.finale
 * @param {string[]}    o.colors     paleta del confeti
 * @param {HTMLElement} o.inertRoot  raíz de la postal
 * @param {boolean}     o.reduced    prefers-reduced-motion
 * @param {Function}    o.onReplay   reinicia el viaje (misma lógica que el botón de la postal)
 */
export function initFinale({ text, colors, inertRoot, reduced, onReplay }) {
  const modal = document.createElement('div');
  modal.className = 'finale-modal';
  modal.hidden = true;
  modal.innerHTML = `
<div class="finale-backdrop" aria-hidden="true"></div>
<div class="finale-sheet" role="dialog" aria-modal="true" aria-label="${esc(text.dialogAria)}" tabindex="-1">
  <button type="button" class="letter-x finale-x" data-finale-close aria-label="${esc(text.closeAria)}">${CLOSE_X}</button>
  <div class="finale-scroll">
    <p class="finale-kicker">${esc(text.kicker)}</p>
    <div class="candle-stage" data-state="lit">
      ${candleSceneSvg()}
      <button type="button" class="flame-hit" aria-label="${esc(text.flameAria)}"></button>
    </div>
    <div class="finale-text">
      <div class="finale-prompt">
        <div>
          <p class="finale-prompt-text">${esc(text.prompt)}</p>
          <p class="finale-tap-hint" aria-hidden="true"><span class="finale-tap-dot"></span>${esc(text.tapHint || '')}</p>
        </div>
        <p class="finale-prompt-sign">${esc(text.promptSignature || '')}</p>
      </div>
      <div class="finale-wish" aria-live="polite">
        <p class="finale-wish-msg" tabindex="-1">${esc(text.wishMessage)}</p>
        <p class="finale-wish-sign">${esc(text.signature)}</p>
        <div class="finale-actions">
          <button type="button" class="btn-ghost finale-back" data-finale-close>${esc(text.backLabel)}</button>
          <button type="button" class="btn-ghost finale-replay" data-finale-replay>${esc(text.replayLabel)}</button>
        </div>
      </div>
    </div>
  </div>
</div>
<canvas class="finale-confetti" aria-hidden="true"></canvas>`;
  document.body.appendChild(modal);

  const backdrop = modal.querySelector('.finale-backdrop');
  const sheet = modal.querySelector('.finale-sheet');
  const stage = modal.querySelector('.candle-stage');
  const flameBtn = modal.querySelector('.flame-hit');
  const flameWrap = modal.querySelector('.flame-wrap');
  const haloWrap = modal.querySelector('.halo-wrap');
  const smokes = [...modal.querySelectorAll('.smoke')];
  const ember = modal.querySelector('.ember');
  const tapRing = modal.querySelector('.tap-ring-wrap');
  const prompt = modal.querySelector('.finale-prompt');
  const wish = modal.querySelector('.finale-wish');
  const wishMsg = modal.querySelector('.finale-wish-msg');
  const canvas = modal.querySelector('.finale-confetti');

  const smokeLens = smokes.map((p) => {
    try {
      return Math.ceil(p.getTotalLength()) || 120;
    } catch {
      return 120; // por si el motor no mide paths dentro de un nodo oculto
    }
  });
  let fx = null; // timeline del apagado
  let shoot = null; // instancia de confetti ligada al canvas del modal
  let confettiTimer = 0;

  const dialog = createDialog({
    modal,
    sheet,
    backdrop,
    inertRoot,
    reduced,
    closeSelector: '[data-finale-close]',
    sheetFrom: { opacity: 0, y: 40, scale: 0.94 },
    sheetTo: { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.2)' },
    onClosed: () => relight(),
  });

  /** Vuelve a encender la vela (estado inicial). */
  function relight() {
    fx?.kill();
    fx = null;
    clearTimeout(confettiTimer);
    shoot?.reset();
    stage.dataset.state = 'lit';
    flameBtn.disabled = false;
    flameBtn.removeAttribute('aria-disabled');
    gsap.set([flameWrap, haloWrap, tapRing], { clearProps: 'opacity,transform' });
    gsap.set(ember, { opacity: 0 });
    smokes.forEach((p, i) => gsap.set(p, { opacity: 0, y: 0, scale: 1, strokeDasharray: smokeLens[i], strokeDashoffset: smokeLens[i] }));
    gsap.set(prompt, { autoAlpha: 1, y: 0 });
    gsap.set(wish, { autoAlpha: 0, y: 0 });
  }

  function fireConfetti() {
    try {
      if (!shoot) shoot = confetti.create(canvas, { resize: true, disableForReducedMotion: true });
      const base = {
        colors,
        disableForReducedMotion: true,
        angle: 270,
        gravity: 0.55,
        drift: 0,
        ticks: 340,
        scalar: 0.8,
        startVelocity: 12,
        decay: 0.92,
      };
      shoot({ ...base, particleCount: 46, spread: 120, origin: { x: 0.5, y: -0.06 } });
      confettiTimer = setTimeout(() => {
        shoot?.({ ...base, particleCount: 22, spread: 80, drift: 0.4, origin: { x: 0.18, y: -0.06 } });
        shoot?.({ ...base, particleCount: 22, spread: 80, drift: -0.4, origin: { x: 0.82, y: -0.06 } });
      }, 260);
    } catch {
      /* el confeti es decorativo */
    }
  }

  function blowOut() {
    if (stage.dataset.state !== 'lit') return;
    stage.dataset.state = 'out';
    // El foco sale del botón antes de deshabilitarlo (si no, se perdería en <body>).
    sheet.focus({ preventScroll: true });
    flameBtn.disabled = true;
    flameBtn.setAttribute('aria-disabled', 'true');

    // Dentro del gesto: reanuda el AudioContext si iOS lo suspendió y toca la campanita.
    sfx.init();
    sfx.chime();

    fx = gsap.timeline();
    fx.to(tapRing, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0);
    if (reduced) {
      fx.to(flameWrap, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 0);
      fx.to(haloWrap, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 0);
      fx.to(prompt, { autoAlpha: 0, duration: 0.2 }, 0);
      fx.call(fireConfetti, null, 0.1);
      fx.to(wish, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }, 0.25);
    } else {
      // la llama se inclina, se encoge hacia la base y desaparece
      fx.to(flameWrap, { scaleX: 0.7, scaleY: 1.18, skewX: -6, svgOrigin: '80 104', duration: 0.14, ease: 'power1.out' }, 0);
      fx.to(flameWrap, { scaleX: 0, scaleY: 0, skewX: 0, opacity: 0, svgOrigin: '80 104', duration: 0.38, ease: 'power3.in' }, 0.14);
      fx.to(haloWrap, { opacity: 0, scale: 0.6, svgOrigin: '80 80', duration: 0.6, ease: 'power2.out' }, 0.05);
      // la brasa del pabilo brilla un instante y se enfría
      fx.fromTo(ember, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'power1.out' }, 0.4);
      fx.to(ember, { opacity: 0, duration: 1.4, ease: 'power2.in' }, 0.6);
      // humo: se dibuja desde el pabilo, sube y se disuelve
      smokes.forEach((p, i) => {
        const t = 0.3 + i * 0.12;
        fx.fromTo(
          p,
          { opacity: 0, y: 0, scale: 1, strokeDashoffset: smokeLens[i] },
          { opacity: i ? 0.45 : 0.6, strokeDashoffset: 0, duration: 1.1, ease: 'power1.out', svgOrigin: '80 104' },
          t
        );
        fx.to(p, { y: -26, scale: 1.12, opacity: 0, duration: 1.6, ease: 'sine.in', svgOrigin: '80 104' }, t + 0.7);
      });
      fx.to(prompt, { autoAlpha: 0, y: -8, duration: 0.35, ease: 'power1.in' }, 0.2);
      fx.call(fireConfetti, null, 0.45);
      fx.fromTo(wish, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.9);
    }
    fx.call(() => wishMsg.focus({ preventScroll: true }), null, reduced ? 0.3 : 1.1);
  }

  // ── Listeners (una sola vez) ────────────────────────────────────────────
  flameBtn.addEventListener('click', blowOut);
  modal.querySelector('[data-finale-replay]').addEventListener('click', () => onReplay?.());

  relight();

  return {
    /** Abre el modal con la vela encendida. */
    open(trigger) {
      if (dialog.isOpen()) return;
      relight();
      dialog.open(trigger);
    },
    /** instant=true: sin animación (replay). */
    close: dialog.close,
    isOpen: dialog.isOpen,
  };
}
