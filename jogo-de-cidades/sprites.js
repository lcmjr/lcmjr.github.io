// Folha procedural de sprites 2.5D ilustrados (zero dependências externas).
// Cada sprite é pintado em uma célula de 160 × 160 px com projeção oblíqua (fachada + telhado + sombra).
import { desenhosLotes } from './sprites-lotes.js?v=6932ac9';
import { desenhosServicos } from './sprites-servicos.js?v=6932ac9';
import { desenhosVeiculos } from './sprites-veiculos.js?v=6932ac9';
import { corDoTema, detalheDoTema, temaValido, TEMA_PADRAO } from './temas.js?v=6932ac9';

let temaAtual = TEMA_PADRAO;
const cor = (c) => corDoTema(c, temaAtual);

const CELL = 160;
const PAD = 4;

/** Caixa 2.5D: sombra projetada SE (sol NW), fachada frontal com janelas e telhado/topo. */
function caixa25d(ctx, x, y, w, d, h, { parede, sombra, teto, borda = '#1e242b', janelas = 0, corJanela = '#fef08a', faixas = false }) {
  ctx.fillStyle = 'rgba(10, 16, 22, 0.28)';
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w + h * 0.45, y + h * 0.35);
  ctx.lineTo(x + w + h * 0.45, y + d + h * 0.35);
  ctx.lineTo(x + h * 0.45, y + d + h * 0.35);
  ctx.lineTo(x, y + d);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = cor(parede);
  ctx.fillRect(x, y + d - h, w, h);
  ctx.fillStyle = cor(sombra);
  ctx.fillRect(x + w * 0.65, y + d - h, w * 0.35, h);

  if (janelas > 0 && h >= 14) {
    const linhas = Math.max(1, Math.floor((h - 6) / 10));
    const cols = Math.max(2, janelas);
    const jw = Math.max(3, (w - 10) / cols - 4);
    for (let r = 0; r < linhas; r++) {
      const jy = y + d - h + 4 + r * ((h - 8) / linhas);
      if (faixas) {
        ctx.fillStyle = cor(corJanela);
        ctx.fillRect(x + 4, jy, w - 8, 4);
      } else {
        for (let c = 0; c < cols; c++) {
          const jx = x + 5 + c * ((w - 10) / cols);
          ctx.fillStyle = ((r * 2 + c) % 3 === 0) ? cor('rgba(190,220,245,0.8)') : cor(corJanela);
          ctx.fillRect(jx, jy, jw, 5);
        }
      }
    }
  }

  ctx.fillStyle = cor(teto);
  ctx.fillRect(x, y - h, w, d);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x, y - h, w, 3);
  ctx.fillRect(x, y - h, 3, d);
  if (w >= 48 && d >= 32) {
    // Laje habitada: piso interno, parapeto e equipamento, em vez de
    // retangulo chapado. Posicoes derivadas do tamanho, sem aleatorio.
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.fillRect(x + 6, y - h + 6, w - 12, d - 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, y - h + 5, w - 10, d - 10);
    const ac = (ax, ay) => {
      ctx.fillStyle = 'rgba(226,232,240,0.92)';
      ctx.fillRect(ax, ay, 14, 10);
      ctx.strokeStyle = 'rgba(71,85,105,0.8)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(ax, ay, 14, 10);
      ctx.beginPath(); ctx.arc(ax + 7, ay + 5, 3.2, 0, Math.PI * 2); ctx.stroke();
    };
    if (w >= 72) ac(x + w - 24, y - h + 10);
    if (w >= 96 && d >= 44) ac(x + 10, y - h + d - 20);
    if (w >= 104 && d >= 52) {
      // Caixa d'agua de verdade: cilindro com tampa, sobre a laje.
      const cx = x + 18, cy = y - h + 16;
      ctx.fillStyle = 'rgba(10,16,22,0.25)';
      ctx.beginPath(); ctx.ellipse(cx + 3, cy + 5, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cor('#0284c7');
      ctx.beginPath(); ctx.ellipse(cx, cy, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cor('#38bdf8');
      ctx.beginPath(); ctx.ellipse(cx, cy - 2, 8, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Acento do tema preso a borda da laje, nao carimbado na celula.
  const acento = { neon: '#ff40c8', construtivista: '#c1271d', papel: 'rgba(255,252,244,0.95)', modernista: 'rgba(176,84,44,0.9)' }[temaAtual];
  ctx.fillStyle = acento;
  ctx.fillRect(x, y - h + d - 3, w, 3);

  if (h >= 22 && w >= 44) {
    ctx.fillStyle = 'rgba(30,20,16,0.55)';
    ctx.fillRect(x + w / 2 - 5, y + d - 13, 10, 13);
  }
  ctx.strokeStyle = cor(borda);
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y - h, w, d);
  ctx.strokeRect(x, y + d - h, w, h);
}

/** Telhado inclinado duas águas sobre uma caixa 2.5D. */
function telhadoDuasAguas(ctx, x, y, w, d, h, corClara, corEscura) {
  const ty = y - h;
  const pico = ty - 14;
  ctx.fillStyle = cor(corClara);
  ctx.beginPath();
  ctx.moveTo(x - 3, ty + d * 0.52);
  ctx.lineTo(x + w / 2, pico);
  ctx.lineTo(x + w + 3, ty + d * 0.52);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = cor(corEscura);
  ctx.beginPath();
  ctx.moveTo(x - 3, ty + d * 0.52);
  ctx.lineTo(x + w + 3, ty + d * 0.52);
  ctx.lineTo(x + w + 3, ty + d + 2);
  ctx.lineTo(x - 3, ty + d + 2);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(30,20,16,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 3, ty + d * 0.52);
  ctx.lineTo(x + w + 3, ty + d * 0.52);
  ctx.stroke();
}

/** Árvore frondosa 2.5D com sombra SE e camadas de copa. */
function arvore(ctx, cx, cy, r, paleta = ['#24522a', '#357338', '#529b47']) {
  ctx.fillStyle = 'rgba(8, 16, 10, 0.30)';
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.38, cy + r * 0.42, r * 0.95, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5c4028';
  ctx.fillRect(cx - r * 0.16, cy + r * 0.15, r * 0.32, r * 0.55);

  ctx.fillStyle = cor(paleta[0]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = cor(paleta[1]);
  ctx.beginPath();
  ctx.arc(cx - r * 0.16, cy - r * 0.18, r * 0.78, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = cor(paleta[2]);
  ctx.beginPath();
  ctx.arc(cx - r * 0.28, cy - r * 0.32, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

/** Quintal / calçada arredondada sob o edifício. */
function baseTerreno(ctx, corBase, borda = 'rgba(0,0,0,0.16)') {
  ctx.fillStyle = cor(corBase);
  ctx.beginPath();
  ctx.roundRect(10, 44, 140, 106, 12);
  ctx.fill();
  ctx.strokeStyle = cor(borda);
  ctx.lineWidth = 2;
  ctx.stroke();
}

const DESENHOS = {
  arvore_0(ctx) {
    arvore(ctx, 76, 86, 36);
    arvore(ctx, 108, 104, 22, ['#2b5c30', '#3f8041', '#60ab52']);
  },
  arvore_1(ctx) {
    for (const [x, y, r] of [[66, 98, 28], [100, 92, 24], [82, 72, 30]]) {
      arvore(ctx, x, y, r, ['#1d4528', '#2a6136', '#3e7f48']);
    }
  },
  arvore_2(ctx) {
    arvore(ctx, 80, 88, 34, ['#4b6b29', '#709638', '#9ec24e']);
    arvore(ctx, 54, 108, 18, ['#8a4b2a', '#b86838', '#e08e48']);
  },

  arvore_3(ctx) {
    // Pinheiro de cima: aneis concentricos de copa, como as outras arvores.
    arvore(ctx, 80, 92, 40, ['#173d24', '#1f5230', '#2c6b3e']);
    ctx.strokeStyle = 'rgba(23,61,36,0.65)';
    ctx.lineWidth = 3;
    for (const r of [30, 21, 12]) {
      ctx.beginPath(); ctx.arc(80, 92, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#5c4028';
    ctx.beginPath(); ctx.arc(80, 92, 4, 0, Math.PI * 2); ctx.fill();
  },
  arvore_4(ctx) {
    // Palmeira de cima: leque radial de folhas a partir do centro.
    ctx.fillStyle = 'rgba(8, 16, 10, 0.30)';
    ctx.beginPath(); ctx.ellipse(88, 102, 38, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3e8f4a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(80, 92);
      ctx.quadraticCurveTo(80 + Math.cos(a) * 26, 92 + Math.sin(a) * 22 - 4,
        80 + Math.cos(a) * 44, 92 + Math.sin(a) * 36 + 6);
      ctx.stroke();
    }
    ctx.fillStyle = '#6d4c2a';
    ctx.beginPath(); ctx.arc(80, 92, 7, 0, Math.PI * 2); ctx.fill();
  },
  arbusto_0(ctx) {
    arvore(ctx, 62, 104, 20, ['#2b5c30', '#3f8041', '#60ab52']);
    arvore(ctx, 100, 112, 16, ['#356b2e', '#4c8a3e', '#74b657']);
    ctx.fillStyle = '#f9a8d4';
    for (const [x, y] of [[54, 96], [72, 106], [96, 104], [108, 116]]) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  poste_0(ctx) {
    // Poste de cima: base, braco e lampada quente (acesa a noite no shader).
    ctx.fillStyle = 'rgba(8, 16, 10, 0.25)';
    ctx.beginPath(); ctx.ellipse(86, 102, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(62, 96); ctx.lineTo(100, 84); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(62, 96, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(254, 215, 120, 0.35)';
    ctx.beginPath(); ctx.arc(104, 82, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(104, 82, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(104, 82, 8, 0, Math.PI * 2); ctx.stroke();
  },
  ...desenhosLotes({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }),
  ...desenhosServicos({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }),
  ...desenhosVeiculos(),
};

/** Desenha um sprite só, na célula de 160 × 160 da origem do ctx.
    Devolve false se o nome não existe (quem chama usa o reserva). */
export function pintarSprite(ctx, nome, tema = TEMA_PADRAO) {
  const fn = DESENHOS[nome];
  if (!fn) return false;
  temaAtual = temaValido(tema);
  ctx.save();
  ctx.beginPath();
  ctx.rect(PAD, PAD, CELL - PAD * 2, CELL - PAD * 2);
  ctx.clip();
  fn(ctx);
  detalheDoTema(ctx, nome, temaAtual);
  ctx.restore();
  return true;
}

/**
 * Desenha todos os sprites 2.5D na metade inferior da folha (`inicioY`) e devolve o mapa nome -> [u0, v0, u1, v1].
 */
export function pintarSprites(ctx, largura, altura, inicioY, tema = TEMA_PADRAO) {
  temaAtual = temaValido(tema);
  const sprites = {};
  const cols = Math.floor(largura / CELL);
  Object.entries(DESENHOS).forEach(([nome, fn], n) => {
    const x = (n % cols) * CELL;
    const y = inicioY + Math.floor(n / cols) * CELL;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + PAD, y + PAD, CELL - PAD * 2, CELL - PAD * 2);
    ctx.clip();
    ctx.translate(x, y);
    fn(ctx);
    detalheDoTema(ctx, nome, temaAtual);
    ctx.restore();
    sprites[nome] = [
      (x + PAD) / largura,
      (y + PAD) / altura,
      (x + CELL - PAD) / largura,
      (y + CELL - PAD) / altura,
    ];
  });
  return sprites;
}
