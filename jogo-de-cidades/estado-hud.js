// Estado único da HUD com pub/sub leve.
const estado = {
  pilar: null,
  subAba: null,
  painel: null,
  camada: null,
  follow: false,
  contaGotas: false,
  sandbox: false,
  semHud: false,
};

const ouvintes = new Set();

export function obterEstadoHud() {
  return { ...estado };
}

export function definirEstadoHud(parcial) {
  let mudou = false;
  for (const [k, v] of Object.entries(parcial)) {
    if (k in estado && estado[k] !== v) {
      estado[k] = v;
      mudou = true;
    }
  }
  if (!mudou) return;
  const copia = { ...estado };
  for (const fn of ouvintes) fn(copia);
}

export function assinarEstadoHud(fn) {
  ouvintes.add(fn);
  fn({ ...estado });
  return () => ouvintes.delete(fn);
}
