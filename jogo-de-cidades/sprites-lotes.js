// Sprites 2.5D de moradia e comércio (1x1, 2x1, 1x2, 2x2) estilo Cities: Skylines.

function garagem(ctx, x, y, w, h) {
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
}

function piscina(ctx, x, y, w, h) {
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(x + 2, y + 2, w - 6, 3);
}

function toldo(ctx, x, y, w, cor1, cor2) {
  for (let i = 0; i < w; i += 8) {
    ctx.fillStyle = (i / 8) % 2 === 0 ? cor1 : cor2;
    ctx.fillRect(x + i, y, Math.min(8, w - i), 8);
  }
}

function vagas(ctx, x, y, n) {
  ctx.fillStyle = '#475569';
  ctx.fillRect(x, y, n * 16 + 4, 14);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 2 + i * 16, y + 2);
    ctx.lineTo(x + 2 + i * 16, y + 12);
    ctx.stroke();
  }
}

function acTeto(ctx, x, y) {
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x, y, 14, 10);
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(x + 7, y + 5, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

export function desenhosLotes({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }) {
  return {
    // === MORADIA N1 (casas/sobrados, garagem, gramado, piscina ocasional) ===
    casa_0(ctx) {
      baseTerreno(ctx, '#67994c');
      garagem(ctx, 96, 104, 28, 22);
      caixa25d(ctx, 30, 74, 68, 52, 24, { parede: '#f5efe2', sombra: '#d8ceb8', teto: '#b95c3f', janelas: 3 });
      telhadoDuasAguas(ctx, 30, 74, 68, 52, 24, '#c96848', '#8f3f26');
      arvore(ctx, 118, 70, 15);
    },
    casa_1(ctx) {
      baseTerreno(ctx, '#5e9246');
      piscina(ctx, 98, 66, 28, 20);
      caixa25d(ctx, 26, 76, 68, 54, 26, { parede: '#e0ecde', sombra: '#bdd2b9', teto: '#3e6d88', janelas: 3 });
      telhadoDuasAguas(ctx, 26, 76, 68, 54, 26, '#4f85a3', '#2e556b');
      arvore(ctx, 114, 114, 14);
    },
    casa_2(ctx) {
      baseTerreno(ctx, '#6b9d4d');
      caixa25d(ctx, 32, 66, 86, 40, 26, { parede: '#f8e6c8', sombra: '#dbbf93', teto: '#a65038', janelas: 4 });
      caixa25d(ctx, 32, 98, 44, 34, 22, { parede: '#f8e6c8', sombra: '#dbbf93', teto: '#90412c', janelas: 2 });
      telhadoDuasAguas(ctx, 32, 66, 86, 40, 26, '#bd5c40', '#853924');
      arvore(ctx, 108, 118, 14);
    },
    casa_3(ctx) {
      baseTerreno(ctx, '#639649');
      garagem(ctx, 24, 106, 26, 20);
      caixa25d(ctx, 50, 74, 78, 54, 28, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#475569', janelas: 3 });
      telhadoDuasAguas(ctx, 50, 74, 78, 54, 28, '#64748b', '#334155');
      arvore(ctx, 36, 74, 14);
    },
    casa_2x1(ctx) {
      baseTerreno(ctx, '#65984b');
      caixa25d(ctx, 18, 72, 56, 52, 24, { parede: '#f5efe2', sombra: '#d8ceb8', teto: '#b95c3f', janelas: 2 });
      telhadoDuasAguas(ctx, 18, 72, 56, 52, 24, '#c96848', '#8f3f26');
      caixa25d(ctx, 84, 74, 56, 50, 24, { parede: '#e0ecde', sombra: '#bdd2b9', teto: '#3e6d88', janelas: 2 });
      telhadoDuasAguas(ctx, 84, 74, 56, 50, 24, '#4f85a3', '#2e556b');
    },
    casa_1x2(ctx) {
      baseTerreno(ctx, '#639649');
      caixa25d(ctx, 34, 54, 92, 38, 22, { parede: '#f8e6c8', sombra: '#dbbf93', teto: '#a65038', janelas: 4 });
      telhadoDuasAguas(ctx, 34, 54, 92, 38, 22, '#bd5c40', '#853924');
      caixa25d(ctx, 34, 102, 92, 38, 22, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#475569', janelas: 4 });
      telhadoDuasAguas(ctx, 34, 102, 92, 38, 22, '#64748b', '#334155');
    },
    casa_2x2(ctx) {
      baseTerreno(ctx, '#619347');
      piscina(ctx, 68, 92, 26, 20);
      caixa25d(ctx, 20, 62, 54, 40, 22, { parede: '#f5efe2', sombra: '#d8ceb8', teto: '#b95c3f', janelas: 2 });
      telhadoDuasAguas(ctx, 20, 62, 54, 40, 22, '#c96848', '#8f3f26');
      caixa25d(ctx, 86, 62, 54, 40, 22, { parede: '#e0ecde', sombra: '#bdd2b9', teto: '#3e6d88', janelas: 2 });
      telhadoDuasAguas(ctx, 86, 62, 54, 40, 22, '#4f85a3', '#2e556b');
      arvore(ctx, 36, 122, 14);
      arvore(ctx, 124, 122, 14);
    },

    // === MORADIA N2 (edifícios médios, varandas, área verde) ===
    res2_0(ctx) {
      baseTerreno(ctx, '#73915a');
      caixa25d(ctx, 26, 74, 108, 56, 44, { parede: '#e6dfd3', sombra: '#c4baa8', teto: '#8e624d', janelas: 4 });
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let y = 78; y < 114; y += 14) ctx.fillRect(34, y, 54, 4);
      arvore(ctx, 22, 128, 12);
    },
    res2_1(ctx) {
      baseTerreno(ctx, '#6e8c56');
      caixa25d(ctx, 30, 74, 100, 56, 48, { parede: '#d7e2ea', sombra: '#b2c3d1', teto: '#5c6b7a', janelas: 4 });
      acTeto(ctx, 64, 34);
      arvore(ctx, 126, 126, 12);
    },
    res2_2(ctx) {
      baseTerreno(ctx, '#77945e');
      caixa25d(ctx, 24, 72, 112, 58, 42, { parede: '#f0dac0', sombra: '#d1b594', teto: '#a34d39', janelas: 5 });
      acTeto(ctx, 48, 38);
      acTeto(ctx, 92, 38);
    },
    res2_2x1(ctx) {
      baseTerreno(ctx, '#73915a');
      caixa25d(ctx, 16, 74, 60, 54, 44, { parede: '#e6dfd3', sombra: '#c4baa8', teto: '#8e624d', janelas: 3 });
      caixa25d(ctx, 84, 74, 60, 54, 48, { parede: '#d7e2ea', sombra: '#b2c3d1', teto: '#5c6b7a', janelas: 3 });
    },
    res2_1x2(ctx) {
      baseTerreno(ctx, '#6e8c56');
      caixa25d(ctx, 30, 62, 100, 42, 42, { parede: '#f0dac0', sombra: '#d1b594', teto: '#a34d39', janelas: 4 });
      caixa25d(ctx, 30, 106, 100, 38, 40, { parede: '#d7e2ea', sombra: '#b2c3d1', teto: '#5c6b7a', janelas: 4 });
    },
    res2_2x2(ctx) {
      baseTerreno(ctx, '#6d9354');
      caixa25d(ctx, 20, 74, 120, 56, 48, { parede: '#e6dfd3', sombra: '#c4baa8', teto: '#5c6b7a', janelas: 5 });
      acTeto(ctx, 42, 34);
      acTeto(ctx, 100, 34);
      arvore(ctx, 24, 130, 12);
      arvore(ctx, 136, 130, 12);
    },

    // === MORADIA N3 (torres modernas de vidro/concreto + rooftop verde) ===
    res3_0(ctx) {
      baseTerreno(ctx, '#88949e');
      caixa25d(ctx, 30, 82, 100, 50, 72, { parede: '#cbd5e1', sombra: '#94a3b8', teto: '#4d7c0f', janelas: 5, corJanela: '#fef08a' });
      acTeto(ctx, 72, 24);
    },
    res3_1(ctx) {
      baseTerreno(ctx, '#828e98');
      caixa25d(ctx, 26, 80, 66, 52, 74, { parede: '#93c5fd', sombra: '#60a5fa', teto: '#3b82f6', janelas: 3, faixas: true, corJanela: '#e0f2fe' });
      caixa25d(ctx, 88, 86, 46, 46, 54, { parede: '#e2e8f0', sombra: '#cbd5e1', teto: '#65a30d', janelas: 2 });
    },
    res3_2(ctx) {
      baseTerreno(ctx, '#88949e');
      caixa25d(ctx, 32, 82, 96, 50, 76, { parede: '#e7e5e4', sombra: '#a8a29e', teto: '#4d7c0f', janelas: 4, corJanela: '#fde047' });
    },
    res3_2x1(ctx) {
      baseTerreno(ctx, '#88949e');
      caixa25d(ctx, 18, 82, 58, 50, 72, { parede: '#cbd5e1', sombra: '#94a3b8', teto: '#4d7c0f', janelas: 3 });
      caixa25d(ctx, 84, 82, 58, 50, 66, { parede: '#93c5fd', sombra: '#60a5fa', teto: '#3b82f6', janelas: 3, faixas: true, corJanela: '#e0f2fe' });
    },
    res3_1x2(ctx) {
      baseTerreno(ctx, '#828e98');
      caixa25d(ctx, 32, 68, 96, 38, 64, { parede: '#cbd5e1', sombra: '#94a3b8', teto: '#4d7c0f', janelas: 4 });
      caixa25d(ctx, 32, 108, 96, 36, 58, { parede: '#e7e5e4', sombra: '#a8a29e', teto: '#65a30d', janelas: 4 });
    },
    res3_2x2(ctx) {
      baseTerreno(ctx, '#7f8b96');
      caixa25d(ctx, 22, 82, 116, 50, 76, { parede: '#cbd5e1', sombra: '#94a3b8', teto: '#4d7c0f', janelas: 6, faixas: true, corJanela: '#fef08a' });
      acTeto(ctx, 48, 20);
      acTeto(ctx, 98, 20);
    },

    // === COMÉRCIO N1 (lojas com toldos, vitrines e vagas) ===
    loja_0(ctx) {
      baseTerreno(ctx, '#9ca3af');
      vagas(ctx, 32, 128, 5);
      caixa25d(ctx, 26, 70, 108, 52, 26, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#64748b', janelas: 4 });
      toldo(ctx, 28, 92, 104, '#dc2626', '#ffffff');
    },
    loja_1(ctx) {
      baseTerreno(ctx, '#9ca3af');
      vagas(ctx, 32, 128, 5);
      caixa25d(ctx, 26, 70, 108, 52, 28, { parede: '#fef3c7', sombra: '#fde68a', teto: '#d97706', janelas: 4 });
      toldo(ctx, 28, 94, 104, '#16a34a', '#ffffff');
    },
    loja_2(ctx) {
      baseTerreno(ctx, '#9ca3af');
      vagas(ctx, 32, 128, 5);
      caixa25d(ctx, 26, 70, 108, 52, 26, { parede: '#e0f2fe', sombra: '#bae6fd', teto: '#0284c7', janelas: 4 });
      toldo(ctx, 28, 92, 104, '#2563eb', '#ffffff');
    },
    loja_2x1(ctx) {
      baseTerreno(ctx, '#9ca3af');
      vagas(ctx, 24, 128, 6);
      caixa25d(ctx, 18, 70, 58, 52, 26, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#64748b', janelas: 2 });
      toldo(ctx, 20, 92, 54, '#dc2626', '#ffffff');
      caixa25d(ctx, 84, 70, 58, 52, 26, { parede: '#fef3c7', sombra: '#fde68a', teto: '#d97706', janelas: 2 });
      toldo(ctx, 86, 92, 54, '#16a34a', '#ffffff');
    },
    loja_1x2(ctx) {
      baseTerreno(ctx, '#9ca3af');
      caixa25d(ctx, 28, 56, 104, 38, 24, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#64748b', janelas: 4 });
      toldo(ctx, 30, 74, 100, '#dc2626', '#ffffff');
      caixa25d(ctx, 28, 102, 104, 36, 24, { parede: '#e0f2fe', sombra: '#bae6fd', teto: '#0284c7', janelas: 4 });
      toldo(ctx, 30, 120, 100, '#2563eb', '#ffffff');
    },
    loja_2x2(ctx) {
      baseTerreno(ctx, '#9ca3af');
      vagas(ctx, 30, 128, 6);
      caixa25d(ctx, 22, 68, 116, 54, 28, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#475569', janelas: 5 });
      toldo(ctx, 24, 92, 112, '#dc2626', '#ffffff');
      acTeto(ctx, 68, 48);
    },

    // === COMÉRCIO N2 (galerias/centros comerciais com AC no teto) ===
    com2_0(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 24, 72, 112, 56, 44, { parede: '#60a5fa', sombra: '#3b82f6', teto: '#334155', janelas: 5, faixas: true, corJanela: '#dbeafe' });
      acTeto(ctx, 44, 36);
      acTeto(ctx, 98, 36);
    },
    com2_1(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 24, 72, 112, 56, 46, { parede: '#f59e0b', sombra: '#d97706', teto: '#475569', janelas: 5, faixas: true, corJanela: '#fef3c7' });
      acTeto(ctx, 70, 34);
    },
    com2_2x1(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 18, 72, 124, 56, 44, { parede: '#60a5fa', sombra: '#3b82f6', teto: '#334155', janelas: 6, faixas: true, corJanela: '#dbeafe' });
      acTeto(ctx, 46, 36);
      acTeto(ctx, 98, 36);
    },
    com2_1x2(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 28, 62, 104, 42, 42, { parede: '#60a5fa', sombra: '#3b82f6', teto: '#334155', janelas: 4, faixas: true });
      caixa25d(ctx, 28, 106, 104, 36, 38, { parede: '#f59e0b', sombra: '#d97706', teto: '#475569', janelas: 4, faixas: true });
    },
    com2_2x2(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 20, 70, 120, 58, 46, { parede: '#60a5fa', sombra: '#3b82f6', teto: '#334155', janelas: 6, faixas: true, corJanela: '#dbeafe' });
      acTeto(ctx, 42, 32);
      acTeto(ctx, 102, 32);
    },

    // === COMÉRCIO N3, ESCRITÓRIOS & HOTÉIS ===
    com3_0(ctx) {
      baseTerreno(ctx, '#7e8b98');
      caixa25d(ctx, 28, 82, 104, 50, 70, { parede: '#38bdf8', sombra: '#0284c7', teto: '#0369a1', janelas: 5, faixas: true, corJanela: '#e0f2fe' });
      acTeto(ctx, 72, 22);
    },
    com3_2x1(ctx) {
      baseTerreno(ctx, '#7e8b98');
      caixa25d(ctx, 18, 82, 124, 50, 68, { parede: '#38bdf8', sombra: '#0284c7', teto: '#0369a1', janelas: 6, faixas: true, corJanela: '#e0f2fe' });
    },
    com3_1x2(ctx) {
      baseTerreno(ctx, '#7e8b98');
      caixa25d(ctx, 32, 68, 96, 40, 64, { parede: '#38bdf8', sombra: '#0284c7', teto: '#0369a1', janelas: 4, faixas: true, corJanela: '#e0f2fe' });
    },
    com3_2x2(ctx) {
      baseTerreno(ctx, '#7e8b98');
      caixa25d(ctx, 22, 82, 116, 52, 74, { parede: '#38bdf8', sombra: '#0284c7', teto: '#0369a1', janelas: 6, faixas: true, corJanela: '#e0f2fe' });
      acTeto(ctx, 72, 18);
    },
    esc_0(ctx) {
      baseTerreno(ctx, '#788490');
      caixa25d(ctx, 30, 82, 100, 50, 78, { parede: '#64748b', sombra: '#475569', teto: '#94a3b8', janelas: 5, faixas: true, corJanela: '#bae6fd' });
    },
    esc_1(ctx) {
      baseTerreno(ctx, '#788490');
      caixa25d(ctx, 28, 82, 104, 50, 74, { parede: '#0ea5e9', sombra: '#0369a1', teto: '#38bdf8', janelas: 5, faixas: true, corJanela: '#e0f2fe' });
    },
    hotel_0(ctx) {
      baseTerreno(ctx, '#8b95a0');
      caixa25d(ctx, 30, 82, 100, 50, 74, { parede: '#7c3aed', sombra: '#5b21b6', teto: '#a78bfa', janelas: 5, corJanela: '#fde047' });
      ctx.fillStyle = '#eab308';
      ctx.fillRect(48, 124, 60, 10);
    },
  };
}
