import { text } from './locale.js?v=dc65166';

/**
 * The wire types of protocol/ (generated, dev-only; see
 * scripts/protocol-types.mjs). Referenced from JSDoc only, so nothing
 * here ships or loads at runtime.
 * @typedef {import('../protocol.d.ts').ActRequest} ActRequest
 * @typedef {import('../protocol.d.ts').ActResponse} ActResponse
 * @typedef {import('../protocol.d.ts').Area} Area
 * @typedef {import('../protocol.d.ts').SceneMessage} SceneMessage
 * @typedef {import('../protocol.d.ts').WorkerResponse} WorkerResponse
 */

/**
 * One WASM instance behind typed calls.
 * @typedef {{
 *   grid: () => Uint8Array,
 *   gridOfRenderer: (grid: Uint8Array) => void,
 *   flow: () => Uint8Array,
 *   cars: (message: Uint8Array) => string | null,
 *   act: (message: ActRequest) => ActResponse,
 *   actBytes: (message: ActRequest) => { bytes: Uint8Array, flags: number },
 *   streetWhole: (grid: Uint8Array, row: number, column: number) => Area | null,
 *   shape: (tool: string | null) => string | null,
 *   scene: (message: SceneMessage) => string | null,
 *   frame: (view: { x: number, y: number, z: number }, width: number, height: number, dpr: number, now: number, withoutMovement: boolean) => number,
 *   drawn: () => { map?: Record<string, string>, vehicles?: Record<string, string> },
 *   list: (which: number) => Uint8Array,
 *   traffic_light: (i: number) => boolean,
 * }} Bridge
 */

// Loads the wasm and swap JSON with it by the buffer. Are two instances: the of page only has the renderer of
// drawing; the city stays in of worker (worker.js), for the day not lock the screen.
export async function loadBridge() {
  const url = new URL('game.wasm?v=dc65166', import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`game.wasm: ${response.status}`);
  const { module, instance } = await instantiate(response, url);
  return { bridge: bridgeOf(instance), call: createClient(module) };
}

// Streaming compiles while the download arrives, but it demands the
// application/wasm MIME type and a browser that supports it. Any streaming
// failure falls back to downloading the bytes and instantiating from them,
// exactly as before; the fallback refetches because the failed streaming
// attempt may have consumed the first response body.
async function instantiate(response, url) {
  if (typeof WebAssembly.instantiateStreaming === 'function') {
    try {
      return await WebAssembly.instantiateStreaming(response);
    } catch {
      const retry = await fetch(url);
      if (!retry.ok) throw new Error(`game.wasm: ${retry.status}`);
      return WebAssembly.instantiate(await retry.arrayBuffer());
    }
  }
  return WebAssembly.instantiate(await response.arrayBuffer());
}

/** `call(message)` returns the Promise of the worker response; `body[data-occupied]` while there is a request open.
 * @param {WebAssembly.Module} module
 * @returns {(message: ActRequest) => Promise<WorkerResponse>}
 */
function createClient(module) {
  const worker = new Worker(new URL('worker.js?v=dc65166', import.meta.url), { type: 'module' });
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
    else {
      // The answer crosses as transferred bytes (`rBytes`); parsing
      // it here replaces the worker-side parse plus the structured
      // clone of the whole object graph (#246).
      if (response.rBytes) {
        response.r = JSON.parse(DECODER.decode(response.rBytes));
        delete response.rBytes;
      }
      request.resolve(response);
    }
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

/** @param {WebAssembly.Instance} instance @returns {Bridge} */
export function bridgeOf(instance) {
  // The WASM exports, as web/src/bridge.rs declares them.
  const x = /** @type {{
   *   memory: WebAssembly.Memory,
   *   input: (size: number) => number,
   *   output: () => number,
   *   act: () => number,
   *   act_flags: () => number,
   *   grid: () => number,
   *   flow: () => number,
   *   cena: () => number,
   *   street_whole: (row: number, column: number) => number,
   *   shape: () => number,
   *   grid_of_renderer: () => void,
   *   frame: (x: number, y: number, z: number, width: number, height: number, dpr: number, now: number, withoutMovement: number) => number,
   *   desenhado: () => number,
   *   items: (which: number) => number,
   *   count: (which: number) => number,
   *   traffic_light: (i: number) => number,
   * }} */ (/** @type {unknown} */ (instance.exports));
  // Always one view new: the memory can grow the each chamada.
  const bytes = (start, size) => new Uint8Array(x.memory.buffer, start, size);

  return {
    grid() {
      const size = x.grid();
      return bytes(x.output() >>> 0, size).slice();
    },
    /** Entrega to renderer the grid of city (7 bytes per cell plus the footprint plane, one code per cell, appended by the core); it the stores for the next message `map`. The page only indexes the 7-byte cells. */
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
      return JSON.parse(DECODER.decode(this.actBytes(message).bytes));
    },
    /** The same answer as raw bytes plus the `act_flags` bits, ready to transfer to the page without parsing here. */
    actBytes(message) {
      const encoded = ENCODER.encode(JSON.stringify(message));
      const at = x.input(encoded.length) >>> 0;
      if (!at) return { bytes: ENCODER.encode(JSON.stringify({ error: text('shell.error.file_too_large') })), flags: 0 };
      bytes(at, encoded.length).set(encoded);
      const size = x.act() >>> 0;
      return { bytes: bytes(x.output() >>> 0, size).slice(), flags: x.act_flags() >>> 0 };
    },
    /** The street whole of (row, column) in grid dada, or nulo outside of street. Who calls is the page, that has the grid. */
    streetWhole(grid, row, column) {
      const at = x.input(grid.length) >>> 0;
      if (!at) return null;
      bytes(at, grid.length).set(grid);
      const size = x.street_whole(row, column) >>> 0;
      return size ? /** @type {Area} */ (JSON.parse(DECODER.decode(bytes(x.output() >>> 0, size)))) : null;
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
      return /** @type {{ map?: Record<string, string>, vehicles?: Record<string, string> }} */ (JSON.parse(DECODER.decode(bytes(x.output() >>> 0, size))));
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
