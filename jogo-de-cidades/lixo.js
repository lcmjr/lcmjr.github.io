// Cartões do lixo: a triagem, o aterro e o incinerador. As contas vêm do núcleo.
import { dinheiro, moradores, meses } from './textos.js?v=2be18ae';

// [ferramenta, nome, a favor, contra]. A triagem é o serviço de lixo: o modelo Padrao.
const CARTOES = [
  ['Lixo', 'Triagem', 'Não solta fumaça', 'Mais caro que o aterro'],
  ['Aterro', 'Aterro', 'Barato', 'Enche e solta fumaça'],
  ['Incinerador', 'Incinerador', 'Gera energia', 'Caro e solta fumaça'],
];

/** A triagem, o aterro e o incinerador, abaixo do serviço de lixo. */
export function cartoesDeLixo(e) {
  const cartoes = CARTOES.map(([ferramenta, nome, favor, contra]) => {
    const m = e.lixo.modelos.find((m) => m.modelo === (ferramenta === 'Lixo' ? 'Padrao' : ferramenta));
    const exigidos = m.ativo ? '' : `<small>${m.desbloqueio ? moradores(m.desbloqueio) : 'Precisa da coleta de lixo'}</small>`;
    return `<button data-ferramenta="${ferramenta}"${m.ativo ? '' : ' disabled'}>${nome}<small>${dinheiro(m.custo)}</small>
      <small>+ ${favor}</small><small>− ${contra}</small>${exigidos}</button>`;
  }).join('');
  return `<div id="cartoes" role="group" aria-label="Destinos do lixo">${cartoes}</div>`;
}

/** O corpo do painel do aterro e do incinerador; o caminhão vem de `coleta` em `paineis.js`. */
export function textoDoLixo(e, p) {
  if (p.modelo === 'Incinerador') {
    return '<p>Queima o lixo que recolhe e gera energia com parte dele.</p>';
  }
  const { meses: faltam, cheio } = p.aterro;
  if (cheio) return '<p class="negativo">Cheio: não recebe mais lixo, mas segue soltando fumaça.</p>';
  if (faltam === null) return '<p>Guarda o lixo que recolhe, até encher. Ainda não recebe lixo.</p>';
  return `<p>Guarda o lixo que recolhe, até encher. Enche em ${meses(faltam)}.</p>`;
}
