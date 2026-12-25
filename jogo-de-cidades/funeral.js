// Textos do cemitério e do crematório: cartões e painéis. As contas vêm do núcleo.
import { inteiro, dinheiro, moradores, meses } from './textos.js?v=feb5153';

// [ferramenta, nome, a favor, contra].
const CARTOES = [
  ['Saude', 'Posto de saúde', 'Atende doentes', 'Não enterra'],
  ['Cemiterio', 'Cemitério', 'Alegra a vizinhança', 'Enche'],
  ['Crematorio', 'Crematório', 'Nunca enche', 'Mais caro'],
  ['Parque', 'Parque', 'Valoriza os lotes em volta', 'Custa manutenção'],
];

/** O posto, o cemitério e o crematório, abaixo dos serviços. */
export function cartoesDaSaude(e) {
  const posto = e.servicos.find((s) => s.tipo === 'Saude');
  const cartoes = CARTOES.map(([ferramenta, nome, favor, contra]) => {
    const m = e.funeral.modelos.find((m) => m.modelo === ferramenta) ?? posto;
    const exigidos = m.ativo ? '' : `<small>${moradores(m.desbloqueio)}</small>`;
    return `<button data-ferramenta="${ferramenta}"${m.ativo ? '' : ' disabled'}>${nome}<small>${dinheiro(m.custo)}</small>
      <small>+ ${favor}</small><small>− ${contra}</small>${exigidos}</button>`;
  }).join('');
  return `<div id="cartoes" role="group" aria-label="Prédios de saúde">${cartoes}</div>`;
}

/** O corpo do painel do cemitério e do crematório. */
export function textoDoFunerario(e, p) {
  const { sem_destino, meses_da_cova, modelos } = e.funeral;
  const falta = sem_destino
    ? `<p class="negativo">${inteiro.format(sem_destino)} mortos ficaram sem destino no último mês.</p>`
    : '';
  // Com o rabecão: quantos levam por viagem e quanto o prédio leva no mês.
  const frota = p.frota?.carga ? p.frota : null;
  const rabecao = frota
    ? `<p>${inteiro.format(frota.veiculos)} rabecões, ${inteiro.format(frota.carga)} mortos por viagem. Leva ${inteiro.format(Math.round(frota.recolhido / 1000))} dos mortos do último mês.</p>${
        frota.sem_horas ? '<p class="negativo">Os rabecões rodam demais: construa mais perto.</p>' : ''
      }`
    : '';
  if (p.modelo === 'Cemiterio') {
    const [ocupadas, total] = p.covas;
    return `<p>${inteiro.format(ocupadas)} de ${inteiro.format(total)} covas ocupadas. Cada uma se libera depois de ${meses(meses_da_cova)}.</p>${rabecao}${falta}`;
  }
  const { capacidade } = modelos.find((m) => m.modelo === p.modelo);
  return `<p>Recebe até ${inteiro.format(capacidade)} mortos por mês e nunca enche.</p>${rabecao}${falta}`;
}
