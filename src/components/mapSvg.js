/**
 * mapSvg.js — Mapa estilizado España (arriba-derecha) → Argentina (abajo-izquierda).
 * Ruta: Valencia → Mendoza.
 *
 * Las siluetas están proyectadas a mano desde coordenadas reales (lon/lat)
 * y simplificadas: reconocibles, pero limpias y editoriales.
 *
 * Técnica de la estela punteada (compatible con Safari):
 *  - #route-dots  → la ruta visible, con stroke-dasharray punteado y extremos redondos.
 *  - #route-reveal → copia sólida de la misma curva DENTRO de una <mask>.
 *    Se anima su strokeDashoffset (longitud → 0) y la máscara va "destapando"
 *    los puntos detrás del avión. Así el punteado nunca se deforma.
 *  - #flight-route → path invisible que usa MotionPathPlugin para guiar el avión.
 */

export const MAP_VIEWBOX = { width: 400, height: 560 };

// Pines (coordenadas del viewBox, proyectadas desde lon/lat reales y ajustadas a las siluetas)
//  - Valencia (39.47 N, 0.38 W): costa mediterránea, a media altura de la península.
//  - Mendoza (32.89 S, 68.84 W): oeste argentino, pegado a los Andes, a la altura del centro-norte.
export const ORIGIN_PT = [340, 104];
export const DEST_PT = [54, 384];

// Ruta Valencia → Mendoza: S suave en dos cúbicas con tangente continua en (212 258).
// Cruza el Atlántico por el pasillo diagonal que queda libre entre las dos zonas de
// Polaroids (arriba-izquierda y abajo-derecha): ~40 u de margen con cada una.
export const ROUTE_D = 'M340 104 C 324 170, 272 222, 212 258 C 150 295, 90 326, 54 384';

const IBERIA =
  'M261.3 62.9 L275.7 52.3 L293.7 54.7 L310.8 55.9 L328.8 57 L340 61.5 L351.3 65.2 L374.7 69.9 ' +
  'L372.4 75.6 L364.8 80.4 L353.1 88.6 L347 96 L342.3 103.8 L346.8 112 L340.5 116.7 L338.7 124.9 ' +
  'L325.2 135.4 L315 136.6 L305.4 135.4 L294.6 143.6 L288.3 137.8 L282 129.6 L272 131 L264 131.9 ' +
  'L264.9 120.2 L259.5 110.8 L260.4 103.8 L263 94 L266.7 82.8 L264.9 71.1 Z';

// Frontera España–Portugal (trazo fino, solo decorativo)
const PORTUGAL_BORDER =
  'M266.2 74.5 L276 73 L280.5 78 L276.8 88 L279.5 99 L276.4 106.5 L279.8 114 L281.5 129.8';

const FRANCE =
  'M328.8 57 L333.6 40 L334.2 32.4 L329 0 L400 0 L400 60 L393.6 58 L380 61.2 L372 65 L374.7 69.9 ' +
  'L351.3 65.2 L340 61.5 Z';

const AFRICA =
  'M292.8 145.9 L297.3 144.8 L307 149.5 L318.9 151.8 L332 148.5 L345 146 L360 139.5 L372 134 ' +
  'L400 130 L400 215 L258 215 L268 188 L276.6 171.7 L283.8 167 L289 155 Z';

const MALLORCA = 'M366 100 L371.6 97.6 L376.4 100.6 L374.2 105 L368.2 105.2 Z';
const MENORCA = 'M381 94.6 L386 93.4 L386.6 96 L381.6 97 Z';

const ARGENTINA =
  'M65.4 309.2 L81.6 309.9 L83.2 311.3 L96 321 L108.6 331.6 L117.7 346.3 L120 338 L124.8 333.7 ' +
  'L130.2 338.3 L122 349.8 L117.2 354 L108.6 365.9 L105.9 378.5 L104.2 391.8 L104.2 396.7 ' +
  'L110.2 405.1 L113.4 408.6 L109.1 420.5 L102.6 424.7 L83.2 426.8 L84.3 438.7 L68.6 440.1 ' +
  'L69.7 449.9 L76.2 452.7 L68.6 457.6 L64.8 468.1 L55.1 475.8 L63.7 484.2 L60 490 L54 499.6 ' +
  'L45.9 515.7 L50.8 520.6 L36.2 519.2 L29.2 511.5 L23.8 501 L28.1 490.5 L31.9 480 L32.4 466 ' +
  'L31.9 448.5 L31.3 434.5 L36.2 413.5 L41.1 392.5 L41.6 371.5 L44.3 354 L49.7 343.5 L50.8 329.5 ' +
  'L57.3 315.5 L62.1 307.1 Z';

const TIERRA_DEL_FUEGO = 'M49.2 522.7 L54 531.1 L67.5 537.4 L58 538.4 L49.2 538.8 L44 534 Z';
const MALVINAS = 'M95 514.6 L100.5 512.4 L106.8 514 L105.2 519 L98.4 520 L94.2 518.4 Z';

// Contexto sudamericano (Chile al oeste; Paraguay/Uruguay/Brasil al este), muy tenue
const SOUTH_AMERICA_CONTEXT =
  'M0 300 L60 300 L62.1 307.1 L57.3 315.5 L50.8 329.5 L49.7 343.5 L44.3 354 L41.6 371.5 ' +
  'L41.1 392.5 L36.2 413.5 L31.3 434.5 L31.9 448.5 L32.4 466 L31.9 480 L28.1 490.5 L23.8 501 ' +
  'L29.2 511.5 L36.2 519.2 L44 534 L30 540 L12 530 L4 505 L10 470 L14 420 L18 360 L12 320 Z ' +
  'M90 300 L200 300 L200 311 L176.6 319 L160.4 333 L157.7 347 L144.2 368 L131.2 390.4 L123.1 399 ' +
  'L116.1 398.8 L107.5 396 L104.2 391.8 L105.9 378.5 L108.6 365.9 L117.2 354 L122 349.8 L130.2 338.3 ' +
  'L124.8 333.7 L120 338 L117.7 346.3 L108.6 331.6 L96 321 L83.2 311.3 Z';

function compassRose(cx, cy, r) {
  const s = r * 0.22;
  return `
    <g transform="translate(${cx} ${cy})" stroke="#7A6B63" stroke-width="0.7" fill="none" opacity="0.55">
      <circle r="${r}" stroke-dasharray="1.2 2.4"/>
      <circle r="${r * 0.62}"/>
      <path d="M0 ${-r - 6} L${s} 0 L0 ${r + 6} L${-s} 0 Z" fill="#FAF6F0"/>
      <path d="M0 ${-r - 6} L${s} 0 L${-s} 0 Z" fill="#D95D4E" stroke="#D95D4E"/>
      <path d="M${-r - 6} 0 L0 ${s} L${r + 6} 0 L0 ${-s} Z" fill="#FAF6F0"/>
    </g>
    <text x="${cx}" y="${cy - r - 10}" text-anchor="middle" class="map-label" font-size="8" fill="#7A6B63">N</text>`;
}

function waves() {
  const spots = [
    [150, 70], [262, 296], [92, 220], [250, 430], [300, 252], [160, 480], [60, 150],
  ];
  return spots
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y} q 4 -3 8 0 t 8 0" fill="none" stroke="#C9BBA8" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>`
    )
    .join('');
}

/**
 * Devuelve el marcado del mapa. Los textos llegan desde content.js.
 * @param {{origin:string, originCity:string, destination:string, destinationCity:string}} labels
 */
export function createMapSvg(labels) {
  const { width: W, height: H } = MAP_VIEWBOX;
  const [ox, oy] = ORIGIN_PT;
  const [dx, dy] = DEST_PT;

  const meridians = [70, 150, 230, 310]
    .map((x) => `<path d="M${x} 0 Q ${x - 18} ${H / 2} ${x} ${H}"/>`)
    .join('');
  const parallels = [120, 380, 480]
    .map((y) => `<path d="M0 ${y} Q ${W / 2} ${y + 14} ${W} ${y}"/>`)
    .join('');

  return `
<svg class="map-svg block w-full h-full" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet"
     role="img" aria-label="Mapa del viaje en avión desde ${labels.originCity}, ${labels.origin}, hasta ${labels.destinationCity}, ${labels.destination}${labels.recipient ? `, para ${labels.recipient}` : ''}"
     xmlns="http://www.w3.org/2000/svg">
  <defs>
    <mask id="route-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <path id="route-reveal" d="${ROUTE_D}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    </mask>
    <linearGradient id="fade-down" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.3" stop-color="#EFE6D8"/><stop offset="1" stop-color="#EFE6D8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fade-up" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#EFE6D8" stop-opacity="0"/><stop offset="0.25" stop-color="#EFE6D8"/>
    </linearGradient>
    <radialGradient id="ocean-glow" cx="50%" cy="45%" r="70%">
      <stop offset="0" stop-color="#FBF7F0"/>
      <stop offset="1" stop-color="#F3EBDF"/>
    </radialGradient>
  </defs>

  <rect width="${W}" height="${H}" rx="22" fill="url(#ocean-glow)"/>

  <!-- Retícula sutil -->
  <g fill="none" stroke="#E4D8C6" stroke-width="0.6" stroke-dasharray="2 4">${meridians}${parallels}</g>
  <path d="M0 236 Q ${W / 2} 252 ${W} 236" fill="none" stroke="#D9CAB4" stroke-width="0.8" stroke-dasharray="5 4"/>
  <text x="14" y="230" class="map-label" font-size="7" fill="#A8978A" letter-spacing="2">ECUADOR</text>

  ${waves()}

  <!-- Contexto -->
  <g opacity="0.6">
    <path d="${FRANCE}" fill="#EFE6D8"/>
    <path d="${AFRICA}" fill="url(#fade-down)"/>
    <path d="${SOUTH_AMERICA_CONTEXT}" fill="url(#fade-up)"/>
  </g>

  <!-- Protagonistas -->
  <g fill="#EFE6D8" stroke="#D8C8B2" stroke-width="1" stroke-linejoin="round">
    <path d="${IBERIA}"/><path d="${MALLORCA}"/><path d="${MENORCA}"/>
    <path d="${ARGENTINA}"/><path d="${TIERRA_DEL_FUEGO}"/><path d="${MALVINAS}"/>
  </g>
  <path d="${PORTUGAL_BORDER}" fill="none" stroke="#D8C8B2" stroke-width="0.7" stroke-dasharray="1.5 2"/>

  <text x="287" y="75" text-anchor="middle" class="map-label" font-size="8" fill="#7A6B63" letter-spacing="2.4">${labels.origin.toUpperCase()}</text>
  <text transform="translate(47 452) rotate(-84)" text-anchor="middle" class="map-label" font-size="8" fill="#7A6B63" letter-spacing="2.4">${labels.destination.toUpperCase()}</text>

  ${compassRose(350, 488, 20)}

  <!-- Ruta: guía tenue + estela punteada revelada por máscara -->
  <path d="${ROUTE_D}" fill="none" stroke="#D95D4E" stroke-width="1" stroke-dasharray="1 6" stroke-linecap="round" opacity="0.18"/>
  <path id="route-dots" d="${ROUTE_D}" fill="none" stroke="#D95D4E" stroke-width="2.6"
        stroke-dasharray="0.1 7.5" stroke-linecap="round" mask="url(#route-mask)"/>
  <path id="flight-route" d="${ROUTE_D}" fill="none" stroke="none"/>

  <!-- Origen: Valencia (etiqueta arriba-izquierda, dentro de la península; la ruta sale hacia abajo) -->
  <g transform="translate(${ox} ${oy})">
    <circle class="origin-pulse" r="9" fill="#D95D4E" opacity="0.18"/>
    <circle r="3.6" fill="#FAF6F0" stroke="#D95D4E" stroke-width="2"/>
  </g>
  <text x="${ox - 10}" y="${oy - 8}" text-anchor="end" class="map-city" font-size="10" fill="#2C2523">${labels.originCity}</text>

  <!-- Destino: Mendoza (etiqueta abajo-derecha; la ruta llega desde arriba-derecha) -->
  <g id="dest-pin" transform="translate(${dx} ${dy})">
    <circle r="11" fill="#D95D4E" opacity="0.12"/>
    <circle r="4.2" fill="#D95D4E"/>
    <circle r="1.6" fill="#FAF6F0"/>
  </g>
  <text x="${dx + 12}" y="${dy + 18}" class="map-city" font-size="10.5" fill="#2C2523">${labels.destinationCity}</text>

  <!-- Avión (apunta a +x para que autoRotate funcione) -->
  <g id="plane" opacity="0">
    <path d="M24 18 L15.5 5 L11.8 5 L16 18 Z M24 22 L15.5 35 L11.8 35 L16 22 Z" fill="#C24A3C"/>
    <path d="M9.5 18 L5.4 11.2 L3.2 11.2 L5.6 18 Z M9.5 22 L5.4 28.8 L3.2 28.8 L5.6 22 Z" fill="#C24A3C"/>
    <path d="M4 20 C4 18.5 6 17.8 9 17.8 L31 17.8 C35.2 17.8 38.4 18.9 38.4 20 C38.4 21.1 35.2 22.2 31 22.2 L9 22.2 C6 22.2 4 21.5 4 20 Z" fill="#D95D4E"/>
    <path d="M32 19.2 C34 19.3 35.6 19.6 36.4 20" stroke="#FAF6F0" stroke-width="0.9" stroke-linecap="round" fill="none"/>
  </g>
</svg>`;
}
