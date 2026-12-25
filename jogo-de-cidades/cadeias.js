// Cadeias de alimentos: o painel de produtos, o aviso e a causa de cada importação.
import { inteiro, porCento, meses } from './textos.js?v=6e0c5b3';

const PRODUTOS = [
  ['grao', 'Grão (fazenda)'],
  ['alimentos', 'Alimentos (fábrica)'],
  ['madeira', 'Madeira (madeireira)'],
  ['moveis', 'Móveis (fábrica)'],
  ['geral', 'Mercadoria (fábricas comuns)'],
];

/** Uma frase por produto que vem de fora: vazio se nada é importado. */
export function causasDaImportacao({ alimentos, grao, moveis, madeira, geral }) {
  const causas = [];
  if (alimentos.importado > 0) {
    causas.push(`Lojas importam ${porCento((1000 * alimentos.importado) / alimentos.pedido)} dos alimentos: faltam fábricas`);
  }
  if (grao.importado > 0) causas.push('Fábrica de alimentos usa grão de fora: faltam fazendas');
  if (moveis.importado > 0) {
    causas.push(`Lojas importam ${porCento((1000 * moveis.importado) / moveis.pedido)} dos móveis: faltam fábricas`);
  }
  if (madeira.importado > 0) causas.push('Fábrica de móveis usa madeira de fora: faltam madeireiras');
  if (geral.importado > 0) {
    causas.push(`Lojas importam ${porCento((1000 * geral.importado) / geral.pedido)} da mercadoria: faltam fábricas`);
  }
  return causas;
}

/** "As cadeias começam em N meses" durante o aviso; vazio fora dele. */
export function avisoDasCadeias({ meses_ate }) {
  return meses_ate == null ? '' : `As cadeias começam em ${meses(meses_ate)}`;
}

/** Se o botão de cadeias aparece: quando valem ou há aviso. */
export const cadeiasVisiveis = ({ ativas, meses_ate }) => ativas || meses_ate != null;

/** O painel: uma linha por produto e, se algo vem de fora, o porquê. */
export function painelDasCadeias(e) {
  const c = e.cadeias;
  const linhas = PRODUTOS.map(([chave, nome]) => {
    const p = c[chave];
    return `<tr><th scope="row">${nome}</th><td>${inteiro.format(p.feito)}</td><td>${inteiro.format(p.pedido)}</td><td>${inteiro.format(p.trocado)}</td><td>${inteiro.format(p.importado)}</td><td>${inteiro.format(p.exportado)}</td></tr>`;
  }).join('');
  const tabela = `<table><thead><tr><th scope="col">Produto</th><th scope="col">Feito aqui</th><th scope="col">Pedido</th><th scope="col">Trocado</th><th scope="col">Importado</th><th scope="col">Exportado</th></tr></thead><tbody>${linhas}</tbody></table>`;
  const aviso = avisoDasCadeias(c);
  const causas = causasDaImportacao(c).map((t) => `<p class="negativo">${t}</p>`).join('');
  const estado = c.ativas ? '' : `<p>${aviso || 'As cadeias ainda não valem nesta cidade.'}</p>`;
  return ['Cadeias de produção', `${estado}${tabela}${c.ativas ? causas : ''}`];
}
