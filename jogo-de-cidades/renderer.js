// Drawing of map by the sign (WebGL2). Receives the list of pieces of Rust and draws each one as rectangle.
// Not sabe of street, zone nem building: only of pieces, of camera and of sheet of letters and icons.
import { ICONS } from './icons.js?v=dc65166';
import { paintSprites } from './sprites.js?v=dc65166';
import { maqueteAnchors } from './sprites-maquete.js?v=dc65166';
import { THEMES, themeValid, THEME_STANDARD } from './themes.js?v=dc65166';
import { readSpriteMode, storeSpriteMode, loadSpriteAtlas, SPRITES_Y } from './sprite-atlas.js?v=dc65166';
import { VERTEX, FRAGMENT } from './renderer-shaders.js?v=dc65166';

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
  // Maquete Viva: Rust needs the theme and sprite anchors (drawn box
  // larger than the footprint, layer north->south); older themes send
  // neither and keep the classic contract.
  const sendAtlas = () => scene({
    op: 'atlas', glyphs, icons, sprites,
    theme: theme === 'maquete' ? 'maquete' : '',
    anchors: theme === 'maquete' ? maqueteAnchors() : {},
  });
  sendAtlas();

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
      if (theme === 'maquete') {
        // Anchored pieces also pack in the free top-right quadrant
        // (glyphs/icons keep the top-left); copy that region too.
        ctx.clearRect(LEAF / 2, 0, LEAF / 2, SPRITES_Y);
        ctx.drawImage(bitmap, LEAF / 2, 0, LEAF / 2, SPRITES_Y, LEAF / 2, 0, LEAF / 2, SPRITES_Y);
      }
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
      sendAtlas();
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
      sendAtlas();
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
