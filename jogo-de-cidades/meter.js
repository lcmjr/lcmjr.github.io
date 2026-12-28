// Medidor of desempenho minimum. Only connects with `?medidor` in URL; disconnected, `measure` apenas calls the function.
export const connected = new URLSearchParams(location.search).has('medidor');

// `rust` is the time in worker, `day` goes of request until the screen ready (not locks) and `screen` is the that locks the page.
const NAMES = ['map', 'rust', 'cena', 'screen', 'day'];
const samples = {};
const frames = [];

/** Stores one time medido outside daqui. */
export function record(name, ms) {
  if (connected) (samples[name] ??= []).push(ms);
}

/** Mede the time of `fn` under `name` and returns the that `fn` return. */
export function measure(name, fn) {
  if (!connected) return fn();
  const start = performance.now();
  try {
    return fn();
  } finally {
    record(name, performance.now() - start);
  }
}

if (connected) {
  const pre = document.createElement('pre');
  pre.style.cssText =
    'position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;margin:0;padding:4px 6px;' +
    'background:rgba(0,0,0,.7);color:#fff;font:12px monospace;';
  document.body.append(pre);

  // Intervalo between frames of animation.
  let last = 0;
  const frame = () => {
    const now = performance.now();
    if (last) frames.push(now - last);
    last = now;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  const row = (name, values) => {
    const average = values.reduce((sum, v) => sum + v, 0) / (values.length || 1);
    return `${name}: ${average.toFixed(2)} / ${Math.max(0, ...values).toFixed(2)} ms (${values.length} times)`;
  };

  // The each second shows the last second and zera at samples.
  setInterval(() => {
    const lines = NAMES.map((name) => {
      const values = samples[name] ?? [];
      samples[name] = [];
      return row(name, values);
    });
    const intervals = frames.splice(0);
    lines.push(row('frame', intervals));
    pre.textContent = lines.join('\n');
  }, 1000);
}
