// Atalhos of keyboard of HUD consumindo catalog.js and state-hud.js.
import { SHORTCUTS } from './catalog.js?v=19e847e';
import { setHudState, getHudState } from './state-hud.js?v=19e847e';

const $ = (id) => document.getElementById(id);

/** Registra the atalhos of keyboard of game (Space, Escape, Ctrl/Cmd+Z, 1-6, B, R, H, N, M). */
export function connectShortcuts({ open, toolCurrent, clearTool, send, openMenu, toggleNight, toggleSound }) {
  for (const type of ['keydown', 'keyup']) {
    document.addEventListener(type, (event) => {
      if (event.code !== 'Space' || !open() || $('dialog').open) return;
      if (event.target.matches('button:focus-visible')) return;
      event.preventDefault();
      if (type !== 'keydown' || event.repeat) return;
      send({ kind: 'space' });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !open() || $('dialog').open) return;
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
    if (!open() || $('dialog').open || event.repeat || event.altKey) return;
    if (event.target.matches('input, textarea, select') || event.target.isContentEditable) return;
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
    if (k === SHORTCUTS.streets) return void document.querySelector('nav button[data-group="roads"]')?.click();
    if (k === SHORTCUTS.demolish) return void document.querySelector('nav button[data-tool="Demolish"]')?.click();
    const idx = SHORTCUTS.pillars.indexOf(k);
    if (idx !== -1) {
      const btn = document.querySelectorAll('nav button')[idx];
      if (btn) btn.click();
    }
  });
}
