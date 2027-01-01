import { text } from './locale.js?v=0f4338e';

// Loads the wasm and swap JSON with it by the buffer. Are two instances: the of page only has the renderer of
// drawing; the city stays in of worker (worker.js), for the day not lock the screen.
export async function loadBridge() {
  const response = await fetch(new URL('game.wasm?v=0f4338e', import.meta.url));
  if (!response.ok) throw new Error(`game.wasm: ${response.status}`);
  const { module, instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  return { bridge: bridgeOf(instance), call: createClient(module) };
}

/** `call(mensagem)` returns the Promise of response of worker; `body[data-occupied]` while there is request open. */
function createClient(module) {
  const worker = new Worker(new URL('worker.js?v=0f4338e', import.meta.url), { type: 'module' });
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
    failure = new Error(event.message || text('shell.error.worker'));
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
  // Always one view new: the memory can grow the each chamada.
  const bytes = (start, size) => new Uint8Array(x.memory.buffer, start, size);

  return {
    grid() {
      const size = x.grid();
      return bytes(x.output() >>> 0, size).slice();
    },
    /** Entrega to renderer the grid of city (7 bytes per cell); it the stores for the next message `map`. */
    gridOfRenderer(grid) {
      const at = x.input(grid.length) >>> 0;
      if (!at) return;
      bytes(at, grid.length).set(grid);
      x.grid_of_renderer();
    },
    /** The message `cars` of city, ready, in bytes. */
    flow() {
      const size = x.flow() >>> 0;
      return bytes(x.output() >>> 0, size).slice();
    },
    /** Passes the flow of city to renderer without read the JSON here; returns the text of error, or nulo. */
    cars(message) {
      const size = message.length;
      const at = x.input(size) >>> 0;
      if (!at) return text('shell.error.message_too_large');
      bytes(at, size).set(message);
      const error = x.cena() >>> 0;
      return error ? DECODER.decode(bytes(x.output() >>> 0, error)) : null;
    },
    /** A action of page (`{action, environment}`): the response of Rust, already lida (the worker calls). */
    act(message) {
      const encoded = ENCODER.encode(JSON.stringify(message));
      const at = x.input(encoded.length) >>> 0;
      if (!at) return { error: text('shell.error.file_too_large') };
      bytes(at, encoded.length).set(encoded);
      const size = x.act() >>> 0;
      return JSON.parse(DECODER.decode(bytes(x.output() >>> 0, size)));
    },
    /** The street whole of (row, column) in grid dada, or nulo outside of street. Who calls is the page, that has the grid. */
    streetWhole(grid, row, column) {
      const at = x.input(grid.length) >>> 0;
      if (!at) return null;
      bytes(at, grid.length).set(grid);
      const size = x.street_whole(row, column) >>> 0;
      return size ? JSON.parse(DECODER.decode(bytes(x.output() >>> 0, size))) : null;
    },
    /** The shape of gesture of tool ('row', 'rectangle', 'building'), or nulo if the tap not mark area. */
    shape(tool) {
      const encoded = ENCODER.encode(tool ?? '');
      const at = x.input(encoded.length) >>> 0;
      if (!at) return null;
      bytes(at, encoded.length).set(encoded);
      const size = x.shape() >>> 0;
      return size ? DECODER.decode(bytes(x.output() >>> 0, size)) : null;
    },
    /** Message of renderer; returns the text of error, or nulo. */
    scene(message) {
      const encoded = ENCODER.encode(JSON.stringify(message));
      const at = x.input(encoded.length) >>> 0;
      if (!at) return text('shell.error.message_too_large');
      bytes(at, encoded.length).set(encoded);
      const size = x.cena() >>> 0;
      return size ? DECODER.decode(bytes(x.output() >>> 0, size)) : null;
    },
    /** Bits: 1 if the list fixa changed, 2 if there is animation. */
    frame(view, width, height, dpr, now, withoutMovement) {
      return x.frame(view.x, view.y, view.z, width, height, dpr, now, withoutMovement ? 1 : 0) >>> 0;
    },
    /** The `data-*` of that is drawn, for the test of screen. */
    drawn() {
      const size = x.desenhado() >>> 0;
      return JSON.parse(DECODER.decode(bytes(x.output() >>> 0, size)));
    },
    /** The pieces of list (0 fixa, 1 alive) in bytes: 56 per piece. */
    list(which) {
      return bytes(x.items(which) >>> 0, x.count(which) * 56);
    },
    /** If the cell `i` (row * LADO + column) has traffic light now; always false without the renderer with cars. */
    traffic_light(i) {
      return x.traffic_light(i) === 1;
    },
  };
}
