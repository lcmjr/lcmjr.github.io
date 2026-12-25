// Bairros: os oito, com número, nome e moradores; o bairro escolhido com o nome, os números e as políticas dele.
import { POLITICAS, porMes, dinheiro, porCento, estadoDaPolitica, frase, inteiro } from './textos.js?v=6e0c5b3';
import { efeitos } from './politicas.js?v=6e0c5b3';

/** Escapa o texto digitado (o nome do bairro) antes de pôr em HTML. */
export const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** `dados` é a resposta de `bairros` (com o bairro pedido em `bairro`); `escolhido` é o número do bairro aberto. */
export function painelDeBairros(e, { resumo, previas }, escolhido) {
  const atual = resumo[escolhido - 1];
  const lista = resumo
    .map(
      (b) =>
        `<li><button data-acao="escolher-bairro" data-bairro="${b.numero}"${b.numero === escolhido ? ' aria-pressed="true"' : ''} aria-label="Bairro ${b.numero}: ${escapar(b.nome)}">${b.numero}</button>
        ${escapar(b.nome)} <small>${inteiro.format(b.moradores)} moradores</small></li>`,
    )
    .join('');
  const [moradia, comercio, industria] = atual.lotes;
  const sob = atual.politica;
  const estado = sob ? `<p><strong>${POLITICAS[sob.nome]}: ${estadoDaPolitica(sob)}</strong></p>` : '<p>Sem política neste bairro.</p>';
  const cartoes = previas.map((previa) => {
    const { nome, saldo, erro } = previa;
    const aqui = sob?.nome === nome;
    const botao = aqui
      ? `<button data-acao="encerrar-bairro" data-politica="${nome}" aria-label="Encerrar ${POLITICAS[nome]}"${sob.sai_em > 0 ? ' disabled' : ''}>Encerrar</button>`
      : `<button class="principal" data-acao="aprovar-bairro" data-politica="${nome}" aria-label="Aprovar ${POLITICAS[nome]}"${erro ? ' disabled' : ''}>Aprovar</button>`;
    return `<section class="politica"><h3>${POLITICAS[nome]}</h3>${efeitos(e.politicas.lista.find((p) => p.nome === nome))}
      <p>Com a cidade de agora: ${porMes(saldo)}.</p>${botao}${!aqui && erro ? `<p class="negativo">${frase(erro)}.</p>` : ''}</section>`;
  });
  return [
    'Bairros',
    `<ul class="bairros">${lista}</ul>
    <h3>Bairro ${escolhido}</h3>
    <label>Nome <input data-campo="nome" maxlength="24" value="${escapar(atual.nome)}"></label>
    <div class="botoes"><button data-acao="renomear-bairro">Renomear</button></div>
    <p>${inteiro.format(atual.moradores)} moradores, ${inteiro.format(atual.empregos)} empregos, nível médio ${(atual.nivel_x10 / 10).toFixed(1).replace('.', ',')}.</p>
    <p>Lotes: ${moradia} moradias, ${comercio} lojas, ${industria} fábricas. Fumaça nas casas: ${porCento(atual.poluicao)}.</p>
    <p>Custo da política: ${dinheiro(atual.custo)} por mês.</p>
    ${estado}${cartoes.join('')}
    <p>Política de bairro vale só nas células dele. Aprovar é grátis.</p>
    <div class="botoes"><button data-acao="sede">Voltar à prefeitura</button></div>`,
  ];
}
