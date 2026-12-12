/**
 * postalSvgs.js — SVGs artesanales reutilizables (sello postal, corazón con anillo,
 * ecualizador, check de "escuchado"). Cero emojis del sistema.
 */
import { RING_RADIUS, RING_CIRCUMFERENCE } from '../modules/audio.js';

/** Sello postal con bordes dentados (máscara de perforaciones) y matasellos. */
export function stampSvg({ top, bottom, postmark }) {
  const W = 120;
  const H = 146;
  const step = 10;
  const r = 3.6;
  let holes = '';
  for (let x = 5; x <= W; x += step) holes += `<circle cx="${x}" cy="0" r="${r}"/><circle cx="${x}" cy="${H}" r="${r}"/>`;
  for (let y = 5 + 3; y <= H; y += step) holes += `<circle cx="0" cy="${y}" r="${r}"/><circle cx="${W}" cy="${y}" r="${r}"/>`;

  return `
<svg class="stamp-svg" viewBox="-14 -10 ${W + 60} ${H + 20}" width="100%" height="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <mask id="stamp-perf" maskUnits="userSpaceOnUse" x="-4" y="-4" width="${W + 8}" height="${H + 8}">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
      <g fill="#000">${holes}</g>
    </mask>
    <path id="postmark-circle" d="M 0 -27 A 27 27 0 1 1 -0.01 -27"/>
  </defs>
  <g filter="drop-shadow(0 2px 3px rgba(44,37,35,.10))">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF" mask="url(#stamp-perf)"/>
  </g>
  <rect x="9" y="9" width="${W - 18}" height="${H - 18}" fill="#FBF3E6" stroke="#D95D4E" stroke-width="1.4"/>
  <rect x="13" y="13" width="${W - 26}" height="${H - 26}" fill="none" stroke="#E09F3E" stroke-width="0.6" stroke-dasharray="2 2"/>
  <text x="${W / 2}" y="31" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="9.5" letter-spacing="1.6" fill="#C24A3C">${top}</text>
  <!-- sol + horizonte -->
  <circle cx="${W / 2}" cy="74" r="17" fill="#F6DDB1"/>
  <path d="M18 92 Q ${W / 2} 82 ${W - 18} 92" fill="none" stroke="#8BB8E8" stroke-width="1.4"/>
  <path d="M24 99 Q ${W / 2} 91 ${W - 24} 99" fill="none" stroke="#8BB8E8" stroke-width="1" opacity=".7"/>
  <!-- avioncito -->
  <g transform="translate(${W / 2 - 16} 58) rotate(-14 16 16) scale(0.82)">
    <path d="M24 18 L15.5 5 L11.8 5 L16 18 Z M24 22 L15.5 35 L11.8 35 L16 22 Z" fill="#C24A3C"/>
    <path d="M9.5 18 L5.4 11.2 L3.2 11.2 L5.6 18 Z M9.5 22 L5.4 28.8 L3.2 28.8 L5.6 22 Z" fill="#C24A3C"/>
    <path d="M4 20 C4 18.5 6 17.8 9 17.8 L31 17.8 C35.2 17.8 38.4 18.9 38.4 20 C38.4 21.1 35.2 22.2 31 22.2 L9 22.2 C6 22.2 4 21.5 4 20 Z" fill="#D95D4E"/>
  </g>
  <text x="${W / 2}" y="123" text-anchor="middle" font-family="Fraunces, serif" font-weight="700" font-size="17" fill="#2C2523">${bottom}</text>

  <!-- Matasellos -->
  <g transform="translate(${W + 10} 104) rotate(-12)" fill="none" stroke="#2C2523" stroke-opacity=".42" stroke-width="1.1">
    <circle r="33"/><circle r="21"/>
    <text font-family="Plus Jakarta Sans, sans-serif" font-size="6.6" font-weight="600" letter-spacing="1.4" fill="#2C2523" fill-opacity=".5" stroke="none">
      <textPath href="#postmark-circle">${postmark}</textPath>
    </text>
    <text y="3" text-anchor="middle" font-family="Fraunces, serif" font-size="9" font-style="italic" fill="#2C2523" fill-opacity=".5" stroke="none">Por avión</text>
    <path d="M-40 -14 q 9 -5 18 0 t 18 0 t 18 0 t 18 0" transform="translate(-60 0)"/>
    <path d="M-40 -5 q 9 -5 18 0 t 18 0 t 18 0 t 18 0" transform="translate(-60 0)"/>
    <path d="M-40 4 q 9 -5 18 0 t 18 0 t 18 0 t 18 0" transform="translate(-60 0)"/>
  </g>
</svg>`;
}

/** Corazón dentro de anillo de progreso circular (viewBox 100x100). */
export function heartRingSvg() {
  const c = RING_CIRCUMFERENCE.toFixed(2);
  return `
<svg class="heart-ring absolute inset-0 w-full h-full" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="${RING_RADIUS}" fill="var(--accent-soft)" stroke="var(--track)" stroke-width="3.5"/>
  <circle class="ring-progress" cx="50" cy="50" r="${RING_RADIUS}" fill="none" stroke="var(--accent)"
          stroke-width="4" stroke-linecap="round" transform="rotate(-90 50 50)"
          style="stroke-dasharray:${c};stroke-dashoffset:${c}"/>
</svg>
<svg class="heart-icon relative w-[46%] h-[46%]" viewBox="0 0 48 48" aria-hidden="true">
  <path d="M24 41.5 C 21.8 40 6 30.2 6 17.6 C 6 11.6 10.6 7 16.2 7 C 19.6 7 22.4 8.8 24 11.4 C 25.6 8.8 28.4 7 31.8 7 C 37.4 7 42 11.6 42 17.6 C 42 30.2 26.2 40 24 41.5 Z"
        fill="var(--accent)"/>
  <path d="M13.2 15.6 C 13.8 12.8 16 11.2 18.4 11.4" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;
}

/** Tres barritas de ecualizador (animadas por CSS en style.css). */
export function equalizerSvg() {
  return `<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>`;
}

/** Check discreto con destello para "ya escuchado". */
export function playedBadgeSvg() {
  return `
<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
  <path d="M5 12.5 L10 17 L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

/** Destello de cuatro puntas (decoración). */
export function sparkleSvg(cls = '') {
  return `
<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 2 C 12.6 8 16 11.4 22 12 C 16 12.6 12.6 16 12 22 C 11.4 16 8 12.6 2 12 C 8 11.4 11.4 8 12 2 Z" fill="currentColor"/>
</svg>`;
}

/**
 * Mini sobre de correo aéreo para las cartitas (Escena 3).
 * Borde a rayas terracota/celeste + lacre terracota. Contiene los dos estados:
 *  - .env-closed  → solapa cerrada con lacre (la solapa .env-flap se "abre" con GSAP).
 *  - .env-open    → solapa abierta, papel asomando y lacre partido (data-read="true").
 * El CSS alterna los estados según [data-read] del botón contenedor.
 * @param {string} uid sufijo único para los ids internos del SVG (pattern/clip).
 */
export function envelopeSvg(uid) {
  const pat = `airmail-${uid}`;
  const heart =
    'M0 3.4 C -0.5 3 -3.4 1.2 -3.4 -0.9 C -3.4 -2.1 -2.5 -2.9 -1.5 -2.9 C -0.8 -2.9 -0.3 -2.5 0 -2 C 0.3 -2.5 0.8 -2.9 1.5 -2.9 C 2.5 -2.9 3.4 -2.1 3.4 -0.9 C 3.4 1.2 0.5 3 0 3.4 Z';
  return `
<svg class="envelope-svg" viewBox="0 -16 120 96" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="${pat}" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="18" height="18" fill="#FFFFFF"/>
      <rect width="6" height="18" fill="#D95D4E"/>
      <rect x="9" width="6" height="18" fill="#8BB8E8"/>
    </pattern>
  </defs>

  <!-- Estado abierto: solapa trasera + papel (debajo del cuerpo) -->
  <g class="env-open">
    <path d="M3 6 L60 -13 L117 6 Z" fill="#F3E9DA" stroke="#E2D3BF" stroke-width="1" stroke-linejoin="round"/>
    <g class="env-paper">
      <rect x="18" y="-9" width="84" height="56" rx="2" fill="#FFFFFF" stroke="#EDE4D8"/>
      <path d="M28 2 H92 M28 10 H86 M28 18 H90" stroke="#E7DCCD" stroke-width="1.6" stroke-linecap="round"/>
    </g>
  </g>

  <!-- Cuerpo del sobre: borde aéreo + interior papel -->
  <rect class="env-body" x="1" y="5" width="118" height="74" rx="6" fill="url(#${pat})"/>
  <rect x="6" y="10" width="108" height="64" rx="3" fill="#FFFDF8"/>

  <g class="env-open">
    <!-- bolsillo delantero que tapa el papel -->
    <path d="M6 22 L60 50 L114 22 V74 H6 Z" fill="#FFFDF8"/>
    <path d="M6 22 L60 50 L114 22" fill="none" stroke="#E2D3BF" stroke-width="1" stroke-linejoin="round"/>
    <path d="M6 74 L44 46 M114 74 L76 46" stroke="#EDE4D8" stroke-width="1"/>
    <!-- lacre partido -->
    <g transform="translate(60 52)">
      <path d="M-1 -8 A 8 8 0 0 0 -1.6 7.9 L 0.6 2 L -2 -1.4 Z" fill="#D95D4E" transform="translate(-2.6 1.2) rotate(-12)"/>
      <path d="M1 -8 A 8 8 0 0 1 1.6 7.9 L -0.4 2 L 2.2 -1.4 Z" fill="#C24A3C" transform="translate(2.8 -0.6) rotate(14)"/>
    </g>
  </g>

  <g class="env-closed">
    <path d="M6 74 L48 42 M114 74 L72 42" stroke="#EDE4D8" stroke-width="1"/>
    <path class="env-flap" d="M6 10.5 L60 46 L114 10.5 Z" fill="#FBF3E6" stroke="#E2D3BF" stroke-width="1" stroke-linejoin="round"/>
    <!-- lacre terracota con corazón -->
    <g class="env-seal" transform="translate(60 46)">
      <path d="M0 -10 C 4 -10.4 9.6 -6.8 9.8 -1 C 10 4.6 6 9.6 0.4 10 C -5.4 10.2 -10 6 -9.8 0 C -9.6 -5.6 -5 -9.6 0 -10 Z" fill="#D95D4E"/>
      <circle r="6.6" fill="none" stroke="#C24A3C" stroke-width="1.1"/>
      <path d="${heart}" fill="#FBEAE6" transform="scale(1.15)"/>
    </g>
  </g>
</svg>`;
}
