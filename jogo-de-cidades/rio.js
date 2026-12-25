// Textos do rio e da água: cartões, prévia e painéis. As contas vêm do núcleo.
import { NOMES, SAIDAS, inteiro, dinheiro, meses, moradores, porCento } from './textos.js?v=6e0c5b3';

const linhas = (itens) =>
  `<dl>${itens.map(([nome, valor]) => `<div><dt>${nome}</dt><dd>${valor}</dd></div>`).join('')}</dl>`;

// [ferramenta, nome curto, a favor, contra].
const CARTOES = [
  ['Agua', 'Poço', 'Nunca seca', 'Rende pouco'],
  ['Captacao', 'Captação no rio', 'Rende muito', 'Sente a seca'],
  ['Reservatorio', 'Reservatório', 'Guarda a sobra', 'Não produz'],
  ['Despejo', 'Despejo', 'Barato', 'Suja o rio'],
  ['Tratamento', 'Tratamento', 'Limpa o rio', 'Caro'],
];

/** Os três modelos de água, abaixo dos serviços. */
export function cartoesDeAgua(e) {
  const poco = e.servicos.find((s) => s.tipo === 'Agua');
  // As saídas de esgoto só aparecem liberadas: antes, a terceira linha cobriria o mapa à toa.
  const visiveis = CARTOES.filter(([f]) => !SAIDAS.includes(f) || e.rio.modelos.some((m) => m.modelo === f && m.ativo));
  const cartoes = visiveis.map(([ferramenta, nome, favor, contra]) => {
    const m = e.rio.modelos.find((m) => m.modelo === ferramenta) ?? poco;
    const exigidos = m.ativo ? '' : `<small>${moradores(m.desbloqueio)}</small>`;
    return `<button data-ferramenta="${ferramenta}"${m.ativo ? '' : ' disabled'}>${nome}<small>${dinheiro(m.custo)}</small>
      <small>+ ${favor}</small><small>− ${contra}</small>${exigidos}</button>`;
  }).join('');
  // Como as saídas: a base só aparece liberada, senão a segunda fileira cobre o mapa na tela estreita.
  const base = e.rede.base_modelo?.ativo ? e.rede.base_modelo : null;
  const cartaoDaBase = base
    ? `<button data-ferramenta="Manutencao">Base de manutenção<small>${dinheiro(base.custo)}</small>
      <small>+ Renova os canos mais velhos sozinha</small><small>− Custa manutenção</small></button>`
    : '';
  const adutora =
    e.rede.meses === null
      ? ''
      : `<button data-ferramenta="Adutora">Adutora<small>${dinheiro(e.rede.adutora_custo)} por trecho de rua</small><small>Toda rua já tem cano. Este é o cano grosso, para onde ele enche.</small><small>Segure numa rua para pôr nela toda.</small></button>`;
  return `<div id="cartoes" role="group" aria-label="Modelos de água">${cartoes}${cartaoDaBase}${adutora}</div>`;
}

const [chuva, seca, estiagem] = [0, 1, 2];

const trocar = (n) => (n === 1 ? '1 trecho' : `${n} trechos`);

/** O painel dos canos, aberto pelo aviso: o problema e a obra que resolve, em um toque. */
export function painelDaRede(e, idade) {
  const { meses: faltam, trechos, custo, secos } = e.rede;
  let html = faltam ? `<p>Em ${meses(faltam)} os canos passam a ter limite.</p>` : '';
  if (secos.length) html += `<p class="negativo">${secos.length} lotes sem água não recebem gente.</p>`;
  const pior = e.rede.pior_bloco;
  if (pior) {
    const falta = pior.custo * 100 > e.caixa;
    html += `<p>Canos com ${pior.idade} anos: vazam ${porCento(pior.vazamento)}. Renovar: ${dinheiro(pior.custo * 100)}</p>
      <div class="botoes"><button data-acao="renovar" data-bloco="${pior.bloco}"${falta ? ' disabled' : ''}>Renovar bloco · ${dinheiro(pior.custo * 100)}</button></div>`;
  }
  html += `<div class="botoes"><button data-acao="idade" aria-pressed="${Boolean(idade)}">Idade</button></div>`;
  if (trechos.length) {
    const falta = custo > e.caixa;
    html += `<p>${trocar(trechos.length)} onde passa mais água do que o cano aguenta. Com adutora cabe.</p>
      <div class="botoes"><button class="principal" data-acao="adutoras"${falta ? ' disabled' : ''}>Trocar por adutora · ${dinheiro(custo)}</button></div>`;
    if (falta) html += '<p>Sem caixa para tudo: a ferramenta Adutora troca um trecho por vez.</p>';
  } else html += '<p>Nenhum trecho precisa de adutora.</p>';
  return ['Canos', html];
}

// As equipes da base, na ordem de `equipes` e `previa` no núcleo: [equipe, nome, unidade].
const EQUIPES = [
  ['canos', 'canos', 'trechos'],
  ['ruas', 'ruas', 'quadradinhos'],
  ['parques', 'parques', 'parques'],
];

/** O corpo do painel da base de manutenção: o que ela fez, o cano mais velho que alcança e as três equipes. */
export function textoDaBase(e, p) {
  const base = e.rede.bases.find((b) => b.linha === p.linha && b.coluna === p.coluna);
  if (!base) return '';
  const trocados = base.renovou === 1 ? '1 trecho' : `${base.renovou} trechos`;
  const velho = base.mais_velho === null ? 'Nenhum trecho no alcance.' : `O mais velho no alcance tem ${base.mais_velho} anos.`;
  const feito = [base.renovou, base.reformou[0], base.reformou[1]];
  const botoes = EQUIPES.map(([equipe, nome, unidade], n) => {
    const ligada = base.equipes[n];
    const [quantas, reais] = base.previa[n];
    return `<button class="vaga" data-acao="equipe" data-equipe="${equipe}" data-ligada="${!ligada}" data-linha="${p.linha}" data-coluna="${p.coluna}">Equipe de ${nome}: ${ligada ? 'ligada' : 'desligada'}<small>No fim do mês: ${inteiro.format(quantas)} ${unidade}, ${dinheiro(reais * 100)}. No último mês fez ${inteiro.format(feito[n])}.</small></button>`;
  }).join('');
  return `<p>Renovou ${trocados} este mês. ${velho}</p><p>Alcança ${base.ruas} quadradinhos de rua.</p>${botoes}`;
}

/** O corpo do painel do parque: se a equipe de parques o reformou e quantos meses faltam. */
export function textoDoParque(e, p) {
  const reforma = e.reforma.parques.find((q) => q.linha === p.linha && q.coluna === p.coluna);
  if (!reforma) return '<p>Sem reforma: a equipe de parques da base de manutenção reforma o parque que está no alcance.</p>';
  return `<p>Reformado: bônus por mais ${inteiro.format(reforma.meses)} meses.</p>`;
}

/** O que a prévia diz além do custo. */
export function textoDaPrevia(e, ferramenta, rende) {
  if (ferramenta === 'Reservatorio') {
    return `guarda ${inteiro.format(e.rio.guarda)} e solta até ${inteiro.format(e.rio.solta)} por mês`;
  }
  return `rende ${inteiro.format(rende[chuva])} na chuva, ${inteiro.format(rende[seca])} na seca e ${inteiro.format(rende[estiagem])} na estiagem`;
}

/** O que a prévia de uma saída diz: quantos lotes leva e se há captação abaixo para beber a água suja. */
export function textoDaSaida(s) {
  const lotes = s.lotes === 1 ? '1 lote' : `${inteiro.format(s.lotes)} lotes`;
  const abaixo = s.captacao_abaixo ? 'há captação abaixo, que bebe a água suja' : 'nenhuma captação abaixo bebe essa água';
  return `atende ${lotes}; ${abaixo}`;
}

/** O corpo do painel da captação, do reservatório e das saídas de esgoto. */
export function textoDoModelo(e, p) {
  if (SAIDAS.includes(p.modelo)) {
    const dica = p.modelo === 'Despejo' ? 'Barato, mas tudo que sai dele vai para o rio.' : 'Caro, e lança só um décimo do que recebe.';
    return `<p>${dica}</p><p>Lança no rio ${inteiro.format(p.lanca)} unidades por mês.</p>`;
  }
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
