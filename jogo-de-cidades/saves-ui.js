// Dialog global of Slots (1–4), Modo Sandbox and Seletor of Bioma.
import { deleteSlot, loadSlot, setSandbox, listSlots, sandboxMode, saveSlot } from './saves.js?v=bc70ec9';

const $ = (id) => document.getElementById(id);

export const BIOMES = [
  { id: 'plain', label: 'Planície' },
  { id: 'river', label: 'Vale do rio' },
  { id: 'coast', label: 'Costa' },
];

/** Dialog of gerenciamento of 4 slots local, Modo Sandbox and Seletor of Bioma. */
export function openCitiesDialog({ savedCurrent, goalCurrent, send, onSandboxChange }) {
  const d = $('dialog');
  const title = $('dialog-title');
  const text = $('dialog-text');
  const buttons = $('dialog-buttons');

  const draw = () => {
    title.textContent = 'Cidades salvas e Sandbox';
    text.textContent = '';
    const list = document.createElement('div');
    list.className = 'slots-list';
    for (const s of listSlots()) {
      const item = document.createElement('div');
      item.className = 'slot-item';
      const info = document.createElement('div');
      const detail = s.name ? `${s.population} mor. · Mês ${s.month}` : 'Vazio';
      info.innerHTML = `<strong>Slot ${s.slot}${s.name ? `: ${s.name}` : ''}</strong><small>${detail}</small>`;
      const actions = document.createElement('div');
      actions.className = 'slot-actions';
      const btnSave = document.createElement('button');
      btnSave.textContent = 'Salvar';
      btnSave.onclick = () => {
        const current = savedCurrent();
        if (current != null) saveSlot(s.slot, current, goalCurrent());
        draw();
      };
      actions.appendChild(btnSave);
      if (s.name) {
        const btnLoad = document.createElement('button');
        btnLoad.textContent = 'Abrir';
        btnLoad.onclick = () => {
          const t = loadSlot(s.slot);
          d.close();
          if (t != null) send({ kind: 'open', text: t });
        };
        const btnDelete = document.createElement('button');
        btnDelete.textContent = 'Apagar';
        btnDelete.onclick = () => {
          deleteSlot(s.slot);
          draw();
        };
        actions.append(btnLoad, btnDelete);
      }
      item.append(info, actions);
      list.appendChild(item);
    }
    text.appendChild(list);

    const sandboxBtn = document.createElement('button');
    const active = sandboxMode();
    sandboxBtn.textContent = `Modo Sandbox: ${active ? 'Ligado' : 'Desligado'}`;
    sandboxBtn.setAttribute('aria-pressed', String(active));
    sandboxBtn.onclick = () => {
      const next = setSandbox(!sandboxMode());
      onSandboxChange(next);
      draw();
    };
    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Fechar';
    closeBtn.className = 'main';
    closeBtn.onclick = () => d.close();
    buttons.replaceChildren(sandboxBtn, closeBtn);
  };

  draw();
  if (!d.open) d.showModal();
}
