/**
 * preloader.js — Precarga silenciosa de las fotos (arranca al cargar la Escena 1)
 * para que las Polaroid aparezcan sin parpadeos durante el vuelo.
 */

const cache = new Map();

function loadOne(src) {
  if (cache.has(src)) return cache.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    const finish = () => resolve(img);
    img.onload = () => {
      if (typeof img.decode === 'function') img.decode().then(finish, finish);
      else finish();
    };
    img.onerror = finish; // nunca bloquear la experiencia por una foto
    img.src = src;
  });
  cache.set(src, p);
  return p;
}

/** Precarga todas las rutas. Resuelve siempre (aunque alguna falle). */
export function preloadImages(srcs = []) {
  return Promise.all(srcs.map(loadOne));
}

/** Espera la precarga como máximo `ms` milisegundos. */
export function waitForPreload(promise, ms = 1500) {
  return Promise.race([promise, new Promise((r) => setTimeout(r, ms))]);
}
