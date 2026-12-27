// Folha procedural de sprites 2.5D ilustrados (zero dependências externas).
// Cada sprite é pintado em uma célula de 160 × 160 px com projeção oblíqua (fachada + telhado + sombra).
import { desenhosLotes } from './sprites-lotes.js?v=906accd';
import { desenhosServicos } from './sprites-servicos.js?v=906accd';
import { desenhosVeiculos } from './sprites-veiculos.js?v=906accd';
import { corDoTema, detalheDoTema, temaValido, TEMA_PADRAO } from './temas.js?v=906accd';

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
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.fillRect(x + 6, y - h + 6, w - 12, d - 12);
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
    // Pinheiro: tronco e três cones empilhados.
    ctx.fillStyle = 'rgba(8, 16, 10, 0.30)';
    ctx.beginPath();
    ctx.ellipse(92, 132, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c4028';
    ctx.fillRect(76, 112, 8, 22);
    for (const [y, w, cor] of [[118, 62, '#1d4a2a'], [92, 50, '#256035'], [66, 36, '#2f7a42']]) {
      ctx.fillStyle = cor;
      ctx.beginPath();
      ctx.moveTo(80 - w / 2, y);
      ctx.lineTo(80 + w / 2, y);
      ctx.lineTo(80, y - 34);
      ctx.closePath();
      ctx.fill();
    }
  },
  arvore_4(ctx) {
    // Palmeira: tronco curvo e leque de folhas.
    ctx.fillStyle = 'rgba(8, 16, 10, 0.30)';
    ctx.beginPath();
    ctx.ellipse(94, 130, 32, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(74, 132);
    ctx.quadraticCurveTo(78, 92, 92, 62);
    ctx.stroke();
    ctx.strokeStyle = '#3e8f4a';
    ctx.lineWidth = 6;
    for (const [dx, dy] of [[-38, -14], [-24, -26], [0, -32], [26, -24], [38, -8], [30, 8]]) {
      ctx.beginPath();
      ctx.moveTo(92, 60);
      ctx.quadraticCurveTo(92 + dx * 0.6, 60 + dy, 92 + dx, 60 + dy + 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#6d4c2a';
    ctx.beginPath();
    ctx.arc(88, 64, 5, 0, Math.PI * 2);
    ctx.arc(97, 65, 5, 0, Math.PI * 2);
    ctx.fill();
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
    // Poste de iluminação: a lâmpada quente continua acesa à noite (shader).
    ctx.fillStyle = 'rgba(8, 16, 10, 0.25)';
    ctx.beginPath();
    ctx.ellipse(88, 140, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(76, 52, 6, 88);
    ctx.fillRect(76, 52, 34, 6);
    ctx.fillStyle = 'rgba(254, 215, 120, 0.35)';
    ctx.beginPath();
    ctx.arc(112, 66, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(112, 64, 8, 0, Math.PI * 2);
    ctx.fill();
  },
  ...desenhosLotes({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }),
  ...desenhosServicos({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }),
  ...desenhosVeiculos(),
};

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
