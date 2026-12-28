// Carrega o wasm e swap JSON with ele pelo buffer. São two instâncias: a of página só tem o renderer of
// drawing; a city stays in of worker (worker.js), for o day não travar a screen.
export async function loadBridge() {
  const response = await fetch(new URL('game.wasm?v=2dd1fc5', import.meta.url));
  if (!response.ok) throw new Error(`game.wasm: ${response.status}`);
  const { module, instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  return { bridge: bridgeOf(instance), call: createClient(module) };
}

/** `call(mensagem)` devolve a Promise of response of worker; `body[data-occupied]` enquanto há request open. */
function createClient(module) {
  const worker = new Worker(new URL('worker.js?v=2dd1fc5', import.meta.url), { type: 'module' });
  const open = new Map();
  let last = 0;
  let failure;
  const mark = () => document.body.toggleAttribute('data-occupied', open.size > 0);
  worker.onmessage = ({ data: { id, response, error } }) => {
    const request = open.get(id);
    if (!request) return;
    open.delete(id);
    mark();
    if (error) request.reject(new Error(error));
    else request.resolve(response);
  };
  worker.onerror = (event) => {
    failure = new Error(event.message || 'o worker não carregou');
    for (const request of open.values()) request.reject(failure);
    open.clear();
    mark();
  };
  worker.postMessage({ module });
  return (message) =>
    new Promise((resolve, reject) => {
      if (failure) return reject(failure);
      open.set(++last, { resolve, reject });
      mark();
      worker.postMessage({ ...message, id: last });
    });
}

const ENCODER = new TextEncoder();
const DECODER = new TextDecoder();

export function bridgeOf(instance) {
  const x = instance.exports;
  // Sempre one visão new: a memória can grow a each chamada.
  const bytes = (start, size) => new Uint8Array(x.memory.buffer, start, size);

  return {
    grid() {
      const size = x.grid();
      return bytes(x.output() >>> 0, size).slice();
    },
    /** Entrega to renderer a grid of city (7 bytes per célula); ele a guarda for a próxima mensagem `map`. */
    gridOfRenderer(grid) {
      const at = x.input(grid.length) >>> 0;
      if (!at) return;
      bytes(at, grid.length).set(grid);
      x.grid_of_renderer();
    },
    /** A mensagem `cars` of city, ready, in bytes. */
    flow() {
      const size = x.flow() >>> 0;
      return bytes(x.output() >>> 0, size).slice();
    },
    /** Passa o flow of city to renderer without read o JSON aqui; devolve o text of error, ou nulo. */
    cars(message) {
      const size = message.length;
      const at = x.input(size) >>> 0;
      if (!at) return 'mensagem grande demais';
      bytes(at, size).set(message);
      const error = x.cena() >>> 0;
      return error ? DECODER.decode(bytes(x.output() >>> 0, error)) : null;
    },
    /** Uma ação of página (`{action, environment}`): a response of Rust, já lida (o worker calls). */
    act(message) {
      const text = ENCODER.encode(JSON.stringify(message));
      const at = x.input(text.length) >>> 0;
      if (!at) return { error: 'arquivo grande demais' };
      bytes(at, text.length).set(text);
      const size = x.act() >>> 0;
      return JSON.parse(DECODER.decode(bytes(x.output() >>> 0, size)));
    },
    /** A street whole of (row, column) in grid dada, ou nulo outside of street. Quem calls é a página, that tem a grid. */
    streetWhole(grid, row, column) {
      const at = x.input(grid.length) >>> 0;
      if (!at) return null;
      bytes(at, grid.length).set(grid);
      const size = x.street_whole(row, column) >>> 0;
      return size ? JSON.parse(DECODER.decode(bytes(x.output() >>> 0, size))) : null;
    },
    /** A shape of gesture of tool ('row', 'rectangle', 'building'), ou nulo if o tap não mark área. */
    shape(tool) {
      const text = ENCODER.encode(tool ?? '');
      const at = x.input(text.length) >>> 0;
      if (!at) return null;
      bytes(at, text.length).set(text);
      const size = x.shape() >>> 0;
      return size ? DECODER.decode(bytes(x.output() >>> 0, size)) : null;
    },
    /** Mensagem of renderer; devolve o text of error, ou nulo. */
    scene(message) {
      const text = ENCODER.encode(JSON.stringify(message));
      const at = x.input(text.length) >>> 0;
      if (!at) return 'mensagem grande demais';
      bytes(at, text.length).set(text);
      const size = x.cena() >>> 0;
      return size ? DECODER.decode(bytes(x.output() >>> 0, size)) : null;
    },
    /** Bits: 1 if a list fixa mudou, 2 if há animação. */
    frame(view, width, height, dpr, now, withoutMovement) {
      return x.frame(view.x, view.y, view.z, width, height, dpr, now, withoutMovement ? 1 : 0) >>> 0;
    },
    /** Os `data-*` of that está desenhado, for o test of screen. */
    drawn() {
      const size = x.desenhado() >>> 0;
      return JSON.parse(DECODER.decode(bytes(x.output() >>> 0, size)));
    },
    /** As peças of list (0 fixa, 1 alive) in bytes: 56 per peça. */
    list(which) {
      return bytes(x.items(which) >>> 0, x.count(which) * 56);
    },
    /** Se a célula `i` (row * LADO + column) tem semáforo now; always falso without o renderer with cars. */
    traffic_light(i) {
      return x.traffic_light(i) === 1;
    },
  };
}
