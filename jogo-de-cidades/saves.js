// City slots (1-4) absorb the autosave: opening reads the current
// slot and every autosave writes to it. The legacy autosave key
// (`game-of-cities`) becomes a one-time read migration, without
// losing the city in it or overwriting a manual slot city.
import { template } from './locale.js?v=6e12300';

const PREFIX = 'game-cities-slot-';
const KEY_CURRENT = 'game-cities-current-slot';
const KEY_LEGACY = 'game-of-cities';
const KEY_SANDBOX = 'game-cities-sandbox';

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readText(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // sem armazenamento
  }
}

export function currentSlot() {
  const slot = Number(readText(KEY_CURRENT));
  return slot >= 1 && slot <= 4 ? slot : 1;
}

export function setCurrentSlot(slot) {
  if (slot < 1 || slot > 4) return false;
  try {
    localStorage.setItem(KEY_CURRENT, String(slot));
    return true;
  } catch {
    return false;
  }
}

export function listSlots() {
  const current = currentSlot();
  return [1, 2, 3, 4].map((slot) => {
    const item = readJson(`${PREFIX}${slot}`);
    return item
      ? { slot, current: slot === current, name: item.name || template('shell.city.default_name', { slot }), population: item.population || 0, month: item.month || 1, updatedAt: item.updatedAt || item.atualizado || 0 }
      : { slot, current: slot === current, name: null, population: 0, month: 0, updatedAt: 0 };
  });
}

export function saveSlot(slot, text, goal = {}) {
  if (slot < 1 || slot > 4 || text == null) return false;
  try {
    const existing = readJson(`${PREFIX}${slot}`);
    const payload = {
      text,
      name: goal.name || existing?.name || template('shell.city.default_name', { slot }),
      population: goal.population != null ? Number(goal.population) || 0 : existing?.population || 0,
      month: goal.month != null ? Number(goal.month) || 1 : existing?.month || 1,
      updatedAt: Date.now(),
    };
    localStorage.setItem(`${PREFIX}${slot}`, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadSlot(slot) {
  if (slot < 1 || slot > 4) return null;
  return readJson(`${PREFIX}${slot}`)?.text ?? null;
}

export function deleteSlot(slot) {
  if (slot < 1 || slot > 4) return false;
  try {
    localStorage.removeItem(`${PREFIX}${slot}`);
    return true;
  } catch {
    return false;
  }
}

// Migração da chave antiga: a cidade do autosave antigo entra num slot
// sem apagar nenhuma cidade manual — o slot que já guarda o mesmo
// texto (o antigo espelho do slot 1), ou o primeiro slot vazio. Se os
// quatro slots guardam cidades diferentes dela, a chave antiga fica
// intacta e continua sendo a fonte de abertura até o jogador abrir
// ou salvar um slot (aí ela sai, ver `forgetLegacy`).
export function migrateLegacySave() {
  const legacy = readText(KEY_LEGACY);
  if (legacy == null) return loadSlot(currentSlot());
  for (const slot of [1, 2, 3, 4]) {
    if (loadSlot(slot) === legacy) {
      setCurrentSlot(slot);
      remove(KEY_LEGACY);
      return legacy;
    }
  }
  const empty = [1, 2, 3, 4].find((slot) => loadSlot(slot) == null);
  if (empty != null && saveSlot(empty, legacy)) {
    setCurrentSlot(empty);
    remove(KEY_LEGACY);
    return legacy;
  }
  return legacy;
}

// O jogador assumiu um slot (abrir/salvar manual): a cidade antiga
// migrável já foi aberta ou substituída por escolha dele.
export function forgetLegacySave() {
  remove(KEY_LEGACY);
}

// Abertura do jogo: cidade do slot atual (migrando a chave antiga).
export function openCurrentSave() {
  return migrateLegacySave();
}

// Autosave: grava no slot atual, nunca por cima de outro slot. Se a
// migração ficou pendente (quatro slots cheios com outras cidades),
// mantém a chave antiga como fonte até o jogador escolher um slot.
export function autosaveCurrent(text, goal = {}) {
  if (text == null) return false;
  if (readText(KEY_LEGACY) != null) migrateLegacySave();
  if (readText(KEY_LEGACY) != null) {
    try {
      localStorage.setItem(KEY_LEGACY, text);
      return true;
    } catch {
      return false;
    }
  }
  return saveSlot(currentSlot(), text, goal);
}

export function sandboxMode() {
  try {
    return localStorage.getItem(KEY_SANDBOX) === '1';
  } catch {
    return false;
  }
}

export function setSandbox(active) {
  try {
    localStorage.setItem(KEY_SANDBOX, active ? '1' : '0');
  } catch {
    // without armazenamento
  }
  return !!active;
}
