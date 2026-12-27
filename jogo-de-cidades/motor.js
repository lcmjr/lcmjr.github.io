// Desenho do mapa pela placa (WebGL2). Recebe a lista de peças do Rust e desenha cada uma como retângulo.
// Não sabe de rua, zona nem prédio: só de peças, de câmera e da folha de letras e ícones.
import { ICONES } from './icones.js?v=906accd';
import { pintarSprites } from './sprites.js?v=906accd';
import { TEMAS, temaValido, TEMA_PADRAO } from './temas.js?v=906accd';

// `?semdesenho` não manda nada à placa: só os testes de painel usam, sem custo de desenho.
const semDesenho = new URLSearchParams(location.search).has('semdesenho');
/** Bytes por peça, como em `web/src/motor/lista.rs`. */
const TAMANHO = 56;
/** Letras da folha, na ordem da grade de 21 colunas. Só os caracteres que o mapa e as siglas usam. */
const LETRAS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ!.,+-%/$ '];
const FOLHA = 2048;
const FOLHA_ALTURA = 4096;
const CELULA_LETRA = 96;
const CELULA_ICONE = 160;

// Um quadrado por peça: os quatro cantos saem de gl_VertexID (0, 1, 2, 3 em tira).
// A caixa vai do canto `a` ao canto `b`; o traço (forma 5) cresce meia espessura para cada lado.
const VERTICE = `#version 300 es
in vec4 cel;
in vec4 px;
in vec4 p;
in vec4 cor;
in uint forma;
uniform vec2 origem;
uniform float zoom;
uniform float dpr;
uniform vec2 tela;
flat out uint vForma;
flat out vec4 vP;
flat out vec2 vLo;
flat out vec2 vHi;
flat out vec2 vA;
flat out vec2 vB;
out vec2 vPos;
out vec4 vCor;
out vec2 vUv;
void main() {
  vec2 canto = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 a = origem + cel.xy * zoom + px.xy * dpr;
  vec2 b = origem + (cel.xy + cel.zw) * zoom + (px.xy + px.zw) * dpr;
  vec2 lo = min(a, b);
  vec2 hi = max(a, b);
  float folga = forma == 5u ? p.x * dpr * 0.5 + 1.0 : 0.0;
  vec2 pos = mix(lo - folga, hi + folga, canto);
  gl_Position = vec4(pos.x / tela.x * 2.0 - 1.0, 1.0 - pos.y / tela.y * 2.0, 0.0, 1.0);
  vPos = pos;
  vLo = lo;
  vHi = hi;
  vA = a;
  vB = b;
  vForma = forma;
  // Espessuras e tracejados vêm em pixels CSS; o resto (lado, repetições, posição na folha) vem como está.
  vP = forma == 2u || forma == 5u || forma == 7u ? p * dpr : p;
  vUv = mix(p.xy, p.zw, canto);
  vCor = cor;
}`;

// Cobertura de 1 px na borda: 1 por dentro, 0 por fora. Só as formas 2, 5, 6 e 8 são suavizadas.
const FRAGMENTO = `#version 300 es
precision highp float;
flat in uint vForma;
flat in vec4 vP;
flat in vec2 vLo;
flat in vec2 vHi;
flat in vec2 vA;
flat in vec2 vB;
in vec2 vPos;
in vec4 vCor;
in vec2 vUv;
uniform sampler2D folha;
uniform float noite;
out vec4 saida;
float suave(float d) {
  return clamp(d + 0.5, 0.0, 1.0);
}
vec4 comNoite(vec4 c) {
  if (noite > 0.5 && c.a > 0.0) {
    vec3 u = c.rgb / c.a;
    if (!(u.r > 0.88 && u.g > 0.78 && u.b < 0.76 && (u.r - u.b) > 0.18)) c.rgb *= vec3(0.58, 0.65, 0.85);
  }
  return c;
}
void main() {
  vec2 s = vHi - vLo;
  vec2 q = vPos - vLo;
  if (vForma == 9u) {
    vec4 t = texture(folha, vUv);
    if (t.a <= 0.01) discard;
    saida = comNoite(vec4(t.rgb * vCor.rgb * vCor.a, t.a * vCor.a));
    return;
  }
  if (vForma == 3u || vForma == 4u) {
    // Letra ou ícone da folha, já premultiplicada: o vermelho é o desenho; o verde, o contorno (só na forma 4).
    vec4 t = texture(folha, vUv);
    float a = (vForma == 3u ? t.r : t.r + t.g) * vCor.a;
    if (a <= 0.0) discard;
    vec3 contorno = vForma == 4u ? vec3(17.0 / 255.0) * t.g : vec3(0.0);
    saida = comNoite(vec4((vCor.rgb * t.r + contorno) * vCor.a, a));
    return;
  }
  float cov = 1.0;
  if (vForma == 5u) {
    // Traço de A a B com pontas retas, como o stroke do canvas.
    vec2 ab = vB - vA;
    float len = max(length(ab), 1e-6);
    vec2 u = ab / len;
    vec2 d = vPos - vA;
    float ao = dot(d, u);
    cov = suave(vP.x * 0.5 - abs(d.x * u.y - d.y * u.x)) * suave(min(ao, len - ao));
  } else if (vForma == 7u) {
    // Contorno por dentro: a faixa de espessura junto às bordas, com tracejado pelo perímetro (sem suavizar).
    float e = vP.x;
    float borda = min(min(q.x, s.x - q.x), min(q.y, s.y - q.y));
    cov = borda < e ? 1.0 : 0.0;
    if (vP.y > 0.0 && vP.z > 0.0) {
      // Perímetro a partir do canto superior esquerdo, no sentido do relógio (como o strokeRect).
      float dT = q.y, dR = s.x - q.x, dB = s.y - q.y, dL = q.x;
      float arco;
      if (dT <= dR && dT <= dB && dT <= dL) arco = q.x;
      else if (dR <= dB && dR <= dL) arco = s.x + q.y;
      else if (dB <= dL) arco = s.x + s.y + (s.x - q.x);
      else arco = 2.0 * s.x + s.y + (s.y - q.y);
      if (mod(arco, vP.y + vP.z) >= vP.y) cov = 0.0;
    }
  }
  if (vForma == 2u) {
    // Disco ou aro: a distância ao centro; com aro, só a faixa de espessura junto à borda.
    vec2 c = vLo + s * 0.5;
    float r = min(s.x, s.y) * 0.5;
    float d = length(vPos - c);
    cov = suave(r - d);
    if (vP.x > 0.0) cov *= suave(d - (r - vP.x));
    // Tracejado pelo meio do aro, a partir da direita, no sentido do relógio (como o arc do canvas).
    if (vP.y > 0.0 && vP.z > 0.0) {
      float arco = mod(atan(vPos.y - c.y, vPos.x - c.x), 6.28318531) * (r - vP.x * 0.5);
      if (mod(arco, vP.y + vP.z) >= vP.y) cov = 0.0;
    }
  } else if (vForma == 6u) {
    // Água do telhado: um dos quatro triângulos, do canto ao centro. Os lados são espelhados e girados
    // até caírem no triângulo de cima (0 cima, 1 esquerda, 2 direita, 3 baixo).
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
  } else if (vForma == 8u) {
    // Listras de obra: retas de 45° em u + v, a cada lado / repetições, com traço de lado / 12.
    float passo = s.x / vP.x;
    float r = mod(q.x + q.y, passo);
    cov = suave(s.x / 24.0 - min(r, passo - r) / sqrt(2.0));
  }
  if (cov <= 0.0) discard;
  saida = comNoite(vec4(vCor.rgb * vCor.a, vCor.a) * cov);
}`;

/**
 * A folha de letras e ícones, desenhada uma vez com a fonte do sistema e os traços de `icones.js`.
 * Letras: célula de 96 px, fonte de 64 px, contorno verde e desenho vermelho. Ícones: célula de 160 px,
 * com 16 px de folga. Devolve a folha e as posições (u0, v0, u1, v1) para o Rust, e o avanço de cada letra.
 */
function montarFolha(tema = TEMA_PADRAO) {
  const folha = document.createElement('canvas');
  folha.width = FOLHA;
  folha.height = FOLHA_ALTURA;
  const ctx = folha.getContext('2d');
  const glifos = {};
  ctx.font = '700 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  LETRAS.forEach((letra, n) => {
    const [x, y] = [(n % 21) * CELULA_LETRA, Math.floor(n / 21) * CELULA_LETRA];
    ctx.strokeStyle = '#00ff00';
    ctx.strokeText(letra, x + CELULA_LETRA / 2, y + CELULA_LETRA / 2);
    ctx.fillStyle = '#ff0000';
    ctx.fillText(letra, x + CELULA_LETRA / 2, y + CELULA_LETRA / 2);
    glifos[letra] = [x / FOLHA, y / FOLHA_ALTURA, (x + CELULA_LETRA) / FOLHA, (y + CELULA_LETRA) / FOLHA_ALTURA, ctx.measureText(letra).width / 64];
  });
  // Os ícones começam na linha seguinte às letras, alinhada à célula de ícone.
  const inicio = Math.ceil((Math.ceil(LETRAS.length / 21) * CELULA_LETRA) / CELULA_ICONE) * CELULA_ICONE;
  const icones = {};
  Object.keys(ICONES).forEach((nome, n) => {
    const [x, y] = [(n % 12) * CELULA_ICONE, inicio + Math.floor(n / 12) * CELULA_ICONE];
    ctx.save();
    ctx.translate(x + 16, y + 16);
    ctx.scale(128 / 24, 128 / 24);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const traco = new Path2D(ICONES[nome]);
    for (const [cor, largura] of [['#00ff00', 4.5], ['#ff0000', 2]]) {
      ctx.strokeStyle = cor;
      ctx.lineWidth = largura;
      ctx.stroke(traco);
    }
    ctx.restore();
    icones[nome] = [x / FOLHA, y / FOLHA_ALTURA, (x + CELULA_ICONE) / FOLHA, (y + CELULA_ICONE) / FOLHA_ALTURA];
  });
  const sprites = pintarSprites(ctx, FOLHA, FOLHA_ALTURA, 1024, tema);
  return { folha, glifos, icones, sprites };
}

/** Tudo o que vive na placa e some com o contexto: programa, buffers das duas listas e textura da folha. */
function montarPlaca(gl, folha, tema = TEMA_PADRAO) {
  const programa = gl.createProgram();
  for (const [tipo, fonte] of [
    [gl.VERTEX_SHADER, VERTICE],
    [gl.FRAGMENT_SHADER, FRAGMENTO],
  ]) {
    const shader = gl.createShader(tipo);
    gl.shaderSource(shader, fonte);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(programa, shader);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa));
  gl.useProgram(programa);

  // Uma peça por instância: o buffer tem as peças inteiras, como o Rust as grava. São duas listas: fixa e viva.
  const novaLista = () => {
    const lista = { vao: gl.createVertexArray(), buffer: gl.createBuffer(), quantos: 0 };
    gl.bindVertexArray(lista.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, lista.buffer);
    const atributo = (nome, quantos, tipo, normalizado, deslocamento) => {
      const onde = gl.getAttribLocation(programa, nome);
      gl.enableVertexAttribArray(onde);
      gl.vertexAttribPointer(onde, quantos, tipo, normalizado, TAMANHO, deslocamento);
      gl.vertexAttribDivisor(onde, 1);
    };
    atributo('cel', 4, gl.FLOAT, false, 0);
    atributo('px', 4, gl.FLOAT, false, 16);
    atributo('p', 4, gl.FLOAT, false, 32);
    atributo('cor', 4, gl.UNSIGNED_BYTE, true, 48);
    // A forma é um inteiro sem sinal: vai como inteiro, não como ponto flutuante.
    const forma = gl.getAttribLocation(programa, 'forma');
    gl.enableVertexAttribArray(forma);
    gl.vertexAttribIPointer(forma, 1, gl.UNSIGNED_INT, TAMANHO, 52);
    gl.vertexAttribDivisor(forma, 1);
    return lista;
  };
  const [fixa, viva] = [novaLista(), novaLista()];
  const enviar = (lista, bytes, uso) => {
    lista.quantos = bytes.length / TAMANHO;
    if (semDesenho) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, lista.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, bytes, uso);
  };

  const uniforme = (nome) => gl.getUniformLocation(programa, nome);
  const [origem, zoom, dpr, tela, noite] = ['origem', 'zoom', 'dpr', 'tela', 'noite'].map(uniforme);
  const fundo = TEMAS[temaValido(tema)].fundo;
  gl.clearColor(parseInt(fundo.slice(1, 3), 16) / 255, parseInt(fundo.slice(3, 5), 16) / 255, parseInt(fundo.slice(5, 7), 16) / 255, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // A folha vai à placa uma vez, premultiplicada, com mipmaps; a unidade 0 é a padrão.
  const textura = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textura);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, folha);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(uniforme('folha'), 0);
  return { fixa, viva, enviar, origem, zoom, dpr, tela, noite, textura };
}

/**
 * Cria o desenho sobre o contexto WebGL2 do canvas. `ponte` é a da própria página (ponte.js).
 * `cena(mensagem)` manda uma mensagem ao Rust; `desenhar(vista, medidas)` desenha o quadro.
 * `aoRestaurar` pede um quadro novo depois que a placa devolve o contexto perdido.
 */
export function criarMotor(gl, canvas, ponte, aoRestaurar, temaInicial = TEMA_PADRAO) {
  let tema = temaValido(temaInicial);
  let { folha, glifos, icones, sprites } = montarFolha(tema);
  // Nulo enquanto o contexto está perdido.
  let placa = montarPlaca(gl, folha, tema);
  canvas.addEventListener('webglcontextlost', (evento) => {
    // Sem isto o navegador não devolve o contexto.
    evento.preventDefault();
    placa = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    placa = montarPlaca(gl, folha, tema);
    // A lista fixa do Rust continua valendo: é só mandar de novo.
    placa.enviar(placa.fixa, ponte.lista(0), gl.STATIC_DRAW);
    aoRestaurar();
  });

  /** Manda a mensagem ao Rust; erro vira exceção, porque a cena não pode ficar pela metade. */
  const cena = (mensagem) => {
    const erro = ponte.cena(mensagem);
    if (erro) throw new Error(erro);
  };
  cena({ op: 'atlas', glifos, icones, sprites });

  return {
    cena,
    /** Repinta a folha no tema novo e troca a textura: a cidade não reinicia. */
    trocarTema(novo) {
      tema = temaValido(novo);
      ({ folha, glifos, icones, sprites } = montarFolha(tema));
      cena({ op: 'atlas', glifos, icones, sprites });
      if (!placa) return;
      const fundo = TEMAS[tema].fundo;
      gl.clearColor(parseInt(fundo.slice(1, 3), 16) / 255, parseInt(fundo.slice(3, 5), 16) / 255, parseInt(fundo.slice(5, 7), 16) / 255, 1);
      gl.bindTexture(gl.TEXTURE_2D, placa.textura);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, folha);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    /** Manda a grade da cidade ao Rust, que a guarda para a mensagem `mapa`. */
    grade: (g) => ponte.gradeDoMotor(g),
    /** Atualiza os carros com o fluxo de hoje. */
    carros(fluxo) {
      const erro = ponte.carros(fluxo);
      if (erro) throw new Error(erro);
    },
    desenhado: () => ponte.desenhado(),
    /** `vista` tem x, y e z (centro em células e zoom em pixels CSS por célula). */
    desenhar(vista, { largura, altura, dpr: escala, agora, semMovimento }) {
      if (!placa) return 0;
      const { fixa, viva, enviar, origem, zoom, dpr, tela, noite } = placa;
      const bits = ponte.quadro(vista, largura, altura, escala, agora, semMovimento);
      if (bits & 1) enviar(fixa, ponte.lista(0), gl.STATIC_DRAW);
      enviar(viva, ponte.lista(1), gl.DYNAMIC_DRAW);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // Origem e zoom em pixels do aparelho, a origem arredondada para não tremer o mapa.
      gl.uniform2f(origem, Math.round((largura / 2 - vista.x * vista.z) * escala), Math.round((altura / 2 - vista.y * vista.z) * escala));
      gl.uniform1f(zoom, vista.z * escala);
      gl.uniform1f(dpr, escala);
      gl.uniform2f(tela, canvas.width, canvas.height);
      gl.uniform1f(noite, document.body.classList.contains('noite') ? 1.0 : 0.0);
      if (!semDesenho) for (const lista of [fixa, viva]) {
        gl.bindVertexArray(lista.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lista.quantos);
      }
      return bits;
    },
  };
}
