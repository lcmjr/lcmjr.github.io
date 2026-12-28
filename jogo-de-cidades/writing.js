// O que escreve no DOM a partir da resposta do Rust: elementos, botões marcados, mapas, velocidade e diálogos.
// Só mexe no que muda (texto, html e atributos), para não perder foco nem toque.

const $ = (id) => document.getElementById(id);

/** Quando o dedo está no painel, o corpo não é reescrito: o toque trocaria o botão e perderia o clique. */
let fingerInPanel = null; // pointerId

/** Só reescreve quando muda, para não perder foco nem toque a cada dia. */
export function write(element, html) {
  if (element.dataset.html === html) return;
  element.dataset.html = html;
  element.innerHTML = html;
}

// A classe da barra vai no `span` que a contém; a de demand-high, no pai direto.
const barParent = (el) => (el.id === 'demand-high' ? el.parentElement : el.closest('span'));
const escape = (s) => s.replace(/["\\]/g, '\\$&');
const FOCUS_ATTRIBUTES = ['action', 'tool', 'branch', 'politica', 'district'];

function focusSelector(el, active) {
  if (!active || !el.contains(active)) return null;
  if (active.ariaLabel) return `[aria-label="${escape(active.ariaLabel)}"]`;
  const parts = FOCUS_ATTRIBUTES.filter((k) => active.dataset?.[k] !== undefined).map(
    (k) => `[data-${k}="${escape(active.dataset[k])}"]`,
  );
  return parts.length ? parts.join('') : null;
}

/** Um `Element` do Rust: só os campos presentes são escritos. */
function apply(item) {
  const el = $(item.id);
  if (!el) return;
  if (item.text != null && el.textContent !== item.text) el.textContent = item.text;
  if (item.id === 'balance' && item.text != null) el.classList.toggle('negative', item.text.trim().startsWith('-'));
  if (item.html != null) {
    if (item.id === 'panel-body') {
      // Reescrever o painel leva o foco junto: volta ao botão equivalente.
      const selector = focusSelector(el, document.activeElement);
      if (fingerInPanel === null) write(el, item.html);
      if (selector) el.querySelector(selector)?.focus({ preventScroll: true });
    } else write(el, item.html);
  }
  if (item.hidden != null) el.hidden = item.hidden;
  if (item.disconnected != null) el.disabled = item.disconnected;
  for (const [className, on] of item.classes ?? []) el.classList.toggle(className, on);
  for (const [className, on] of item.on_parent ?? []) barParent(el)?.classList.toggle(className, on);
  if (item.height != null) el.style.height = item.height;
  for (const [name, value] of item.attributes ?? []) el.setAttribute(name, value);
}

/** Os botões marcados (`aria-pressed`), os mapas e a velocidade, como a resposta os manda. */
function markButtons(b) {
  for (const button of document.querySelectorAll('[data-tool], [data-group]')) {
    const { tool, group } = button.dataset;
    if (tool !== undefined) {
      // Dentro de #cards só vale a ferramenta escolhida; fora, as que a resposta marca.
      const marked = tool === b.tool || (!button.closest('#cards') && b.tools.includes(tool));
      button.setAttribute('aria-pressed', marked);
    } else button.setAttribute('aria-pressed', b.groups.includes(group));
  }
  for (const button of document.querySelectorAll('[data-map]')) {
    const m = b.maps.find((x) => x.name === button.dataset.map);
    if (!m) continue;
    button.dataset.label ??= button.textContent;
    button.hidden = m.hidden;
    button.disabled = m.missing != null;
    write(button, button.disabled ? `${button.dataset.label}<small>${m.missing}</small>` : m.problem ? `${button.dataset.label}<i class="point-problem" aria-label="com problema"></i>` : button.dataset.label);
    button.setAttribute('aria-pressed', String((button.dataset.map || null) === (b.map ?? null)));
  }
  markSpeed(b.speed);
}

/** `aria-pressed` dos botões de velocidade. */
export function markSpeed(next) {
  for (const button of document.querySelectorAll('[data-speed]')) {
    button.setAttribute('aria-pressed', Number(button.dataset.speed) === next);
  }
}

/**
 * Escreve um desenho inteiro: o mapa (update, mark, districts, cars, animate), os elementos, os botões e,
 * por último, a cobertura (overlay). `d` é { r, grid, flow }: a resposta lida, e a grid e o flow em bytes.
 */
export function writeScreen({ r, grid, flow, gridNew = true, flowNew = true }, map) {
  const m = r.map;
  map.update({ ...m.update, ...(gridNew && grid ? { grid } : {}) });
  map.mark(m.mark && { area: withoutDirection(m.mark.area), bad: m.mark.bad });
  map.districts(m.districts);
  if (flowNew && flow) map.cars(flow);
  map.animate(m.animate.hour, m.animate.routes, r.buttons.speed ? 1000 / r.buttons.speed : 0);
  // Os botões marcados saem depois das opções e antes do painel, como no game.js: um botão que o painel traz
  // só fica marcado no desenho seguinte.
  let marked = false;
  for (const item of r.elements) {
    if (!marked && item.id === 'button-maps') {
      markButtons(r.buttons);
      marked = true;
    }
    apply(item);
  }
  if (!marked) markButtons(r.buttons);
  map.overlay(m.overlay && 'area' in m.overlay ? { ...m.overlay, area: withoutDirection(m.overlay.area) } : m.overlay);
}

/** A área como o Rust a manda, sem o `direction` nulo que só o arrasto usa (o mapa não o lê). */
const withoutDirection = (a) => (a && a.direction === null ? { l0: a.l0, c0: a.c0, l1: a.l1, c1: a.c1 } : a);

/** Esconde a lista de mapas (`close_maps` e os cliques fora dela). */
export function openMenu(open) {
  $('list-maps').hidden = !open;
  $('button-maps').setAttribute('aria-expanded', open);
}

/**
 * Diálogo de `dialog`: os botões são `[label, action, keep]`; quem não mantém fecha o diálogo antes da ação.
 */
export function dialog(title, text, buttons) {
  const d = $('dialog');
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

/** O toque no painel segura a reescrita até o dedo sair (o fim do toque libera com um adiamento). */
export function connectPanel() {
  $('panel').addEventListener('pointerdown', (event) => (fingerInPanel = event.pointerId));
  const release = ({ pointerId }) => {
    if (pointerId === fingerInPanel) fingerInPanel = null;
  };
  for (const end of ['pointerup', 'pointercancel']) {
    addEventListener(end, (event) => setTimeout(() => release(event)));
  }
  $('dialog').addEventListener('cancel', (event) => event.preventDefault());
}

/** Libera o toque no painel quando o clique dele já passou (usado pelo clique do documento). */
export const releasePanel = ({ pointerId }) => {
  if (pointerId === fingerInPanel) fingerInPanel = null;
};
