// Textos do rio e da água: cartões, prévia e painéis. As contas vêm do núcleo.
import { NOMES, inteiro, dinheiro, meses, moradores, porCento } from './textos.js?v=414dda2';

const linhas = (itens) =>
  `<dl>${itens.map(([nome, valor]) => `<div><dt>${nome}</dt><dd>${valor}</dd></div>`).join('')}</dl>`;

// [ferramenta, nome curto, a favor, contra].
const CARTOES = [
  ['Agua', 'Poço', 'Nunca seca', 'Rende pouco'],
  ['Captacao', 'Captação no rio', 'Rende muito', 'Sente a seca'],
  ['Reservatorio', 'Reservatório', 'Guarda a sobra', 'Não produz'],
];

/** Os três modelos de água, abaixo dos serviços. */
export function cartoesDeAgua(e) {
  const poco = e.servicos.find((s) => s.tipo === 'Agua');
  const cartoes = CARTOES.map(([ferramenta, nome, favor, contra]) => {
    const m = e.rio.modelos.find((m) => m.modelo === ferramenta) ?? poco;
    const exigidos = m.ativo ? '' : `<small>${moradores(m.desbloqueio)}</small>`;
    return `<button data-ferramenta="${ferramenta}"${m.ativo ? '' : ' disabled'}>${nome}<small>${dinheiro(m.custo)}</small>
      <small>+ ${favor}</small><small>− ${contra}</small>${exigidos}</button>`;
  }).join('');
  const adutora =
    e.rede.meses === null
      ? ''
      : `<button data-ferramenta="Adutora">Adutora<small>${dinheiro(e.rede.adutora_custo)} por trecho de rua</small><small>Toda rua já tem cano. Este é o cano grosso, para onde ele enche.</small><small>Segure numa rua para pôr nela toda.</small></button>`;
  return `<div id="cartoes" role="group" aria-label="Modelos de água">${cartoes}${adutora}</div>`;
}

const [chuva, seca, estiagem] = [0, 1, 2];

const trocar = (n) => (n === 1 ? '1 trecho' : `${n} trechos`);

/** O painel dos canos, aberto pelo aviso: o problema e a obra que resolve, em um toque. */
export function painelDaRede(e) {
  const { meses: faltam, trechos, custo, secos } = e.rede;
  let html = faltam ? `<p>Em ${meses(faltam)} os canos passam a ter limite.</p>` : '';
  if (secos.length) html += `<p class="negativo">${secos.length} lotes sem água não recebem gente.</p>`;
  if (trechos.length) {
    const falta = custo > e.caixa;
    html += `<p>${trocar(trechos.length)} onde passa mais água do que o cano aguenta. Com adutora cabe.</p>
      <div class="botoes"><button class="principal" data-acao="adutoras"${falta ? ' disabled' : ''}>Trocar por adutora · ${dinheiro(custo)}</button></div>`;
    if (falta) html += '<p>Sem caixa para tudo: a ferramenta Adutora troca um trecho por vez.</p>';
  } else html += '<p>Nenhum trecho precisa de adutora.</p>';
  return ['Canos', html];
}

/** O que a prévia diz além do custo. */
export function textoDaPrevia(e, ferramenta, rende) {
  if (ferramenta === 'Reservatorio') {
    return `guarda ${inteiro.format(e.rio.guarda)} e solta até ${inteiro.format(e.rio.solta)} por mês`;
  }
  return `rende ${inteiro.format(rende[chuva])} na chuva, ${inteiro.format(rende[seca])} na seca e ${inteiro.format(rende[estiagem])} na estiagem`;
}

/** O corpo do painel da captação e do reservatório. */
export function textoDoModelo(e, p) {
  if (p.modelo === 'Reservatorio') {
    const { guardada, cabe } = e.rio.reservatorio;
    return `<p>Guardado na cidade: ${inteiro.format(guardada)} de ${inteiro.format(cabe)} unidades.</p>
      <p>${NOMES[p.modelo]} enche com a sobra e solta na falta, até ${inteiro.format(e.rio.solta)} por mês.</p>`;
  }
  return `<p>Pode tirar hoje ${inteiro.format(p.hoje)} unidades.</p><p>Quanto soma à água da cidade:</p>${linhas(
    ['Na chuva', 'Na seca', 'Na estiagem'].map((nome, n) => [nome, inteiro.format(p.rende[n])]),
  )}`;
}

/** Tocar na água: a estação e quanto corre naquela linha. */
export function painelDoRio(e, linha) {
  const { estacao, meses: faltam, vazao, seco, margem } = e.rio;
  let html = linhas([
    ['Estação', estacao.toLowerCase()],
    ['Acaba em', meses(faltam)],
    ['Água aqui', `${porCento(vazao[linha])} do normal`],
  ]);
  if (vazao[linha] < seco) {
    html += `<p class="negativo">Trecho seco: sobra pouca água para as captações daqui para baixo, e quem mora até ${margem} quadradinhos da margem reclama.</p>`;
  }
  html += '<p>Rio: não se demole. A ferramenta Rua abre uma ponte.</p>';
  return ['Rio', html];
}
