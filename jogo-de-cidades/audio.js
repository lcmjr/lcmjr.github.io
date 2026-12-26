// Áudio procedural leve (Web Audio API, zero dependências externas) com estado Mudo persistido.

const CHAVE_MUDO = 'jogo_cidades_mudo';
let ctx = null;

function contexto() {
  if (mudo()) return null;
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

export function mudo() {
  try {
    return localStorage.getItem(CHAVE_MUDO) === '1';
  } catch {
    return false;
  }
}

export function alternarMudo() {
  const novo = !mudo();
  try {
    localStorage.setItem(CHAVE_MUDO, novo ? '1' : '0');
  } catch {
    // sem armazenamento
  }
  if (novo && ctx && ctx.state === 'running') ctx.suspend?.().catch(() => {});
  return novo;
}

function tom(freq, duracao = 0.08, tipo = 'sine', ganho = 0.04) {
  const c = contexto();
  if (!c) return;
  try {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, c.currentTime);
    g.gain.setValueAtTime(ganho, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duracao);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + duracao);
  } catch {
    // áudio indisponível
  }
}

export const somConstruir = () => tom(320, 0.07, 'triangle', 0.05);
export const somDemolir = () => tom(140, 0.12, 'sawtooth', 0.04);
export const somNivel = () => {
  tom(523, 0.08, 'sine', 0.04);
  setTimeout(() => tom(659, 0.12, 'sine', 0.04), 70);
};
export const somAlerta = () => tom(440, 0.16, 'square', 0.03);
