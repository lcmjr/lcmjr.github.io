// State single of HUD with pub/sub light.
const state = {
  pillar: null,
  subTab: null,
  panel: null,
  layer: null,
  follow: false,
  eyedropper: false,
  sandbox: false,
  withoutHud: false,
};

const listeners = new Set();

export function getHudState() {
  return { ...state };
}

export function setHudState(partial) {
  let changed = false;
  for (const [k, v] of Object.entries(partial)) {
    if (k in state && state[k] !== v) {
      state[k] = v;
      changed = true;
    }
  }
  if (!changed) return;
  const copy = { ...state };
  for (const fn of listeners) fn(copy);
}

export function subscribeHudState(fn) {
  listeners.add(fn);
  fn({ ...state });
  return () => listeners.delete(fn);
}
