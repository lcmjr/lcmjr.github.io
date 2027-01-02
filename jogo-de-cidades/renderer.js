// Drawing of map by the sign (WebGL2). Receives the list of pieces of Rust and draws each one as rectangle.
// Not sabe of street, zone nem building: only of pieces, of camera and of sheet of letters and icons.
import { ICONS } from './icons.js?v=c1cbe6c';
import { paintSprites } from './sprites.js?v=c1cbe6c';
import { THEMES, themeValid, THEME_STANDARD } from './themes.js?v=c1cbe6c';
import { readSpriteMode, storeSpriteMode, loadSpriteAtlas, SPRITES_Y } from './sprite-atlas.js?v=c1cbe6c';

/** @typedef {import('../protocol.d.ts').Atlas} Atlas @typedef {import('../protocol.d.ts').SceneMessage} SceneMessage @typedef {import('./bridge.js').Bridge} Bridge */
/** @typedef {{ scene: (message: SceneMessage) => void, swapTheme: (next: string) => void, setSpriteMode: (next: string) => void, spriteMode: () => string, grid: (g: Uint8Array) => void, cars: (flow: Uint8Array) => void, drawn: Bridge['drawn'], draw: (view: { x: number, y: number, z: number }, options: { width: number, height: number, dpr: number, now: number, withoutMovement: boolean }) => number }} Renderer */

// `?semdesenho` not sends nothing to the sign: only the tests of panel use, without cost of drawing.
const withoutDrawing = new URLSearchParams(location.search).has('semdesenho');
/** Bytes per piece, as in `web/src/renderer/list.rs`. */
const SIZE = 56;
/** Letters of sheet, in order of grid of 21 columns. Only the characters that the map and at siglas use. */
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ!.,+-%/$ '];
const LEAF = 4096; // #239: native-proportion lot rects need the wider sheet
const SHEET_HEIGHT = 4096;
const CELL_LETTER = 96;
const CELL_ICON = 160;

// A squared per piece: the four corners leave of gl_VertexID (0, 1, 2, 3 in removes).
// The treasury goes of corner `a` to corner `b`; the stroke (shape 5) cresce meia espessura for each side.
const VERTEX = `#version 300 es
in vec4 cel;
in vec4 px;
in vec4 p;
in vec4 color;
in uint shape;
uniform vec2 origin;
uniform float zoom;
uniform float dpr;
uniform vec2 screen;
flat out uint vShape;
flat out vec4 vP;
flat out vec2 vLo;
flat out vec2 vHi;
flat out vec2 vA;
flat out vec2 vB;
out vec2 vPos;
out vec4 vColor;
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 a = origin + cel.xy * zoom + px.xy * dpr;
  vec2 b = origin + (cel.xy + cel.zw) * zoom + (px.xy + px.zw) * dpr;
  vec2 lo = min(a, b);
  vec2 hi = max(a, b);
  float folga = shape == 5u ? p.x * dpr * 0.5 + 1.0 : 0.0;
  vec2 pos = mix(lo - folga, hi + folga, corner);
  gl_Position = vec4(pos.x / screen.x * 2.0 - 1.0, 1.0 - pos.y / screen.y * 2.0, 0.0, 1.0);
  vPos = pos;
  vLo = lo;
  vHi = hi;
  vA = a;
  vB = b;
  vShape = shape;
  // Espessuras and tracejados come in pixels CSS; the rest (side, repetitions, position in sheet) comes as is.
  vP = shape == 2u || shape == 5u || shape == 7u ? p * dpr : p;
  vUv = mix(p.xy, p.zw, corner);
  vColor = color;
}`;

// Coverage of 1 px in edge: 1 per inside, 0 per outside. Only at shapes 2, 5, 6 and 8 are suavizadas.
const FRAGMENT = `#version 300 es
precision highp float;
flat in uint vShape;
flat in vec4 vP;
flat in vec2 vLo;
flat in vec2 vHi;
flat in vec2 vA;
flat in vec2 vB;
in vec2 vPos;
in vec4 vColor;
in vec2 vUv;
uniform sampler2D sheet;
uniform float night;
out vec4 fragColor;
float suave(float d) {
  return clamp(d + 0.5, 0.0, 1.0);
}
vec4 withNight(vec4 c) {
  if (night > 0.5 && c.a > 0.0) {
    vec3 u = c.rgb / c.a;
    if (!(u.r > 0.88 && u.g > 0.78 && u.b < 0.76 && (u.r - u.b) > 0.18)) c.rgb *= vec3(0.58, 0.65, 0.85);
  }
  return c;
}
void main() {
  vec2 s = vHi - vLo;
  vec2 q = vPos - vLo;
  if (vShape == 9u) {
    vec4 t = texture(sheet, vUv);
    if (t.a <= 0.01) discard;
    fragColor = withNight(vec4(t.rgb * vColor.rgb * vColor.a, t.a * vColor.a));
    return;
  }
  if (vShape == 3u || vShape == 4u) {
    // Letter or icon of sheet, already premultiplicada: the red is the drawing; the green, the contorno (only in shape 4).
    vec4 t = texture(sheet, vUv);
    float a = (vShape == 3u ? t.r : t.r + t.g) * vColor.a;
    if (a <= 0.0) discard;
    vec3 contorno = vShape == 4u ? vec3(17.0 / 255.0) * t.g : vec3(0.0);
    fragColor = withNight(vec4((vColor.rgb * t.r + contorno) * vColor.a, a));
    return;
  }
  float cov = 1.0;
  if (vShape == 5u) {
    // Stroke of The the B with pontas retas, as the stroke of canvas.
    vec2 ab = vB - vA;
    float len = max(length(ab), 1e-6);
    vec2 u = ab / len;
    vec2 d = vPos - vA;
    float to = dot(d, u);
    cov = suave(vP.x * 0.5 - abs(d.x * u.y - d.y * u.x)) * suave(min(to, len - to));
  } else if (vShape == 7u) {
    // Contorno per inside: the band of espessura beside to the edges, with tracejado by the perimeter (without suavizar).
    float e = vP.x;
    float edge = min(min(q.x, s.x - q.x), min(q.y, s.y - q.y));
    cov = edge < e ? 1.0 : 0.0;
    if (vP.y > 0.0 && vP.z > 0.0) {
      // Perimeter the leave of corner upper left, in direction of clock (as the strokeRect).
      float dT = q.y, dR = s.x - q.x, dB = s.y - q.y, dL = q.x;
      float arco;
      if (dT <= dR && dT <= dB && dT <= dL) arco = q.x;
      else if (dR <= dB && dR <= dL) arco = s.x + q.y;
      else if (dB <= dL) arco = s.x + s.y + (s.x - q.x);
      else arco = 2.0 * s.x + s.y + (s.y - q.y);
      if (mod(arco, vP.y + vP.z) >= vP.y) cov = 0.0;
    }
  }
  if (vShape == 2u) {
    // Disk or aro: the distance to center; with aro, only the band of espessura beside to the edge.
    vec2 c = vLo + s * 0.5;
    float r = min(s.x, s.y) * 0.5;
    float d = length(vPos - c);
    cov = suave(r - d);
    if (vP.x > 0.0) cov *= suave(d - (r - vP.x));
    // Tracejado by the environment of aro, the leave of right, in direction of clock (as the arc of canvas).
    if (vP.y > 0.0 && vP.z > 0.0) {
      float arco = mod(atan(vPos.y - c.y, vPos.x - c.x), 6.28318531) * (r - vP.x * 0.5);
      if (mod(arco, vP.y + vP.z) >= vP.y) cov = 0.0;
    }
  } else if (vShape == 6u) {
    // Water of roof: one of four triangles, of corner to center. The sides are espelhados and girados
    // until fall in triangle of up (0 up, 1 left, 2 right, 3 low).
    vec2 m = s;
    if (vP.x == 2.0) q.x = m.x - q.x;
    if (vP.x == 3.0) q.y = m.y - q.y;
    if (vP.x == 1.0 || vP.x == 2.0) {
      q = q.yx;
      m = m.yx;
    }
    float len = max(length(m), 1e-6);
    float d1 = (q.x * m.y - q.y * m.x) / len;
    float d2 = (m.x * m.y - q.y * m.x - q.x * m.y) / len;
    cov = suave(min(d1, d2));
  } else if (vShape == 8u) {
    // Listras of construction: retas of 45° in u + v, the each side / repetitions, with stroke of side / 12.
    float step = s.x / vP.x;
    float r = mod(q.x + q.y, step);
    cov = suave(s.x / 24.0 - min(r, step - r) / sqrt(2.0));
  }
  if (cov <= 0.0) discard;
  fragColor = withNight(vec4(vColor.rgb * vColor.a, vColor.a) * cov);
}`;

/**
 * The sheet of letters and icons, desenhada one time with the source of sistema and the strokes of `icons.js`.
 * Letters: cell of 96 px, source of 64 px, contorno green and drawing red. Icons: cell of 160 px,
 * with 16 px of slack. Returns the sheet and at positions (u0, v0, u1, v1) for the Rust, and the advance of each letter.
 */
function assembleSheet(theme = THEME_STANDARD) {
  const sheet = document.createElement('canvas');
  sheet.width = LEAF;
  sheet.height = SHEET_HEIGHT;
  const ctx = sheet.getContext('2d');
  const glyphs = /** @type {NonNullable<Atlas['glyphs']>} */ ({});
  ctx.font = '700 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  LETTERS.forEach((letter, n) => {
    const [x, y] = [(n % 21) * CELL_LETTER, Math.floor(n / 21) * CELL_LETTER];
    ctx.strokeStyle = '#00ff00';
    ctx.strokeText(letter, x + CELL_LETTER / 2, y + CELL_LETTER / 2);
    ctx.fillStyle = '#ff0000';
    ctx.fillText(letter, x + CELL_LETTER / 2, y + CELL_LETTER / 2);
    glyphs[letter] = [x / LEAF, y / SHEET_HEIGHT, (x + CELL_LETTER) / LEAF, (y + CELL_LETTER) / SHEET_HEIGHT, ctx.measureText(letter).width / 64];
  });
  // The icons start in row next to the letters, alinhada to the cell of icon.
  const start = Math.ceil((Math.ceil(LETTERS.length / 21) * CELL_LETTER) / CELL_ICON) * CELL_ICON;
  const icons = /** @type {NonNullable<Atlas['icons']>} */ ({});
  Object.keys(ICONS).forEach((name, n) => {
    const [x, y] = [(n % 12) * CELL_ICON, start + Math.floor(n / 12) * CELL_ICON];
    ctx.save();
    ctx.translate(x + 16, y + 16);
    ctx.scale(128 / 24, 128 / 24);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const stroke = new Path2D(ICONS[name]);
    for (const [color, width] of /** @type {[string, number][]} */ ([['#00ff00', 4.5], ['#ff0000', 2]])) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(stroke);
    }
    ctx.restore();
    icons[name] = [x / LEAF, y / SHEET_HEIGHT, (x + CELL_ICON) / LEAF, (y + CELL_ICON) / SHEET_HEIGHT];
  });
  const sprites = paintSprites(ctx, LEAF, SHEET_HEIGHT, 1024, theme);
  return { sheet, glyphs, icons, sprites };
}

/** Tudo the that vive in sign and disappears with the contexto: programa, buffers of two lists and textura of sheet. */
function assembleSign(gl, sheet, theme = THEME_STANDARD) {
  const programa = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(programa, shader);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa));
  gl.useProgram(programa);

  // A piece per instance: the buffer has at pieces inteiras, as the Rust at grava. Are two lists: fixa and alive.
  const newList = () => {
    const list = { vao: gl.createVertexArray(), buffer: gl.createBuffer(), count: 0 };
    gl.bindVertexArray(list.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, list.buffer);
    const atributo = (name, count, type, normalizado, deslocamento) => {
      const onde = gl.getAttribLocation(programa, name);
      gl.enableVertexAttribArray(onde);
      gl.vertexAttribPointer(onde, count, type, normalizado, SIZE, deslocamento);
      gl.vertexAttribDivisor(onde, 1);
    };
    atributo('cel', 4, gl.FLOAT, false, 0);
    atributo('px', 4, gl.FLOAT, false, 16);
    atributo('p', 4, gl.FLOAT, false, 32);
    atributo('color', 4, gl.UNSIGNED_BYTE, true, 48);
    // The shape is one integer without signal: goes as integer, not as point flutuante.
    const shape = gl.getAttribLocation(programa, 'shape');
    gl.enableVertexAttribArray(shape);
    gl.vertexAttribIPointer(shape, 1, gl.UNSIGNED_INT, SIZE, 52);
    gl.vertexAttribDivisor(shape, 1);
    return list;
  };
  const [fixa, alive] = [newList(), newList()];
  const send = (list, bytes, use) => {
    list.count = bytes.length / SIZE;
    if (withoutDrawing) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, list.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, bytes, use);
  };

  const uniforme = (name) => gl.getUniformLocation(programa, name);
  const [origin, zoom, dpr, screen, night] = ['origin', 'zoom', 'dpr', 'screen', 'night'].map(uniforme);
  const background = THEMES[themeValid(theme)].background;
  gl.clearColor(parseInt(background.slice(1, 3), 16) / 255, parseInt(background.slice(3, 5), 16) / 255, parseInt(background.slice(5, 7), 16) / 255, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // The sheet goes to the sign one time, premultiplicada, with mipmaps; the unit 0 is the standard.
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(uniforme('sheet'), 0);
  return { fixa, alive, send, origin, zoom, dpr, screen, night, texture };
}

/**
 * Creates the drawing over the contexto WebGL2 of canvas. `bridge` is the of own page (bridge.js).
 * `cena(mensagem)` sends one message to Rust; `draw(view, medidas)` draws the frame.
 * `aoRestaurar` pede one frame new after that the sign returns the contexto perdido.
 */
/** @param {WebGL2RenderingContext} gl @param {HTMLCanvasElement} canvas @param {Bridge} bridge @param {() => void} toRestaurar @param {string} [themeInitial] @returns {Renderer} */
export function createRenderer(gl, canvas, bridge, toRestaurar, themeInitial = THEME_STANDARD) {
  let theme = themeValid(themeInitial);
  let spriteMode = readSpriteMode();
  let atlasGeneration = 0;
  let { sheet, glyphs, icons, sprites } = assembleSheet(theme);
  // Nulo while the contexto is perdido.
  let sign = assembleSign(gl, sheet, theme);
  canvas.addEventListener('webglcontextlost', (event) => {
    // Without this the browser not returns the contexto.
    event.preventDefault();
    sign = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    sign = assembleSign(gl, sheet, theme);
    // The list fixa of Rust continues in_force: is only mandar of new.
    sign.send(sign.fixa, bridge.list(0), gl.STATIC_DRAW);
    toRestaurar();
  });

  /** Sends the message to Rust; error becomes exception, because the cena not can stay by the half. */
  const scene = (/** @type {SceneMessage} */ message) => {
    const error = bridge.scene(message);
    if (error) throw new Error(error);
  };
  scene({ op: 'atlas', glyphs, icons, sprites });

  const uploadSheet = () => {
    if (!sign) return;
    gl.bindTexture(gl.TEXTURE_2D, sign.texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  // Modo image (#200): swaps only the region of sprites of the leaf by the atlas of the
  // tema; failure of download/formato keeps the procedural (fallback).
  const applyImageAtlas = () => {
    const generation = ++atlasGeneration;
    if (spriteMode !== 'image') {
      document.body.dataset.sprites = 'procedural';
      return;
    }
    loadSpriteAtlas(theme).then((bitmap) => {
      if (generation !== atlasGeneration || spriteMode !== 'image') return;
      if (!bitmap) {
        console.warn('image atlas unavailable; continuing procedural');
        document.body.dataset.sprites = 'procedural';
        return;
      }
      const ctx = sheet.getContext('2d');
      ctx.clearRect(0, SPRITES_Y, LEAF, SHEET_HEIGHT - SPRITES_Y);
      ctx.drawImage(bitmap, 0, SPRITES_Y, LEAF, SHEET_HEIGHT - SPRITES_Y, 0, SPRITES_Y, LEAF, SHEET_HEIGHT - SPRITES_Y);
      bitmap.close?.();
      uploadSheet();
      document.body.dataset.sprites = 'imagem';
      toRestaurar();
    });
  };
  applyImageAtlas();

  return {
    scene,
    /** Repinta the sheet in theme new and swap the textura: the city not reinicia. */
    swapTheme(next) {
      theme = themeValid(next);
      ({ sheet, glyphs, icons, sprites } = assembleSheet(theme));
      scene({ op: 'atlas', glyphs, icons, sprites });
      const background = THEMES[theme].background;
      gl.clearColor(parseInt(background.slice(1, 3), 16) / 255, parseInt(background.slice(3, 5), 16) / 255, parseInt(background.slice(5, 7), 16) / 255, 1);
      uploadSheet();
      applyImageAtlas();
    },
    /** Swaps procedural × image without restarting the city; image is the default. */
    setSpriteMode(next) {
      spriteMode = next === 'image' ? 'image' : 'procedural';
      storeSpriteMode(spriteMode);
      if (spriteMode === 'image') return applyImageAtlas();
      atlasGeneration++;
      ({ sheet, glyphs, icons, sprites } = assembleSheet(theme));
      scene({ op: 'atlas', glyphs, icons, sprites });
      uploadSheet();
      document.body.dataset.sprites = 'procedural';
      toRestaurar();
    },
    spriteMode: () => spriteMode,
    /** Sends the grid of city to Rust, that the stores for the message `map`. */
    grid: (g) => bridge.gridOfRenderer(g),
    /** Atualiza the cars with the flow of today. */
    cars(flow) {
      const error = bridge.cars(flow);
      if (error) throw new Error(error);
    },
    drawn: () => bridge.drawn(),
    /** `view` has x, y and z (center in cells and zoom in pixels CSS per cell). */
    draw(view, { width, height, dpr: scale, now, withoutMovement }) {
      if (!sign) return 0;
      const { fixa, alive, send, origin, zoom, dpr, screen, night } = sign;
      const bits = bridge.frame(view, width, height, scale, now, withoutMovement);
      if (bits & 1) send(fixa, bridge.list(0), gl.STATIC_DRAW);
      send(alive, bridge.list(1), gl.DYNAMIC_DRAW);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // Origin and zoom in pixels of device, the origin arredondada for not tremer the map.
      gl.uniform2f(origin, Math.round((width / 2 - view.x * view.z) * scale), Math.round((height / 2 - view.y * view.z) * scale));
      gl.uniform1f(zoom, view.z * scale);
      gl.uniform1f(dpr, scale);
      gl.uniform2f(screen, canvas.width, canvas.height);
      gl.uniform1f(night, document.body.classList.contains('night') ? 1.0 : 0.0);
      if (!withoutDrawing) for (const list of [fixa, alive]) {
        gl.bindVertexArray(list.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.count);
      }
      return bits;
    },
  };
}
