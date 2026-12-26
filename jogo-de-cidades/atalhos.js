// Atalhos de teclado da HUD consumindo catalogo.js e estado-hud.js.
import { ATALHOS, PILARES } from './catalogo.js?v=cfa8d96';
import { definirEstadoHud, obterEstadoHud } from './estado-hud.js?v=cfa8d96';

const $ = (id) => document.getElementById(id);

/** Registra os atalhos de teclado do jogo (Espaço, Escape, Ctrl/Cmd+Z, 1-6, B, R, H, N, M). */
export function ligarAtalhos({ aberto, ferramentaAtual, limparFerramenta, mandar, abrirMenu, alternarNoite, alternarSom }) {
  for (const tipo of ['keydown', 'keyup']) {
    document.addEventListener(tipo, (evento) => {
      if (evento.code !== 'Space' || !aberto() || $('dialogo').open) return;
      if (evento.target.matches('button:focus-visible')) return;
      evento.preventDefault();
      if (tipo !== 'keydown' || evento.repeat) return;
      mandar({ tipo: 'espaco' });
    });
  }

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !aberto() || $('dialogo').open) return;
    evento.preventDefault();
    if (!$('lista-mapas').hidden) {
      const noMenu = $('lista-mapas').contains(document.activeElement);
      abrirMenu(false);
      if (noMenu) $('botao-mapas').focus({ preventScroll: true });
    } else if (!$('previa').hidden) {
      mandar({ tipo: 'cancelar' });
    } else if (!$('painel').hidden) {
      mandar({ tipo: 'fechar' });
    } else if (ferramentaAtual()) {
      const atual = ferramentaAtual();
      limparFerramenta();
      mandar({ tipo: 'botao', dados: { ferramenta: atual } });
    }
  });

  document.addEventListener('keydown', (evento) => {
    if (!aberto() || $('dialogo').open || evento.repeat || evento.altKey) return;
    if (evento.target.matches('input, textarea, select') || evento.target.isContentEditable) return;
    const k = evento.key.toLowerCase();
    if ((evento.ctrlKey || evento.metaKey) && !evento.shiftKey && k === 'z') {
      evento.preventDefault();
      mandar({ tipo: 'desfazer' });
      return;
    }
    if (evento.ctrlKey || evento.metaKey) return;
    if (k === ATALHOS.semHud) {
      const semHud = document.body.classList.toggle('sem-hud');
      definirEstadoHud({ semHud });
      return;
    }
    if (k === ATALHOS.noite) return void alternarNoite();
    if (k === ATALHOS.mudo) return void alternarSom();
    if (k === ATALHOS.ruas) return void document.querySelector('nav button[data-grupo="ruas"]')?.click();
    if (k === ATALHOS.demolir) return void document.querySelector('nav button[data-ferramenta="Demolir"]')?.click();
    const idx = ATALHOS.pilares.indexOf(k);
    if (idx !== -1) {
      const pilar = PILARES[idx];
      if (pilar) definirEstadoHud({ pilar: obterEstadoHud().pilar === pilar.id ? null : pilar.id });
      const btn = document.querySelectorAll('nav button')[idx];
      if (btn) btn.click();
    }
  });
}
