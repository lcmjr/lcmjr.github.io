// Conteúdo dos painéis: cada função devolve [título, html].
import { LADO, TIPOS } from './mapa.js?v=225e081';
import { NOMES, CURTOS, RAMOS, inteiro, dinheiro, porMes, meses, moradores, porCento, frase } from './textos.js?v=225e081';

const linhas = (itens) =>
  `<dl>${itens.map(([nome, valor]) => `<div><dt>${nome}</dt><dd>${valor}</dd></div>`).join('')}</dl>`;

export const predioEm = (e, { linha, coluna }) =>
  e.predios.find((p) => linha - p.linha >= 0 && linha - p.linha < 2 && coluna - p.coluna >= 0 && coluna - p.coluna < 2);

/** O que falta para a prefeitura subir de nível e o que isso libera. */
function proximoNivel(e, p) {
  const { nivel, moradores: exigidos } = e.prefeitura;
  if (exigidos === null) return '';
  const tambem =
    (nivel + 1 === e.impostos.prefeitura ? ' e impostos por zona' : '') +
    (nivel + 1 === 3 ? ', com especialização de usinas e escolas' : '');
  const falta = (tem, preciso, formato) => (tem < preciso ? ` (faltam ${formato(preciso - tem)})` : '');
  return `<p>Para o nível ${nivel + 1}: ${moradores(exigidos)}${falta(e.populacao, exigidos, inteiro.format)}
    e ${dinheiro(p.melhoria.custo)}${falta(e.caixa, p.melhoria.custo, dinheiro)}.</p>
    <p>Libera: prédios de nível ${nivel + 1}${tambem}.</p>`;
}

/** Melhorar em um dos ramos, ou trocar o ramo de um prédio que já tem. */
function botoesDeRamo(p, ramos) {
  if (!ramos.length) return '';
  const botoes = ramos.map(({ ramo, efeito, custo, erro }) => {
    const [nome, faz] = RAMOS[p.tipo][ramo];
    const [acao, titulo, detalhe] = p.ramo
      ? ['trocar', `Trocar para ${nome} por ${dinheiro(custo)}`, porMes(efeito)]
      : ['ramo', `${nome} · ${porMes(efeito)}`, dinheiro(custo)];
    return `<button class="ramo" data-acao="${acao}" data-ramo="${ramo}"${erro ? ' disabled' : ''}>${titulo}
      <small>${detalhe} · ${faz}</small></button>`;
  });
  return `<p>Efeito no saldo com a cidade de agora:</p>${botoes.join('')}`;
}

/** `comparacao` é a resposta de `comparar` para este prédio. */
function painelDoPredio(e, p, comparacao) {
  const servico = e.servicos.find((s) => s.tipo === p.tipo);
  let html = '';
  if (servico?.raio) {
    html += `<p>${inteiro.format(servico.atendidos)} de ${moradores(e.populacao)} da cidade atendidos.</p>`;
  } else if (servico) {
    html += `<p>${inteiro.format(servico.atendidos)} de ${inteiro.format(servico.capacidade)} unidades usadas: moradores e empregos consomem.</p>`;
    if (e.consumo > servico.capacidade) {
      html += `<p class="negativo">Faltam ${inteiro.format(e.consumo - servico.capacidade)} unidades.</p>`;
    }
  }
  if (p.obra) {
    const troca = p.obra.nivel === p.nivel;
    const destino = troca ? RAMOS[p.tipo][p.obra.ramo][0] : `nível ${p.obra.nivel}`;
    html += `<p><strong>Em obra: ${destino} em ${meses(p.obra.meses)}.</strong></p>`;
  } else if (!servico) html += proximoNivel(e, p);
  html += `<p>Manutenção: ${dinheiro(p.manutencao)} por mês.</p>`;
  const melhoria = !p.obra && p.melhoria;
  const { melhorar, construir, ramos } = comparacao;
  const colunas = [];
  if (melhoria) colunas.push(['Melhorar', melhoria, meses(melhoria.meses), melhorar.ganho]);
  if (p.novo) colunas.push(['Construir outro', p.novo, 'na hora', construir?.ganho]);
  if (colunas.length) {
    const linha = (nome, valor) =>
      `<tr><th scope="row">${nome}</th>${colunas.map((c) => `<td>${valor(c)}</td>`).join('')}</tr>`;
    html += `<table><thead><tr><td></td>${colunas.map((c) => `<th scope="col">${c[0]}</th>`).join('')}</tr></thead><tbody>`;
    html += linha('Custo', (c) => dinheiro(c[1].custo));
    if (servico) {
      html += linha('Capacidade', (c) => `+${inteiro.format(c[1].capacidade)}`);
      html += linha('Atende a mais', (c) => (c[3] === undefined ? 'sem lugar' : `+${inteiro.format(c[3])}`));
    }
    html += linha('Manutenção', (c) => (c[1].ramos ? 'conforme o ramo' : `+${dinheiro(c[1].manutencao)}`));
    html += linha('Pronto', (c) => (c[2] === 'na hora' ? c[2] : `em ${c[2]}`));
    html += '</tbody></table>';
  }
  const botoes = [];
  const direta = melhoria && !melhoria.ramos;
  if (direta) {
    botoes.push(
      `<button class="principal" data-acao="melhorar"${melhorar.erro ? ' disabled' : ''}>Melhorar por ${dinheiro(melhoria.custo)}</button>`,
    );
  }
  if (p.novo) botoes.push('<button data-acao="construir">Construir outro</button>');
  const escolha = botoesDeRamo(p, ramos);
  if (botoes.length || escolha) {
    // Os dois ramos costumam ser recusados pelo mesmo motivo: aparece uma vez.
    const erros = new Set([direta && melhorar.erro, ...ramos.map((r) => r.erro)].filter(Boolean));
    const motivos = [...erros].map((erro) => `<p class="negativo">${frase(erro)}.</p>`).join('');
    html += `<div class="acoes">${escolha}<div class="botoes">${botoes.join('')}</div>${motivos}</div>`;
  }
  const ramo = p.ramo ? ` (${RAMOS[p.tipo][p.ramo][0]})` : '';
  return [`${NOMES[p.tipo]}, nível ${p.nivel}${ramo}`, html];
}

export function painelDaCelula(e, grade, alvo, comparacao) {
  const i = (alvo.linha * LADO + alvo.coluna) * 3;
  const tipo = TIPOS[grade[i]];
  if (tipo === 'Predio') return painelDoPredio(e, predioEm(e, alvo), comparacao);
  if (tipo === 'Rua') return ['Rua', `<p>Manutenção: ${dinheiro(e.rua_manutencao)} por mês.</p>`];
  if (tipo === 'Agua') return ['Água', '<p>Rio: não se constrói nem se demole.</p>'];
  if (tipo === 'Livre') return null;
  const [, ocupacao, ligada] = grade.subarray(i);
  const casa = tipo === 'Moradia';
  const total = casa ? e.moradores_por_lote : e.empregos_por_lote;
  return [
    `Lote de ${NOMES[tipo].toLowerCase()}`,
    `<p>${ocupacao} de ${total} ${casa ? 'moradores' : 'vagas abertas'}.</p>` +
      (ligada ? '' : '<p class="negativo">Falta rua encostada: o lote fica vazio.</p>'),
  ];
}

const ZONAS = [
  ['Moradia', 'moradia', 'da moradia'],
  ['Comercio', 'comercio', 'do comércio'],
  ['Industria', 'industria', 'da indústria'],
];

function impostos(e) {
  const { aliquotas, maxima, referencia, liberados, prefeitura, pesos } = e.impostos;
  if (!liberados) {
    const atuais = linhas(ZONAS.map(([zona], n) => [NOMES[zona], `${aliquotas[n]}%`]));
    return `<p>Liberado com a prefeitura no nível ${prefeitura}.</p>${atuais}`;
  }
  const [satisfacao, comercio, industria] = pesos.map((peso) => inteiro.format(peso / 10));
  const linhasDeImposto = ZONAS.map(([zona, receita, da], n) => {
    const botao = (sinal, verbo, nova) =>
      `<button data-acao="imposto" data-zona="${zona}" data-aliquota="${nova}" aria-label="${verbo} imposto ${da}"${
        nova < 0 || nova > maxima ? ' disabled' : ''
      }>${sinal}</button>`;
    return `<div class="imposto"><span>${NOMES[zona]}<small>${dinheiro(e.receitas[receita])} por mês</small></span>
      ${botao('−', 'Diminuir', aliquotas[n] - 1)}<b>${aliquotas[n]}%</b>${botao('+', 'Aumentar', aliquotas[n] + 1)}</div>`;
  }).join('');
  return `${linhasDeImposto}<p>Cada ponto acima de ${referencia}%: na moradia, tira ${satisfacao} pontos da satisfação;
    no comércio, fecha ${comercio}% das vagas; na indústria, ${industria}%. Abaixo, o efeito se inverte.</p>`;
}

/** A conta que o núcleo faz; tocar num fator abre o que o melhora. */
export function painelDaSatisfacao(e) {
  const { servicos, emprego, media, imposto, total, neutra } = e.satisfacao;
  const fator = (nome, valor, dados) =>
    `<button class="fator" ${dados}><span>${nome}</span><b${valor < neutra ? ' class="negativo"' : ''}>${porCento(valor)}</b></button>`;
  let html = `<p>Abaixo de ${porCento(neutra)}, os moradores vão embora. Falta de energia ou água também os afasta.</p>`;
  html += servicos.map((s) => fator(CURTOS[s.tipo], s.valor, `data-ferramenta="${s.tipo}"`)).join('');
  if (emprego !== null) html += fator('Emprego', emprego, 'data-grupo="zonas"');
  const pontos = `${imposto > 0 ? '+' : imposto < 0 ? '−' : ''}${inteiro.format(Math.abs(imposto) / 10)} pontos`;
  html += linhas([['Média', porCento(media)], ['Imposto da moradia', pontos], ['Satisfação', porCento(total)]]);
  html += '<div class="botoes"><button data-acao="financas">Mudar impostos</button></div>';
  return ['Satisfação', html];
}

export function painelDeFinancas(e) {
  const r = e.receitas;
  const d = e.despesas;
  const valores = (itens) => linhas(itens.map(([nome, v]) => [nome, dinheiro(v)]));
  let html = `<h3>Impostos</h3>${impostos(e)}`;
  html += '<h3>Receitas do mês</h3>';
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
