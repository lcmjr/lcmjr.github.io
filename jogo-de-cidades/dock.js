// Dock em 6 pilares ligado ao estado-hud.js; as sub-abas vivem dentro de #opcoes.
import { definirEstadoHud, obterEstadoHud } from './estado-hud.js?v=6932ac9';
import { ligarSwipe, ligarSwipeMenu, paginaDoSwipe } from './sheet.js?v=6932ac9';
import { pintarArtes } from './cartoes-arte.js?v=6932ac9';

const $ = (id) => document.getElementById(id);

export function ligarDock() {
  const nav = document.querySelector('nav[aria-label="Ferramentas"]');
  if (!nav) return;

  // Pílula de velocidade da referência: tocar na ativa cicla 1→2→4→1
  // (pausado, ela mostra 1× e tocar retoma). Os botões continuam os
  // mesmos pro resto do jogo; só a apresentação é uma pílula só.
  $('tempo')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-velocidade]');
    if (!btn || btn.dataset.velocidade === '0' || btn.getAttribute('aria-pressed') !== 'true') return;
    const proxima = { 1: '2', 2: '4', 4: '1' }[btn.dataset.velocidade];
    e.stopPropagation();
    document.querySelector(`[data-velocidade="${proxima}"]`)?.click();
  }, true);
  // Supressão com prazo: se o clique do gesto não vier (dedo saiu do
  // botão), o próximo toque de verdade não é engolido.
  let suprimirAte = 0;
  nav.addEventListener('click', (e) => {
    if (performance.now() < suprimirAte) {
      suprimirAte = 0; e.preventDefault(); e.stopPropagation(); return;
    }
    const btn = e.target.closest('button[data-pilar]');
    if (!btn) return;
    const pilar = btn.dataset.pilar;
    definirEstadoHud({ pilar: obterEstadoHud().pilar === pilar ? null : pilar, contaGotas: false });
  }, true);
  // Sobe/desce mora nos botões de categoria (Luiz): swipe pra cima num
  // botão do dock sobe o menu daquela categoria; pra baixo desce/fecha.
  // Toque continua alternando, como sempre.
  let gesto = null;
  nav.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('button[data-pilar]');
    if (!btn) return;
    gesto = { id: e.pointerId, btn, x: e.clientX, y: e.clientY, t: performance.now() };
  });
  // O botão segue o dedo um pouco: o gesto se anuncia antes de valer.
  nav.addEventListener('pointermove', (e) => {
    if (!gesto || e.pointerId !== gesto.id) return;
    const dy = e.clientY - gesto.y;
    const dx = e.clientX - gesto.x;
    gesto.btn.style.transform = Math.abs(dy) > Math.abs(dx)
      ? `translateY(${Math.max(-14, Math.min(14, dy * 0.45))}px)` : '';
  });
  const soltar = (e) => {
    if (!gesto || e.pointerId !== gesto.id) return;
    const dy = e.clientY - gesto.y;
    const dx = e.clientX - gesto.x;
    const v = dy / Math.max(1, performance.now() - gesto.t);
    const btn = gesto.btn;
    const pilar = btn.dataset.pilar;
    gesto = null;
    btn.style.transform = '';
    if (e.type === 'pointercancel') return;
    if (Math.abs(dy) < 28 && Math.abs(v) < 0.4) return; // toque: clique decide
    if (Math.abs(dx) > Math.abs(dy)) return;
    // Clique sintético abre/fecha pelo caminho normal (estado + comando
    // pro núcleo); o clique real do gesto é engolido logo depois.
    const clicar = (b) => { suprimirAte = 0; b.click(); suprimirAte = performance.now() + 250; };
    suprimirAte = performance.now() + 250;
    navigator.vibrate?.(8);
    const opcoes = $('opcoes');
    const atual = obterEstadoHud().pilar;
    if (dy < 0 || v < -0.4) { // sobe: abre a categoria e expande
      if (atual !== pilar) clicar(btn);
      opcoes?.classList.remove('sheet-mini');
      if (opcoes) opcoes.dataset.sheet = 'aberto';
    } else if (atual) { // desce: fecha o menu aberto
      const aberto = nav.querySelector(`button[data-pilar="${atual}"]`);
      if (aberto) clicar(aberto); else definirEstadoHud({ pilar: null });
    }
  };
  nav.addEventListener('pointerup', soltar);
  nav.addEventListener('pointercancel', soltar);
}

/** Cabeçalho do sheet (só fechar, sem título) e barra de satisfação.
    O HTML do sheet vem do Rust e é reescrito; o cabeçalho é da casca e
    volta a cada reescrita. Fechar = limpar o pilar (mesmo que tocar nele). */
export function ligarSheet() {
  const opcoes = $('opcoes');
  let ultimaPendente = false;
  const abas = () => [...opcoes.querySelectorAll('.sub-abas button[data-aba]')];
  // Indicador de página: um ponto por subcategoria, ativo aceso.
  const pintarPaginas = () => {
    const lista = abas();
    let pontos = opcoes.querySelector('.sheet-paginas');
    if (!pontos) {
      pontos = document.createElement('span');
      pontos.className = 'sheet-paginas';
      pontos.setAttribute('aria-hidden', 'true');
      opcoes.querySelector('.sheet-cabeca')?.prepend(pontos);
    }
    const ativa = lista.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    pontos.replaceChildren(...lista.map((_, i) => {
      const p = document.createElement('i');
      if (i === ativa) p.className = 'ativa';
      return p;
    }));
    pontos.hidden = lista.length < 2;
  };
  const cabeca = () => {
    if (opcoes.hidden) return;
    if (ultimaPendente && abas().length) {
      ultimaPendente = false;
      abas().at(-1).click();
    }
    if (opcoes.querySelector('.sheet-cabeca')) { pintarPaginas(); pintarArtes(opcoes); return; }
    // Sem título: a categoria já está no dock e na sub-aba ativa; o espaço
    // volta pros cartões. Só o fechar, no canto.
    const div = document.createElement('div');
    div.className = 'sheet-cabeca';
    const alca = document.createElement('button');
    alca.type = 'button';
    alca.className = 'sheet-alca';
    alca.setAttribute('aria-label', 'Arraste para subir ou descer o menu');
    alca.setAttribute('aria-expanded', String(!opcoes.classList.contains('sheet-mini')));
    div.append(alca);
    ligarSwipe(opcoes, div, () => definirEstadoHud({ pilar: null }));
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'sheet-fechar';
    x.setAttribute('aria-label', 'Fechar');
    x.textContent = '✕';
    x.onclick = () => definirEstadoHud({ pilar: null });
    div.append(x);
    opcoes.prepend(div);
    pintarPaginas();
    pintarArtes(opcoes);
  };
  new MutationObserver(cabeca).observe(opcoes, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  // Swipe no corpo do menu navega como páginas: subcategoria seguinte/
  // anterior; na borda, continua pra categoria vizinha do dock (voltando,
  // cai na última subcategoria dela). Sem volta circular: ponta é ponta.
  ligarSwipeMenu(opcoes, (direcao) => {
    const lista = abas();
    const ativa = Math.max(0, lista.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    const alvo = paginaDoSwipe(direcao * -100, 0, ativa, Math.max(1, lista.length));
    if (lista.length && alvo !== ativa) { lista[alvo].click(); return; }
    const pilares = [...document.querySelectorAll('nav button[data-pilar][data-grupo]')];
    const i = pilares.findIndex((b) => b.dataset.pilar === obterEstadoHud().pilar);
    const vizinho = pilares[i + direcao];
    if (!vizinho) return;
    ultimaPendente = direcao < 0;
    vizinho.click();
  });
  // Painel (Finanças etc.) também desce/sobe pelo cabeçalho; fechar
  // arrastando é o mesmo Fechar de sempre.
  const painel = $('painel');
  const cabecaPainel = painel?.querySelector('header');
  if (painel && cabecaPainel) {
    cabecaPainel.classList.add('sheet-cabeca-painel');
    cabecaPainel.tabIndex = 0;
    cabecaPainel.setAttribute('aria-label', 'Arraste para subir ou descer o painel');
    cabecaPainel.setAttribute('aria-expanded', 'true');
    ligarSwipe(painel, cabecaPainel, () => $('fechar')?.click());
  }
  const sat = $('satisfacao');
  const barra = $('barra-satisfacao');
  if (sat && barra) {
    const pintar = () => {
      const n = parseInt(sat.textContent, 10);
      barra.style.width = Number.isFinite(n) ? `${Math.max(0, Math.min(100, n))}%` : '0';
      barra.style.background = n >= 70 ? '#2e9e5b' : n >= 45 ? '#e8a13a' : '#d93a2b';
    };
    new MutationObserver(pintar).observe(sat, { childList: true, characterData: true, subtree: true });
    pintar();
  }
}
