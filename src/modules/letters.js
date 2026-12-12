/**
 * letters.js — Las 3 cartitas de la Escena 3 (modal tipo papel de carta).
 *
 * - Un único modal reutilizable (se crea una vez y se rellena con la carta pedida):
 *   "Volver a ver el viaje" nunca duplica nodos ni listeners.
 * - Accesibilidad: role="dialog" + aria-modal + aria-labelledby, foco al diálogo al abrir,
 *   vuelta al sobre al cerrar, focus trap básico (Tab / Shift+Tab), Escape y tap en el fondo.
 *   El resto de la postal queda `inert` mientras la carta está abierta.
 * - Bloqueo de scroll sin salto, inert, focus trap, Escape y guardia anti doble-tap:
 *   viven en modal.js (createDialog), compartido con el modal de la vela final.
 * - Audio: este módulo NO toca audio.js. Abrir/cerrar una carta no pausa el corazón que suena
 *   (el HTMLAudioElement singleton no vive en el DOM, así que `inert` no le afecta).
 * - Animación: solo transform/opacity con GSAP; con reduced-motion, fundido corto.
 */
import { gsap } from 'gsap';
import { createDialog } from './modal.js';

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

  // Scroll lock, inert, focus trap, Escape y anti doble-tap: controlador compartido (modal.js).
  const dialog = createDialog({
    modal,
    sheet,
    backdrop,
    inertRoot,
    reduced,
    closeSelector: '[data-letter-close]',
    onClosed: ({ opener: btn }) => {
      const flap = btn?.querySelector('.env-flap');
      if (flap) gsap.set(flap, { clearProps: 'transform' });
      if (btn) {
        btn.dataset.read = 'true';
        updateEnvelopeLabel(btn);
      }
    },
  });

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
    if (!letter || dialog.isOpen()) return;
    fill(letter);
    const flap = btn.querySelector('.env-flap');
    dialog.open(btn, (tl) => {
      if (!reduced && flap && btn.dataset.read !== 'true') {
        // el sobre "se abre": la solapa se pliega hacia arriba
        tl.fromTo(flap, { scaleY: 1 }, { scaleY: -1, svgOrigin: '60 10.5', duration: 0.28, ease: 'power2.in' }, 0);
      }
    });
  }

  // ── Listeners (una sola vez) ────────────────────────────────────────────
  list.querySelectorAll('[data-letter-id]').forEach(updateEnvelopeLabel);

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-letter-id]');
    if (btn) open(btn);
  });

  return {
    /** Cierra la carta. instant=true: sin animación (p. ej. al reiniciar el viaje). */
    close: dialog.close,
    isOpen: dialog.isOpen,
  };
}
