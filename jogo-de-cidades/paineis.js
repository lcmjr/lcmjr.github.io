// Conteúdo dos painéis: cada função devolve [título, html].
import { LADO, TIPOS } from './mapa.js?v=28bb248';
import { NOMES, inteiro, dinheiro, meses, frase } from './textos.js?v=28bb248';

const linhas = (itens) =>
  `<dl>${itens.map(([nome, valor]) => `<div><dt>${nome}</dt><dd>${valor}</dd></div>`).join('')}</dl>`;

function painelDoPredio(e, p) {
  const servico = e.servicos.find((s) => s.tipo === p.tipo);
  let html = '';
  if (servico) {
    const atendidos = Math.min(e.populacao, servico.capacidade);
    html += `<p>${inteiro.format(atendidos)} de ${inteiro.format(servico.capacidade)} moradores atendidos na cidade.</p>`;
    if (e.populacao > servico.capacidade) {
      html += `<p class="negativo">${inteiro.format(e.populacao - servico.capacidade)} moradores sem atendimento.</p>`;
    }
  }
  html += `<p>Manutenção: ${dinheiro(p.manutencao)} por mês.</p>`;
  const colunas = [];
  if (p.melhoria) colunas.push(['Melhorar', p.melhoria, meses(p.melhoria.meses)]);
  if (p.novo) colunas.push(['Construir outro', p.novo, 'na hora']);
  if (colunas.length) {
    const linha = (nome, valor) =>
      `<tr><th scope="row">${nome}</th>${colunas.map((c) => `<td>${valor(c)}</td>`).join('')}</tr>`;
    html += `<table><thead><tr><td></td>${colunas.map((c) => `<th scope="col">${c[0]}</th>`).join('')}</tr></thead><tbody>`;
    html += linha('Custo', (c) => dinheiro(c[1].custo));
    if (servico) html += linha('Capacidade', (c) => `+${inteiro.format(c[1].capacidade)}`);
    html += linha('Manutenção', (c) => `+${dinheiro(c[1].manutencao)}`);
    html += linha('Pronto', (c) => (c[2] === 'na hora' ? c[2] : `em ${c[2]}`));
    html += '</tbody></table>';
  }
  if (p.melhoria) html += '<button disabled>Melhorar</button><p>Disponível em uma próxima versão.</p>';
  return [`${NOMES[p.tipo]}, nível ${p.nivel}`, html];
}

export function painelDaCelula(e, grade, { linha, coluna }) {
  const i = (linha * LADO + coluna) * 3;
  const tipo = TIPOS[grade[i]];
  if (tipo === 'Predio') {
    const p = e.predios.find(
      (p) => linha - p.linha >= 0 && linha - p.linha < 2 && coluna - p.coluna >= 0 && coluna - p.coluna < 2,
    );
    return painelDoPredio(e, p);
  }
  if (tipo === 'Rua') return ['Rua', `<p>Manutenção: ${dinheiro(e.rua_manutencao)} por mês.</p>`];
  if (tipo === 'Agua') return ['Água', '<p>Rio: não se constrói nem se demole.</p>'];
  if (tipo === 'Livre') return null;
  const [, ocupacao, ligada] = grade.subarray(i);
  const casa = tipo === 'Moradia';
  const total = casa ? e.moradores_por_lote : e.empregos_por_lote;
  return [
    `Lote de ${NOMES[tipo].toLowerCase()}`,
    `<p>${ocupacao} de ${total} ${casa ? 'moradores' : 'empregos ocupados'}.</p>` +
      (ligada ? '' : '<p class="negativo">Falta rua encostada: o lote fica vazio.</p>'),
  ];
}

export function painelDeFinancas(e) {
  const r = e.receitas;
  const d = e.despesas;
  const valores = (itens) => linhas(itens.map(([nome, v]) => [nome, dinheiro(v)]));
  let html = '<h3>Receitas do mês</h3>';
  html += valores([
    ['Moradia', r.moradia],
    ['Comércio', r.comercio],
    ['Indústria', r.industria],
    ...(r.faculdade ? [['Faculdade', r.faculdade]] : []),
    ...(r.venda_energia ? [['Venda de energia', r.venda_energia]] : []),
  ]);
  html += '<h3>Despesas do mês</h3>';
  html += valores([
    ['Prédios', d.predios],
    ['Ruas', d.ruas],
    ['Parcela do empréstimo', d.parcela],
  ]);
  html += valores([['Saldo do mês', e.saldo]]);
  html += '<h3>Empréstimo</h3>';
  if (e.emprestimo) {
    html += `<p>Parcela de ${dinheiro(e.emprestimo.parcela)}, faltam ${meses(e.emprestimo.meses)}.</p>`;
  } else if (e.oferta) {
    html += `<button data-acao="emprestimo">Pedir ${dinheiro(e.oferta)} emprestados</button>`;
  } else {
    html += `<p>${frase(e.sem_oferta)}.</p>`;
  }
  html += `<h3>Cidade</h3><div class="botoes">
    <button data-acao="exportar">Exportar</button>
    <button data-acao="importar">Importar</button>
    <button data-acao="nova">Nova cidade</button></div>`;
  return ['Finanças', html];
}

export const CONFIRMACOES = {
  importar: ['Importar cidade', 'O arquivo importado substitui a cidade atual.', 'Escolher arquivo'],
  nova: ['Nova cidade', 'A cidade atual será apagada. Exporte antes se quiser guardá-la.', 'Apagar e começar'],
};
