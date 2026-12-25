// Metas: as frases, o progresso, o painel e o que acabou de ser cumprido.
import { NOMES, CURTOS, inteiro, dinheiro, moradores, porCento, meses } from './textos.js?v=2be18ae';

const tipoDoAlvo = (alvo) => Object.entries(alvo)[0];

/** A meta em uma frase; `prazo` é quantos meses manter, 0 no marco. */
export function fraseDaMeta(alvo, prazo = 0) {
  const [tipo, valor] = tipoDoAlvo(alvo);
  const frase = {
    Moradores: () => `Chegue a ${moradores(valor)}`,
    Prefeitura: () => `Leve a prefeitura ao nível ${valor}`,
    Servico: () => `${CURTOS[valor[0]]} atendendo ${porCento(valor[1])} ${valor[0] === 'Educacao' ? 'das vagas pedidas' : 'dos moradores'}`,
    Compras: () => `Moradores achando ${porCento(valor)} do que querem comprar`,
    Abastecimento: () => `${porCento(valor)} da mercadoria feita aqui`,
    Desemprego: () => `Desemprego de no máximo ${porCento(valor)}`,
    Satisfacao: () => `Satisfação de ${porCento(valor)} ou mais`,
    Lotes: () => (valor[1] === 1 ? `Primeiro lote no nível ${valor[0]}` : `${valor[1]} lotes no nível ${valor[0]}`),
    Edificios: () => 'Primeiro edifício de quatro lotes',
    Agua: () => (valor === 1000 ? 'Nenhum lote sem água' : `${porCento(valor)} dos lotes ocupados com água`),
    Socorro: () => `Socorro atendendo ${porCento(valor)} dos chamados`,
    Obras: () => (valor === 1 ? 'Uma grande obra pronta' : valor === 2 ? 'Duas grandes obras prontas' : `${valor} grandes obras prontas`),
    Estiagem: () => `Passe por uma estiagem forte perdendo menos de ${porCento(1000 - valor)} dos moradores`,
  }[tipo]();
  return prazo ? `${frase} por ${meses(prazo)}` : frase;
}

/** "62%" no marco, "1 de 3" na de manter. */
export function progresso({ total, feitas, atual }) {
  if (!atual) return `${feitas.length} de ${total}`;
  if (atual.meses) return `${atual.meses_feitos} de ${atual.meses}`;
  const [tipo, valor] = tipoDoAlvo(atual.alvo);
  if (tipo === 'Estiagem' && !atual.medida) return 'esperando';
  const alvo = Array.isArray(valor) ? valor[1] : valor;
  return `${Math.min(99, Math.floor((atual.medida * 100) / alvo))}%`;
}

function agora({ alvo, medida }) {
  const [tipo] = tipoDoAlvo(alvo);
  if (tipo === 'Moradores') return moradores(medida);
  if (tipo === 'Prefeitura') return `nível ${medida}`;
  if (tipo === 'Lotes' || tipo === 'Edificios' || tipo === 'Obras') return inteiro.format(medida);
  if (tipo === 'Estiagem' && !medida) return 'sem estiagem agora';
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
    Lotes: () => ['Mantenha os lotes ocupados e bem servidos para subirem de nível.', 'data-grupo="zonas"', 'Abrir zonas'],
    Edificios: () => ['Quatro lotes de nível máximo, lado a lado, viram um edifício.', 'data-grupo="zonas"', 'Abrir zonas'],
    Agua: () => ['Leve água a todos os lotes ocupados, com poço, captação ou adutora.', 'data-ferramenta="Agua"', 'Construir poço de água'],
    Socorro: () => ['Construa posto, delegacia e bombeiros perto de quem está sem atendimento.', 'data-grupo="predios"', 'Abrir prédios'],
    Obras: () => ['Comece grandes obras e pague as fases até ficarem prontas.', 'data-acao="obras"', 'Ver grandes obras'],
    Estiagem: () => ['Guarde água antes da estiagem: reservatórios e captação no rio.', 'data-ferramenta="Reservatorio"', 'Construir reservatório'],
  }[tipo]();
}

export function painelDeMetas(e) {
  const { feitas, total, atual } = e.metas;
  const contagem = `<p>${feitas.length} de ${total} cumpridas</p>`;
  const titulo = e.metas.capitulo === 1 ? 'Metas · Consolidar' : 'Metas';
  if (!atual) {
    const texto = feitas.length < total ? 'A próxima meta chega com a cidade maior.' : 'Todas as metas cumpridas.';
    return [titulo, `<p><strong>${texto}</strong></p>${contagem}`];
  }
  const [como, dados, rotulo] = caminho(e, atual.alvo);
  const andamento = atual.meses ? `${atual.meses_feitos} de ${meses(atual.meses)} seguidos` : progresso(e.metas);
  return [
    titulo,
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
