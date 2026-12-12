/**
 * clock.js — Hora en vivo de las dos ciudades del sello de distancia (Escena 3).
 *
 * - Intl.DateTimeFormat('es-AR', { hour, minute, timeZone }) por ciudad. Sin APIs externas.
 * - Un único temporizador a la vez: un setTimeout hasta el próximo cambio de minuto y,
 *   desde ahí, un setInterval de 60 s. start() siempre limpia lo anterior, así que
 *   llamarlo de nuevo (replay, volver a la pestaña) nunca duplica intervalos.
 * - visibilitychange: al volver a la página se refresca y se realinea al minuto
 *   (los timers se congelan en segundo plano en iOS).
 * - Fallback: si Intl o la zona horaria fallan, se ocultan las horas y quedan
 *   la distancia y la frase.
 */

const DAY_FROM = 7; // 07:00
const DAY_TO = 20; // hasta las 19:59 es "de día"

/**
 * @param {object} o
 * @param {HTMLElement} o.root     contenedor del sello (tiene [data-clock-city] y .dist-times)
 * @param {Array}       o.cities   content.distance.cities
 * @param {object}      o.labels   { dayLabel, nightLabel }
 */
export function initClock({ root, cities, labels }) {
  const timesEl = root.querySelector('.dist-times');
  let formatters = null;
  try {
    formatters = cities.map((c) => ({
      city: c,
      el: root.querySelector(`[data-clock-city="${c.id}"]`),
      time: new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: c.timeZone }),
      hour: new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: c.timeZone }),
    }));
    formatters.forEach((f) => f.time.format(new Date())); // fuerza el RangeError si la zona no existe
  } catch {
    formatters = null;
  }

  let timeoutId = 0;
  let intervalId = 0;

  function hide() {
    if (timesEl) timesEl.hidden = true;
    stop();
  }

  function render() {
    if (!formatters) return hide();
    try {
      const now = new Date();
      formatters.forEach(({ el, time, hour }) => {
        if (!el) return;
        const hh = parseInt(hour.format(now), 10) % 24;
        const isDay = hh >= DAY_FROM && hh < DAY_TO;
        el.querySelector('.dist-time').textContent = time.format(now);
        el.dataset.daypart = isDay ? 'day' : 'night';
        const dp = el.querySelector('.dist-daypart-label');
        if (dp) dp.textContent = isDay ? labels.dayLabel : labels.nightLabel;
      });
      if (timesEl) timesEl.hidden = false;
    } catch {
      formatters = null;
      hide();
    }
  }

  function stop() {
    clearTimeout(timeoutId);
    clearInterval(intervalId);
    timeoutId = 0;
    intervalId = 0;
  }

  /** Pinta ya y programa el próximo tic alineado al cambio de minuto. */
  function start() {
    stop();
    render();
    if (!formatters) return;
    const msToNextMinute = 60000 - (Date.now() % 60000) + 50; // +50 ms: ya cambió el minuto
    timeoutId = setTimeout(() => {
      timeoutId = 0;
      render();
      intervalId = setInterval(render, 60000);
    }, msToNextMinute);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') start();
    else stop();
  });

  start();
  return { start, stop, refresh: render };
}
