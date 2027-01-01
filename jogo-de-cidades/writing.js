// The that writes in the DOM the leave of the answer of the Rust: elements, buttons marcados, maps, speed and dialogs.
// Only mexe in the that changes (text, html and attributes), stops not lose foco nem tap.

import { text } from './locale.js?v=e738c89';

/**
 * @typedef {import('../protocol.d.ts').Buttons} Buttons
 * @typedef {import('../protocol.d.ts').ScreenElement} ScreenElement
 * @typedef {import('../protocol.d.ts').Rectangle} Rectangle
 * @typedef {import('../protocol.d.ts').ScreenResponse} ScreenResponse
 * @typedef {import('./map.js').CityMap} CityMap
 */

const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** When the finger is in the panel, the body not is reescrito: the tap trocaria the button and perderia the click. */
/** @type {number | null} pointerId */
let fingerInPanel = null;

/** Only reescreve when changes, stops not lose foco nem tap the each day. */
/** @param {HTMLElement} element @param {string} html */
export function write(element, html) {
  if (element.dataset.html === html) return;
  element.dataset.html = html;
  element.innerHTML = html;
}

// The class of the barra goes in the `span` that the contains; the of demand-high, in the parent direto.
const barParent = (/** @type {HTMLElement} */ el) => (el.id === 'demand-high' ? el.parentElement : el.closest('span'));
const escapeSelector = (s) => s.replace(/["\\]/g, '\\$&');
const FOCUS_ATTRIBUTES = ['action', 'tool', 'branch', 'policy', 'district'];

/** @param {HTMLElement} el @param {Element | null} active @returns {string | null} */
function focusSelector(el, active) {
  if (!active || !el.contains(active)) return null;
  if (active instanceof HTMLElement && active.ariaLabel) return `[aria-label="${escapeSelector(active.ariaLabel)}"]`;
  const parts = FOCUS_ATTRIBUTES.filter((k) => active instanceof HTMLElement && active.dataset?.[k] !== undefined).map(
    (k) => `[data-${k}="${escapeSelector(/** @type {HTMLElement} */ (active).dataset[k])}"]`,
  );
  return parts.length ? parts.join('') : null;
}

/** A `Element` of the Rust: only the fields presentes are escritos. */
/** @param {ScreenElement} item */
function apply(item) {
  const el = $(item.id);
  if (!el) return;
  if (item.text != null && el.textContent !== item.text) el.textContent = item.text;
  if (item.id === 'balance' && item.text != null) el.classList.toggle('negative', item.text.trim().startsWith('-'));
  if (item.html != null) {
    if (item.id === 'panel-body') {
      // Reescrever the panel takes the foco near: returns to the button equivalente.
      const selector = focusSelector(el, document.activeElement);
      if (fingerInPanel === null) write(el, item.html);
      if (selector) /** @type {HTMLElement | null} */ (el.querySelector(selector))?.focus({ preventScroll: true });
    } else write(el, item.html);
  }
  if (item.hidden != null) el.hidden = item.hidden;
  if (item.disconnected != null) /** @type {HTMLButtonElement} */ (el).disabled = item.disconnected;
  for (const [className, on] of item.classes ?? []) el.classList.toggle(className, on);
  for (const [className, on] of item.on_parent ?? []) barParent(el)?.classList.toggle(className, on);
  if (item.height != null) el.style.height = item.height;
  for (const [name, value] of item.attributes ?? []) el.setAttribute(name, value);
}

/** The buttons marcados (`aria-pressed`), the maps and the speed, as the answer the sends. */
/** @param {Buttons} b */
function markButtons(b) {
  for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('[data-tool], [data-group]'))) {
    const { tool, group } = button.dataset;
    if (tool !== undefined) {
      // Inside of #cards only is worth the tool escolhida; outside, the that the answer mark.
      const marked = tool === b.tool || (!button.closest('#cards') && b.tools.includes(tool));
      button.setAttribute('aria-pressed', String(marked));
    } else button.setAttribute('aria-pressed', String(b.groups.includes(group)));
  }
  for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('[data-map]'))) {
    const m = b.maps.find((x) => x.name === button.dataset.map);
    if (!m) continue;
    button.dataset.label ??= button.textContent;
    button.hidden = m.hidden;
    button.disabled = m.missing != null;
    write(button, button.disabled ? `${button.dataset.label}<small>${m.missing}</small>` : m.problem ? `${button.dataset.label}<i class="point-problem" aria-label="${text('shell.map.problem')}"></i>` : button.dataset.label);
    button.setAttribute('aria-pressed', String((button.dataset.map || null) === (b.map ?? null)));
  }
  markSpeed(b.speed);
}

/** `aria-pressed` of the buttons of speed. */
/** @param {number} next */
export function markSpeed(next) {
  for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('[data-speed]'))) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.speed) === next));
  }
}

/**
 * Writes a drawing whole: the map (update, mark, districts, cars, animate), the elements, the buttons and,
 * by last, the coverage (overlay). `d` is { r, grid, flow }: the answer lida, and the grid and the flow in bytes.
 */
/** @param {{ r: ScreenResponse, grid?: Uint8Array, flow?: Uint8Array, gridNew?: boolean, flowNew?: boolean }} drawing @param {CityMap} map */
export function writeScreen({ r, grid, flow, gridNew = true, flowNew = true }, map) {
  const m = r.map;
  map.update({ ...m.update, ...(gridNew && grid ? { grid } : {}) });
  map.mark(m.mark && { area: withoutDirection(m.mark.area), bad: m.mark.bad });
  map.districts(m.districts);
  if (flowNew && flow) map.cars(flow);
  map.animate(m.animate.hour, m.animate.routes, r.buttons.speed ? 1000 / r.buttons.speed : 0);
  // The buttons marcados leave after of the options and before of the panel, as in the game.js: a button that the panel brings
  // only stays marked in the drawing following.
  let marked = false;
  for (const item of r.elements) {
    if (!marked && item.id === 'button-maps') {
      markButtons(r.buttons);
      marked = true;
    }
    apply(item);
  }
  if (!marked) markButtons(r.buttons);
  map.overlay(m.overlay);
}

/** The mark area as Rust sends it, without the null `direction` only the drag uses (the map does not read it).
 * @param {(Rectangle & { direction?: [number, number] | null }) | null | undefined} a
 * @returns {Rectangle | null | undefined}
 */
const withoutDirection = (a) => (a && a.direction === null ? { l0: a.l0, c0: a.c0, l1: a.l1, c1: a.c1 } : a);

/** Hides the list of maps (`close_maps` and the clicks outside of it). */
/** @param {boolean} open */
export function openMenu(open) {
  $('list-maps').hidden = !open;
  $('button-maps').setAttribute('aria-expanded', String(open));
}

/**
 * Dialog of `dialog`: the buttons are `[label, action, keep]`; who not keeps closes the dialog before of the action.
 */
/** @param {string} title @param {string} text @param {[string, () => void, boolean?][]} buttons */
export function dialog(title, text, buttons) {
  const d = /** @type {HTMLDialogElement} */ ($('dialog'));
  $('dialog-title').textContent = title;
  $('dialog-text').textContent = text;
  $('dialog-buttons').replaceChildren(
    ...buttons.map(([label, action, keep]) => {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = () => {
        if (!keep) d.close();
        action();
      };
      return button;
    }),
  );
  if (!d.open) d.showModal();
}

/** The tap in the panel safe the reescrita until the finger leave (the end of the tap unlocks with a adiamento). */
export function connectPanel() {
  $('panel').addEventListener('pointerdown', (event) => (fingerInPanel = event.pointerId));
  const release = (/** @type {{ pointerId: number }} */ { pointerId }) => {
    if (pointerId === fingerInPanel) fingerInPanel = null;
  };
  for (const end of ['pointerup', 'pointercancel']) {
    addEventListener(end, (event) => setTimeout(() => release(/** @type {PointerEvent} */ (event))));
  }
  $('dialog').addEventListener('cancel', (event) => event.preventDefault());
}

/** Unlocks the tap in the panel when the click of it already passed (used by the click of the document). */
/** @param {{ pointerId: number }} event */
export const releasePanel = ({ pointerId }) => {
  if (pointerId === fingerInPanel) fingerInPanel = null;
};
