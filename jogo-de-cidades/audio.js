// Áudio procedural light (Web Audio API, zero dependências externas) with state Mudo persistido.

const KEY_MUTED = 'game_cities_mudo';
let ctx = null;

function context() {
  if (muted()) return null;
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!ctx && typeof Ctx === 'function') {
    try {
      ctx = new Ctx();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function muted() {
  try {
    return localStorage.getItem(KEY_MUTED) === '1';
  } catch {
    return false;
  }
}

export function toggleMuted() {
  const next = !muted();
  try {
    localStorage.setItem(KEY_MUTED, next ? '1' : '0');
  } catch {
    // without armazenamento
  }
  if (next && ctx && ctx.state === 'running') ctx.suspend?.().catch(() => {});
  return next;
}

function tone(freq, duration = 0.08, type = 'sine', gain = 0.04) {
  const c = context();
  if (!c) return;
  try {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + duration);
  } catch {
    // áudio indisponível
  }
}

export const soundBuild = () => tone(320, 0.07, 'triangle', 0.05);
export const soundDemolish = () => tone(140, 0.12, 'sawtooth', 0.04);
export const soundLevel = () => {
  tone(523, 0.08, 'sine', 0.04);
  setTimeout(() => tone(659, 0.12, 'sine', 0.04), 70);
};
export const soundAlert = () => tone(440, 0.16, 'square', 0.03);
