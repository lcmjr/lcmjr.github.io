// Gerenciador de 4 slots de save local + modo Sandbox (zero dependências externas).

const PREFIXO = 'jogo-cidades-slot-';
const CHAVE_SANDBOX = 'jogo-cidades-sandbox';

function lerJson(chave) {
  try {
    const raw = localStorage.getItem(chave);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function listarSlots() {
  return [1, 2, 3, 4].map((slot) => {
    const item = lerJson(`${PREFIXO}${slot}`);
    return item
      ? { slot, nome: item.nome || `Cidade ${slot}`, populacao: item.populacao || 0, mes: item.mes || 1, atualizado: item.atualizado || 0 }
      : { slot, nome: null, populacao: 0, mes: 0, atualizado: 0 };
  });
}

export function salvarSlot(slot, texto, meta = {}) {
  if (slot < 1 || slot > 4) return false;
  try {
    const payload = {
      texto,
      nome: meta.nome || `Cidade ${slot}`,
      populacao: Number(meta.populacao) || 0,
      mes: Number(meta.mes) || 1,
      atualizado: Date.now(),
    };
    localStorage.setItem(`${PREFIXO}${slot}`, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function carregarSlot(slot) {
  if (slot < 1 || slot > 4) return null;
  return lerJson(`${PREFIXO}${slot}`)?.texto ?? null;
}

export function apagarSlot(slot) {
  if (slot < 1 || slot > 4) return false;
  try {
    localStorage.removeItem(`${PREFIXO}${slot}`);
    return true;
  } catch {
    return false;
  }
}

export function modoSandbox() {
  try {
    return localStorage.getItem(CHAVE_SANDBOX) === '1';
  } catch {
    return false;
  }
}

export function definirSandbox(ativo) {
  try {
    localStorage.setItem(CHAVE_SANDBOX, ativo ? '1' : '0');
  } catch {
    // sem armazenamento
  }
  return !!ativo;
}
