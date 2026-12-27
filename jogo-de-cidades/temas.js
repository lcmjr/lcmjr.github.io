// Temas visuais (decisão do Luiz: H1, H3 e H4; H2 fora).
// Um tema é paleta + detalhe, não um jogo duplicado: os sprites procedurais
// continuam os mesmos desenhos, pintados através de corDoTema() nos helpers
// compartilhados (caixa25d/telhado/arvore/base) e de detalheDoTema() por
// sprite. Menus seguem via body[data-tema] no estilo.css. Carros recebem só
// acabamento (brilho/camada/faixa), sem tocar no desenho da frente 2.5D.
export const CHAVE_TEMA = 'jogo-cidades-tema';
export const TEMA_PADRAO = 'modernista';
export const TEMAS = {
  modernista: { nome: 'Modernista', descricao: 'Brasileiro limpo: cerâmica, cobogó e caixa d’água', fundo: '#24352a' },
  neon: { nome: 'Neon Retrô', descricao: 'Letreiro luminoso, pastel e noite controlada', fundo: '#17142b' },
  papel: { nome: 'Papel Brasileiro', descricao: 'Camadas recortadas e sombra suave', fundo: '#efe6d4' },
  construtivista: { nome: 'Construtivista', descricao: 'Cartaz soviético: vermelho, preto, creme e dourado', fundo: '#2b2118' },
};
export const temaValido = (tema) => (Object.hasOwn(TEMAS, tema) ? tema : TEMA_PADRAO);
export function lerTema() {
  try { return temaValido(localStorage.getItem(CHAVE_TEMA)); } catch { return TEMA_PADRAO; }
}
export function gravarTema(tema) {
  try { localStorage.setItem(CHAVE_TEMA, temaValido(tema)); } catch { /* preferência é opcional */ }
}

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
function rgbDe(cor) {
  if (typeof cor !== 'string') return null;
  const hex = cor.match(/^#([0-9a-f]{6})$/i);
  if (hex) { const n = parseInt(hex[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, 1]; }
  const rgba = cor.match(/^rgba?\(([^)]+)\)$/);
  if (rgba) { const p = rgba[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
  return null;
}
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function deHsl(h, s, l, a) {
  h = ((h % 1) + 1) % 1;
  const f = (n) => { const k = (n + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return `rgba(${clamp(f(0) * 255)},${clamp(f(8) * 255)},${clamp(f(4) * 255)},${a})`;
}

/** Recolore uma cor do desenho conforme o tema. Cor desconhecida passa intacta. */
export function corDoTema(cor, tema) {
  const rgb = rgbDe(cor);
  if (!rgb) return cor;
  let [h, s, l] = hsl(rgb);
  const a = rgb[3];
  if (tema === 'neon') {
    // Base escura azulada; cor viva vira neon, janela quente vira ciano/rosa.
    if (l > 0.75 && s > 0.3) return h > 0.08 && h < 0.2 ? 'rgba(64,224,255,0.95)' : deHsl(h, Math.min(1, s + 0.25), 0.72, a);
    l = 0.12 + l * 0.55; s = Math.min(1, s * 1.45 + 0.08);
    if (s < 0.18) h = 0.72;
  } else if (tema === 'construtivista') {
    // Cartaz: vermelho domina, creme clareia, resto vira preto/dourado.
    if (s < 0.16) return l > 0.55 ? 'rgba(243,231,205,' + a + ')' : 'rgba(26,22,20,' + a + ')';
    if (h < 0.06 || h > 0.95) { h = 0.995; s = 0.82; l = 0.32 + l * 0.28; }
    else if (h > 0.08 && h < 0.18) { h = 0.11; s = 0.85; l = 0.42 + l * 0.25; }
    else if (h > 0.2 && h < 0.48) { h = 0.3; s = 0.35; l = 0.22 + l * 0.3; }
    else { h = 0.995; s = 0.55; l = 0.25 + l * 0.3; }
  } else if (tema === 'papel') {
    // Pastel recortado: clareia, dessatura e achata o contraste.
    l = 0.38 + l * 0.5; s = s * 0.72;
  } else {
    // Modernista: aquece e firma a cor (cerâmica/concreto), sem neon.
    if (h > 0.02 && h < 0.16) { s = Math.min(1, s * 1.18 + 0.04); l = Math.min(0.82, l * 1.02); }
    else s = Math.min(1, s * 1.06);
  }
  return deHsl(h, s, l, a);
}

/**
 * Acabamento por sprite, depois do desenho base. Prédios/serviços ganham a
 * assinatura do tema; carros ganham só acabamento; pedestres ficam com a
 * frente de personalidade.
 */
export function detalheDoTema(ctx, nome, tema) {
  if (nome.startsWith('ped_')) return;
  const veiculo = nome.startsWith('veh_');
  ctx.save();
  // Veículo top-down vertical (`_s`/`_n`) é o desenho girado: o acabamento
  // gira junto, senão a faixa do tema atravessa o carro deitado.
  if (veiculo && (nome.endsWith('_s') || nome.endsWith('_n'))) {
    ctx.translate(80, 80);
    ctx.rotate(nome.endsWith('_s') ? Math.PI / 2 : -Math.PI / 2);
    ctx.translate(-80, -80);
  }
  if (tema === 'neon') {
    if (veiculo) {
      ctx.fillStyle = 'rgba(255,64,200,0.35)';
      ctx.beginPath(); ctx.ellipse(80, 102, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(64,224,255,0.8)'; ctx.fillRect(34, 98, 92, 3);
    } else if (!nome.startsWith('arvore') && !nome.startsWith('arbusto')) {
      // Letreiro neon na fachada + contorno luminoso do telhado.
      ctx.fillStyle = 'rgba(255,64,200,0.22)'; ctx.fillRect(38, 62, 84, 16);
      ctx.strokeStyle = '#ff40c8'; ctx.lineWidth = 2.5; ctx.strokeRect(38, 62, 84, 16);
      ctx.strokeStyle = 'rgba(64,224,255,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(28, 52); ctx.lineTo(132, 52); ctx.stroke();
    }
  } else if (tema === 'construtivista') {
    // Diagonal de cartaz + estrela vermelha; carro ganha faixa e estrela.
    ctx.fillStyle = 'rgba(193,39,29,0.92)';
    ctx.beginPath();
    if (veiculo) { ctx.moveTo(30, 96); ctx.lineTo(130, 64); ctx.lineTo(130, 76); ctx.lineTo(30, 108); }
    else { ctx.moveTo(16, 128); ctx.lineTo(144, 84); ctx.lineTo(144, 104); ctx.lineTo(16, 148); }
    ctx.closePath(); ctx.fill();
    const [cx, cy, r] = veiculo ? [80, 80, 11] : [80, 40, 15];
    ctx.fillStyle = '#c1271d'; ctx.strokeStyle = '#e8b04b'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 5, raio = i % 2 ? r * 0.45 : r;
      const [x, y] = [cx + raio * Math.cos(ang), cy + raio * Math.sin(ang)];
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (tema === 'papel') {
    // Camada de papel deslocada: borda branca e sombra suave sob o sprite.
    ctx.strokeStyle = 'rgba(255,252,244,0.95)'; ctx.lineWidth = veiculo ? 5 : 7;
    ctx.beginPath(); ctx.roundRect(veiculo ? 24 : 14, veiculo ? 52 : 22, veiculo ? 112 : 132, veiculo ? 56 : 122, 14); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,96,64,0.28)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(veiculo ? 28 : 18, veiculo ? 58 : 28, veiculo ? 112 : 132, veiculo ? 56 : 122, 14); ctx.stroke();
  } else if (!veiculo && !nome.startsWith('arvore') && !nome.startsWith('arbusto') && !nome.startsWith('poste')) {
    // Cobogó modernista: grade de furos na base da fachada.
    ctx.fillStyle = 'rgba(255,248,235,0.85)';
    for (let x = 42; x <= 112; x += 10) for (let y = 116; y <= 126; y += 10) {
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(176,84,44,0.9)'; ctx.fillRect(36, 108, 88, 4);
  } else if (veiculo) {
    ctx.fillStyle = 'rgba(255,248,235,0.55)'; ctx.fillRect(36, 66, 88, 3);
  }
  ctx.restore();
}
