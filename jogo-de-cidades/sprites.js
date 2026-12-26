// Folha procedural de sprites 2.5D ilustrados (zero dependências externas).
// Cada sprite é pintado em uma célula de 160 × 160 px com projeção oblíqua (fachada + telhado + sombra).
import { desenhosLotes } from './sprites-lotes.js?v=280fd21';
import { desenhosServicos } from './sprites-servicos.js?v=280fd21';
import { desenhosVeiculos } from './sprites-veiculos.js?v=280fd21';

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

  ctx.fillStyle = parede;
  ctx.fillRect(x, y + d - h, w, h);
  ctx.fillStyle = sombra;
  ctx.fillRect(x + w * 0.65, y + d - h, w * 0.35, h);

  if (janelas > 0 && h >= 14) {
    const linhas = Math.max(1, Math.floor((h - 6) / 10));
    const cols = Math.max(2, janelas);
    const jw = Math.max(3, (w - 10) / cols - 4);
    for (let r = 0; r < linhas; r++) {
      const jy = y + d - h + 4 + r * ((h - 8) / linhas);
      if (faixas) {
        ctx.fillStyle = corJanela;
        ctx.fillRect(x + 4, jy, w - 8, 4);
      } else {
        for (let c = 0; c < cols; c++) {
          const jx = x + 5 + c * ((w - 10) / cols);
          ctx.fillStyle = ((r + c) % 3 === 0) ? corJanela : 'rgba(220,238,255,0.75)';
          ctx.fillRect(jx, jy, jw, 5);
        }
      }
    }
  }

  ctx.fillStyle = teto;
  ctx.fillRect(x, y - h, w, d);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x, y - h, w, 3);
  ctx.fillRect(x, y - h, 3, d);
  if (w >= 48 && d >= 32) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.fillRect(x + 6, y - h + 6, w - 12, d - 12);
  }

  ctx.strokeStyle = borda;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y - h, w, d);
  ctx.strokeRect(x, y + d - h, w, h);
}

/** Telhado inclinado duas águas sobre uma caixa 2.5D. */
function telhadoDuasAguas(ctx, x, y, w, d, h, corClara, corEscura) {
  const ty = y - h;
  const pico = ty - 14;
  ctx.fillStyle = corClara;
  ctx.beginPath();
  ctx.moveTo(x - 3, ty + d * 0.52);
  ctx.lineTo(x + w / 2, pico);
  ctx.lineTo(x + w + 3, ty + d * 0.52);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = corEscura;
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

  ctx.fillStyle = paleta[0];
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = paleta[1];
  ctx.beginPath();
  ctx.arc(cx - r * 0.16, cy - r * 0.18, r * 0.78, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = paleta[2];
  ctx.beginPath();
  ctx.arc(cx - r * 0.28, cy - r * 0.32, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

/** Quintal / calçada arredondada sob o edifício. */
function baseTerreno(ctx, cor, borda = 'rgba(0,0,0,0.16)') {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.roundRect(10, 44, 140, 106, 12);
  ctx.fill();
  ctx.strokeStyle = borda;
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
  ...desenhosLotes({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }),
  ...desenhosServicos({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }),
  ...desenhosVeiculos(),
};

/**
 * Desenha todos os sprites 2.5D na metade inferior da folha (`inicioY`) e devolve o mapa nome -> [u0, v0, u1, v1].
 */
export function pintarSprites(ctx, largura, altura, inicioY) {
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
