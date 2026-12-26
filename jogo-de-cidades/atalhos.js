// Atalhos de teclado e diálogo de 4 slots de save + Modo Sandbox.
import { apagarSlot, carregarSlot, definirSandbox, listarSlots, modoSandbox, salvarSlot } from './saves.js?v=8285fdc';

const $ = (id) => document.getElementById(id);

/** Registra os atalhos de teclado do jogo (Espaço, Escape, Ctrl/Cmd+Z, 1-5, B, R, H, N, M). */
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
    if (k === 'h') return void document.body.classList.toggle('sem-hud');
    if (k === 'n') return void alternarNoite();
    if (k === 'm') return void alternarSom();
    if (k === 'r') return void document.querySelector('nav button[data-grupo="ruas"]')?.click();
    if (k === 'b') return void document.querySelector('nav button[data-ferramenta="Demolir"]')?.click();
    if (k >= '1' && k <= '5') {
      const btn = document.querySelectorAll('nav button')[Number(k) - 1];
      if (btn) btn.click();
    }
  });
}

/** Diálogo de gerenciamento dos 4 slots locais e alternador de Modo Sandbox. */
export function abrirDialogoCidades({ salvoAtual, metaAtual, mandar, aoMudarSandbox }) {
  const d = $('dialogo');
  const titulo = $('dialogo-titulo');
  const texto = $('dialogo-texto');
  const botoes = $('dialogo-botoes');

  const desenhar = () => {
    titulo.textContent = 'Cidades salvas e Sandbox';
    texto.textContent = '';
    const lista = document.createElement('div');
    lista.className = 'slots-lista';
    for (const s of listarSlots()) {
      const item = document.createElement('div');
      item.className = 'slot-item';
      const info = document.createElement('div');
      const detalhe = s.nome ? `${s.populacao} mor. · Mês ${s.mes}` : 'Vazio';
      info.innerHTML = `<strong>Slot ${s.slot}${s.nome ? `: ${s.nome}` : ''}</strong><small>${detalhe}</small>`;
      const acoes = document.createElement('div');
      acoes.className = 'slot-acoes';
      const btnSalvar = document.createElement('button');
      btnSalvar.textContent = 'Salvar';
      btnSalvar.onclick = () => {
        const atual = salvoAtual();
        if (atual != null) salvarSlot(s.slot, atual, metaAtual());
        desenhar();
      };
      acoes.appendChild(btnSalvar);
      if (s.nome) {
        const btnCarregar = document.createElement('button');
        btnCarregar.textContent = 'Abrir';
        btnCarregar.onclick = () => {
          const t = carregarSlot(s.slot);
          d.close();
          if (t != null) mandar({ tipo: 'abrir', texto: t });
        };
        const btnApagar = document.createElement('button');
        btnApagar.textContent = 'Apagar';
        btnApagar.onclick = () => {
          apagarSlot(s.slot);
          desenhar();
        };
        acoes.append(btnCarregar, btnApagar);
      }
      item.append(info, acoes);
      lista.appendChild(item);
    }
    texto.appendChild(lista);

    const sandboxBtn = document.createElement('button');
    const ativo = modoSandbox();
    sandboxBtn.textContent = `Modo Sandbox: ${ativo ? 'Ligado' : 'Desligado'}`;
    sandboxBtn.setAttribute('aria-pressed', String(ativo));
    sandboxBtn.onclick = () => {
      const novo = definirSandbox(!modoSandbox());
      aoMudarSandbox(novo);
      desenhar();
    };
    const fecharBtn = document.createElement('button');
    fecharBtn.textContent = 'Fechar';
    fecharBtn.className = 'principal';
    fecharBtn.onclick = () => d.close();
    botoes.replaceChildren(sandboxBtn, fecharBtn);
  };

  desenhar();
  if (!d.open) d.showModal();
}
