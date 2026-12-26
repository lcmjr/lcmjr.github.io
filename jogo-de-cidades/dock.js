// Dock em 2 níveis: 6 pilares fixos + sub-barra contextual ligada ao estado-hud.js.
import { PILARES } from './catalogo.js?v=cfa8d96';
import { assinarEstadoHud, definirEstadoHud, obterEstadoHud } from './estado-hud.js?v=cfa8d96';

const $ = (id) => document.getElementById(id);

export function ligarDock({ mandar }) {
  const nav = document.querySelector('nav[aria-label="Ferramentas"]');
  const subBarra = $('dock-subbarra');
  if (!nav || !subBarra) return;

  const renderizarSubBarra = (estado) => {
    const pilar = PILARES.find((p) => p.id === estado.pilar);
    if (!pilar || !pilar.subAbas || pilar.subAbas.length === 0) {
      subBarra.hidden = true;
      subBarra.replaceChildren();
      return;
    }
    subBarra.hidden = false;
    const botoes = [];
    for (const aba of pilar.subAbas) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = aba.rotulo;
      b.setAttribute('aria-pressed', String(estado.subAba === aba.id));
      b.onclick = () => {
        const atual = obterEstadoHud().subAba;
        definirEstadoHud({ subAba: atual === aba.id ? null : aba.id });
        if (pilar.grupo) mandar({ tipo: 'botao', dados: { grupo: pilar.grupo } });
      };
      botoes.push(b);
    }
    subBarra.replaceChildren(...botoes);
  };

  assinarEstadoHud((estado) => {
    for (const btn of nav.querySelectorAll('button[data-pilar]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.pilar === estado.pilar));
    }
    renderizarSubBarra(estado);
  });
}
