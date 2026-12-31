// Inspetor Contextual: Drawer right (desktop) / Bottom Sheet draggable (mobile) + Follow Cam.
import { subscribeHudState, setHudState } from './state-hud.js?v=d321759';

const $ = (id) => document.getElementById(id);

export function connectInspector() {
  const panel = $('panel');
  if (!panel) return;

  panel.classList.add('inspector');
  subscribeHudState((state) => {
    panel.classList.toggle('follow-active', Boolean(state.follow));
  });

  const close = $('close');
  if (close) {
    close.addEventListener('click', () => setHudState({ panel: null, follow: false }));
  }
}
