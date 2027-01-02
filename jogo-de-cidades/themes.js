// Temas visual (decision of Luiz: H1, H3 and H4; H2 outside).
// A theme is paleta + detail, not one game duplicado: the sprites procedurais
// continue the mesmos drawings, pintados through of corDoTema() in helpers
// compartilhados (box25d/roof/tree/base) and of detalheDoTema() per
// sprite. Menus follow road body[data-theme] in style.css. Cars receive only
// acabamento (glow/layer/band), without tap in drawing of front 2.5D.
// Chave versionada (v2): quem ja tinha um tema salvo (modernista) cairia
// nele para sempre e nunca veria o Maquete Viva nascer padrao -- o Luiz
// cobrou "cade a nova aparencia?". Com a chave nova, todo mundo cai no
// padrao novo uma vez e pode trocar de volta no seletor.
export const KEY_THEME = 'game-cities-theme-v2';
export const THEME_STANDARD = 'maquete';
// Theme names/descriptions are player text: shell.theme.* in the locale.
export const THEMES = {
  // Maquete Viva (padrao): arte imagem aprovada, fundo verde da referencia.
  maquete: { background: '#3f6b2f' },
  modernista: { background: '#24352a' },
  neon: { background: '#17142b' },
  paper: { background: '#efe6d4' },
  construtivista: { background: '#2b2118' },
};
/** @param {string | null | undefined} theme @returns {string} */
export const themeValid = (theme) => (theme != null && Object.hasOwn(THEMES, theme) ? theme : THEME_STANDARD);
export function readTheme() {
  try { return themeValid(localStorage.getItem(KEY_THEME)); } catch { return THEME_STANDARD; }
}
export function storeTheme(theme) {
  try { localStorage.setItem(KEY_THEME, themeValid(theme)); } catch { /* preferência é optional */ }
}

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
/** @param {string} color @returns {[number, number, number, number] | null} */
function rgbOf(color) {
  if (typeof color !== 'string') return null;
  const hex = color.match(/^#([0-9a-f]{6})$/i);
  if (hex) { const n = parseInt(hex[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, 1]; }
  const rgba = color.match(/^rgba?\(([^)]+)\)$/);
  if (rgba) { const p = rgba[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
  return null;
}
/** @param {readonly number[]} rgb @returns {[number, number, number]} */
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function ofHsl(h, s, l, a) {
  h = ((h % 1) + 1) % 1;
  const f = (n) => { const k = (n + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return `rgba(${clamp(f(0) * 255)},${clamp(f(8) * 255)},${clamp(f(4) * 255)},${a})`;
}

/** Recolore one color of drawing conforme the theme. Color unknown passes intacta. */
/** @param {string} color @param {string} theme @returns {string} */
export function colorOfTheme(color, theme) {
  // Maquete Viva: identidade -- a arte aprovada (e o pintor procedural de
  // reserva) nao recebe recoloracao nem carimbo.
  if (theme === 'maquete') return color;
  const rgb = rgbOf(color);
  if (!rgb) return color;
  let [h, s, l] = hsl(rgb);
  const a = rgb[3];
  if (theme === 'neon') {
    // Base dark azulada; color alive becomes neon, window hot becomes ciano/pink.
    if (l > 0.75 && s > 0.3) return h > 0.08 && h < 0.2 ? 'rgba(64,224,255,0.95)' : ofHsl(h, Math.min(1, s + 0.25), 0.72, a);
    l = 0.12 + l * 0.55; s = Math.min(1, s * 1.45 + 0.08);
    if (s < 0.18) h = 0.72;
  } else if (theme === 'construtivista') {
    // Cartaz: red domina, creme clareia, rest becomes black/golden.
    if (s < 0.16) return l > 0.55 ? 'rgba(243,231,205,' + a + ')' : 'rgba(26,22,20,' + a + ')';
    if (h < 0.06 || h > 0.95) { h = 0.995; s = 0.82; l = 0.32 + l * 0.28; }
    else if (h > 0.08 && h < 0.18) { h = 0.11; s = 0.85; l = 0.42 + l * 0.25; }
    else if (h > 0.2 && h < 0.48) { h = 0.3; s = 0.35; l = 0.22 + l * 0.3; }
    else { h = 0.995; s = 0.55; l = 0.25 + l * 0.3; }
  } else if (theme === 'paper') {
    // Pastel recortado: clareia, dessatura and achata the contraste.
    l = 0.38 + l * 0.5; s = s * 0.72;
  } else {
    // Modernista: aquece and firma the color (ceramic/concreto), without neon.
    if (h > 0.02 && h < 0.16) { s = Math.min(1, s * 1.18 + 0.04); l = Math.min(0.82, l * 1.02); }
    else s = Math.min(1, s * 1.06);
  }
  return ofHsl(h, s, l, a);
}

/**
 * Acabamento per sprite, after of drawing base. Buildings/services earn the
 * signature of theme; cars earn only acabamento; pedestrians stay with the
 * front of personalidade.
 */
/** @param {CanvasRenderingContext2D} ctx @param {string} name @param {string} theme */
export function detailOfTheme(ctx, name, theme) {
  if (theme === 'maquete') return;
  if (name.startsWith('ped_')) return;
  const vehicle = name.startsWith('veh_');
  ctx.save();
  // Vehicle top-down vertical (`_s`/`_n`) is the drawing girado: the acabamento
  // turns beside, otherwise the band of theme atravessa the car deitado.
  if (vehicle && (name.endsWith('_s') || name.endsWith('_n'))) {
    ctx.translate(80, 80);
    ctx.rotate(name.endsWith('_s') ? Math.PI / 2 : -Math.PI / 2);
    ctx.translate(-80, -80);
  }
  // Predio not receives carimbo in position fixa: the identidade of theme comes
  // of paleta (corDoTema) and of acabamento in geometria (box25d).
  // Only the vehicle earns acabamento, stuck to drawing of it.
  if (vehicle) {
    if (theme === 'neon') {
      ctx.fillStyle = 'rgba(255,64,200,0.35)';
      ctx.beginPath(); ctx.ellipse(80, 102, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(64,224,255,0.8)'; ctx.fillRect(34, 98, 92, 3);
    } else if (theme === 'construtivista') {
      ctx.fillStyle = 'rgba(193,39,29,0.92)';
      ctx.beginPath();
      ctx.moveTo(30, 96); ctx.lineTo(130, 64); ctx.lineTo(130, 76); ctx.lineTo(30, 108);
      ctx.closePath(); ctx.fill();
    } else if (theme === 'paper') {
      ctx.strokeStyle = 'rgba(255,252,244,0.95)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(24, 52, 112, 56, 14); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,248,235,0.55)'; ctx.fillRect(36, 66, 88, 3);
    }
  }
  ctx.restore();
}
