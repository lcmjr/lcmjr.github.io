// WebGL2 shaders of the map renderer (one instanced quad per piece).
export const VERTEX = `#version 300 es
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
export const FRAGMENT = `#version 300 es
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
