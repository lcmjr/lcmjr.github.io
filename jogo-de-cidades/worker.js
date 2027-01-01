// Stores the city outside of page and answers in order in that the requests arrive: each action becomes one response of Rust.
import { bridgeOf } from './bridge.js?v=0f4338e';

let bridge;
let sentMap = false;

function serves({ protocol_version, action, environment }) {
  const start = performance.now();
  const r = bridge.act({ protocol_version, action, environment });
  const response = { r };
  // Only there is drawing with city open: the grid and the flow come in bytes in abertura or when the city changes.
  if (r.buttons == null) sentMap = false;
  else if (r.saved != null || !sentMap) {
    Object.assign(response, { grid: bridge.grid(), flow_rate: bridge.flow() });
    sentMap = true;
  }
  response.ms = performance.now() - start;
  return response;
}

onmessage = ({ data }) => {
  // Instanciar here can be synchronous, and thus none request arrives before of city exist.
  if (data.module) return void (bridge = bridgeOf(new WebAssembly.Instance(data.module)));
  try {
    const response = serves(data);
    const transfer = [];
    if (response.grid) transfer.push(response.grid.buffer);
    if (response.flow) transfer.push(response.flow_rate.buffer);
    postMessage({ id: data.id, response }, transfer);
  } catch (error) {
    postMessage({ id: data.id, error: String(error?.stack ?? error) });
  }
};
