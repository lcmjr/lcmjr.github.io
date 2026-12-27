// O que escreve no DOM a partir da resposta do Rust: elementos, botões marcados, mapas, velocidade e diálogos.
// Só mexe no que muda (texto, html e atributos), para não perder foco nem toque.

const $ = (id) => document.getElementById(id);

/** Quando o dedo está no painel, o corpo não é reescrito: o toque trocaria o botão e perderia o clique. */
let dedoNoPainel = null; // pointerId

/** Só reescreve quando muda, para não perder foco nem toque a cada dia. */
export function escrever(elemento, html) {
  if (elemento.dataset.html === html) return;
  elemento.dataset.html = html;
  elemento.innerHTML = html;
}

// A classe da barra vai no `span` que a contém; a de demanda-alta, no pai direto.
const paiDaBarra = (el) => (el.id === 'demanda-alta' ? el.parentElement : el.closest('span'));
const escapar = (s) => s.replace(/["\\]/g, '\\$&');
const ATRIBUTOS_FOCO = ['acao', 'ferramenta', 'ramo', 'politica', 'bairro'];

function seletorDeFoco(el, ativo) {
  if (!ativo || !el.contains(ativo)) return null;
  if (ativo.ariaLabel) return `[aria-label="${escapar(ativo.ariaLabel)}"]`;
  const partes = ATRIBUTOS_FOCO.filter((k) => ativo.dataset?.[k] !== undefined).map(
    (k) => `[data-${k}="${escapar(ativo.dataset[k])}"]`,
  );
  return partes.length ? partes.join('') : null;
}

/** Um `Elemento` do Rust: só os campos presentes são escritos. */
function aplicar(item) {
  const el = $(item.id);
  if (item.texto != null && el.textContent !== item.texto) el.textContent = item.texto;
  if (item.html != null) {
    if (item.id === 'painel-corpo') {
      // Reescrever o painel leva o foco junto: volta ao botão equivalente.
      const seletor = seletorDeFoco(el, document.activeElement);
      if (dedoNoPainel === null) escrever(el, item.html);
      if (seletor) el.querySelector(seletor)?.focus({ preventScroll: true });
    } else escrever(el, item.html);
  }
  if (item.oculto != null) el.hidden = item.oculto;
  if (item.desligado != null) el.disabled = item.desligado;
  for (const [classe, ligada] of item.classes ?? []) el.classList.toggle(classe, ligada);
  for (const [classe, ligada] of item.no_pai ?? []) paiDaBarra(el)?.classList.toggle(classe, ligada);
  if (item.altura != null) el.style.height = item.altura;
  for (const [nome, valor] of item.atributos ?? []) el.setAttribute(nome, valor);
}

/** Os botões marcados (`aria-pressed`), os mapas e a velocidade, como a resposta os manda. */
function marcarBotoes(b) {
  for (const botao of document.querySelectorAll('[data-ferramenta], [data-grupo]')) {
    const { ferramenta: f, grupo: g } = botao.dataset;
    if (f !== undefined) {
      // Dentro de #cartoes só vale a ferramenta escolhida; fora, as que a resposta marca.
      const marcado = f === b.ferramenta || (!botao.closest('#cartoes') && b.ferramentas.includes(f));
      botao.setAttribute('aria-pressed', marcado);
    } else botao.setAttribute('aria-pressed', b.grupos.includes(g));
  }
  for (const botao of document.querySelectorAll('[data-mapa]')) {
    const m = b.mapas.find((x) => x.nome === botao.dataset.mapa);
    if (!m) continue;
    botao.dataset.rotulo ??= botao.textContent;
    botao.hidden = m.oculto;
    botao.disabled = m.faltam != null;
    escrever(botao, botao.disabled ? `${botao.dataset.rotulo}<small>${m.faltam}</small>` : m.problema ? `${botao.dataset.rotulo}<i class="ponto-problema" aria-label="com problema"></i>` : botao.dataset.rotulo);
    botao.setAttribute('aria-pressed', String((botao.dataset.mapa || null) === (b.mapa ?? null)));
  }
  marcarVelocidade(b.velocidade);
}

/** `aria-pressed` dos botões de velocidade. */
export function marcarVelocidade(nova) {
  for (const botao of document.querySelectorAll('[data-velocidade]')) {
    botao.setAttribute('aria-pressed', Number(botao.dataset.velocidade) === nova);
  }
}

/**
 * Escreve um desenho inteiro: o mapa (atualizar, marcar, bairros, carros, animar), os elementos, os botões e,
 * por último, a cobertura (sobrepor). `d` é { r, grade, fluxo }: a resposta lida, e a grade e o fluxo em bytes.
 */
export function escreverTela({ r, grade, fluxo, gradeNova = true, fluxoNovo = true }, mapa) {
  const m = r.mapa;
  mapa.atualizar({ ...m.atualizar, ...(gradeNova && grade ? { grade } : {}) });
  mapa.marcar(m.marcar && { area: semSentido(m.marcar.area), ruim: m.marcar.ruim });
  mapa.bairros(m.bairros);
  if (fluxoNovo && fluxo) mapa.carros(fluxo);
  mapa.animar(m.animar.hora, m.animar.trajetos, r.botoes.velocidade ? 1000 / r.botoes.velocidade : 0);
  // Os botões marcados saem depois das opções e antes do painel, como em jogo.js: um botão que o painel traz
  // só fica marcado no desenho seguinte.
  let marcados = false;
  for (const item of r.elementos) {
    if (!marcados && item.id === 'botao-mapas') {
      marcarBotoes(r.botoes);
      marcados = true;
    }
    aplicar(item);
  }
  if (!marcados) marcarBotoes(r.botoes);
  mapa.sobrepor(m.sobrepor && 'area' in m.sobrepor ? { ...m.sobrepor, area: semSentido(m.sobrepor.area) } : m.sobrepor);
}

/** A área como o Rust a manda, sem o `sentido` nulo que só o arrasto usa (o mapa não o lê). */
const semSentido = (a) => (a && a.sentido === null ? { l0: a.l0, c0: a.c0, l1: a.l1, c1: a.c1 } : a);

/** Esconde a lista de mapas (`FecharMapas` e os cliques fora dela). */
export function abrirMenu(aberto) {
  $('lista-mapas').hidden = !aberto;
  $('botao-mapas').setAttribute('aria-expanded', aberto);
}

/**
 * Diálogo de `dialogo`: os botões são `[rotulo, acao, manter]`; quem não mantém fecha o diálogo antes da ação.
 */
export function dialogo(titulo, texto, botoes) {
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

/** O toque no painel segura a reescrita até o dedo sair (o fim do toque libera com um adiamento). */
export function ligarPainel() {
  $('painel').addEventListener('pointerdown', (evento) => (dedoNoPainel = evento.pointerId));
  const soltar = ({ pointerId }) => {
    if (pointerId === dedoNoPainel) dedoNoPainel = null;
  };
  for (const fim of ['pointerup', 'pointercancel']) {
    addEventListener(fim, (evento) => setTimeout(() => soltar(evento)));
  }
  $('dialogo').addEventListener('cancel', (evento) => evento.preventDefault());
}

/** Libera o toque no painel quando o clique dele já passou (usado pelo clique do documento). */
export const soltarPainel = ({ pointerId }) => {
  if (pointerId === dedoNoPainel) dedoNoPainel = null;
};
