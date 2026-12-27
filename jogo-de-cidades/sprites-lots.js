// Sprites 2.5D of housing e comércio (1x1, 2x1, 1x2, 2x2) style Cities: Skylines.

function garage(ctx, x, y, w, h) {
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
}

function pool(ctx, x, y, w, h) {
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

function openings(ctx, x, y, n) {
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

function acCap(ctx, x, y) {
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x, y, 14, 10);
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(x + 7, y + 5, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function door(ctx, x, y, color = '#7c4a2d') {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 10, 16);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 7, y + 7, 2, 2);
}

function path(ctx, x, y, w) {
  ctx.fillStyle = '#d6cdb4';
  ctx.fillRect(x, y, w, 34);
  ctx.fillStyle = 'rgba(120,100,70,0.35)';
  for (let i = 6; i < 34; i += 9) ctx.fillRect(x, y + i, w, 2);
}

function treasuryDagua(ctx, x, y) {
  // Cilindro with tampa e shadow, not bola blue releases.
  ctx.fillStyle = 'rgba(10,16,22,0.28)';
  ctx.beginPath(); ctx.ellipse(x + 3, y + 6, 11, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x - 10, y - 2, 20, 8);
  ctx.beginPath(); ctx.ellipse(x, y + 6, 10, 5, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#0284c7';
  ctx.beginPath(); ctx.ellipse(x, y - 2, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.ellipse(x, y - 3.5, 7.5, 4, 0, 0, Math.PI * 2); ctx.fill();
}

function antena(ctx, x, y) {
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 18);
  ctx.moveTo(x - 7, y - 14);
  ctx.lineTo(x + 7, y - 14);
  ctx.moveTo(x - 5, y - 8);
  ctx.lineTo(x + 5, y - 8);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(x, y - 19, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function vitrine(ctx, x, y, w) {
  ctx.fillStyle = '#164e63';
  ctx.fillRect(x, y, w, 18);
  ctx.fillStyle = 'rgba(186,230,253,0.85)';
  for (let i = 4; i < w - 8; i += 16) ctx.fillRect(x + i, y + 3, 10, 12);
}

function signShop(ctx, x, y, w, text, fundo, tinta = '#ffffff') {
  ctx.fillStyle = fundo; ctx.fillRect(x, y, w, 16);
  ctx.fillStyle = tinta; ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 9);
}
function varal(ctx, x, y, w) {
  ctx.strokeStyle = 'rgba(51,65,85,0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  const colors = ['#ef4444', '#facc15', '#38bdf8', '#f8fafc', '#22c55e'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = colors[i]; ctx.fillRect(x + 4 + i * (w / 5), y, w / 5 - 5, 9);
  }
}
function fence(ctx, x, y, w) {
  ctx.fillStyle = '#a87c50';
  for (let i = 0; i < w; i += 9) ctx.fillRect(x + i, y, 5, 14);
  ctx.fillRect(x, y + 4, w, 3);
}

export function desenhosLots({ caixa25d, roofTwoAguas, tree, baseLand }) {
  return {
    house_0(ctx) {
      baseLand(ctx, '#67994c');
      garage(ctx, 96, 104, 28, 22);
      caixa25d(ctx, 30, 74, 68, 52, 24, { wall: '#f5efe2', shadow: '#d8ceb8', cap: '#b95c3f', windows: 3 });
      roofTwoAguas(ctx, 30, 74, 68, 52, 24, '#c96848', '#8f3f26');
      door(ctx, 58, 110);
      path(ctx, 57, 126, 12);
      treasuryDagua(ctx, 88, 44); fence(ctx, 18, 132, 110);
      tree(ctx, 118, 70, 15);
    },
    house_1(ctx) {
      baseLand(ctx, '#5e9246');
      pool(ctx, 98, 66, 28, 20);
      caixa25d(ctx, 26, 76, 68, 54, 26, { wall: '#e0ecde', shadow: '#bdd2b9', cap: '#3e6d88', windows: 3 });
      roofTwoAguas(ctx, 26, 76, 68, 54, 26, '#4f85a3', '#2e556b');
      tree(ctx, 114, 114, 14);
    },
    house_2(ctx) {
      baseLand(ctx, '#6b9d4d');
      caixa25d(ctx, 32, 66, 86, 40, 26, { wall: '#f8e6c8', shadow: '#dbbf93', cap: '#a65038', windows: 4 });
      caixa25d(ctx, 32, 98, 44, 34, 22, { wall: '#f8e6c8', shadow: '#dbbf93', cap: '#90412c', windows: 2 });
      roofTwoAguas(ctx, 32, 66, 86, 40, 26, '#bd5c40', '#853924');
      tree(ctx, 108, 118, 14);
    },
    house_3(ctx) {
      baseLand(ctx, '#639649');
      garage(ctx, 24, 106, 26, 20);
      caixa25d(ctx, 50, 74, 78, 54, 28, { wall: '#f1f5f9', shadow: '#cbd5e1', cap: '#475569', windows: 3 });
      roofTwoAguas(ctx, 50, 74, 78, 54, 28, '#64748b', '#334155');
      tree(ctx, 36, 74, 14);
    },
    house_2x1(ctx) {
      baseLand(ctx, '#65984b');
      caixa25d(ctx, 18, 72, 56, 52, 24, { wall: '#f5efe2', shadow: '#d8ceb8', cap: '#b95c3f', windows: 2 });
      roofTwoAguas(ctx, 18, 72, 56, 52, 24, '#c96848', '#8f3f26');
      caixa25d(ctx, 84, 74, 56, 50, 24, { wall: '#e0ecde', shadow: '#bdd2b9', cap: '#3e6d88', windows: 2 });
      roofTwoAguas(ctx, 84, 74, 56, 50, 24, '#4f85a3', '#2e556b');
    },
    house_1x2(ctx) {
      baseLand(ctx, '#639649');
      caixa25d(ctx, 34, 54, 92, 38, 22, { wall: '#f8e6c8', shadow: '#dbbf93', cap: '#a65038', windows: 4 });
      roofTwoAguas(ctx, 34, 54, 92, 38, 22, '#bd5c40', '#853924');
      caixa25d(ctx, 34, 102, 92, 38, 22, { wall: '#f1f5f9', shadow: '#cbd5e1', cap: '#475569', windows: 4 });
      roofTwoAguas(ctx, 34, 102, 92, 38, 22, '#64748b', '#334155');
    },
    house_2x2(ctx) {
      baseLand(ctx, '#619347');
      pool(ctx, 68, 92, 26, 20);
      caixa25d(ctx, 20, 62, 54, 40, 22, { wall: '#f5efe2', shadow: '#d8ceb8', cap: '#b95c3f', windows: 2 });
      roofTwoAguas(ctx, 20, 62, 54, 40, 22, '#c96848', '#8f3f26');
      caixa25d(ctx, 86, 62, 54, 40, 22, { wall: '#e0ecde', shadow: '#bdd2b9', cap: '#3e6d88', windows: 2 });
      roofTwoAguas(ctx, 86, 62, 54, 40, 22, '#4f85a3', '#2e556b');
      tree(ctx, 36, 122, 14);
      tree(ctx, 124, 122, 14);
    },
    res2_0(ctx) {
      baseLand(ctx, '#73915a');
      caixa25d(ctx, 26, 74, 108, 56, 44, { wall: '#e6dfd3', shadow: '#c4baa8', cap: '#8e624d', windows: 4 });
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let y = 78; y < 114; y += 14) ctx.fillRect(34, y, 54, 4);
      varal(ctx, 92, 84, 36);
      tree(ctx, 22, 128, 12);
    },
    res2_1(ctx) {
      baseLand(ctx, '#6e8c56');
      caixa25d(ctx, 30, 74, 100, 56, 48, { wall: '#d7e2ea', shadow: '#b2c3d1', cap: '#5c6b7a', windows: 4 });
      acCap(ctx, 64, 34);
      treasuryDagua(ctx, 104, 40);
      tree(ctx, 126, 126, 12);
    },
    res2_2(ctx) {
      baseLand(ctx, '#77945e');
      caixa25d(ctx, 24, 72, 112, 58, 42, { wall: '#f0dac0', shadow: '#d1b594', cap: '#a34d39', windows: 5 });
      acCap(ctx, 48, 38);
      acCap(ctx, 92, 38);
    },
    res2_2x1(ctx) {
      baseLand(ctx, '#73915a');
      caixa25d(ctx, 16, 74, 60, 54, 44, { wall: '#e6dfd3', shadow: '#c4baa8', cap: '#8e624d', windows: 3 });
      caixa25d(ctx, 84, 74, 60, 54, 48, { wall: '#d7e2ea', shadow: '#b2c3d1', cap: '#5c6b7a', windows: 3 });
    },
    res2_1x2(ctx) {
      baseLand(ctx, '#6e8c56');
      caixa25d(ctx, 30, 62, 100, 42, 42, { wall: '#f0dac0', shadow: '#d1b594', cap: '#a34d39', windows: 4 });
      caixa25d(ctx, 30, 106, 100, 38, 40, { wall: '#d7e2ea', shadow: '#b2c3d1', cap: '#5c6b7a', windows: 4 });
    },
    res2_2x2(ctx) {
      baseLand(ctx, '#6d9354');
      caixa25d(ctx, 20, 74, 120, 56, 48, { wall: '#e6dfd3', shadow: '#c4baa8', cap: '#5c6b7a', windows: 5 });
      acCap(ctx, 42, 34);
      acCap(ctx, 100, 34);
      tree(ctx, 24, 130, 12);
      tree(ctx, 136, 130, 12);
    },
    res3_0(ctx) {
      baseLand(ctx, '#88949e');
      caixa25d(ctx, 30, 82, 100, 50, 72, { wall: '#cbd5e1', shadow: '#94a3b8', cap: '#4d7c0f', windows: 5, colorWindow: '#fef08a' });
      acCap(ctx, 72, 24);
    },
    res3_1(ctx) {
      baseLand(ctx, '#828e98');
      caixa25d(ctx, 26, 80, 66, 52, 74, { wall: '#93c5fd', shadow: '#60a5fa', cap: '#3b82f6', windows: 3, bands: true, colorWindow: '#e0f2fe' });
      caixa25d(ctx, 88, 86, 46, 46, 54, { wall: '#e2e8f0', shadow: '#cbd5e1', cap: '#65a30d', windows: 2 });
    },
    res3_2(ctx) {
      baseLand(ctx, '#88949e');
      caixa25d(ctx, 32, 82, 96, 50, 76, { wall: '#e7e5e4', shadow: '#a8A29And', cap: '#4d7c0f', windows: 4, colorWindow: '#fde047' });
      antena(ctx, 104, 26);
    },
    res3_2x1(ctx) {
      baseLand(ctx, '#88949e');
      caixa25d(ctx, 18, 82, 58, 50, 72, { wall: '#cbd5e1', shadow: '#94a3b8', cap: '#4d7c0f', windows: 3 });
      caixa25d(ctx, 84, 82, 58, 50, 66, { wall: '#93c5fd', shadow: '#60a5fa', cap: '#3b82f6', windows: 3, bands: true, colorWindow: '#e0f2fe' });
    },
    res3_1x2(ctx) {
      baseLand(ctx, '#828e98');
      caixa25d(ctx, 32, 68, 96, 38, 64, { wall: '#cbd5e1', shadow: '#94a3b8', cap: '#4d7c0f', windows: 4 });
      caixa25d(ctx, 32, 108, 96, 36, 58, { wall: '#e7e5e4', shadow: '#a8A29And', cap: '#65a30d', windows: 4 });
    },
    res3_2x2(ctx) {
      baseLand(ctx, '#7f8b96');
      caixa25d(ctx, 22, 82, 116, 50, 76, { wall: '#cbd5e1', shadow: '#94a3b8', cap: '#4d7c0f', windows: 6, bands: true, colorWindow: '#fef08a' });
      acCap(ctx, 48, 20);
      acCap(ctx, 98, 20);
    },
    shop_0(ctx) {
      baseLand(ctx, '#9ca3af');
      openings(ctx, 32, 128, 5);
      caixa25d(ctx, 26, 70, 108, 52, 26, { wall: '#f1f5f9', shadow: '#cbd5e1', cap: '#64748b', windows: 4 });
      toldo(ctx, 28, 92, 104, '#dc2626', '#ffffff');
      vitrine(ctx, 34, 104, 92);
      signShop(ctx, 40, 70, 80, 'MERCADO', '#b91c1c');
    },
    shop_1(ctx) {
      baseLand(ctx, '#9ca3af');
      openings(ctx, 32, 128, 5);
      caixa25d(ctx, 26, 70, 108, 52, 28, { wall: '#fef3c7', shadow: '#fde68a', cap: '#d97706', windows: 4 });
      toldo(ctx, 28, 94, 104, '#16a34a', '#ffffff');
    },
    shop_2(ctx) {
      baseLand(ctx, '#9ca3af');
      openings(ctx, 32, 128, 5);
      caixa25d(ctx, 26, 70, 108, 52, 26, { wall: '#e0f2fe', shadow: '#bae6fd', cap: '#0284c7', windows: 4 });
      toldo(ctx, 28, 92, 104, '#2563eb', '#ffffff');
    },
    shop_2x1(ctx) {
      baseLand(ctx, '#9ca3af');
      openings(ctx, 24, 128, 6);
      caixa25d(ctx, 18, 70, 58, 52, 26, { wall: '#f1f5f9', shadow: '#cbd5e1', cap: '#64748b', windows: 2 });
      toldo(ctx, 20, 92, 54, '#dc2626', '#ffffff');
      caixa25d(ctx, 84, 70, 58, 52, 26, { wall: '#fef3c7', shadow: '#fde68a', cap: '#d97706', windows: 2 });
      toldo(ctx, 86, 92, 54, '#16a34a', '#ffffff');
    },
    shop_1x2(ctx) {
      baseLand(ctx, '#9ca3af');
      caixa25d(ctx, 28, 56, 104, 38, 24, { wall: '#f1f5f9', shadow: '#cbd5e1', cap: '#64748b', windows: 4 });
      toldo(ctx, 30, 74, 100, '#dc2626', '#ffffff');
      caixa25d(ctx, 28, 102, 104, 36, 24, { wall: '#e0f2fe', shadow: '#bae6fd', cap: '#0284c7', windows: 4 });
      toldo(ctx, 30, 120, 100, '#2563eb', '#ffffff');
    },
    shop_2x2(ctx) {
      baseLand(ctx, '#9ca3af');
      openings(ctx, 30, 128, 6);
      caixa25d(ctx, 22, 68, 116, 54, 28, { wall: '#f1f5f9', shadow: '#cbd5e1', cap: '#475569', windows: 5 });
      toldo(ctx, 24, 92, 112, '#dc2626', '#ffffff');
      acCap(ctx, 68, 48);
    },
    com2_0(ctx) {
      baseLand(ctx, '#94a3b8');
      caixa25d(ctx, 24, 72, 112, 56, 44, { wall: '#60a5fa', shadow: '#3b82f6', cap: '#334155', windows: 5, bands: true, colorWindow: '#dbeafe' });
      acCap(ctx, 44, 36);
      acCap(ctx, 98, 36);
    },
    com2_1(ctx) {
      baseLand(ctx, '#94a3b8');
      caixa25d(ctx, 24, 72, 112, 56, 46, { wall: '#f59e0b', shadow: '#d97706', cap: '#475569', windows: 5, bands: true, colorWindow: '#fef3c7' });
      acCap(ctx, 70, 34);
    },
    com2_2x1(ctx) {
      baseLand(ctx, '#94a3b8');
      caixa25d(ctx, 18, 72, 124, 56, 44, { wall: '#60a5fa', shadow: '#3b82f6', cap: '#334155', windows: 6, bands: true, colorWindow: '#dbeafe' });
      acCap(ctx, 46, 36);
      acCap(ctx, 98, 36);
    },
    com2_1x2(ctx) {
      baseLand(ctx, '#94a3b8');
      caixa25d(ctx, 28, 62, 104, 42, 42, { wall: '#60a5fa', shadow: '#3b82f6', cap: '#334155', windows: 4, bands: true });
      caixa25d(ctx, 28, 106, 104, 36, 38, { wall: '#f59e0b', shadow: '#d97706', cap: '#475569', windows: 4, bands: true });
    },
    com2_2x2(ctx) {
      baseLand(ctx, '#94a3b8');
      caixa25d(ctx, 20, 70, 120, 58, 46, { wall: '#60a5fa', shadow: '#3b82f6', cap: '#334155', windows: 6, bands: true, colorWindow: '#dbeafe' });
      acCap(ctx, 42, 32);
      acCap(ctx, 102, 32);
    },
    com3_0(ctx) {
      baseLand(ctx, '#7e8b98');
      caixa25d(ctx, 28, 82, 104, 50, 70, { wall: '#38bdf8', shadow: '#0284c7', cap: '#0369a1', windows: 5, bands: true, colorWindow: '#e0f2fe' });
      acCap(ctx, 72, 22);
    },
    com3_2x1(ctx) {
      baseLand(ctx, '#7e8b98');
      caixa25d(ctx, 18, 82, 124, 50, 68, { wall: '#38bdf8', shadow: '#0284c7', cap: '#0369a1', windows: 6, bands: true, colorWindow: '#e0f2fe' });
    },
    com3_1x2(ctx) {
      baseLand(ctx, '#7e8b98');
      caixa25d(ctx, 32, 68, 96, 40, 64, { wall: '#38bdf8', shadow: '#0284c7', cap: '#0369a1', windows: 4, bands: true, colorWindow: '#e0f2fe' });
    },
    com3_2x2(ctx) {
      baseLand(ctx, '#7e8b98');
      caixa25d(ctx, 22, 82, 116, 52, 74, { wall: '#38bdf8', shadow: '#0284c7', cap: '#0369a1', windows: 6, bands: true, colorWindow: '#e0f2fe' });
      acCap(ctx, 72, 18);
    },
    esc_0(ctx) {
      baseLand(ctx, '#788490');
      caixa25d(ctx, 30, 82, 100, 50, 78, { wall: '#64748b', shadow: '#475569', cap: '#94a3b8', windows: 5, bands: true, colorWindow: '#bae6fd' });
    },
    esc_1(ctx) {
      baseLand(ctx, '#788490');
      caixa25d(ctx, 28, 82, 104, 50, 74, { wall: '#0ea5e9', shadow: '#0369a1', cap: '#38bdf8', windows: 5, bands: true, colorWindow: '#e0f2fe' });
    },
    hotel_0(ctx) {
      baseLand(ctx, '#8b95a0');
      caixa25d(ctx, 30, 82, 100, 50, 74, { wall: '#7c3aed', shadow: '#5b21b6', cap: '#a78bfa', windows: 5, colorWindow: '#fde047' });
      ctx.fillStyle = '#eab308';
      ctx.fillRect(48, 124, 60, 10);
      signShop(ctx, 118, 30, 16, 'H', '#7c3aed', '#fde047');
    },
    house_4(ctx) {
      baseLand(ctx, '#5f9150'); garage(ctx, 100, 108, 26, 20);
      caixa25d(ctx, 34, 70, 58, 56, 34, { wall: '#e8eef4', shadow: '#b9c7d4', cap: '#334155', windows: 2 }); roofTwoAguas(ctx, 34, 70, 58, 56, 34, '#475569', '#1e293b');
      door(ctx, 58, 110, '#334155'); path(ctx, 57, 126, 12);
      tree(ctx, 122, 66, 13);
    },
    house_5(ctx) {
      baseLand(ctx, '#6fa055'); caixa25d(ctx, 24, 78, 92, 46, 22, { wall: '#fdf0d8', shadow: '#e3C99And', cap: '#c2703d', windows: 4 });
      roofTwoAguas(ctx, 24, 78, 92, 46, 22, '#d98a52', '#9a5427'); ctx.fillStyle = '#a16207';
      ctx.fillRect(24, 116, 92, 6); door(ctx, 64, 106);
      path(ctx, 63, 122, 12); varal(ctx, 28, 128, 34); treasuryDagua(ctx, 104, 52);
      tree(ctx, 130, 116, 12);
    },
    res2_3(ctx) {
      baseLand(ctx, '#718f57'); caixa25d(ctx, 28, 74, 104, 56, 46, { wall: '#e3d5c0', shadow: '#bfa888', cap: '#7c4a2d', windows: 4, colorWindow: '#fde68a' });
      ctx.fillStyle = 'rgba(124,74,45,0.55)';
      for (let y = 80; y < 116; y += 14) ctx.fillRect(36, y, 88, 4);
      treasuryDagua(ctx, 112, 40); tree(ctx, 24, 128, 11);
    },
    res3_3(ctx) {
      baseLand(ctx, '#7e8b96'); caixa25d(ctx, 34, 82, 92, 50, 74, { wall: '#d6c7b8', shadow: '#a89480', cap: '#365314', windows: 4, colorWindow: '#fef08a' });
      treasuryDagua(ctx, 56, 26); antena(ctx, 108, 24);
    },
    shop_3(ctx) {
      baseLand(ctx, '#a8A29And'); openings(ctx, 32, 128, 5);
      caixa25d(ctx, 26, 70, 108, 52, 27, { wall: '#fff7e0', shadow: '#e8d5a8', cap: '#b45309', windows: 4 }); toldo(ctx, 28, 93, 104, '#f59e0b', '#fff7e0');
      vitrine(ctx, 34, 105, 92); signShop(ctx, 44, 70, 72, 'PADARIA', '#92400e', '#fef3c7');
    },
    com2_2(ctx) {
      baseLand(ctx, '#94a3b8'); caixa25d(ctx, 24, 72, 112, 56, 45, { wall: '#2dd4bf', shadow: '#0f766e', cap: '#134e4a', windows: 5, bands: true, colorWindow: '#ccfbf1' });
      acCap(ctx, 48, 36); acCap(ctx, 96, 36);
    },
    com3_1(ctx) {
      baseLand(ctx, '#7e8b98'); caixa25d(ctx, 30, 82, 100, 50, 72, { wall: '#f472b6', shadow: '#be185d', cap: '#831843', windows: 5, bands: true, colorWindow: '#fce7f3' });
      antena(ctx, 108, 24);
    },
    esc_2(ctx) {
      baseLand(ctx, '#788490'); caixa25d(ctx, 32, 82, 96, 50, 76, { wall: '#334155', shadow: '#1e293b', cap: '#64748b', windows: 5, bands: true, colorWindow: '#fde047' });
      antena(ctx, 104, 22);
    },
    hotel_1(ctx) {
      baseLand(ctx, '#8b95a0'); caixa25d(ctx, 30, 82, 100, 50, 72, { wall: '#0f766e', shadow: '#115e59', cap: '#5eead4', windows: 5, colorWindow: '#fef08a' });
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(48, 124, 60, 10);
      pool(ctx, 96, 30, 26, 16);
    },
      };
}
