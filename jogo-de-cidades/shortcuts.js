// Atalhos of keyboard of HUD consumindo catalog.js and state-hud.js.
import { SHORTCUTS } from './catalog.js?v=4f41149';
import { setHudState, getHudState } from './state-hud.js?v=4f41149';

const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
const dialogOpen = () => /** @type {HTMLDialogElement} */ ($('dialog')).open;

/** Registra the atalhos of keyboard of game (Space, Escape, Ctrl/Cmd+Z, 1-6, B, R, H, N, M). */
/** @param {{ open: () => boolean, toolCurrent: () => string | null, clearTool: () => void, send: (action: import('../protocol.d.ts').Action) => unknown, openMenu: (open: boolean) => void, toggleNight: () => void, toggleSound: () => void }} options */
export function connectShortcuts({ open, toolCurrent, clearTool, send, openMenu, toggleNight, toggleSound }) {
  for (const type of /** @type {const} */ (['keydown', 'keyup'])) {
    document.addEventListener(type, (event) => {
      if (event.code !== 'Space' || !open() || dialogOpen()) return;
      if (/** @type {Element} */ (event.target).matches('button:focus-visible')) return;
      event.preventDefault();
      if (type !== 'keydown' || event.repeat) return;
      send({ kind: 'space' });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !open() || dialogOpen()) return;
    event.preventDefault();
    if (!$('list-maps').hidden) {
      const inMenu = $('list-maps').contains(document.activeElement);
      openMenu(false);
      if (inMenu) $('button-maps').focus({ preventScroll: true });
    } else if (getHudState().eyedropper) {
      setHudState({ eyedropper: false });
    } else if (!$('preview').hidden) {
      send({ kind: 'cancel' });
    } else if (!$('panel').hidden) {
      send({ kind: 'close' });
    } else if (toolCurrent()) {
      const current = toolCurrent();
      clearTool();
      send({ kind: 'button', data: { tool: current } });
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!open() || dialogOpen() || event.repeat || event.altKey) return;
    if (/** @type {HTMLElement} */ (event.target).matches('input, textarea, select') || /** @type {HTMLElement} */ (event.target).isContentEditable) return;
    const k = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && k === 'z') {
      event.preventDefault();
      send({ kind: 'undo' });
      return;
    }
    if (event.ctrlKey || event.metaKey) return;
    if (k === SHORTCUTS.withoutHud) {
      const withoutHud = document.body.classList.toggle('without-hud');
      setHudState({ withoutHud });
      return;
    }
    if (k === SHORTCUTS.night) return void toggleNight();
    if (k === SHORTCUTS.mute) return void toggleSound();
    if (k === SHORTCUTS.streets) return void /** @type {HTMLButtonElement | null} */ (document.querySelector('nav button[data-group="roads"]'))?.click();
    if (k === SHORTCUTS.demolish) return void /** @type {HTMLButtonElement | null} */ (document.querySelector('nav button[data-tool="Demolish"]'))?.click();
    const idx = SHORTCUTS.pillars.indexOf(k);
    if (idx !== -1) {
      const btn = /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('nav button'))[idx];
      if (btn) btn.click();
    }
  });
}
