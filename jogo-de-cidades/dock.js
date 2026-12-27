// Dock em 6 pilares ligado ao estado-hud.js; as sub-abas vivem dentro de #opcoes.
import { definirEstadoHud, obterEstadoHud } from './estado-hud.js?v=906accd';

const $ = (id) => document.getElementById(id);

export function ligarDock() {
  const nav = document.querySelector('nav[aria-label="Ferramentas"]');
  const subBarra = $('dock-subbarra');
  if (subBarra) {
    subBarra.hidden = true;
    subBarra.replaceChildren();
  }
  if (!nav) return;

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-pilar]');
    if (!btn) return;
    const pilar = btn.dataset.pilar;
    definirEstadoHud({ pilar: obterEstadoHud().pilar === pilar ? null : pilar, contaGotas: false });
  });
}
