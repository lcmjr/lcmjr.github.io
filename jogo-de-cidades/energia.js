// Cartões das usinas de energia: gás, carvão e eólica. As contas vêm do núcleo.
import { dinheiro, moradores } from './textos.js?v=2be18ae';

// [ferramenta, nome curto, a favor, contra].
const CARTOES = [
  ['Energia', 'Gás', 'Sem fumaça', 'Custa mais que a eólica'],
  ['Carvao', 'Carvão', 'Rende muito', 'Polui: afasta moradores'],
  ['Eolica', 'Eólica', 'Custa pouco', 'Rende menos na chuva'],
];

/** A subestação e a linha, depois das usinas: a luz que não chega pela rua. */
function cartoesDeLuz(e) {
  const sub = e.energia.find((m) => m.modelo === 'Subestacao');
  const exigidos = sub.ativo ? '' : `<small>${moradores(sub.desbloqueio)}</small>`;
  return `<button data-ferramenta="Subestacao"${sub.ativo ? '' : ' disabled'}>Subestação<small>${dinheiro(sub.custo)}</small>
      <small>+ Leva luz aos lotes longe da usina</small>${exigidos}</button>
    <button data-ferramenta="Linha">Linha de luz<small>${dinheiro(e.luz.linha_custo)} por quadradinho</small>
      <small>Liga uma usina a uma subestação</small></button>`;
}

/** As três usinas, abaixo do serviço de energia, e a luz por linha. */
export function cartoesDeEnergia(e) {
  const cartoes = CARTOES.map(([ferramenta, nome, favor, contra]) => {
    // O gás é o modelo padrão do serviço de energia.
    const m = e.energia.find((m) => m.modelo === (ferramenta === 'Energia' ? 'Padrao' : ferramenta));
    const exigidos = m.ativo ? '' : `<small>${moradores(m.desbloqueio)}</small>`;
    return `<button data-ferramenta="${ferramenta}"${m.ativo ? '' : ' disabled'}>${nome}<small>${dinheiro(m.custo)}</small>
      <small>+ ${favor}</small><small>− ${contra}</small>${exigidos}</button>`;
  }).join('');
  return `<div id="cartoes" role="group" aria-label="Usinas de energia">${cartoes}${cartoesDeLuz(e)}</div>`;
}
