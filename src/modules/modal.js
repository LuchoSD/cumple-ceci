/**
 * modal.js — Controlador genérico de diálogos modales (cartitas, vela final...).
 *
 * Extraído de letters.js para no duplicar la lógica delicada:
 *  - Bloqueo de scroll sin salto (técnica segura en iOS): se guarda scrollY y se fija el
 *    body con position:fixed; top:-scrollY. Al cerrar se restaura exactamente.
 *  - El resto de la postal queda `inert` mientras el diálogo está abierto.
 *  - Foco al diálogo al abrir, vuelta al disparador al cerrar, focus trap (Tab / Shift+Tab),
 *    Escape y tap en el fondo (ignorado los primeros ms: anti doble-tap fantasma).
 *  - Animación de entrada/salida solo con transform/opacity (GSAP); con reduced-motion, fundido.
 *
 * Solo puede haber un diálogo abierto a la vez (los disparadores quedan bajo `inert`).
 * Cada diálogo se crea UNA vez; los listeners se registran una sola vez por instancia.
 */
import { gsap } from 'gsap';

const GHOST_TAP_MS = 400;

// ── Bloqueo de scroll compartido ─────────────────────────────────────────────
let savedY = 0;
let locks = 0;
let activeDialog = null; // nunca dos diálogos abiertos a la vez (además de `inert`)

export function lockScroll() {
  if (locks++ > 0) return;
  savedY = window.scrollY || window.pageYOffset || 0;
  const sbw = window.innerWidth - document.documentElement.clientWidth; // escritorio
  const b = document.body.style;
  b.position = 'fixed';
  b.top = `-${savedY}px`;
  b.left = '0';
  b.right = '0';
  b.width = '100%';
  if (sbw > 0) b.paddingRight = `${sbw}px`;
}

export function unlockScroll() {
  if (locks === 0) return;
  if (--locks > 0) return;
  const b = document.body.style;
  b.position = b.top = b.left = b.right = b.width = b.paddingRight = '';
  if (!document.body.getAttribute('style')) document.body.removeAttribute('style');
  window.scrollTo(0, savedY);
}

/**
 * @param {object} o
 * @param {HTMLElement} o.modal      contenedor fijo (con [hidden] inicial)
 * @param {HTMLElement} o.sheet      el role="dialog" (recibe el foco)
 * @param {HTMLElement} o.backdrop   fondo
 * @param {HTMLElement} o.inertRoot  raíz de la postal (queda inert)
 * @param {boolean}     o.reduced    prefers-reduced-motion
 * @param {string}      [o.closeSelector]  botones que cierran
 * @param {object}      [o.sheetFrom]  estado inicial de la hoja al entrar
 * @param {object}      [o.sheetTo]    estado final de la hoja al entrar
 * @param {Function}    [o.onClosed]   ({ opener, instant }) tras cerrar (ya sin scroll lock)
 */
export function createDialog(o) {
  const { modal, sheet, backdrop, inertRoot, reduced } = o;
  const closeSelector = o.closeSelector || '[data-dialog-close]';
  const sheetFrom = o.sheetFrom || { opacity: 0, y: 48, scale: 0.92, rotation: 2.5 };
  const sheetTo = o.sheetTo || { opacity: 1, y: 0, scale: 1, rotation: -0.8, duration: 0.55, ease: 'back.out(1.25)' };

  let isOpen = false;
  let opener = null;
  let openedAt = 0;
  let anim = null;
  let pendingFinish = null; // cierre animado en curso (se completa al instante si hace falta)
  const self = {};

  /**
   * Abre el diálogo. `extra(tl)` permite añadir tweens propios a la timeline de entrada.
   * @returns {boolean} false si ya estaba abierto.
   */
  function open(trigger, extra) {
    if (isOpen || (activeDialog && activeDialog !== self)) return false;
    anim?.kill();
    pendingFinish?.(true); // reabrir durante la salida: completa el cierre (scroll lock / inert)
    isOpen = true;
    activeDialog = self;
    opener = trigger || null;
    openedAt = performance.now();

    lockScroll();
    modal.hidden = false;
    if (inertRoot) inertRoot.inert = true;
    sheet.focus({ preventScroll: true });

    anim = gsap.timeline();
    extra?.(anim);
    anim.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: reduced ? 0.15 : 0.3, ease: 'power1.out' }, 0);
    anim.fromTo(
      sheet,
      reduced ? { opacity: 0 } : sheetFrom,
      reduced ? { opacity: 1, duration: 0.18, ease: 'power1.out' } : sheetTo,
      reduced ? 0 : 0.14
    );
    return true;
  }

  /** Cierra. instant=true: sin animación ni devolución de foco (p. ej. al reiniciar el viaje). */
  function close(instant = false) {
    if (!isOpen) {
      // close(true) durante la salida animada (p. ej. replay): terminarla ya
      if (instant && pendingFinish) {
        anim?.kill();
        pendingFinish(true);
      }
      return;
    }
    const trigger = opener;
    isOpen = false;
    opener = null;
    anim?.kill();

    const finish = (forceInstant = false) => {
      if (pendingFinish === finish) pendingFinish = null;
      if (activeDialog === self) activeDialog = null;
      instant = instant || forceInstant;
      modal.hidden = true;
      gsap.set([sheet, backdrop], { clearProps: 'opacity,transform' });
      if (inertRoot) inertRoot.inert = false;
      unlockScroll();
      o.onClosed?.({ opener: trigger, instant });
      if (trigger && !instant) trigger.focus({ preventScroll: true });
    };

    if (instant) {
      finish();
      return;
    }
    pendingFinish = finish;
    anim = gsap.timeline({ onComplete: () => finish() });
    anim.to(
      sheet,
      reduced
        ? { opacity: 0, duration: 0.15, ease: 'power1.in' }
        : { opacity: 0, y: 24, scale: 0.96, duration: 0.28, ease: 'power2.in' },
      0
    );
    anim.to(backdrop, { opacity: 0, duration: reduced ? 0.15 : 0.3, ease: 'power1.in' }, 0);
  }

  // ── Listeners (una sola vez por diálogo) ──────────────────────────────────
  modal.addEventListener('click', (e) => {
    if (e.target.closest(closeSelector)) {
      close();
      return;
    }
    // Tap en el fondo: se ignora justo después de abrir (doble tap sobre el disparador).
    if (!sheet.contains(e.target) && performance.now() - openedAt > GHOST_TAP_MS) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = [...sheet.querySelectorAll('button, [tabindex="0"]')].filter(
      (el) =>
        !el.disabled &&
        !el.closest('[hidden]') &&
        el.getClientRects().length > 0 &&
        getComputedStyle(el).visibility !== 'hidden'
    );
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === sheet || !sheet.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !sheet.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  });

  return Object.assign(self, {
    open,
    close,
    isOpen: () => isOpen,
  });
}
