// Cartões das usinas de energia: gás, carvão e eólica. As contas vêm do núcleo.
import { dinheiro, moradores } from './textos.js?v=414dda2';

// [ferramenta, nome curto, a favor, contra].
const CARTOES = [
  ['Energia', 'Gás', 'Sem fumaça', 'Custa mais que a eólica'],
  ['Carvao', 'Carvão', 'Rende muito', 'Polui: afasta moradores'],
  ['Eolica', 'Eólica', 'Custa pouco', 'Rende menos na chuva'],
];

/** As três usinas, abaixo do serviço de energia. */
export function cartoesDeEnergia(e) {
  const cartoes = CARTOES.map(([ferramenta, nome, favor, contra]) => {
    // O gás é o modelo padrão do serviço de energia.
    const m = e.energia.find((m) => m.modelo === (ferramenta === 'Energia' ? 'Padrao' : ferramenta));
    const exigidos = m.ativo ? '' : `<small>${moradores(m.desbloqueio)}</small>`;
    return `<button data-ferramenta="${ferramenta}"${m.ativo ? '' : ' disabled'}>${nome}<small>${dinheiro(m.custo)}</small>
      <small>+ ${favor}</small><small>− ${contra}</small>${exigidos}</button>`;
  }).join('');
  return `<div id="cartoes" role="group" aria-label="Usinas de energia">${cartoes}</div>`;
}
