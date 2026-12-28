// Dock in 6 pilares connected to state-hud.js; at sub-tabs vivem inside of #options.
import { setHudState, getHudState } from './state-hud.js?v=2dd1fc5';
import { connectSwipe, connectSwipeMenu, pageOfSwipe } from './sheet.js?v=2dd1fc5';
import { paintArt } from './card-art.js?v=2dd1fc5';

const $ = (id) => document.getElementById(id);

export function connectDock() {
  const nav = document.querySelector('nav[aria-label="Ferramentas"]');
  if (!nav) return;

  // Pílula of speed of referência: tap in active cicla 1→2→4→1
  // (pausado, ela shows 1× e tap retoma). Os botões continuam os
  // mesmos pro resto of game; só a apresentação é one pílula só.
  $('time')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-speed]');
    if (!btn || btn.dataset.speed === '0' || btn.getAttribute('aria-pressed') !== 'true') return;
    const next = { 1: '2', 2: '4', 4: '1' }[btn.dataset.speed];
    e.stopPropagation();
    document.querySelector(`[data-speed="${next}"]`)?.click();
  }, true);
  // Supressão with deadline: if o click of gesture não vier (dedo saiu of
  // botão), o próximo tap of verdade não é engolido.
  let suppressUntil = 0;
  nav.addEventListener('click', (e) => {
    if (performance.now() < suppressUntil) {
      suppressUntil = 0; e.preventDefault(); e.stopPropagation(); return;
    }
    const btn = e.target.closest('button[data-pillar]');
    if (!btn) return;
    const pillar = btn.dataset.pillar;
    setHudState({ pillar: getHudState().pillar === pillar ? null : pillar, eyedropper: false });
  }, true);
  // Sobe/falls lives in botões of categoria (Luiz): swipe pra up num
  // botão of dock rises o menu daquela categoria; pra low falls/fecha.
  // Toque continua alternando, como always.
  let gesture = null;
  nav.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('button[data-pillar]');
    if (!btn) return;
    gesture = { id: e.pointerId, btn, x: e.clientX, y: e.clientY, t: performance.now() };
  });
  // O botão segue o dedo one little: o gesture if anuncia before of valer.
  nav.addEventListener('pointermove', (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dy = e.clientY - gesture.y;
    const dx = e.clientX - gesture.x;
    gesture.btn.style.transform = Math.abs(dy) > Math.abs(dx)
      ? `translateY(${Math.max(-14, Math.min(14, dy * 0.45))}px)` : '';
  });
  const release = (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dy = e.clientY - gesture.y;
    const dx = e.clientX - gesture.x;
    const v = dy / Math.max(1, performance.now() - gesture.t);
    const btn = gesture.btn;
    const pillar = btn.dataset.pillar;
    gesture = null;
    btn.style.transform = '';
    if (e.type === 'pointercancel') return;
    if (Math.abs(dy) < 28 && Math.abs(v) < 0.4) return; // tap: click decide
    if (Math.abs(dx) > Math.abs(dy)) return;
    // Clique sintético opens/fecha pelo path normal (state + command
    // pro núcleo); o click real of gesture é engolido soon after.
    const click = (b) => { suppressUntil = 0; b.click(); suppressUntil = performance.now() + 250; };
    suppressUntil = performance.now() + 250;
    navigator.vibrate?.(8);
    const options = $('options');
    const current = getHudState().pillar;
    if (dy < 0 || v < -0.4) { // rises: opens a categoria e expande
      if (current !== pillar) click(btn);
      options?.classList.remove('sheet-mini');
      if (options) options.dataset.sheet = 'open';
    } else if (current) { // falls: fecha o menu open
      const open = nav.querySelector(`button[data-pillar="${current}"]`);
      if (open) click(open); else setHudState({ pillar: null });
    }
  };
  nav.addEventListener('pointerup', release);
  nav.addEventListener('pointercancel', release);
}

/** Cabeçalho of sheet (só close, without título) e barra of satisfação.
    O HTML of sheet vem of Rust e é reescrito; o cabeçalho é of casca e
    return a each reescrita. Fechar = clear o pilar (same that tap nele). */
export function connectSheet() {
  const options = $('options');
  let lastPending = false;
  const tabs = () => [...options.querySelectorAll('.sub-tabs button[data-tab]')];
  // Indicador of página: one point per subcategoria, active lit.
  const paintPages = () => {
    const list = tabs();
    let points = options.querySelector('.sheet-pages');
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
    // Sem título: a categoria já está in dock e in sub-tab active; o espaço
    // return pros cartões. Só o close, in corner.
    const div = document.createElement('div');
    div.className = 'sheet-head';
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'sheet-handle';
    handle.setAttribute('aria-label', 'Arraste para subir ou descer o menu');
    handle.setAttribute('aria-expanded', String(!options.classList.contains('sheet-mini')));
    div.append(handle);
    // Fechar é o same tap no pilar open: o state alone não fecha, quem
    // fecha o sheet é o Rust ao receber o data-group de novo.
    const closeSheet = () => {
      const current = getHudState().pillar;
      const open = current && document.querySelector(`nav button[data-pillar="${current}"]`);
      if (open) open.click(); else setHudState({ pillar: null });
    };
    connectSwipe(options, div, closeSheet);
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'sheet-close';
    x.setAttribute('aria-label', 'Fechar');
    x.textContent = '✕';
    x.onclick = closeSheet;
    div.append(x);
    options.prepend(div);
    paintPages();
    paintArt(options);
  };
  new MutationObserver(head).observe(options, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  // Swipe in corpo of menu navega como páginas: subcategoria next/
  // previous; in edge, continua pra categoria neighbor of dock (voltando,
  // cai in última subcategoria dela). Sem return circular: ponta é ponta.
  connectSwipeMenu(options, (direction) => {
    const list = tabs();
    const active = Math.max(0, list.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    const target = pageOfSwipe(direction * -100, 0, active, Math.max(1, list.length));
    if (list.length && target !== active) { list[target].click(); return; }
    const pillars = [...document.querySelectorAll('nav button[data-pillar][data-group]')];
    const i = pillars.findIndex((b) => b.dataset.pillar === getHudState().pillar);
    const neighbor = pillars[i + direction];
    if (!neighbor) return;
    lastPending = direction < 0;
    neighbor.click();
  });
  // Painel (Finanças etc.) também falls/rises pelo cabeçalho; close
  // arrastando é o same Fechar of always.
  const panel = $('panel');
  const panelHead = panel?.querySelector('header');
  if (panel && panelHead) {
    panelHead.classList.add('sheet-head-panel');
    panelHead.tabIndex = 0;
    panelHead.setAttribute('aria-label', 'Arraste para subir ou descer o painel');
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
