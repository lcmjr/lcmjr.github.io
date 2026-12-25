import { carregarPonte } from './ponte.js?v=6fd98f5';
import { criarMapa, CAMPOS, LADO, TIPOS } from './mapa.js?v=6fd98f5';
import { medir } from './medidor.js?v=6fd98f5';
import { comandosDe } from './comandos.js?v=6fd98f5';
import { avisoAtual } from './avisos.js?v=6fd98f5';
import { painelDeMetas, progresso, cumpridas, premioDe, fraseDaMeta, marcoDeMoradores } from './metas.js?v=6fd98f5';
import { painelDaCelula, painelDeFinancas, painelDaSatisfacao, predioEm, CONFIRMACOES } from './paineis.js?v=6fd98f5';
import { painelDePoliticas } from './politicas.js?v=6fd98f5';
import { cartoesDeAgua, painelDaRede, textoDaPrevia } from './rio.js?v=6fd98f5';
import { cartoesDaSaude } from './funeral.js?v=6fd98f5';
import { NOMES, CURTOS, GRUPOS, AGUAS, SAUDES, funerario, inteiro, decimal, dinheiro, moradores, quemSai, porCento, frase } from './textos.js?v=6fd98f5';
import { painelDasObras, obraDe, placar } from './obras.js?v=6fd98f5';

// O GitHub Pages divide o localStorage entre projetos: o prefixo evita colisão.
const CHAVE = 'jogo-de-cidades';
const ARQUIVO_MAXIMO = 1_000_000;
// Só desenho: bem abaixo dos 8.000 que o Poco aguentou a 60 quadros por segundo.
const CARROS = 300;
const MORADORES_POR_CARRO = 60;

const $ = (id) => document.getElementById(id);
const daAgua = (nome) => AGUAS.includes(nome) || nome === 'Adutora';

// O detalhe do leitor de JSON vem em inglês e não ajuda o jogador.
const motivo = (erro) => erro.replace(/^(texto|pedido) inválido: .*/s, 'o arquivo está danificado');

/** Só reescreve quando muda, para não perder foco nem toque a cada dia. */
function escrever(elemento, html) {
  if (elemento.dataset.html === html) return;
  elemento.dataset.html = html;
  elemento.innerHTML = html;
}

let ponte;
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
// Legendas das ruas pintadas: pelo socorro ou pelo trânsito.
const LEGENDAS = {
  socorro: ['até metade do prazo', 'no prazo', 'tarde demais'],
  transito: ['com folga', 'quase cheia', 'cheia: atrasa'],
  agua: ['folga', 'acima de 80%', 'cano cheio'],
  agua: ['folga', 'acima de 80%', 'cano cheio'],
};
let falhaAoSalvar = false;
let cumprida = null; // aviso da meta que acabou de ser cumprida
let fimDaCumprida;
// Reescrever o painel no meio de um toque trocaria o botão e perderia o clique.
let dedoNoPainel = null; // pointerId

const mapa = criarMapa($('mapa'), $('veiculos'), {
  // Só usada com o motor; a ponte carrega depois do mapa.
  ponte: () => ponte,
  forma: () => {
    if (!aberta || !ferramenta) return null;
    if (ferramenta === 'rua' || ferramenta === 'Adutora') return 'linha';
    return GRUPOS.predios.includes(ferramenta) || GRUPOS.obras.includes(ferramenta) ? 'predio' : 'retangulo';
  },
  lado: () => obraDe(e, ferramenta)?.lado ?? 2,
  tocar(linha, coluna) {
    if (!aberta) return;
    const tipo = celula(linha, coluna);
    painel = tipo === 'Livre' ? null : { tipo: 'celula', linha, coluna };
    desenharTela();
  },
  area(area) {
    painel = null;
    previa = { area };
    avaliarPrevia();
    desenharTela();
  },
});

const celula = (linha, coluna) => TIPOS[grade[(linha * LADO + coluna) * CAMPOS]];
const padraoDe = (linha, coluna) => grade[(linha * LADO + coluna) * CAMPOS + 3];
const vizinhosDe = (linha, coluna) => pedir({ op: 'vizinhos', linha, coluna }).vizinhos;

function pedir(pedido) {
  try {
    return medir('rust', () => ponte.pedir(pedido));
  } catch (erro) {
    quebrar(erro);
    throw erro;
  }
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

function avaliarPrevia() {
  if (!previa) return;
  previa.comandos = comandosDe(ferramenta, previa.area, celula, padraoDe, e.predios, e.obras.canteiros);
  const r = pedir({ op: 'previa', comandos: previa.comandos });
  previa.custo = r.custo;
  previa.erro = r.erro;
  previa.saem = r.saem;
  if (!r.erro && ferramenta === 'ComercioAlta') {
    const { l0, c0, l1, c1 } = previa.area;
    previa.vizinhos = vizinhosDe((l0 + l1) >> 1, (c0 + c1) >> 1);
  } else delete previa.vizinhos;
  delete previa.rende;
  if (!r.erro && (ferramenta === 'Captacao' || ferramenta === 'Reservatorio')) {
    const { l0: linha, c0: coluna } = previa.area;
    previa.rende = pedir({ op: 'rende', modelo: ferramenta, linha, coluna }).rende;
  } else if (!r.erro && ferramenta !== 'Adutora' && GRUPOS.predios.includes(ferramenta) && !SAUDES.slice(1).includes(ferramenta)) {
    const { l0: linha, c0: coluna } = previa.area;
    const { ganho, unidade } = pedir({ op: 'ganho', tipo: ferramenta, linha, coluna });
    Object.assign(previa, { ganho, unidade });
  }
}

function executar(comandos) {
  const r = pedir({ op: 'executar', comandos });
  if (!r.erro) {
    previa = null;
    delete painel?.previas;
    salvar();
  }
  desenharTela();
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

function desenharTela() {
  if (!aberta) return;
  e = pedir({ op: 'estado' });
  grade = medir('rust', () => ponte.grade());
  avaliarPrevia();

  mapa.atualizar({
    grade,
    predios: e.predios.map(({ tipo, modelo, linha, coluna, nivel, obra }) => ({ tipo, modelo, linha, coluna, nivel, obra })),
    canteiros: e.obras.canteiros,
    vazao: e.rio.vazao,
    seco: e.rio.seco,
    porLote: e.por_lote,
    adutoras: e.rede.adutoras,
  });
  mapa.marcar(previa && { area: previa.area, ruim: Boolean(previa.erro) });
  const { hora, trajetos } = pedir({ op: 'trajetos' });
  const { liberado: comCarros } = e.transito;
  const ruas = comCarros && !mapa.motor ? pedir({ op: 'fluxo' }).ruas : [];
  mapa.carros(ruas, Math.min(CARROS, Math.round(e.populacao / MORADORES_POR_CARRO)));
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

  const semAlcance = () =>
    e.servicos.some(
      (s) =>
        s.socorro &&
        e.predios.some((p) => p.tipo === s.tipo && !funerario(p)) &&
        pedir({ op: 'cobertura', tipo: s.tipo }).descobertos.length,
    );
  const aviso = avisoAtual({ e, grade, velocidade, falhaAoSalvar, semAlcance, cumprida }, {
    mapa: escolherMapa,
    financas: () => abrirPainel({ tipo: 'financas' }),
    porque: () => abrirPainel({ tipo: 'satisfacao' }),
    usar: escolher,
    soltar: () => mudarVelocidade(1),
    metas: () => abrirPainel({ tipo: 'metas' }),
    canos: () => abrirPainel({ tipo: 'canos' }),
    obras: () => abrirPainel({ tipo: 'obras' }),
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
    $('aviso').classList.toggle('largo', Boolean(aviso[2]) && aviso[0].length > 40);
  }

  $('previa').hidden = !previa;
  if (previa) {
    let texto = previa.erro ? frase(previa.erro) : `Custo: ${dinheiro(previa.custo)}`;
    if (!previa.erro) {
      if (previa.ganho !== undefined) {
        const ganho = {
          chamados: () => `${decimal.format(previa.ganho / 1000)} chamados por mês`,
          moradores: () => moradores(previa.ganho),
          consumo: () => inteiro.format(previa.ganho),
        }[previa.unidade]();
        texto += ` · atende mais ${ganho}`;
      }
      if (previa.rende) texto += ` · ${textoDaPrevia(e, ferramenta, previa.rende)}`;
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
    $('confirmar').disabled = Boolean(previa.erro);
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
          (SAUDES.includes(ferramenta) ? cartoesDaSaude(e) : '')
      : (GRUPOS[grupo] ?? [])
          .map((f) =>
            f.endsWith('Alta') && !e.alta.liberada
              ? `<button data-ferramenta="${f}" disabled>${NOMES[f]}<small>Prefeitura ${e.alta.prefeitura}</small></button>`
              : `<button data-ferramenta="${f}">${NOMES[f]}</button>`,
          )
          .join(''),
  );
  // Sete serviços e a prévia juntos cobririam o mapa.
  $('opcoes').hidden = !grupo || grupo === 'obras' || Boolean(painel) || (grupo === 'predios' && Boolean(previa));
  for (const botao of document.querySelectorAll('[data-ferramenta], [data-grupo]')) {
    const { ferramenta: f, grupo: g } = botao.dataset;
    // Os botões "Água" e "Saúde" dos serviços valem pelos três modelos de cada um.
    const modelos = { Agua: [...AGUAS, 'Adutora'], Saude: SAUDES }[f];
    const marcado = modelos && !botao.closest('#cartoes') ? modelos.includes(ferramenta) : f === ferramenta;
    botao.setAttribute('aria-pressed', f ? marcado : g === grupo || GRUPOS[g].includes(ferramenta));
  }
  const { liberado, desbloqueio } = e.transito;
  const doTransito = document.querySelector('[data-mapa="Transito"]');
  doTransito.disabled = !liberado;
  escrever(doTransito, liberado ? 'Trânsito' : `Trânsito<small>${moradores(desbloqueio)}</small>`);
  if (mapaEscolhido === 'Transito' && !liberado) mapaEscolhido = null;
  for (const botao of document.querySelectorAll('[data-mapa]')) {
    botao.setAttribute('aria-pressed', (botao.dataset.mapa || null) === mapaEscolhido);
  }
  $('botao-mapas').setAttribute('aria-pressed', Boolean(mapaEscolhido));
  desenharPainel();
  desenharCobertura();
}

/** Cobertura do prédio aberto, da ferramenta ou do mapa escolhido, nesta ordem. */
function desenharCobertura() {
  const tocado = painel?.tipo === 'celula' ? predioEm(e, painel) : null;
  // Cemitério não tem a cobertura do posto.
  const aberto = tocado && !funerario(tocado) ? tocado : null;
  // Os canos aparecem com qualquer coisa da água aberta, depois de anunciada a vazão.
  const agua =
    mapaEscolhido === 'Agua' ||
    (e.rede.meses !== null && (painel?.tipo === 'canos' || daAgua(ferramenta) || aberto?.tipo === 'Agua'));
  const servico = agua
    ? { tipo: 'Agua', raio: 0 }
    : [aberto?.tipo, ferramenta, mapaEscolhido]
        .map((tipo) => e.servicos.find((s) => s.tipo === tipo && (s.raio || s.socorro)))
        .find(Boolean);
  let camada = null;
  if (servico) {
    const { tipo } = servico;
    const doAberto = aberto?.tipo === tipo;
    const planejado = !doAberto && ferramenta === tipo && previa;
    const { descobertos, faixas } = pedir({
      op: 'cobertura',
      tipo,
      novo: planejado ? [previa.area.l0, previa.area.c0] : null,
    });
    camada = {
      tipo,
      descobertos,
      faixas,
      // Do mapa escolhido não sai círculo; sem prédio aberto, ele acompanha a prévia.
      raio: doAberto ? aberto.raio : ferramenta === tipo ? servico.raio : 0,
      centro: doAberto ? { x: aberto.coluna + 1, y: aberto.linha + 1 } : null,
    };
  } else if (mapaEscolhido === 'Transito') {
    const { faixas } = pedir({ op: 'transito' });
    camada = { tipo: 'Transito', faixas, descobertos: [], origens: trecho?.origens ?? [] };
  }
  mapa.sobrepor(camada);
  $('legenda').hidden = !camada?.faixas;
  const legenda = LEGENDAS[{ Transito: 'transito', Agua: 'agua' }[camada?.tipo] ?? 'socorro'];
  document.querySelectorAll('#legenda span').forEach((item, n) => (item.textContent = legenda[n]));
}

function abrirPredio({ linha, coluna }) {
  ferramenta = grupo = null;
  abrirPainel({ tipo: 'celula', linha, coluna });
}

function escolherMapa(tipo) {
  mapaEscolhido = tipo;
  abrirMenu(false);
  // Uma ferramenta ou um painel abertos esconderiam o mapa escolhido.
  escolher(null);
}

function abrirMenu(aberto) {
  $('lista-mapas').hidden = !aberto;
  $('botao-mapas').setAttribute('aria-expanded', aberto);
}

function desenharPainel() {
  let conteudo = null;
  trecho = null;
  if (painel?.tipo === 'celula') {
    const { linha, coluna } = painel;
    comparacao = celula(linha, coluna) === 'Predio' ? pedir({ op: 'comparar', linha, coluna }) : null;
    const lojaAlta = celula(linha, coluna) === 'Comercio' && padraoDe(linha, coluna) === 1;
    const ocupado = GRUPOS.zonas.includes(celula(linha, coluna)) && grade[(linha * LADO + coluna) * CAMPOS + 1] > 0;
    const lote = ocupado ? pedir({ op: 'lote', linha, coluna }).lote : undefined;
    if (['Rua', 'Ponte'].includes(celula(linha, coluna)) && e.transito.liberado) {
      trecho = pedir({ op: 'trecho', linha, coluna }).trecho;
      // O semáforo é do motor, e não existe no Canvas 2D (`?motor=2d`).
      if (trecho?.cruzamento) trecho.semaforo = Boolean(ponte?.semaforo(linha * LADO + coluna));
    }
    const vizinhos = lojaAlta ? vizinhosDe(linha, coluna) : undefined;
    conteudo = painelDaCelula(e, grade, painel, comparacao, vizinhos, lote, trecho, mapaEscolhido === 'Transito');
  } else if (painel?.tipo === 'satisfacao') conteudo = painelDaSatisfacao(e);
  else if (painel?.tipo === 'financas') conteudo = painelDeFinancas(e);
  else if (painel?.tipo === 'metas') conteudo = painelDeMetas(e);
  else if (painel?.tipo === 'politicas') {
    // Joga cópias da cidade, é pesado: só ao abrir, depois de um comando e quando o mês muda.
    if (!painel.previas || painel.mes !== e.mes) Object.assign(painel, { previas: pedir({ op: 'politicas' }), mes: e.mes });
    conteudo = painelDePoliticas(e, painel.previas);
  }
  else if (painel?.tipo === 'canos') conteudo = painelDaRede(e);
  else if (painel?.tipo === 'obras') conteudo = painelDasObras(e);
  else if (painel) {
    const [titulo, texto, sim] = CONFIRMACOES[painel.tipo];
    conteudo = [
      titulo,
      `<p>${texto}</p>${painel.erro ? `<p class="negativo">${painel.erro}</p>` : ''}<div class="botoes">
        <button data-acao="voltar">Cancelar</button>
        <button class="principal" data-acao="sim-${painel.tipo}">${sim}</button></div>`,
    ];
  }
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
  if (nova === 'Captacao') mapa.mostrarRio();
}

function abrirGrupo(nome) {
  ferramenta = null;
  previa = null;
  painel = null;
  grupo = grupo === nome ? null : nome;
  desenharTela();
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
  if (aberta) desenharTela();
}

function passarDia() {
  medir('dia', () => {
    const { mes, metas, obras } = e;
    pedir({ op: 'dia' });
    desenharTela();
    anunciarExposicao(obras);
    if (e.mes !== mes || e.falida) salvar();
    conferirFim();
    anunciar(cumpridas(metas, e.metas));
  });
}

const expoPronta = (obras) => obras.canteiros.some((c) => c.obra === 'Exposicao' && c.pronta);

/** A inauguração da exposição é o título da partida. */
function anunciarExposicao(antes) {
  if (expoPronta(antes) || !expoPronta(e.obras) || $('dialogo').open) return;
  salvar();
  dialogo('Cidade da Exposição!', `A Exposição internacional abriu. ${placar(e)}`, [['Continuar', () => {}]]);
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
      [['Nova cidade', novaCidade]],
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
  const falhou = !gravar(CHAVE, pedir({ op: 'salvar' }).texto);
  if (falhou !== falhaAoSalvar) {
    falhaAoSalvar = falhou;
    desenharTela();
  }
}

/** Troca de cidade: recomeça a tela, pausada. */
function abrirCidade() {
  aberta = true;
  ferramenta = grupo = previa = painel = mapaEscolhido = null;
  abrirMenu(false);
  clearTimeout(fimDaCumprida);
  cumprida = null;
  mapa.centralizar();
  mudarVelocidade(0);
  conferirFim();
}

function novaCidade() {
  pedir({ op: 'nova', semente: crypto.getRandomValues(new Uint32Array(1))[0] });
  abrirCidade();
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
  if (arquivo.size <= ARQUIVO_MAXIMO) {
    try {
      erro = pedir({ op: 'carregar', texto: await arquivo.text() }).erro;
    } catch {
      erro = 'não foi possível ler o arquivo';
    }
  }
  if (erro) return abrirPainel({ tipo: 'importar', erro: `Não foi possível importar: ${motivo(erro)}.` });
  abrirCidade();
  salvar();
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
$('confirmar').onclick = () => previa && !previa.erro && executar(previa.comandos);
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
  if (!botao || !aberta) return;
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
  else if (acao === 'politicas') abrirPainel({ tipo: 'politicas' });
  else if (acao === 'aprovar') executar([{ AprovarPolitica: { politica: botao.dataset.politica } }]);
  else if (acao === 'encerrar') executar([{ EncerrarPolitica: { politica: botao.dataset.politica } }]);
  else if (acao === 'obras') abrirPainel({ tipo: 'obras' });
  else if (acao === 'fase') executar(['PagarFase']);
  else if (acao === 'sede') abrirPredio(e.predios.find((p) => p.tipo === 'Prefeitura'));
  else if (acao === 'adutoras') {
    executar(e.rede.trechos.map((i) => ({ PorAdutora: { linha: Math.floor(i / LADO), coluna: i % LADO } })));
  }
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
  else if (acao === 'exportar') baixar(`cidade-mes-${e.mes}.json`, pedir({ op: 'salvar' }).texto);
  else if (acao === 'importar' || acao === 'nova') abrirPainel({ tipo: acao });
  else if (acao === 'voltar') abrirPainel({ tipo: 'financas' });
  else if (acao === 'sim-importar') $('arquivo').click();
  else if (acao === 'sim-nova') novaCidade();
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
    ponte = await carregarPonte();
  } catch (erro) {
    console.error(erro);
    dialogo('O jogo não carregou', 'Confira a conexão e tente de novo.', [
      ['Tentar de novo', () => location.reload()],
    ]);
    return;
  }
  const salvo = ler(CHAVE);
  if (salvo === null) return novaCidade();
  const { erro } = pedir({ op: 'carregar', texto: salvo });
  if (!erro) return abrirCidade();
  // O salvo só é sobrescrito depois que o jogador escolher começar outra cidade.
  dialogo('O jogo salvo não abriu', `Motivo: ${motivo(erro)}. Baixe o arquivo para não perdê-lo.`, [
    ['Baixar arquivo salvo', () => baixar('cidade-salva.json', salvo), true],
    ['Começar outra cidade', novaCidade],
  ]);
}

iniciar();
