// Orquestração enxuta: conecta a ponte WASM aos módulos da HUD.
import { carregarPonte } from './ponte.js?v=6932ac9';
import { criarMapa } from './mapa.js?v=6932ac9';
import { anotar, medir } from './medidor.js?v=6932ac9';
import { alternarMudo, mudo, somConstruir, somDemolir } from './audio.js?v=6932ac9';
import { abrirMenu, dialogo, escreverTela, ligarPainel, marcarVelocidade, soltarPainel } from './escrita.js?v=6932ac9';
import { ligarAtalhos } from './atalhos.js?v=6932ac9';
import { abrirDialogoCidades } from './saves-ui.js?v=6932ac9';
import { modoSandbox, salvarSlot } from './saves.js?v=6932ac9';
import { assinarEstadoHud, definirEstadoHud, obterEstadoHud } from './estado-hud.js?v=6932ac9';
import { ligarDock, ligarSheet } from './dock.js?v=6932ac9';
import { ligarAviso } from './aviso.js?v=6932ac9';
import { ligarCamadas } from './camadas.js?v=6932ac9';
import { ligarInspetor } from './inspetor.js?v=6932ac9';
import { gravarTema, lerTema, temaValido } from './temas.js?v=6932ac9';

const CHAVE = 'jogo-de-cidades';
const CHAVE_NOITE = 'jogo-cidades-noite';
const ARQUIVO_MAXIMO = 1_000_000;
const FIM_DO_AVISO = {
  cumprida: () => mandar({ tipo: 'fim_do_aviso', qual: 'cumprida' }),
  migrada: () => mandar({ tipo: 'fim_do_aviso', qual: 'migrada' }),
};
const $ = (id) => document.getElementById(id);

let ponte, chamar, salvo = null, guardadoAoAbrir = null, falhaAoSalvar = false;
let aberta = false, quebrado = false, ultimo = null, desenhoPendente = null;
let tema = lerTema();
let pendentes = 0, ferramenta = null, semaforoCelula = null, velocidade = 0, relogio = null, passando = false;
const prazos = {};

const mapa = criarMapa($('mapa'), $('veiculos'), {
  ponte: () => ponte,
  tema: () => tema,
  semPlaca: () =>
    queueMicrotask(() =>
      dialogo('O mapa não pode ser desenhado', 'Este navegador não tem WebGL2. Atualize o navegador ou abra o jogo em outro.', [
        ['Recarregar', () => location.reload()],
      ]),
    ),
  forma: () => (aberta && ferramenta && !obterEstadoHud().contaGotas ? ponte.forma(ferramenta) : null),
  lado: () => (['Rotatoria', 'Semaforo', 'Trilho', 'Calcadao'].includes(ferramenta) ? 1 : (ultimo?.r.mapa?.lado ?? 2)),
  segurar: (linha, coluna) => (ferramenta === 'Adutora' && ultimo ? ponte.ruaInteira(ultimo.grade, linha, coluna) : null),
  tocar: (linha, coluna, alt) => {
    if (!aberta) return;
    const usarContaGotas = alt || obterEstadoHud().contaGotas;
    if (usarContaGotas) definirEstadoHud({ contaGotas: false });
    mandar({ tipo: usarContaGotas ? 'conta_gotas' : 'tocar', linha, coluna });
  },
  area: (area) => mandar({ tipo: 'area', area }),
});

async function mandar(acao) {
  if (quebrado) return;
  pendentes++;
  const cruzamento = semaforoCelula;
  const ambiente = {
    semente: crypto.getRandomValues(new Uint32Array(1))[0],
    estrada: !new URLSearchParams(location.search).has('semestrada'),
    semaforo: cruzamento == null ? null : [cruzamento, ponte.semaforo(cruzamento)],
    sandbox: modoSandbox(),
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
  const refazer = r.semaforo_de != null && r.semaforo_de !== cruzamento;
  if (r.semaforo_de != null) semaforoCelula = r.semaforo_de;
  if (refazer) mandar({ tipo: 'nada' });
  pendentes--;
  if (r.salvo != null) salvo = r.salvo;
  if (r.botoes != null) {
    ultimo = { r, grade: resposta.grade ?? ultimo?.grade, fluxo: resposta.fluxo ?? ultimo?.fluxo };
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

function efeitoDe(efeito) {
  switch (efeito.efeito) {
    case 'centrar': return mapa.centrarEm(efeito.x, efeito.y, efeito.raio ?? undefined);
    case 'centralizar': return mapa.centralizar();
    case 'mostrar_rio': return mapa.mostrarRio();
    case 'fechar_mapas': return abrirMenu(false);
    case 'dialogo':
      return dialogo(efeito.titulo, efeito.texto, efeito.botoes.map(([rotulo, depois], n) => [
        rotulo, () => mandar({ tipo: 'botao', dados: { acao: 'dialogo', n: String(n) } }), depois === 'baixar_guardado',
      ]));
    case 'salvar': return salvar();
    case 'prazo_do_aviso':
      clearTimeout(prazos[efeito.qual]);
      prazos[efeito.qual] = setTimeout(FIM_DO_AVISO[efeito.qual], 6000);
      return;
    case 'baixar': return baixar(efeito.nome, efeito.nome === 'cidade-salva.json' ? guardadoAoAbrir : salvo);
    case 'recarregar': return location.reload();
  }
}

function quebrar(erro) {
  console.error(erro);
  quebrado = true;
  aberta = false;
  ajustarRelogio(0);
  marcarVelocidade(0);
  dialogo('O jogo parou', 'Recarregue a página. O último jogo salvo continua guardado.', [['Recarregar', () => location.reload()]]);
}

function ajustarRelogio(nova) {
  if (nova === velocidade) return;
  velocidade = nova;
  clearInterval(relogio);
  if (nova) relogio = setInterval(passarDia, 1000 / nova);
}

async function passarDia() {
  if (passando) return;
  passando = true;
  const inicio = performance.now();
  try { await mandar({ tipo: 'dia' }); } finally { passingDone(inicio); }
}
const passingDone = (inicio) => { passando = false; anotar('dia', performance.now() - inicio); };

function salvar() {
  if (!aberta || quebrado) return;
  const falhou = !gravar(CHAVE, salvo);
  if (!falhou && salvo != null) salvarSlot(1, salvo);
  if (falhou !== falhaAoSalvar) { falhaAoSalvar = falhou; mandar({ tipo: 'salvou', falhou }); }
}

const ler = (chave) => { try { return localStorage.getItem(chave); } catch { falhaAoSalvar = true; return null; } };
const gravar = (chave, valor) => { try { localStorage.setItem(chave, valor); return true; } catch { return false; } };

function baixar(nome, texto) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

document.addEventListener('click', (evento) => {
  soltarPainel(evento);
  const botao = evento.target.closest('button');
  if (!botao || !aberta) return;
  const dados = { ...botao.dataset };
  delete dados.html;
  delete dados.rotulo;
  if (dados.acao === 'mapas') return abrirMenu($('lista-mapas').hidden);
  if (dados.acao === 'desfazer') return mandar({ tipo: 'desfazer' });
  if (dados.tema) return aplicarTema(dados.tema);
  if (dados.controle === 'noite') return alternarNoite();
  if (dados.controle === 'mudo') return alternarSom();
  if (dados.controle === 'conta-gotas') return definirEstadoHud({ contaGotas: !obterEstadoHud().contaGotas });
  if (dados.controle === 'cidades') {
    abrirMenu(false);
    return abrirDialogoCidades({
      salvoAtual: () => salvo,
      metaAtual: () => ({
        populacao: Number($('moradores')?.textContent?.replace(/\D/g, '')) || 0,
        mes: Number($('mes')?.textContent?.replace(/\D/g, '')) || 1,
      }),
      mandar,
      aoMudarSandbox: (sandbox) => { definirEstadoHud({ sandbox }); mandar({ tipo: 'nada' }); },
    });
  }
  if (dados.acao === 'sim-importar') return $('arquivo').click();
  if (dados.acao === 'sim-nova') return mandar({ tipo: 'nova', comeco: dados.comeco });
  if (Object.keys(dados).length === 0) return;
  if (botao.closest('#lista-mapas') && dados.acao) abrirMenu(false);
  const onde = botao.closest('#painel') ? 'painel' : botao.closest('#cartoes') ? 'cartoes' : null;
  if (dados.ferramenta !== undefined) ferramenta = dados.ferramenta === ferramenta && !onde ? null : dados.ferramenta;
  else if (dados.grupo !== undefined || dados.mapa !== undefined) ferramenta = null;
  if (dados.ferramenta !== undefined || dados.grupo !== undefined || dados.aba !== undefined) {
    definirEstadoHud({ contaGotas: false });
  }
  const campo = dados.acao === 'renomear-bairro' ? $('painel-corpo').querySelector('[data-campo="nome"]').value : undefined;
  mandar({ tipo: 'botao', dados, onde, campo });
});

const aplicarTema = (novo) => {
  tema = temaValido(novo);
  gravarTema(tema);
  document.body.dataset.tema = tema;
  // Neon é noite controlada; sair dele devolve a preferência de noite.
  document.body.classList.toggle('noite', tema === 'neon' || ler(CHAVE_NOITE) === '1');
  mapa.trocarTema(tema);
  aplicarControles();
};
const aplicarControles = () => {
  for (const b of document.querySelectorAll('[data-tema]')) b.setAttribute('aria-pressed', String(b.dataset.tema === tema));
  const noite = String(document.body.classList.contains('noite'));
  const som = String(mudo());
  for (const b of document.querySelectorAll('[data-controle="noite"]')) b.setAttribute('aria-pressed', noite);
  for (const b of document.querySelectorAll('[data-controle="mudo"]')) b.setAttribute('aria-pressed', som);
};
const alternarNoite = () => { gravar(CHAVE_NOITE, document.body.classList.toggle('noite') ? '1' : '0'); aplicarControles(); };
const alternarSom = () => { alternarMudo(); aplicarControles(); };

ligarAviso(() => mandar({ tipo: 'botao', dados: { acao: 'aviso' } }));
$('confirmar').onclick = async () => {
  const atual = ferramenta;
  const r = await mandar({ tipo: 'confirmar' });
  if (r?.salvo != null) (atual === 'Demolir' ? somDemolir : somConstruir)();
};
$('cancelar').onclick = () => mandar({ tipo: 'cancelar' });
$('fechar').onclick = () => mandar({ tipo: 'fechar' });
$('arquivo').onchange = async () => {
  const [arquivo] = $('arquivo').files;
  if (arquivo) {
    const grande = arquivo.size > ARQUIVO_MAXIMO;
    let texto = null;
    if (!grande) try { texto = await arquivo.text(); } catch { texto = null; }
    mandar({ tipo: 'importar', texto, grande });
  }
  $('arquivo').value = '';
};
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#mapas')) abrirMenu(false); });
assinarEstadoHud((estado) => {
  $('botao-conta-gotas')?.setAttribute('aria-pressed', String(Boolean(estado.contaGotas)));
  document.body.classList.toggle('conta-gotas', Boolean(estado.contaGotas));
});
ligarAtalhos({ aberto: () => aberta, ferramentaAtual: () => ferramenta, limparFerramenta: () => (ferramenta = null), mandar, abrirMenu, alternarNoite, alternarSom });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && aberta) { salvar(); mandar({ tipo: 'esconder' }); } });
addEventListener('pagehide', salvar);

async function iniciar() {
  document.body.dataset.tema = tema;
  try { if (tema === 'neon' || localStorage.getItem(CHAVE_NOITE) === '1') document.body.classList.add('noite'); } catch {}
  definirEstadoHud({ sandbox: modoSandbox() });
  aplicarControles();
  try { ({ ponte, chamar } = await carregarPonte()); } catch (erro) {
    console.error(erro);
    return dialogo('O jogo não carregou', 'Confira a conexão e tente de novo.', [['Tentar de novo', () => location.reload()]]);
  }
  const guardado = ler(CHAVE);
  guardadoAoAbrir = guardado;
  if (falhaAoSalvar) mandar({ tipo: 'salvou', falhou: true });
  await mandar({ tipo: 'abrir', texto: guardado });
}

ligarPainel();
ligarDock();
ligarSheet();
ligarCamadas();
ligarInspetor();
iniciar();
