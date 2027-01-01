// Stores the city outside of page and answers in order in that the requests arrive: each action becomes one response of Rust.
import { bridgeOf } from './bridge.js?v=e738c89';

/**
 * @typedef {import('../protocol.d.ts').ActRequest} ActRequest
 * @typedef {import('../protocol.d.ts').WorkerWireResponse} WorkerWireResponse
 * @typedef {import('./bridge.js').Bridge} Bridge
 */

/** @type {Bridge} */
let bridge;
let sentMap = false;

/** @param {ActRequest} request @returns {WorkerWireResponse} */
function serves({ protocol_version, action, environment }) {
  const start = performance.now();
  // The answer stays bytes here: it is transferred to the page, which
  // parses it. `flags` (act_flags) says whether a city is open and
  // whether it changed, so the binary grid/flow attach without a parse.
  const { bytes, flags } = bridge.actBytes({ protocol_version, action, environment });
  /** @type {WorkerWireResponse} */
  const response = { rBytes: bytes, ms: 0 };
  // Only there is drawing with city open: the grid and the flow come in bytes in abertura or when the city changes.
  if (!(flags & 1)) sentMap = false;
  else if (flags & 2 || !sentMap) {
    Object.assign(response, { grid: bridge.grid(), flow: bridge.flow() });
    sentMap = true;
  }
  response.ms = performance.now() - start;
  return response;
}

// biome-ignore lint/suspicious/noGlobalAssign: the worker entry point is the global onmessage
onmessage = ({ data }) => {
  // Instanciar here can be synchronous, and thus none request arrives before of city exist.
  if (data.module) return void (bridge = bridgeOf(new WebAssembly.Instance(data.module)));
  try {
    const response = serves(data);
    const transfer = [response.rBytes.buffer];
    if (response.grid) transfer.push(response.grid.buffer);
    if (response.flow) transfer.push(response.flow.buffer);
    // Worker postMessage takes the transfer list; the DOM lib types the window one.
    /** @type {(message: unknown, transfer: Transferable[]) => void} */ (postMessage)({ id: data.id, response }, transfer);
  } catch (error) {
    postMessage({ id: data.id, error: String(error?.stack ?? error) });
  }
};
