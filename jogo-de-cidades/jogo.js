import { carregarPonte } from './ponte.js?v=6e0c5b3';
import { criarMapa, CAMPOS, LADO, TIPOS } from './mapa.js?v=6e0c5b3';
import { anotar, medir } from './medidor.js?v=6e0c5b3';
import { comandosDe, obraDeLuzComandos, ruaInteira } from './comandos.js?v=6e0c5b3';
import { avisoAtual } from './avisos.js?v=6e0c5b3';
import { painelDeMetas, progresso, cumpridas, premioDe, fraseDaMeta, marcoDeMoradores, avisoDeVocacao, vocacoesCumpridas } from './metas.js?v=6e0c5b3';
import { painelDaCelula, painelDeFinancas, painelDaSatisfacao, painelDoTerreno, painelDeNovaCidade, predioEm, CONFIRMACOES } from './paineis.js?v=6e0c5b3';
import { painelDePoliticas } from './politicas.js?v=6e0c5b3';
import { painelDeBairros } from './bairros.js?v=6e0c5b3';
import { painelDasCadeias } from './cadeias.js?v=6e0c5b3';
import { painelDoEvento } from './eventos.js?v=6e0c5b3';
import { cartoesDeAgua, painelDaRede, textoDaPrevia, textoDaSaida } from './rio.js?v=6e0c5b3';
import { cartoesDeEnergia } from './energia.js?v=6e0c5b3';
import { cartoesDeLixo } from './lixo.js?v=6e0c5b3';
import { cartoesDaSaude } from './funeral.js?v=6e0c5b3';
import { NOMES, CURTOS, GRUPOS, AGUAS, SAIDAS, ENERGIAS, LUZ, SAUDES, LIXOS, funerario, semAtendimento, CAUSAS_DO_VALOR, inteiro, decimal, dinheiro, moradores, quemSai, porCento, frase } from './textos.js?v=6e0c5b3';
import { painelDasObras, obraDe, placar } from './obras.js?v=6e0c5b3';
import { planejamento, planejando, comecar, cancelar, desfazer, acrescentar, comandoDaLinha, camadaDeOnibus, painelDeOnibus, painelDaParada, conferirLinhas, marcarApagando } from './onibus.js?v=6e0c5b3';

// O GitHub Pages divide o localStorage entre projetos: o prefixo evita colisão.
const CHAVE = 'jogo-de-cidades';
const ARQUIVO_MAXIMO = 1_000_000;

const $ = (id) => document.getElementById(id);
const daAgua = (nome) => AGUAS.includes(nome) || SAIDAS.includes(nome) || nome === 'Adutora' || nome === 'Manutencao';

/** A visão Idade dos canos: liga com o botão do painel da rede. */
let idadeLigada = false;

// O detalhe do leitor de JSON vem em inglês e não ajuda o jogador.
const motivo = (erro) => erro.replace(/^(texto|pedido) inválido: .*/s, 'o arquivo está danificado');

/** Só reescreve quando muda, para não perder foco nem toque a cada dia. */
function escrever(elemento, html) {
  if (elemento.dataset.html === html) return;
  elemento.dataset.html = html;
  elemento.innerHTML = html;
}

let ponte; // a da página: só o motor
let chamar; // pergunta ao worker, onde a cidade fica
let salvo; // texto do salvo da cidade, atualizado a cada mudança
let cidadeAberta = 0; // troca a cada cidade nova: o dia da anterior não vale mais
let vez = 0; // o desenho de tela mais novo; os anteriores são descartados
let desenho;
let passando = false; // há um dia sendo calculado
let e; // estado dos painéis
let grade;
let aberta = false; // há cidade carregada: só então se salva
let velocidade = 0;
let relogio;
let ferramenta = null;
let grupo = null;
let previa = null; // { area, comandos, custo | erro, saem, ganho }
let painel = null; // { tipo, linha, coluna }
let comparacao; // `comparar` do prédio do painel aberto
let trecho; // `trecho` da rua do painel aberto
let mapaEscolhido = null; // serviço do seletor de mapas ou 'Transito'; null é o normal
// Legenda de cada visão: 1 a 4 itens, cada um com a cor da sua marca (`verde`, `amarelo`, `vermelho`,
// `cinza`, `azul` ou `escola`), e o total quando a visão tem um.
const LEGENDAS = {
  socorro: [['até metade do prazo', 'verde'], ['no prazo', 'amarelo'], ['tarde demais', 'vermelho']],
  Transito: [['com folga', 'verde'], ['quase cheia', 'amarelo'], ['cheia: atrasa', 'vermelho']],
  Agua: [['com folga', 'verde'], ['acima de 80%', 'amarelo'], ['cano cheio', 'vermelho'], ['sem caminho até a água', 'cinza']],
  Energia: [['ligada à usina', 'verde'], ['sem ligação', 'cinza'], ['lote sem luz', 'vermelho']],
  Lixo: [['até metade do alcance', 'verde'], ['no alcance', 'amarelo'], ['longe demais', 'vermelho']],
  Cemiterio: [['até metade do alcance', 'verde'], ['no alcance', 'amarelo'], ['longe demais', 'vermelho'], ['lote com bônus', 'azul']],
  Educacao: [['atendido', 'escola'], ['no alcance, sem vaga', 'amarelo'], ['fora do alcance', 'vermelho']],
  Idades: [['crianças', 'crianca'], ['jovens', 'jovem'], ['adultos', 'adulto'], ['idosos', 'idoso'], ['equilibrado', 'equilibrado']],
};
// Linha do total de cada visão que tem um; a cobertura vem por mil.
const TOTAIS = {
  Energia: (t) => `Luz: ${porCento(t)} atendida`,
  Lixo: (t) => `Lixo: ${porCento(t)} recolhido`,
  Cemiterio: (t) => `Mortos com destino: ${porCento(t)}`,
};
let falhaAoSalvar = false;
let cumprida = null; // aviso da meta que acabou de ser cumprida
let fimDaCumprida;
let migrada = null; // aviso de cidade salva com custos de antes, uma vez só
let fimDaMigrada;
// Reescrever o painel no meio de um toque trocaria o botão e perderia o clique.
let dedoNoPainel = null; // pointerId

const mapa = criarMapa($('mapa'), $('veiculos'), {
  // A ponte carrega depois do mapa: ele só a pede quando desenha.
  ponte: () => ponte,
  // Sem WebGL2 não há como desenhar o mapa. O aviso vem depois do resto da página: `dialogo` ainda não existe aqui.
  semPlaca: () =>
    queueMicrotask(() =>
      dialogo('O mapa não pode ser desenhado', 'Este navegador não tem WebGL2. Atualize o navegador ou abra o jogo em outro.', [
        ['Recarregar', () => location.reload()],
      ]),
    ),
  forma: () => {
    // A linha é de dois toques, sem arrasto: o toque chega como toque.
    if (!aberta || !ferramenta || ferramenta === 'Linha') return null;
    if (['rua', 'Avenida', 'MaoUnica', 'Adutora'].includes(ferramenta)) return 'linha';
    // A rotatória é uma peça de uma célula: o toque escolhe o cruzamento.
    if (ferramenta === 'Rotatoria') return 'predio';
    return GRUPOS.predios.includes(ferramenta) || GRUPOS.obras.includes(ferramenta) ? 'predio' : 'retangulo';
  },
  lado: () => (ferramenta === 'Rotatoria' ? 1 : (obraDe(e, ferramenta)?.lado ?? 2)),
  // Dedo parado numa rua com a adutora: a rua toda.
  segurar: (linha, coluna) => (ferramenta === 'Adutora' ? ruaInteira(linha, coluna, celula) : null),
  tocar(linha, coluna) {
    if (!aberta) return;
    if (mapaEscolhido === 'Onibus' && !ferramenta) return tocarOnibus(linha, coluna);
    const terreno = e.terrenos.find(
      (t) => !t.comprado && linha >= t.linha && linha < t.linha + t.altura && coluna >= t.coluna && coluna < t.coluna + t.largura,
    );
    if (ferramenta === 'Linha') return tocarLinha(linha, coluna);
    const tipo = celula(linha, coluna);
    if (terreno) painel = { tipo: 'terreno', id: terreno.id };
    else painel = tipo === 'Livre' ? null : { tipo: 'celula', linha, coluna };
    desenharTela();
  },
  area(area) {
    painel = null;
    previa = { area };
    desenharTela();
  },
});

const celula = (linha, coluna) => TIPOS[grade[(linha * LADO + coluna) * CAMPOS]];
const padraoDe = (linha, coluna) => grade[(linha * LADO + coluna) * CAMPOS + 3];
const vizinhosDe = async (linha, coluna) => (await pedir({ op: 'vizinhos', linha, coluna })).vizinhos;

async function perguntar(mensagem) {
  try {
    const resposta = await chamar(mensagem);
    anotar('rust', resposta.ms);
    return resposta;
  } catch (erro) {
    quebrar(erro);
    throw erro;
  }
}

async function pedir(pedido) {
  const resposta = await perguntar({ pedido });
  salvo = resposta.salvo ?? salvo;
  return resposta.r;
}

/** Depois de um erro dentro do wasm não se confia mais na memória dele: não salvar. */
function quebrar(erro) {
  console.error(erro);
  aberta = false;
  mudarVelocidade(0);
  dialogo('O jogo parou', 'Recarregue a página. O último jogo salvo continua guardado.', [
    ['Recarregar', () => location.reload()],
  ]);
}

/** Preenche `p` (a prévia aberta) com custo, erro e o que a construção faria. */
async function avaliarPrevia(p) {
  const f = ferramenta;
  const { l0, c0, l1, c1 } = p.area;
  // A obra sugerida pelo aviso leva a subestação e a linha juntas; as outras ferramentas, pelo núcleo.
  p.comandos = p.luz ? obraDeLuzComandos(p.luz) : comandosDe(f, p.area, celula, padraoDe, e.predios, e.obras.canteiros, e.rede.adutoras);
  const r = await pedir({ op: 'previa', comandos: p.comandos });
  const extra = {};
  if (!r.erro) {
    if (f === 'ComercioAlta') extra.vizinhos = await vizinhosDe((l0 + l1) >> 1, (c0 + c1) >> 1);
    if (['Carvao', 'Aterro', 'Incinerador'].includes(f)) {
      extra.alcance = (await pedir({ op: 'alcance', linha: l0, coluna: c0, modelo: f })).moradores;
    }
    if (f === 'Parque') extra.receita = (await pedir({ op: 'parque', linha: l0, coluna: c0 })).receita;
    if (f === 'Manutencao') {
      extra.ruas = (await pedir({ op: 'base', linha: l0, coluna: c0 })).ruas;
    } else if (f === 'Captacao' || f === 'Reservatorio') {
      extra.rende = (await pedir({ op: 'rende', modelo: f, linha: l0, coluna: c0 })).rende;
    } else if (SAIDAS.includes(f)) {
      extra.esgoto = await pedir({ op: 'esgoto', modelo: f, linha: l0, coluna: c0 });
    } else if (f !== 'Adutora' && GRUPOS.predios.includes(f) && ![...SAUDES.slice(1), ...ENERGIAS.slice(1), ...LUZ, ...LIXOS.slice(1)].includes(f)) {
      const { ganho, unidade } = await pedir({ op: 'ganho', tipo: f, linha: l0, coluna: c0 });
      Object.assign(extra, { ganho, unidade });
    }
  }
  for (const chave of ['vizinhos', 'alcance', 'rende', 'esgoto', 'ganho', 'unidade', 'ruas']) delete p[chave];
  Object.assign(p, extra, { custo: r.custo, erro: r.erro, saem: r.saem, antes: r.antes, depois: r.depois, pronta: true });
}

/** Aplica os comandos; devolve o motivo da recusa, ou nulo. */
async function executar(comandos) {
  const enviada = previa;
  const r = await pedir({ op: 'executar', comandos });
  if (!r.erro) {
    if (previa === enviada) previa = null;
    delete painel?.previas;
    delete painel?.dados;
    salvar();
  }
  await desenharTela();
  return r.erro ?? null;
}

/** Toque no mapa Ônibus: acrescenta a parada ao traçado, ou abre a parada tocada. */
function tocarOnibus(linha, coluna) {
  if (planejando()) {
    if (['Rua', 'Ponte'].includes(celula(linha, coluna))) acrescentar(linha * LADO + coluna);
    else planejamento.erro = 'A parada precisa estar numa rua.';
    painel = null;
  } else painel = { tipo: 'parada', linha, coluna };
  desenharTela();
}

/** Os botões do painel do mapa Ônibus. */
async function acaoDoOnibus(acao, n) {
  planejamento.aviso = null;
  if (acao === 'onibus-nova') {
    comecar();
    painel = null;
    return desenharTela();
  }
  if (acao === 'onibus-cancelar') {
    cancelar();
    return desenharTela();
  }
  if (acao === 'onibus-desfazer') {
    desfazer();
    return desenharTela();
  }
  let comando;
  if (acao === 'onibus-confirmar') comando = comandoDaLinha();
  else if (acao === 'onibus-apagar') {
    marcarApagando();
    comando = { ApagarLinha: { n } };
  } else {
    const atual = e.onibus.linhas[n].onibus;
    comando = { OnibusNaLinha: { n, onibus: atual + (acao === 'onibus-mais' ? 1 : -1) } };
  }
  const erro = await executar([comando]);
  if (acao === 'onibus-confirmar' && !erro) cancelar();
  planejamento.erro = erro;
  await desenharTela();
}

/** A área tem indústria e não sobra nenhuma fora dela. */
function levaAUltimaIndustria({ l0, c0, l1, c1 }) {
  let dentro = false;
  for (let i = 0; i < LADO * LADO; i++) {
    if (TIPOS[grade[i * CAMPOS]] !== 'Industria') continue;
    const [l, c] = [Math.floor(i / LADO), i % LADO];
    if (l < l0 || l > l1 || c < c0 || c > c1) return false;
    dentro = true;
  }
  return dentro;
}

// ---- Tela ----

/** Pergunta tudo ao worker e só então escreve na tela. A Promise resolve com o desenho mais novo feito. */
function desenharTela() {
  if (!aberta) return Promise.resolve();
  return (desenho = montarTela(++vez));
}

async function montarTela(minha) {
  const tela = await perguntar({});
  if (minha !== vez) return desenho;
  e = tela.estado;
  grade = tela.grade;
  // A linha em dois toques espera o segundo: sem custo ainda.
  if (previa && !previa.pendente) await avaliarPrevia(previa);
  const doPainel = await conteudoDoPainel();
  const semAlcanceAgora = Boolean(e.adaptacao) && (await alguemSemAlcance());
  const camada = await cobertura(doPainel.trecho);
  if (minha !== vez || !aberta) return desenho;
  medir('tela', () => escreverTela(tela, doPainel, semAlcanceAgora, camada));
}

async function alguemSemAlcance() {
  for (const s of e.servicos) {
    if (!s.socorro || !e.predios.some((p) => p.tipo === s.tipo && !semAtendimento(p))) continue;
    if ((await pedir({ op: 'cobertura', tipo: s.tipo })).descobertos.length) return true;
  }
  return false;
}

function escreverTela({ trajetos: { hora, trajetos }, fluxo }, doPainel, semAlcanceAgora, camada) {
  // O mapa Ônibus só aparece com a garagem liberada, ou depois de ter uma.
  $('lista-mapas').querySelector('[data-mapa="Onibus"]').hidden = !(e.onibus.ativo || e.onibus.garagens > 0);
  conferirLinhas(e.onibus);
  mapa.atualizar({
    grade,
    predios: e.predios.map(({ tipo, modelo, linha, coluna, nivel, obra, frota }) => ({
      tipo, modelo, linha, coluna, nivel, obra, veiculos: frota?.veiculos,
    })),
    canteiros: e.obras.canteiros,
    vazao: e.rio.vazao,
    sujeira: e.esgoto.sujeira,
    seco: e.rio.seco,
    adutoras: e.rede.adutoras,
    terrenos: e.terrenos
      .filter((t) => !t.comprado)
      .map((t) => ({ linha: t.linha, coluna: t.coluna, altura: t.altura, largura: t.largura, texto: t.preco === null ? '' : dinheiro(t.preco) })),
  });
  mapa.marcar(previa && { area: previa.area, ruim: Boolean(previa.erro) });
  mapa.bairros(Boolean(ferramenta?.startsWith('Bairro') || painel?.tipo === 'bairros'));
  mapa.carros(fluxo);
  mapa.animar(hora, trajetos, velocidade ? 1000 / velocidade : 0);

  $('caixa').textContent = dinheiro(e.caixa);
  $('caixa').classList.toggle('negativo', e.caixa < 0);
  $('saldo').textContent = (e.saldo > 0 ? '+' : '') + dinheiro(e.saldo);
  $('saldo').classList.toggle('negativo', e.saldo < 0);
  $('moradores').textContent = inteiro.format(e.populacao);
  // Sem morador não há quem esteja insatisfeito.
  $('satisfacao').textContent = e.populacao ? porCento(e.satisfacao.total) : '—';
  $('satisfacao').classList.toggle('negativo', e.populacao > 0 && e.satisfacao.total < e.satisfacao.neutra);
  $('mes').textContent = inteiro.format(e.mes);
  $('meta-progresso').textContent = progresso(e.metas);
  $('rotulo-mes').textContent = `Mês · ${e.rio.estacao.toLowerCase()}`;

  // Negativa tem altura mínima: um morador saindo já precisa aparecer.
  const altura = (falta) => `${Math.min(100, falta < 0 ? Math.max(15, -falta * 2) : falta * 2)}%`;
  // Casas e apartamentos lado a lado; com moradores saindo, uma barra só.
  const [casas, apartamentos] = e.demanda_moradia;
  const duas = e.alta.liberada && e.demanda[0] >= 0;
  e.demanda.forEach((falta, n) => {
    const barra = $(`demanda-${n}`);
    barra.style.height = altura(n === 0 && duas ? casas : falta);
    barra.closest('span').classList.toggle('negativa', falta < 0);
  });
  $('demanda-alta').hidden = !duas;
  $('demanda-alta').style.height = altura(apartamentos);
  $('demanda-alta').parentElement.classList.toggle('dupla', duas);
  const rotulo = ['moradia', 'comércio', 'indústria']
    .map((nome, n) => {
      if (e.demanda[n] < 0) return `${nome} menos ${-e.demanda[n]}, caindo`;
      const tipos = n === 0 && duas ? ` (casas ${casas}, apartamentos ${apartamentos})` : '';
      return `${nome} ${e.demanda[n]}${tipos}`;
    })
    .join('; ');
  $('demanda').setAttribute('aria-label', `Demanda: ${rotulo}`);

  const semAlcance = () => semAlcanceAgora;
  const aviso = avisoAtual({ e, grade, velocidade, falhaAoSalvar, semAlcance, cumprida, migrada }, {
    mapa: escolherMapa,
    financas: () => abrirPainel({ tipo: 'financas' }),
    porque: () => abrirPainel({ tipo: 'satisfacao' }),
    usar: escolher,
    soltar: () => mudarVelocidade(1),
    metas: () => abrirPainel({ tipo: 'metas' }),
    canos: () => abrirPainel({ tipo: 'canos' }),
    renovar: (bloco) => executar([{ RenovarBairro: { bloco } }]),
    luz: oferecerLuz,
    obras: () => abrirPainel({ tipo: 'obras' }),
    evento: () => abrirPainel({ tipo: 'evento' }),
    sede: abrirPredio,
    cruzamento: ({ linha, coluna }) => {
      // Escolher o mapa fecha o painel: ele abre depois.
      escolherMapa('Transito');
      mapa.centrarEm(coluna + 0.5, linha + 0.5);
      abrirPainel({ tipo: 'celula', linha, coluna });
    },
  });
  $('aviso').hidden = !aviso;
  if (aviso) {
    if ($('aviso').textContent !== aviso[0]) $('aviso').textContent = aviso[0];
    $('aviso').onclick = aviso[1];
    // Frase comprida do elo ou do mercado ao lado da demanda passaria de duas linhas.
    $('aviso').classList.toggle('largo', Boolean(aviso[2]) && aviso[0].length > 34);
  }

  $('previa').hidden = !previa;
  if (previa) {
    // O lado marcado no mapa: os testes de tela conferem que prédio não vira área de 1 quadradinho.
    $('previa').dataset.lado = previa.area.l1 - previa.area.l0 + 1;
    let texto = previa.erro ? frase(previa.erro) : previa.dica ? frase(previa.dica) : `Custo: ${dinheiro(previa.custo)}`;
    if (!previa.erro && !previa.dica) {
      if (previa.ganho !== undefined) {
        const ganho = {
          chamados: () => `${decimal.format(previa.ganho / 1000)} chamados por mês`,
          moradores: () => moradores(previa.ganho),
          consumo: () => inteiro.format(previa.ganho),
        }[previa.unidade]();
        texto += ` · atende mais ${ganho}`;
      }
      if (previa.rende) texto += ` · ${textoDaPrevia(e, ferramenta, previa.rende)}`;
      if (previa.esgoto) texto += ` · ${textoDaSaida(previa.esgoto)}`;
      if (previa.alcance !== undefined) texto += ` · a fumaça alcança ${moradores(previa.alcance)}`;
      if (previa.receita > 0) texto += ` · a receita sobe ${dinheiro(previa.receita)} por mês`;
      if (previa.antes !== undefined && previa.antes !== previa.depois) {
        const minutos = decimal.format(Math.abs(previa.depois - previa.antes) / 1000);
        texto += ` · a viagem média ${previa.depois < previa.antes ? 'cai' : 'sobe'} ${minutos} min`;
      }
      if (previa.ruas !== undefined) texto += ` · alcança ${previa.ruas} quadradinhos de rua`;
      const sai = quemSai(previa.saem);
      if (sai) texto += ` · ${sai}`;
      if (ferramenta === 'Demolir' && levaAUltimaIndustria(previa.area)) {
        texto += ' · é a última indústria: sem ela a cidade pode falir';
      }
      if (previa.vizinhos < e.alta.vizinhos) {
        texto += ` · só abre vagas com ${e.alta.vizinhos} moradores a até ${e.alta.raio} quadradinhos; aqui há ${inteiro.format(previa.vizinhos)}`;
      }
    }
    $('previa-texto').textContent = texto;
    $('previa').classList.toggle('recusada', Boolean(previa.erro));
    $('confirmar').disabled = Boolean(previa.erro || previa.pendente);
  }

  escrever(
    $('opcoes'),
    grupo === 'predios'
      ? e.servicos
          .map((s) =>
            s.ativo
              ? `<button data-ferramenta="${s.tipo}">${CURTOS[s.tipo]}</button>`
              : `<button data-ferramenta="${s.tipo}" disabled>${CURTOS[s.tipo]}<small>${moradores(s.desbloqueio)}</small></button>`,
          )
          .join('') + (daAgua(ferramenta) ? cartoesDeAgua(e) : '') +
          (SAUDES.includes(ferramenta) ? cartoesDaSaude(e) : '') + (ENERGIAS.includes(ferramenta) || LUZ.includes(ferramenta) ? cartoesDeEnergia(e) : '') +
          (LIXOS.includes(ferramenta) ? cartoesDeLixo(e) : '')
      : (GRUPOS[grupo] ?? [])
          .map((f) =>
            f.endsWith('Hotel') && !e.hotel.liberado
              ? `<button data-ferramenta="${f}" disabled>${NOMES[f]}<small>${moradores(e.hotel.desbloqueio)}</small></button>`
            : (f.endsWith('Alta') || f.endsWith('Escritorio') || f.endsWith('Hotel') || f.endsWith('Fazenda') || f.endsWith('Alimentos') || f.endsWith('Madeireira') || f.endsWith('Moveis')) && !e.alta.liberada
              ? `<button data-ferramenta="${f}" disabled>${NOMES[f]}<small>Prefeitura ${e.alta.prefeitura}</small></button>`
              : ['Avenida', 'MaoUnica'].includes(f) && !e.vias.liberada
                ? `<button data-ferramenta="${f}" disabled>${NOMES[f]}<small>Prefeitura ${e.vias.prefeitura}</small></button>`
                : f === 'Rotatoria' && !e.vias.rotatoria_liberada
                  ? `<button data-ferramenta="${f}" disabled>${NOMES[f]}<small>${moradores(e.vias.rotatoria_populacao)}</small></button>`
                  : `<button data-ferramenta="${f}">${NOMES[f]}</button>`,
          )
          .join('') + (grupo === 'bairros' ? '<button data-acao="bairros">Lista de bairros</button>' : ''),
  );
  // Sete serviços e a prévia juntos cobririam o mapa.
  $('opcoes').hidden = !grupo || grupo === 'obras' || Boolean(painel) || (grupo === 'predios' && Boolean(previa));
  for (const botao of document.querySelectorAll('[data-ferramenta], [data-grupo]')) {
    const { ferramenta: f, grupo: g } = botao.dataset;
    // Os botões "Água", "Saúde" e "Energia" valem pelos três modelos de cada um.
    const modelos = { Agua: [...AGUAS, ...SAIDAS, 'Adutora', 'Manutencao'], Saude: SAUDES, Energia: [...ENERGIAS, ...LUZ], Lixo: LIXOS }[f];
    const marcado = modelos && !botao.closest('#cartoes') ? modelos.includes(ferramenta) : f === ferramenta;
    botao.setAttribute('aria-pressed', f ? marcado : g === grupo || GRUPOS[g].includes(ferramenta));
  }
  // O mapa do lixo só existe com a coleta na tabela.
  document.querySelector('[data-mapa="Lixo"]').hidden = !e.servicos.some((s) => s.tipo === 'Lixo' && s.coleta);
  for (const botao of document.querySelectorAll('[data-mapa]')) {
    const nome = botao.dataset.mapa;
    botao.dataset.rotulo ??= botao.textContent;
    const chegada = chegadaDo(nome);
    // Serviço que ainda não chegou fica apagado e diz quantos moradores faltam, como o trânsito.
    botao.disabled = Boolean(chegada) && !chegada.liberado;
    escrever(botao, botao.disabled ? `${botao.dataset.rotulo}<small>${moradores(chegada.desbloqueio)}</small>` : botao.dataset.rotulo);
    if (botao.disabled && mapaEscolhido === nome) mapaEscolhido = null;
  }
  for (const botao of document.querySelectorAll('[data-mapa]')) {
    botao.setAttribute('aria-pressed', (botao.dataset.mapa || null) === mapaEscolhido);
  }
  $('botao-mapas').setAttribute('aria-pressed', Boolean(mapaEscolhido));
  escreverPainel(doPainel);
  escreverCobertura(camada);
}

/** Quando um mapa de serviço vale: `null` para os que sempre valem (o normal e a poluição). */
function chegadaDo(nome) {
  if (nome === 'Transito') return e.transito;
  if (nome === 'Cemiterio') {
    const m = e.funeral.modelos.find((m) => m.modelo === 'Cemiterio');
    return { liberado: m.ativo, desbloqueio: m.desbloqueio };
  }
  const s = e.servicos.find((s) => s.tipo === nome);
  return s ? { liberado: s.ativo, desbloqueio: s.desbloqueio } : null;
}

/** A visão de um nome (ferramenta, prédio ou mapa): a da água, a da luz, a do cemitério ou a de um serviço com cobertura. */
function visaoDe(nome) {
  if (!nome) return null;
  if (daAgua(nome)) return { tipo: 'Agua', raio: 0 };
  if (ENERGIAS.includes(nome) || LUZ.includes(nome)) return { tipo: 'Energia', rede: true };
  if (nome === 'Cemiterio') return { tipo: 'Cemiterio', rede: true };
  return e.servicos.find((s) => s.tipo === nome && (s.raio || s.socorro || s.coleta)) ?? null;
}

/** Cobertura do prédio aberto, da ferramenta ou do mapa escolhido, nesta ordem; nulo sem nenhuma. */
async function cobertura(trecho) {
  if (mapaEscolhido === 'Onibus' && !ferramenta) return camadaDeOnibus(e.onibus, painel?.lotes ?? []);
  const tocado = painel?.tipo === 'celula' ? predioEm(e, painel) : null;
  // O cemitério tem a sua visão; o crematório não tem.
  const aberto = tocado && (!funerario(tocado) || tocado.modelo === 'Cemiterio') ? tocado : null;
  // A fazenda acende o terreno em que pode ficar, até `colunas_do_rio` do rio.
  if (ferramenta === 'IndustriaFazenda' && !aberto) return terrenoDaFazenda();
  if (ferramenta === 'IndustriaMadeireira' && !aberto) return terrenoDaMata();
  const visoes = [aberto && (funerario(aberto) ? 'Cemiterio' : aberto.tipo), ferramenta, mapaEscolhido].map(visaoDe);
  // Os canos aparecem com qualquer coisa da água aberta.
  const agua = painel?.tipo === 'canos' || visoes.some((v) => v?.tipo === 'Agua');
  const visao = agua ? { tipo: 'Agua', raio: 0 } : visoes.find(Boolean);
  if (agua && idadeLigada) {
    const { faixas } = await pedir({ op: 'idade' });
    return { tipo: 'Agua', faixas, descobertos: [], origens: [], total: null, raio: 0, centro: null };
  }
  if (visao?.rede) {
    // Luz e cemitério atendem a cidade inteira: sem círculo.
    // Com a ferramenta do cemitério, a prévia do prédio muda as faixas do rabecão.
    const planejado = visao.tipo === 'Cemiterio' && ferramenta === 'Cemiterio' && !aberto && previa;
    const { faixas, descobertos, origens, total, linhas } = await pedir({
      op: 'ligacao',
      visao: visao.tipo,
      novo: planejado ? [planejado.area.l0, planejado.area.c0] : null,
    });
    return { tipo: visao.tipo, faixas, descobertos, origens, total, linhas, raio: 0, centro: null };
  }
  if (visao) {
    const { tipo } = visao;
    const doAberto = aberto?.tipo === tipo;
    const planejado = !doAberto && ferramenta === tipo && previa;
    // Lixo também atende a cidade inteira.
    const raio = tipo === 'Lixo' ? 0 : doAberto ? aberto.raio : ferramenta === tipo ? visao.raio : 0;
    const { descobertos, faixas, total, area, sem_vaga } = await pedir({
      op: 'cobertura',
      tipo,
      novo: planejado ? [planejado.area.l0, planejado.area.c0] : null,
    });
    return {
      tipo,
      descobertos,
      faixas,
      total,
      area,
      sem_vaga,
      // Do mapa escolhido não sai círculo; sem prédio aberto, ele acompanha a prévia.
      raio,
      centro: doAberto ? { x: aberto.coluna + 1, y: aberto.linha + 1 } : null,
    };
  }
  if (mapaEscolhido === 'Transito') {
    const { faixas, reformadas } = await pedir({ op: 'transito' });
    return { tipo: 'Transito', faixas, reformadas, descobertos: [], origens: trecho?.origens ?? [] };
  }
  if (mapaEscolhido === 'Poluicao') {
    const { fumaca } = await pedir({ op: 'fumaca' });
    return { tipo: 'Poluicao', fumaca, descobertos: [] };
  }
  if (mapaEscolhido === 'Terreno') {
    const { valor } = await pedir({ op: 'terreno' });
    return { tipo: 'Terreno', valor, descobertos: [] };
  }
  if (mapaEscolhido === 'Idades') {
    const { idades } = await pedir({ op: 'idades' });
    return { tipo: 'Idades', idades, descobertos: [] };
  }
  return null;
}

/** Os lotes em que a fazenda pode ficar: a até `colunas_do_rio` colunas da água, na mesma linha. */
function terrenoDaFazenda() {
  const ate = e.fazenda.colunas_do_rio;
  const permitidos = [];
  for (let linha = 0; linha < LADO; linha++) {
    const agua = [];
    for (let coluna = 0; coluna < LADO; coluna++) if (['Agua', 'Ponte'].includes(celula(linha, coluna))) agua.push(coluna);
    if (!agua.length) continue;
    for (let coluna = 0; coluna < LADO; coluna++) {
      const perto = agua.some((a) => Math.abs(a - coluna) <= ate);
      if (perto && ['Livre', 'Moradia', 'Comercio', 'Industria'].includes(celula(linha, coluna))) permitidos.push(linha * LADO + coluna);
    }
  }
  // Os lotes permitidos saem em azul e o resto esmaece, como a cobertura de um serviço.
  return { tipo: 'IndustriaFazenda', origens: permitidos, faixas: [], descobertos: [] };
}

/** Os lotes em que a madeireira pode ficar, acesos como os da fazenda. */
async function terrenoDaMata() {
  const { celulas } = await pedir({ op: 'mata' });
  const origens = celulas.filter((i) => ['Livre', 'Moradia', 'Comercio', 'Industria'].includes(celula(Math.floor(i / LADO), i % LADO)));
  return { tipo: 'IndustriaMadeireira', origens, faixas: [], descobertos: [] };
}

function escreverCobertura(camada) {
  mapa.sobrepor(camada);
  const itens = camada && !camada.tipo.startsWith('Industria') && (camada.faixas || camada.area || camada.idades) ? (LEGENDAS[camada.tipo] ?? LEGENDAS.socorro) : null;
  $('legenda').hidden = !itens;
  if (!itens) return;
  const total = camada.total != null && TOTAIS[camada.tipo] ? TOTAIS[camada.tipo](camada.total) : null;
  escrever(
    $('legenda'),
    itens.map(([texto, cor]) => `<li><i class="${cor}"></i><span>${texto}</span></li>`).join('') +
      (total ? `<li class="total">${total}</li>` : ''),
  );
}

function abrirPredio({ linha, coluna }) {
  ferramenta = grupo = null;
  abrirPainel({ tipo: 'celula', linha, coluna });
}

function escolherMapa(tipo) {
  mapaEscolhido = tipo;
  if (tipo !== 'Onibus') cancelar();
  abrirMenu(false);
  // Uma ferramenta ou um painel abertos esconderiam o mapa escolhido.
  escolher(null);
}

function abrirMenu(aberto) {
  $('lista-mapas').hidden = !aberto;
  $('botao-mapas').setAttribute('aria-expanded', aberto);
}

const painelAberto = () => painel;

async function conteudoDoPainel() {
  // Um toque no meio de uma pergunta troca o painel; este desenho será descartado.
  const painel = painelAberto();
  let conteudo = null;
  let trecho = null;
  let comparacao;
  if (painel?.tipo === 'celula') {
    const { linha, coluna } = painel;
    comparacao = celula(linha, coluna) === 'Predio' ? await pedir({ op: 'comparar', linha, coluna }) : null;
    const lojaAlta = celula(linha, coluna) === 'Comercio' && padraoDe(linha, coluna) === 1;
    const ocupado = GRUPOS.zonas.includes(celula(linha, coluna)) && grade[(linha * LADO + coluna) * CAMPOS + 1] > 0;
    const lote = ocupado ? (await pedir({ op: 'lote', linha, coluna })).lote : undefined;
    if (['Rua', 'Ponte'].includes(celula(linha, coluna)) && e.transito.liberado) {
      const resposta = await pedir({ op: 'trecho', linha, coluna });
      trecho = resposta.trecho;
      // O semáforo é do motor.
      if (trecho?.cruzamento) trecho.semaforo = Boolean(ponte.semaforo(linha * LADO + coluna));
      if (trecho) trecho.reformada = resposta.reformada;
    }
    const vizinhos = lojaAlta ? await vizinhosDe(linha, coluna) : undefined;
    conteudo = painelDaCelula(e, grade, painel, comparacao, vizinhos, lote, trecho, mapaEscolhido === 'Transito');
  } else if (painel?.tipo === 'terreno') conteudo = painelDoTerreno(e, painel);
  else if (painel?.tipo === 'parada') {
    const { linha, coluna } = painel;
    painel.lotes ??= (await pedir({ op: 'parada_alcance', linha, coluna })).lotes;
    conteudo = painelDaParada(e.onibus, linha * LADO + coluna, painel.lotes) ?? painelDeOnibus(e.onibus);
  } else if (!painel && mapaEscolhido === 'Onibus') conteudo = painelDeOnibus(e.onibus);
  else if (painel?.tipo === 'satisfacao') conteudo = painelDaSatisfacao(e);
  else if (painel?.tipo === 'financas') conteudo = painelDeFinancas(e);
  else if (painel?.tipo === 'metas') conteudo = painelDeMetas(e);
  else if (painel?.tipo === 'cadeias') conteudo = painelDasCadeias(e);
  else if (painel?.tipo === 'evento') conteudo = painelDoEvento(e);
  else if (painel?.tipo === 'politicas') {
    // Joga cópias da cidade, é pesado: só ao abrir, depois de um comando e quando o mês muda.
    if (!painel.previas || painel.mes !== e.mes) Object.assign(painel, { previas: await pedir({ op: 'politicas' }), mes: e.mes });
    conteudo = painelDePoliticas(e, painel.previas);
  }
  else if (painel?.tipo === 'bairros') {
    painel.bairro ??= 1;
    const { bairro } = painel;
    if (painel.dados?.bairro !== bairro || painel.mes !== e.mes) {
      Object.assign(painel, { dados: { ...(await pedir({ op: 'bairros', bairro })), bairro }, mes: e.mes });
    }
    conteudo = painelDeBairros(e, painel.dados, bairro);
  }
  else if (painel?.tipo === 'canos') conteudo = painelDaRede(e, idadeLigada);
  else if (painel?.tipo === 'obras') conteudo = painelDasObras(e);
  else if (painel?.tipo === 'nova') conteudo = painelDeNovaCidade();
  else if (painel) {
    const [titulo, texto, sim] = CONFIRMACOES[painel.tipo];
    conteudo = [
      titulo,
      `<p>${texto}</p>${painel.erro ? `<p class="negativo">${painel.erro}</p>` : ''}<div class="botoes">
        <button data-acao="voltar">Cancelar</button>
        <button class="principal" data-acao="sim-${painel.tipo}">${sim}</button></div>`,
    ];
  }
  return { conteudo, trecho, comparacao };
}

function escreverPainel({ conteudo, trecho: novoTrecho, comparacao: nova }) {
  trecho = novoTrecho;
  comparacao = nova;
  $('painel').hidden = !conteudo;
  if (!conteudo) return void (painel = null);
  $('painel-titulo').textContent = conteudo[0];
  // Reescrever o painel leva o foco junto: volta ao botão de mesmo nome.
  const focado = $('painel-corpo').contains(document.activeElement) && document.activeElement.ariaLabel;
  if (dedoNoPainel === null) escrever($('painel-corpo'), conteudo[1]);
  if (focado) $('painel-corpo').querySelector(`[aria-label="${focado}"]`)?.focus({ preventScroll: true });
}

function abrirPainel(novo) {
  painel = novo;
  previa = null;
  desenharTela();
}

function escolher(nova) {
  ferramenta = nova;
  grupo = Object.keys(GRUPOS).find((g) => GRUPOS[g].includes(nova)) ?? null;
  previa = null;
  painel = null;
  desenharTela();
  // A captação só entra encostada no rio: sem ele à vista, a pessoa não saberia para onde ir.
  if (nova === 'Captacao' || SAIDAS.includes(nova)) mapa.mostrarRio();
}

function abrirGrupo(nome) {
  ferramenta = null;
  previa = null;
  painel = null;
  grupo = grupo === nome ? null : nome;
  desenharTela();
}

/** Compra o terreno aberto; a recusa fica no painel. */
async function comprarTerreno() {
  const r = await pedir({ op: 'executar', comandos: [{ ComprarTerreno: { terreno: painel.id } }] });
  if (r.erro) painel.erro = frase(r.erro);
  else {
    painel = null;
    salvar();
  }
  await desenharTela();
}

function melhorar() {
  const { linha, coluna } = predioEm(e, painel);
  executar([{ Melhorar: { linha, coluna, ramo: null } }]);
}

function escolherRamo(ramo) {
  const { linha, coluna } = predioEm(e, painel);
  executar([{ Melhorar: { linha, coluna, ramo } }]);
}

function trocarRamo() {
  const { linha, coluna } = predioEm(e, painel);
  executar([{ TrocarRamo: { linha, coluna } }]);
}

/** A linha em dois toques: primeiro a usina, depois a subestação. Fora disso, a prévia diz o que falta. */
function tocarLinha(linha, coluna) {
  const predio = predioEm(e, { linha, coluna });
  const area = (de, ate) => ({ l0: de.linha, c0: de.coluna, l1: ate.linha, c1: ate.coluna });
  if (!previa?.de) {
    const usina = predio?.tipo === 'Energia' && predio.modelo !== 'Subestacao';
    previa = usina
      ? { area: area(predio, predio), de: { linha: predio.linha, coluna: predio.coluna }, dica: 'toque na subestação', pendente: true }
      : { area: area({ linha, coluna }, { linha, coluna }), erro: 'toque numa usina', pendente: true };
  } else if (predio?.modelo === 'Subestacao') {
    // Com a subestação escolhida, a prévia avalia o custo da linha.
    previa = { area: area(previa.de, predio) };
  } else {
    previa = { area: area(previa.de, previa.de), de: previa.de, erro: 'toque numa subestação', pendente: true };
  }
  desenharTela();
}

/** O aviso da luz leva à subestação sugerida: a prévia já tem a subestação e a linha, com o preço. */
function oferecerLuz() {
  const obra = e.luz.obra;
  const [l0, c0] = obra.subestacao;
  escolher('Subestacao');
  previa = { area: { l0, c0, l1: l0 + 1, c1: c0 + 1 }, luz: obra };
  mapa.centrarEm(c0 + 1, l0 + 1);
  desenharTela();
}

/** Escolhe a ferramenta do prédio aberto e mostra a prévia no lugar sugerido. */
function construirOutro() {
  const { tipo } = predioEm(e, painel);
  const lugar = comparacao.construir;
  escolher(tipo);
  if (!lugar) return;
  const { linha: l0, coluna: c0 } = lugar;
  previa = { area: { l0, c0, l1: l0 + 1, c1: c0 + 1 } };
  mapa.centrarEm(c0 + 1, l0 + 1, e.servicos.find((s) => s.tipo === tipo).raio);
  desenharTela();
}

// ---- Cidade: tempo, salvar, importar ----

function mudarVelocidade(nova) {
  velocidade = nova;
  clearInterval(relogio);
  if (nova) relogio = setInterval(passarDia, 1000 / nova);
  for (const botao of document.querySelectorAll('[data-velocidade]')) {
    botao.setAttribute('aria-pressed', Number(botao.dataset.velocidade) === nova);
  }
  return desenharTela();
}

async function passarDia() {
  // O dia seguinte espera este: com a cidade grande em 4× o jogo anda um pouco mais devagar.
  if (passando) return;
  passando = true;
  const inicio = performance.now();
  const cidade = cidadeAberta;
  try {
    const { mes, metas, obras } = e;
    await pedir({ op: 'dia' });
    await desenharTela();
    if (cidade !== cidadeAberta || !aberta) return;
    anunciarExposicao(obras);
    if (e.mes !== mes || e.falida) salvar();
    conferirFim();
    anunciar(cumpridas(metas, e.metas));
    anunciarVocacao(metas);
  } finally {
    passando = false;
    anotar('dia', performance.now() - inicio);
  }
}

const expoPronta = (obras) => obras.canteiros.some((c) => c.obra === 'Exposicao' && c.pronta);

/** A inauguração da exposição é o título da partida. */
function anunciarExposicao(antes) {
  if (expoPronta(antes) || !expoPronta(e.obras) || $('dialogo').open) return;
  salvar();
  dialogo('Cidade da Exposição!', `A Exposição internacional abriu. ${placar(e)}`, [['Continuar', () => {}]]);
}

/** O legado completo fecha a partida num cartão; o jogo segue livre. */
function anunciarVocacao(antes) {
  const aviso = avisoDeVocacao(antes, e.metas);
  if (aviso) mostrarCumprida(aviso);
  if (antes.legado || !e.metas.legado || $('dialogo').open) return;
  salvar();
  dialogo('Legado da cidade', `${inteiro.format(e.populacao)} moradores no mês ${e.mes}. ${vocacoesCumpridas(e.metas)} ${placar(e)}`, [['Continuar', () => {}]]);
}

/** Marco de moradores abre um diálogo; as outras passam pelo aviso. */
function anunciar(novas) {
  if (!novas.length) return;
  salvar();
  for (const feita of novas) {
    const marco = marcoDeMoradores(feita);
    if (marco && !$('dialogo').open) {
      const premio = feita.premio ? ` Prêmio de ${dinheiro(feita.premio)}.` : '';
      dialogo('Parabéns!', `${marco}.${premio} Continue construindo.`, [['Continuar', () => {}]]);
    } else mostrarCumprida(`Meta cumprida: ${fraseDaMeta(feita.alvo)}${premioDe(feita)}`);
  }
}

/** Jogo de antes da troca de custos: o aviso aparece uma vez e o jogo já sai salvo corrigido. */
function mostrarMigrada() {
  migrada = 'A cidade agora cresce mais devagar e vai mais longe. O caixa foi multiplicado por 6, porque construir passou a custar 6 vezes mais.';
  salvar();
  clearTimeout(fimDaMigrada);
  fimDaMigrada = setTimeout(() => {
    migrada = null;
    desenharTela();
  }, 6000);
  desenharTela();
}

function mostrarCumprida(texto) {
  cumprida = texto;
  clearTimeout(fimDaCumprida);
  if (texto) {
    fimDaCumprida = setTimeout(() => mostrarCumprida(null), 6000);
  }
  desenharTela();
}

function conferirFim() {
  if (e.falida) {
    mudarVelocidade(0);
    dialogo(
      'A cidade faliu',
      `Ela chegou ao mês ${e.mes} com ${inteiro.format(e.populacao)} moradores.`,
      [['Nova cidade', () => abrirPainel({ tipo: 'nova' })]],
    );
  }
}

function ler(chave) {
  try {
    return localStorage.getItem(chave);
  } catch {
    falhaAoSalvar = true;
    return null;
  }
}

function gravar(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
    return true;
  } catch {
    return false;
  }
}

function salvar() {
  if (!aberta) return;
  // Sem esperar o worker: ao fechar a aba não daria tempo.
  const falhou = !gravar(CHAVE, salvo);
  if (falhou !== falhaAoSalvar) {
    falhaAoSalvar = falhou;
    desenharTela();
  }
}

/** Troca de cidade: recomeça a tela, pausada. */
async function abrirCidade() {
  aberta = true;
  cidadeAberta++;
  ferramenta = grupo = previa = painel = mapaEscolhido = null;
  abrirMenu(false);
  clearTimeout(fimDaCumprida);
  cumprida = null;
  mapa.centralizar();
  await mudarVelocidade(0);
  conferirFim();
}

async function novaCidade(comeco = 'Vale') {
  // `?semestrada` funda sem a estrada: os testes de tela contam com o mapa vazio.
  const estrada = !new URLSearchParams(location.search).has('semestrada');
  await pedir({ op: 'nova', semente: crypto.getRandomValues(new Uint32Array(1))[0], comeco, estrada });
  await abrirCidade();
  salvar();
}

function baixar(nome, texto) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

async function importar(arquivo) {
  let erro = 'arquivo grande demais';
  let migrado = false;
  if (arquivo.size <= ARQUIVO_MAXIMO) {
    try {
      ({ erro, migrado } = await pedir({ op: 'carregar', texto: await arquivo.text() }));
    } catch {
      erro = 'não foi possível ler o arquivo';
    }
  }
  if (erro) return abrirPainel({ tipo: 'importar', erro: `Não foi possível importar: ${motivo(erro)}.` });
  await abrirCidade();
  if (migrado) mostrarMigrada();
  else salvar();
}

function dialogo(titulo, texto, botoes) {
  const d = $('dialogo');
  $('dialogo-titulo').textContent = titulo;
  $('dialogo-texto').textContent = texto;
  $('dialogo-botoes').replaceChildren(
    ...botoes.map(([rotulo, acao, manter]) => {
      const botao = document.createElement('button');
      botao.textContent = rotulo;
      botao.onclick = () => {
        if (!manter) d.close();
        acao();
      };
      return botao;
    }),
  );
  if (!d.open) d.showModal();
}

// ---- Eventos ----

$('painel').addEventListener('pointerdown', (evento) => (dedoNoPainel = evento.pointerId));
// Só o dedo que tocou o painel o libera: o fim de outro toque pode chegar com ele ainda apertado.
const soltarPainel = ({ pointerId }) => {
  if (pointerId === dedoNoPainel) dedoNoPainel = null;
};
for (const fim of ['pointerup', 'pointercancel']) {
  // O clique, se houver, vem antes deste adiamento e já libera o painel.
  addEventListener(fim, (evento) => setTimeout(() => soltarPainel(evento)));
}

document.addEventListener('pointerdown', (evento) => {
  if (!evento.target.closest('#mapas')) abrirMenu(false);
});

$('dialogo').addEventListener('cancel', (evento) => evento.preventDefault());
$('confirmar').onclick = () => {
  if (!previa?.pronta || previa.erro) return;
  // Um segundo toque antes da resposta não constrói de novo.
  previa.pronta = false;
  executar(previa.comandos);
};
$('cancelar').onclick = () => {
  previa = null;
  desenharTela();
};
$('fechar').onclick = () => abrirPainel(null);
$('arquivo').onchange = () => {
  const [arquivo] = $('arquivo').files;
  if (arquivo) importar(arquivo);
  $('arquivo').value = '';
};

document.addEventListener('click', (evento) => {
  soltarPainel(evento);
  const botao = evento.target.closest('button');
  if (!botao || !aberta || !e) return;
  const { ferramenta: f, grupo: g, velocidade: v, acao } = botao.dataset;
  if (botao.dataset.mapa !== undefined) escolherMapa(botao.dataset.mapa || null);
  else if (acao === 'mapas') abrirMenu($('lista-mapas').hidden);
  // Do painel, o botão sempre abre: repetir a escolha atual não pode desligá-la.
  else if (f) escolher(f === ferramenta && !botao.closest('#painel, #cartoes') ? null : f);
  else if (g) {
    if (botao.closest('#painel')) grupo = null;
    abrirGrupo(g);
  }
  else if (v !== undefined) mudarVelocidade(Number(v));
  else if (acao === 'financas') abrirPainel(painel?.tipo === 'financas' ? null : { tipo: 'financas' });
  else if (acao === 'satisfacao') abrirPainel(painel?.tipo === 'satisfacao' ? null : { tipo: 'satisfacao' });
  else if (acao === 'metas') abrirPainel(painel?.tipo === 'metas' ? null : { tipo: 'metas' });
  else if (acao === 'cadeias') abrirPainel(painel?.tipo === 'cadeias' ? null : { tipo: 'cadeias' });
  else if (acao === 'politicas') abrirPainel({ tipo: 'politicas' });
  else if (acao === 'bairros') {
    // Com a ferramenta de um bairro escolhido, o painel abre nele.
    const daFerramenta = ferramenta?.startsWith('Bairro') && ferramenta !== 'BairroApagar' ? Number(ferramenta.slice(6)) : null;
    abrirPainel({ tipo: 'bairros', bairro: daFerramenta ?? painel?.bairro ?? 1 });
  }
  else if (acao === 'escolher-bairro') abrirPainel({ tipo: 'bairros', bairro: Number(botao.dataset.bairro) });
  else if (acao === 'renomear-bairro') {
    const nome = $('painel-corpo').querySelector('[data-campo="nome"]').value;
    executar([{ NomearBairro: { bairro: painel.bairro, nome } }]);
  } else if (acao === 'aprovar-bairro') executar([{ AprovarPoliticaNoBairro: { bairro: painel.bairro, politica: botao.dataset.politica } }]);
  else if (acao === 'encerrar-bairro') executar([{ EncerrarPoliticaNoBairro: { bairro: painel.bairro } }]);
  else if (acao === 'responder') {
    executar([{ Responder: { resposta: botao.dataset.resposta } }]);
    abrirPainel(null);
  } else if (acao === 'aprovar') executar([{ AprovarPolitica: { politica: botao.dataset.politica } }]);
  else if (acao === 'encerrar') executar([{ EncerrarPolitica: { politica: botao.dataset.politica } }]);
  else if (acao === 'vocacao') executar([{ EscolherVocacao: { vocacao: botao.dataset.vocacao } }]);
  else if (acao === 'obras') abrirPainel({ tipo: 'obras' });
  else if (acao === 'comprar-terreno') comprarTerreno();
  else if (acao === 'fase') executar(['PagarFase']);
  else if (acao === 'sede') abrirPredio(e.predios.find((p) => p.tipo === 'Prefeitura'));
  else if (acao === 'idade') {
    idadeLigada = !idadeLigada;
    desenharTela();
  } else if (acao === 'renovar') executar([{ RenovarBairro: { bloco: Number(botao.dataset.bloco) } }]);
  else if (acao === 'equipe') {
    executar([{ EquipeDaBase: { linha: Number(botao.dataset.linha), coluna: Number(botao.dataset.coluna), equipe: botao.dataset.equipe, ligada: botao.dataset.ligada === 'true' } }]);
  }
  else if (acao === 'adutoras') {
    executar(e.rede.trechos.map((i) => ({ PorAdutora: { linha: Math.floor(i / LADO), coluna: i % LADO } })));
  }
  else if (acao?.startsWith('onibus-')) acaoDoOnibus(acao, Number(botao.dataset.n));
  else if (acao === 'melhorar') melhorar();
  else if (acao === 'construir') construirOutro();
  else if (acao === 'ramo') escolherRamo(botao.dataset.ramo);
  else if (acao === 'trocar') trocarRamo();
  else if (acao === 'verba') {
    const { tipo, verba } = botao.dataset;
    executar([{ MudarVerba: { tipo, verba: Number(verba) } }]);
  }
  else if (acao === 'imposto') {
    const { zona, aliquota } = botao.dataset;
    executar([{ MudarImposto: { zona, aliquota: Number(aliquota) } }]);
  }
  else if (acao === 'emprestimo') executar(['PedirEmprestimo']);
  else if (acao === 'exportar') baixar(`cidade-mes-${e.mes}.json`, salvo);
  else if (acao === 'importar' || acao === 'nova') abrirPainel({ tipo: acao });
  else if (acao === 'voltar') abrirPainel({ tipo: 'financas' });
  else if (acao === 'sim-importar') $('arquivo').click();
  else if (acao === 'sim-nova') novaCidade(botao.dataset.comeco);
});

// Espaço pausa e solta; em botão focado pelo teclado, continua acionando o botão.
let antesDaPausa = 1;
for (const tipo of ['keydown', 'keyup']) {
  document.addEventListener(tipo, (evento) => {
    if (evento.code !== 'Space' || !aberta || $('dialogo').open) return;
    if (evento.target.matches('button:focus-visible')) return;
    evento.preventDefault();
    if (tipo !== 'keydown' || evento.repeat) return;
    if (velocidade) antesDaPausa = velocidade;
    mudarVelocidade(velocidade ? 0 : antesDaPausa);
  });
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden' || !aberta) return;
  mudarVelocidade(0);
  salvar();
});
addEventListener('pagehide', salvar);

async function iniciar() {
  try {
    ({ ponte, chamar } = await carregarPonte());
  } catch (erro) {
    console.error(erro);
    dialogo('O jogo não carregou', 'Confira a conexão e tente de novo.', [
      ['Tentar de novo', () => location.reload()],
    ]);
    return;
  }
  const guardado = ler(CHAVE);
  if (guardado === null) return novaCidade();
  const { erro, migrado } = await pedir({ op: 'carregar', texto: guardado });
  if (!erro) {
    await abrirCidade();
    if (migrado) mostrarMigrada();
    return;
  }
  // O salvo só é sobrescrito depois que o jogador escolher começar outra cidade.
  dialogo('O jogo salvo não abriu', `Motivo: ${motivo(erro)}. Baixe o arquivo para não perdê-lo.`, [
    ['Baixar arquivo salvo', () => baixar('cidade-salva.json', guardado), true],
    ['Começar outra cidade', () => novaCidade()],
  ]);
}

iniciar();
