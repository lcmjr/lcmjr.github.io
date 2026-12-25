// Metas: as frases, o progresso, o painel e o que acabou de ser cumprido.
import { NOMES, CURTOS, inteiro, dinheiro, moradores, porCento, meses } from './textos.js?v=6fd98f5';

const tipoDoAlvo = (alvo) => Object.entries(alvo)[0];

/** A meta em uma frase; `prazo` é quantos meses manter, 0 no marco. */
export function fraseDaMeta(alvo, prazo = 0) {
  const [tipo, valor] = tipoDoAlvo(alvo);
  const frase = {
    Moradores: () => `Chegue a ${moradores(valor)}`,
    Prefeitura: () => `Leve a prefeitura ao nível ${valor}`,
    Servico: () => `${CURTOS[valor[0]]} atendendo ${porCento(valor[1])} dos moradores`,
    Compras: () => `Moradores achando ${porCento(valor)} do que querem comprar`,
    Abastecimento: () => `${porCento(valor)} da mercadoria feita aqui`,
    Desemprego: () => `Desemprego de no máximo ${porCento(valor)}`,
    Satisfacao: () => `Satisfação de ${porCento(valor)} ou mais`,
  }[tipo]();
  return prazo ? `${frase} por ${meses(prazo)}` : frase;
}

/** "62%" no marco, "1 de 3" na de manter. */
export function progresso({ total, feitas, atual }) {
  if (!atual) return `${feitas.length} de ${total}`;
  if (atual.meses) return `${atual.meses_feitos} de ${atual.meses}`;
  const [, alvo] = tipoDoAlvo(atual.alvo);
  return `${Math.min(99, Math.floor((atual.medida * 100) / alvo))}%`;
}

function agora({ alvo, medida }) {
  const [tipo] = tipoDoAlvo(alvo);
  if (tipo === 'Moradores') return moradores(medida);
  if (tipo === 'Prefeitura') return `nível ${medida}`;
  return porCento(medida);
}

/** [como conseguir, atributo do botão, rótulo] */
function caminho(e, alvo) {
  const [tipo, valor] = tipoDoAlvo(alvo);
  return {
    Moradores: () => ['Marque mais moradias e não deixe faltar energia nem água.', 'data-grupo="zonas"', 'Abrir zonas'],
    Prefeitura: () => {
      const { moradores: exigidos } = e.prefeitura;
      const custo = e.predios.find((p) => p.tipo === 'Prefeitura').melhoria?.custo;
      const pede = exigidos && custo ? `Precisa de ${moradores(exigidos)} e ${dinheiro(custo)}.` : 'Melhore a prefeitura.';
      return [pede, 'data-acao="sede"', 'Ver a prefeitura'];
    },
    Servico: () => {
      const nome = NOMES[valor[0]].toLowerCase();
      return [`Construa ou melhore ${nome} perto de quem está sem atendimento.`, `data-ferramenta="${valor[0]}"`, `Construir ${nome}`];
    },
    Compras: () => ['Marque mais comércio ao lado da rua.', 'data-ferramenta="Comercio"', 'Marcar comércio'],
    Abastecimento: () => ['Marque mais indústria ao lado da rua.', 'data-ferramenta="Industria"', 'Marcar indústria'],
    Desemprego: () => ['Marque comércio e indústria para dar emprego.', 'data-grupo="zonas"', 'Abrir zonas'],
    Satisfacao: () => ['Melhore o que mais pesa na satisfação.', 'data-acao="satisfacao"', 'Ver a satisfação'],
  }[tipo]();
}

export function painelDeMetas(e) {
  const { feitas, total, atual } = e.metas;
  const contagem = `<p>${feitas.length} de ${total} cumpridas</p>`;
  if (!atual) {
    const texto = feitas.length < total ? 'A próxima meta chega com a cidade maior.' : 'Todas as metas cumpridas.';
    return ['Metas', `<p><strong>${texto}</strong></p>${contagem}`];
  }
  const [como, dados, rotulo] = caminho(e, atual.alvo);
  const andamento = atual.meses ? `${atual.meses_feitos} de ${meses(atual.meses)} seguidos` : progresso(e.metas);
  return [
    'Metas',
    `<p><strong>${fraseDaMeta(atual.alvo, atual.meses)}</strong></p>
    <dl><div><dt>Agora</dt><dd>${agora(atual)}</dd></div>
    <div><dt>Progresso</dt><dd>${andamento}</dd></div>
    ${atual.premio ? `<div><dt>Prêmio</dt><dd>${dinheiro(atual.premio)}</dd></div>` : ''}</dl>
    <p class="causa">${como}</p>
    <div class="botoes"><button class="principal" ${dados}>${rotulo}</button></div>${contagem}`,
  ];
}

/** As cumpridas em `depois` que não estavam em `antes`. */
export function cumpridas(antes, depois) {
  return depois.feitas.filter((f) => !antes.feitas.some((a) => a.nome === f.nome));
}

export const premioDe = ({ premio }) => (premio ? `, prêmio de ${dinheiro(premio)}` : '');

/** Marco de moradores merece diálogo. */
export function marcoDeMoradores({ alvo }) {
  return alvo.Moradores === undefined ? null : `Sua cidade chegou a ${inteiro.format(alvo.Moradores)} moradores`;
}
