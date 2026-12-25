// Políticas: o ganho e o custo de cada uma e o painel para aprovar ou encerrar.
import { POLITICAS, estadoDaPolitica, inteiro, decimal, porMes, meses, porCento, frase } from './textos.js?v=6e0c5b3';

// Na ordem de `receita` e `vagas`: moradia, comércio e indústria.
const QUEM = ['moradias', 'lojas', 'fábricas'];
const CHAMADOS = { Saude: 'doentes', Policia: 'crimes', Bombeiros: 'incêndios' };

/** O que é bom e o que é ruim no efeito, em frases tiradas dos dados. */
export function ganhosECustos({
  consumo,
  chamados,
  receita,
  vagas,
  por_morador,
  // Ausentes nos eventos, que não mexem neles.
  aluguel = 1000,
  formados = 1000,
  trabalhadores = 1000,
  fumaca = 1000,
}) {
  const ganhos = [];
  const custos = [];
  /** `quando` diz se subir é bom. */
  const por = (porMil, subirEBom, texto) => {
    if (porMil === 1000) return;
    const sobe = porMil > 1000;
    (sobe === subirEBom ? ganhos : custos).push(texto(porCento(Math.abs(porMil - 1000)), sobe));
  };
  por(consumo, false, (n, sobe) => `consumo de energia, água e lixo ${sobe ? 'sobe' : 'cai'} ${n}`);
  for (const [tipo, porMil] of Object.entries(chamados)) {
    por(porMil, false, (n, sobe) => `${n} ${sobe ? 'mais' : 'menos'} ${CHAMADOS[tipo]}`);
  }
  receita.forEach((porMil, z) => por(porMil, true, (n, sobe) => `${QUEM[z]} rendem ${n} ${sobe ? 'mais' : 'menos'}`));
  vagas.forEach((porMil, z) => por(porMil, true, (n, sobe) => `${QUEM[z]} querem ${n} ${sobe ? 'mais' : 'menos'} vagas`));
  por(aluguel, false, (n) => (aluguel === 0 ? 'moradia lotada não encarece o aluguel' : `aluguel pesa ${n} a menos`));
  por(formados, true, (n) => `${n} mais formados`);
  por(trabalhadores, true, (n) => `${n} dos trabalhadores saem para estudar`);
  por(fumaca, false, (n) => (fumaca === 500 ? 'fumaça das fábricas cai pela metade' : `fumaça das fábricas cai ${n}`));
  if (por_morador) {
    const valor = (por_morador / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
    custos.push(`$${valor} por morador ao mês`);
  }
  return [ganhos, custos];
}

export function efeitos(dados) {
  const [ganhos, custos] = ganhosECustos(dados);
  return `<p>Ganho: ${ganhos.join(', ')}.</p><p>Custo: ${custos.join(', ')}.</p>`;
}

/** O que muda no mês com a cidade de agora; consumo e chamados, só se a política mexe neles. */
function comACidade(politica, { saldo, consumo, chamados }) {
  const lado = (n) => (n < 0 ? 'a menos' : 'a mais');
  let texto = `Com a cidade de agora: ${porMes(saldo)}`;
  if (politica.consumo !== 1000) texto += `, ${inteiro.format(Math.abs(consumo))} unidades ${lado(consumo)} de consumo`;
  if (Object.keys(politica.chamados).length) texto += `, ${decimal.format(Math.abs(chamados) / 1000)} chamados ${lado(chamados)} por mês`;
  return `<p>${texto}.</p>`;
}

/** `previas` é a resposta de `politicas`. */
export function painelDePoliticas(e, previas) {
  const { vagas, lista } = e.politicas;
  const ocupadas = lista.filter((p) => p.aprovada).length;
  // O mesmo motivo de recusa aparece uma vez só.
  const ditos = new Set();
  const cartoes = lista.map((politica) => {
    const { nome, aprovada } = politica;
    const previa = previas.find((p) => p.nome === nome);
    const botao = (acao, rotulo, travado, classe = '') =>
      `<button${classe} data-acao="${acao}" data-politica="${nome}" aria-label="${rotulo} ${POLITICAS[nome]}"${
        travado ? ' disabled' : ''
      }>${rotulo}</button>`;
    let fim;
    if (aprovada) {
      fim = `<p><strong>${estadoDaPolitica(aprovada)}</strong></p>${botao('encerrar', 'Encerrar', aprovada.sai_em > 0)}`;
    } else {
      fim = botao('aprovar', 'Aprovar', previa.erro, ' class="principal"');
      if (previa.erro && !ditos.has(previa.erro)) fim += `<p class="negativo">${frase(previa.erro)}.</p>`;
      ditos.add(previa.erro);
    }
    return `<section class="politica"><h3>${POLITICAS[nome]}</h3>${efeitos(politica)}${comACidade(politica, previa)}${fim}</section>`;
  });
  return [
    'Políticas',
    `<p><strong>${ocupadas} de ${vagas} vagas ocupadas</strong></p>${cartoes.join('')}
    <p>Aprovar é grátis. Começa no mês que vem e vale por pelo menos ${meses(e.politicas.meses)}.</p>
    <div class="botoes"><button data-acao="sede">Voltar à prefeitura</button></div>`,
  ];
}
