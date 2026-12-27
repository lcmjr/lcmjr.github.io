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

function cruz(ctx, cx, cy, r, cor = '#dc2626') {
  ctx.fillStyle = cor;
  ctx.fillRect(cx - r / 3, cy - r, (2 * r) / 3, 2 * r);
  ctx.fillRect(cx - r, cy - r / 3, 2 * r, (2 * r) / 3);
}
function tanque(ctx, cx, cy, r, cor) {
  silo(ctx, cx, cy, r, '#e2e8f0');
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.fill();
}
function placa(ctx, x, y, cor, letra) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letra, x, y + 1);
}

export function desenhosServicos({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }) {
  return {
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
    ind1_2(ctx) {
      baseTerreno(ctx, '#665e4e');
      caixa25d(ctx, 20, 74, 84, 54, 26, { parede: '#a8a29e', sombra: '#78716c', teto: '#44403c', janelas: 3, corJanela: '#fde68a' });
      silo(ctx, 122, 88, 15, '#d6d3d1');
      ctx.fillStyle = '#57534e';
      ctx.fillRect(28, 128, 44, 12);
    },
    ind2_1(ctx) {
      baseTerreno(ctx, '#5f5748');
      caixa25d(ctx, 20, 72, 92, 58, 40, { parede: '#8a5a44', sombra: '#65402c', teto: '#3f3a34', janelas: 4, faixas: true, corJanela: '#fde68a' });
      silo(ctx, 126, 76, 14, '#e7e5e4');
      silo(ctx, 126, 108, 14, '#d6d3d1');
    },
    ind3_1(ctx) {
      baseTerreno(ctx, '#4f483c');
      caixa25d(ctx, 18, 72, 118, 60, 48, { parede: '#52606e', sombra: '#39434e', teto: '#1f2937', janelas: 6, faixas: true, corJanela: '#facc15' });
      chamineListrada(ctx, 72, 82, 66);
      silo(ctx, 124, 112, 13, '#cbd5e1');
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
      ctx.fillStyle = '#475569'; ctx.fillRect(126, 30, 3, 44);
      ctx.fillStyle = '#16a34a'; ctx.fillRect(129, 30, 20, 12);
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(139, 36, 4, 0, Math.PI * 2); ctx.fill();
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
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(96, 96, 38, 30);
      ctx.beginPath(); ctx.arc(115, 111, 8, 0, Math.PI * 2); ctx.stroke();
    },
    srv_Policia(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 24, 72, 112, 58, 40, { parede: '#1e3a8a', sombra: '#172554', teto: '#2563eb', janelas: 5, corJanela: '#93c5fd' });
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(80, 56, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(40, 122, 52, 14);
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(40, 128, 52, 5);
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(52, 138, 6, 0, Math.PI * 2); ctx.arc(80, 138, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dc2626'; ctx.fillRect(58, 116, 10, 6);
      ctx.fillStyle = '#2563eb'; ctx.fillRect(68, 116, 10, 6);
    },
    srv_Bombeiros(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 22, 72, 116, 58, 36, { parede: '#b91c1c', sombra: '#7f1d1d', teto: '#dc2626', janelas: 4, corJanela: '#fef08a' });
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < 3; i++) ctx.fillRect(32 + i * 34, 108, 24, 22);
      ctx.fillStyle = '#991b1b'; ctx.fillRect(124, 34, 12, 72);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(122, 28, 16, 8);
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
      caixa25d(ctx, 22, 66, 114, 52, 28, { parede: '#334155', sombra: '#1e293b', teto: '#0ea5e9', janelas: 4, corJanela: '#bae6fd' });
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(38, 112, 84, 22);
      ctx.fillStyle = '#164e63'; for (let i = 0; i < 5; i++) ctx.fillRect(44 + i * 16, 116, 12, 9);
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(56, 136, 7, 0, Math.PI * 2); ctx.arc(104, 136, 7, 0, Math.PI * 2); ctx.fill();
    },
    srv_Estacao(ctx) {
      baseTerreno(ctx, '#64748b');
      caixa25d(ctx, 22, 64, 116, 50, 32, { parede: '#b45309', sombra: '#78350f', teto: '#d97706', janelas: 5, corJanela: '#fef3c7' });
      ctx.fillStyle = '#475569'; ctx.fillRect(24, 122, 112, 4); ctx.fillRect(24, 132, 112, 4);
      ctx.fillStyle = '#0f766e'; ctx.fillRect(36, 104, 72, 18);
      ctx.fillStyle = '#fef9c3'; for (let i = 0; i < 4; i++) ctx.fillRect(42 + i * 17, 108, 12, 8);
    },
    srv_Metro(ctx) {
      baseTerreno(ctx, '#334155');
      caixa25d(ctx, 28, 82, 104, 44, 20, { parede: '#1d4ed8', sombra: '#1e3a8a', teto: '#3b82f6', janelas: 4, corJanela: '#dbeafe' });
      ctx.fillStyle = '#111827';
      ctx.fillRect(44, 112, 72, 16);
      placa(ctx, 80, 56, '#dc2626', 'M');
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
    srv_EnsinoMedio(ctx) {
      baseTerreno(ctx, '#699c58'); caixa25d(ctx, 20, 70, 92, 60, 38, { parede: '#dbeafe', sombra: '#93c5fd', teto: '#1d4ed8', janelas: 4 }); ctx.fillStyle = '#f59e0b';
      ctx.fillRect(112, 84, 30, 46); arvore(ctx, 130, 66, 12);
    },
    srv_Faculdade(ctx) {
      baseTerreno(ctx, '#5e8f52'); caixa25d(ctx, 18, 72, 124, 58, 44, { parede: '#ede9fe', sombra: '#c4b5fd', teto: '#4c1d95', janelas: 6, corJanela: '#fde047' }); ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 5; i++) ctx.fillRect(34 + i * 22, 104, 8, 26);
      ctx.fillStyle = '#4c1d95';
      ctx.beginPath();
      ctx.moveTo(70, 22); ctx.lineTo(90, 22); ctx.lineTo(80, 8); ctx.closePath(); ctx.fill();
    },
    srv_EscolaCompleta(ctx) {
      baseTerreno(ctx, '#699c58'); caixa25d(ctx, 16, 72, 62, 58, 34, { parede: '#fef3c7', sombra: '#d6c38d', teto: '#c2410c', janelas: 3 }); caixa25d(ctx, 84, 72, 62, 58, 42, { parede: '#dbeafe', sombra: '#93c5fd', teto: '#1d4ed8', janelas: 3 });
      arvore(ctx, 80, 132, 11);
    },
    srv_Carvao(ctx) {
      baseTerreno(ctx, '#4a4238'); caixa25d(ctx, 18, 74, 84, 56, 38, { parede: '#57534e', sombra: '#292524', teto: '#1c1917', janelas: 3, corJanela: '#facc15' }); chamineListrada(ctx, 116, 90, 62);
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(52, 132, 16, 0, Math.PI * 2); ctx.arc(84, 134, 13, 0, Math.PI * 2); ctx.fill();
    },
    srv_Subestacao(ctx) {
      baseTerreno(ctx, '#6b7280');
      for (const [x, y] of [[30, 66], [66, 66], [102, 66], [48, 104], [84, 104]]) {
      caixa25d(ctx, x, y, 26, 24, 16, { parede: '#9ca3af', sombra: '#6b7280', teto: '#4b5563', janelas: 0 }); ctx.fillStyle = '#facc15'; ctx.fillRect(x + 11, y - 22, 4, 8);
      }
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 58); ctx.lineTo(140, 58); ctx.moveTo(20, 96); ctx.lineTo(140, 96); ctx.stroke();
    },
    srv_Captacao(ctx) {
      baseTerreno(ctx, '#5b7a6e'); caixa25d(ctx, 18, 74, 66, 54, 30, { parede: '#ccfbf1', sombra: '#5eead4', teto: '#0f766e', janelas: 3 }); ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(92, 62, 52, 14); ctx.fillRect(92, 88, 52, 14); ctx.fillRect(92, 114, 52, 14);
    },
    srv_Reservatorio(ctx) {
      baseTerreno(ctx, '#64748b'); tanque(ctx, 52, 84, 30, '#0284c7'); tanque(ctx, 112, 104, 26, '#38bdf8');
    },
    srv_Despejo(ctx) {
      baseTerreno(ctx, '#6e5a44'); caixa25d(ctx, 20, 74, 58, 52, 28, { parede: '#d6c3a3', sombra: '#a98f68', teto: '#6d4c1d', janelas: 2 }); ctx.fillStyle = '#44403c';
      ctx.fillRect(84, 92, 56, 16); ctx.fillStyle = '#8d6e3f';
      ctx.beginPath();
      ctx.arc(132, 100, 12, 0, Math.PI * 2); ctx.fill();
    },
    srv_Tratamento(ctx) {
      baseTerreno(ctx, '#5e7a5a'); tanque(ctx, 48, 82, 26, '#8d6e3f'); tanque(ctx, 104, 82, 26, '#38bdf8');
      caixa25d(ctx, 44, 116, 72, 26, 18, { parede: '#e7f5e9', sombra: '#a7c4a0', teto: '#3d6b3a', janelas: 3 });
    },
    srv_Manutencao(ctx) {
      baseTerreno(ctx, '#5f6b6e'); caixa25d(ctx, 18, 72, 78, 56, 30, { parede: '#cffafe', sombra: '#67e8f9', teto: '#00838f', janelas: 3 });
      for (const [x, y] of [[112, 76], [132, 76], [122, 96]]) silo(ctx, x, y, 10, '#b0bec5');
      ctx.fillStyle = '#f9a825'; ctx.fillRect(104, 118, 38, 14);
    },
    srv_Aterro(ctx) {
      baseTerreno(ctx, '#77683f');
      for (const [x, y, r, c] of [[56, 92, 34, '#8a7a4a'], [104, 104, 28, '#6b5e3a'], [84, 70, 22, '#9a8a58']]) {
      ctx.fillStyle = c;
        ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(44, 84, 8, 6); ctx.fillStyle = '#2563eb';
      ctx.fillRect(96, 96, 8, 6);
    },
    srv_Incinerador(ctx) {
      baseTerreno(ctx, '#5c4a42'); caixa25d(ctx, 20, 74, 82, 56, 36, { parede: '#e7ddd5', sombra: '#b8a294', teto: '#b03a2e', janelas: 3, corJanela: '#fb923c' }); chamineListrada(ctx, 118, 90, 64);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(60, 118, 10, 0, Math.PI * 2); ctx.fill();
    },
    srv_Crematorio(ctx) {
      baseTerreno(ctx, '#5e7263'); caixa25d(ctx, 24, 74, 78, 54, 32, { parede: '#e8e0d8', sombra: '#b8a89a', teto: '#6d4c41', janelas: 3, corJanela: '#fdba74' }); chamineListrada(ctx, 120, 92, 50);
      arvore(ctx, 36, 132, 12);
    },
    srv_TerminalDeCarga(ctx) {
      baseTerreno(ctx, '#6e6257'); caixa25d(ctx, 16, 70, 128, 58, 32, { parede: '#d7ccc8', sombra: '#a1887f', teto: '#4e342e', janelas: 4 });
      for (const [x, c] of [[28, '#2563eb'], [62, '#dc2626'], [96, '#16a34a']]) {
      ctx.fillStyle = c; ctx.fillRect(x, 112, 30, 18); ctx.fillStyle = 'rgba(255,255,255,0.35)';
        for (let i = 4; i < 30; i += 7) ctx.fillRect(x + i, 114, 3, 14);
      }
    },
    srv_PostoSaude(ctx) {
      baseTerreno(ctx, '#cbd5e1'); caixa25d(ctx, 36, 78, 88, 50, 32, { parede: '#ffffff', sombra: '#cbd5e1', teto: '#fca5a5', janelas: 4, faixas: true, corJanela: '#7dd3fc' }); cruz(ctx, 80, 58, 14);
    },
    srv_PostoPolicial(ctx) {
      baseTerreno(ctx, '#94a3b8'); caixa25d(ctx, 36, 78, 88, 50, 32, { parede: '#1e3a8a', sombra: '#172554', teto: '#2563eb', janelas: 4, corJanela: '#93c5fd' }); ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(80, 58, 12, 0, Math.PI * 2); ctx.fill();
    },
    srv_PostoBombeiros(ctx) {
      baseTerreno(ctx, '#94a3b8'); caixa25d(ctx, 36, 78, 88, 50, 30, { parede: '#b91c1c', sombra: '#7f1d1d', teto: '#dc2626', janelas: 3, corJanela: '#fef08a' }); ctx.fillStyle = '#1e293b';
      ctx.fillRect(52, 106, 24, 22); ctx.fillRect(86, 106, 24, 22);
    },
      };
}
