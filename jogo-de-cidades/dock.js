// Dock in 6 pilares connected to state-hud.js; at sub-tabs vivem inside of #options.
import { setHudState, getHudState } from './state-hud.js?v=e738c89';
import { connectSwipe, connectSwipeMenu, pageOfSwipe } from './sheet.js?v=e738c89';
import { paintArt } from './card-art.js?v=e738c89';
import { text } from './locale.js?v=e738c89';

const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

export function connectDock() {
  const nav = /** @type {HTMLElement | null} */ (document.querySelector('#dock'));
  if (!nav) return;

  // Pill of speed of reference: tap in active cicla 1→2→4→1
  // (pausado, it shows 1× and tap retoma). The buttons continue the
  // mesmos pro rest of game; only the presentation is one pill only.
  $('time')?.addEventListener('click', (e) => {
    const btn = /** @type {HTMLButtonElement | null} */ (/** @type {Element} */ (e.target).closest('button[data-speed]'));
    if (!btn || btn.dataset.speed === '0' || btn.getAttribute('aria-pressed') !== 'true') return;
    const next = { 1: '2', 2: '4', 4: '1' }[btn.dataset.speed];
    e.stopPropagation();
    /** @type {HTMLButtonElement | null} */ (document.querySelector(`[data-speed="${next}"]`))?.click();
  }, true);
  // Suppression with deadline: if the click of gesture not vier (finger left of
  // button), the next tap of verdade not is engolido.
  let suppressUntil = 0;
  nav.addEventListener('click', (e) => {
    if (performance.now() < suppressUntil) {
      suppressUntil = 0; e.preventDefault(); e.stopPropagation(); return;
    }
    const btn = /** @type {HTMLButtonElement | null} */ (/** @type {Element} */ (e.target).closest('button[data-pillar]'));
    if (!btn) return;
    const pillar = btn.dataset.pillar;
    setHudState({ pillar: getHudState().pillar === pillar ? null : pillar, eyedropper: false });
  }, true);
  // Rises/falls lives in buttons of category (Luiz): swipe to up num
  // button of dock rises the menu daquela category; to low falls/closes.
  // Tap continues alternando, as always.
  let gesture = null;
  nav.addEventListener('pointerdown', (e) => {
    const btn = /** @type {HTMLButtonElement | null} */ (/** @type {Element} */ (e.target).closest('button[data-pillar]'));
    if (!btn) return;
    gesture = { id: e.pointerId, btn, x: e.clientX, y: e.clientY, t: performance.now() };
  });
  // The button follows the finger one little: the gesture if anuncia before of valer.
  nav.addEventListener('pointermove', (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dy = e.clientY - gesture.y;
    const dx = e.clientX - gesture.x;
    gesture.btn.style.transform = Math.abs(dy) > Math.abs(dx)
      ? `translateY(${Math.max(-14, Math.min(14, dy * 0.45))}px)` : '';
  });
  const release = (/** @type {PointerEvent} */ e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dy = e.clientY - gesture.y;
    const dx = e.clientX - gesture.x;
    const v = dy / Math.max(1, performance.now() - gesture.t);
    const btn = gesture.btn;
    const pillar = btn.dataset.pillar;
    gesture = null;
    btn.style.transform = '';
    if (e.type === 'pointercancel') return;
    if (Math.abs(dy) < 28 && Math.abs(v) < 0.4) return; // tap: click decides
    if (Math.abs(dx) > Math.abs(dy)) return;
    // Click synthetic opens/closes by the path normal (state + command
    // pro core); the click real of gesture is engolido soon after.
    const click = (/** @type {HTMLButtonElement} */ b) => { suppressUntil = 0; b.click(); suppressUntil = performance.now() + 250; };
    suppressUntil = performance.now() + 250;
    navigator.vibrate?.(8);
    const options = $('options');
    const current = getHudState().pillar;
    if (dy < 0 || v < -0.4) { // rises: opens the category and expande
      if (current !== pillar) click(btn);
      options?.classList.remove('sheet-mini');
      if (options) options.dataset.sheet = 'open';
    } else if (current) { // falls: closes the menu open
      const open = /** @type {HTMLButtonElement | null} */ (nav.querySelector(`button[data-pillar="${current}"]`));
      if (open) click(open); else setHudState({ pillar: null });
    }
  };
  nav.addEventListener('pointerup', release);
  nav.addEventListener('pointercancel', release);
}

/** Header of sheet (only close, without title) and barra of satisfaction.
    The HTML of sheet comes of Rust and is reescrito; the header is of casca and
    return the each reescrita. Close = clear the pilar (same that tap in it). */
export function connectSheet() {
  const options = $('options');
  let lastPending = false;
  const tabs = () => [.../** @type {NodeListOf<HTMLButtonElement>} */ (options.querySelectorAll('.sub-tabs button[data-tab]'))];
  // Indicador of page: one point per subcategoria, active lit.
  const paintPages = () => {
    const list = tabs();
    let points = /** @type {HTMLElement | null} */ (options.querySelector('.sheet-pages'));
    if (!points) {
      points = document.createElement('span');
      points.className = 'sheet-pages';
      points.setAttribute('aria-hidden', 'true');
      options.querySelector('.sheet-head')?.prepend(points);
    }
    const active = list.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    points.replaceChildren(...list.map((_, i) => {
      const p = document.createElement('i');
      if (i === active) p.className = 'active';
      return p;
    }));
    points.hidden = list.length < 2;
  };
  const head = () => {
    if (options.hidden) return;
    if (lastPending && tabs().length) {
      lastPending = false;
      tabs().at(-1).click();
    }
    if (options.querySelector('.sheet-head')) { paintPages(); paintArt(options); return; }
    // Without title: the category already is in dock and in sub-tab active; the space
    // return pros cards. Only the close, in corner.
    const div = document.createElement('div');
    div.className = 'sheet-head';
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'sheet-handle';
    handle.setAttribute('aria-label', text('shell.dock.drag_menu'));
    handle.setAttribute('aria-expanded', String(!options.classList.contains('sheet-mini')));
    div.append(handle);
    // Closing is the same tap on the open pillar: state alone does not
    // close the sheet; Rust closes it when the group button is tapped again.
    const closeSheet = () => {
      const current = getHudState().pillar;
      const open = current && /** @type {HTMLButtonElement | null} */ (document.querySelector(`nav button[data-pillar="${current}"]`));
      if (open) open.click(); else setHudState({ pillar: null });
    };
    connectSwipe(options, div, closeSheet);
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'sheet-close';
    x.setAttribute('aria-label', text('shell.close'));
    x.textContent = '✕';
    x.onclick = closeSheet;
    div.append(x);
    options.prepend(div);
    paintPages();
    paintArt(options);
  };
  new MutationObserver(head).observe(options, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  // Swipe in body of menu navega as pages: subcategoria next/
  // previous; in edge, continues to category neighbor of dock (voltando,
  // falls in last subcategoria of it). Without return circular: ponta is ponta.
  connectSwipeMenu(options, (direction) => {
    const list = tabs();
    const active = Math.max(0, list.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    const target = pageOfSwipe(direction * -100, 0, active, Math.max(1, list.length));
    if (list.length && target !== active) { list[target].click(); return; }
    const pillars = [.../** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('nav button[data-pillar][data-group]'))];
    const i = pillars.findIndex((b) => b.dataset.pillar === getHudState().pillar);
    const neighbor = pillars[i + direction];
    if (!neighbor) return;
    lastPending = direction < 0;
    neighbor.click();
  });
  // Panel (Finances etc.) also falls/rises by the header; close
  // arrastando is the same Close of always.
  const panel = $('panel');
  const panelHead = /** @type {HTMLElement | null | undefined} */ (panel?.querySelector('header'));
  if (panel && panelHead) {
    panelHead.classList.add('sheet-head-panel');
    panelHead.tabIndex = 0;
    panelHead.setAttribute('aria-label', text('shell.dock.drag_panel'));
    panelHead.setAttribute('aria-expanded', 'true');
    connectSwipe(panel, panelHead, () => $('close')?.click());
  }
  const sat = $('satisfaction');
  const bar = $('satisfaction-bar');
  if (sat && bar) {
    const paint = () => {
      const n = parseInt(sat.textContent, 10);
      bar.style.width = Number.isFinite(n) ? `${Math.max(0, Math.min(100, n))}%` : '0';
      bar.style.background = n >= 70 ? '#2e9e5b' : n >= 45 ? '#e8a13a' : '#d93a2b';
    };
    new MutationObserver(paint).observe(sat, { childList: true, characterData: true, subtree: true });
    paint();
  }
}
