// Barra Tactics Left: popover of layers in grid 2x2 and actions 1-tap.
import { subscribeHudState, setHudState } from './state-hud.js?v=34de80c';

const $ = (id) => document.getElementById(id);

export function connectLayers() {
  const list = $('list-maps');
  const button = $('button-maps');
  if (!list || !button) return;

  list.classList.add('grid-layers');
  subscribeHudState((state) => {
    for (const btn of list.querySelectorAll('button[data-map]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.map === (state.layer ?? '')));
    }
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-map]');
    if (btn) setHudState({ layer: btn.dataset.map || null });
  });
}
