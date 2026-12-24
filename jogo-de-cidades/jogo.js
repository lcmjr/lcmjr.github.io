import { carregarPonte } from './ponte.js?v=225e081';
import { criarMapa, LADO, TIPOS } from './mapa.js?v=225e081';
import { comandosDe } from './comandos.js?v=225e081';
import { avisoAtual, META } from './avisos.js?v=225e081';
import { painelDaCelula, painelDeFinancas, painelDaSatisfacao, predioEm, CONFIRMACOES } from './paineis.js?v=225e081';
import { NOMES, CURTOS, GRUPOS, inteiro, dinheiro, moradores, quemSai, porCento, frase } from './textos.js?v=225e081';

// O GitHub Pages divide o localStorage entre projetos: o prefixo evita colisão.
const CHAVE = 'jogo-de-cidades';
const CHAVE_META = 'jogo-de-cidades.meta';
const ARQUIVO_MAXIMO = 1_000_000;

const $ = (id) => document.getElementById(id);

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
let falhaAoSalvar = false;
// Reescrever o painel no meio de um toque trocaria o botão e perderia o clique.
let dedoNoPainel = false;

const mapa = criarMapa($('mapa'), {
  forma: () => {
    if (!aberta || !ferramenta) return null;
    if (ferramenta === 'rua') return 'linha';
    return GRUPOS.predios.includes(ferramenta) ? 'predio' : 'retangulo';
  },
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

const celula = (linha, coluna) => TIPOS[grade[(linha * LADO + coluna) * 3]];

function pedir(pedido) {
  try {
    return ponte.pedir(pedido);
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
  previa.comandos = comandosDe(ferramenta, previa.area, celula, e.predios);
  const r = pedir({ op: 'previa', comandos: previa.comandos });
  previa.custo = r.custo;
  previa.erro = r.erro;
  previa.saem = r.saem;
  if (!r.erro && GRUPOS.predios.includes(ferramenta)) {
    const { l0: linha, c0: coluna } = previa.area;
    previa.ganho = pedir({ op: 'ganho', tipo: ferramenta, linha, coluna }).ganho;
  }
}

function executar(comandos) {
  const r = pedir({ op: 'executar', comandos });
  if (!r.erro) {
    previa = null;
    salvar();
  }
  desenharTela();
}

// ---- Tela ----

function desenharTela() {
  if (!aberta) return;
  e = pedir({ op: 'estado' });
  grade = ponte.grade();
  avaliarPrevia();

  mapa.atualizar({
    grade,
    predios: e.predios.map(({ tipo, linha, coluna, nivel, obra }) => ({ tipo, linha, coluna, nivel, obra })),
    porLote: { moradia: e.moradores_por_lote, emprego: e.empregos_por_lote },
  });
  mapa.marcar(previa && { area: previa.area, ruim: Boolean(previa.erro) });

  $('caixa').textContent = dinheiro(e.caixa);
  $('caixa').classList.toggle('negativo', e.caixa < 0);
  $('saldo').textContent = (e.saldo > 0 ? '+' : '') + dinheiro(e.saldo);
  $('saldo').classList.toggle('negativo', e.saldo < 0);
  $('moradores').textContent = inteiro.format(e.populacao);
  $('satisfacao').textContent = porCento(e.satisfacao.total);
  $('satisfacao').classList.toggle('negativo', e.satisfacao.total < e.satisfacao.neutra);
  $('mes').textContent = inteiro.format(e.mes);

  e.demanda.forEach((falta, n) => {
    const barra = $(`demanda-${n}`);
    // Negativa tem altura mínima: um morador saindo já precisa aparecer.
    barra.style.height = `${Math.min(100, falta < 0 ? Math.max(15, -falta * 2) : falta * 2)}%`;
    barra.closest('span').classList.toggle('negativa', falta < 0);
  });
  const rotulo = ['moradia', 'comércio', 'indústria']
    .map((nome, n) => `${nome} ${e.demanda[n] < 0 ? `menos ${-e.demanda[n]}, caindo` : e.demanda[n]}`)
    .join('; ');
  $('demanda').setAttribute('aria-label', `Demanda: ${rotulo}`);

  const aviso = avisoAtual({ e, grade, velocidade, falhaAoSalvar }, {
    financas: () => abrirPainel({ tipo: 'financas' }),
    predios: () => abrirGrupo('predios'),
    usar: escolher,
    zonas: () => abrirGrupo('zonas'),
    soltar: () => mudarVelocidade(1),
    sede: ({ linha, coluna }) => {
      ferramenta = grupo = null;
      abrirPainel({ tipo: 'celula', linha, coluna });
    },
  });
  $('aviso').hidden = !aviso;
  if (aviso) {
    if ($('aviso').textContent !== aviso[0]) $('aviso').textContent = aviso[0];
    $('aviso').onclick = aviso[1];
  }

  $('previa').hidden = !previa;
  if (previa) {
    let texto = previa.erro ? frase(previa.erro) : `Custo: ${dinheiro(previa.custo)}`;
    if (!previa.erro) {
      if (previa.ganho !== undefined) {
        // Sem raio conta consumo, que não são só moradores.
        const raio = e.servicos.find((s) => s.tipo === ferramenta)?.raio;
        texto += ` · atende mais ${raio ? moradores(previa.ganho) : inteiro.format(previa.ganho)}`;
      }
      const sai = quemSai(previa.saem);
      if (sai) texto += ` · ${sai}`;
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
          .join('')
      : (GRUPOS[grupo] ?? []).map((f) => `<button data-ferramenta="${f}">${NOMES[f]}</button>`).join(''),
  );
  // Sete serviços e a prévia juntos cobririam o mapa.
  $('opcoes').hidden = !grupo || Boolean(painel) || (grupo === 'predios' && Boolean(previa));
  for (const botao of document.querySelectorAll('[data-ferramenta], [data-grupo]')) {
    const { ferramenta: f, grupo: g } = botao.dataset;
    botao.setAttribute('aria-pressed', f ? f === ferramenta : g === grupo || GRUPOS[g].includes(ferramenta));
  }
  desenharPainel();
  desenharCobertura();
}

/** Cobertura e raio: só com a ferramenta ou o painel de um serviço que tem raio. */
function desenharCobertura() {
  const aberto = painel?.tipo === 'celula' ? predioEm(e, painel) : null;
  const tipo = aberto ? aberto.tipo : ferramenta;
  const servico = e.servicos.find((s) => s.tipo === tipo && s.raio);
  mapa.sobrepor(
    servico && {
      tipo,
      descobertos: pedir({ op: 'cobertura', tipo }).descobertos,
      raio: aberto ? aberto.raio : servico.raio,
      // Sem prédio aberto, o círculo acompanha a prévia.
      centro: aberto && { x: aberto.coluna + 1, y: aberto.linha + 1 },
    },
  );
}

function desenharPainel() {
  let conteudo = null;
  if (painel?.tipo === 'celula') {
    const { linha, coluna } = painel;
    comparacao = celula(linha, coluna) === 'Predio' ? pedir({ op: 'comparar', linha, coluna }) : null;
    conteudo = painelDaCelula(e, grade, painel, comparacao);
  } else if (painel?.tipo === 'satisfacao') conteudo = painelDaSatisfacao(e);
  else if (painel?.tipo === 'financas') conteudo = painelDeFinancas(e);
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
  if (!dedoNoPainel) escrever($('painel-corpo'), conteudo[1]);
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
  const mes = e.mes;
  pedir({ op: 'dia' });
  desenharTela();
  if (e.mes !== mes || e.falida) salvar();
  conferirFim();
}

function conferirFim() {
  if (e.falida) {
    mudarVelocidade(0);
    dialogo(
      'A cidade faliu',
      `Ela chegou ao mês ${e.mes} com ${inteiro.format(e.populacao)} moradores.`,
      [['Nova cidade', novaCidade]],
    );
  } else if (e.populacao >= META && !$('dialogo').open && !ler(CHAVE_META)) {
    dialogo('Parabéns!', `Sua cidade chegou a ${META} moradores. Continue construindo.`, [
      ['Continuar', () => gravar(CHAVE_META, 'sim')],
    ]);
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
  ferramenta = grupo = previa = painel = null;
  mapa.centralizar();
  mudarVelocidade(0);
  conferirFim();
}

function novaCidade() {
  pedir({ op: 'nova', semente: crypto.getRandomValues(new Uint32Array(1))[0] });
  gravar(CHAVE_META, '');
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
  gravar(CHAVE_META, '');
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

$('painel').addEventListener('pointerdown', () => (dedoNoPainel = true));
for (const fim of ['pointerup', 'pointercancel']) {
  // O clique, se houver, vem antes deste adiamento e já libera o painel.
  addEventListener(fim, () => setTimeout(() => (dedoNoPainel = false)));
}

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
  dedoNoPainel = false;
  const botao = evento.target.closest('button');
  if (!botao || !aberta) return;
  const { ferramenta: f, grupo: g, velocidade: v, acao } = botao.dataset;
  if (f) escolher(f === ferramenta ? null : f);
  else if (g) abrirGrupo(g);
  else if (v !== undefined) mudarVelocidade(Number(v));
  else if (acao === 'financas') abrirPainel(painel?.tipo === 'financas' ? null : { tipo: 'financas' });
  else if (acao === 'satisfacao') abrirPainel(painel?.tipo === 'satisfacao' ? null : { tipo: 'satisfacao' });
  else if (acao === 'melhorar') melhorar();
  else if (acao === 'construir') construirOutro();
  else if (acao === 'ramo') escolherRamo(botao.dataset.ramo);
  else if (acao === 'trocar') trocarRamo();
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
