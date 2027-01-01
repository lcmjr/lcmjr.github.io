// Map and gestures. Not sabe nothing of rules: returns cells and areas tocadas. Who draws is the renderer (WebGL2).
import { measure } from './meter.js?v=4f41149';
import { createRenderer } from './renderer.js?v=4f41149';
import { SIDE, FIELDS, TYPES } from './constants.js?v=4f41149';

/**
 * @typedef {import('../protocol.d.ts').Area} Area
 * @typedef {import('../protocol.d.ts').EmergencyRoute} EmergencyRoute
 * @typedef {import('../protocol.d.ts').LayerOverlay} LayerOverlay
 * @typedef {import('../protocol.d.ts').MapUpdate} MapUpdate
 * @typedef {import('../protocol.d.ts').SceneMessage} SceneMessage
 * @typedef {import('./bridge.js').Bridge} Bridge
 * @typedef {import('./renderer.js').Renderer} Renderer
 * @typedef {{ area: Area | { l0: number, c0: number, l1: number, c1: number } | null, bad: boolean }} MapMark
 * @typedef {{
 *   update: (next: MapUpdate & { grid?: Uint8Array }) => void,
 *   mark: (next: MapMark | null | false) => void,
 *   swapTheme: (theme: string) => void,
 *   setSpriteMode: (mode: string) => void,
 *   districts: (active: boolean) => void,
 *   overlay: (next: LayerOverlay | null | false) => void,
 *   cars: (flow: Uint8Array) => void,
 *   animate: (hour: number, list: EmergencyRoute[], duration: number) => void,
 *   centerOn: (x: number, y: number, radius?: number) => void,
 *   showRiver: () => void,
 *   centerOnCity: () => void,
 *   follow: (x: number, y: number) => void,
 *   stopOfSeguir: () => void,
 * }} CityMap
 */
const ZOOM_MAXIMUM = 72;
const TAP_SLACK = 8;
const HOLD_MS = 500;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * opcoes.shape(): null (move and tap), 'row', 'rectangle' or 'building'.
 * opcoes.tap(row, column) and opcoes.area({ l0, c0, l1, c1 }) receive the resultado.
 * opcoes.hold(row, column), with the finger stopped, returns the area the use in lugar of drawing, or nothing.
 * opcoes.semPlaca() is chamada if the device not has WebGL2: the map stays in white.
 */
/**
 * @param {HTMLCanvasElement} canvas
 * @param {HTMLCanvasElement} animados
 * @param {{
 *   bridge: () => Bridge | undefined,
 *   theme: () => string,
 *   withoutSign: () => void,
 *   shape: () => string | null,
 *   side: () => number,
 *   hold: (row: number, column: number) => Area | null,
 *   tap: (row: number, column: number, alt: boolean) => void,
 *   area: (area: Area) => void,
 * }} opcoes
 * @returns {CityMap}
 */
export function createMap(canvas, animados, opcoes) {
  const webgl = canvas.getContext('webgl2', { antialias: false });
  if (!webgl) opcoes.withoutSign();
  // Without city open the renderer not draws: the bottom of map stays per account of CSS.
  if (webgl) canvas.style.background = '#24352a';
  // The renderer nasce in first use, when the bridge already carregou.
  /** @type {Renderer | null} */
  let renderer = null;
  const rendererOf = () => (renderer ||= webgl && opcoes.bridge() && createRenderer(webgl, canvas, opcoes.bridge(), redesenhar, opcoes.theme?.()));
  const scene = (/** @type {SceneMessage} */ message) => measure('scene', () => rendererOf()?.scene(message));
  // Who pede less movement not sees cars.
  const withoutMovement = matchMedia('(prefers-reduced-motion: reduce)');
  // Downtown of view in cells (x = column, y = row) and pixels CSS per cell.
  const view = { x: 49, y: 50, z: 32 };
  const dedos = new Map();
  /** @type {MapUpdate & { grid: Uint8Array }} */
  let data = { grid: new Uint8Array(), buildings: [], sites: [], flow_rate: [], sewage_dirt: [], dry: 0, water_mains: [], plots: [] };
  /** @type {MapMark | null} */
  let mark = null;
  // The marking that the renderer has, for only mandar when changes (inclui the draft of finger).
  let markInRenderer = 'null';
  // When the `data-*` of renderer were gravados by the last time.
  let written = 0;
  /** @type {LayerOverlay | null} */
  let layer = null;
  let districtTint = false;
  /** @type {Area | null} */
  let draft = null;
  /** @type {{ pinca?: boolean, start?: { x: number, y: number }, startInMap?: { x: number, y: number }, shape?: string | null, andou?: boolean } | null} */
  let gesture = null;
  // The frame request, or 0.
  let request = 0;
  let cameraMoving = false;
  let cameraIdleTimer = 0;

  const redesenhar = () => {
    request ||= requestAnimationFrame(draw);
  };

  const markCameraMoving = () => {
    cameraMoving = true;
    clearTimeout(cameraIdleTimer);
    cameraIdleTimer = setTimeout(() => {
      cameraMoving = false;
      redesenhar();
    }, 120);
  };

  function enquadrar() {
    const minimum = Math.min(canvas.clientWidth, canvas.clientHeight) / SIDE;
    view.z = clamp(view.z, minimum, ZOOM_MAXIMUM);
    // The center never leaves of map: it stays to the view and any edge arrives to environment of screen.
    view.x = clamp(view.x, 0, SIDE);
    view.y = clamp(view.y, 0, SIDE);
    canvas.dataset.zoom = view.z.toFixed(2);
    redesenhar();
  }

  const position = (event) => {
    const r = canvas.getBoundingClientRect();
    return { x: event.clientX - r.left, y: event.clientY - r.top };
  };

  /** Point of screen in coordenadas of map. */
  const inMap = (p) => ({
    x: view.x + (p.x - canvas.clientWidth / 2) / view.z,
    y: view.y + (p.y - canvas.clientHeight / 2) / view.z,
  });

  function approach(factor, foco) {
    markCameraMoving();
    const before = inMap(foco);
    view.z *= factor;
    enquadrar();
    const after = inMap(foco);
    view.x += before.x - after.x;
    view.y += before.y - after.y;
    enquadrar();
  }

  function mover(dx, dy) {
    markCameraMoving();
    view.x -= dx / view.z;
    view.y -= dy / view.z;
    enquadrar();
  }

  function area(shape, start, end) {
    const cell = (v) => clamp(Math.floor(v), 0, SIDE - 1);
    if (shape === 'building') {
      // The building stays centrado in finger: 2 × 2, or the side of large construction.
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
    /** @type {Area} */
    const area = { l0: Math.min(l, li), c0: Math.min(c, ci), l1: Math.max(l, li), c1: Math.max(c, ci) };
    // In the row, the direction of drag (start -> end): the hand single aponta for it.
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
    // Other gesture started, or the finger walked: was one drawing.
    if (gesture !== deste || gesture.andou || !dedos.size) return;
    const { x, y } = gesture.startInMap;
    const done = opcoes.hold(Math.floor(y), Math.floor(x));
    if (!done) return;
    gesture = { pinca: true }; // the gesture ended: release the finger not draws nothing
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
      // Two fingers always movem and aproximam: the drawing in course is abandonado.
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
      return approach(after.distance / before.distance, after.environment);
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
  // Without this the Chrome trata one drag fast as arremesso and engole the tap next
  // (the first tap in Confirm not virava click). The pointer events continue chegando.
  canvas.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      approach(Math.exp(-event.deltaY / 400), position(event));
    },
    { passive: false },
  );

  function draw() {
    cancelAnimationFrame(request);
    request = 0;
    measure('map', drawRenderer);
  }

  /** The map is one list of pieces for the sign. */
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
      withoutMovement: withoutMovement.matches || cameraMoving,
    });
    // The `data-*` for the test: the each frame stopped or with list new; in animation, in maximum the each 100 ms.
    if (bits !== undefined && (bits & 1 || !(bits & 2) || now - written >= 100)) {
      const done = renderer.drawn();
      Object.assign(canvas.dataset, done.map);
      Object.assign(animados.dataset, done.vehicles);
      written = now;
    }
    // Bit 2: there is vehicles walking in renderer.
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
      // The grid goes before, stops the renderer copiá-la in the message `map`.
      if (next.grid) measure('scene', () => rendererOf()?.grid(next.grid));
      scene({ op: 'map', ...withoutGrid });
      redesenhar();
    },
    mark(next) {
      if (JSON.stringify(next) === JSON.stringify(mark)) return;
      mark = next || null;
      redesenhar();
    },
    /** Swaps the theme visual without reiniciar the city. */
    swapTheme(theme) { rendererOf()?.swapTheme(theme); redesenhar(); },
    /** Swaps sprites procedural × image without reiniciar the city (#200). */
    setSpriteMode(mode) { rendererOf()?.setSpriteMode(mode); redesenhar(); },
    /** Connects or disconnects the tinta of districts in land. */
    districts(active) {
      if (active === districtTint) return;
      districtTint = active;
      scene({ op: 'districts', active });
      redesenhar();
    },
    overlay(next) {
      if (JSON.stringify(next) === JSON.stringify(layer)) return;
      layer = next || null;
      scene({ op: 'layer', layer });
      redesenhar();
    },
    /** The segments with trips and count cars walk neles; the renderer move the cars it same. */
    cars(flow) {
      measure('cena', () => rendererOf()?.cars(flow));
    },
    /** Trips of day that starts in `hour`; the day passes in `duration` ms, or is stopped (0). */
    animate(hour, list, duration) {
      scene({ op: 'traffic', hour, list, duration, now: performance.now() });
      // The frame integer is refeito in hour: the vehicles are in renderer.
      if (data.grid.length) draw();
    },
    /** Takes the point to center; with `radius`, afasta until the circle caber in width. */
    centerOn(x, y, radius) {
      if (radius) view.z = Math.min(view.z, canvas.clientWidth / (2 * radius + 1));
      Object.assign(view, { x, y });
      canvas.dataset.center = `${x},${y}`;
      enquadrar();
    },
    /** If not there is river to the view, takes the camera to the margin more near of center. */
    showRiver() {
      const [meiaL, meiaA] = [canvas.clientWidth / 2 / view.z, canvas.clientHeight / 2 / view.z];
      let near = null;
      for (let l = 0; l < SIDE; l++) {
        for (let c = 0; c < SIDE; c++) {
          if (typeIn(l, c) !== 'Water') continue;
          const [dx, dy] = [c + 0.5 - view.x, l + 0.5 - view.y];
          // To the view with slack for the building 2 × 2 caber to side.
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
