// Orchestration enxuta: connects the bridge WASM to modules of HUD.
import { loadBridge } from './bridge.js?v=4f41149';
import { PROTOCOL_VERSION } from './protocol.js?v=4f41149';
import { createMap } from './map.js?v=4f41149';
import { record, measure } from './meter.js?v=4f41149';
import { toggleMuted, muted, soundBuild, soundDemolish } from './audio.js?v=4f41149';
import { openMenu, dialog, writeScreen, connectPanel, markSpeed, releasePanel } from './writing.js?v=4f41149';
import { connectShortcuts } from './shortcuts.js?v=4f41149';
import { openCitiesDialog } from './saves-ui.js?v=4f41149';
import { sandboxMode, openCurrentSave, autosaveCurrent } from './saves.js?v=4f41149';
import { subscribeHudState, setHudState, getHudState } from './state-hud.js?v=4f41149';
import { connectDock, connectSheet } from './dock.js?v=4f41149';
import { connectNotice } from './notice.js?v=4f41149';
import { storeTheme, readTheme, themeValid } from './themes.js?v=4f41149';
import { cityPhoto, cityPhotoCompare } from './city-memory.js?v=4f41149';
import { readSpriteMode } from './sprite-atlas.js?v=4f41149';
import { text, applyShellLocale } from './locale.js?v=4f41149';
import { STREET_WHOLE_TOOLS } from './constants.js?v=4f41149';

/**
 * @typedef {import('../protocol.d.ts').Action} Action
 * @typedef {import('../protocol.d.ts').ActRequest} ActRequest
 * @typedef {import('../protocol.d.ts').ButtonData} ButtonData
 * @typedef {import('../protocol.d.ts').Effect} Effect
 * @typedef {import('../protocol.d.ts').Environment} Environment
 * @typedef {import('../protocol.d.ts').Notice} Notice
 * @typedef {import('../protocol.d.ts').ScreenResponse} ScreenResponse
 * @typedef {import('../protocol.d.ts').WorkerResponse} WorkerResponse
 * @typedef {import('./bridge.js').Bridge} Bridge
 * @typedef {{ r: ScreenResponse, grid?: Uint8Array, flow?: Uint8Array, gridNew?: boolean, flowNew?: boolean }} Drawing
 */

const KEY_NIGHT = 'game-cities-night';
const FILE_MAXIMUM = 1_000_000;
/** @type {Record<Notice, () => void>} */
const END_OF_NOTICE = {
  completed: () => send({ kind: 'end_of_notice', which: 'completed' }),
};
const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** @type {Bridge} */
let bridge;
/** @type {(message: ActRequest) => Promise<WorkerResponse>} */
let call;
/** @type {string | null} */
let saved = null;
/** @type {string | null} */
let storedToOpen = null;
let failureToSave = false;
let open = false, broken = false;
/** @type {Drawing | null} */
let last = null;
/** @type {Drawing | null} */
let drawingPending = null;
let theme = readTheme();
let pending = 0;
/** @type {string | null} */
let tool = null;
/** @type {number | null} */
let trafficLightCell = null;
let speed = 0;
/** @type {number | null} */
let clock = null;
let passing = false;
/** @type {Record<string, number>} */
const deadlines = {};

const map = createMap(/** @type {HTMLCanvasElement} */ ($('map')), /** @type {HTMLCanvasElement} */ ($('vehicles')), {
  bridge: () => bridge,
  theme: () => theme,
  withoutSign: () =>
    queueMicrotask(() =>
      dialog(text('shell.error.map_title'), text('shell.error.map_text'), [
        [text('shell.error.reload'), () => location.reload()],
      ]),
    ),
  shape: () => (open && tool && !getHudState().eyedropper ? bridge.shape(tool) : null),
  // The side comes from Rust (`menu::shape`, in the response map); the
  // shell keeps no tool list of its own.
  side: () => last?.r.map?.side ?? 2,
  // Upgrade by stretch: hold on the street applies the layer (or the
  // water main) to the whole street, without demolishing. Which tools
  // do that is Rust's list, generated into constants.js.
  hold: (row, column) => (STREET_WHOLE_TOOLS.includes(tool) && last ? bridge.streetWhole(last.grid, row, column) : null),
  tap: (row, column, alt) => {
    if (!open) return;
    const useEyedropper = alt || getHudState().eyedropper;
    if (useEyedropper) setHudState({ eyedropper: false });
    send({ kind: useEyedropper ? 'eyedropper' : 'tap', row, column });
  },
  area: (area) => send({ kind: 'area', area }),
});

/** @param {Action} action @returns {Promise<ScreenResponse | undefined>} */
async function send(action) {
  if (broken) return;
  pending++;
  const intersection = trafficLightCell;
  /** @type {Environment} */
  const environment = {
    seed: crypto.getRandomValues(new Uint32Array(1))[0],
    highway: !new URLSearchParams(location.search).has('semestrada'),
    traffic_light: intersection == null ? null : [intersection, bridge.traffic_light(intersection)],
    sandbox: sandboxMode(),
  };
  let response;
  try {
    response = await call({ protocol_version: PROTOCOL_VERSION, action, environment });
  } catch (error) {
    pending--;
    fail(error);
    return;
  }
  if (broken) return;
  record('rust', response.ms);
  const { r } = response;
  if ('error' in r) {
    pending--;
    fail(new Error(r.error));
    return;
  }
  const redo = r.traffic_light_of != null && r.traffic_light_of !== intersection;
  if (r.traffic_light_of != null) trafficLightCell = r.traffic_light_of;
  if (redo) send({ kind: 'nothing' });
  pending--;
  if (r.saved != null) saved = r.saved;
  if (r.buttons != null) {
    last = { r, grid: response.grid ?? last?.grid, flow: response.flow ?? last?.flow };
    open = true;
    if (!redo) {
      drawingPending = {
        ...last,
        gridNew: Boolean(response.grid) || Boolean(drawingPending?.gridNew),
        flowNew: Boolean(response.flow) || Boolean(drawingPending?.flowNew),
      };
    }
    setClock(r.buttons.speed);
  }
  if (pending === 0) {
    if (r.buttons != null) tool = r.buttons.tool ?? null;
    if (drawingPending) {
      measure('screen', () => writeScreen(drawingPending, map));
      drawingPending = null;
    }
  }
  for (const effect of r.effects) effectOf(effect);
  return r;
}

/** @param {Effect} effect */
function effectOf(effect) {
  switch (effect.effect) {
    case 'center': return map.centerOn(effect.x, effect.y, effect.radius ?? undefined);
    case 'center_on_city': return map.centerOnCity();
    case 'show_river': return map.showRiver();
    case 'close_maps': return openMenu(false);
    case 'dialog':
      return dialog(effect.title, effect.text, effect.buttons.map(([label, after], n) => [
        label, () => send({ kind: 'button', data: { action: 'dialog', n: String(n) } }), after === 'download_stored',
      ]));
    case 'save': return save();
    case 'deadline_of_notice':
      clearTimeout(deadlines[effect.which]);
      deadlines[effect.which] = setTimeout(END_OF_NOTICE[effect.which], 6000);
      return;
    case 'download': return download(effect.name, effect.name === 'cidade-salva.json' ? storedToOpen : saved);
    case 'reload': return location.reload();
  }
}

function fail(error) {
  console.error(error);
  broken = true;
  open = false;
  setClock(0);
  markSpeed(0);
  dialog(text('shell.error.stopped_title'), text('shell.error.stopped_text'), [[text('shell.error.reload'), () => location.reload()]]);
}

function setClock(next) {
  if (next === speed) return;
  speed = next;
  clearInterval(clock);
  if (next) clock = setInterval(passDay, 1000 / next);
}

async function passDay() {
  if (passing) return;
  passing = true;
  const start = performance.now();
  try { await send({ kind: 'day' }); } finally { passingDone(start); }
}
const passingDone = (start) => { passing = false; record('day', performance.now() - start); };

function goalCurrent() {
  return {
    population: Number($('residents')?.textContent?.replace(/\D/g, '')) || 0,
    month: Number($('month')?.textContent?.replace(/\D/g, '')) || 1,
  };
}

function save() {
  if (!open || broken || saved == null) return;
  // Slots absorvem o autosave: grava no slot atual, não no slot 1.
  const failed = !autosaveCurrent(saved, goalCurrent());
  if (failed !== failureToSave) { failureToSave = failed; send({ kind: 'saved', failed }); }
}

const read = (key) => { try { return localStorage.getItem(key); } catch { failureToSave = true; return null; } };
const store = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };

function download(name, text) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

document.addEventListener('click', (event) => {
  releasePanel(event);
  const button = /** @type {Element} */ (event.target).closest('button');
  if (!button || !open) return;
  /** @type {ButtonData & Record<string, string | undefined>} */
  const data = { ...button.dataset };
  delete data.html;
  delete data.label;
  if (data.action === 'photo') return cityPhoto();
  if (data.action === 'photo-compare') return cityPhotoCompare();
  if (data.action === 'maps') return openMenu(Boolean($('list-maps').hidden));
  if (data.action === 'undo') return send({ kind: 'undo' });
  if (data.theme) return applyTheme(String(data.theme));
  if (data.sprites) { map.setSpriteMode(String(data.sprites)); return applyControls(); }
  if (data.control === 'night') { if (button.closest('#list-maps')) openMenu(false); return toggleNight(); }
  if (data.control === 'mute') { if (button.closest('#list-maps')) openMenu(false); return toggleSound(); }
  if (data.control === 'eyedropper') { if (button.closest('#list-maps')) openMenu(false); return setHudState({ eyedropper: !getHudState().eyedropper }); }
  if (data.control === 'cities') {
    openMenu(false);
    return openCitiesDialog({
      savedCurrent: () => saved,
      goalCurrent,
      send,
      onSandboxChange: (sandbox) => { setHudState({ sandbox }); send({ kind: 'nothing' }); },
    });
  }
  if (data.action === 'yes-import') return /** @type {HTMLInputElement} */ ($('file')).click();
  // 'sim-new' is the new-city panel button; same as confirming a new city.
  if (data.action === 'yes-new' || data.action === 'sim-new') return send({ kind: 'new', start: data.start != null ? String(data.start) : null });
  if (Object.keys(data).length === 0) return;
  if (button.closest('#list-maps') && data.action) openMenu(false);
  const location = button.closest('#panel') ? 'panel' : button.closest('#cards') ? 'cards' : null;
  if (data.tool !== undefined) tool = data.tool === tool && !location ? null : String(data.tool);
  else if (data.group !== undefined || data.map !== undefined) tool = null;
  if (data.tool !== undefined || data.group !== undefined || data.tab !== undefined) {
    setHudState({ eyedropper: false });
  }
  const field = data.action === 'rename-district'
    ? /** @type {HTMLInputElement} */ ($('panel-body').querySelector('[data-field="name"]')).value
    : undefined;
  send({ kind: 'button', data, location, field });
});

const applyTheme = (next) => {
  theme = themeValid(next);
  storeTheme(theme);
  document.body.dataset.theme = theme;
  // Neon is night controlada; leave of it returns the preference of night.
  document.body.classList.toggle('night', theme === 'neon' || read(KEY_NIGHT) === '1');
  map.swapTheme(theme);
  applyControls();
};
const applyControls = () => {
  for (const b of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-theme]'))) b.setAttribute('aria-pressed', String(b.dataset.theme === theme));
  for (const b of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-sprites]'))) b.setAttribute('aria-pressed', String(b.dataset.sprites === readSpriteMode()));
  const night = String(document.body.classList.contains('night'));
  const sound = String(muted());
  for (const b of document.querySelectorAll('[data-control="night"]')) b.setAttribute('aria-pressed', night);
  for (const b of document.querySelectorAll('[data-control="mute"]')) b.setAttribute('aria-pressed', sound);
};
const toggleNight = () => { store(KEY_NIGHT, document.body.classList.toggle('night') ? '1' : '0'); applyControls(); };
const toggleSound = () => { toggleMuted(); applyControls(); };

connectNotice(() => send({ kind: 'button', data: { action: 'notice' } }));
$('confirm').onclick = async () => {
  const current = tool;
  const r = await send({ kind: 'confirm' });
  if (r?.saved != null) (current === 'Demolish' ? soundDemolish : soundBuild)();
};
$('cancel').onclick = () => send({ kind: 'cancel' });
$('close').onclick = () => send({ kind: 'close' });
const fileInput = /** @type {HTMLInputElement} */ ($('file'));
fileInput.onchange = async () => {
  const [file] = fileInput.files;
  if (file) {
    const large = file.size > FILE_MAXIMUM;
    let content = null;
    if (!large) try { content = await file.text(); } catch { content = null; }
    send({ kind: 'import', text: content, large });
  }
  fileInput.value = '';
};
document.addEventListener('pointerdown', (e) => { if (!/** @type {Element} */ (e.target).closest('#maps')) openMenu(false); });
subscribeHudState((state) => {
  $('button-eyedropper')?.setAttribute('aria-pressed', String(Boolean(state.eyedropper)));
  document.body.classList.toggle('eyedropper', Boolean(state.eyedropper));
});
connectShortcuts({ open: () => open, toolCurrent: () => tool, clearTool: () => (tool = null), send, openMenu, toggleNight, toggleSound });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && open) { save(); send({ kind: 'hide' }); } });
addEventListener('pagehide', save);

async function start() {
  document.body.dataset.theme = theme;
  try { if (theme === 'neon' || localStorage.getItem(KEY_NIGHT) === '1') document.body.classList.add('night'); } catch {}
  setHudState({ sandbox: sandboxMode() });
  applyControls();
  try { ({ bridge, call } = await loadBridge()); } catch (error) {
    console.error(error);
    return dialog(text('shell.error.load_title'), text('shell.error.load_text'), [[text('shell.error.retry'), () => location.reload()]]);
  }
  // Abertura lê o slot atual; a chave antiga de autosave migra aqui.
  const stored = openCurrentSave();
  storedToOpen = stored;
  if (failureToSave) send({ kind: 'saved', failed: true });
  await send({ kind: 'open', text: stored });
}

applyShellLocale();
connectPanel();
connectDock();
connectSheet();
start();
