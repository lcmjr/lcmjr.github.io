// Gerenciador of 4 slots of save local + modo Sandbox (zero dependencies externas).

const PREFIX = 'game-cities-slot-';
const KEY_SANDBOX = 'game-cities-sandbox';

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function listSlots() {
  return [1, 2, 3, 4].map((slot) => {
    const item = readJson(`${PREFIX}${slot}`);
    return item
      ? { slot, name: item.name || `Cidade ${slot}`, population: item.population || 0, month: item.month || 1, updatedAt: item.updatedAt || item.atualizado || 0 }
      : { slot, name: null, population: 0, month: 0, updatedAt: 0 };
  });
}

export function saveSlot(slot, text, goal = {}) {
  if (slot < 1 || slot > 4) return false;
  try {
    const payload = {
      text,
      name: goal.name || `Cidade ${slot}`,
      population: Number(goal.population) || 0,
      month: Number(goal.month) || 1,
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
