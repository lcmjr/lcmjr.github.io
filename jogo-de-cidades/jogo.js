// A casca da tela: manda ações ao worker (que roda o Rust) e aplica a resposta. O que a tela mostra e
// faz com cada ação está no Rust (web/src/tela); aqui fica só o que é do navegador.
import { carregarPonte } from './ponte.js?v=cb81297';
import { criarMapa } from './mapa.js?v=cb81297';
import { anotar, medir } from './medidor.js?v=cb81297';
import { alternarMudo, mudo, somConstruir, somDemolir } from './audio.js?v=cb81297';
import { abrirMenu, dialogo, escreverTela, ligarPainel, marcarVelocidade, soltarPainel } from './escrita.js?v=cb81297';
import { salvarSlot } from './saves.js?v=cb81297';

// O GitHub Pages divide o localStorage entre projetos: o prefixo evita colisão.
const CHAVE = 'jogo-de-cidades';
const CHAVE_NOITE = 'jogo-cidades-noite';
const ARQUIVO_MAXIMO = 1_000_000;
// Um função por aviso, com o nome literal: o teste de tela reconhece cada prazo pelo texto.
const FIM_DO_AVISO = {
  cumprida: () => mandar({ tipo: 'fim_do_aviso', qual: 'cumprida' }),
  migrada: () => mandar({ tipo: 'fim_do_aviso', qual: 'migrada' }),
};
const $ = (id) => document.getElementById(id);

let ponte; // a da página: só o motor e as funções puras de grade e forma
let chamar; // manda a ação ao worker, onde a cidade fica
let salvo = null; // texto do salvo da cidade, o último que o Rust mandou
let guardadoAoAbrir = null; // o que estava no localStorage quando a página abriu
let falhaAoSalvar = false; // o último valor que a página mandou como `salvou`
let aberta = false; // a última resposta trouxe um desenho: há cidade na tela
let quebrado = false; // o wasm falhou: não se salva nem se atende mais nada
let ultimo = null; // a última resposta com desenho (grade para a rua inteira, lado do mapa)
let desenhoPendente = null; // o desenho que ainda não foi escrito, porque outra ação está pedida
let pendentes = 0; // ações mandadas e sem resposta
let ferramenta = null; // a ferramenta da tela, para a forma do gesto que sai antes da resposta
let semaforoCelula = null; // o cruzamento que o painel pediu por último
let velocidade = 0;
let relogio = null;
let passando = false; // há um dia sendo calculado
const prazos = {}; // o fim dos avisos (cumprida e migrada), para trocar o prazo do mesmo tipo

const mapa = criarMapa($('mapa'), $('veiculos'), {
  // A ponte carrega depois do mapa: ele só a pede quando desenha.
  ponte: () => ponte,
  // Sem WebGL2 não há como desenhar o mapa. O aviso vem depois do resto da página.
  semPlaca: () =>
    queueMicrotask(() =>
      dialogo('O mapa não pode ser desenhado', 'Este navegador não tem WebGL2. Atualize o navegador ou abra o jogo em outro.', [
        ['Recarregar', () => location.reload()],
      ]),
    ),
  forma: () => (aberta && ferramenta ? ponte.forma(ferramenta) : null),
  lado: () => (ferramenta === 'Rotatoria' || ferramenta === 'Semaforo' ? 1 : (ultimo?.r.mapa?.lado ?? 2)),
  // Dedo parado numa rua com a adutora: a rua toda, na grade da última resposta.
  segurar: (linha, coluna) => (ferramenta === 'Adutora' && ultimo ? ponte.ruaInteira(ultimo.grade, linha, coluna) : null),
  tocar: (linha, coluna) => aberta && mandar({ tipo: 'tocar', linha, coluna }),
  area: (area) => mandar({ tipo: 'area', area }),
});

/**
 * Manda uma ação ao worker e aplica a resposta. As respostas chegam em ordem: os efeitos de todas são feitos,
 * mas a tela só é escrita quando não há mais nada pedido (a mais nova, como o `vez` de antes).
 */
async function mandar(acao) {
  if (quebrado) return;
  pendentes++;
  const cruzamento = semaforoCelula;
  const ambiente = {
    semente: crypto.getRandomValues(new Uint32Array(1))[0],
    estrada: !new URLSearchParams(location.search).has('semestrada'),
    semaforo: cruzamento == null ? null : [cruzamento, ponte.semaforo(cruzamento)],
  };
  let resposta;
  try {
    resposta = await chamar({ acao, ambiente });
  } catch (erro) {
    pendentes--;
    return quebrar(erro);
  }
  if (quebrado) return;
  anotar('rust', resposta.ms);
  const { r } = resposta;
  if (r.erro) {
    pendentes--;
    return quebrar(new Error(r.erro));
  }
  // O painel de um cruzamento pediu um semáforo que esta ação não tinha: repete com ele, e só a repetida vale.
  const refazer = r.semaforo_de != null && r.semaforo_de !== cruzamento;
  if (r.semaforo_de != null) semaforoCelula = r.semaforo_de;
  if (refazer) mandar({ tipo: 'nada' });
  pendentes--;
  if (r.salvo != null) salvo = r.salvo;
  if (r.botoes != null) {
    const grade = resposta.grade ?? ultimo?.grade;
    const fluxo = resposta.fluxo ?? ultimo?.fluxo;
    ultimo = { r, grade, fluxo };
    aberta = true;
    if (!refazer) {
      desenhoPendente = {
        ...ultimo,
        gradeNova: Boolean(resposta.grade) || Boolean(desenhoPendente?.gradeNova),
        fluxoNovo: Boolean(resposta.fluxo) || Boolean(desenhoPendente?.fluxoNovo),
      };
    }
    ajustarRelogio(r.botoes.velocidade);
  }
  if (pendentes === 0) {
    if (r.botoes != null) ferramenta = r.botoes.ferramenta ?? null;
    if (desenhoPendente) {
      medir('tela', () => escreverTela(desenhoPendente, mapa));
      desenhoPendente = null;
    }
  }
  for (const efeito of r.efeitos) efeitoDe(efeito);
  return r;
}

/** Os efeitos que só o navegador faz, na ordem em que o Rust os manda. */
function efeitoDe(efeito) {
  switch (efeito.efeito) {
    case 'centrar':
      return mapa.centrarEm(efeito.x, efeito.y, efeito.raio ?? undefined);
    case 'centralizar':
      return mapa.centralizar();
    case 'mostrar_rio':
      return mapa.mostrarRio();
    case 'fechar_mapas':
      return abrirMenu(false);
    case 'dialogo':
      return dialogo(
        efeito.titulo,
        efeito.texto,
        efeito.botoes.map(([rotulo, depois], n) => [
          rotulo,
          () => mandar({ tipo: 'botao', dados: { acao: 'dialogo', n: String(n) } }),
          depois === 'baixar_guardado',
        ]),
      );
    case 'salvar':
      return salvar();
    case 'prazo_do_aviso':
      clearTimeout(prazos[efeito.qual]);
      prazos[efeito.qual] = setTimeout(FIM_DO_AVISO[efeito.qual], 6000);
      return;
    case 'baixar':
      // O salvo da abertura sai como estava guardado; os outros, com o que a cidade tem agora.
      return baixar(efeito.nome, efeito.nome === 'cidade-salva.json' ? guardadoAoAbrir : salvo);
    case 'recarregar':
      return location.reload();
  }
}

/** Depois de um erro dentro do wasm não se confia mais na memória dele: nada mais é salvo. */
function quebrar(erro) {
  console.error(erro);
  quebrado = true;
  aberta = false;
  ajustarRelogio(0);
  marcarVelocidade(0);
  dialogo('O jogo parou', 'Recarregue a página. O último jogo salvo continua guardado.', [['Recarregar', () => location.reload()]]);
}

/** O relógio só é recriado quando a velocidade muda. */
function ajustarRelogio(nova) {
  if (nova === velocidade) return;
  velocidade = nova;
  clearInterval(relogio);
  if (nova) relogio = setInterval(passarDia, 1000 / nova);
}

/** Um dia só sai se o anterior voltou. */
async function passarDia() {
  if (passando) return;
  passando = true;
  const inicio = performance.now();
  try {
    await mandar({ tipo: 'dia' });
  } finally {
    passando = false;
    anotar('dia', performance.now() - inicio);
  }
}

/** Grava o salvo no localStorage; se a gravação passou a falhar ou voltou a dar certo, o Rust fica sabendo. */
function salvar() {
  if (!aberta || quebrado) return;
  const falhou = !gravar(CHAVE, salvo);
  if (!falhou && salvo != null) salvarSlot(1, salvo);
  if (falhou !== falhaAoSalvar) {
    falhaAoSalvar = falhou;
    mandar({ tipo: 'salvou', falhou });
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

function baixar(nome, texto) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

async function importar(arquivo) {
  const grande = arquivo.size > ARQUIVO_MAXIMO;
  let texto = null;
  if (!grande) {
    try {
      texto = await arquivo.text();
    } catch {
      texto = null;
    }
  }
  mandar({ tipo: 'importar', texto, grande });
}

/** Clique num botão da página: o dataset vai ao Rust; só o que é do navegador fica aqui. */
document.addEventListener('click', (evento) => {
  soltarPainel(evento);
  const botao = evento.target.closest('button');
  if (!botao || !aberta) return;
  // Os data-* que o Rust lê; `html` e `rotulo` são da página (o que ela já escreveu no botão).
  const dados = { ...botao.dataset };
  delete dados.html;
  delete dados.rotulo;
  if (dados.acao === 'mapas') return abrirMenu($('lista-mapas').hidden);
  if (dados.controle === 'noite') return alternarNoite();
  if (dados.controle === 'mudo') return alternarSom();
  if (dados.acao === 'sim-importar') return $('arquivo').click();
  if (dados.acao === 'sim-nova') return mandar({ tipo: 'nova', comeco: dados.comeco });
  if (Object.keys(dados).length === 0) return;
  const onde = botao.closest('#painel') ? 'painel' : botao.closest('#cartoes') ? 'cartoes' : null;
  // A forma do próximo gesto já vale com a ferramenta nova: a mesma escolha sem painel a desliga.
  if (dados.ferramenta !== undefined) ferramenta = dados.ferramenta === ferramenta && !onde ? null : dados.ferramenta;
  else if (dados.grupo !== undefined || dados.mapa !== undefined) ferramenta = null;
  const campo = dados.acao === 'renomear-bairro' ? $('painel-corpo').querySelector('[data-campo="nome"]').value : undefined;
  mandar({ tipo: 'botao', dados, onde, campo });
});

function aplicarControles() {
  const noite = document.body.classList.contains('noite');
  document.querySelector('[data-controle="noite"]')?.setAttribute('aria-pressed', String(noite));
  document.querySelector('[data-controle="mudo"]')?.setAttribute('aria-pressed', String(mudo()));
}

function alternarNoite() {
  const ativo = document.body.classList.toggle('noite');
  gravar(CHAVE_NOITE, ativo ? '1' : '0');
  aplicarControles();
}

function alternarSom() {
  alternarMudo();
  aplicarControles();
}

$('aviso').addEventListener('click', () => mandar({ tipo: 'botao', dados: { acao: 'aviso' } }));
$('confirmar').onclick = async () => {
  const atual = ferramenta;
  const r = await mandar({ tipo: 'confirmar' });
  if (r?.salvo == null) return;
  if (atual === 'Demolir') somDemolir();
  else somConstruir();
};
$('cancelar').onclick = () => mandar({ tipo: 'cancelar' });
$('fechar').onclick = () => mandar({ tipo: 'fechar' });
$('arquivo').onchange = () => {
  const [arquivo] = $('arquivo').files;
  if (arquivo) importar(arquivo);
  $('arquivo').value = '';
};
document.addEventListener('pointerdown', (evento) => {
  if (!evento.target.closest('#mapas')) abrirMenu(false);
});

// Espaço pausa e solta; em botão focado pelo teclado, continua acionando o botão.
for (const tipo of ['keydown', 'keyup']) {
  document.addEventListener(tipo, (evento) => {
    if (evento.code !== 'Space' || !aberta || $('dialogo').open) return;
    if (evento.target.matches('button:focus-visible')) return;
    evento.preventDefault();
    if (tipo !== 'keydown' || evento.repeat) return;
    mandar({ tipo: 'espaco' });
  });
}

// Escape fecha em cascata: menu de mapas, prévia, painel ou ferramenta ativa.
document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape' || !aberta || $('dialogo').open) return;
  evento.preventDefault();
  if (!$('lista-mapas').hidden) {
    const noMenu = $('lista-mapas').contains(document.activeElement);
    abrirMenu(false);
    if (noMenu) $('botao-mapas').focus({ preventScroll: true });
  } else if (!$('previa').hidden) {
    mandar({ tipo: 'cancelar' });
  } else if (!$('painel').hidden) {
    mandar({ tipo: 'fechar' });
  } else if (ferramenta) {
    const atual = ferramenta;
    ferramenta = null;
    mandar({ tipo: 'botao', dados: { ferramenta: atual } });
  }
});

// Atalhos rápidos: Ctrl/Cmd+Z desfaz, 1–6 ferramentas da barra, B demolir, H modo foto, N noite e M mudo.
document.addEventListener('keydown', (evento) => {
  if (!aberta || $('dialogo').open || evento.repeat || evento.altKey) return;
  if (evento.target.matches('input, textarea, select') || evento.target.isContentEditable) return;
  const k = evento.key.toLowerCase();
  if ((evento.ctrlKey || evento.metaKey) && !evento.shiftKey && k === 'z') {
    evento.preventDefault();
    mandar({ tipo: 'desfazer' });
    return;
  }
  if (evento.ctrlKey || evento.metaKey) return;
  if (k === 'h') {
    document.body.classList.toggle('sem-hud');
    return;
  }
  if (k === 'n') {
    alternarNoite();
    return;
  }
  if (k === 'm') {
    alternarSom();
    return;
  }
  if (k === 'b') {
    const btn = document.querySelector('nav button[data-ferramenta="Demolir"]');
    if (btn) btn.click();
    return;
  }
  if (k >= '1' && k <= '6') {
    const botoes = document.querySelectorAll('nav button');
    const btn = botoes[Number(k) - 1];
    if (btn) btn.click();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden' || !aberta) return;
  // Grava já o salvo que há, sem esperar o worker: ao fechar a aba não daria tempo.
  salvar();
  mandar({ tipo: 'esconder' });
});
addEventListener('pagehide', salvar);

async function iniciar() {
  try {
    if (localStorage.getItem(CHAVE_NOITE) === '1') document.body.classList.add('noite');
  } catch {
    // sem armazenamento
  }
  aplicarControles();
  try {
    ({ ponte, chamar } = await carregarPonte());
  } catch (erro) {
    console.error(erro);
    dialogo('O jogo não carregou', 'Confira a conexão e tente de novo.', [['Tentar de novo', () => location.reload()]]);
    return;
  }
  const guardado = ler(CHAVE);
  guardadoAoAbrir = guardado;
  // Sem leitura do localStorage, o Rust fica sabendo antes de desenhar a cidade.
  if (falhaAoSalvar) mandar({ tipo: 'salvou', falhou: true });
  await mandar({ tipo: 'abrir', texto: guardado });
}

ligarPainel();
iniciar();
