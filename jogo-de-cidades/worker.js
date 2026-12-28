// Guarda a city outside of página e responde in order in that os requests chegam: each ação vira one response of Rust.
import { bridgeOf } from './bridge.js?v=0ad7622';

let bridge;
let sentMap = false;

function serve({ protocol_version, action, environment }) {
  const start = performance.now();
  const r = bridge.act({ protocol_version, action, environment });
  const response = { r };
  // Só há drawing with city open: a grid e o flow vêm in bytes in abertura ou quando a city changes.
  if (r.buttons == null) sentMap = false;
  else if (r.saved != null || !sentMap) {
    Object.assign(response, { grid: bridge.grid(), flow: bridge.flow() });
    sentMap = true;
  }
  response.ms = performance.now() - start;
  return response;
}

onmessage = ({ data }) => {
  // Instanciar aqui can be síncrono, e assim none request arrives before of city exist.
  if (data.module) return void (bridge = bridgeOf(new WebAssembly.Instance(data.module)));
  try {
    const response = serve(data);
    const transfer = [];
    if (response.grid) transfer.push(response.grid.buffer);
    if (response.flow) transfer.push(response.flow.buffer);
    postMessage({ id: data.id, response }, transfer);
  } catch (error) {
    postMessage({ id: data.id, error: String(error?.stack ?? error) });
  }
};
