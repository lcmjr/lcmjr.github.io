// Folha procedural de sprites 2.5D ilustrados (zero dependências externas).
// Cada sprite é pintado em uma célula de 160 × 160 px com projeção oblíqua (fachada + telhado + sombra).
import { desenhosServicos } from './sprites-servicos.js?v=cfa8d96';
import { desenhosVeiculos } from './sprites-veiculos.js?v=cfa8d96';

const CELL = 160;
const PAD = 4;

/** Caixa 2.5D: sombra projetada, fachada frontal com janelas e telhado/topo. */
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

/** Árvore frondosa 2.5D com sombra e camadas de copa. */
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

/** Quintal / calçada arredondada sob o edifício para quebrar a sensação de quadrado seco. */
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
  // === NATUREZA ===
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

  // === MORADIA ===
  casa_0(ctx) {
    baseTerreno(ctx, '#689c54');
    ctx.fillStyle = '#c8c2b4';
    ctx.fillRect(68, 118, 24, 30);
    caixa25d(ctx, 30, 74, 88, 52, 24, { parede: '#f2e8d5', sombra: '#d8cbb4', teto: '#c95d3e', janelas: 3 });
    telhadoDuasAguas(ctx, 30, 74, 88, 52, 24, '#d96b48', '#ad462a');
    ctx.fillStyle = '#7a3a26';
    ctx.fillRect(94, 42, 12, 18);
    arvore(ctx, 130, 118, 16);
  },
  casa_1(ctx) {
    baseTerreno(ctx, '#62964e');
    ctx.fillStyle = '#b9b4a8';
    ctx.fillRect(24, 114, 30, 34);
    caixa25d(ctx, 48, 72, 86, 54, 26, { parede: '#e6eef5', sombra: '#c6d4e0', teto: '#46749c', janelas: 3, corJanela: '#fde68a' });
    telhadoDuasAguas(ctx, 48, 72, 86, 54, 26, '#5889b2', '#355c7d');
    arvore(ctx, 34, 82, 15);
  },
  casa_2(ctx) {
    baseTerreno(ctx, '#6ca156');
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(104, 108, 34, 24, 5);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();
    caixa25d(ctx, 24, 68, 76, 58, 28, { parede: '#f8fafc', sombra: '#cbd5e1', teto: '#475569', janelas: 3, faixas: true, corJanela: '#7dd3fc' });
    ctx.fillStyle = '#b45309';
    ctx.fillRect(28, 44, 26, 48);
    arvore(ctx, 124, 72, 15);
  },
  casa_3(ctx) {
    baseTerreno(ctx, '#5f944d');
    caixa25d(ctx, 26, 76, 54, 48, 22, { parede: '#f5e2c4', sombra: '#d9c09c', teto: '#9c5a3c', janelas: 2 });
    caixa25d(ctx, 76, 82, 56, 46, 20, { parede: '#efe3d0', sombra: '#d4c3a9', teto: '#b36b43', janelas: 2 });
    telhadoDuasAguas(ctx, 26, 76, 54, 48, 22, '#b06844', '#854629');
    arvore(ctx, 126, 62, 14);
  },
  res2_0(ctx) {
    baseTerreno(ctx, '#5e8c50');
    caixa25d(ctx, 24, 68, 108, 62, 46, { parede: '#c47254', sombra: '#9c5339', teto: '#64748b', janelas: 5 });
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(42, 34, 34, 16);
    arvore(ctx, 134, 128, 13);
  },
  res2_1(ctx) {
    baseTerreno(ctx, '#669457');
    caixa25d(ctx, 26, 66, 104, 64, 50, { parede: '#ebe2cf', sombra: '#ccc0a8', teto: '#4e5d6c', janelas: 4, corJanela: '#fde047' });
    ctx.fillStyle = '#334155';
    ctx.fillRect(36, 26, 84, 42);
    arvore(ctx, 24, 128, 12);
  },
  res2_2(ctx) {
    baseTerreno(ctx, '#5c8a4f');
    caixa25d(ctx, 22, 68, 112, 60, 44, { parede: '#e2e8f0', sombra: '#94a3b8', teto: '#4d7c4f', janelas: 5, faixas: true, corJanela: '#bae6fd' });
    arvore(ctx, 56, 44, 11);
    arvore(ctx, 98, 48, 10);
  },
  res3_0(ctx) {
    baseTerreno(ctx, '#4f6356');
    caixa25d(ctx, 28, 76, 98, 56, 68, { parede: '#cbd5e1', sombra: '#8094ab', teto: '#475569', janelas: 5, corJanela: '#fef08a' });
    caixa25d(ctx, 48, 42, 54, 30, 14, { parede: '#94a3b8', sombra: '#64748b', teto: '#38bdf8', janelas: 0 });
  },
  res3_1(ctx) {
    baseTerreno(ctx, '#536b58');
    caixa25d(ctx, 22, 74, 56, 56, 64, { parede: '#e8dcc8', sombra: '#bfb097', teto: '#5c6b78', janelas: 3, corJanela: '#fde047' });
    caixa25d(ctx, 78, 82, 54, 52, 52, { parede: '#dfd3be', sombra: '#b5a58a', teto: '#4a5a68', janelas: 3, corJanela: '#fde047' });
  },
  res3_2(ctx) {
    baseTerreno(ctx, '#4b5e54');
    caixa25d(ctx, 26, 78, 102, 54, 72, { parede: '#3b5978', sombra: '#243a52', teto: '#334155', janelas: 6, faixas: true, corJanela: '#93c5fd' });
    arvore(ctx, 134, 130, 12);
  },

  // === COMÉRCIO ===
  loja_0(ctx) {
    baseTerreno(ctx, '#64748b');
    caixa25d(ctx, 24, 70, 108, 56, 28, { parede: '#f8fafc', sombra: '#cbd5e1', teto: '#475569', janelas: 4, corJanela: '#7dd3fc' });
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#ffffff';
      ctx.fillRect(26 + i * 17, 102, 17, 10);
    }
  },
  loja_1(ctx) {
    baseTerreno(ctx, '#5c6e80');
    caixa25d(ctx, 26, 68, 104, 56, 30, { parede: '#fef3c7', sombra: '#e5d39b', teto: '#2563eb', janelas: 4, corJanela: '#bae6fd' });
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0284c7' : '#e0f2fe';
      ctx.fillRect(30 + i * 19, 100, 19, 9);
    }
  },
  loja_2(ctx) {
    baseTerreno(ctx, '#58697a');
    caixa25d(ctx, 22, 68, 112, 58, 32, { parede: '#e2e8f0', sombra: '#94a3b8', teto: '#0f766e', janelas: 5, faixas: true, corJanela: '#fde047' });
  },
  com2_0(ctx) {
    baseTerreno(ctx, '#475569');
    caixa25d(ctx, 22, 70, 114, 60, 48, { parede: '#3b82f6', sombra: '#1d4ed8', teto: '#cbd5e1', janelas: 6, faixas: true, corJanela: '#e0f2fe' });
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(42, 34, 74, 34, 14);
    ctx.fill();
  },
  com2_1(ctx) {
    baseTerreno(ctx, '#475569');
    caixa25d(ctx, 24, 68, 108, 60, 52, { parede: '#f1f5f9', sombra: '#94a3b8', teto: '#1e3a5f', janelas: 5, corJanela: '#38bdf8' });
  },
  com3_0(ctx) {
    baseTerreno(ctx, '#334155');
    caixa25d(ctx, 22, 74, 112, 58, 64, { parede: '#0284c7', sombra: '#075985', teto: '#1e293b', janelas: 6, faixas: true, corJanela: '#bae6fd' });
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(46, 22, 64, 34);
  },
  esc_0(ctx) {
    baseTerreno(ctx, '#334155');
    caixa25d(ctx, 30, 80, 96, 52, 74, { parede: '#1e40af', sombra: '#172554', teto: '#38bdf8', janelas: 6, faixas: true, corJanela: '#93c5fd' });
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(76, 4, 4, 24);
  },
  esc_1(ctx) {
    baseTerreno(ctx, '#334155');
    caixa25d(ctx, 24, 80, 108, 54, 60, { parede: '#0f766e', sombra: '#115e59', teto: '#475569', janelas: 6, faixas: true, corJanela: '#99f6e4' });
    caixa25d(ctx, 44, 62, 68, 36, 44, { parede: '#14b8a6', sombra: '#0f766e', teto: '#1e293b', janelas: 4, faixas: true, corJanela: '#ccfbf1' });
  },
  hotel_0(ctx) {
    baseTerreno(ctx, '#3f3852');
    caixa25d(ctx, 26, 76, 104, 56, 66, { parede: '#6d28d9', sombra: '#4c1d95', teto: '#5b21b6', janelas: 5, corJanela: '#fde047' });
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(44, 22, 68, 28);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(48, 124, 60, 10);
  },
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
