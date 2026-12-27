// Sprites 2.5D de indústria e prédios de serviço (2 × 2) estilo Cities: Skylines.

export function chamineListrada(ctx, x, y, h) {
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

export function silo(ctx, cx, cy, r, cor = '#cbd5e1') {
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
export function tanque(ctx, cx, cy, r, cor) {
  silo(ctx, cx, cy, r, '#e2e8f0');
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.fill();
}
export function placa(ctx, x, y, cor, letra) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  // Letra desenhada com tracos: fonte do atlas headless nao garante glifo.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (letra === 'M') {
    ctx.moveTo(x - 7, y + 7); ctx.lineTo(x - 7, y - 7); ctx.lineTo(x, y + 1);
    ctx.lineTo(x + 7, y - 7); ctx.lineTo(x + 7, y + 7);
  } else if (letra === 'T') {
    ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y - 7);
    ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 8);
  } else if (letra === 'F') {
    ctx.moveTo(x + 6, y - 7); ctx.lineTo(x - 5, y - 7); ctx.lineTo(x - 5, y + 8);
    ctx.moveTo(x - 5, y); ctx.lineTo(x + 4, y);
  } else if (letra === '♻') {
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
      ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
      ctx.arc(x, y, 8, a, a + 1.5);
    }
  } else {
    // Engrenagem: circulo com dentes.
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7);
      ctx.lineTo(x + Math.cos(a) * 10.5, y + Math.sin(a) * 10.5);
    }
  }
  ctx.stroke();
}



export function desenhosIndustria({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }) {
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
  };
}
