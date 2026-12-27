// Sprites 2.5D of indústria e prédios of serviço (2 × 2) style Cities: Skylines.

export function chimneyListrada(ctx, x, y, h) {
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

export function silo(ctx, cx, cy, r, color = '#cbd5e1') {
  ctx.fillStyle = 'rgba(10, 16, 22, 0.25)';
  ctx.beginPath();
  ctx.ellipse(cx + 6, cy + 6, r, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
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

function shedCap(ctx, x, y, w, d, h) {
  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + 4, y - h + 6 + i * (d / 3.2), w - 8, 5);
  }
}

function cruz(ctx, cx, cy, r, color = '#dc2626') {
  ctx.fillStyle = color;
  ctx.fillRect(cx - r / 3, cy - r, (2 * r) / 3, 2 * r);
  ctx.fillRect(cx - r, cy - r / 3, 2 * r, (2 * r) / 3);
}
export function tank(ctx, cx, cy, r, color) {
  silo(ctx, cx, cy, r, '#e2e8f0');
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.fill();
}
export function sign(ctx, x, y, color, letter) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  // Letra desenhada with tracos: source of atlas headless not garante glifo.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (letter === 'M') {
    ctx.moveTo(x - 7, y + 7); ctx.lineTo(x - 7, y - 7); ctx.lineTo(x, y + 1);
    ctx.lineTo(x + 7, y - 7); ctx.lineTo(x + 7, y + 7);
  } else if (letter === 'T') {
    ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y - 7);
    ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 8);
  } else if (letter === 'F') {
    ctx.moveTo(x + 6, y - 7); ctx.lineTo(x - 5, y - 7); ctx.lineTo(x - 5, y + 8);
    ctx.moveTo(x - 5, y); ctx.lineTo(x + 4, y);
  } else if (letter === '♻') {
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
      ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
      ctx.arc(x, y, 8, a, a + 1.5);
    }
  } else {
    // Engrenagem: circle with dentes.
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7);
      ctx.lineTo(x + Math.cos(a) * 10.5, y + Math.sin(a) * 10.5);
    }
  }
  ctx.stroke();
}



export function desenhosIndustry({ caixa25d, roofTwoAguas, tree, baseLand }) {
  return {
    ind1_0(ctx) {
      baseLand(ctx, '#6b6352');
      caixa25d(ctx, 22, 72, 110, 56, 28, { wall: '#94a3b8', shadow: '#64748b', cap: '#7c8794', windows: 4, colorWindow: '#cbd5e1' });
      shedCap(ctx, 22, 72, 110, 56, 28);
      ctx.fillStyle = '#475569';
      ctx.fillRect(30, 128, 36, 12);
    },
    ind1_1(ctx) {
      baseLand(ctx, '#6e624d');
      caixa25d(ctx, 22, 72, 90, 56, 30, { wall: '#9a5a3a', shadow: '#733e24', cap: '#57534e', windows: 3, colorWindow: '#fde68a' });
      chimneyListrada(ctx, 118, 92, 54);
    },
    ind2_0(ctx) {
      baseLand(ctx, '#615848');
      caixa25d(ctx, 20, 74, 108, 58, 38, { wall: '#78716c', shadow: '#57534e', cap: '#a8A29And', windows: 5, bands: true, colorWindow: '#e7e5e4' });
      shedCap(ctx, 20, 74, 108, 58, 38);
      chimneyListrada(ctx, 116, 86, 56);
    },
    ind3_0(ctx) {
      baseLand(ctx, '#544d40');
      caixa25d(ctx, 20, 74, 116, 60, 46, { wall: '#64748b', shadow: '#475569', cap: '#334155', windows: 6, bands: true, colorWindow: '#facc15' });
      chimneyListrada(ctx, 30, 84, 62);
      chimneyListrada(ctx, 114, 84, 62);
    },
    ind1_2(ctx) {
      baseLand(ctx, '#665e4e');
      caixa25d(ctx, 20, 74, 84, 54, 26, { wall: '#a8A29And', shadow: '#78716c', cap: '#44403c', windows: 3, colorWindow: '#fde68a' });
      silo(ctx, 122, 88, 15, '#d6d3d1');
      ctx.fillStyle = '#57534e';
      ctx.fillRect(28, 128, 44, 12);
    },
    ind2_1(ctx) {
      baseLand(ctx, '#5f5748');
      caixa25d(ctx, 20, 72, 92, 58, 40, { wall: '#8a5a44', shadow: '#65402c', cap: '#3f3a34', windows: 4, bands: true, colorWindow: '#fde68a' });
      silo(ctx, 126, 76, 14, '#e7e5e4');
      silo(ctx, 126, 108, 14, '#d6d3d1');
    },
    ind3_1(ctx) {
      baseLand(ctx, '#4f483c');
      caixa25d(ctx, 18, 72, 118, 60, 48, { wall: '#52606e', shadow: '#39434e', cap: '#1f2937', windows: 6, bands: true, colorWindow: '#facc15' });
      chimneyListrada(ctx, 72, 82, 66);
      silo(ctx, 124, 112, 13, '#cbd5e1');
    },
    farm_0(ctx) {
      baseLand(ctx, '#739c44');
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#5c8234' : '#a3b83b';
        ctx.fillRect(20, 56 + i * 14, 120, 9);
      }
      caixa25d(ctx, 24, 76, 52, 40, 22, { wall: '#b91c1c', shadow: '#7f1d1d', cap: '#991b1b', windows: 2 });
      roofTwoAguas(ctx, 24, 76, 52, 40, 22, '#dc2626', '#991b1b');
      silo(ctx, 96, 88, 12, '#e2e8f0');
    },
    foods_0(ctx) {
      baseLand(ctx, '#786c52');
      caixa25d(ctx, 20, 72, 74, 56, 30, { wall: '#ea580c', shadow: '#c2410c', cap: '#f97316', windows: 3 });
      silo(ctx, 116, 74, 16, '#e5e7eb');
      silo(ctx, 116, 110, 16, '#e5e7eb');
    },
    sawmill_0(ctx) {
      baseLand(ctx, '#3d6338');
      caixa25d(ctx, 22, 72, 64, 52, 24, { wall: '#92400e', shadow: '#78350f', cap: '#b45309', windows: 2 });
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b4834And' : '#7c522c';
        ctx.fillRect(94, 74 + i * 12, 42, 8);
      }
      tree(ctx, 118, 58, 16);
    },
    furniture_0(ctx) {
      baseLand(ctx, '#6e604b');
      caixa25d(ctx, 24, 70, 108, 56, 30, { wall: '#9a643d', shadow: '#734729', cap: '#d4b483', windows: 4, colorWindow: '#fef3c7' });
      shedCap(ctx, 24, 70, 108, 56, 30);
    },
  };
}
