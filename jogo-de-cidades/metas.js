// Metas: as frases, o progresso, o painel e o que acabou de ser cumprido.
import { NOMES, CURTOS, inteiro, dinheiro, moradores, porCento, meses } from './textos.js?v=6e0c5b3';

// O alvo sem valor chega como texto.
const tipoDoAlvo = (alvo) => (typeof alvo === 'string' ? [alvo] : Object.entries(alvo)[0]);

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
    ArLimpo: () => `${porCento(valor)} das moradias sem fumaça`,
    EsgotoTratado: () => `${porCento(valor)} dos lotes com esgoto tratado, sem despejo no rio`,
    Valor: () => `Terreno das moradias valendo ${valor} ou mais, em média`,
    Obra: () => `${NOMES[valor]} em funcionamento`,
    Exporta: () => `${porCento(valor)} das vagas da indústria vendendo para fora`,
    Industria: () => `Indústria com ${porCento(valor)} de todas as vagas`,
    Crise: () => 'Feche meses de estiagem ou mercado em baixa sem prejuízo',
  }[tipo]();
  return prazo ? `${frase} por ${meses(prazo)}` : frase;
}

/** "62%" no marco, "1 de 3" na de manter. */
export function progresso({ total, feitas, atual }) {
  if (!atual) return `${feitas.length} de ${total}`;
  if (atual.meses) return `${atual.meses_feitos} de ${atual.meses}`;
  const [tipo, valor] = tipoDoAlvo(atual.alvo);
  if (tipo === 'Estiagem' && !atual.medida) return 'esperando';
  if (tipo === 'Obra') return atual.medida ? '100%' : '0%';
  const alvo = Array.isArray(valor) ? valor[1] : valor;
  return `${Math.min(99, Math.floor((atual.medida * 100) / alvo))}%`;
}

function agora({ alvo, medida }) {
  const [tipo] = tipoDoAlvo(alvo);
  if (tipo === 'Moradores') return moradores(medida);
  if (tipo === 'Prefeitura') return `nível ${medida}`;
  if (tipo === 'Lotes' || tipo === 'Edificios' || tipo === 'Obras') return inteiro.format(medida);
  if (tipo === 'Estiagem' && !medida) return 'sem estiagem agora';
  if (tipo === 'Valor') return inteiro.format(medida);
  if (tipo === 'Obra') return medida ? 'pronta' : 'não construída';
  if (tipo === 'Crise') return medida ? 'em crise agora' : 'sem crise agora';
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
    ArLimpo: () => ['Afaste a indústria das moradias e troque a usina a carvão.', 'data-grupo="zonas"', 'Abrir zonas'],
    EsgotoTratado: () => ['Construa estação de tratamento e demola os despejos.', 'data-ferramenta="Agua"', 'Abrir água'],
    Valor: () => ['Construa parques e serviços perto das moradias e afaste a fumaça.', 'data-grupo="predios"', 'Abrir prédios'],
    Obra: () => ['Comece a grande obra e pague as fases até ficar pronta.', 'data-acao="obras"', 'Ver grandes obras'],
    Exporta: () => ['O porto e salários mais baixos trazem mais clientes de fora.', 'data-grupo="zonas"', 'Abrir zonas'],
    Industria: () => ['Marque mais indústria que comércio.', 'data-ferramenta="Industria"', 'Marcar indústria'],
    Crise: () => ['Guarde folga no orçamento para a estiagem e a baixa do mercado.', 'data-acao="financas"', 'Ver finanças'],
  }[tipo]();
}

export const VOCACOES = { Verde: 'Cidade verde', Industrial: 'Polo industrial' };
const RENUNCIA = { Verde: 'fábrica barata e usina a carvão', Industrial: 'ar limpo perto do polo' };

/** O enfeite da vocação cumprida é um quadrado da cor dela. */
export const enfeite = ({ nome, feitas, total }) =>
  total && feitas === total ? `<span class="enfeite ${nome}" title="${VOCACOES[nome]} cumprida"></span>` : '';

function escolha({ vocacoes, vocacao }) {
  if (!vocacoes.length) return '';
  const linhas = vocacoes
    .map((v) => `<li>${enfeite(v)}<strong>${VOCACOES[v.nome]}</strong>: ${v.feitas} de ${v.total}. Abre mão de ${RENUNCIA[v.nome]}.
      ${v.nome === vocacao ? '<em>Escolhida</em>' : `<button data-acao="vocacao" data-vocacao="${v.nome}">Escolher</button>`}</li>`)
    .join('');
  return `<p>Que cidade ela vai ser? Trocar não apaga o que já foi cumprido.</p><ul>${linhas}</ul>`;
}

export function painelDeMetas(e) {
  const { feitas, total, atual } = e.metas;
  const contagem = `<p>${feitas.length} de ${total} cumpridas</p>`;
  const nomes = ['Metas', 'Metas · Consolidar', 'Metas · Vocação', 'Metas · Legado'];
  const titulo = nomes[e.metas.capitulo];
  if (!atual) {
    let texto = feitas.length < total ? 'A próxima meta chega com a cidade maior.' : 'Todas as metas cumpridas.';
    if (e.metas.capitulo === 2 && !e.metas.vocacao) texto = 'Escolha a vocação da cidade.';
    return [titulo, `<p><strong>${texto}</strong></p>${escolha(e.metas)}${contagem}`];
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
    <div class="botoes"><button class="principal" ${dados}>${rotulo}</button></div>${escolha(e.metas)}${contagem}`,
  ];
}

/** As cumpridas em `depois` que não estavam em `antes`. */
export function cumpridas(antes, depois) {
  return depois.feitas.filter((f) => !antes.feitas.some((a) => a.nome === f.nome));
}

export const premioDe = ({ premio }) => (premio ? `, prêmio de ${dinheiro(premio)}` : '');

export const vocacoesCumpridas = ({ vocacoes }) =>
  `Vocações cumpridas: ${vocacoes.filter((v) => v.feitas === v.total).map((v) => VOCACOES[v.nome]).join(' e ')}.`;

/** O aviso de quando o capítulo 2 abre, uma vocação fica completa ou vem o legado; ou nulo. */
export function avisoDeVocacao(antes, depois) {
  const completa = depois.vocacoes.find((v) => v.feitas === v.total && !antes.vocacoes.some((a) => a.nome === v.nome && a.feitas === a.total));
  if (completa) return `${VOCACOES[completa.nome]} cumprida: a cidade ganhou o enfeite dela.`;
  return depois.capitulo >= 2 && antes.capitulo < 2 ? 'A cidade já pode escolher uma vocação, em Metas.' : null;
}

/** Marco de moradores merece diálogo. */
export function marcoDeMoradores({ alvo }) {
  return alvo.Moradores === undefined ? null : `Sua cidade chegou a ${inteiro.format(alvo.Moradores)} moradores`;
}
