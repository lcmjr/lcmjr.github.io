// Sprites 2.5D de indústria e prédios de serviço (2 × 2), separados para manter módulos < 400 linhas.

export function desenhosServicos({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }) {
  return {
    // === INDÚSTRIA ===
    ind1_0(ctx) {
      baseTerreno(ctx, '#6b6352');
      caixa25d(ctx, 22, 70, 110, 58, 28, { parede: '#94a3b8', sombra: '#64748b', teto: '#7c8794', janelas: 4, corJanela: '#cbd5e1' });
      ctx.fillStyle = '#475569';
      for (let i = 0; i < 3; i++) ctx.fillRect(28, 48 + i * 16, 98, 6);
    },
    ind1_1(ctx) {
      baseTerreno(ctx, '#6e624d');
      caixa25d(ctx, 24, 72, 92, 56, 30, { parede: '#9a5a3a', sombra: '#733e24', teto: '#57534e', janelas: 3, corJanela: '#fde68a' });
      caixa25d(ctx, 114, 76, 18, 18, 52, { parede: '#b45309', sombra: '#78350f', teto: '#292524', janelas: 0 });
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
      ctx.beginPath();
      ctx.arc(123, 20, 7, 0, Math.PI * 2);
      ctx.arc(130, 14, 5, 0, Math.PI * 2);
      ctx.fill();
    },
    ind2_0(ctx) {
      baseTerreno(ctx, '#615848');
      caixa25d(ctx, 20, 72, 114, 60, 38, { parede: '#78716c', sombra: '#57534e', teto: '#a8a29e', janelas: 5, faixas: true, corJanela: '#e7e5e4' });
      caixa25d(ctx, 108, 66, 20, 20, 56, { parede: '#57534e', sombra: '#44403c', teto: '#1c1917', janelas: 0 });
    },
    ind3_0(ctx) {
      baseTerreno(ctx, '#544d40');
      caixa25d(ctx, 20, 74, 116, 60, 46, { parede: '#64748b', sombra: '#475569', teto: '#334155', janelas: 6, faixas: true, corJanela: '#facc15' });
      caixa25d(ctx, 32, 66, 18, 18, 60, { parede: '#991b1b', sombra: '#7f1d1d', teto: '#1c1917', janelas: 0 });
      caixa25d(ctx, 110, 66, 18, 18, 60, { parede: '#991b1b', sombra: '#7f1d1d', teto: '#1c1917', janelas: 0 });
    },
    fazenda_0(ctx) {
      baseTerreno(ctx, '#739c44');
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#5c8234' : '#a3b83b';
        ctx.fillRect(20, 56 + i * 14, 120, 9);
      }
      caixa25d(ctx, 26, 74, 52, 40, 22, { parede: '#b91c1c', sombra: '#7f1d1d', teto: '#991b1b', janelas: 2 });
      telhadoDuasAguas(ctx, 26, 74, 52, 40, 22, '#dc2626', '#991b1b');
    },
    alimentos_0(ctx) {
      baseTerreno(ctx, '#786c52');
      caixa25d(ctx, 22, 72, 76, 56, 30, { parede: '#ea580c', sombra: '#c2410c', teto: '#f97316', janelas: 3 });
      for (const cy of [74, 108]) {
        ctx.fillStyle = '#e5e7eb';
        ctx.beginPath();
        ctx.arc(118, cy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6b7280';
        ctx.stroke();
      }
    },
    madeireira_0(ctx) {
      baseTerreno(ctx, '#3d6338');
      caixa25d(ctx, 22, 72, 64, 52, 24, { parede: '#92400e', sombra: '#78350f', teto: '#b45309', janelas: 2 });
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b4834e' : '#7c522c';
        ctx.fillRect(94, 72 + i * 12, 42, 8);
      }
      arvore(ctx, 118, 58, 16);
    },
    moveis_0(ctx) {
      baseTerreno(ctx, '#6e604b');
      caixa25d(ctx, 24, 70, 108, 56, 30, { parede: '#9a643d', sombra: '#734729', teto: '#d4b483', janelas: 4, corJanela: '#fef3c7' });
    },

    // === SERVIÇOS (2 × 2 marcos urbanos) ===
    srv_Prefeitura(ctx) {
      baseTerreno(ctx, '#cbd5e1');
      caixa25d(ctx, 22, 72, 116, 58, 42, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#7c3aed', janelas: 6, corJanela: '#fde047' });
      ctx.fillStyle = '#6d28d9';
      ctx.beginPath();
      ctx.arc(80, 56, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(80, 54, 10, 0, Math.PI * 2);
      ctx.fill();
    },
    srv_Saude(ctx) {
      baseTerreno(ctx, '#d1d5db');
      caixa25d(ctx, 22, 72, 116, 58, 44, { parede: '#ffffff', sombra: '#cbd5e1', teto: '#e2e8f0', janelas: 6, faixas: true, corJanela: '#7dd3fc' });
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(72, 38, 16, 40);
      ctx.fillRect(60, 50, 40, 16);
    },
    srv_Educacao(ctx) {
      baseTerreno(ctx, '#699c58');
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(92, 62, 46, 74);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(96, 66, 38, 66);
      caixa25d(ctx, 20, 72, 66, 62, 34, { parede: '#fef3c7', sombra: '#d6c38d', teto: '#c2410c', janelas: 3 });
    },
    srv_Policia(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 24, 72, 112, 58, 40, { parede: '#1e3a8a', sombra: '#172554', teto: '#2563eb', janelas: 5, corJanela: '#93c5fd' });
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(80, 56, 14, 0, Math.PI * 2);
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
      for (const cy of [74, 110]) {
        ctx.fillStyle = '#d6d3d1';
        ctx.beginPath();
        ctx.arc(118, cy, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.arc(118, cy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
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
