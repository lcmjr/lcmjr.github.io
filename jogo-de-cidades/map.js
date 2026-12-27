// Mapa e gestures. Não sabe nada of rules: devolve células e áreas tocadas. Quem desenha é o renderer (WebGL2).
import { measure } from './meter.js?v=01442b0';
import { createRenderer } from './renderer.js?v=01442b0';

export const SIDE = 128;
/** Bytes per célula of grid: type, ocupação, connected, padrão, nível, quanto fits e district. */
export const FIELDS = 7;
export const TYPES = ['Free', 'Water', 'Street', 'Housing', 'Commerce', 'Industry', 'Building', 'Bridge', 'Construction'];
const ZOOM_MAXIMUM = 72;
const TAP_SLACK = 8;
const HOLD_MS = 500;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * opcoes.shape(): null (mover e tap), 'row', 'rectangle' ou 'building'.
 * opcoes.tap(row, column) e opcoes.area({ l0, c0, l1, c1 }) recebem o resultado.
 * opcoes.hold(row, column), with o dedo stopped, devolve a área a usar in lugar of drawing, ou nada.
 * opcoes.semPlaca() é chamada if o aparelho não tem WebGL2: o map stays in white.
 */
export function createMap(canvas, animados, opcoes) {
  const webgl = canvas.getContext('webgl2', { antialias: false });
  if (!webgl) opcoes.withoutSign();
  // Sem city open o renderer não desenha: o fundo of map stays per account of CSS.
  if (webgl) canvas.style.background = '#24352a';
  // O renderer nasce in first use, quando a bridge já carregou.
  let renderer = null;
  const rendererOf = () => (renderer ||= webgl && opcoes.bridge() && createRenderer(webgl, canvas, opcoes.bridge(), redesenhar, opcoes.theme?.()));
  const scene = (message) => measure('scene', () => rendererOf()?.scene(message));
  // Quem pede less movement não vê cars.
  const withoutMovement = matchMedia('(prefers-reduced-motion: reduce)');
  // Centro of view in células (x = column, y = row) e pixels CSS per célula.
  const view = { x: 49, y: 50, z: 32 };
  const dedos = new Map();
  let data = { grid: new Uint8Array(), buildings: [], sites: [], flow_rate: [], sewage_dirt: [], dry: 0, water_mains: [], plots: [] };
  let mark = null;
  // A marcação that o renderer tem, for só mandar quando changes (inclui o draft of dedo).
  let markInRenderer = 'null';
  // Quando os `data-*` of renderer were gravados pela última vez.
  let escrito = 0;
  let layer = null; // { type, descobertos, radius, center, bands, origens }
  let districtTint = false;
  let draft = null;
  let gesture = null;
  // O frame request, ou 0.
  let request = 0;

  const redesenhar = () => {
    request ||= requestAnimationFrame(draw);
  };

  function enquadrar() {
    const minimum = Math.min(canvas.clientWidth, canvas.clientHeight) / SIDE;
    view.z = clamp(view.z, minimum, ZOOM_MAXIMUM);
    // O center never leaves of map: ele stays à view e qualquer edge arrives to environment of screen.
    view.x = clamp(view.x, 0, SIDE);
    view.y = clamp(view.y, 0, SIDE);
    canvas.dataset.zoom = view.z.toFixed(2);
    redesenhar();
  }

  const position = (event) => {
    const r = canvas.getBoundingClientRect();
    return { x: event.clientX - r.left, y: event.clientY - r.top };
  };

  /** Ponto of screen in coordenadas of map. */
  const inMap = (p) => ({
    x: view.x + (p.x - canvas.clientWidth / 2) / view.z,
    y: view.y + (p.y - canvas.clientHeight / 2) / view.z,
  });

  function aproximar(factor, foco) {
    const before = inMap(foco);
    view.z *= factor;
    enquadrar();
    const after = inMap(foco);
    view.x += before.x - after.x;
    view.y += before.y - after.y;
    enquadrar();
  }

  function mover(dx, dy) {
    view.x -= dx / view.z;
    view.y -= dy / view.z;
    enquadrar();
  }

  function area(shape, start, end) {
    const cell = (v) => clamp(Math.floor(v), 0, SIDE - 1);
    if (shape === 'building') {
      // O prédio stays centrado in dedo: 2 × 2, ou o side of large construction.
      const side = opcoes.side();
      const l = clamp(Math.round(end.y - side / 2), 0, SIDE - side);
      const c = clamp(Math.round(end.x - side / 2), 0, SIDE - side);
      return { l0: l, c0: c, l1: l + side - 1, c1: c + side - 1 };
    }
    let [l, c] = [cell(end.y), cell(end.x)];
    const [li, ci] = [cell(start.y), cell(start.x)];
    if (shape === 'row') {
      if (Math.abs(end.x - start.x) >= Math.abs(end.y - start.y)) l = li;
      else c = ci;
    }
    const area = { l0: Math.min(l, li), c0: Math.min(c, ci), l1: Math.max(l, li), c1: Math.max(c, ci) };
    // Na row, o direction of arrasto (início -> end): a mão única aponta for ele.
    if (shape === 'row') area.direction = [Math.sign(l - li), Math.sign(c - ci)];
    return area;
  }

  const pair = () => {
    const [a, b] = [...dedos.values()];
    return {
      environment: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
    };
  };

  let segurando;
  function hold(deste) {
    // Outro gesture começou, ou o dedo andou: was one drawing.
    if (gesture !== deste || gesture.andou || !dedos.size) return;
    const { x, y } = gesture.startInMap;
    const done = opcoes.hold(Math.floor(y), Math.floor(x));
    if (!done) return;
    gesture = { pinca: true }; // o gesture acabou: release o dedo não desenha nada
    draft = null;
    redesenhar();
    opcoes.area(done);
  }

  canvas.addEventListener('pointerdown', (event) => {
    clearTimeout(segurando);
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    const p = position(event);
    dedos.set(event.pointerId, p);
    if (dedos.size === 1) {
      const shape = opcoes.shape();
      gesture = { start: p, startInMap: inMap(p), shape, andou: false };
      draft = shape && area(shape, gesture.startInMap, gesture.startInMap);
      if (shape === 'row') segurando = setTimeout(hold, HOLD_MS, gesture);
    } else {
      // Dois dedos always movem e aproximam: o drawing in curso é abandonado.
      gesture = { pinca: true };
      draft = null;
    }
    redesenhar();
  });

  canvas.addEventListener('pointermove', (event) => {
    const previous = dedos.get(event.pointerId);
    if (!previous) return;
    const p = position(event);
    if (gesture.pinca) {
      if (dedos.size < 2) return dedos.set(event.pointerId, p);
      const before = pair();
      dedos.set(event.pointerId, p);
      const after = pair();
      mover(after.environment.x - before.environment.x, after.environment.y - before.environment.y);
      return aproximar(after.distance / before.distance, after.environment);
    }
    dedos.set(event.pointerId, p);
    gesture.andou ||= Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y) > TAP_SLACK;
    if (gesture.shape) {
      draft = area(gesture.shape, gesture.startInMap, inMap(p));
      redesenhar();
    } else if (gesture.andou) {
      mover(p.x - previous.x, p.y - previous.y);
    }
  });

  const release = (event) => {
    clearTimeout(segurando);
    if (!dedos.delete(event.pointerId) || gesture.pinca) return;
    const done = draft;
    draft = null;
    redesenhar();
    if (event.type === 'pointercancel') return;
    if (event.altKey && !gesture.andou) {
      const { x, y } = inMap(position(event));
      if (x >= 0 && x < SIDE && y >= 0 && y < SIDE) opcoes.tap(Math.floor(y), Math.floor(x), true);
    } else if (gesture.shape) {
      if (done) opcoes.area(done);
    } else if (!gesture.andou) {
      const { x, y } = inMap(position(event));
      if (x >= 0 && x < SIDE && y >= 0 && y < SIDE) opcoes.tap(Math.floor(y), Math.floor(x), false);
    }
  };
  // Sem isto o Chrome trata one arrasto rápido como arremesso e engole o tap next
  // (o first tap in Confirmar não virava click). Os pointer events continuam chegando.
  canvas.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      aproximar(Math.exp(-event.deltaY / 400), position(event));
    },
    { passive: false },
  );

  function draw() {
    cancelAnimationFrame(request);
    request = 0;
    measure('map', drawRenderer);
  }

  /** O map é one list of peças for a sign. */
  function drawRenderer() {
    const highlight = draft ? { area: draft, bad: false } : mark;
    const text = JSON.stringify(highlight);
    if (text !== markInRenderer && rendererOf()) {
      scene({ op: 'mark', area: highlight?.area ?? null, bad: Boolean(highlight?.bad) });
      markInRenderer = text;
    }
    const now = performance.now();
    const bits = rendererOf()?.draw(view, {
      width: canvas.clientWidth,
      height: canvas.clientHeight,
      dpr: window.devicePixelRatio || 1,
      now,
      withoutMovement: withoutMovement.matches,
    });
    // Os `data-*` for o test: a each frame stopped ou with list new; in animação, in máximo a each 100 ms.
    if (bits !== undefined && (bits & 1 || !(bits & 2) || now - escrito >= 100)) {
      const done = renderer.drawn();
      Object.assign(canvas.dataset, done.map);
      Object.assign(animados.dataset, done.vehicles);
      escrito = now;
    }
    // Bit 2: há veículos walking in renderer.
    if (bits & 2) redesenhar();
  }

  const typeIn = (l, c) => TYPES[data.grid[(l * SIDE + c) * FIELDS]];

  new ResizeObserver(() => {
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    animados.width = canvas.width;
    animados.height = canvas.height;
    enquadrar();
  }).observe(canvas);

  return {
    update(next) {
      const gridEqual =
        !next.grid ||
        (next.grid.length === data.grid.length && next.grid.every((v, i) => v === data.grid[i]));
      const equal =
        gridEqual &&
        JSON.stringify(next.buildings) === JSON.stringify(data.buildings) &&
        JSON.stringify(next.sites) === JSON.stringify(data.sites) &&
        String(next.flow_rate) === String(data.flow_rate) &&
        String(next.sewage_dirt) === String(data.sewage_dirt) &&
        String(next.water_mains) === String(data.water_mains) &&
        JSON.stringify(next.plots) === JSON.stringify(data.plots);
      data = { ...next, grid: next.grid ?? data.grid };
      if (equal) return;
      const { grid: _, ...withoutGrid } = next;
      // A grid vai antes, para o renderer copiá-la na mensagem `map`.
      if (next.grid) measure('scene', () => rendererOf()?.grid(next.grid));
      scene({ op: 'map', ...withoutGrid });
      redesenhar();
    },
    mark(next) {
      if (JSON.stringify(next) === JSON.stringify(mark)) return;
      mark = next;
      redesenhar();
    },
    /** Troca o theme visual without reiniciar a city. */
    swapTheme(theme) { rendererOf()?.swapTheme(theme); redesenhar(); },
    /** Liga ou desliga a tinta of districts in land. */
    districts(active) {
      if (active === districtTint) return;
      districtTint = active;
      scene({ op: 'districts', active });
      redesenhar();
    },
    overlay(next) {
      if (JSON.stringify(next) === JSON.stringify(layer)) return;
      layer = next;
      scene({ op: 'layer', layer: next ?? null });
      redesenhar();
    },
    /** Os segments with trips e count cars andam neles; o renderer move os cars ele same. */
    cars(flow) {
      measure('cena', () => rendererOf()?.cars(flow));
    },
    /** Viagens of day that começa in `hour`; o day passes in `duration` ms, ou está stopped (0). */
    animate(hour, list, duration) {
      scene({ op: 'traffic', hour, list, duration, now: performance.now() });
      // O frame integer é refeito in hour: os veículos estão in renderer.
      if (data.grid.length) draw();
    },
    /** Leva o point to center; with `radius`, afasta até o círculo caber in width. */
    centerOn(x, y, radius) {
      if (radius) view.z = Math.min(view.z, canvas.clientWidth / (2 * radius + 1));
      Object.assign(view, { x, y });
      canvas.dataset.center = `${x},${y}`;
      enquadrar();
    },
    /** Se não há river à view, takes a câmera à margin more near of center. */
    showRiver() {
      const [meiaL, meiaA] = [canvas.clientWidth / 2 / view.z, canvas.clientHeight / 2 / view.z];
      let near = null;
      for (let l = 0; l < SIDE; l++) {
        for (let c = 0; c < SIDE; c++) {
          if (typeIn(l, c) !== 'Water') continue;
          const [dx, dy] = [c + 0.5 - view.x, l + 0.5 - view.y];
          // À view with folga for o prédio 2 × 2 caber to side.
          if (Math.abs(dx) < meiaL - 2 && Math.abs(dy) < meiaA - 2) return;
          const d = Math.hypot(dx, dy);
          if (!near || d < near.d) near = { d, x: c + 0.5, y: l + 0.5 };
        }
      }
      if (near) this.centerOn(near.x, near.y);
    },
    centerOnCity() {
      Object.assign(view, { x: 49, y: 50, z: 32 });
      enquadrar();
    },
    follow(x, y) {
      Object.assign(view, { x, y });
      canvas.dataset.following = `${x.toFixed(2)},${y.toFixed(2)}`;
      enquadrar();
    },
    stopOfSeguir() {
      delete canvas.dataset.following;
    },
  };
}
