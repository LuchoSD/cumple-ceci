/**
 * sfx.js — Micro-efectos sintetizados con Web Audio API.
 *
 * Totalmente independiente del singleton de audio.js (los mensajes de voz).
 *  - whoosh(): ruido filtrado con barrido de frecuencia + envolvente (despegue).
 *  - chime():  acorde mayor suave de parciales senoidales con decaimiento (aterrizaje).
 *
 * El AudioContext se crea/reanuda de forma perezosa dentro del gesto del usuario
 * (botón "Abrir regalo") con init(). Si la API no existe o falla, todo es silencioso.
 */

let ctx = null;
let master = null;
let noiseBuffer = null;
let enabled = true;
let volume = 0.15;

/** Configura volumen/activación (llamar con content.sfx). */
export function configure(opts = {}) {
  if (typeof opts.enabled === 'boolean') enabled = opts.enabled;
  if (Number.isFinite(opts.volume)) volume = Math.min(Math.max(opts.volume, 0), 0.4);
  if (master && ctx) master.gain.setValueAtTime(volume, ctx.currentTime);
}

/** Crea o reanuda el AudioContext. DEBE llamarse dentro de un gesto del usuario. */
export function init() {
  if (!enabled) return;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      // Un "tick" silencioso termina de desbloquear el contexto en iOS.
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(master);
      src.start(0);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch {
    ctx = null;
  }
}

function ready() {
  if (!enabled || !ctx || !master) return false;
  // iOS puede dejarlo en 'suspended' o 'interrupted' (llamada, volver de WhatsApp...)
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
  return ctx.state !== 'closed';
}

function getNoise() {
  if (noiseBuffer) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 1.6);
  noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  // Ruido "rosado" aproximado: más cálido que el blanco.
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
  }
  return noiseBuffer;
}

/** Whoosh suave de despegue (~1.3 s). */
export function whoosh() {
  try {
    if (!ready()) return;
    const t = ctx.currentTime + 0.02;
    const dur = 1.3;

    const src = ctx.createBufferSource();
    src.buffer = getNoise();

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(260, t);
    bp.frequency.exponentialRampToValueAtTime(1500, t + dur * 0.55);
    bp.frequency.exponentialRampToValueAtTime(520, t + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.9, t + dur * 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(bp).connect(lp).connect(env).connect(master);
    src.start(t);
    src.stop(t + dur + 0.05);
  } catch {
    /* silencioso */
  }
}

/** Campanita cálida de aterrizaje (~1.6 s): acorde mayor C6–E6–G6 escalonado. */
export function chime() {
  try {
    if (!ready()) return;
    const t0 = ctx.currentTime + 0.02;
    const notes = [1046.5, 1318.5, 1568.0];
    notes.forEach((freq, i) => {
      const t = t0 + i * 0.07;
      const dur = 1.6 - i * 0.1;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.32 - i * 0.06, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      env.connect(master);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(env);

      // Parcial suave (octava, triangle muy bajo) para el brillo de campana
      const shimmer = ctx.createOscillator();
      shimmer.type = 'triangle';
      shimmer.frequency.value = freq * 2.01;
      const sg = ctx.createGain();
      sg.gain.value = 0.12;
      shimmer.connect(sg).connect(env);

      osc.start(t);
      shimmer.start(t);
      osc.stop(t + dur + 0.05);
      shimmer.stop(t + dur + 0.05);
    });
  } catch {
    /* silencioso */
  }
}

export const sfx = { configure, init, whoosh, chime };
export default sfx;
