// Inspetor Contextual: Drawer direito (desktop) / Bottom Sheet arrastável (mobile) + Follow Cam.
import { subscribeHudState, setHudState } from './state-hud.js?v=0ad7622';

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
