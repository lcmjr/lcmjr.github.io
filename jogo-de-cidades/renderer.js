// Desenho of map pela sign (WebGL2). Recebe a list of peças of Rust e desenha each one como retângulo.
// Não sabe of street, zone nem prédio: só of peças, of câmera e of sheet of letters e ícones.
import { ICONS } from './icons.js?v=8cc445f';
import { paintSprites } from './sprites.js?v=8cc445f';
import { THEMES, themeValid, THEME_STANDARD } from './themes.js?v=8cc445f';

// `?semdesenho` não manda nada à sign: só os tests of panel usam, without cost of drawing.
const withoutDrawing = new URLSearchParams(location.search).has('semdesenho');
/** Bytes per peça, como in `web/src/renderer/list.rs`. */
const TAMANHO = 56;
/** Letras of sheet, in order of grid of 21 columns. Só os caracteres that o map e at siglas usam. */
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ!.,+-%/$ '];
const FOLHA = 2048;
const SHEET_HEIGHT = 4096;
const CELL_LETTER = 96;
const CELL_ICON = 160;

// Um squared per peça: os four cantos saem of gl_VertexID (0, 1, 2, 3 in removes).
// A treasury vai of corner `a` to corner `b`; o traço (shape 5) cresce meia espessura for each side.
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
  // Espessuras e tracejados vêm in pixels CSS; o resto (side, repetições, posição in sheet) vem como está.
  vP = shape == 2u || shape == 5u || shape == 7u ? p * dpr : p;
  vUv = mix(p.xy, p.zw, corner);
  vColor = color;
}`;

// Cobertura of 1 px in edge: 1 per inside, 0 per outside. Só at shapes 2, 5, 6 e 8 são suavizadas.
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
    // Letra ou ícone of sheet, já premultiplicada: o red é o drawing; o green, o contorno (só in shape 4).
    vec4 t = texture(sheet, vUv);
    float a = (vShape == 3u ? t.r : t.r + t.g) * vColor.a;
    if (a <= 0.0) discard;
    vec3 contorno = vShape == 4u ? vec3(17.0 / 255.0) * t.g : vec3(0.0);
    fragColor = withNight(vec4((vColor.rgb * t.r + contorno) * vColor.a, a));
    return;
  }
  float cov = 1.0;
  if (vShape == 5u) {
    // Traço of A a B with pontas retas, como o stroke of canvas.
    vec2 ab = vB - vA;
    float len = max(length(ab), 1e-6);
    vec2 u = ab / len;
    vec2 d = vPos - vA;
    float to = dot(d, u);
    cov = suave(vP.x * 0.5 - abs(d.x * u.y - d.y * u.x)) * suave(min(to, len - to));
  } else if (vShape == 7u) {
    // Contorno per inside: a band of espessura beside às bordas, with tracejado pelo perímetro (without suavizar).
    float e = vP.x;
    float edge = min(min(q.x, s.x - q.x), min(q.y, s.y - q.y));
    cov = edge < e ? 1.0 : 0.0;
    if (vP.y > 0.0 && vP.z > 0.0) {
      // Perímetro a partir of corner superior esquerdo, in direction of relógio (como o strokeRect).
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
    // Disco ou aro: a distância to center; with aro, só a band of espessura beside à edge.
    vec2 c = vLo + s * 0.5;
    float r = min(s.x, s.y) * 0.5;
    float d = length(vPos - c);
    cov = suave(r - d);
    if (vP.x > 0.0) cov *= suave(d - (r - vP.x));
    // Tracejado pelo environment of aro, a partir of right, in direction of relógio (como o arc of canvas).
    if (vP.y > 0.0 && vP.z > 0.0) {
      float arco = mod(atan(vPos.y - c.y, vPos.x - c.x), 6.28318531) * (r - vP.x * 0.5);
      if (mod(arco, vP.y + vP.z) >= vP.y) cov = 0.0;
    }
  } else if (vShape == 6u) {
    // Água of roof: one of four triângulos, of corner to center. Os sides são espelhados e girados
    // até caírem in triângulo of up (0 up, 1 left, 2 right, 3 low).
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
    // Listras of construction: retas of 45° in u + v, a each side / repetições, with traço of side / 12.
    float step = s.x / vP.x;
    float r = mod(q.x + q.y, step);
    cov = suave(s.x / 24.0 - min(r, step - r) / sqrt(2.0));
  }
  if (cov <= 0.0) discard;
  fragColor = withNight(vec4(vColor.rgb * vColor.a, vColor.a) * cov);
}`;

/**
 * A sheet of letters e ícones, desenhada one vez with a source of sistema e os traços of `icons.js`.
 * Letras: célula of 96 px, source of 64 px, contorno green e drawing red. Ícones: célula of 160 px,
 * with 16 px of folga. Devolve a sheet e at posições (u0, v0, u1, v1) for o Rust, e o avanço of each letter.
 */
function assembleSheet(theme = THEME_STANDARD) {
  const sheet = document.createElement('canvas');
  sheet.width = FOLHA;
  sheet.height = SHEET_HEIGHT;
  const ctx = sheet.getContext('2d');
  const glyphs = {};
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
    glyphs[letter] = [x / FOLHA, y / SHEET_HEIGHT, (x + CELL_LETTER) / FOLHA, (y + CELL_LETTER) / SHEET_HEIGHT, ctx.measureText(letter).width / 64];
  });
  // Os ícones começam in row next às letters, alinhada à célula of ícone.
  const start = Math.ceil((Math.ceil(LETTERS.length / 21) * CELL_LETTER) / CELL_ICON) * CELL_ICON;
  const icons = {};
  Object.keys(ICONS).forEach((name, n) => {
    const [x, y] = [(n % 12) * CELL_ICON, start + Math.floor(n / 12) * CELL_ICON];
    ctx.save();
    ctx.translate(x + 16, y + 16);
    ctx.scale(128 / 24, 128 / 24);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const traco = new Path2D(ICONS[name]);
    for (const [color, width] of [['#00ff00', 4.5], ['#ff0000', 2]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(traco);
    }
    ctx.restore();
    icons[name] = [x / FOLHA, y / SHEET_HEIGHT, (x + CELL_ICON) / FOLHA, (y + CELL_ICON) / SHEET_HEIGHT];
  });
  const sprites = paintSprites(ctx, FOLHA, SHEET_HEIGHT, 1024, theme);
  return { sheet, glyphs, icons, sprites };
}

/** Tudo o that vive in sign e some with o contexto: programa, buffers of two listas e textura of sheet. */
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

  // Uma peça per instância: o buffer tem at peças inteiras, como o Rust at grava. São two listas: fixa e alive.
  const newList = () => {
    const list = { vao: gl.createVertexArray(), buffer: gl.createBuffer(), count: 0 };
    gl.bindVertexArray(list.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, list.buffer);
    const atributo = (name, count, type, normalizado, deslocamento) => {
      const onde = gl.getAttribLocation(programa, name);
      gl.enableVertexAttribArray(onde);
      gl.vertexAttribPointer(onde, count, type, normalizado, TAMANHO, deslocamento);
      gl.vertexAttribDivisor(onde, 1);
    };
    atributo('cel', 4, gl.FLOAT, false, 0);
    atributo('px', 4, gl.FLOAT, false, 16);
    atributo('p', 4, gl.FLOAT, false, 32);
    atributo('color', 4, gl.UNSIGNED_BYTE, true, 48);
    // A shape é one integer without signal: vai como integer, não como point flutuante.
    const shape = gl.getAttribLocation(programa, 'shape');
    gl.enableVertexAttribArray(shape);
    gl.vertexAttribIPointer(shape, 1, gl.UNSIGNED_INT, TAMANHO, 52);
    gl.vertexAttribDivisor(shape, 1);
    return list;
  };
  const [fixa, alive] = [newList(), newList()];
  const send = (list, bytes, use) => {
    list.count = bytes.length / TAMANHO;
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

  // A sheet vai à sign one vez, premultiplicada, with mipmaps; a unit 0 é a padrão.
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
 * Cria o drawing over o contexto WebGL2 of canvas. `bridge` é a of própria página (bridge.js).
 * `cena(mensagem)` manda one mensagem to Rust; `draw(view, medidas)` desenha o frame.
 * `aoRestaurar` pede one frame new after that a sign devolve o contexto perdido.
 */
export function createRenderer(gl, canvas, bridge, toRestaurar, themeInitial = THEME_STANDARD) {
  let theme = themeValid(themeInitial);
  let { sheet, glyphs, icons, sprites } = assembleSheet(theme);
  // Nulo enquanto o contexto está perdido.
  let sign = assembleSign(gl, sheet, theme);
  canvas.addEventListener('webglcontextlost', (event) => {
    // Sem isto o navegador não devolve o contexto.
    event.preventDefault();
    sign = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    sign = assembleSign(gl, sheet, theme);
    // A list fixa of Rust continua valendo: é só mandar of new.
    sign.send(sign.fixa, bridge.list(0), gl.STATIC_DRAW);
    toRestaurar();
  });

  /** Manda a mensagem to Rust; error vira exceção, porque a cena não can stay pela half. */
  const scene = (message) => {
    const error = bridge.scene(message);
    if (error) throw new Error(error);
  };
  scene({ op: 'atlas', glyphs, icons, sprites });

  return {
    scene,
    /** Repinta a sheet in theme new e swap a textura: a city não reinicia. */
    swapTheme(next) {
      theme = themeValid(next);
      ({ sheet, glyphs, icons, sprites } = assembleSheet(theme));
      scene({ op: 'atlas', glyphs, icons, sprites });
      if (!sign) return;
      const background = THEMES[theme].background;
      gl.clearColor(parseInt(background.slice(1, 3), 16) / 255, parseInt(background.slice(3, 5), 16) / 255, parseInt(background.slice(5, 7), 16) / 255, 1);
      gl.bindTexture(gl.TEXTURE_2D, sign.texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    /** Manda a grid of city to Rust, that a guarda for a mensagem `map`. */
    grid: (g) => bridge.gridOfRenderer(g),
    /** Atualiza os cars with o flow of today. */
    cars(flow) {
      const error = bridge.cars(flow);
      if (error) throw new Error(error);
    },
    drawn: () => bridge.drawn(),
    /** `view` tem x, y e z (center in células e zoom in pixels CSS per célula). */
    draw(view, { width, height, dpr: scale, now, withoutMovement }) {
      if (!sign) return 0;
      const { fixa, alive, send, origin, zoom, dpr, screen, night } = sign;
      const bits = bridge.frame(view, width, height, scale, now, withoutMovement);
      if (bits & 1) send(fixa, bridge.list(0), gl.STATIC_DRAW);
      send(alive, bridge.list(1), gl.DYNAMIC_DRAW);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // Origem e zoom in pixels of aparelho, a origin arredondada for não tremer o map.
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
