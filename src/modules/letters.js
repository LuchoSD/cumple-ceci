/**
 * letters.js — Las 3 cartitas de la Escena 3 (modal tipo papel de carta).
 *
 * - Un único modal reutilizable (se crea una vez y se rellena con la carta pedida):
 *   "Volver a ver el viaje" nunca duplica nodos ni listeners.
 * - Accesibilidad: role="dialog" + aria-modal + aria-labelledby, foco al diálogo al abrir,
 *   vuelta al sobre al cerrar, focus trap básico (Tab / Shift+Tab), Escape y tap en el fondo.
 *   El resto de la postal queda `inert` mientras la carta está abierta.
 * - Bloqueo de scroll sin salto (técnica segura en iOS): se guarda scrollY y se fija el
 *   body con position:fixed; top:-scrollY. Al cerrar se restaura exactamente.
 * - Audio: este módulo NO toca audio.js. Abrir/cerrar una carta no pausa el corazón que suena
 *   (el HTMLAudioElement singleton no vive en el DOM, así que `inert` no le afecta).
 * - Animación: solo transform/opacity con GSAP; con reduced-motion, fundido corto.
 */
import { gsap } from 'gsap';

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const toParagraphs = (body) =>
  (Array.isArray(body) ? body : String(body || '').split(/\n\s*\n/)).map((p) => p.trim()).filter(Boolean);

const CLOSE_X = `
<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;

/**
 * @param {object} o
 * @param {HTMLElement} o.list      contenedor con los <button data-letter-id>
 * @param {Array}       o.letters   content.letters
 * @param {object}      o.ui        content.lettersUi
 * @param {HTMLElement} o.inertRoot raíz de la postal (queda inert con el modal abierto)
 * @param {boolean}     o.reduced   prefers-reduced-motion
 */
export function initLetters({ list, letters, ui, inertRoot, reduced }) {
  const byId = new Map(letters.map((l) => [l.id, l]));

  const modal = document.createElement('div');
  modal.className = 'letter-modal';
  modal.hidden = true;
  modal.innerHTML = `
<div class="letter-backdrop" aria-hidden="true"></div>
<div class="letter-sheet" role="dialog" aria-modal="true" aria-labelledby="letter-title" tabindex="-1">
  <button type="button" class="letter-x" data-letter-close aria-label="${esc(ui.closeAria)}">${CLOSE_X}</button>
  <div class="letter-scroll">
    <p class="letter-from"></p>
    <h2 id="letter-title" class="letter-title"></h2>
    <div class="letter-body"></div>
    <p class="letter-signature"></p>
  </div>
  <div class="letter-actions">
    <button type="button" class="btn-primary letter-close" data-letter-close>${esc(ui.closeLabel)}</button>
  </div>
</div>`;
  document.body.appendChild(modal);

  const backdrop = modal.querySelector('.letter-backdrop');
  const sheet = modal.querySelector('.letter-sheet');
  const scroller = modal.querySelector('.letter-scroll');
  const fromEl = modal.querySelector('.letter-from');
  const titleEl = modal.querySelector('#letter-title');
  const bodyEl = modal.querySelector('.letter-body');
  const sigEl = modal.querySelector('.letter-signature');

  let opener = null; // sobre que abrió la carta
  let openId = null;
  let savedY = 0;
  let anim = null;
  let openedAt = 0; // anti doble-tap: el 2º toque cae sobre el fondo recién abierto
  const GHOST_TAP_MS = 400;

  // ── Bloqueo de scroll sin salto ─────────────────────────────────────────
  function lockScroll() {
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
  function unlockScroll() {
    const b = document.body.style;
    b.position = b.top = b.left = b.right = b.width = b.paddingRight = '';
    if (!document.body.getAttribute('style')) document.body.removeAttribute('style');
    window.scrollTo(0, savedY);
  }

  function updateEnvelopeLabel(btn) {
    const letter = byId.get(btn.dataset.letterId);
    if (!letter) return;
    const read = btn.dataset.read === 'true';
    btn.setAttribute('aria-label', `${ui.openPrefix} ${letter.from}${read ? `, ${ui.readSuffix}` : ''}`);
  }

  function fill(letter) {
    fromEl.textContent = `${ui.fromLabel} ${letter.from}`;
    titleEl.textContent = letter.title;
    bodyEl.innerHTML = toParagraphs(letter.body)
      .map((p) => `<p>${esc(p)}</p>`)
      .join('');
    sigEl.textContent = letter.signature || '';
    scroller.scrollTop = 0;
    // Si la carta es larga, que el bloque de texto sea alcanzable con teclado.
    requestAnimationFrame(() => {
      if (scroller.scrollHeight > scroller.clientHeight + 2) scroller.setAttribute('tabindex', '0');
      else scroller.removeAttribute('tabindex');
    });
  }

  function open(btn) {
    const letter = byId.get(btn.dataset.letterId);
    if (!letter || openId) return;
    anim?.kill();
    opener = btn;
    openId = letter.id;
    openedAt = performance.now();
    fill(letter);

    lockScroll();
    modal.hidden = false;
    if (inertRoot) inertRoot.inert = true;
    sheet.focus({ preventScroll: true });

    const flap = btn.querySelector('.env-flap');
    anim = gsap.timeline();
    if (!reduced && flap && btn.dataset.read !== 'true') {
      // el sobre "se abre": la solapa se pliega hacia arriba
      anim.fromTo(
        flap,
        { scaleY: 1 },
        { scaleY: -1, svgOrigin: '60 10.5', duration: 0.28, ease: 'power2.in' },
        0
      );
    }
    anim.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: reduced ? 0.15 : 0.3, ease: 'power1.out' }, 0);
    anim.fromTo(
      sheet,
      reduced ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.92, rotation: 2.5 },
      reduced
        ? { opacity: 1, duration: 0.18, ease: 'power1.out' }
        : { opacity: 1, y: 0, scale: 1, rotation: -0.8, duration: 0.55, ease: 'back.out(1.25)' },
      reduced ? 0 : 0.14
    );
  }

  /** Cierra la carta. instant=true: sin animación (p. ej. al reiniciar el viaje). */
  function close(instant = false) {
    if (!openId) return;
    const btn = opener;
    openId = null;
    opener = null;
    anim?.kill();

    const finish = () => {
      modal.hidden = true;
      gsap.set([sheet, backdrop], { clearProps: 'opacity,transform' });
      const flap = btn?.querySelector('.env-flap');
      if (flap) gsap.set(flap, { clearProps: 'transform' });
      if (inertRoot) inertRoot.inert = false;
      unlockScroll();
      if (btn) {
        btn.dataset.read = 'true';
        updateEnvelopeLabel(btn);
        if (!instant) btn.focus({ preventScroll: true });
      }
    };

    if (instant) {
      finish();
      return;
    }
    anim = gsap.timeline({ onComplete: finish });
    anim.to(
      sheet,
      reduced
        ? { opacity: 0, duration: 0.15, ease: 'power1.in' }
        : { opacity: 0, y: 24, scale: 0.96, duration: 0.28, ease: 'power2.in' },
      0
    );
    anim.to(backdrop, { opacity: 0, duration: reduced ? 0.15 : 0.3, ease: 'power1.in' }, 0);
  }

  // ── Listeners (una sola vez) ────────────────────────────────────────────
  list.querySelectorAll('[data-letter-id]').forEach(updateEnvelopeLabel);

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-letter-id]');
    if (btn) open(btn);
  });

  modal.addEventListener('click', (e) => {
    if (e.target.closest('[data-letter-close]')) {
      close();
      return;
    }
    // Tap en el fondo: se ignora justo después de abrir (doble tap sobre el sobre).
    if (!sheet.contains(e.target) && performance.now() - openedAt > GHOST_TAP_MS) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!openId) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = [...sheet.querySelectorAll('button, [tabindex="0"]')].filter((el) => !el.disabled);
    if (!focusables.length) return;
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

  return {
    close,
    isOpen: () => Boolean(openId),
  };
}
