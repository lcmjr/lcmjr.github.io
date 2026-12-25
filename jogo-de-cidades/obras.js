// Grandes obras: o cartão de cada uma e o canteiro. As contas vêm do núcleo.
import { NOMES, inteiro, dinheiro, meses, moradores, porCento } from './textos.js?v=6e0c5b3';

const FAVOR = {
  Porto: () => 'Exporta 20% a mais; a baixa do mercado pesa metade.',
  Estadio: () => '+3 pontos de satisfação na cidade; as lojas rendem 10% a mais.',
  Universidade: () => 'As escolas formam gente 30% mais depressa.',
  Exposicao: () => 'A grande conquista da partida.',
  Hidreletrica: () => '1.500 de energia limpa; cai para 60% na seca e 35% na estiagem.',
  ParqueCentral: () => '+20 de valor do terreno e +3 pontos de satisfação a até 12 quadradinhos.',
};

export const obraDe = (e, obra) => e.obras.itens.find((i) => i.obra === obra);

/** O canteiro que cobre a célula. */
export const canteiroEm = (e, { linha, coluna }) =>
  e.obras.canteiros.find(
    (c) => linha >= c.linha && linha < c.linha + c.lado && coluna >= c.coluna && coluna < c.coluna + c.lado,
  );

const parada = (c) => !c.pronta && !c.meses;

/** A obra que espera o pagamento da próxima fase. */
export const obraParada = (e) => e.obras.canteiros.find(parada);

/** Vale esperar? Diz o que o mercado faz com o preço. */
function conselho(e) {
  const { mercado } = e;
  if (!mercado) return '';
  const { procura, onda } = mercado;
  if (procura < 1000) return `Mercado em baixa: ${e.obras.variacao / 10}% mais barato agora.`;
  const quando = onda?.comeca_em && onda.procura < 1000 ? ` A baixa começa em ${meses(onda.comeca_em)}.` : '';
  if (procura > 1000) return `Mercado em alta: ${e.obras.variacao / 10}% mais caro.${quando}`;
  return quando.trim();
}

const botaoDaFase = (e, c) =>
  `<button class="principal" data-acao="fase"${e.caixa < obraDe(e, c.obra).fase ? ' disabled' : ''}>Pagar fase ${
    c.fases + 1
  } por ${dinheiro(obraDe(e, c.obra).fase)}</button>`;

function andamento(e, c) {
  if (c.pronta) return '<p><strong>Inaugurada.</strong></p>';
  if (c.meses) return `<p><strong>Fase ${c.fases + 1} de 3: pronta em ${meses(c.meses)}.</strong></p>`;
  return `<p><strong>Parada com ${c.fases} de 3 fases.</strong> O canteiro não cobra nada.</p>
    <div class="botoes">${botaoDaFase(e, c)}</div>`;
}

/** Placar da cidade, o título que a exposição dá. */
export const placar = (e) =>
  `${moradores(e.populacao)}, satisfação de ${porCento(e.satisfacao.total)}, no mês ${inteiro.format(e.mes)}.`;

export function painelDaObra(e, c) {
  const titulo = c.obra === 'Exposicao' && c.pronta ? 'Cidade da Exposição' : NOMES[c.obra];
  let html = andamento(e, c) + `<p>${FAVOR[c.obra]()}</p>`;
  if (c.obra === 'Exposicao' && c.pronta) html += `<p>${placar(e)}</p>`;
  const { manutencao } = obraDe(e, c.obra);
  if (c.pronta) html += `<p>Manutenção: ${dinheiro(manutencao)} por mês.</p>`;
  return [titulo, html];
}

export function painelDasObras(e) {
  const emCurso = e.obras.canteiros.find((c) => !c.pronta);
  const cartoes = e.obras.itens.map((i) => {
    const feitas = e.obras.canteiros.filter((c) => c.obra === i.obra && c.pronta).length;
    let acao;
    if (emCurso?.obra === i.obra) acao = andamento(e, emCurso);
    else if (feitas >= i.vezes) acao = '<p><strong>Inaugurada.</strong></p>';
    else if (!i.ativo) acao = `<p>Libera com ${moradores(i.desbloqueio)}.</p>`;
    else if (emCurso) acao = `<p>Uma obra por vez: termine a ${NOMES[emCurso.obra].toLowerCase()}.</p>`;
    else {
      acao = `<div class="botoes"><button data-ferramenta="${i.obra}"${
        e.caixa < i.fase ? ' disabled' : ''
      }>Escolher lugar · ${dinheiro(i.fase)}</button></div>`;
      if (e.caixa < i.fase) acao += `<p>Faltam ${dinheiro(i.fase - e.caixa)} para a primeira fase.</p>`;
    }
    const manutencao = i.manutencao ? `, ${dinheiro(i.manutencao)} por mês` : '';
    return `<h3>${NOMES[i.obra]}${i.vezes > 1 ? ` (${feitas} de ${i.vezes})` : ''}</h3>
      <p>${FAVOR[i.obra]()}</p>
      <p>3 fases de ${dinheiro(i.fase)}, ${meses(e.obras.meses_por_fase)} cada${manutencao}.${i.margem ? ' Na margem do rio.' : ''}</p>${acao}`;
  });
  const dica = conselho(e);
  return ['Grandes obras', (dica ? `<p class="causa">${dica}</p>` : '') + cartoes.join('')];
}
