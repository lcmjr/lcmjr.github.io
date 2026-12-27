// Diálogo global de Slots (1–4), Modo Sandbox e Seletor de Bioma.
import { apagarSlot, carregarSlot, definirSandbox, listarSlots, modoSandbox, salvarSlot } from './saves.js?v=021b022';

const $ = (id) => document.getElementById(id);

export const BIOMAS = [
  { id: 'planicie', rotulo: 'Planície' },
  { id: 'rio', rotulo: 'Vale do Rio' },
  { id: 'costa', rotulo: 'Costa' },
];

/** Diálogo de gerenciamento dos 4 slots locais, Modo Sandbox e Seletor de Bioma. */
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
