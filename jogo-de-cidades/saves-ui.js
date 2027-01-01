// Dialog global of Slots (1–4) and Modo Sandbox.
import { deleteSlot, loadSlot, setSandbox, listSlots, sandboxMode, saveSlot, setCurrentSlot, forgetLegacySave } from './saves.js?v=e738c89';
import { text, template } from './locale.js?v=e738c89';

const $ = (id) => document.getElementById(id);

/** Dialog of gerenciamento of 4 slots local and Modo Sandbox. */
/** @param {{ savedCurrent: () => string | null, goalCurrent: () => { population: number, month: number }, send: (action: import('../protocol.d.ts').Action) => unknown, onSandboxChange: (sandbox: boolean) => void }} options */
export function openCitiesDialog({ savedCurrent, goalCurrent, send, onSandboxChange }) {
  const d = /** @type {HTMLDialogElement} */ ($('dialog'));
  const title = $('dialog-title');
  const textEl = $('dialog-text');
  const buttons = $('dialog-buttons');

  const draw = () => {
    title.textContent = text('shell.cities.title');
    textEl.textContent = '';
    const list = document.createElement('div');
    list.className = 'slots-list';
    for (const s of listSlots()) {
      const item = document.createElement('div');
      item.className = 'slot-item';
      const info = document.createElement('div');
      const detail = s.name ? template('shell.cities.detail', { population: s.population, month: s.month }) : text('shell.cities.empty');
      const slotName = s.name ? template('shell.cities.slot_named', { slot: s.slot, name: s.name }) : template('shell.cities.slot', { slot: s.slot });
      info.innerHTML = `<strong>${slotName}${s.current ? ` ${text('shell.cities.current')}` : ''}</strong><small>${detail}</small>`;
      const actions = document.createElement('div');
      actions.className = 'slot-actions';
      const btnSave = document.createElement('button');
      btnSave.textContent = text('shell.cities.save');
      btnSave.onclick = () => {
        const current = savedCurrent();
        if (current != null && saveSlot(s.slot, current, goalCurrent())) {
          setCurrentSlot(s.slot);
          forgetLegacySave();
        }
        draw();
      };
      actions.appendChild(btnSave);
      if (s.name) {
        const btnLoad = document.createElement('button');
        btnLoad.textContent = text('shell.cities.open');
        btnLoad.onclick = () => {
          const t = loadSlot(s.slot);
          d.close();
          if (t != null) {
            setCurrentSlot(s.slot);
            forgetLegacySave();
            send({ kind: 'open', text: t });
          }
        };
        const btnDelete = document.createElement('button');
        btnDelete.textContent = text('shell.cities.delete');
        btnDelete.onclick = () => {
          deleteSlot(s.slot);
          draw();
        };
        actions.append(btnLoad, btnDelete);
      }
      item.append(info, actions);
      list.appendChild(item);
    }
    textEl.appendChild(list);

    const sandboxBtn = document.createElement('button');
    const active = sandboxMode();
    sandboxBtn.textContent = active ? text('shell.cities.sandbox_on') : text('shell.cities.sandbox_off');
    sandboxBtn.setAttribute('aria-pressed', String(active));
    sandboxBtn.onclick = () => {
      const next = setSandbox(!sandboxMode());
      onSandboxChange(next);
      draw();
    };
    // Sandbox notice text comes from the locale (shell reads locale).
    const sandboxNotice = document.createElement('small');
    sandboxNotice.textContent = text('ui.text.saves.sandbox_next_city');
    textEl.appendChild(sandboxNotice);
    const closeBtn = document.createElement('button');
    closeBtn.textContent = text('shell.close');
    closeBtn.className = 'main';
    closeBtn.onclick = () => d.close();
    buttons.replaceChildren(sandboxBtn, closeBtn);
  };

  draw();
  if (!d.open) d.showModal();
}
