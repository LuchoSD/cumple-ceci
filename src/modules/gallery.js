/**
 * gallery.js — Polaroids con dorso en la galería de la Escena 3 (giro 3D al tocar).
 *
 * El giro es una transición CSS de `transform` en .flip-inner (ver style.css), conmutada
 * por aria-pressed en el <button>. Este módulo solo:
 *  - distingue un tap real de un deslizamiento horizontal del carrusel (snap-x):
 *    el navegador no emite `click` tras un scroll, y además se descarta cualquier click
 *    cuyo puntero se haya movido más de 8 px desde el pointerdown;
 *  - actualiza aria-pressed / aria-label (frente ↔ dorso);
 *  - hace un único "amago" de giro en la primera foto cuando la galería entra en pantalla
 *    (se omite con reduced-motion o si ya se tocó alguna foto);
 *  - reset(): todas las fotos al frente (al reiniciar el viaje).
 */
import { gsap } from 'gsap';

const TAP_SLOP = 8;

/**
 * @param {object} o
 * @param {HTMLElement} o.gallery   contenedor .gallery con los .flip-btn
 * @param {Array}       o.memories  content.memories
 * @param {object}      o.ui        content.celebration (flipAriaFront / flipAriaBack)
 * @param {boolean}     o.reduced   prefers-reduced-motion
 */
export function initGalleryFlip({ gallery, memories, ui, reduced }) {
  const buttons = gallery ? [...gallery.querySelectorAll('.flip-btn')] : [];
  if (!buttons.length) return { reset() {}, armHint() {} };

  let down = null; // { id, x, y }
  let hint = null; // timeline del amago
  let hintEl = null; // .flip-inner que está haciendo el amago
  let hintArmed = false;
  let touched = false;
  let io = null;

  function label(btn, flipped) {
    const m = memories[Number(btn.dataset.flipIndex)] || {};
    btn.setAttribute(
      'aria-label',
      flipped ? `${ui.flipAriaBack}. ${m.caption}, ${m.date || ''}: ${m.backNote || ''}` : `${ui.flipAriaFront}: ${m.caption}`
    );
  }

  function stopHint() {
    if (!hint) return;
    hint.kill();
    hint = null;
    gsap.set(hintEl, { clearProps: 'transform' });
    hintEl.classList.remove('is-hinting');
    hintEl = null;
  }

  function setFlipped(btn, flipped) {
    btn.setAttribute('aria-pressed', String(flipped));
    label(btn, flipped);
  }

  // ── Tap vs. deslizamiento ──────────────────────────────────────────────
  gallery.addEventListener(
    'pointerdown',
    (e) => {
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    },
    { passive: true }
  );
  gallery.addEventListener(
    'pointermove',
    (e) => {
      if (down && e.pointerId === down.id && Math.hypot(e.clientX - down.x, e.clientY - down.y) > TAP_SLOP) down.moved = true;
    },
    { passive: true }
  );
  gallery.addEventListener('pointercancel', () => {
    if (down) down.moved = true; // el navegador tomó el gesto para hacer scroll
  });
  // Si el carrusel se desplazó durante el gesto, tampoco es un tap.
  gallery.addEventListener('scroll', () => {
    if (down) down.moved = true;
  }, { passive: true });

  gallery.addEventListener('click', (e) => {
    const btn = e.target.closest('.flip-btn');
    if (!btn) return;
    const pointer = down;
    down = null;
    // e.detail === 0: activación por teclado (Enter/Espacio), siempre válida.
    if (e.detail !== 0 && pointer) {
      const dist = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
      if (pointer.moved || dist > TAP_SLOP) return;
    }
    touched = true;
    stopHint();
    setFlipped(btn, btn.getAttribute('aria-pressed') !== 'true');
  });

  // ── Amago de giro (una vez por aterrizaje) ─────────────────────────────
  function runHint() {
    const btn = buttons[0];
    if (reduced || touched || hint || btn.getAttribute('aria-pressed') === 'true') return;
    const inner = btn.querySelector('.flip-inner');
    hintEl = inner;
    inner.classList.add('is-hinting'); // sin transición CSS mientras GSAP anima
    hint = gsap.timeline({ delay: 0.5, onComplete: stopHint });
    hint.to(inner, { rotationY: -22, duration: 0.32, ease: 'power2.out' });
    hint.to(inner, { rotationY: 10, duration: 0.3, ease: 'sine.inOut' });
    hint.to(inner, { rotationY: 0, duration: 0.45, ease: 'back.out(2)' });
  }

  /** Arma el amago: se dispara cuando la galería entra en pantalla. */
  function armHint() {
    if (reduced || hintArmed || touched || !('IntersectionObserver' in window)) return;
    hintArmed = true;
    io?.disconnect();
    io = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting && en.intersectionRatio >= 0.6)) {
          io.disconnect();
          io = null;
          runHint();
        }
      },
      { threshold: [0, 0.6] }
    );
    io.observe(buttons[0]);
  }

  /** Todas las fotos al frente (replay). */
  function reset() {
    stopHint();
    io?.disconnect();
    io = null;
    hintArmed = false;
    touched = false;
    buttons.forEach((b) => setFlipped(b, false));
    gallery.scrollLeft = 0;
  }

  return { reset, armHint };
}
