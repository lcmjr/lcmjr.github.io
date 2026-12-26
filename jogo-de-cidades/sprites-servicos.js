// Sprites 2.5D de indústria e prédios de serviço (2 × 2) estilo Cities: Skylines.

function chamineListrada(ctx, x, y, h) {
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x, y - h, 12, h);
  ctx.fillStyle = '#f8fafc';
  for (let i = 6; i < h - 8; i += 14) ctx.fillRect(x, y - h + i, 12, 6);
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x - 1, y - h, 14, 4);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.beginPath();
  ctx.arc(x + 8, y - h - 7, 6, 0, Math.PI * 2);
  ctx.arc(x + 15, y - h - 13, 5, 0, Math.PI * 2);
  ctx.fill();
}

function silo(ctx, cx, cy, r, cor = '#cbd5e1') {
  ctx.fillStyle = 'rgba(10, 16, 22, 0.25)';
  ctx.beginPath();
  ctx.ellipse(cx + 6, cy + 6, r, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.25, cy - r * 0.25, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function shedTeto(ctx, x, y, w, d, h) {
  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + 4, y - h + 6 + i * (d / 3.2), w - 8, 5);
  }
}

export function desenhosServicos({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }) {
  return {
    // === INDÚSTRIA ===
    ind1_0(ctx) {
      baseTerreno(ctx, '#6b6352');
      caixa25d(ctx, 22, 72, 110, 56, 28, { parede: '#94a3b8', sombra: '#64748b', teto: '#7c8794', janelas: 4, corJanela: '#cbd5e1' });
      shedTeto(ctx, 22, 72, 110, 56, 28);
      ctx.fillStyle = '#475569';
      ctx.fillRect(30, 128, 36, 12);
    },
    ind1_1(ctx) {
      baseTerreno(ctx, '#6e624d');
      caixa25d(ctx, 22, 72, 90, 56, 30, { parede: '#9a5a3a', sombra: '#733e24', teto: '#57534e', janelas: 3, corJanela: '#fde68a' });
      chamineListrada(ctx, 118, 92, 54);
    },
    ind2_0(ctx) {
      baseTerreno(ctx, '#615848');
      caixa25d(ctx, 20, 74, 108, 58, 38, { parede: '#78716c', sombra: '#57534e', teto: '#a8a29e', janelas: 5, faixas: true, corJanela: '#e7e5e4' });
      shedTeto(ctx, 20, 74, 108, 58, 38);
      chamineListrada(ctx, 116, 86, 56);
    },
    ind3_0(ctx) {
      baseTerreno(ctx, '#544d40');
      caixa25d(ctx, 20, 74, 116, 60, 46, { parede: '#64748b', sombra: '#475569', teto: '#334155', janelas: 6, faixas: true, corJanela: '#facc15' });
      chamineListrada(ctx, 30, 84, 62);
      chamineListrada(ctx, 114, 84, 62);
    },
    fazenda_0(ctx) {
      baseTerreno(ctx, '#739c44');
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#5c8234' : '#a3b83b';
        ctx.fillRect(20, 56 + i * 14, 120, 9);
      }
      caixa25d(ctx, 24, 76, 52, 40, 22, { parede: '#b91c1c', sombra: '#7f1d1d', teto: '#991b1b', janelas: 2 });
      telhadoDuasAguas(ctx, 24, 76, 52, 40, 22, '#dc2626', '#991b1b');
      silo(ctx, 96, 88, 12, '#e2e8f0');
    },
    alimentos_0(ctx) {
      baseTerreno(ctx, '#786c52');
      caixa25d(ctx, 20, 72, 74, 56, 30, { parede: '#ea580c', sombra: '#c2410c', teto: '#f97316', janelas: 3 });
      silo(ctx, 116, 74, 16, '#e5e7eb');
      silo(ctx, 116, 110, 16, '#e5e7eb');
    },
    madeireira_0(ctx) {
      baseTerreno(ctx, '#3d6338');
      caixa25d(ctx, 22, 72, 64, 52, 24, { parede: '#92400e', sombra: '#78350f', teto: '#b45309', janelas: 2 });
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b4834e' : '#7c522c';
        ctx.fillRect(94, 74 + i * 12, 42, 8);
      }
      arvore(ctx, 118, 58, 16);
    },
    moveis_0(ctx) {
      baseTerreno(ctx, '#6e604b');
      caixa25d(ctx, 24, 70, 108, 56, 30, { parede: '#9a643d', sombra: '#734729', teto: '#d4b483', janelas: 4, corJanela: '#fef3c7' });
      shedTeto(ctx, 24, 70, 108, 56, 30);
    },

    // === SERVIÇOS (2 × 2 marcos urbanos icônicos sem texto) ===
    srv_Prefeitura(ctx) {
      baseTerreno(ctx, '#cbd5e1');
      caixa25d(ctx, 22, 72, 116, 58, 42, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#7c3aed', janelas: 6, corJanela: '#fde047' });
      ctx.fillStyle = '#6d28d9';
      ctx.beginPath();
      ctx.arc(80, 56, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(80, 54, 9, 0, Math.PI * 2);
      ctx.fill();
    },
    srv_Saude(ctx) {
      baseTerreno(ctx, '#cbd5e1');
      caixa25d(ctx, 22, 72, 116, 58, 44, { parede: '#ffffff', sombra: '#cbd5e1', teto: '#e2e8f0', janelas: 6, faixas: true, corJanela: '#7dd3fc' });
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(80, 56, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(74, 42, 12, 28);
      ctx.fillRect(66, 50, 28, 12);
    },
    srv_Educacao(ctx) {
      baseTerreno(ctx, '#699c58');
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(92, 62, 46, 74);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(96, 66, 38, 66);
      caixa25d(ctx, 20, 72, 66, 62, 34, { parede: '#fef3c7', sombra: '#d6c38d', teto: '#c2410c', janelas: 3 });
      arvore(ctx, 34, 134, 11);
    },
    srv_Policia(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 24, 72, 112, 58, 40, { parede: '#1e3a8a', sombra: '#172554', teto: '#2563eb', janelas: 5, corJanela: '#93c5fd' });
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(80, 56, 13, 0, Math.PI * 2);
      ctx.fill();
    },
    srv_Bombeiros(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 22, 72, 116, 58, 36, { parede: '#b91c1c', sombra: '#7f1d1d', teto: '#dc2626', janelas: 4, corJanela: '#fef08a' });
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < 3; i++) ctx.fillRect(32 + i * 34, 108, 24, 22);
    },
    srv_Energia(ctx) {
      baseTerreno(ctx, '#57534e');
      caixa25d(ctx, 20, 74, 74, 56, 36, { parede: '#78716c', sombra: '#44403c', teto: '#ea580c', janelas: 3 });
      silo(ctx, 118, 74, 18, '#d6d3d1');
      silo(ctx, 118, 110, 18, '#d6d3d1');
    },
    srv_Eolica(ctx) {
      baseTerreno(ctx, '#56874a');
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(80, 92, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(80, 92, 8, 0, Math.PI * 2);
      ctx.fill();
      arvore(ctx, 36, 116, 14);
      arvore(ctx, 126, 76, 13);
    },
    srv_Agua(ctx) {
      baseTerreno(ctx, '#64748b');
      for (const [cx, cy, r] of [[56, 86, 28], [108, 102, 22]]) {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    srv_Parque(ctx) {
      baseTerreno(ctx, '#4ea349');
      ctx.strokeStyle = '#e6dec8';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(80, 48); ctx.lineTo(80, 146);
      ctx.moveTo(16, 96); ctx.lineTo(144, 96);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(80, 96, 22, 0, Math.PI * 2);
      ctx.fill();
      arvore(ctx, 40, 68, 18);
      arvore(ctx, 122, 68, 17);
      arvore(ctx, 42, 126, 16);
      arvore(ctx, 120, 126, 18);
    },
    srv_Lixo(ctx) {
      baseTerreno(ctx, '#6b5e47');
      caixa25d(ctx, 24, 72, 108, 56, 30, { parede: '#78716c', sombra: '#57534e', teto: '#65a30d', janelas: 3 });
    },
    srv_Reciclagem(ctx) {
      baseTerreno(ctx, '#4b6b57');
      caixa25d(ctx, 22, 72, 112, 54, 30, { parede: '#e2e8f0', sombra: '#94a3b8', teto: '#16a34a', janelas: 3, corJanela: '#bbf7d0' });
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(42, 86, 18, 12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(70, 86, 18, 12);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(98, 86, 18, 12);
    },
    srv_Praca(ctx) {
      baseTerreno(ctx, '#65a30d');
      ctx.fillStyle = '#e7e5e4';
      ctx.fillRect(28, 60, 104, 76);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(80, 98, 18, 0, Math.PI * 2);
      ctx.fill();
      arvore(ctx, 42, 72, 13);
      arvore(ctx, 118, 72, 13);
    },
    srv_Garagem(ctx) {
      baseTerreno(ctx, '#475569');
      caixa25d(ctx, 22, 70, 114, 56, 30, { parede: '#334155', sombra: '#1e293b', teto: '#0ea5e9', janelas: 4, corJanela: '#bae6fd' });
    },
    srv_Estacao(ctx) {
      baseTerreno(ctx, '#64748b');
      caixa25d(ctx, 22, 70, 116, 56, 34, { parede: '#b45309', sombra: '#78350f', teto: '#d97706', janelas: 5, corJanela: '#fef3c7' });
    },
    srv_Metro(ctx) {
      baseTerreno(ctx, '#334155');
      caixa25d(ctx, 28, 76, 104, 48, 22, { parede: '#1d4ed8', sombra: '#1e3a8a', teto: '#3b82f6', janelas: 4, corJanela: '#dbeafe' });
    },
    srv_Cemiterio(ctx) {
      baseTerreno(ctx, '#4b7a48');
      ctx.fillStyle = '#cbd5e1';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) ctx.fillRect(30 + c * 28, 62 + r * 26, 12, 14);
      }
      arvore(ctx, 28, 128, 14);
      arvore(ctx, 132, 62, 14);
    },
  };
}
