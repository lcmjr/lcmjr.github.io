// Conteúdo dos painéis: cada função devolve [título, html].
import { cadeiasVisiveis } from './cadeias.js?v=6e0c5b3';
import { CAMPOS, LADO, TIPOS } from './mapa.js?v=6e0c5b3';
import { painelDoRio, textoDaBase, textoDoModelo, textoDoParque } from './rio.js?v=6e0c5b3';
import { textoDoFunerario } from './funeral.js?v=6e0c5b3';
import { textoDoLixo } from './lixo.js?v=6e0c5b3';
import { canteiroEm, painelDaObra } from './obras.js?v=6e0c5b3';
import { NOMES, CURTOS, DO_SOCORRO, RAMOS, VEICULOS, VERBAS, POLITICAS, EVENTOS, RESPOSTAS, estadoDaPolitica, inteiro, decimal, dinheiro, porMes, meses, moradores, porCento, frase, fraseDoElo, funerario, CAUSAS_DO_VALOR } from './textos.js?v=6e0c5b3';

const linhas = (itens) =>
  `<dl>${itens.map(([nome, valor]) => `<div><dt>${nome}</dt><dd>${valor}</dd></div>`).join('')}</dl>`;

export const predioEm = (e, { linha, coluna }) =>
  e.predios.find((p) => linha - p.linha >= 0 && linha - p.linha < 2 && coluna - p.coluna >= 0 && coluna - p.coluna < 2);

/** O que falta para a prefeitura subir de nível e o que isso libera. */
function proximoNivel(e, p) {
  const { nivel, moradores: exigidos } = e.prefeitura;
  if (exigidos === null) return '';
  const tambem =
    (nivel + 1 === e.impostos.prefeitura ? ', impostos por zona' : '') +
    (nivel + 1 === e.verbas.prefeitura ? ', verbas por serviço' : '') +
    (nivel + 1 === e.politicas.prefeitura ? ', políticas da cidade' : '') +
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

/** Veículos, leitos e o último mês de chamados. */
function socorro(p, servico) {
  const [um, varios] = VEICULOS[p.tipo];
  const { veiculos, na_rua, leitos, ocupados } = p.frota;
  let html = `<p>${veiculos} ${veiculos === 1 ? um : varios}, ${na_rua} na rua.</p>`;
  if (leitos) html += `<p>${ocupados} de ${leitos} leitos ocupados.</p>`;
  const [atendidos, ...perdas] = servico.chamados;
  const causas = perdas
    .map((n, causa) => n && `${inteiro.format(n)} ${['longe demais', `sem ${um}`, 'sem leito'][causa]}`)
    .filter(Boolean);
  const perdidos = perdas.reduce((soma, n) => soma + n);
  const conta = (n, nome) => `${n ? inteiro.format(n) : 'nenhum'} ${nome}${n > 1 ? 's' : ''}`;
  return `${html}<p>Último mês na cidade: ${conta(atendidos, 'atendido')}, ${conta(perdidos, 'perdido')}${
    causas.length ? ` (${causas.join(', ')})` : ''
  }.</p>`;
}

/** Caminhões de lixo: quanto o prédio recolhe no mês e se as horas acabam antes. */
function coleta(p) {
  const { veiculos, carga, recolhido, teto, sem_horas } = p.frota;
  const caminhoes = `${veiculos} ${veiculos === 1 ? 'caminhão' : 'caminhões'}`;
  let html = `<p>${caminhoes}, carga ${inteiro.format(carga)}. Recolhe ${inteiro.format(Math.round(recolhido / 1000))} de ${inteiro.format(Math.round(teto / 1000))}.</p>`;
  if (sem_horas) html += '<p class="negativo">Os caminhões rodam demais: construa mais perto.</p>';
  return html;
}

/** Um botão por vaga de política; todos abrem o painel delas. */
function vagasDePolitica({ politicas }) {
  const { liberadas, prefeitura, vagas, lista } = politicas;
  if (!liberadas) return `<h3>Políticas</h3><p>Liberado com a prefeitura no nível ${prefeitura}.</p>`;
  const aprovadas = lista.filter((p) => p.aprovada);
  const botoes = Array.from({ length: vagas }, (_, n) => {
    const p = aprovadas[n];
    const [nome, estado] = p ? [POLITICAS[p.nome], estadoDaPolitica(p.aprovada)] : ['Vaga livre', 'Escolher política'];
    return `<button class="vaga" data-acao="politicas">${nome}<small>${estado}</small></button>`;
  });
  return `<h3>Políticas</h3>${botoes.join('')}`;
}

/** `comparacao` é a resposta de `comparar` para este prédio. */
function painelDoPredio(e, p, comparacao) {
  const servico = e.servicos.find((s) => s.tipo === p.tipo);
  let html = '';
  const modelo = p.modelo !== 'Padrao';
  if (funerario(p)) {
    html += textoDoFunerario(e, p);
  } else if (p.modelo === 'Manutencao') {
    html += textoDaBase(e, p);
  } else if (p.modelo === 'Parque') {
    html += textoDoParque(e, p);
  } else if (p.modelo === 'Aterro' || p.modelo === 'Incinerador') {
    html += textoDoLixo(e, p) + (p.frota?.carga ? coleta(p) : '');
  } else if (p.tipo === 'Energia' && modelo) {
    html +=
      p.modelo === 'Subestacao'
        ? '<p>Leva luz da usina para os lotes em volta.</p>'
        : `<p>Gera ${inteiro.format(p.capacidade)} unidades de luz.</p>`;
  } else if (modelo) {
    html += textoDoModelo(e, p);
  } else if (servico?.socorro) {
    html += socorro(p, servico);
  } else if (p.tipo === 'Lixo' && p.frota?.carga) {
    html += coleta(p);
  } else if (p.tipo === 'Educacao' && servico?.raio) {
    html += `<p>${inteiro.format(servico.atendidos)} de ${inteiro.format(servico.publico)} vagas pedidas atendidas.</p>`;
  } else if (servico?.raio) {
    html += `<p>${inteiro.format(servico.atendidos)} de ${moradores(e.populacao)} da cidade atendidos.</p>`;
  } else if (servico) {
    const usadas = Math.min(servico.atendidos, servico.capacidade);
    html += `<p>${inteiro.format(usadas)} de ${inteiro.format(servico.capacidade)} unidades usadas: moradores e empregos consomem.</p>`;
    if (servico.atendidos > usadas) {
      html += `<p>O reservatório cobre mais ${inteiro.format(servico.atendidos - usadas)}.</p>`;
    }
    if (servico.atendidos < e.consumo) {
      html += `<p class="negativo">Faltam ${inteiro.format(e.consumo - servico.atendidos)} unidades.</p>`;
    }
  }
  if (p.obra) {
    const troca = p.obra.nivel === p.nivel;
    const destino = troca ? RAMOS[p.tipo][p.obra.ramo][0] : `nível ${p.obra.nivel}`;
    html += `<p><strong>Em obra: ${destino} em ${meses(p.obra.meses)}.</strong></p>`;
  } else if (!servico) html += proximoNivel(e, p);
  if (!servico) html += '<div class="botoes"><button data-acao="obras">Grandes obras</button></div>';
  html += `<p>Manutenção: ${dinheiro(p.manutencao)} por mês.</p>`;
  if (p.tipo === 'Prefeitura') html += `${vagasDePolitica(e)}<div class="botoes"><button data-acao="bairros">Bairros</button></div>`;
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
    if (servico?.socorro) {
      html += linha('Veículos', (c) => `+${c[1].veiculos}`);
      if (p.frota.leitos) html += linha('Leitos', (c) => `+${c[1].leitos}`);
      html += linha('Chamados a mais por mês', (c) => (c[3] === undefined ? 'sem lugar' : `+${decimal.format(c[3] / 1000)}`));
    } else if (servico) {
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
  return [modelo ? NOMES[p.modelo] : `${NOMES[p.tipo]}, nível ${p.nivel}${ramo}`, html];
}

/** O que mais segura o lote e o botão que leva a agir. */
function oQueSegura(e, { cidade, pior }) {
  // Sem um serviço deste lote pior que a cidade, a causa é da cidade inteira: dizer qual.
  const doLote = pior && pior.valor < cidade;
  const semRede = e.satisfacao.servicos.find((s) => (s.tipo === 'Energia' || s.tipo === 'Agua') && s.valor < 1000);
  if (!doLote && !semRede && e.elo) return eloMaisFraco(e);
  let texto = 'O que segura é a cidade: veja a satisfação';
  let botao = 'data-acao="satisfacao">Ver satisfação';
  if (!doLote && semRede) {
    const { tipo } = semRede;
    texto = `Falta ${tipo === 'Agua' ? 'água' : 'energia'} na cidade`;
    botao = `data-ferramenta="${tipo}">Construir ${NOMES[tipo].toLowerCase()}`;
  }
  if (doLote) {
    const { tipo, valor } = pior;
    const nome = CURTOS[tipo].toLowerCase();
    if (e.servicos.find((s) => s.tipo === tipo).socorro) {
      texto = `O socorro ${DO_SOCORRO[tipo]} não ${valor ? 'dá conta dos chamados' : 'chega a tempo'}`;
    } else texto = valor ? `Falta vaga na ${nome} para parte daqui` : `Falta ${nome} perto`;
    botao = `data-ferramenta="${tipo}">Construir ${NOMES[tipo].toLowerCase()}`;
  }
  return `<p><strong>${texto}.</strong></p><div class="botoes"><button class="principal" ${botao}</button></div>`;
}

/** Satisfação do lote, o que pede o próximo nível e quando ele muda. */
function nivelDoLote(e, lote, cabem, unidade) {
  const { sobe, desce, meses_para_subir, meses_para_descer } = e.niveis;
  const { nivel, espera, total } = lote;
  const vaiCair = espera < 0 && total < desce[nivel - 2];
  const bem = total >= (nivel < 3 ? sobe[nivel - 1] : desce[1]);
  let html = `<p>Satisfação do lote: <strong>${porCento(total)}</strong>.</p>`;
  if (nivel < 3) html += `<p>O nível ${nivel + 1} pede ${porCento(sobe[nivel - 1])} e cabem ${cabem[nivel]} ${unidade}.</p>`;
  if (lote.falta_formados) html += '<p class="negativo">Espera trabalhadores formados.</p>';
  // A escola do bairro pede mais ou menos que a média da cidade.
  if (Math.abs(lote.escola) >= 50) {
    const por = Math.round(Math.abs(lote.escola) / 10);
    html += `<p>Pede ${por}% ${lote.escola > 0 ? 'mais' : 'menos'} escola que a média.</p>`;
  }
  if (vaiCair) {
    const faltam = meses_para_descer + espera;
    html += `<p class="negativo">Pode cair de nível ${faltam > 0 ? `em ${meses(faltam)}` : 'a qualquer mês'}.</p>`;
  }
  if (lote.fumaca > 0) html += `<p class="negativo">Fumaça: −${inteiro.format(lote.fumaca / 10)} pontos. Afaste as fábricas</p>`;
  if (lote.valor !== undefined) {
    html += `<p>Valor do terreno: <strong>${lote.valor}</strong> de 100.</p>`;
    html += lote.causas.map((c) => `<p class="${c.pontos < 0 ? 'negativo' : ''}">${CAUSAS_DO_VALOR[c.origem]}: ${c.pontos > 0 ? '+' : '−'}${Math.abs(c.pontos)}</p>`).join('');
  }
  if (!bem) return html + oQueSegura(e, lote);
  if (nivel === 3) return `${html}<p>Está no nível máximo.</p>`;
  const faltam = meses_para_subir - Math.max(espera, 0);
  return `${html}<p>${faltam > 0 ? `Pode subir em ${meses(faltam)}, se continuar assim.` : 'Pronto: sobe em um dos próximos meses.'}</p>`;
}

/** Manutenção e, com o trânsito liberado, as viagens que passam na rua ou no cruzamento. */
function painelDaRua(nome, manutencao, trecho, noMapaTransito) {
  // Junto da manutenção para não crescer o painel: no celular estreito ele cobria o cruzamento.
  const sinal = trecho?.semaforo ? ' Tem semáforo.' : '';
  let html = `<p>Manutenção: ${dinheiro(manutencao)} por mês.${sinal}</p>`;
  if (trecho?.reformada) html += `<p>Reformado: bônus por mais ${inteiro.format(trecho.reformada)} meses.</p>`;
  if (!trecho) return [nome, html];
  const { cruzamento, viagens, uso, atraso, origens } = trecho;
  // No cruzamento o atraso vem em milésimos de quadradinho; no trecho, por mil do tempo livre.
  let demora = 'nenhum';
  if (cruzamento && atraso >= 50) demora = `${decimal.format(atraso / 1000)} quadradinhos a mais`;
  else if (!cruzamento && atraso >= 10) demora = `${porCento(atraso)} a mais`;
  html += linhas([
    ['Viagens por mês', inteiro.format(viagens)],
    ['Uso', `${porCento(uso)} da capacidade`],
    ['Atraso', demora],
  ]);
  if (origens.length) {
    html += `<p>${noMapaTransito ? 'Metade das viagens sai dos lotes em azul.' : 'O mapa Trânsito mostra de onde vêm as viagens.'}</p>`;
  }
  return [cruzamento ? 'Cruzamento' : nome, html];
}

/** `vizinhos` só vem para a loja de alta densidade; `lote`, para o lote ocupado; `trecho`, para a rua. */
export function painelDaCelula(e, grade, alvo, comparacao, vizinhos, lote, trecho, noMapaTransito) {
  const i = (alvo.linha * LADO + alvo.coluna) * CAMPOS;
  const tipo = TIPOS[grade[i]];
  if (tipo === 'Predio') return painelDoPredio(e, predioEm(e, alvo), comparacao);
  if (tipo === 'Obra') return painelDaObra(e, canteiroEm(e, alvo));
  if (tipo === 'Rua' || tipo === 'Ponte') {
    // Avenida paga a mais de manter que a rua; a mão única é mantida como rua.
    const padraoVia = grade[i + 3];
    const base = tipo === 'Rua' ? e.rua_manutencao : e.ponte_manutencao;
    const avenida = padraoVia === 1;
    const manutencao = avenida ? base + e.vias.avenida_manutencao - e.rua_manutencao : base;
    const nome = avenida ? 'Avenida' : padraoVia === 6 ? 'Rotatória' : padraoVia >= 2 ? 'Mão única' : tipo;
    return painelDaRua(nome, manutencao, trecho, noMapaTransito);
  }
  if (tipo === 'Agua') return painelDoRio(e, alvo.linha);
  if (tipo === 'Livre') return null;
  const [, ocupacao, ligada, padrao, noNivel, total] = grade.subarray(i);
  const casa = tipo === 'Moradia';
  // Quanto cabe em cada um dos três níveis.
  const cabem = e.por_lote[TIPOS.indexOf(tipo) - TIPOS.indexOf('Moradia')][padrao];
  let html = `<p>${ocupacao} de ${total} ${casa ? 'moradores' : 'vagas abertas'}.</p>`;
  const escritorio = tipo === 'Comercio' && padrao === 2;
  if (escritorio) html += '<p>Não depende de clientes; pede moradores com ensino médio ou superior.</p>';
  const hotel = tipo === 'Comercio' && padrao === 3;
  if (hotel) {
    html += `<p>Vive dos visitantes, que vêm pela estrada atraídos por parques e grandes obras. Visitantes no mês: ${inteiro.format(e.hotel.visitantes)}; hospedados: ${inteiro.format(e.hotel.hospedados)}.</p>`;
  }
  const alimentos = tipo === 'Industria' && padrao === 2;
  if (alimentos) html += '<p>Fábrica de alimentos: usa o grão da fazenda e alimenta as lojas.</p>';
  const madeireira = tipo === 'Industria' && padrao === 3;
  if (madeireira) html += '<p>Sem fumaça; só fica na mata. Entrega a madeira da fábrica de móveis.</p>';
  const moveis = tipo === 'Industria' && padrao === 4;
  if (moveis) html += '<p>Fábrica de móveis: usa madeira e abastece as lojas.</p>';
  const fazenda = tipo === 'Industria' && padrao === 1;
  if (fazenda) {
    html += `<p>Sem fumaça; fica até ${e.fazenda.colunas_do_rio} quadradinhos do rio. Na seca, rende e abastece menos.</p>`;
  }
  const bonus = porCento(e.bonus_do_edificio);
  const noEdificio = total > cabem[noNivel - 1];
  if (noEdificio) html += `<p>Parte de um edifício de 4 lotes: cabe ${bonus} a mais.</p>`;
  // No nível máximo, só um edifício desfeito deixa gente sobrando.
  const porque = noNivel === 3 ? 'O edifício se desfez' : 'O lote perdeu nível';
  if (ocupacao > total) html += `<p>${porque}: quem está fica, mas ninguém novo entra.</p>`;
  if (!ligada) html += '<p class="negativo">Falta rua encostada: o lote fica vazio.</p>';
  const celula = alvo.linha * LADO + alvo.coluna;
  if (e.rede.sem_ligacao.includes(celula)) {
    html += '<p class="negativo">Sem ligação de água: a rua daqui não chega a nenhuma fonte.</p>';
  } else if (e.rede.secos.includes(celula)) {
    html += '<p class="negativo">Sem água que chegue: o cano do caminho está cheio. Não recebe gente.</p>';
  }
  if (vizinhos < e.alta.vizinhos) {
    html += `<p class="negativo">Só abre vagas novas com ${e.alta.vizinhos} moradores a até ${e.alta.raio} quadradinhos. Hoje são ${inteiro.format(vizinhos)}.</p>`;
  }
  if (lote) html += nivelDoLote(e, lote, cabem, casa ? 'moradores' : 'vagas');
  if (lote?.viagem) {
    const { quadradinhos, tira } = lote.viagem;
    html += `<p>Viagem até o trabalho: ${inteiro.format(quadradinhos)} quadradinhos.${tira > 0 ? ` Tira ${porCento(tira)} da satisfação do lote.` : ''}</p>`;
  }
  if (lote) html += meioDoLote(lote.carro, lote.onibus);
  if (noNivel < 3) html += `<p>Bloco igual no nível 3 vira edifício: +${bonus}.</p>`;
  const nivel = lote ? `, nível ${lote.nivel}` : '';
  const sufixo = madeireira ? ', madeireira' : moveis ? ', fábrica de móveis' : fazenda ? ', fazenda' : alimentos ? ', fábrica de alimentos' : padrao === 1 ? ', alta densidade' : escritorio ? ', escritório' : hotel ? ', hotel' : '';
  return [`Lote de ${NOMES[tipo].toLowerCase()}${sufixo}${nivel}`, html];
}

// Como os moradores do lote fazem cada viagem: de carro ou a pé.
function meioDoLote([trabalho, compras], onibus = [null, null]) {
  // `por` é a % de carro; `bus`, a % de ônibus. O resto vai a pé.
  const frase = (por, bus) => {
    const carro = Math.round(por / 10);
    const de_onibus = Math.round((bus ?? 0) / 10);
    const a_pe = 10 - carro - de_onibus;
    if (carro === 0 && de_onibus === 0) return 'quase todos vão a pé';
    if (carro === 10) return 'quase todos vão de carro';
    if (de_onibus === 0) return `${carro} em 10 vão de carro, ${10 - carro} a pé`;
    return `${carro} em 10 vão de carro, ${de_onibus} de ônibus, ${a_pe} a pé`;
  };
  let html = '';
  if (trabalho !== null) html += `<p>Ao trabalho, ${frase(trabalho, onibus[0])}.</p>`;
  if (compras !== null) html += `<p>Às compras, ${frase(compras, onibus[1])}.</p>`;
  return html;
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

/** Por zona, quantos lotes ocupados em cada nível. */
function niveis(e) {
  const linha = (nome, celulas) => `<tr><th scope="row">${nome}</th>${celulas.map((n) => `<td>${inteiro.format(n)}</td>`).join('')}</tr>`;
  return `<table><thead><tr><td></td>${[1, 2, 3].map((n) => `<th scope="col">Nível ${n}</th>`).join('')}</tr></thead>
    <tbody>${ZONAS.map(([zona], n) => linha(NOMES[zona], e.niveis.lotes[n])).join('')}</tbody></table>`;
}

/** Uma linha por serviço que já tem prédio. */
function verbas(e) {
  const { liberadas, prefeitura, opcoes } = e.verbas;
  if (!liberadas) return `<p>Liberado com a prefeitura no nível ${prefeitura}.</p>`;
  const linhasDeVerba = e.servicos
    .filter((s) => e.predios.some((p) => p.tipo === s.tipo))
    .map((s) => {
      const botoes = VERBAS.map(
        (nome, n) =>
          `<button data-acao="verba" data-tipo="${s.tipo}" data-verba="${n}" aria-pressed="${s.verba === n}" aria-label="Verba ${nome} de ${CURTOS[s.tipo]}">${nome}</button>`,
      ).join('');
      return `<div class="verba" role="group" aria-label="${CURTOS[s.tipo]}"><span>${CURTOS[s.tipo]}</span><div class="botoes">${botoes}</div></div>`;
    })
    .join('');
  const efeitos = opcoes
    .map(({ manutencao, efeito }, n) => `${VERBAS[n]}: manutenção ${porCento(manutencao)}, efeito ${porCento(efeito)}.`)
    .join('<br>');
  return `${linhasDeVerba}<p>${efeitos}</p>
    <p>O efeito é a capacidade do serviço; no socorro, a pressa dos veículos e os leitos.</p>
    <p>Baixar a verba só economiza a partir do próximo mês.</p>`;
}

const MARCAR = { Moradia: 'Marcar moradias', Comercio: 'Marcar comércio', Industria: 'Marcar indústria' };
const MAIS = { Moradia: 'mais moradias', Comercio: 'mais comércio', Industria: 'mais indústria' };
// Onde se age quando não falta lote; no desemprego, qualquer uma das zonas.
const ZONA_DO_PROBLEMA = {
  FaltamLojas: 'Comercio',
  LojasImportam: 'Industria',
  MaoDeObraCara: 'Moradia',
  AluguelAlto: 'Moradia',
};

/** O elo mais fraco: a frase, a causa e o botão que leva a agir. */
function eloMaisFraco(e) {
  if (!e.elo) return '<p><strong>Nada segura a cidade agora.</strong></p>';
  const { problema, tipo, causa, zona } = e.elo;
  const porque = {
    FaltaLote: () => `Marque ${MAIS[zona]}.`,
    ImpostoDasEmpresas: () => 'Imposto das empresas alto: baixe em Finanças.',
    PoucosClientes: () => 'Poucos clientes: a renda caiu. Espere os empregos voltarem antes de marcar mais casas.',
    Politica: () => 'A poupança em casa faz as fábricas quererem menos vagas.',
    MercadoEmBaixa: () => `A procura de fora caiu: volta ao normal em ${meses(e.mercado.onda.acaba_em)}.`,
  }[causa]?.();
  const alvo = zona ?? ZONA_DO_PROBLEMA[problema];
  const [dados, rotulo] = causa === 'Politica'
    ? ['data-acao="politicas"', 'Ver políticas']
    : problema === 'ImpostoDaMoradia' || causa === 'ImpostoDasEmpresas' || causa === 'MercadoEmBaixa'
      ? ['data-acao="financas"', 'Abrir Finanças']
      : tipo
        ? [`data-ferramenta="${tipo}"`, `Construir ${NOMES[tipo].toLowerCase()}`]
        : alvo
          ? [`data-ferramenta="${alvo}"`, MARCAR[alvo]]
          : ['data-grupo="zonas"', 'Abrir zonas'];
  return `<p><strong>${fraseDoElo(e)}</strong></p>${porque ? `<p class="causa">${porque}</p>` : ''}
    <div class="botoes"><button class="principal" ${dados}>${rotulo}</button></div>`;
}

/** Procura de fora, só para a cidade que já negocia. */
function mercadoExterno({ mercado }) {
  if (!mercado) return '';
  const { procura, onda } = mercado;
  let frase = 'Estável, sem mudança anunciada.';
  if (onda?.comeca_em) {
    const muda = onda.procura > 1000 ? 'Sobe' : 'Cai';
    const dura = onda.acaba_em - onda.comeca_em;
    frase = `${muda} para ${porCento(onda.procura)} em ${meses(onda.comeca_em)}, por ${meses(dura)}.`;
  } else if (onda) {
    frase = `Em ${onda.procura > 1000 ? 'alta' : 'baixa'} por mais ${meses(onda.acaba_em)}.`;
  }
  return `<h3>Mercado externo</h3>${linhas([['Procura de fora', `${porCento(procura)} do normal`]])}<p>${frase}</p>`;
}

/** Quantos moradores têm cada grau de estudo. */
function estudo(e) {
  const nomes = ['Sem estudo', 'Básico', 'Médio', 'Superior'];
  return `<h3>Estudo</h3>${linhas(nomes.map((nome, i) => [nome, inteiro.format(e.formados[i])]))}`;
}

/** Quantos moradores de cada faixa há na cidade e as mortes do último mês. */
function idades(e) {
  const { faixas, mortes } = e.idades;
  const nomes = ['Crianças', 'Jovens', 'Adultos', 'Idosos'];
  return `<h3>Idades</h3>${linhas([
    ...nomes.map((nome, i) => [nome, inteiro.format(faixas[i])]),
    ['Mortes no último mês', inteiro.format(mortes)],
  ])}`;
}

/** O elo mais fraco no alto e a conta que o núcleo faz; tocar num fator abre o que o melhora. */
export function painelDaSatisfacao(e) {
  const { servicos, emprego, media, imposto, compras, rio, poluicao, mortos, obras, total, neutra } = e.satisfacao;
  const { fama, tendencia, desemprego, renda, salario, abastecimento } = e.pulso;
  const fator = (nome, valor, dados) =>
    `<button class="fator" ${dados}><span>${nome}</span><b${valor < neutra ? ' class="negativo"' : ''}>${porCento(valor)}</b></button>`;
  let html = `${eloMaisFraco(e)}<h3>A conta de hoje</h3>
    <p class="causa">Fama abaixo de ${porCento(neutra)} afasta moradores. Falta de energia, água ou emprego também.</p>`;
  html += servicos.map((s) => fator(CURTOS[s.tipo], s.valor, `data-ferramenta="${s.tipo}"`)).join('');
  if (emprego !== null) html += fator('Emprego', emprego, 'data-grupo="zonas"');
  const pontos = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${inteiro.format(Math.abs(n) / 10)} pontos`;
  html += linhas([
    ['Média', porCento(media)],
    ['Imposto da moradia', pontos(imposto)],
    ['Compras', pontos(compras)],
    ...(rio ? [['Margem do rio seca', pontos(rio)]] : []),
    ...(poluicao ? [['Fumaça', pontos(poluicao)]] : []),
    ...(mortos ? [['Mortos sem destino', pontos(mortos)]] : []),
    ...(obras ? [['Grandes obras', pontos(obras)]] : []),
    ['Satisfação', porCento(total)],
    ['Fama', `${porCento(fama)}, ${['caindo', 'estável', 'subindo'][tendencia + 1]}`],
  ]);
  html += '<div class="botoes"><button data-acao="financas">Mudar impostos</button></div>';
  html += '<h3>Trabalho e consumo</h3>';
  html += linhas([
    ['Desemprego', porCento(desemprego)],
    ['Renda', `${porCento(renda)} do normal`],
    ['Salário', `${porCento(salario)} do normal`],
    ['Mercadoria feita aqui', porCento(abastecimento)],
  ]);
  html += mercadoExterno(e);
  html += idades(e);
  html += estudo(e);
  return ['Por que a cidade está assim?', html];
}

export function painelDeFinancas(e) {
  const r = e.receitas;
  const d = e.despesas;
  const valores = (itens) => linhas(itens.map(([nome, v]) => [nome, dinheiro(v)]));
  let html = `<h3>Impostos</h3>${impostos(e)}<h3>Verbas</h3>${verbas(e)}`;
  const { vigor } = e.eventos;
  if (vigor) {
    html += `<h3>Em curso</h3><p>${EVENTOS[vigor.evento]} (${RESPOSTAS[vigor.resposta].toLowerCase()}): acaba em ${meses(vigor.meses)}.</p>`;
  }
  html += '<h3>Receitas do mês</h3>';
  html += valores([
    ['Moradia', r.moradia],
    ['Comércio', r.comercio],
    ['Indústria', r.industria],
    ...(r.faculdade ? [['Faculdade', r.faculdade]] : []),
    ...(r.venda_energia ? [['Venda de energia', r.venda_energia]] : []),
    ...(r.onibus ? [['Tarifa de ônibus', r.onibus]] : []),
    ...(r.caixa_parado ? [['Caixa parado', -r.caixa_parado]] : []),
  ]);
  const parado = e.caixa_parado;
  if (parado.cobra && parado.meses >= (parado.limite - 1) * 1000) {
    html += `<p class="negativo">${decimal.format(parado.meses / 1000)} meses de receita em caixa. Acima de ${parado.limite}, ela cai.</p>`;
  }
  const cadeias = cadeiasVisiveis(e.cadeias) ? '<button data-acao="cadeias">Cadeias de produção</button>' : '';
  html += `<div class="botoes"><button data-acao="obras">Grandes obras</button>${cadeias}</div>`;
  html += `<h3>Lotes por nível</h3>${niveis(e)}`;
  html += '<h3>Despesas do mês</h3>';
  html += valores([
    ['Prédios', d.predios],
    ['Ruas', d.ruas],
    ...(d.politicas ? [['Políticas', d.politicas]] : []),
    ...(d.onibus ? [['Ônibus em linha', d.onibus]] : []),
    ...(d.esgoto ? [['Multa do esgoto', d.esgoto]] : []),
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

/** Um terreno à venda: o preço, o que falta para liberar e o botão de comprar. */
export function painelDoTerreno(e, { id, erro }) {
  const t = e.terrenos.find((x) => x.id === id);
  let falta = '';
  if (!t.liberado) {
    falta = t.moradores !== null && e.populacao < t.moradores
      ? `<p>Libera com ${moradores(t.moradores)}.</p>`
      : '<p>Compre antes o terreno ao lado.</p>';
  }
  const html = `<p>Preço: ${dinheiro(t.preco)}</p>${falta}${erro ? `<p class="negativo">${erro}</p>` : ''}
    <div class="botoes"><button class="principal" data-acao="comprar-terreno" ${t.liberado ? '' : 'disabled'}>Comprar</button></div>`;
  return ['Terreno à venda', html];
}

/** Os começos de uma cidade nova: valor do núcleo, nome e o que muda. */
const COMECOS = [
  ['Vale', 'Vale', 'O rio passa de um lado, longe da prefeitura.'],
  ['RioPerto', 'Rio perto', 'O rio passa junto do centro: ponte cedo, água à mão.'],
  ['Heranca', 'Herança', 'Mais caixa agora, com uma dívida para pagar.'],
];

export function painelDeNovaCidade() {
  const opcoes = COMECOS.map(
    ([id, nome, texto]) => `<p>${texto}</p><div class="botoes"><button data-acao="sim-nova" data-comeco="${id}">${nome}</button></div>`,
  ).join('');
  const html = `<p>A cidade atual será apagada. Exporte antes se quiser guardá-la.</p>${opcoes}
    <div class="botoes"><button data-acao="voltar">Cancelar</button></div>`;
  return ['Nova cidade', html];
}

export const CONFIRMACOES = {
  importar: ['Importar cidade', 'O arquivo importado substitui a cidade atual.', 'Escolher arquivo'],
};
