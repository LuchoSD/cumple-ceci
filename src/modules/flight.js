/**
 * flight.js — Timeline maestra de GSAP (Escena 2 → Escena 3).
 *
 * UNA sola gsap.timeline() sincroniza:
 *  1. Avión siguiendo #flight-route con MotionPathPlugin (align + autoRotate).
 *  2. Estela punteada: strokeDashoffset del path sólido de la máscara (#route-reveal).
 *  3. Entrada/salida orgánica de cada Polaroid en puntos repartidos uniformemente.
 *  4. Aterrizaje: sfx (whoosh/chime), confeti (vía onReveal), cambio de escena y
 *     reveal escalonado de los 4 corazones, la galería, las cartitas y el pie.
 *
 * Solo se animan transform y opacity (+ strokeDashoffset del trazo) para ir a 60fps.
 * Reinicio limpio: tl.restart() — todos los tweens usan fromTo, así que al volver a 0
 * cada elemento recupera su estado inicial sin duplicar listeners ni nodos.
 */
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { whoosh, chime } from './sfx.js';

gsap.registerPlugin(MotionPathPlugin);

/**
 * @param {object} o
 * @param {SVGSVGElement} o.svg            mapa (contiene #plane, #flight-route, #route-reveal)
 * @param {HTMLElement[]} o.polaroids      Polaroids del vuelo, ya en orden de aparición
 *                                        (content.flightOrder → p. ej. fotos 7, 11, 1, 5, 3, 4)
 * @param {number[]}      o.rotations      inclinación de cada Polaroid del vuelo
 * @param {HTMLElement}   o.flightScene    sección #scene-flight
 * @param {HTMLElement}   o.heartsHead     encabezado de la Escena 3
 * @param {HTMLElement[]} o.heartCards     las 4 tarjetas-corazón
 * @param {HTMLElement[]} o.heartsRest     galería + cartitas + pie
 * @param {HTMLElement[]} [o.envelopes]    sobres de las cartitas (pop escalonado)
 * @param {number}        o.duration       segundos de vuelo (content.js)
 * @param {boolean}       o.reduced        prefers-reduced-motion
 * @param {Function}      o.onReveal       muestra la Escena 3 y lanza el confeti
 */
export function createFlight(o) {
  const { svg, polaroids, rotations, flightScene, heartsHead, heartCards, heartsRest, reduced, onReveal } = o;
  const envelopes = o.envelopes || [];
  const D = o.duration;

  const plane = svg.querySelector('#plane');
  const route = svg.querySelector('#flight-route');
  const reveal = svg.querySelector('#route-reveal');
  const pin = svg.querySelector('#dest-pin');
  const len = reveal.getTotalLength();

  gsap.set(reveal, { strokeDasharray: len, strokeDashoffset: len });
  gsap.set(polaroids, { autoAlpha: 0 });
  gsap.set(pin, { transformOrigin: '50% 50%' });

  const flyEase = reduced ? 'none' : 'power1.inOut';
  const tl = gsap.timeline({ paused: true });

  // ── 1 + 2: avión y estela, misma duración y misma curva de easing ──────────
  tl.fromTo(plane, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power1.out' }, 0);
  tl.fromTo(plane, { scale: reduced ? 1 : 0.7 }, { scale: 1, duration: 0.9, ease: 'power2.out' }, 0);
  tl.to(
    plane,
    {
      duration: D,
      ease: flyEase,
      motionPath: {
        path: route,
        align: route,
        alignOrigin: [0.5, 0.5],
        autoRotate: true,
      },
    },
    0
  );
  tl.fromTo(reveal, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: D, ease: flyEase }, 0);
  tl.call(whoosh, null, 0.05);

  // ── 3: Polaroids repartidas uniformemente a lo largo del vuelo ─────────────
  // Ventana útil [lead, D - tail]: arranca cuando el avión ya despegó y termina
  // con la última foto fuera antes de aterrizar. Cada foto ocupa un "step";
  // su salida se solapa `overlap` s con la entrada de la siguiente (otra esquina),
  // así nunca hay más de una saliendo mientras entra la próxima.
  // Con D = 15.5 s y 6 fotos: step ≈ 2.4 s → ~1.5 s quieta + entrada/salida.
  const n = polaroids.length;
  const lead = Math.min(0.5, D * 0.04);
  const tail = Math.min(0.6, D * 0.05);
  const step = (D - lead - tail) / Math.max(n, 1);
  const inDur = Math.min(0.7, step * 0.3);
  const outDur = Math.min(0.5, step * 0.22);
  const overlap = Math.min(0.3, step * 0.12);

  polaroids.forEach((el, i) => {
    const rot = rotations[i] ?? 0;
    const tIn = lead + i * step;
    const tOut = tIn + step + overlap - outDur; // termina en tIn + step + overlap
    const tilt = i % 2 ? 7 : -7;

    tl.fromTo(
      el,
      reduced
        ? { autoAlpha: 0, rotation: rot, y: 0, scale: 1 }
        : { autoAlpha: 0, y: 30, scale: 0.88, rotation: rot + tilt },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        rotation: rot,
        duration: inDur,
        ease: reduced ? 'power1.out' : 'back.out(1.5)',
      },
      tIn
    );
    tl.fromTo(
      el,
      { autoAlpha: 1, y: 0, scale: 1, rotation: rot },
      reduced
        ? { autoAlpha: 0, duration: outDur, ease: 'power1.in', immediateRender: false }
        : {
            autoAlpha: 0,
            y: -20,
            scale: 0.95,
            rotation: rot - tilt * 0.4,
            duration: outDur,
            ease: 'power2.in',
            immediateRender: false,
          },
      tOut
    );
  });

  // ── 4: aterrizaje ──────────────────────────────────────────────────────────
  tl.to(plane, { scale: 0.72, duration: 0.5, ease: 'power2.out' }, D - 0.35);
  if (!reduced) {
    tl.fromTo(pin, { scale: 1 }, { scale: 1.6, duration: 0.3, ease: 'power2.out', yoyo: true, repeat: 1 }, D - 0.1);
  }
  tl.addLabel('land', D + 0.1);
  tl.fromTo(flightScene, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: 'power1.in' }, 'land+=0.15');
  tl.addLabel('reveal', 'land+=0.6');
  tl.call(onReveal, null, 'reveal');
  tl.call(chime, null, 'reveal');

  tl.fromTo(
    heartsHead,
    { autoAlpha: 0, y: reduced ? 0 : 16 },
    { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' },
    'reveal+=0.05'
  );
  tl.fromTo(
    heartCards,
    { autoAlpha: 0, y: reduced ? 0 : 26, scale: reduced ? 1 : 0.92 },
    {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: 0.6,
      ease: reduced ? 'power1.out' : 'back.out(1.6)',
      stagger: 0.12,
      clearProps: 'transform', // deja libres los :active / latido CSS
    },
    'reveal+=0.25'
  );
  tl.fromTo(
    heartsRest,
    { autoAlpha: 0, y: reduced ? 0 : 14 },
    { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.1 },
    'reveal+=0.75'
  );
  if (envelopes.length) {
    tl.fromTo(
      envelopes,
      { autoAlpha: 0, y: reduced ? 0 : 12, scale: reduced ? 1 : 0.9 },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.5,
        ease: reduced ? 'power1.out' : 'back.out(1.8)',
        stagger: 0.09,
        clearProps: 'transform',
      },
      'reveal+=1.0'
    );
  }

  return {
    timeline: tl,
    /** Primera reproducción o reinicio limpio desde 0. */
    play() {
      if (tl.progress() === 0 && !tl.isActive()) tl.play(0);
      else tl.restart();
    },
    restart() {
      tl.restart();
    },
    /** Salta al aterrizaje (los callbacks de aterrizaje se disparan igual). */
    skip() {
      const land = tl.labels.land;
      if (tl.time() < land - 0.1) tl.seek(land - 0.1).play();
    },
    kill() {
      tl.kill();
      gsap.set([plane, reveal, pin, flightScene, heartsHead, ...polaroids, ...heartCards, ...heartsRest, ...envelopes], {
        clearProps: 'all',
      });
    },
  };
}
